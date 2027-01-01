function NavLink({ page, to, count, children }) {
  return (
    <a href={`#/${to}`} aria-current={page === to ? 'page' : undefined}>
      {children}
      {count > 0 && <span className="count">{count}</span>}
    </a>
  );
}

export default function Header({ page, account, onLogIn, onLogOut }) {
  const inCart = account.cart.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <header className="site-header">
      <h1>User Interface Order Management</h1>
      <nav aria-label="Main">
        <NavLink page={page} to="shop">Shop</NavLink>
        <NavLink page={page} to="favorites" count={account.favorites.length}>
          Favorites
        </NavLink>
        <NavLink page={page} to="cart" count={inCart}>Cart</NavLink>
        <NavLink page={page} to="orders">My orders</NavLink>
      </nav>
      <div className="account">
        {account.user && <span className="user-name">{account.user.name}</span>}
        <button
          type="button"
          className="secondary"
          onClick={account.user ? onLogOut : onLogIn}
        >
          {account.user ? 'Log out' : 'Log in'}
        </button>
      </div>
    </header>
  );
}
