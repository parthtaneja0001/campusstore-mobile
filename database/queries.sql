-- =====================================================================
-- CampusStore — Assignment 7: SQL query exercises
-- ---------------------------------------------------------------------
-- Run AFTER schema.sql, seed.sql and the manual Fest Merch insert.
-- Run ONE query at a time (select it in the SQL Editor and press Run)
-- so each result grid can be screenshotted. Expected results for the
-- fresh seed are recorded in docs/evidence/a7-query-results.md.
--
-- Everything is read-only except Q11. Q11 is one targeted UPDATE on one row.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Q1. List all categories
-- ---------------------------------------------------------------------
SELECT id, name, image, created_at
FROM public.category
ORDER BY id;


-- ---------------------------------------------------------------------
-- Q2. List all products
-- ---------------------------------------------------------------------
SELECT id, name, category_id, quantity, price, stock, is_available
FROM public.products
ORDER BY id;


-- ---------------------------------------------------------------------
-- Q3. Products belonging to one selected category (Snacks).
--     The id is looked up by name, not assumed.
-- ---------------------------------------------------------------------
SELECT id, name, quantity, price
FROM public.products
WHERE category_id = (SELECT id FROM public.category WHERE name = 'Snacks')
ORDER BY name;


-- ---------------------------------------------------------------------
-- Q4. Case-insensitive partial name search.
--     ILIKE ignores case, so 'PEN' matches "Black Gel Pen",
--     "Colour Pencil Set" and "Fountain Pen & Lecture Notes Pad".
-- ---------------------------------------------------------------------
SELECT id, name, price
FROM public.products
WHERE name ILIKE '%PEN%'
ORDER BY name;


-- ---------------------------------------------------------------------
-- Q5. Products priced below ₹100 (cheapest first)
-- ---------------------------------------------------------------------
SELECT id, name, quantity, price
FROM public.products
WHERE price < 100
ORDER BY price ASC, name;


-- ---------------------------------------------------------------------
-- Q6. All products sorted by ascending price
-- ---------------------------------------------------------------------
SELECT id, name, price
FROM public.products
ORDER BY price ASC, name;


-- ---------------------------------------------------------------------
-- Q7. JOIN — each product with its category name
-- ---------------------------------------------------------------------
SELECT p.id, p.name AS product, c.name AS category, p.quantity, p.price
FROM public.products AS p
JOIN public.category AS c ON c.id = p.category_id
ORDER BY c.name, p.name;


-- ---------------------------------------------------------------------
-- Q8. COUNT + GROUP BY — products per category, INCLUDING empty ones.
--     LEFT JOIN keeps Fest Merch; COUNT(p.id) counts only real matches, so
--     it shows 0 there (COUNT(*) would wrongly show 1).
-- ---------------------------------------------------------------------
SELECT c.id, c.name, COUNT(p.id) AS total_products
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;


-- ---------------------------------------------------------------------
-- Q9. Bonus — catalogue value check: cheapest, dearest and average price per category
-- ---------------------------------------------------------------------
SELECT c.name,
       COUNT(p.id)            AS total_products,
       MIN(p.price)           AS cheapest,
       MAX(p.price)           AS dearest,
       ROUND(AVG(p.price), 2) AS average_price
FROM public.category AS c
LEFT JOIN public.products AS p ON p.category_id = c.id
GROUP BY c.id, c.name
ORDER BY c.id;


-- ---------------------------------------------------------------------
-- Q10. BEFORE the update — note the current (temporary) image
-- ---------------------------------------------------------------------
SELECT id, name, image
FROM public.products
WHERE name = 'Black Gel Pen'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Stationery');


-- ---------------------------------------------------------------------
-- Q11. Targeted UPDATE — swap ONE product's temporary placeholder image
--      for a real photo. The WHERE clause names the exact product AND its
--      category, so only that one row can match. RETURNING shows the row
--      that changed; it must be exactly 1 row.
--      Re-running it is harmless (same value is written again).
-- ---------------------------------------------------------------------
UPDATE public.products
SET image = 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=500&q=80&auto=format&fit=crop'
WHERE name = 'Black Gel Pen'
  AND category_id = (SELECT id FROM public.category WHERE name = 'Stationery')
RETURNING id, name, image;


-- ---------------------------------------------------------------------
-- Q12. AFTER the update — verify
--      a) the pen now has the new image
--      b) no other product was touched: exactly one row uses the new URL,
--         and no products still use the placeholder host
-- ---------------------------------------------------------------------
SELECT id, name, image
FROM public.products
WHERE name = 'Black Gel Pen';

SELECT
  COUNT(*) FILTER (WHERE image LIKE '%photo-1583485088034-697b5bc54ccd%') AS rows_with_new_image,      -- expect 1
  COUNT(*) FILTER (WHERE image LIKE 'https://placehold.co/%')             AS rows_still_placeholder,   -- expect 0
  COUNT(*)                                                                AS total_products            -- expect 17 (unchanged)
FROM public.products;
