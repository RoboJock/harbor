import type { ApiEntry, Catalog } from "./types";

export function readCatalog(data: unknown): Catalog | null {
  if (!data || typeof data !== "object") return null;
  const file = data as { updated?: unknown; source?: unknown; items?: unknown };
  if (!Array.isArray(file.items)) return null;

  const items: ApiEntry[] = [];
  for (const raw of file.items) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    if (typeof item.id !== "number" || typeof item.name !== "string" || typeof item.url !== "string") continue;
    if (typeof item.categoryName !== "string" || typeof item.categorySlug !== "string") continue;
    items.push({
      id: String(item.id),
      name: item.name,
      slug: typeof item.slug === "string" ? item.slug : String(item.id),
      url: item.url,
      description: typeof item.description === "string" ? item.description : "",
      auth: typeof item.auth === "string" && item.auth ? item.auth : null,
      https: item.https === true,
      cors: item.cors === "yes" || item.cors === "no" ? item.cors : "unknown",
      categoryName: item.categoryName,
      categorySlug: item.categorySlug,
      pricing: item.pricing === "paid" || item.pricing === "freemium" ? item.pricing : "free",
      freeOffer: typeof item.freeOffer === "string" ? item.freeOffer.slice(0, 400) : "",
      paidOffer: typeof item.paidOffer === "string" ? item.paidOffer.slice(0, 400) : "",
      freeDocs: typeof item.freeDocs === "string" ? item.freeDocs : "",
      paidDocs: typeof item.paidDocs === "string" ? item.paidDocs : "",
    });
  }

  return {
    updated: typeof file.updated === "string" ? file.updated : "",
    source: typeof file.source === "string" ? file.source : "https://publicapis.lol/api/apis",
    items,
  };
}

export function safeUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return parsed.href;
  } catch {
    return "";
  }
  return "";
}
