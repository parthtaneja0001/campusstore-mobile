# CampusStore 🎒

A mobile campus-essentials browsing app built with **Expo + React Native + TypeScript**.
Students can explore stationery, snacks, study gear, bottles and room essentials sold at the campus store near the Library Gate.

> This is a browsing interface only — there is no checkout, cart or login.

## Run it

```bash
npm install
npx expo start        # then press a (Android), i (iOS) or scan the QR code with Expo Go
```

## Design

| Token | Value | Used for |
| --- | --- | --- |
| Primary green | `#0C7A43` | Header, Stack header, ADD buttons, active tab |
| Soft green | `#E5F3EB` | Pills, icon circles, search preview |
| Warm yellow | `#FFC83D` | Logo badge, notice icon, highlights |
| Text | `#1D1D1F` | Headings and body text |
| Danger red | `#E5484D` | "Category not found" state |
| Paper | `#F7F3EC` | Screen background |
| Font | Plus Jakarta Sans | All text (loaded with `useFonts`) |

All colours, fonts and spacing live in `src/constants/theme.ts`.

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
