// Creates the empty database named in backend/.env. Safe to run again.
import pg from 'pg';
import { dbConfig } from '../src/config.js';
import { describeDbError } from '../src/db.js';

const name = dbConfig.database;
// "postgres" is the maintenance database that every server has.
const client = new pg.Client({ ...dbConfig, database: 'postgres' });

try {
  await client.connect();
  const { rowCount } = await client.query(
    'SELECT 1 FROM pg_database WHERE datname = $1',
    [name],
  );
  if (rowCount) {
    console.log(`Database "${name}" already exists.`);
  } else {
    await client.query(`CREATE DATABASE ${client.escapeIdentifier(name)}`);
    console.log(`Database "${name}" created.`);
  }
} catch (err) {
  console.error(describeDbError(err));
  process.exitCode = 1;
} finally {
  await client.end().catch(() => {});
}
