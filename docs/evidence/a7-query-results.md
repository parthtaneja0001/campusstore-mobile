# A7 evidence — seed and query results

## Seeding method (no row entered twice)

| Method | Rows | How |
| --- | --- | --- |
| Batch SQL | 5 categories + 17 products | [`database/seed.sql`](../../database/seed.sql) in the SQL Editor |
| Manual Table Editor | 1 category: **Fest Merch** | Table Editor → `category` → Insert row (id and created_at left to defaults) |

`seed.sql` inserts a row only `WHERE NOT EXISTS` an identical row, so running it a second time reports `INSERT 0 0` for both tables. It also uses up no identity values. Products get their `category_id` by joining on the category **name**, never from a hard-coded number.

## Expected results on a fresh project

The output below is from a local PostgreSQL 14 replay of `schema.sql` → `seed.sql` → manual Fest Merch insert → `queries.sql`. Image URLs are shortened (query string removed) for readability. Ids match a fresh project; if yours differ, that is fine, because nothing depends on them.

### Q1 — all categories (6)

| id | name |
| --- | --- |
| 1 | Stationery |
| 2 | Snacks |
| 3 | Study Gear |
| 4 | Bottles & Mugs |
| 5 | Room Essentials |
| 6 | Fest Merch *(manual Table Editor row)* |

### Q2 — all products (17)

| id | name | category_id | quantity | price |
| --- | --- | --- | --- | --- |
| 1 | A5 Spiral Notebook | 1 | 200 pages | 89.00 |
| 2 | Black Gel Pen | 1 | 0.7 mm tip | 25.00 |
| 3 | Colour Pencil Set | 1 | 24 shades | 149.00 |
| 4 | Fountain Pen & Lecture Notes Pad | 1 | 1 set | 199.00 |
| 5 | Baked Snack Mix Party Pack | 2 | 4 × 30 g | 120.00 |
| 6 | Café Latte Premix Sachets | 2 | 10 sachets | 60.00 |
| 7 | Classic Salted Potato Chips | 2 | 52 g | 20.00 |
| 8 | Laptop Backpack | 3 | 25 L | 1499.00 |
| 9 | Over-Ear Study Headphones | 3 | 1 unit | 1299.00 |
| 10 | Pocket Calculator | 3 | 1 unit | 349.00 |
| 11 | Wireless Mouse | 3 | 1 unit | 499.00 |
| 12 | Ceramic Coffee Mug | 4 | 350 ml | 199.00 |
| 13 | Insulated Steel Bottle | 4 | 750 ml | 549.00 |
| 14 | Packaged Drinking Water | 4 | 1 L | 20.00 |
| 15 | Bedside Desk Lamp | 5 | 1 unit | 699.00 |
| 16 | Canvas Laundry Tote | 5 | 1 bag | 249.00 |
| 17 | Wooden Study Stool | 5 | 1 unit | 899.00 |

### Q3 — products in one category (Snacks): 3 rows

Baked Snack Mix Party Pack (120.00), Café Latte Premix Sachets (60.00), Classic Salted Potato Chips (20.00).

### Q4 — `name ILIKE '%PEN%'`: 3 rows

Black Gel Pen, Colour Pencil Set, Fountain Pen & Lecture Notes Pad. The upper-case pattern still matches, which shows ILIKE ignores case.

### Q5 — price below ₹100, ascending: 5 rows

| name | price |
| --- | --- |
| Classic Salted Potato Chips | 20.00 |
| Packaged Drinking Water | 20.00 |
| Black Gel Pen | 25.00 |
| Café Latte Premix Sachets | 60.00 |
| A5 Spiral Notebook | 89.00 |

### Q6 — all products by ascending price

20.00 → 20.00 → 25.00 → 60.00 → 89.00 → 120.00 → 149.00 → 199.00 → 199.00 → 249.00 → 349.00 → 499.00 → 549.00 → 699.00 → 899.00 → 1299.00 → 1499.00 (17 rows).

### Q7 — JOIN products → category name

17 rows. Every product shows its category name, e.g. *Wireless Mouse | Study Gear*, *Bedside Desk Lamp | Room Essentials*.

### Q8 — products per category (LEFT JOIN + COUNT + GROUP BY)

| id | name | total_products |
| --- | --- | --- |
| 1 | Stationery | 4 |
| 2 | Snacks | 3 |
| 3 | Study Gear | 4 |
| 4 | Bottles & Mugs | 3 |
| 5 | Room Essentials | 3 |
| 6 | Fest Merch | **0** |

Coverage: 6 categories (≥ 5), 17 products (≥ 15), every populated category has ≥ 2, and three categories have an **odd** count of 3 for the grid test. Orphan check in `seed.sql`: `orphan_products = 0`.

### Q9 — bonus price summary

| name | total | cheapest | dearest | average |
| --- | --- | --- | --- | --- |
| Stationery | 4 | 25.00 | 199.00 | 115.50 |
| Snacks | 3 | 20.00 | 120.00 | 66.67 |
| Study Gear | 4 | 349.00 | 1499.00 | 911.50 |
| Bottles & Mugs | 3 | 20.00 | 549.00 | 256.00 |
| Room Essentials | 3 | 249.00 | 899.00 | 615.67 |
| Fest Merch | 0 | – | – | – |

### Q10 → Q12 — targeted image update

| Step | Result |
| --- | --- |
| Q10 before | Black Gel Pen → `https://placehold.co/500x500/png?text=Gel+Pen` (temporary) |
| Q11 `UPDATE … WHERE name = 'Black Gel Pen' AND category_id = (Stationery) RETURNING …` | `UPDATE 1`, 1 row returned |
| Q12 after | Black Gel Pen → `https://images.unsplash.com/photo-1583485088034-697b5bc54ccd…` |
| Q12 safety check | `rows_with_new_image = 1`, `rows_still_placeholder = 0`, `total_products = 17` |

Only the intended row changed.

## My Supabase run

Every query result on the Supabase development project matched the expected results above: 6 categories, 17 products, 0 orphans. Q11 updated exactly 1 row; Q12 returned `1 / 0 / 17`.

| Q8: products per category | Fest Merch added manually in the Table Editor (id 6) |
| --- | --- |
| ![Q8](../screenshots/week3/a7-count-per-category.png) | ![Fest Merch row](../screenshots/week3/a7-fest-merch-row.png) |
