import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';

const folder = (path) => fileURLToPath(new URL(path, import.meta.url));
const frontend = folder('../../frontend/dist');
const admin = folder('../../admin/dist');

/** Serves the built interfaces. In development, Vite serves them instead. */
export function serveInterfaces(app) {
  if (!existsSync(frontend) || !existsSync(admin)) {
    throw new Error('The interfaces are not built. Run: npm run build');
  }
  app.use('/admin', express.static(admin));
  app.use(express.static(frontend));
}
