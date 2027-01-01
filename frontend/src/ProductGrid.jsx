import { formatPrice } from './api.js';

const MAX_QUANTITY = 10;

function ProductCard({ product, account, busy, onAdd, onFavorite }) {
  const loved = account.favorites.includes(product.id);
  const inCart =
    account.cart.find((item) => item.productId === product.id)?.quantity ?? 0;
  return (
    <li className="card">
      <div className="picture">
        <img src={product.image} alt={product.name} width="640" height="480" />
        <button
          type="button"
          className="heart"
          aria-pressed={loved}
          aria-label={`Love ${product.name}`}
          disabled={busy}
          onClick={() => onFavorite(product)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M12 20.5S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.5a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.3-8.5 11.3z" />
          </svg>
        </button>
      </div>
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <ul className="specs">
        {product.specs.map((spec) => <li key={spec}>{spec}</li>)}
      </ul>
      <div className="buy">
        <strong>{formatPrice(product.priceCents)}</strong>
        <button
          type="button"
          disabled={busy || inCart >= MAX_QUANTITY}
          aria-label={`Add ${product.name} to cart`}
          onClick={() => onAdd(product)}
        >
          Add to cart{inCart > 0 && ` (${inCart})`}
        </button>
      </div>
    </li>
  );
}

export default function ProductGrid({ title, products, empty, ...card }) {
  return (
    <section>
      <h2>{title}</h2>
      {products.length ? (
        <ul className="grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} {...card} />
          ))}
        </ul>
      ) : (
        <p className="empty">{empty}</p>
      )}
    </section>
  );
}
