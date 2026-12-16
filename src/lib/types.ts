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
  freeOffer: string;
  paidOffer: string;
  freeDocs: string;
  paidDocs: string;
};

export type Catalog = {
  updated: string;
  source: string;
  items: ApiEntry[];
};
