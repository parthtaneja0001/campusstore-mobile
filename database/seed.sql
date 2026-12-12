-- =====================================================================
-- CampusStore — Assignment 7: seed the campus catalogue
-- ---------------------------------------------------------------------
-- Run in the Supabase SQL Editor AFTER schema.sql.
--
-- Two insertion methods are used, for DIFFERENT rows (nothing is entered twice):
--
--   A. Batch SQL (this file): 5 populated categories + 17 products.
--   B. Manual Table Editor insert (done by hand AFTER running this file):
--        Table Editor → category → Insert → Insert row
--          name  = Fest Merch
--          image = https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600&q=80&auto=format&fit=crop
--        Leave id and created_at empty so their defaults are used.
--      Fest Merch deliberately has NO products. It is used to test the
--      "valid but empty category" state and the LEFT JOIN count in queries.sql.
--
-- The file is SAFE TO RE-RUN. A row is inserted only WHERE NOT EXISTS: a
-- category with the same (UNIQUE) name, or a product with the same name in
-- the same category. A second run inserts 0 rows and uses up no ids.
--
-- IDs are NEVER hard-coded. Products find their category_id by joining
-- on the category NAME, so the seed works whatever ids Postgres generates.
--
-- Images: HTTPS Unsplash photos (checked when this file was written).
-- One product, "Black Gel Pen", uses a TEMPORARY placehold.co PNG.
-- queries.sql (Q11) swaps it for a real photo with a targeted UPDATE.
-- =====================================================================


-- ---------------------------------------------------------------------
-- A. Categories (5 populated aisles; Fest Merch is added manually)
-- ---------------------------------------------------------------------
-- WHERE NOT EXISTS skips rows that are already there BEFORE an id is generated.
-- (ON CONFLICT alone would still use up an identity value for each skipped
-- row, leaving gaps.) ON CONFLICT stays as a safety net on the UNIQUE name.
INSERT INTO public.category (name, image)
SELECT v.name, v.image
FROM (
  VALUES
    ('Stationery',      'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600&q=80&auto=format&fit=crop'),
    ('Snacks',          'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=600&q=80&auto=format&fit=crop'),
    ('Study Gear',      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80&auto=format&fit=crop'),
    ('Bottles & Mugs',  'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80&auto=format&fit=crop'),
    ('Room Essentials', 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=600&q=80&auto=format&fit=crop')
) AS v(name, image)
WHERE NOT EXISTS (SELECT 1 FROM public.category AS c WHERE c.name = v.name)
ON CONFLICT (name) DO NOTHING;


-- ---------------------------------------------------------------------
-- B. Products (17), linked by category NAME → real generated id
--
--    Stationery 4 · Snacks 3 · Study Gear 4 · Bottles & Mugs 3 · Room Essentials 3
--    Odd counts (3) exist for testing the two-column grid's last cell.
-- ---------------------------------------------------------------------
INSERT INTO public.products (name, category_id, quantity, price, image, stock)
SELECT v.name, c.id, v.quantity, v.price, v.image, v.stock
FROM (
  VALUES
    -- Stationery (4)
    ('Stationery', 'Colour Pencil Set',                '24 shades',  149.00, 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=500&q=80&auto=format&fit=crop', 40),
    ('Stationery', 'A5 Spiral Notebook',               '200 pages',   89.00, 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500&q=80&auto=format&fit=crop', 120),
    ('Stationery', 'Fountain Pen & Lecture Notes Pad', '1 set',      199.00, 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=500&q=80&auto=format&fit=crop', 25),
    -- TEMPORARY placeholder image: replaced in queries.sql Q11
    ('Stationery', 'Black Gel Pen',                    '0.7 mm tip',  25.00, 'https://placehold.co/500x500/png?text=Gel+Pen',                                                 200),

    -- Snacks (3)
    ('Snacks', 'Classic Salted Potato Chips', '52 g',        20.00, 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=500&q=80&auto=format&fit=crop', 150),
    ('Snacks', 'Baked Snack Mix Party Pack',  '4 × 30 g',   120.00, 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500&q=80&auto=format&fit=crop', 35),
    ('Snacks', 'Café Latte Premix Sachets',   '10 sachets',  60.00, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&q=80&auto=format&fit=crop', 60),

    -- Study Gear (4)
    ('Study Gear', 'Wireless Mouse',            '1 unit',  499.00, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&q=80&auto=format&fit=crop', 18),
    ('Study Gear', 'Over-Ear Study Headphones', '1 unit', 1299.00, 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&q=80&auto=format&fit=crop', 8),
    ('Study Gear', 'Laptop Backpack',           '25 L',   1499.00, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80&auto=format&fit=crop',  12),
    ('Study Gear', 'Pocket Calculator',         '1 unit',  349.00, 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=500&q=80&auto=format&fit=crop', 30),

    -- Bottles & Mugs (3)
    ('Bottles & Mugs', 'Insulated Steel Bottle',  '750 ml', 549.00, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&q=80&auto=format&fit=crop', 22),
    ('Bottles & Mugs', 'Packaged Drinking Water', '1 L',     20.00, 'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=500&q=80&auto=format&fit=crop', 300),
    ('Bottles & Mugs', 'Ceramic Coffee Mug',      '350 ml', 199.00, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500&q=80&auto=format&fit=crop', 40),

    -- Room Essentials (3)
    ('Room Essentials', 'Canvas Laundry Tote', '1 bag',  249.00, 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&q=80&auto=format&fit=crop',  30),
    ('Room Essentials', 'Wooden Study Stool',  '1 unit', 899.00, 'https://images.unsplash.com/photo-1503602642458-232111445657?w=500&q=80&auto=format&fit=crop', 6),
    ('Room Essentials', 'Bedside Desk Lamp',   '1 unit', 699.00, 'https://images.unsplash.com/photo-1534105615256-13940a56ff44?w=500&q=80&auto=format&fit=crop', 10)
) AS v(category_name, name, quantity, price, image, stock)
JOIN public.category AS c ON c.name = v.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM public.products AS p
  WHERE p.name = v.name AND p.category_id = c.id
)
-- Predictable id order: grouped by category, then alphabetical.
ORDER BY c.id, v.name;


-- ---------------------------------------------------------------------
-- C. Verify (read-only)
-- ---------------------------------------------------------------------
-- Expected after this file + the manual Fest Merch row: 6 categories, 17 products
SELECT
  (SELECT count(*) FROM public.category) AS categories,
  (SELECT count(*) FROM public.products) AS products;

-- Must be 0: every product points at a real category
SELECT count(*) AS orphan_products
FROM public.products AS p
LEFT JOIN public.category AS c ON c.id = p.category_id
WHERE c.id IS NULL;

-- Actual generated ids (use these, never assume 1..6)
SELECT c.id, c.name, count(p.id) AS products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;
