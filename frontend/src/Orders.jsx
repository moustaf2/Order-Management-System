import { useCallback, useEffect, useState } from 'react';
import { api, formatPrice } from './api.js';

const STATUS = { preparing: 'Preparing', completed: 'Completed' };

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setOrders(await api('/orders'));
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section className="narrow">
      <h2>My orders</h2>
      {error ? (
        <div className="empty">
          <p role="alert">{error}</p>
          <button type="button" onClick={load}>Try again</button>
        </div>
      ) : !orders ? (
        <p className="empty" role="status">Loading your orders…</p>
      ) : !orders.length ? (
        <div className="empty">
          <p>You have not ordered anything yet.</p>
          <a href="#/shop">Go to the shop</a>
        </div>
      ) : (
        orders.map((order) => (
          <article key={order.id} className="panel order">
            <header>
              <h3>Order #{order.id}</h3>
              <span className="muted">{new Date(order.createdAt).toLocaleString()}</span>
              <span className={`badge ${order.status}`}>{STATUS[order.status]}</span>
            </header>
            <ul>
              {order.items.map((item) => (
                <li key={item.productId}>
                  <span>{item.quantity} × {item.name}</span>
                  <span className="amount">
                    {formatPrice(item.priceCents * item.quantity)}
                  </span>
                </li>
              ))}
              <li className="total">
                <span>Total</span>
                <span className="amount">{formatPrice(order.totalCents)}</span>
              </li>
            </ul>
          </article>
        ))
      )}
    </section>
  );
}
