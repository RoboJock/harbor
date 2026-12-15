import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const endpoint = "https://publicapis.lol/api/apis";
const outPath = fileURLToPath(new URL("../public/catalog.json", import.meta.url));

async function getPage(page) {
  const url = `${endpoint}?page=${page}`;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "HarborCatalogRefresh/0.1",
      },
    });
    if (response.ok) return response.json();
    if (response.status === 429 || response.status >= 500) {
      await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      continue;
    }
    throw new Error(`Page ${page} failed with ${response.status}`);
  }
  throw new Error(`Page ${page} failed after retries`);
}

function slim(item) {
  if (!item || typeof item.id !== "number" || typeof item.name !== "string") return null;
  if (typeof item.url !== "string" || typeof item.categoryName !== "string") return null;
  if (typeof item.categorySlug !== "string") return null;
  return {
    id: item.id,
    name: item.name.slice(0, 120),
    slug: typeof item.slug === "string" && item.slug ? item.slug.slice(0, 160) : String(item.id),
    url: item.url.slice(0, 500),
    description: typeof item.description === "string" ? item.description.slice(0, 400) : "",
    auth: typeof item.auth === "string" && item.auth ? item.auth.slice(0, 40) : null,
    https: item.https === true,
    cors: item.cors === "yes" || item.cors === "no" ? item.cors : "unknown",
    categoryName: item.categoryName.slice(0, 80),
    categorySlug: item.categorySlug.slice(0, 80),
  };
}

const first = await getPage(1);
const pages = Number(first.pages) || 1;
const raw = [...(first.items ?? [])];

for (let start = 2; start <= pages; start += 6) {
  const batch = [];
  for (let page = start; page < start + 6 && page <= pages; page += 1) batch.push(page);
  const results = await Promise.all(batch.map((page) => getPage(page)));
  for (const result of results) raw.push(...(result.items ?? []));
  process.stdout.write(`Fetched ${Math.min(start + 5, pages)} of ${pages} pages\n`);
}

const seen = new Set();
const items = [];
for (const item of raw) {
  const next = slim(item);
  if (!next || seen.has(next.id)) continue;
  seen.add(next.id);
  items.push(next);
}

items.sort((a, b) => {
  const category = a.categoryName.localeCompare(b.categoryName);
  if (category !== 0) return category;
  return a.name.localeCompare(b.name);
});

const catalog = {
  source: endpoint,
  updated: new Date().toISOString(),
  count: items.length,
  items,
};

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(catalog));
process.stdout.write(`Wrote ${items.length} APIs to public/catalog.json\n`);
