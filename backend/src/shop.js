import express from 'express';
import { pool, transaction } from './db.js';
import { loadOrders } from './orders.js';

const MAX_QUANTITY = 10;

async function loadCart(userId) {
  const { rows } = await pool.query(
    `SELECT product_id AS "productId", quantity FROM cart_items
     WHERE user_id = $1 ORDER BY added_at, product_id`,
    [userId],
  );
  return rows;
}

async function loadFavorites(userId) {
  const { rows } = await pool.query(
    'SELECT product_id FROM favorites WHERE user_id = $1',
    [userId],
  );
  return rows.map((row) => row.product_id);
}

/** What the page needs about this visitor: who they are, their cart and favorites. */
export async function loadShopState(user) {
  if (!user) return { user: null, cart: [], favorites: [] };
  const [cart, favorites] = await Promise.all([loadCart(user.id), loadFavorites(user.id)]);
  return { user: { name: user.name, email: user.email }, cart, favorites };
}

export const shop = express.Router();

shop.get('/products', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, category, name, description, specs, price_cents AS "priceCents", image
     FROM products ORDER BY position`,
  );
  res.json(rows);
});

// Everything below belongs to one customer.
shop.use(['/cart', '/favorites', '/orders'], (req, res, next) => {
  if (req.user) return next();
  res.status(401).json({ error: 'Log in to continue.' });
});

shop.param('productId', async (req, res, next, id) => {
  const { rowCount } = await pool.query('SELECT 1 FROM products WHERE id = $1', [id]);
  if (rowCount) return next();
  res.status(404).json({ error: 'This product is not in the store.' });
});

/** Sets how many of a product are in the cart. 0 removes it. */
shop.put('/cart/:productId', async (req, res) => {
  const quantity = req.body?.quantity;
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > MAX_QUANTITY) {
    return res
      .status(400)
      .json({ error: `You can order up to ${MAX_QUANTITY} of each product.` });
  }
  const key = [req.user.id, req.params.productId];
  if (quantity === 0) {
    await pool.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', key);
  } else {
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = excluded.quantity`,
      [...key, quantity],
    );
  }
  res.json({ cart: await loadCart(req.user.id) });
});

shop.put('/favorites/:productId', async (req, res) => {
  await pool.query(
    'INSERT INTO favorites (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.user.id, req.params.productId],
  );
  res.json({ favorites: await loadFavorites(req.user.id) });
});

shop.delete('/favorites/:productId', async (req, res) => {
  await pool.query('DELETE FROM favorites WHERE user_id = $1 AND product_id = $2', [
    req.user.id,
    req.params.productId,
  ]);
  res.json({ favorites: await loadFavorites(req.user.id) });
});

shop.get('/orders', async (req, res) => {
  res.json(await loadOrders(req.user.id));
});

/** Turns the cart into an order. Prices come from the database, not the page. */
shop.post('/orders', async (req, res) => {
  const orderId = await transaction(async (client) => {
    // Emptying the cart first means a double click can't order the same cart twice.
    const { rows: items } = await client.query(
      'DELETE FROM cart_items WHERE user_id = $1 RETURNING product_id, quantity',
      [req.user.id],
    );
    if (!items.length) return null;
    const { rows } = await client.query(
      'INSERT INTO orders (user_id) VALUES ($1) RETURNING id',
      [req.user.id],
    );
    await client.query(
      `INSERT INTO order_items (order_id, product_id, product_name, price_cents, quantity)
       SELECT $1, p.id, p.name, p.price_cents, i.quantity
       FROM unnest($2::text[], $3::int[]) AS i (product_id, quantity)
       JOIN products p ON p.id = i.product_id`,
      [rows[0].id, items.map((i) => i.product_id), items.map((i) => i.quantity)],
    );
    return rows[0].id;
  });
  if (!orderId) return res.status(409).json({ error: 'Your cart is empty.' });
  res.status(201).json({ orderId, cart: await loadCart(req.user.id) });
});
