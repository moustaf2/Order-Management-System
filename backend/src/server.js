import express from 'express';
import { accounts } from './accounts.js';
import { adminAuth } from './admin-auth.js';
import { adminOrders } from './admin-orders.js';
import { host, isProduction, port } from './config.js';
import { checkDatabase, describeDbError, prepareDatabase } from './db.js';
import { shop } from './shop.js';
import { serveInterfaces } from './site.js';

const app = express();
// Render's proxy passes on the visitor's address.
if (isProduction) app.set('trust proxy', 1);

app.use('/api/admin', adminAuth);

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

const withDatabase = async (req, res, next) => {
  await prepareDatabase();
  next();
};
app.use('/api/admin', withDatabase, adminOrders);
app.use('/api', withDatabase, accounts, shop);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found.' });
});

app.use('/api', (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'The request is not valid.' });
  }
  console.error(`${req.method} ${req.originalUrl} failed:`, describeDbError(err));
  res.status(500).json({ error: 'Something went wrong. Try again in a moment.' });
});

if (isProduction) serveInterfaces(app);

app.listen(port, host, (err) => {
  if (err) {
    console.error(`Backend could not start on port ${port}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Backend running on http://localhost:${port}`);
});
