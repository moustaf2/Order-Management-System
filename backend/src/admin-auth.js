import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import express from 'express';
import { adminPassword, adminUsername, isProduction } from './config.js';
import { createLimiter, readCookie } from './http.js';

const COOKIE = 'admin_session';
const SESSION_MS = 12 * 60 * 60 * 1000;
const failures = createLimiter(10, 15 * 60 * 1000);

const hash = (text) => createHash('sha256').update(text).digest();
const sameText = (a, b) => timingSafeEqual(hash(a), hash(b));

// Signed with the admin details, so changing them also ends every session.
const sign = (expires) =>
  createHmac('sha256', hash(JSON.stringify([adminUsername, adminPassword])))
    .update(`${COOKIE}:${expires}`)
    .digest('base64url');

function isSignedIn(req) {
  if (!adminPassword) return false;
  const [expires = '', signature = ''] = readCookie(req, COOKIE)?.split('.') ?? [];
  return sameText(signature, sign(expires)) && Number(expires) > Date.now();
}

export function requireAdmin(req, res, next) {
  if (isSignedIn(req)) return next();
  res.status(401).json({ error: 'Log in again to continue.' });
}

const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: isProduction,
  path: '/api/admin',
};

export const adminAuth = express.Router();

adminAuth.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

adminAuth.get('/session', (req, res) => {
  res.json({ signedIn: isSignedIn(req) });
});

adminAuth.post('/login', express.json({ limit: '2kb' }), (req, res) => {
  if (!adminPassword) {
    return res.status(503).json({
      error: isProduction
        ? 'The admin login is not set up yet.'
        : 'ADMIN_PASSWORD is empty. Set it in backend/.env (or .env with Docker), then restart.',
    });
  }
  if (failures.isBlocked(req.ip)) {
    return res
      .status(429)
      .json({ error: 'Too many failed attempts. Try again in 15 minutes.' });
  }

  const { username, password } = req.body ?? {};
  const correct =
    typeof username === 'string' &&
    typeof password === 'string' &&
    sameText(username.trim(), adminUsername) &&
    sameText(password, adminPassword);
  if (!correct) {
    failures.add(req.ip);
    return res.status(401).json({ error: 'Wrong username or password.' });
  }

  failures.clear(req.ip);
  const expires = String(Date.now() + SESSION_MS);
  res.cookie(COOKIE, `${expires}.${sign(expires)}`, {
    ...cookieOptions,
    maxAge: SESSION_MS,
  });
  res.json({ signedIn: true });
});

adminAuth.post('/logout', (req, res) => {
  res.clearCookie(COOKIE, cookieOptions);
  res.json({ signedIn: false });
});
