-- =====================================================================
-- CampusStore — Assignment 8: read-only Data API permissions
-- ---------------------------------------------------------------------
-- Goal: anyone may READ the public catalogue; nobody using the
-- publishable key may INSERT, UPDATE or DELETE it.
--
-- Three separate layers must all allow a request:
--   1. Table EXPOSURE — Dashboard → Data API: the API is enabled, the
--      public schema is exposed, and category + products are exposed
--      tables. Without this PostgREST has no route for the table.
--   2. GRANTS (operation privileges) — which SQL commands a role may
--      run on a table at all (SELECT / INSERT / UPDATE / DELETE).
--   3. RLS POLICIES (row filters) — which ROWS a permitted command may see
--      or change. With RLS on and no matching policy, the answer is "none".
--
-- Client roles: a request with only the publishable key runs as `anon`.
-- A signed-in user's request runs as `authenticated` (no login in this app yet).
--
-- Run in the SQL Editor AFTER schema.sql and seed.sql. Safe to re-run.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 0. INSPECT FIRST — existing policies on the two tables.
--    If this lists any policy NOT named in step 3 (e.g. one created in
--    the UI), review it and drop it with:
--      DROP POLICY "<policyname>" ON public.<tablename>;
--    so that you do not end up with duplicates (permissive policies OR together).
-- ---------------------------------------------------------------------
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products')
ORDER BY tablename, policyname;


-- ---------------------------------------------------------------------
-- 1. GRANTS — start from nothing, then give back SELECT only
-- ---------------------------------------------------------------------
-- Supabase gives client roles broad default privileges on new public tables.
-- Remove all of them (INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER).
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products
  FROM PUBLIC, anon, authenticated;

-- The identity sequences are only needed for INSERT, which clients may not do.
REVOKE ALL PRIVILEGES ON SEQUENCE public.category_id_seq, public.products_id_seq
  FROM PUBLIC, anon, authenticated;

-- Read-only access for the two client roles.
GRANT USAGE  ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;


-- ---------------------------------------------------------------------
-- 2. RLS stays ON (already enabled in schema.sql; repeating it is harmless)
-- ---------------------------------------------------------------------
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;


-- ---------------------------------------------------------------------
-- 3. SELECT-only policies. DROP IF EXISTS + CREATE keeps exactly one
--    policy of each name when this file is re-run.
--    There are deliberately NO insert/update/delete policies.
-- ---------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can read categories" ON public.category;
CREATE POLICY "Anyone can read categories"
  ON public.category
  FOR SELECT
  TO anon, authenticated
  USING (true);                -- every category is intentionally public

DROP POLICY IF EXISTS "Anyone can read available products" ON public.products;
CREATE POLICY "Anyone can read available products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_available = true); -- hidden products never leave the database


-- ---------------------------------------------------------------------
-- 4. VERIFY (read-only). Screenshot each result for A8 evidence.
-- ---------------------------------------------------------------------
-- 4a. RLS is enabled → expect true, true
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND tablename IN ('category', 'products');

-- 4b. Exactly two policies, both SELECT → expect 2 rows, cmd = SELECT
SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename IN ('category', 'products')
ORDER BY tablename, policyname;

-- 4c. Effective privileges → expect can_read true, all writes false (4 rows)
SELECT role_name, table_name,
  has_table_privilege(role_name, table_name, 'SELECT') AS can_read,
  has_table_privilege(role_name, table_name, 'INSERT') AS can_insert,
  has_table_privilege(role_name, table_name, 'UPDATE') AS can_update,
  has_table_privilege(role_name, table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t(table_name)
ORDER BY role_name, table_name;

-- 4d. Raw grants on the two tables (column-level grants would also show here)
SELECT grantee, table_name, string_agg(privilege_type, ', ' ORDER BY privilege_type) AS privileges
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('category', 'products')
  AND grantee IN ('anon', 'authenticated', 'PUBLIC')
GROUP BY grantee, table_name
ORDER BY grantee, table_name;

SELECT grantee, table_name, column_name, privilege_type
FROM information_schema.column_privileges
WHERE table_schema = 'public'
  AND table_name IN ('category', 'products')
  AND grantee IN ('anon', 'authenticated')
  AND privilege_type <> 'SELECT';   -- expect 0 rows
