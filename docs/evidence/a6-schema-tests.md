# A6 evidence — schema and constraint tests

## How these were produced

| Step | File | Where |
| --- | --- | --- |
| 1 | [`database/schema.sql`](../../database/schema.sql) | Supabase SQL Editor, fresh development project (run once) |
| 2 | [`database/tests/a6-constraint-tests.sql`](../../database/tests/a6-constraint-tests.sql) | Supabase SQL Editor (all rows rolled back) |

Run the constraint tests **before** seeding. Postgres does not rewind identity values when a test insert is rolled back. On an empty project the script resets the counters, but once rows exist it cannot, so later ids would have gaps.

## Expected result of `a6-constraint-tests.sql`

Replayed on a local PostgreSQL 14 database built from the same `schema.sql`:

| test | expected | outcome |
| --- | --- | --- |
| 01 generated category id | id is generated | PASS (id 1) |
| 02 generated product id + valid category_id | insert succeeds | PASS (id 1) |
| 03 primary keys unique | second id differs | PASS |
| 04 duplicate primary key | unique_violation | PASS (rejected) |
| 05 duplicate category name | unique_violation | PASS (rejected) |
| 06 category.name NULL | not_null_violation | PASS (rejected) |
| 07 category.image NULL | not_null_violation | PASS (rejected) |
| 08 products.price NULL | not_null_violation | PASS (rejected) |
| 09 products.category_id NULL | not_null_violation | PASS (rejected) |
| 10 negative price (-5) | check_violation | PASS (rejected) |
| 11 negative stock (-1) | check_violation | PASS (rejected) |
| 12 category_id = 999999 (missing) | foreign_key_violation | PASS (rejected) |
| 13 delete referenced category | foreign_key_violation | PASS (blocked) |
| 14 defaults on new product | stock 0, available, created_at set | PASS |
| 15 non-https image | check_violation | PASS (rejected) |
| 16 no test rows left behind | 0 rows | PASS |

RLS check at the end of `schema.sql`: `category | t`, `products | t`.

## My Supabase run

<!-- Replace with your own screenshots (no keys / passwords visible). -->
- [ ] `docs/screenshots/week3/a6-tables.png`: Table Editor showing `category` and `products`
- [ ] `docs/screenshots/week3/a6-constraint-tests.png`: the PASS table from the SQL Editor
- [ ] `docs/screenshots/week3/a6-rls.png`: RLS enabled on both tables
