import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

// Load backend/.env no matter which folder the command was started from.
dotenv.config({
  path: fileURLToPath(new URL('../.env', import.meta.url)),
  quiet: true,
});

// This computer only, unless Docker Compose sets HOST.
export const host = process.env.HOST || '127.0.0.1';
export const port = Number(process.env.PORT) || 4000;

export const isProduction = process.env.NODE_ENV === 'production';
export const adminUsername = 'admin';
export const adminPassword = process.env.ADMIN_PASSWORD || '';

// Hosted databases give one address that holds all the details.
export const databaseUrl = process.env.DATABASE_URL || '';

export const dbConfig = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || '',
  database: process.env.PGDATABASE || 'order_management',
  connectionTimeoutMillis: 5000,
};
