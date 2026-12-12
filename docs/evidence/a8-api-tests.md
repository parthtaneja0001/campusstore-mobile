# A8 evidence — secure, read-only Data API

## 1. Which credentials go where

| Credential | Where it lives | In the app / Postman? | Why |
| --- | --- | --- | --- |
| Project URL `https://<ref>.supabase.co` | Dashboard → Connect / Project Settings → API | ✅ yes | Just the address of the API. Not a secret. |
| Publishable key `sb_publishable_…` (legacy: `anon`) | Project Settings → API Keys | ✅ yes | Identifies the project. Requests made with it run as the **`anon`** role, which is limited by grants + RLS. Anyone can extract it from an app bundle, and that is fine **because the database itself refuses everything anon is not allowed to do**. |
| Secret key `sb_secret_…` (legacy: `service_role`) | Project Settings → API Keys | ❌ never | Bypasses RLS and has full privileges. Anyone holding it could rewrite prices or delete the catalogue. Server-side only. |
| Database password | Project Settings → Database | ❌ never | Gives a direct Postgres login as a privileged role, bypassing the Data API entirely. |

A mobile app is shipped to every phone, so **nothing in the bundle is secret**. Security must come from the database permissions, not from hiding the key.

## 2. Three separate layers

| Layer | Question it answers | CampusStore setting |
| --- | --- | --- |
| **Table exposure** (Data API settings) | Does the REST API have a route for this table at all? | Data API on; `public` schema exposed; `category` and `products` exposed |
| **Grants** (operation privileges) | May this role run SELECT / INSERT / UPDATE / DELETE on the table? | `anon`, `authenticated`: **SELECT only**. All other privileges revoked |
| **RLS policies** (row filter) | Which rows may a permitted operation see or touch? | `category`: all rows. `products`: only `is_available = true`. **No** write policies |

All three must say yes. Exposure without a grant gives `permission denied`. A grant without an RLS policy gives an empty result (`[]`). Grants are what make writes fail **loudly**. During local testing, with Supabase's default ALL grants and RLS on, an anonymous `UPDATE` did not error at all: it silently matched 0 rows. After `REVOKE`, the same request is rejected with `42501 permission denied`.

SQL Editor queries run as a privileged role, so a successful SELECT there does **not** prove the public API works. That is why the checks below use Postman with the publishable key, plus `SET ROLE anon` in [`database/tests/a8-role-tests.sql`](../../database/tests/a8-role-tests.sql).

## 3. SQL verification (from `permissions.sql`, section 4)

Expected, and confirmed on a local PostgreSQL 14 replay with Supabase-style `anon` / `authenticated` roles:

```text
 tablename | rowsecurity            tablename | policyname                          | roles                | cmd    | qual
-----------+------------            ----------+-------------------------------------+----------------------+--------+-----------------------
 category  | t                      category  | Anyone can read categories          | {anon,authenticated} | SELECT | true
 products  | t                      products  | Anyone can read available products  | {anon,authenticated} | SELECT | (is_available = true)

   role_name   |   table_name    | can_read | can_insert | can_update | can_delete
---------------+-----------------+----------+------------+------------+------------
 anon          | public.category | t        | f          | f          | f
 anon          | public.products | t        | f          | f          | f
 authenticated | public.category | t        | f          | f          | f
 authenticated | public.products | t        | f          | f          | f
```

Re-running `permissions.sql` still leaves exactly 2 policies (DROP IF EXISTS + CREATE).

`database/tests/a8-role-tests.sql` (local replay):

| test | expected | outcome |
| --- | --- | --- |
| 01 anon SELECT category | 6 rows | PASS (6) |
| 02 anon SELECT products (available only) | 17 rows | PASS (17) |
| 03 anon UPDATE products.price (no-op) | permission denied | PASS (denied) |
| 04 anon INSERT products | permission denied | PASS (denied) |
| 05 anon DELETE category | permission denied | PASS (denied) |
| 06 authenticated SELECT products | rows visible | PASS (17) |
| 07 authenticated UPDATE products | permission denied | PASS (denied) |
| 08 authenticated INSERT category | permission denied | PASS (denied) |
| 09 hidden product invisible to anon | 16 rows, hidden id absent | PASS (16) |
| 10 product restored after test | is_available = true | PASS |
| 11 RLS enabled on both tables | true, true | PASS |

## 4. Postman

Import [`docs/postman/campusstore.postman_collection.json`](../postman/campusstore.postman_collection.json) and [`campusstore.postman_environment.example.json`](../postman/campusstore.postman_environment.example.json). Fill in the two environment values **locally**, then run the collection in order. Auth = *No Auth*. The only credential header is `apikey: {{SUPABASE_PUBLISHABLE_KEY}}`.

| # | Request (prefix `{{SUPABASE_URL}}/rest/v1/`) | Expected |
| --- | --- | --- |
| 01 | `GET category?select=id,name,image&order=id.asc` | 200, 6 rows. Saves the real Snacks and Fest Merch ids |
| 02 | `GET products?select=id,name,image,category_id,quantity,price&order=id.asc` | 200, 17 rows, `price` is a JSON number |
| 03 | `GET products?…&category_id=eq.{{CATEGORY_ID}}` | 200, 3 Snacks rows, each with that `category_id` |
| 04 | `GET products?…&price=lt.100&order=price.asc` | 200, 5 rows ascending (20, 20, 25, 60, 89) |
| 05 | `GET products?…&order=price.asc` | 200, 17 rows ascending |
| 06 | `GET products?…&name=ilike.*pen*` | 200, 3 rows |
| 07 | `GET products?…&category_id=eq.{{EMPTY_CATEGORY_ID}}` | 200, `[]` (valid empty category) |
| 08 | `GET category?…&id=eq.999999` | 200, `[]` (no such category; the app shows *Category not found*) |
| 09 | `PATCH products?id=eq.{{PRODUCT_ID}}` body `{"price": <same price>}` | **401** (or 403), `"code": "42501"`, `permission denied for table products` |
| 10 | `GET products?…&id=eq.{{PRODUCT_ID}}` | 200, price **unchanged** |
| 11 | `POST products` with a fake product | **401** (or 403), nothing inserted |

### Availability test (manual)

1. Table Editor → `products` → *Wooden Study Stool* → set `is_available = false` → Save.
2. Postman **02** → 16 rows, the stool is gone. Also `GET products?select=id,name&name=eq.Wooden Study Stool` → `[]`.
3. Set `is_available = true` again → **02** → 17 rows.

## 5. My Supabase run

Results on the Supabase development project:

- Section 4 privileges: `anon` and `authenticated` can read both tables and cannot insert, update or delete.
- `a8-role-tests.sql`, run in the SQL Editor: **11/11 PASS** (reads allowed, anon/authenticated writes denied, hidden product invisible and restored, RLS on).
- Public GETs with the publishable key: 6 categories, 17 products, 3 in Snacks (`category_id=eq.2`), 5 under ₹100 in ascending order, 3 `ilike *pen*` matches, `[]` for Fest Merch and for id 999999.
- Guest **PATCH** of Wireless Mouse (id 11) with the same price returned **401 Unauthorized**, `"code": "42501"`, *permission denied for table products*. Request 10 then showed the price still **₹499**.
- The `"hint"` in that response ("Grant … UPDATE") is Postgres's standard message for a permission error. It shows the request was stopped at the grant layer. It is **not** something to apply.

| Effective privileges | Postman guest PATCH denied |
| --- | --- |
| ![Privileges](../screenshots/week3/a8-privileges.png) | ![PATCH denied](../screenshots/week3/a8-postman-patch-denied.png) |

No key is visible in any screenshot. The Postman environment holding the key is kept only locally and never exported.
