import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import AccountDialog from './AccountDialog.jsx';
import Cart from './Cart.jsx';
import Header from './Header.jsx';
import Orders from './Orders.jsx';
import ProductGrid from './ProductGrid.jsx';

const VISITOR = { user: null, cart: [], favorites: [] };
const PAGES = ['shop', 'favorites', 'cart', 'orders'];

function readPage() {
  const page = window.location.hash.replace('#/', '');
  return PAGES.includes(page) ? page : 'shop';
}

export default function App() {
  const [page, setPage] = useState(readPage);
  const [products, setProducts] = useState(null);
  const [account, setAccount] = useState(VISITOR);
  const [loadError, setLoadError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  // What to finish after logging in, or null while the dialog is closed.
  const [loginFor, setLoginFor] = useState(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const [list, me] = await Promise.all([api('/products'), api('/me')]);
      setProducts(list);
      setAccount(me);
    } catch (err) {
      setLoadError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
    const onHashChange = () => {
      setPage(readPage());
      setNotice(null);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [load]);

  // Messages about something that worked go away on their own.
  useEffect(() => {
    if (!notice || notice.failed) return undefined;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  /** Runs a change that needs an account, and asks for the login first if needed. */
  async function change(action, current = account) {
    if (!current.user) {
      setLoginFor(() => action);
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const { message, ...update } = await action(current);
      setAccount((latest) => ({ ...latest, ...update }));
      if (message) setNotice({ text: message });
    } catch (err) {
      if (err.status === 401) {
        setAccount(VISITOR);
        setLoginFor(() => action);
      } else {
        setNotice({ text: err.message, failed: true });
      }
    } finally {
      setBusy(false);
    }
  }

  const setQuantity = (productId, quantity) =>
    change(() => api(`/cart/${productId}`, { method: 'PUT', body: { quantity } }));

  const addToCart = (product) =>
    change(async ({ cart }) => {
      const inCart = cart.find((item) => item.productId === product.id)?.quantity ?? 0;
      const update = await api(`/cart/${product.id}`, {
        method: 'PUT',
        body: { quantity: inCart + 1 },
      });
      return { ...update, message: `${product.name} is in your cart.` };
    });

  const toggleFavorite = (product) => {
    const method = account.favorites.includes(product.id) ? 'DELETE' : 'PUT';
    change(() => api(`/favorites/${product.id}`, { method }));
  };

  const placeOrder = () =>
    change(async () => {
      const { orderId, cart } = await api('/orders', { method: 'POST' });
      window.location.hash = '#/orders';
      // The page change clears messages, so let it happen first.
      await new Promise((resolve) => setTimeout(resolve));
      return { cart, message: `Order #${orderId} is placed. We are preparing it.` };
    });

  function onLoggedIn(me) {
    const action = loginFor;
    setAccount(me);
    setLoginFor(null);
    change(action, me);
  }

  async function logOut() {
    try {
      setAccount(await api('/logout', { method: 'POST' }));
      window.location.hash = '#/shop';
    } catch (err) {
      setNotice({ text: err.message, failed: true });
    }
  }

  const askLogin = () => setLoginFor(() => async () => ({}));
  const grid = { account, busy, onAdd: addToCart, onFavorite: toggleFavorite };

  return (
    <>
      <Header page={page} account={account} onLogIn={askLogin} onLogOut={logOut} />
      <main>
        {loadError ? (
          <div className="empty">
            <p role="alert">{loadError}</p>
            <button type="button" onClick={load}>Try again</button>
          </div>
        ) : !products ? (
          <p className="empty" role="status">Loading the store…</p>
        ) : page === 'shop' ? (
          <>
            <ProductGrid
              title="Laptops"
              products={products.filter((p) => p.category === 'laptop')}
              {...grid}
            />
            <ProductGrid
              title="Phones"
              products={products.filter((p) => p.category === 'phone')}
              {...grid}
            />
          </>
        ) : !account.user ? (
          <div className="empty">
            <p>Log in to see your {page}.</p>
            <button type="button" onClick={askLogin}>Log in</button>
          </div>
        ) : page === 'favorites' ? (
          <ProductGrid
            title="Favorites"
            products={products.filter((p) => account.favorites.includes(p.id))}
            empty="Nothing here yet. Press the heart on a product to keep it here."
            {...grid}
          />
        ) : page === 'cart' ? (
          <Cart
            cart={account.cart}
            products={products}
            busy={busy}
            onQuantity={setQuantity}
            onOrder={placeOrder}
          />
        ) : (
          <Orders />
        )}
      </main>
      <div className="notice-area" aria-live="polite">
        {notice && (
          <p className={notice.failed ? 'notice failed' : 'notice'}>{notice.text}</p>
        )}
      </div>
      {loginFor && (
        <AccountDialog onClose={() => setLoginFor(null)} onLoggedIn={onLoggedIn} />
      )}
    </>
  );
}
