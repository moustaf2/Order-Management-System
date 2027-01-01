import pg from 'pg';
import { databaseUrl, dbConfig } from './config.js';

export const pool = new pg.Pool(
  databaseUrl
    ? { connectionString: databaseUrl, connectionTimeoutMillis: 10000 }
    : dbConfig,
);

// Without this listener, PostgreSQL restarting would crash the backend.
pool.on('error', (err) => {
  console.error('PostgreSQL connection lost:', describeDbError(err));
});

export async function checkDatabase() {
  const { rows } = await pool.query(
    `SELECT current_database() AS name,
            current_setting('server_version') AS version,
            now() AS time`,
  );
  return rows[0];
}

/** Turns the common connection failures into something you can act on. */
export function describeDbError(err) {
  if (databaseUrl) return err.message || err.code || 'Unknown database error';
  const { host, port, user, password, database } = dbConfig;
  switch (err.code) {
    case 'ECONNREFUSED':
      return `PostgreSQL is not running on ${host}:${port}. Start it, or fix PGHOST and PGPORT in backend/.env.`;
    case 'ENOTFOUND':
      return `The host "${host}" was not found. Check PGHOST in backend/.env.`;
    case '28P01':
      return `PostgreSQL refused the login for user "${user}". Check PGUSER and PGPASSWORD in backend/.env.`;
    case '3D000':
      return `The database "${database}" does not exist. Create it with: npm run db:create`;
    default:
      if (!password) return 'PGPASSWORD is empty. Set it in backend/.env.';
      return err.message || err.code || 'Unknown database error';
  }
}
