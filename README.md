# CampusStore 🎒

A mobile campus-essentials browsing app built with **Expo + React Native + TypeScript + Expo Router**.
Students can explore stationery, snacks, study gear, bottles and room essentials sold at the campus store next to the Library Gate.

> This is a browsing interface only. There is no checkout, cart, login, API or storage. **ADD** shows a placeholder alert.

| Home | Explore | Category | Empty category | Not found |
| --- | --- | --- | --- | --- |
| ![Home](docs/screenshots/home.png) | ![Explore](docs/screenshots/explore.png) | ![Category](docs/screenshots/category.png) | ![Empty](docs/screenshots/empty-category.png) | ![Not found](docs/screenshots/not-found.png) |

## Run it

```bash
npm install
npx expo start        # press a (Android) / i (iOS) or scan the QR code with Expo Go
```

## Navigation flow

```text
Root Stack  (src/app/_layout.tsx)
├── (tabs)  — bottom Tabs, header hidden
│   ├── Home     /            search + category grid ──┐
│   └── Explore  /explore     all aisles + store tips ─┤  router.push({ pathname: '/category/[id]', params: { id } })
└── category/[id]  /category/:id   ◀──────────────────┘
      ├── valid id + products  → 2-column FlatList of ProductCards
      ├── valid id, 0 products → ListEmptyComponent ("Shelves are empty")
      └── unknown id (e.g. 999) → separate "Category not found" view
```

Back (header arrow, gesture or button) returns to the tab you came from.

## Folder tree

```text
src/
├── app/
│   ├── _layout.tsx          # root Stack + font loading
│   ├── (tabs)/
│   │   ├── _layout.tsx      # bottom Tabs (Home, Explore)
│   │   ├── index.tsx        # Home screen
│   │   └── explore.tsx      # Explore screen
│   └── category/
│       └── [id].tsx         # dynamic category screen
├── components/
│   ├── CategoryCard.tsx     # reusable category tile
│   └── ProductCard.tsx      # reusable product tile with ADD
├── constants/
│   └── theme.ts             # colours, fonts, spacing, radius
└── data/
    ├── categories.ts        # Category type + 6 categories
    └── products.ts          # Product type + 14 products
```

## TypeScript models

```ts
export type Category = {
  id: string;
  name: string;
  image: string;
};

export type Product = {
  id: string;
  categoryId: string; // must match a Category.id
  name: string;
  price: number;      // number in data, "₹" added in the UI
  quantity: string;   // pack size, e.g. "750 ml"
  image: string;
};
```

Component props:

```ts
type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps  = { product: Product;  onAdd: (product: Product) => void };
```

## Catalogue

| id | Category | Products |
| --- | --- | --- |
| 1 | Stationery | Colour Pencil Set, A5 Spiral Notebook, Fountain Pen & Lecture Notes Pad |
| 2 | Snacks | Classic Salted Potato Chips, Baked Snack Mix Party Pack, Café Latte Premix Sachets |
| 3 | Study Gear | Wireless Mouse, Over-Ear Study Headphones, Laptop Backpack |
| 4 | Bottles & Mugs | Insulated Steel Bottle, Packaged Drinking Water, Ceramic Coffee Mug |
| 5 | Room Essentials | Canvas Laundry Tote, Wooden Study Stool |
| 6 | Fest Merch | *(none, kept on purpose to show the valid-empty state)* |

## Test scenarios

| # | Steps | Expected |
| --- | --- | --- |
| 1 | Open the app | Home shows the header, location pill, search and category grid without crashing |
| 2 | Type `  pens ` in search | Clear (×) button appears; preview reads **Searching for: pens** (trimmed) |
| 3 | Type only spaces | Clear button visible, no preview |
| 4 | Tap × | Input empties, clear button and preview disappear |
| 5 | Tap **Stationery** on Home | Stack pushes `/category/1` with the title "Stationery" and 3 products in 2 columns |
| 6 | Tap categories 2–5 | Each shows only its own products; header count matches |
| 7 | Tap **ADD** on Wireless Mouse | Alert: "Wireless Mouse (₹499) will be addable soon." |
| 8 | Open **Fest Merch** | Valid header + "0 items" + **Shelves are empty** card (ListEmptyComponent) |
| 9 | Open `/category/999` | Different **Category not found** screen with a *Back to Home* button |
| 10 | Press Back / swipe back | Returns to the tab you came from; tabs still visible |
| 11 | Switch to the Explore tab and tap an aisle | Same dynamic route opens |
| 12 | Small phone / offline | Content scrolls and stays readable; failed images show an icon fallback |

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
