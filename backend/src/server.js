import express from 'express';
import { host, isProduction, port } from './config.js';
import { checkDatabase, describeDbError } from './db.js';
import { serveInterfaces } from './site.js';

const app = express();

app.get('/api/health', async (req, res) => {
  try {
    const database = await checkDatabase();
    res.json({ backend: { ok: true }, database: { ok: true, ...database } });
  } catch (err) {
    const error = describeDbError(err);
    console.error('Database check failed:', error);
    res
      .status(503)
      .json({
        backend: { ok: true },
        database: {
          ok: false,
          // Setup details are for the log only once the site is public.
          error:
            isProduction
              ? 'The database is not available right now.'
              : error,
        },
      });
  }
});

if (isProduction) serveInterfaces(app);

app.listen(port, host, (err) => {
  if (err) {
    console.error(`Backend could not start on port ${port}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Backend running on http://localhost:${port}`);
});
