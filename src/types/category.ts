// A category as the app uses it.
// The database id is a bigint; it is normalized to a string when fetched so it
// matches Expo Router params (`/category/[id]` always gives a string).
export type Category = {
  id: string;
  name: string;
  image: string;
};
