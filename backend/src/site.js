import { createHash, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { adminPassword } from './config.js';

const folder = (path) => fileURLToPath(new URL(path, import.meta.url));
const frontend = folder('../../frontend/dist');
const admin = folder('../../admin/dist');

const hash = (text) => createHash('sha256').update(text).digest();

// Temporary protection until the admin interface has its own login.
function requireAdminPassword(req, res, next) {
  const [, encoded = ''] = (req.headers.authorization ?? '').split(' ');
  const given = Buffer.from(encoded, 'base64').toString();
  if (
    adminPassword &&
    timingSafeEqual(hash(given), hash(`admin:${adminPassword}`))
  ) {
    return next();
  }
  res
    .set('WWW-Authenticate', 'Basic realm="Admin"')
    .status(401)
    .send('The admin password is required.');
}

/** Serves the built interfaces. In development, Vite serves them instead. */
export function serveInterfaces(app) {
  if (!existsSync(frontend) || !existsSync(admin)) {
    throw new Error('The interfaces are not built. Run: npm run build');
  }
  app.use('/admin', requireAdminPassword, express.static(admin));
  app.use(express.static(frontend));
}
