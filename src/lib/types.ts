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
};

export type Catalog = {
  updated: string;
  source: string;
  items: ApiEntry[];
};
