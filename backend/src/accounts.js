import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import express from 'express';
import { isProduction } from './config.js';
import { pool } from './db.js';
import { createLimiter, readCookie } from './http.js';
import { loadShopState } from './shop.js';

const COOKIE = 'session';
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const loginFailures = createLimiter(10, 15 * 60 * 1000);
const signups = createLimiter(10, 60 * 60 * 1000);

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64);
  return `${salt.toString('base64url')}.${key.toString('base64url')}`;
}

// Checked when the email is unknown, so both failures take equally long.
const NO_ACCOUNT = await hashPassword(randomBytes(16).toString('hex'));

async function passwordMatches(password, saved) {
  const [salt, key] = saved.split('.').map((part) => Buffer.from(part, 'base64url'));
  return timingSafeEqual(await scryptAsync(password, salt, 64), key);
}

const hashToken = (token) => createHash('sha256').update(token).digest('base64url');

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: isProduction,
  path: '/api',
};

async function startSession(res, userId) {
  const token = randomBytes(32).toString('base64url');
  await pool.query('DELETE FROM sessions WHERE expires_at <= now()');
  await pool.query(
    'INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
    [hashToken(token), userId, new Date(Date.now() + SESSION_MS)],
  );
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: SESSION_MS });
}

const text = (value) => (typeof value === 'string' ? value : '');

export const accounts = express.Router();

accounts.use(express.json({ limit: '2kb' }));

// Every later route can read the logged-in customer from req.user.
accounts.use(async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const token = readCookie(req, COOKIE);
  if (token) {
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > now()`,
      [hashToken(token)],
    );
    req.user = rows[0];
  }
  next();
});

accounts.get('/me', async (req, res) => {
  res.json(await loadShopState(req.user));
});

accounts.post('/signup', async (req, res) => {
  const name = text(req.body?.name).trim();
  const email = text(req.body?.email).trim().toLowerCase();
  const password = text(req.body?.password);
  const problem =
    !name || name.length > 80
      ? 'Enter your name, up to 80 characters.'
      : email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? 'Enter a valid email address.'
        : password.length < 8 || password.length > 200
          ? 'Choose a password with at least 8 characters.'
          : null;
  if (problem) return res.status(400).json({ error: problem });
  if (signups.isBlocked(req.ip)) {
    return res.status(429).json({ error: 'Too many new accounts. Try again in an hour.' });
  }
  signups.add(req.ip);

  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING RETURNING id, name, email`,
    [name, email, await hashPassword(password)],
  );
  if (!rows[0]) {
    return res
      .status(409)
      .json({ error: 'This email already has an account. Log in instead.' });
  }
  await startSession(res, rows[0].id);
  res.status(201).json(await loadShopState(rows[0]));
});

accounts.post('/login', async (req, res) => {
  if (loginFailures.isBlocked(req.ip)) {
    return res
      .status(429)
      .json({ error: 'Too many failed attempts. Try again in 15 minutes.' });
  }
  const { rows } = await pool.query(
    'SELECT id, name, email, password_hash FROM users WHERE email = $1',
    [text(req.body?.email).trim().toLowerCase()],
  );
  const correct = await passwordMatches(
    text(req.body?.password),
    rows[0]?.password_hash ?? NO_ACCOUNT,
  );
  if (!rows[0] || !correct) {
    loginFailures.add(req.ip);
    return res.status(401).json({ error: 'Wrong email or password.' });
  }
  loginFailures.clear(req.ip);
  await startSession(res, rows[0].id);
  res.json(await loadShopState(rows[0]));
});

accounts.post('/logout', async (req, res) => {
  const token = readCookie(req, COOKIE);
  if (token) {
    await pool.query('DELETE FROM sessions WHERE token_hash = $1', [hashToken(token)]);
  }
  res.clearCookie(COOKIE, cookieOptions);
  res.json(await loadShopState(null));
});
