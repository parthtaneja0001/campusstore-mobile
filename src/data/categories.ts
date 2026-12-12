// TEMPORARY (Assignment 9 checkpoint) — local copy of the categories, used ONLY by
// the category screen until Assignment 10 moves it to Supabase. Home and Explore
// already load categories live from Supabase.
// The ids below are aligned with the ids Supabase generated for the seeded rows
// (check with: SELECT id, name FROM public.category ORDER BY id;).

import type { Category } from '@/types/category';

export type { Category };

const photo = (id: string) =>
  `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

export const categories: Category[] = [
  {
    id: '1',
    name: 'Stationery',
    image: photo('photo-1456735190827-d1262f71b8a3'),
  },
  {
    id: '2',
    name: 'Snacks',
    image: photo('photo-1621939514649-280e2ee25f60'),
  },
  {
    id: '3',
    name: 'Study Gear',
    image: photo('photo-1505740420928-5e560c06d30e'),
  },
  {
    id: '4',
    name: 'Bottles & Mugs',
    image: photo('photo-1602143407151-7111542de6e8'),
  },
  {
    id: '5',
    name: 'Room Essentials',
    image: photo('photo-1586105251261-72a756497a11'),
  },
  {
    id: '6',
    name: 'Fest Merch',
    image: photo('photo-1558171813-4c088753af8f'),
  },
];
