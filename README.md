# CampusStore 🎒

A mobile campus-essentials browsing app built with **Expo + React Native + TypeScript + Expo Router**, backed by a **Supabase (PostgreSQL)** catalogue.
Students can explore stationery, snacks, study gear, bottles and room essentials sold at the campus store next to the Library Gate. Campus staff update the catalogue in the database, with **no app rebuild**.

> This is a read-only browsing app. There is no checkout, cart, login, storage upload or realtime. **ADD** only shows a product-specific placeholder alert and writes nothing.

| Home | Explore | Category | Empty category | Not found |
| --- | --- | --- | --- | --- |
| ![Home](docs/screenshots/home.png) | ![Explore](docs/screenshots/explore.png) | ![Category](docs/screenshots/category.png) | ![Empty](docs/screenshots/empty-category.png) | ![Not found](docs/screenshots/not-found.png) |

**Week 3: live data from Supabase**

| Home (live) | Odd-count grid | Empty category | Not found | Edited in DB → app |
| --- | --- | --- | --- | --- |
| ![Home live](docs/screenshots/week3/a9-home-live.png) | ![Snacks odd grid](docs/screenshots/week3/a10-odd-grid-snacks.png) | ![Empty](docs/screenshots/week3/a10-empty-category.png) | ![Not found](docs/screenshots/week3/a10-category-not-found.png) | ![Edited](docs/screenshots/week3/a9-category-edited.png) |

## Setup

1. **Database** (your own Supabase development project). In the SQL Editor, run in this order:
   1. [`database/schema.sql`](database/schema.sql): tables, constraints, RLS on
   2. [`database/tests/a6-constraint-tests.sql`](database/tests/a6-constraint-tests.sql): optional checks (rolled back; run before seeding)
   3. [`database/seed.sql`](database/seed.sql): 5 categories + 17 products
   4. Table Editor → `category` → *Insert row*: `Fest Merch` + its image URL (see the header of `seed.sql`)
   5. [`database/permissions.sql`](database/permissions.sql): read-only grants + SELECT policies
   6. Dashboard → **Data API**: enabled, `public` schema exposed, `category` and `products` exposed
2. **App environment**

   ```bash
   cp .env.example .env
   # fill in from Supabase → Project Settings → API Keys (publishable key only)
   ```

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
   ```

   `.env` is git-ignored. Never use the secret/service-role key or the database password here.
3. **Run**

   ```bash
   npm install
   npx expo start -c     # -c clears the cache so new EXPO_PUBLIC_ values are picked up
   npx tsc --noEmit      # TypeScript check
   ```

## Architecture

```text
 ┌───────────── Expo app (publishable key only) ─────────────┐
 │ Home / Explore                    category/[id]            │
 │  useEffect([])                     useEffect([id])         │
 │  from('category')                  Promise.all([           │
 │   .select('id, name, image')        category .eq('id', id).maybeSingle(),
 │   .order('id')                      products .eq('category_id', id) ])
 │        │  map: id → String, price → Number                  │
 │        ▼                                                    │
 │  CategoryCard grid             ProductCard 2-col FlatList   │
 └───────────────┬────────────────────────────────────────────┘
                 │ HTTPS  GET /rest/v1/...   header apikey
                 ▼
 ┌──────── Supabase Data API (PostgREST) ────────┐
 │ exposure: public.category, public.products    │
 │ role anon / authenticated                     │
 └───────────────┬───────────────────────────────┘
                 ▼
 ┌──────── PostgreSQL ───────────────────────────┐
 │ GRANT SELECT only   (no INSERT/UPDATE/DELETE) │
 │ RLS: categories all · products is_available   │
 │ category (1) ───< products (many)             │
 └───────────────────────────────────────────────┘
```

### Schema relationship

```text
category                          products
─────────────────────             ──────────────────────────────
id          bigint PK  ◀───────┐  id           bigint PK
name        text UNIQUE        └─ category_id  bigint NOT NULL FK (ON DELETE RESTRICT)
image       text (https)          name         text
created_at  timestamptz           image        text (https)
                                  quantity     text      e.g. "750 ml"
                                  price        numeric(10,2) CHECK >= 0
                                  stock        integer   CHECK >= 0, default 0
                                  is_available boolean   default true
                                  created_at   timestamptz
```

One category has many products. Every product has exactly one existing category, so orphans and invalid prices are rejected by the database itself.

### Security model

| Layer | Setting |
| --- | --- |
| Key in the app | Publishable key only. It is public by design and runs requests as `anon` |
| Data API exposure | `public` schema; only `category` and `products` exposed |
| Grants | `anon`, `authenticated`: `SELECT` only. `INSERT/UPDATE/DELETE` revoked |
| RLS | On for both tables. `category`: all rows. `products`: `is_available = true`. No write policies |
| Secrets | Secret/service-role key and DB password are never in the app, repo, Postman export or screenshots |

## Navigation flow

```text
Root Stack  (src/app/_layout.tsx)
├── (tabs)  — bottom Tabs, header hidden
│   ├── Home     /            search preview + live category grid ──┐
│   └── Explore  /explore     live aisles + store tips ─────────────┤  router.push({ pathname: '/category/[id]', params: { id } })
└── category/[id]  /category/:id   ◀───────────────────────────────┘
      ├── loading                      → spinner card
      ├── request / config error       → "Couldn't load this aisle" + message
      ├── id not a positive number     → "Category not found" (no request sent)
      ├── maybeSingle() returns null   → "Category not found"
      ├── category, 0 products         → ListEmptyComponent ("Shelves are empty")
      └── category + products          → 2-column FlatList of ProductCards (+ layout-only filler if odd)
```

Back (header arrow, gesture or button) returns to the tab you came from.

## Folder tree

```text
campusstore-mobile/
├── database/
│   ├── schema.sql               # A6 tables, constraints, RLS
│   ├── seed.sql                 # A7 batch seed (re-runnable)
│   ├── queries.sql              # A7 query exercises
│   ├── permissions.sql          # A8 grants, policies, verification
│   └── tests/
│       ├── a6-constraint-tests.sql
│       ├── a8-role-tests.sql
│       └── a9-empty-catalogue-demo.sql
├── docs/
│   ├── evidence/                # A6–A8 expected results + write-ups
│   ├── postman/                 # A8 collection + blank environment
│   └── screenshots/
├── utils/
│   └── supabase.ts              # Supabase client from EXPO_PUBLIC_* env
├── src/
│   ├── app/
│   │   ├── _layout.tsx          # root Stack + font loading
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx      # bottom Tabs (Home, Explore)
│   │   │   ├── index.tsx        # Home: live categories
│   │   │   └── explore.tsx      # Explore: live categories
│   │   └── category/
│   │       └── [id].tsx         # live category + products
│   ├── components/
│   │   ├── CategoryCard.tsx     # reusable category tile
│   │   ├── ProductCard.tsx      # reusable product tile with ADD
│   │   └── StatusMessage.tsx    # loading / error / empty card
│   ├── constants/theme.ts       # colours, fonts, spacing, radius
│   ├── lib/format.ts            # ₹ price formatting
│   └── types/
│       ├── category.ts
│       └── product.ts
├── .env.example                 # blank placeholders (.env is ignored)
└── README.md
```

## TypeScript models

```ts
// src/types/category.ts
export type Category = { id: string; name: string; image: string };

// src/types/product.ts
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string; // replaces A5's categoryId; matches the DB column
  quantity: string;    // pack size, e.g. "750 ml"
  price: number;       // numeric in the DB, "₹" added only in the UI
};
```

Database ids are `bigint`. They are converted with `String(...)` when fetched because Expo Router params are strings. `price` is converted with `Number(...)`.

## Catalogue (Supabase seed)

| Category | Products | Count |
| --- | --- | --- |
| Stationery | A5 Spiral Notebook, Black Gel Pen, Colour Pencil Set, Fountain Pen & Lecture Notes Pad | 4 |
| Snacks | Baked Snack Mix Party Pack, Café Latte Premix Sachets, Classic Salted Potato Chips | 3 |
| Study Gear | Laptop Backpack, Over-Ear Study Headphones, Pocket Calculator, Wireless Mouse | 4 |
| Bottles & Mugs | Ceramic Coffee Mug, Insulated Steel Bottle, Packaged Drinking Water | 3 |
| Room Essentials | Bedside Desk Lamp, Canvas Laundry Tote, Wooden Study Stool | 3 |
| Fest Merch | *(none: valid empty category, inserted manually in the Table Editor)* | 0 |

## Test scenarios

### Week 2 regression (still passing)

| # | Steps | Expected |
| --- | --- | --- |
| 1 | Type `  pens ` in search | Clear (×) appears; preview reads **Searching for: pens** (trimmed). No backend search |
| 2 | Tap × | Input, clear button and preview disappear |
| 3 | Tap a category on Home or Explore | Stack pushes `/category/<real id>` with the category name as title |
| 4 | Back / swipe back | Returns to the tab you came from; tabs still visible |
| 5 | Tap **ADD** on Wireless Mouse | Alert: "Wireless Mouse (₹499) will be addable soon." Nothing is written |

### Week 3 live data

| # | Steps | Expected |
| --- | --- | --- |
| 6 | Open the app with `.env` set | Spinner, then 6 live categories on Home and "6 aisles" on Explore |
| 7 | Edit a category name or image in Table Editor, reload the app | Home shows the change, with no source edit |
| 8 | Open Snacks (3 products) | 3 cards; last card stays half width; header says **3 items** (filler not counted) |
| 9 | Open Stationery / Study Gear (4) | Only that category's products, 2 full rows |
| 10 | Open Fest Merch | Hero + **0 items** + "Shelves are empty" |
| 11 | Open `/category/999` (and `/category/abc`) | **Category not found**, no crash |
| 12 | Insert a product into Room Essentials in Table Editor, reopen it | New card appears; count goes 3 → 4 |
| 13 | Update a product's price/name/image, reopen its category | Updated value shown |
| 14 | Open Snacks, Back, open Study Gear | Study Gear never flashes Snacks products (state reset on id change) |
| 15 | Rename `.env` and restart with `-c` | Readable "Supabase is not configured…" on Home, Explore and Category |
| 16 | Wrong key in `.env`, or airplane mode | Request error card with Supabase's message (distinct from empty / not found) |
| 17 | Run [`a9-empty-catalogue-demo.sql`](database/tests/a9-empty-catalogue-demo.sql) step 1, reload; then step 2 | "No aisles yet", then categories return |
| 18 | `npx tsc --noEmit` | No errors |

### Known image / network limitations

- Images are third-party HTTPS URLs (Unsplash, plus one temporary `placehold.co` PNG until the A7 update). They can change, be rate-limited or fail offline. Cards then show an icon fallback instead of breaking the layout.
- `placehold.co` must be requested as **PNG** (`/png?text=…`). Its default SVG does not render with React Native `Image`.
- Changes in the database appear the next time a screen mounts (open the category again or reload). There is no realtime subscription, by design.

## Design

| Token | Value | Used for |
| --- | --- | --- |
| Primary green | `#0C7A43` | Header, Stack header, ADD buttons, active tab |
| Soft green | `#E5F3EB` | Pills, icon circles, search preview |
| Warm yellow | `#FFC83D` | Logo badge, notice icon, highlights |
| Text | `#1D1D1F` | Headings and body text |
| Danger red | `#E5484D` | "Category not found" state |
| Paper | `#F7F3EC` | Screen background |
| Font | Plus Jakarta Sans | All text (loaded once with `useFonts` in the root layout) |

## Milestone log

### Assignment 1 — Static Home shell
- Home screen rendered inside `SafeAreaView` (top edge) with a green campus header.
- Header row (`flexDirection: 'row'`) with app logo/name and campus location pill, plus a tagline *"Ready for your next class?"*.
- Search `TextInput` with an informative placeholder (uncontrolled for now).
- `ScrollView` body with info chips, a **Shop by Category** title + intro text and a notice card.
- All styles via `StyleSheet.create`; every piece of text is inside `<Text>`.

### Assignment 2 — Interactive Home + data-driven categories
- Search is now a **controlled** `TextInput` (`searchQuery` + `setSearchQuery` via `useState`, bound with `value` / `onChangeText`).
- A round **clear (×) button** renders only when the input is non-empty.
- When `searchQuery.trim()` is non-empty a *"Searching for: …"* preview appears (no filtering yet, by design).
- `src/data/categories.ts` exports the `Category` type `{ id, name, image }` and 6 campus categories.
- `src/components/CategoryCard.tsx` is a reusable, accessible `Pressable` card that receives `category: Category` and an `onPress` callback. If a remote image fails it falls back to an icon.
- Home renders the grid with `categories.map(...)` (key = `category.id`) in a 2-column `flexWrap` layout.
- Tapping a card shows an `Alert` with that category's name.

### Assignment 3 — Category navigation
- Root `src/app/_layout.tsx` is a **Stack** (styled green header, Plus Jakarta title). The tab group is one screen in it; `category/[id]` is pushed on top.
- `src/app/(tabs)/_layout.tsx` is a bottom **Tabs** navigator with **Home** and **Explore** (Ionicons, safe-area aware height).
- Explore tab reuses `CategoryCard` to list every aisle plus "Good to know" store tips.
- Home and Explore call `router.push({ pathname: '/category/[id]', params: { id: category.id } })` (replaces the A2 alert).
- `src/app/category/[id].tsx` reads `id` with typed `useLocalSearchParams<{ id: string }>()` and looks it up with `categories.find(item => item.id === id)`.
- Header title uses `category?.name ?? 'Category'`. Valid ids show a hero + "Products coming next" placeholder.
- `/category/999` shows a friendly **Category not found** view with a *Back to Home* button (no crash).

### Assignment 4 — Product data and reusable cards
- `src/data/products.ts` exports the `Product` type `{ id, categoryId, name, price, quantity, image }` and **14 campus products** (2–3 in each of 5 categories). Every `categoryId` matches a real `Category.id`.
- `price` is stored as a **number**; the `₹` symbol is added only in the UI.
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void` and shows the image (with icon fallback), a quantity chip, the name (max 2 lines), the price and a **+ ADD** button.
- The category screen uses `products.filter(product => product.categoryId === id)` and renders the results with `ScrollView` + `.map()` (key = `product.id`) in a 2-column grid.
- **ADD** shows a product-specific `Alert` ("Cart coming soon"); there is no cart state, by design.
- The unknown-category view from A3 is unchanged.

### Assignment 5 — Complete browsing experience
- The category screen now uses **`FlatList`**: `data={categoryProducts}`, `renderItem={({ item }) => ...}`, `keyExtractor={item => item.id}`, `numColumns={2}`.
- `columnWrapperStyle` adds the gap between the two columns. Each cell has `maxWidth: '48%'` so an odd last card does not stretch.
- **ListHeaderComponent** holds the hero image, the "On the shelf" title and the item count pill.
- **ListEmptyComponent** explains a *valid* category with zero products (Fest Merch, id 6).
- An unknown id returns early with a **different** "Category not found" view.
- `SafeAreaView` bottom edge on the list; ADD still only shows the product alert.
- Added screenshots, navigation flow, folder tree, models and test scenarios to this README.

---

# Week 3 — Supabase backend and live catalogue

### Assignment 6 — CampusStore database (Supabase / PostgreSQL)

- Own Supabase **development** project. Explored Table Editor, SQL Editor and Data API settings. Data API enabled with the `public` schema; tables are exposed explicitly. Client read access is configured in A8.
- [`database/schema.sql`](database/schema.sql) creates both tables once (plain `CREATE TABLE`, so a second run fails instead of duplicating):

| `public.category` | type | rules |
| --- | --- | --- |
| id | bigint | `GENERATED BY DEFAULT AS IDENTITY`, **primary key** |
| name | text | `NOT NULL`, `UNIQUE`, not blank |
| image | text | `NOT NULL`, must start with `https://` |
| created_at | timestamptz | `NOT NULL DEFAULT now()` |

| `public.products` | type | rules |
| --- | --- | --- |
| id | bigint | `GENERATED BY DEFAULT AS IDENTITY`, **primary key** |
| name | text | `NOT NULL`, not blank |
| image | text | `NOT NULL`, must start with `https://` |
| quantity | text | `NOT NULL`, pack size such as `750 ml` |
| price | numeric(10,2) | `NOT NULL`, `CHECK (price >= 0)` |
| category_id | bigint | `NOT NULL`, **foreign key → category.id**, `ON DELETE RESTRICT`, `ON UPDATE CASCADE`, indexed |
| stock | integer | `NOT NULL DEFAULT 0`, `CHECK (stock >= 0)` (optional extra) |
| is_available | boolean | `NOT NULL DEFAULT true` (optional extra, used by the A8 read policy) |
| created_at | timestamptz | `NOT NULL DEFAULT now()` |

#### One-to-many relationship

```text
category (1) ───────────────< products (many)
  id  ◀──────────────────────  category_id  (NOT NULL, FK)
```

- One category has **many** products; every product belongs to **exactly one** category.
- `category_id` is `NOT NULL`, so a product can never exist without a category.
- The foreign key rejects any `category_id` that is not a real `category.id`, so orphans are impossible.
- `ON DELETE RESTRICT` blocks deleting a category that still has products. `ON UPDATE CASCADE` keeps links correct if an id ever changes.
- `price` is `numeric` (exact money, no float rounding). The `₹` is added only in the UI. `quantity` is text because it is a pack description, not a count. `stock` is the count.
- **RLS is enabled on both tables** with no policies yet, so API clients can read or write nothing. No broad write policies are ever created.
- [`database/tests/a6-constraint-tests.sql`](database/tests/a6-constraint-tests.sql) runs 16 controlled tests (generated ids, unique keys, NOT NULL, negative price and stock, missing category, restricted delete, defaults) and rolls back every row. Results: [`docs/evidence/a6-schema-tests.md`](docs/evidence/a6-schema-tests.md).
- `.env` is git-ignored and `.env.example` holds empty placeholders. No credentials are in the repository.
- The app is unchanged and still uses the local arrays from A5.

### Assignment 7 — Seeded campus catalogue and SQL exercises

- [`database/seed.sql`](database/seed.sql) batch-inserts **5 populated categories and 17 products**: the original A5 campus items plus Black Gel Pen, Pocket Calculator and Bedside Desk Lamp.
- **Fest Merch** (the 6th category, intentionally empty) was inserted **by hand in the Table Editor**. It is not in the batch, so no row is entered twice.
- Products resolve `category_id` by **joining on the category name**. No id is assumed.
- The seed is re-runnable: every row is guarded by `WHERE NOT EXISTS`, so a second run inserts 0 rows and wastes no identity values.
- Numeric prices, real pack sizes (`200 pages`, `4 × 30 g`, `750 ml` …) and HTTPS Unsplash images. One **temporary** `placehold.co` PNG (Black Gel Pen) is replaced in the update exercise.

| Category | Products | Count |
| --- | --- | --- |
| Stationery | A5 Spiral Notebook, Black Gel Pen, Colour Pencil Set, Fountain Pen & Lecture Notes Pad | 4 |
| Snacks | Baked Snack Mix Party Pack, Café Latte Premix Sachets, Classic Salted Potato Chips | **3 (odd)** |
| Study Gear | Laptop Backpack, Over-Ear Study Headphones, Pocket Calculator, Wireless Mouse | 4 |
| Bottles & Mugs | Ceramic Coffee Mug, Insulated Steel Bottle, Packaged Drinking Water | **3 (odd)** |
| Room Essentials | Bedside Desk Lamp, Canvas Laundry Tote, Wooden Study Stool | **3 (odd)** |
| Fest Merch | *(none: valid empty category)* | 0 |

- [`database/queries.sql`](database/queries.sql) answers each exercise:
  Q1/Q2 list all · Q3 one category (`WHERE category_id = (SELECT id … name = 'Snacks')`) · Q4 `ILIKE '%PEN%'` · Q5 `price < 100` · Q6 `ORDER BY price ASC` · Q7 `JOIN` to category names · Q8 `LEFT JOIN … COUNT(p.id) … GROUP BY` (keeps Fest Merch at 0) · Q9 bonus min/max/avg · Q10–Q12 targeted image `UPDATE … WHERE name AND category_id RETURNING`, then a check that exactly one row changed.
- Results: [`docs/evidence/a7-query-results.md`](docs/evidence/a7-query-results.md). No destructive bulk updates were run, and no credentials appear.
- The app still uses the A5 local arrays.

### Assignment 8 — Secure, read-only Data API

- **Keys:** only the project URL and the **publishable key** are used by clients. Requests with it run as the `anon` role. The **secret/service-role key** bypasses RLS and the **database password** is a direct privileged login. Neither may ever be in the app, Postman exports or screenshots.
- [`database/permissions.sql`](database/permissions.sql):
  1. lists existing policies first, so duplicates are spotted;
  2. `REVOKE ALL` on both tables (and their id sequences) from `PUBLIC, anon, authenticated`;
  3. `GRANT USAGE ON SCHEMA public` + `GRANT SELECT` on both tables to `anon, authenticated`;
  4. keeps RLS on and creates exactly two **SELECT-only** policies: `Anyone can read categories` (`USING (true)`) and `Anyone can read available products` (`USING (is_available = true)`). There are no write policies;
  5. verifies RLS flags, `pg_policies` and `has_table_privilege` for read/insert/update/delete.
- **Exposure vs grants vs RLS:** *exposure* decides whether the REST API has a route for the table. *Grants* decide which operations a role may run at all. *RLS policies* decide which rows those operations can see. Writes are blocked at the grant layer, so they fail loudly with `42501 permission denied` instead of silently matching 0 rows.
- [`database/tests/a8-role-tests.sql`](database/tests/a8-role-tests.sql) uses `SET ROLE anon/authenticated` to prove that reads work, updates/inserts/deletes are denied, and a product with `is_available = false` disappears (rolled back afterwards).
- **Postman:** [`docs/postman/campusstore.postman_collection.json`](docs/postman/campusstore.postman_collection.json) uses only `apikey: {{SUPABASE_PUBLISHABLE_KEY}}`. It covers all categories, all products, products by a *real* category id, price filter + sort, ILIKE, empty category, unknown id, a **no-op PATCH that must be denied (401/42501)**, a re-read showing the price unchanged, and a denied POST. Key values live only in a local Postman environment.
- Write-up and expected responses: [`docs/evidence/a8-api-tests.md`](docs/evidence/a8-api-tests.md). No mobile SDK yet; the app still uses A5 local arrays.

### Assignment 9 — Expo connected to Supabase, live Home categories

- Installed `@supabase/supabase-js`. [`utils/supabase.ts`](utils/supabase.ts) builds one client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (**publishable key only**). Session persistence is off because there is no login.
- If either variable is missing, or the URL is malformed, `supabase` is `null` and `supabaseConfigError` holds a readable message. Screens show it instead of crashing.
- `.env` is git-ignored; [`.env.example`](.env.example) has blank placeholders.
- `Category` moved to [`src/types/category.ts`](src/types/category.ts) (`id`, `name`, `image`). The numeric database id is converted with `String(row.id)` so it matches router params.
- **HomeScreen** fetches once per mount with `useState` + `useEffect([])`:
  `supabase.from('category').select('id, name, image').order('id', { ascending: true })`.
  It handles `data` and `error`, wraps network failures in `try/catch`, and uses an `active` flag in the cleanup so a late reply cannot update an unmounted screen.
- Distinct **loading** (spinner), **request error** (message from Supabase) and **empty catalogue** ("No aisles yet") states use the new reusable [`StatusMessage`](src/components/StatusMessage.tsx). Otherwise the same `CategoryCard` grid renders from fetched state. There is no hard-coded grid and no fallback to local arrays.
- **Explore** uses the same live query, so no tab shows stale local categories.
- Search preview, clear button, tabs and `router.push('/category/[id]')` are unchanged.
- **Checkpoint limitation (fixed in A10):** the category screen still reads the A5 local arrays in `src/data/`. Their ids (1–6) were aligned with the ids Supabase generated for the seed (`SELECT id, name FROM category ORDER BY id`), so every live card opens the matching aisle. Products that exist only in the database (Black Gel Pen, Pocket Calculator, Bedside Desk Lamp) appear from A10.
- Empty-catalogue demo without deleting data: [`database/tests/a9-empty-catalogue-demo.sql`](database/tests/a9-empty-catalogue-demo.sql) temporarily sets the category read policy to `USING (false)`, so the API returns `[]`. Step 2 restores it.

### Assignment 10 — Complete live product catalogue

- `Product` moved to [`src/types/product.ts`](src/types/product.ts): `id`, `name`, `image`, `category_id`, `quantity`, numeric `price`. `categoryId` was replaced by `category_id` everywhere.
- [`src/app/category/[id].tsx`](src/app/category/[id].tsx) reads the route id and runs **two independent queries together with `Promise.all`**:
  - `from('category').select('id, name, image').eq('id', id).maybeSingle()`, which returns 0 or 1 row;
  - `from('products').select('id, name, image, category_id, quantity, price').eq('category_id', id)`, filtered on the **server**, not with a local `.filter()`.
- `useEffect(..., [id])` fetches again whenever the route id changes. It first **resets** category, products and error and sets loading. An `active` flag in the cleanup discards replies for an old id or an unmounted screen.
- Distinct states: **loading** · **request/config error** (category and products errors reported separately) · **Category not found** (`maybeSingle` → `null`, or an id that is not a positive number, which never reaches the API) · **valid empty category** (`ListEmptyComponent`) · product grid.
- Ids are normalized with `String(...)` and price with `Number(...)`. Cards render the real database image URLs through the unchanged reusable `ProductCard`. Prices are shown as `₹499`, or `₹49.50` when fractional.
- Two-column `FlatList` with stable keys (`product-<id>`), the hero/title header and a **real** item count. For odd counts a **layout-only** `{ key: 'empty-cell', product: null }` is appended to the *rendered* list. Both cells use `flex: 1, minWidth: 0`, so the last card keeps the same width. The filler is never sent to or stored in the database and is not counted.
- **Removed `src/data/categories.ts` and `src/data/products.ts`.** No runtime code imports local catalogue data; every category and product comes from Supabase.
- ADD is still a product-specific placeholder `Alert`. There is no cart, counters, auth or persistence.
- README now documents architecture, schema relationship, setup, environment placeholders, security model, test scenarios and known image limitations.

## Week 3 evidence

| Milestone | Evidence |
| --- | --- |
| A6 | [`docs/evidence/a6-schema-tests.md`](docs/evidence/a6-schema-tests.md) |
| A7 | [`docs/evidence/a7-query-results.md`](docs/evidence/a7-query-results.md) |
| A8 | [`docs/evidence/a8-api-tests.md`](docs/evidence/a8-api-tests.md), [`docs/postman/`](docs/postman/) |
| A9–A10 | App screenshots below and the demo video link |

| Milestone | Screenshots |
| --- | --- |
| A6 | [Constraint tests 16/16 PASS](docs/screenshots/week3/a6-constraint-tests.png) |
| A7 | [Products per category (Fest Merch = 0)](docs/screenshots/week3/a7-count-per-category.png) · [Fest Merch inserted manually (id 6)](docs/screenshots/week3/a7-fest-merch-row.png) |
| A8 | [anon/authenticated: read only](docs/screenshots/week3/a8-privileges.png) · [Postman guest PATCH → 401 / 42501](docs/screenshots/week3/a8-postman-patch-denied.png) |
| A9 | [Home live](docs/screenshots/week3/a9-home-live.png) · [Explore live](docs/screenshots/week3/a9-explore-live.png) · [Category renamed in DB, shown on phone](docs/screenshots/week3/a9-category-edited.png) |
| A10 | [Odd-count grid (Snacks)](docs/screenshots/week3/a10-odd-grid-snacks.png) · [Updated image from Q11 (Stationery)](docs/screenshots/week3/a10-stationery-updated-image.png) · [Valid empty category](docs/screenshots/week3/a10-empty-category.png) · [Category not found](docs/screenshots/week3/a10-category-not-found.png) |

Tested on the student's Supabase development project. A6–A8 were checked in the SQL Editor and Postman. The app was run on an Android phone with Expo Go; the web screenshots are of the same live data. Test edits (category rename, product price) were reverted afterwards.

Demo video (30–60 s): *add link here*
