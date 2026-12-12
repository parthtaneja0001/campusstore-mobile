// TEMPORARY (Assignment 9 checkpoint) — removed in Assignment 10 when products
// load from Supabase. Local mock product catalogue.
// `categoryId` links each product to a Category `id` from categories.ts.
// `price` is a plain number — the ₹ symbol is added in the UI.

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

const photo = (id: string) =>
  `https://images.unsplash.com/${id}?w=500&q=80&auto=format&fit=crop`;

export const products: Product[] = [
  // 1 — Stationery
  {
    id: 'p1',
    categoryId: '1',
    name: 'Colour Pencil Set',
    price: 149,
    quantity: '24 shades',
    image: photo('photo-1513542789411-b6a5d4f31634'),
  },
  {
    id: 'p2',
    categoryId: '1',
    name: 'A5 Spiral Notebook',
    price: 89,
    quantity: '200 pages',
    image: photo('photo-1531346878377-a5be20888e57'),
  },
  {
    id: 'p3',
    categoryId: '1',
    name: 'Fountain Pen & Lecture Notes Pad',
    price: 199,
    quantity: '1 set',
    image: photo('photo-1517842645767-c639042777db'),
  },

  // 2 — Snacks
  {
    id: 'p4',
    categoryId: '2',
    name: 'Classic Salted Potato Chips',
    price: 20,
    quantity: '52 g',
    image: photo('photo-1599490659213-e2b9527bd087'),
  },
  {
    id: 'p5',
    categoryId: '2',
    name: 'Baked Snack Mix Party Pack',
    price: 120,
    quantity: '4 × 30 g',
    image: photo('photo-1566478989037-eec170784d0b'),
  },
  {
    id: 'p6',
    categoryId: '2',
    name: 'Café Latte Premix Sachets',
    price: 60,
    quantity: '10 sachets',
    image: photo('photo-1509042239860-f550ce710b93'),
  },

  // 3 — Study Gear
  {
    id: 'p7',
    categoryId: '3',
    name: 'Wireless Mouse',
    price: 499,
    quantity: '1 unit',
    image: photo('photo-1527864550417-7fd91fc51a46'),
  },
  {
    id: 'p8',
    categoryId: '3',
    name: 'Over-Ear Study Headphones',
    price: 1299,
    quantity: '1 unit',
    image: photo('photo-1583394838336-acd977736f90'),
  },
  {
    id: 'p9',
    categoryId: '3',
    name: 'Laptop Backpack',
    price: 1499,
    quantity: '25 L',
    image: photo('photo-1553062407-98eeb64c6a62'),
  },

  // 4 — Bottles & Mugs
  {
    id: 'p10',
    categoryId: '4',
    name: 'Insulated Steel Bottle',
    price: 549,
    quantity: '750 ml',
    image: photo('photo-1602143407151-7111542de6e8'),
  },
  {
    id: 'p11',
    categoryId: '4',
    name: 'Packaged Drinking Water',
    price: 20,
    quantity: '1 L',
    image: photo('photo-1523362628745-0c100150b504'),
  },
  {
    id: 'p12',
    categoryId: '4',
    name: 'Ceramic Coffee Mug',
    price: 199,
    quantity: '350 ml',
    image: photo('photo-1495474472287-4d71bcdd2085'),
  },

  // 5 — Room Essentials
  {
    id: 'p13',
    categoryId: '5',
    name: 'Canvas Laundry Tote',
    price: 249,
    quantity: '1 bag',
    image: photo('photo-1544816155-12df9643f363'),
  },
  {
    id: 'p14',
    categoryId: '5',
    name: 'Wooden Study Stool',
    price: 899,
    quantity: '1 unit',
    image: photo('photo-1503602642458-232111445657'),
  },

  // 6 — Fest Merch has no products yet (valid but empty category).
];
