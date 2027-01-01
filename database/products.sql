-- The products in the store. Edit them here: the backend copies this file into
-- the products table after every restart. The pictures are in
-- frontend/public/products, and CREDITS.md there says where they come from.
INSERT INTO products (position, id, category, name, price_cents, image, description, specs) VALUES
  (1, 'macbook-air-13', 'laptop', 'Apple MacBook Air 13 (M1)', 79900, '/products/macbook-air-13.webp',
   'A thin, silent laptop with no fan. It suits study, office work and travel, and the battery lasts a full day.',
   ARRAY['Apple M1', '8 GB memory', '256 GB storage', '13.3-inch display']),
  (2, 'dell-xps-13', 'laptop', 'Dell XPS 13 (9310)', 99900, '/products/dell-xps-13.webp',
   'A compact Windows laptop with a display that reaches almost to the edges, in a light aluminium body.',
   ARRAY['Intel Core i7', '16 GB memory', '512 GB storage', '13.4-inch display']),
  (3, 'surface-laptop-3', 'laptop', 'Microsoft Surface Laptop 3', 69900, '/products/surface-laptop-3.webp',
   'A light laptop with a touchscreen and a soft fabric keyboard. Its tall display shows more of a page at once.',
   ARRAY['Intel Core i5', '8 GB memory', '256 GB storage', '13.5-inch touchscreen']),
  (4, 'thinkbook-16', 'laptop', 'Lenovo ThinkBook 16', 109900, '/products/thinkbook-16.webp',
   'A large display and a full keyboard with a number pad, for spreadsheets, office work and long days at a desk.',
   ARRAY['Intel Core Ultra 7', '16 GB memory', '512 GB storage', '16-inch display']),
  (5, 'iphone-15', 'phone', 'Apple iPhone 15', 69900, '/products/iphone-15.webp',
   'A bright display, a detailed main camera and USB-C charging, in a size that fits one hand.',
   ARRAY['6.1-inch OLED', '128 GB storage', '48 MP camera', 'USB-C']),
  (6, 'galaxy-s24', 'phone', 'Samsung Galaxy S24', 64900, '/products/galaxy-s24.webp',
   'A compact Android phone with a smooth display and three rear cameras, including a 3x zoom.',
   ARRAY['6.2-inch 120 Hz AMOLED', '128 GB storage', '50 MP camera', '8 GB memory']),
  (7, 'pixel-8', 'phone', 'Google Pixel 8', 49900, '/products/pixel-8.webp',
   'Google''s own Android phone. It takes strong photos in low light and comes with seven years of updates.',
   ARRAY['6.2-inch 120 Hz OLED', '128 GB storage', '50 MP camera', '8 GB memory']),
  (8, 'nothing-phone-1', 'phone', 'Nothing Phone (1)', 29900, '/products/nothing-phone-1.webp',
   'An Android phone with a see-through back. Lights under the glass show calls and notifications.',
   ARRAY['6.55-inch 120 Hz OLED', '128 GB storage', '50 MP camera', '8 GB memory'])
ON CONFLICT (id) DO UPDATE SET
  position = excluded.position, category = excluded.category, name = excluded.name,
  price_cents = excluded.price_cents, image = excluded.image,
  description = excluded.description, specs = excluded.specs;
