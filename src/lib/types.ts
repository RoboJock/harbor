export type ApiEntry = {
  id: string;
  name: string;
  slug: string;
  url: string;
  description: string;
  auth: string | null;
  https: boolean;
  cors: string;
  categoryName: string;
  categorySlug: string;
  pricing: "free" | "paid" | "freemium";
};

export type Catalog = {
  updated: string;
  source: string;
  items: ApiEntry[];
};
