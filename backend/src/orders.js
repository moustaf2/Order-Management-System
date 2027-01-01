import { pool } from './db.js';

/** Orders with their products, newest first. Without a user id: everyone's. */
export async function loadOrders(userId = null) {
  const { rows } = await pool.query(
    `SELECT o.id, o.status, o.created_at AS "createdAt",
            json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS customer,
            sum(i.price_cents * i.quantity)::int AS "totalCents",
            json_agg(json_build_object(
              'productId', i.product_id, 'name', i.product_name,
              'priceCents', i.price_cents, 'quantity', i.quantity
            ) ORDER BY i.product_name) AS items
     FROM orders o
     JOIN users u ON u.id = o.user_id
     JOIN order_items i ON i.order_id = o.id
     WHERE $1::int IS NULL OR o.user_id = $1
     GROUP BY o.id, u.id
     ORDER BY o.id DESC`,
    [userId],
  );
  return rows;
}
