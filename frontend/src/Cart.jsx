import { formatPrice } from './api.js';

const MAX_QUANTITY = 10;

export default function Cart({ cart, products, busy, onQuantity, onOrder }) {
  const lines = cart.flatMap(({ productId, quantity }) => {
    const product = products.find((p) => p.id === productId);
    return product ? [{ product, quantity }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.priceCents * l.quantity, 0);

  if (!lines.length) {
    return (
      <section>
        <h2>Cart</h2>
        <div className="empty">
          <p>Your cart is empty.</p>
          <a href="#/shop">Go to the shop</a>
        </div>
      </section>
    );
  }

  return (
    <section className="narrow">
      <h2>Cart</h2>
      <ul className="panel">
        {lines.map(({ product, quantity }) => (
          <li key={product.id} className="cart-line">
            <img src={product.image} alt="" width="640" height="480" />
            <div className="cart-name">
              <strong>{product.name}</strong>
              <span className="muted">{formatPrice(product.priceCents)} each</span>
            </div>
            <div className="quantity">
              <button
                type="button"
                className="secondary"
                aria-label={`One less ${product.name}`}
                disabled={busy}
                onClick={() => onQuantity(product.id, quantity - 1)}
              >
                −
              </button>
              <span aria-label={`Quantity ${quantity}`}>{quantity}</span>
              <button
                type="button"
                className="secondary"
                aria-label={`One more ${product.name}`}
                disabled={busy || quantity >= MAX_QUANTITY}
                onClick={() => onQuantity(product.id, quantity + 1)}
              >
                +
              </button>
            </div>
            <strong className="amount">
              {formatPrice(product.priceCents * quantity)}
            </strong>
            <button
              type="button"
              className="link"
              aria-label={`Remove ${product.name}`}
              disabled={busy}
              onClick={() => onQuantity(product.id, 0)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="checkout">
        <p>Total <strong>{formatPrice(total)}</strong></p>
        <button type="button" disabled={busy} onClick={onOrder}>Place order</button>
      </div>
    </section>
  );
}
