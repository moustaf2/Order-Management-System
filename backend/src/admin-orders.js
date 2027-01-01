import express from 'express';
import { requireAdmin } from './admin-auth.js';
import { pool } from './db.js';
import { loadOrders } from './orders.js';

export const adminOrders = express.Router();

adminOrders.use(requireAdmin);

adminOrders.get('/orders', async (req, res) => {
  res.json(await loadOrders());
});

adminOrders.put('/orders/:id/status', express.json({ limit: '2kb' }), async (req, res) => {
  const status = req.body?.status;
  const id = Number(req.params.id);
  if (!['preparing', 'completed'].includes(status) || !Number.isInteger(id) || id < 1 || id >= 2 ** 31) {
    return res.status(400).json({ error: 'The request is not valid.' });
  }
  const { rowCount } = await pool.query(
    'UPDATE orders SET status = $2 WHERE id = $1',
    [id, status],
  );
  if (!rowCount) return res.status(404).json({ error: 'This order does not exist.' });
  res.json(await loadOrders());
});
