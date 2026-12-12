-- =====================================================================
-- CampusStore — Assignment 6: controlled constraint tests
-- ---------------------------------------------------------------------
-- Run in the Supabase SQL Editor AFTER schema.sql (before or after
-- seeding — it works either way). Paste the whole file and press Run.
--
-- Every test row is written inside a block that is rolled back, so this
-- script leaves NO data behind. The last statement prints a PASS/FAIL table
-- — screenshot it as A6 evidence.
-- =====================================================================

CREATE TEMP TABLE IF NOT EXISTS a6_results (
  test     text,
  expected text,
  outcome  text
);
TRUNCATE a6_results;

DO $$
DECLARE
  results  text[][] := ARRAY[]::text[][];
  cat_id   bigint;
  cat_id_2 bigint;
  prod_id  bigint;
BEGIN
  -- Everything inside this block is undone by the final RAISE.
  BEGIN
    -- 1. Identity: a new category receives a generated id
    INSERT INTO public.category (name, image)
    VALUES ('__a6 test category__', 'https://placehold.co/300x300/png?text=Test')
    RETURNING id INTO cat_id;
    results := results || ARRAY[['01 generated category id', 'id is generated',
      CASE WHEN cat_id IS NOT NULL THEN 'PASS (id ' || cat_id || ')' ELSE 'FAIL' END]];

    -- 2. Identity + valid FK: a new product receives a generated id
    INSERT INTO public.products (name, image, quantity, price, category_id)
    VALUES ('__a6 test product__', 'https://placehold.co/300x300/png?text=Test', '1 unit', 10, cat_id)
    RETURNING id INTO prod_id;
    results := results || ARRAY[['02 generated product id + valid category_id', 'insert succeeds',
      CASE WHEN prod_id IS NOT NULL THEN 'PASS (id ' || prod_id || ')' ELSE 'FAIL' END]];

    -- 3. Primary keys are unique (second generated id differs)
    INSERT INTO public.category (name, image)
    VALUES ('__a6 test category 2__', 'https://placehold.co/300x300/png?text=Test')
    RETURNING id INTO cat_id_2;
    results := results || ARRAY[['03 primary keys unique', 'second id differs',
      CASE WHEN cat_id_2 <> cat_id THEN 'PASS' ELSE 'FAIL' END]];

    -- 4. Duplicate primary key rejected
    BEGIN
      INSERT INTO public.category (id, name, image)
      VALUES (cat_id, '__a6 dup pk__', 'https://placehold.co/300x300/png?text=Test');
      results := results || ARRAY[['04 duplicate primary key', 'unique_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN unique_violation THEN
      results := results || ARRAY[['04 duplicate primary key', 'unique_violation', 'PASS (rejected)']];
    END;

    -- 5. Duplicate category name rejected
    BEGIN
      INSERT INTO public.category (name, image)
      VALUES ('__a6 test category__', 'https://placehold.co/300x300/png?text=Test');
      results := results || ARRAY[['05 duplicate category name', 'unique_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN unique_violation THEN
      results := results || ARRAY[['05 duplicate category name', 'unique_violation', 'PASS (rejected)']];
    END;

    -- 6. NULL category name rejected
    BEGIN
      INSERT INTO public.category (name, image) VALUES (NULL, 'https://placehold.co/300x300/png?text=Test');
      results := results || ARRAY[['06 category.name NULL', 'not_null_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN not_null_violation THEN
      results := results || ARRAY[['06 category.name NULL', 'not_null_violation', 'PASS (rejected)']];
    END;

    -- 7. NULL category image rejected
    BEGIN
      INSERT INTO public.category (name, image) VALUES ('__a6 no image__', NULL);
      results := results || ARRAY[['07 category.image NULL', 'not_null_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN not_null_violation THEN
      results := results || ARRAY[['07 category.image NULL', 'not_null_violation', 'PASS (rejected)']];
    END;

    -- 8. NULL product price rejected
    BEGIN
      INSERT INTO public.products (name, image, quantity, price, category_id)
      VALUES ('__a6 null price__', 'https://placehold.co/300x300/png?text=Test', '1 unit', NULL, cat_id);
      results := results || ARRAY[['08 products.price NULL', 'not_null_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN not_null_violation THEN
      results := results || ARRAY[['08 products.price NULL', 'not_null_violation', 'PASS (rejected)']];
    END;

    -- 9. NULL category_id rejected (every product needs a category)
    BEGIN
      INSERT INTO public.products (name, image, quantity, price, category_id)
      VALUES ('__a6 no category__', 'https://placehold.co/300x300/png?text=Test', '1 unit', 10, NULL);
      results := results || ARRAY[['09 products.category_id NULL', 'not_null_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN not_null_violation THEN
      results := results || ARRAY[['09 products.category_id NULL', 'not_null_violation', 'PASS (rejected)']];
    END;

    -- 10. Negative price rejected
    BEGIN
      INSERT INTO public.products (name, image, quantity, price, category_id)
      VALUES ('__a6 negative price__', 'https://placehold.co/300x300/png?text=Test', '1 unit', -5, cat_id);
      results := results || ARRAY[['10 negative price (-5)', 'check_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN check_violation THEN
      results := results || ARRAY[['10 negative price (-5)', 'check_violation', 'PASS (rejected)']];
    END;

    -- 11. Negative stock rejected
    BEGIN
      INSERT INTO public.products (name, image, quantity, price, category_id, stock)
      VALUES ('__a6 negative stock__', 'https://placehold.co/300x300/png?text=Test', '1 unit', 10, cat_id, -1);
      results := results || ARRAY[['11 negative stock (-1)', 'check_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN check_violation THEN
      results := results || ARRAY[['11 negative stock (-1)', 'check_violation', 'PASS (rejected)']];
    END;

    -- 12. Invalid category reference rejected (id that does not exist)
    BEGIN
      INSERT INTO public.products (name, image, quantity, price, category_id)
      VALUES ('__a6 orphan__', 'https://placehold.co/300x300/png?text=Test', '1 unit', 10, 999999);
      results := results || ARRAY[['12 category_id = 999999 (missing)', 'foreign_key_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN foreign_key_violation THEN
      results := results || ARRAY[['12 category_id = 999999 (missing)', 'foreign_key_violation', 'PASS (rejected)']];
    END;

    -- 13. Deleting a category that still has products is blocked (ON DELETE RESTRICT)
    BEGIN
      DELETE FROM public.category WHERE id = cat_id;
      results := results || ARRAY[['13 delete referenced category', 'foreign_key_violation', 'FAIL (deleted)']];
    EXCEPTION WHEN foreign_key_violation THEN
      results := results || ARRAY[['13 delete referenced category', 'foreign_key_violation', 'PASS (blocked)']];
    END;

    -- 14. Defaults: stock 0, is_available true, created_at set
    results := results || ARRAY[['14 defaults on new product', 'stock 0, available, created_at set',
      (SELECT CASE WHEN stock = 0 AND is_available AND created_at IS NOT NULL
                   THEN 'PASS' ELSE 'FAIL' END
       FROM public.products WHERE id = prod_id)]];

    -- 15. Non-HTTPS image rejected
    BEGIN
      INSERT INTO public.category (name, image) VALUES ('__a6 http image__', 'http://example.com/a.png');
      results := results || ARRAY[['15 non-https image', 'check_violation', 'FAIL (accepted)']];
    EXCEPTION WHEN check_violation THEN
      results := results || ARRAY[['15 non-https image', 'check_violation', 'PASS (rejected)']];
    END;

    -- Undo every successful test insert above.
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'a6_rollback';
  EXCEPTION WHEN raise_exception THEN
    NULL; -- rolled back on purpose
  END;

  INSERT INTO a6_results
  SELECT results[i][1], results[i][2], results[i][3]
  FROM generate_subscripts(results, 1) AS i;
END
$$;

-- Rolled-back inserts still consume identity values. On a fresh project with
-- no rows yet, reset the counters so the real seed starts again at id 1.
SELECT setval(pg_get_serial_sequence('public.category', 'id'), 1, false)
WHERE NOT EXISTS (SELECT 1 FROM public.category);
SELECT setval(pg_get_serial_sequence('public.products', 'id'), 1, false)
WHERE NOT EXISTS (SELECT 1 FROM public.products);

-- No test rows may remain
INSERT INTO a6_results
SELECT '16 no test rows left behind', '0 rows',
       CASE WHEN count(*) = 0 THEN 'PASS' ELSE 'FAIL (' || count(*) || ' rows)' END
FROM (
  SELECT id FROM public.category WHERE name LIKE '\_\_a6%'
  UNION ALL
  SELECT id FROM public.products WHERE name LIKE '\_\_a6%'
) AS leftovers;

SELECT test, expected, outcome FROM a6_results ORDER BY test;
