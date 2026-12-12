-- =====================================================================
-- CampusStore — Assignment 9: controlled EMPTY catalogue demo
-- ---------------------------------------------------------------------
-- Shows Home's "No aisles yet" state WITHOUT deleting any data.
-- Use your own development project only.
--
-- The category SELECT policy is temporarily switched to USING (false):
-- the API still answers 200, but with an empty array []. Then it is restored.
-- Run STEP 1, reload the app (or remount Home), record the empty state,
-- then run STEP 2 straight away and reload again.
-- =====================================================================

-- STEP 1 — temporarily hide every category from client roles
ALTER POLICY "Anyone can read categories" ON public.category USING (false);

-- (check) expect qual = false
SELECT policyname, qual FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'category';


-- STEP 2 — RESTORE (run this right after the demo)
-- ALTER POLICY "Anyone can read categories" ON public.category USING (true);
--
-- (check) expect qual = true
-- SELECT policyname, qual FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'category';
