import express from 'express';
import { port } from './config.js';
import { checkDatabase, describeDbError } from './db.js';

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
      .json({ backend: { ok: true }, database: { ok: false, error } });
  }
});

// Local development only, so the server is not exposed to the network.
app.listen(port, '127.0.0.1', (err) => {
  if (err) {
    console.error(`Backend could not start on port ${port}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Backend running on http://localhost:${port}`);
});
