-- The backend runs this file when it first needs the database. Safe to run again.

CREATE TABLE IF NOT EXISTS users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          text NOT NULL,
  email         text NOT NULL UNIQUE, -- saved in lower case
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash text PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id          text PRIMARY KEY,
  category    text NOT NULL CHECK (category IN ('laptop', 'phone')),
  name        text NOT NULL,
  description text NOT NULL,
  specs       text[] NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents > 0),
  image       text NOT NULL,
  position    integer NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  product_id text NOT NULL REFERENCES products,
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS cart_items (
  user_id    integer NOT NULL REFERENCES users ON DELETE CASCADE,
  product_id text NOT NULL REFERENCES products,
  quantity   integer NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  added_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users,
  status     text NOT NULL DEFAULT 'preparing' CHECK (status IN ('preparing', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_user_id ON orders (user_id);

-- The name and price are copied, so later changes to a product don't change old orders.
CREATE TABLE IF NOT EXISTS order_items (
  order_id     integer NOT NULL REFERENCES orders ON DELETE CASCADE,
  product_id   text NOT NULL REFERENCES products,
  product_name text NOT NULL,
  price_cents  integer NOT NULL,
  quantity     integer NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);
