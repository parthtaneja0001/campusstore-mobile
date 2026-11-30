// Local mock data for the category grid.
// The `id` is also used later in the route /category/[id].

export type Category = {
  id: string;
  name: string;
  image: string;
};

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
