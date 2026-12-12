-- =====================================================================
-- CampusStore — Assignment 8: role simulation tests (SQL Editor)
-- ---------------------------------------------------------------------
-- Run AFTER permissions.sql. The SQL Editor normally runs as a privileged
-- role, so a plain SELECT there proves NOTHING about client access.
-- This script switches to the real client roles (anon, authenticated)
-- with SET ROLE, then tries reads and writes as those roles.
--
-- This complements, not replaces, the Postman tests in
-- docs/evidence/a8-api-tests.md. Postman goes through the real Data API
-- (exposure + grants + RLS); this script checks grants + RLS directly.
--
-- Nothing is changed: the availability test is rolled back.
-- =====================================================================

CREATE TEMP TABLE IF NOT EXISTS a8_results (test text, expected text, outcome text);
TRUNCATE a8_results;

DO $$
DECLARE
  results     text[][] := ARRAY[]::text[][];
  n_avail     bigint;
  n_visible   bigint;
  n_cat       bigint;
  target_id   bigint;
  target_name text;
BEGIN
  -- Totals as the privileged owner, for comparison
  SELECT count(*) INTO n_avail FROM public.products WHERE is_available;
  SELECT count(*) INTO n_cat FROM public.category;
  SELECT id, name INTO target_id, target_name FROM public.products ORDER BY id LIMIT 1;

  ---------------------------------------------------------------- anon reads
  SET LOCAL ROLE anon;
  SELECT count(*) INTO n_visible FROM public.category;
  results := results || ARRAY[['01 anon SELECT category', n_cat || ' rows',
    CASE WHEN n_visible = n_cat THEN 'PASS (' || n_visible || ')' ELSE 'FAIL (' || n_visible || ')' END]];

  SELECT count(*) INTO n_visible FROM public.products;
  results := results || ARRAY[['02 anon SELECT products (available only)', n_avail || ' rows',
    CASE WHEN n_visible = n_avail THEN 'PASS (' || n_visible || ')' ELSE 'FAIL (' || n_visible || ')' END]];

  ---------------------------------------------------------------- anon writes
  BEGIN
    UPDATE public.products SET price = price WHERE id = target_id;   -- no-op PATCH equivalent
    results := results || ARRAY[['03 anon UPDATE products.price (no-op)', 'permission denied', 'FAIL (allowed)']];
  EXCEPTION WHEN insufficient_privilege THEN
    results := results || ARRAY[['03 anon UPDATE products.price (no-op)', 'permission denied', 'PASS (denied)']];
  END;

  BEGIN
    INSERT INTO public.products (name, image, quantity, price, category_id)
    VALUES ('__a8 hack__', 'https://placehold.co/1.png', '1', 0, (SELECT min(id) FROM public.category));
    results := results || ARRAY[['04 anon INSERT products', 'permission denied', 'FAIL (allowed)']];
  EXCEPTION WHEN insufficient_privilege THEN
    results := results || ARRAY[['04 anon INSERT products', 'permission denied', 'PASS (denied)']];
  END;

  BEGIN
    DELETE FROM public.category WHERE false;
    results := results || ARRAY[['05 anon DELETE category', 'permission denied', 'FAIL (allowed)']];
  EXCEPTION WHEN insufficient_privilege THEN
    results := results || ARRAY[['05 anon DELETE category', 'permission denied', 'PASS (denied)']];
  END;

  ---------------------------------------------------------------- authenticated
  RESET ROLE;
  SET LOCAL ROLE authenticated;

  SELECT count(*) INTO n_visible FROM public.products;
  results := results || ARRAY[['06 authenticated SELECT products', 'rows visible',
    CASE WHEN n_visible > 0 THEN 'PASS (' || n_visible || ')' ELSE 'FAIL (0)' END]];

  BEGIN
    UPDATE public.products SET price = price WHERE id = target_id;
    results := results || ARRAY[['07 authenticated UPDATE products', 'permission denied', 'FAIL (allowed)']];
  EXCEPTION WHEN insufficient_privilege THEN
    results := results || ARRAY[['07 authenticated UPDATE products', 'permission denied', 'PASS (denied)']];
  END;

  BEGIN
    INSERT INTO public.category (name, image) VALUES ('__a8 hack__', 'https://placehold.co/1.png');
    results := results || ARRAY[['08 authenticated INSERT category', 'permission denied', 'FAIL (allowed)']];
  EXCEPTION WHEN insufficient_privilege THEN
    results := results || ARRAY[['08 authenticated INSERT category', 'permission denied', 'PASS (denied)']];
  END;

  RESET ROLE;

  ---------------------------------------------------------------- RLS row filter
  -- Hide one product as the owner, look as anon, then undo everything.
  BEGIN
    UPDATE public.products SET is_available = false WHERE id = target_id;

    SET LOCAL ROLE anon;
    SELECT count(*) INTO n_visible FROM public.products;
    results := results || ARRAY[['09 hidden product invisible to anon (' || target_name || ')',
      (n_avail - 1) || ' rows, hidden id absent',
      CASE WHEN n_visible = n_avail - 1
            AND NOT EXISTS (SELECT 1 FROM public.products WHERE id = target_id)
           THEN 'PASS (' || n_visible || ')' ELSE 'FAIL (' || n_visible || ')' END]];
    RESET ROLE;

    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'a8_rollback';
  EXCEPTION WHEN raise_exception THEN
    NULL; -- is_available change undone
  END;
  RESET ROLE;

  results := results || ARRAY[['10 product restored after test', 'is_available = true',
    (SELECT CASE WHEN is_available THEN 'PASS' ELSE 'FAIL' END FROM public.products WHERE id = target_id)]];

  INSERT INTO a8_results
  SELECT results[i][1], results[i][2], results[i][3]
  FROM generate_subscripts(results, 1) AS i;
END
$$;

INSERT INTO a8_results
SELECT '11 RLS enabled on both tables', 'true, true',
       CASE WHEN bool_and(rowsecurity) AND count(*) = 2 THEN 'PASS' ELSE 'FAIL' END
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

SELECT test, expected, outcome FROM a8_results ORDER BY test;
