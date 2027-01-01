-- The products in the store. Edit them here: the backend copies this file into
-- the products table after every restart.
INSERT INTO products (position, id, category, name, price_cents, image, description, specs) VALUES
  (1, 'macbook-air-13-m3', 'laptop', 'Apple MacBook Air 13 (M3)', 119900, '/products/macbook-air-13-m3.svg',
   'A thin, silent laptop with no fan. It suits study, office work and travel, and the battery lasts a full day.',
   ARRAY['Apple M3', '16 GB memory', '512 GB storage', '13.6-inch display']),
  (2, 'dell-xps-13', 'laptop', 'Dell XPS 13 (9340)', 129900, '/products/dell-xps-13.svg',
   'A compact Windows laptop with a display that reaches almost to the edges, in a light aluminium body.',
   ARRAY['Intel Core Ultra 7', '16 GB memory', '512 GB storage', '13.4-inch display']),
  (3, 'thinkpad-x1-carbon', 'laptop', 'Lenovo ThinkPad X1 Carbon Gen 12', 169900, '/products/thinkpad-x1-carbon.svg',
   'A business laptop that weighs little more than a kilogram, with a comfortable keyboard for long writing days.',
   ARRAY['Intel Core Ultra 7', '32 GB memory', '1 TB storage', '14-inch display']),
  (4, 'rog-zephyrus-g14', 'laptop', 'ASUS ROG Zephyrus G14 (2024)', 179900, '/products/rog-zephyrus-g14.svg',
   'A gaming laptop small enough to carry every day. Its dedicated graphics card also handles video editing and 3D work.',
   ARRAY['AMD Ryzen 9', 'GeForce RTX 4060', '16 GB memory', '14-inch 120 Hz OLED']),
  (5, 'iphone-15', 'phone', 'Apple iPhone 15', 69900, '/products/iphone-15.svg',
   'A bright display, a detailed main camera and USB-C charging, in a size that fits one hand.',
   ARRAY['6.1-inch OLED', '128 GB storage', '48 MP camera', 'USB-C']),
  (6, 'galaxy-s24', 'phone', 'Samsung Galaxy S24', 64900, '/products/galaxy-s24.svg',
   'A compact Android phone with a smooth display and three rear cameras, including a 3x zoom.',
   ARRAY['6.2-inch 120 Hz AMOLED', '128 GB storage', '50 MP camera', '8 GB memory']),
  (7, 'pixel-8', 'phone', 'Google Pixel 8', 49900, '/products/pixel-8.svg',
   'Google''s own Android phone. It takes strong photos in low light and comes with seven years of updates.',
   ARRAY['6.2-inch 120 Hz OLED', '128 GB storage', '50 MP camera', '8 GB memory']),
  (8, 'fairphone-5', 'phone', 'Fairphone 5', 59900, '/products/fairphone-5.svg',
   'A phone built to last: you can replace the battery, the screen and other parts at home with a screwdriver.',
   ARRAY['6.46-inch 90 Hz OLED', '256 GB storage', '50 MP camera', 'Replaceable battery'])
ON CONFLICT (id) DO UPDATE SET
  position = excluded.position, category = excluded.category, name = excluded.name,
  price_cents = excluded.price_cents, image = excluded.image,
  description = excluded.description, specs = excluded.specs;
