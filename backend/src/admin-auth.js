import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import express from 'express';
import { adminPassword, adminUsername, isProduction } from './config.js';

const COOKIE = 'admin_session';
const SESSION_MS = 12 * 60 * 60 * 1000;
const MAX_FAILURES = 10;
const FAILURE_WINDOW_MS = 15 * 60 * 1000;

const hash = (text) => createHash('sha256').update(text).digest();
const sameText = (a, b) => timingSafeEqual(hash(a), hash(b));

// Signed with the admin details, so changing them also ends every session.
const sign = (expires) =>
  createHmac('sha256', hash(JSON.stringify([adminUsername, adminPassword])))
    .update(`${COOKIE}:${expires}`)
    .digest('base64url');

function isSignedIn(req) {
  if (!adminPassword) return false;
  const cookie = (req.headers.cookie ?? '')
    .split('; ')
    .find((part) => part.startsWith(`${COOKIE}=`));
  const [expires = '', signature = ''] =
    cookie?.slice(COOKIE.length + 1).split('.') ?? [];
  return sameText(signature, sign(expires)) && Number(expires) > Date.now();
}

// Failed logins per visitor address, to stop password guessing.
const failures = new Map();

function recentFailures(ip) {
  const now = Date.now();
  for (const [key, entry] of failures) {
    if (entry.until <= now) failures.delete(key);
  }
  return failures.get(ip)?.count ?? 0;
}

function addFailure(ip) {
  const entry = failures.get(ip) ?? {
    count: 0,
    until: Date.now() + FAILURE_WINDOW_MS,
  };
  entry.count += 1;
  failures.set(ip, entry);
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
  if (recentFailures(req.ip) >= MAX_FAILURES) {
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
    addFailure(req.ip);
    return res.status(401).json({ error: 'Wrong username or password.' });
  }

  failures.delete(req.ip);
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
