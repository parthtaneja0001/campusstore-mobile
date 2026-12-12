// A product as the app uses it, matching the columns of public.products.
// `id` and `category_id` are bigint in the database and normalized to strings
// when fetched (router params are strings); `price` is normalized to a number.
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string; // pack size, e.g. "750 ml" — not stock
  price: number; // rupees; the "₹" is added only in the UI
};
