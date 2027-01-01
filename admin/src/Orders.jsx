import { useCallback, useEffect, useState } from 'react';

const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const formatPrice = (cents) => euros.format(cents / 100);
const countPieces = (orders) =>
  orders.flatMap((o) => o.items).reduce((sum, item) => sum + item.quantity, 0);
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

async function requestOrders(path = '', options) {
  let res;
  let body;
  try {
    res = await fetch(`/api/admin/orders${path}`, options);
    body = await res.json();
  } catch {
    throw new Error('The backend did not answer. Try again in a moment.');
  }
  if (!res.ok) throw Object.assign(new Error(body.error), { status: res.status });
  return body;
}

/** One group per customer. Whoever ordered last comes first. */
function groupByCustomer(orders) {
  const groups = new Map();
  for (const order of orders) {
    const { customer } = order;
    if (!groups.has(customer.id)) groups.set(customer.id, { customer, orders: [] });
    groups.get(customer.id).orders.push(order);
  }
  return [...groups.values()];
}

function Order({ order, busy, onStatus }) {
  const preparing = order.status === 'preparing';
  return (
    <li className="order">
      <div className="order-head">
        <strong>Order #{order.id}</strong>
        <span className="detail">{new Date(order.createdAt).toLocaleString()}</span>
        <span className={`badge ${preparing ? 'preparing' : 'ok'}`}>
          {preparing ? 'Preparing' : 'Completed'}
        </span>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col" className="number">Quantity</th>
            <th scope="col" className="number">Price</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.productId}>
              <td>{item.name}</td>
              <td className="number">{item.quantity}</td>
              <td className="number">{formatPrice(item.priceCents * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan="2">Total</th>
            <td className="number">{formatPrice(order.totalCents)}</td>
          </tr>
        </tfoot>
      </table>
      <button
        type="button"
        className="secondary"
        disabled={busy}
        onClick={() => onStatus(order.id, preparing ? 'completed' : 'preparing')}
      >
        {preparing ? 'Mark as completed' : 'Back to preparing'}
      </button>
    </li>
  );
}

export default function Orders({ onSignedOut }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async (...request) => {
      setBusy(true);
      setError(null);
      try {
        setOrders(await requestOrders(...request));
      } catch (err) {
        if (err.status === 401) onSignedOut();
        else setError(err.message);
      } finally {
        setBusy(false);
      }
    },
    [onSignedOut],
  );

  useEffect(() => {
    run();
  }, [run]);

  const setStatus = (id, status) =>
    run(`/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });

  const customers = groupByCustomer(orders ?? []);
  const preparing = orders?.filter((o) => o.status === 'preparing').length;

  return (
    <section>
      <div className="header">
        <h2>Orders</h2>
        <button type="button" className="secondary" onClick={() => run()} disabled={busy}>
          Refresh
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!orders && !error && <p role="status">Loading the orders…</p>}
      {orders && (
        <>
          <dl className="totals">
            <div><dt>Preparing</dt><dd>{preparing}</dd></div>
            <div><dt>All orders</dt><dd>{orders.length}</dd></div>
            <div><dt>Customers who ordered</dt><dd>{customers.length}</dd></div>
          </dl>
          {!orders.length && <p className="intro">No one has ordered yet.</p>}
          {customers.map(({ customer, orders: own }) => (
            <article key={customer.id} className="customer">
              <header>
                <h3>{customer.name}</h3>
                <span className="detail">{customer.email}</span>
                <span className="customer-count">
                  {plural(own.length, 'order')}, {plural(countPieces(own), 'product')}
                </span>
              </header>
              <ul>
                {own.map((order) => (
                  <Order key={order.id} order={order} busy={busy} onStatus={setStatus} />
                ))}
              </ul>
            </article>
          ))}
        </>
      )}
    </section>
  );
}
