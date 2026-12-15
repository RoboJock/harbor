import type { ApiEntry } from "./types";

export function matches(
  item: ApiEntry,
  filters: { q: string; category: string; auth: string; httpsOnly: boolean; cors: string },
  ignoreCategory = false,
) {
  if (!ignoreCategory && filters.category && item.categorySlug !== filters.category) return false;
  if (filters.httpsOnly && !item.https) return false;
  if ((filters.cors === "yes" || filters.cors === "no") && item.cors !== filters.cors) return false;
  if (filters.auth === "none" && item.auth) return false;
  if (filters.auth === "apiKey" && item.auth !== "apiKey") return false;
  if (filters.auth === "OAuth" && item.auth !== "OAuth") return false;
  if (filters.auth === "other" && (!item.auth || item.auth === "apiKey" || item.auth === "OAuth")) return false;

  const query = filters.q.trim().toLowerCase();
  if (!query) return true;
  return (
    item.name.toLowerCase().includes(query) ||
    item.description.toLowerCase().includes(query) ||
    item.categoryName.toLowerCase().includes(query)
  );
}

export function byCategory(a: ApiEntry, b: ApiEntry) {
  const category = a.categoryName.localeCompare(b.categoryName);
  if (category !== 0) return category;
  return a.name.localeCompare(b.name);
}

export function authLabel(auth: string | null) {
  if (!auth) return "No key";
  if (auth === "apiKey") return "API key";
  return auth;
}

export function corsLabel(cors: string) {
  if (cors === "yes") return "CORS open";
  if (cors === "no") return "No CORS";
  return "CORS unknown";
}

export function initial(name: string) {
  const letter = name.trim().charAt(0).toUpperCase();
  return /[A-Z0-9]/.test(letter) ? letter : "·";
}
