import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Load backend/.env no matter which folder the command was started from.
dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url)),
  quiet: true,
});

export const port = Number(process.env.PORT) || 4000;

export const dbConfig = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'order_management',
  connectionTimeoutMillis: 5000,
};
