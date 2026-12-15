import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { markFreemium } from "./mark-freemium.mjs";
import { mergePaidApis } from "./merge-paid.mjs";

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
    pricing: "free",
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

await mergeCommunityList(items);

function byName(a, b) {
  const category = a.categoryName.localeCompare(b.categoryName);
  if (category !== 0) return category;
  return a.name.localeCompare(b.name);
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

async function mergeCommunityList(items) {
  const response = await fetch("https://raw.githubusercontent.com/marcelscruz/public-apis/main/db/resources.json", {
    headers: { Accept: "application/json", "User-Agent": "HarborCatalogRefresh/0.1" },
  });
  if (!response.ok) throw new Error(`Community list failed with ${response.status}`);
  const data = await response.json();
  const names = new Set(items.map((item) => item.name.trim().toLowerCase()));
  const urls = new Set(items.map((item) => item.url.replace(/\/+$/, "").toLowerCase()));
  const slugs = new Set(items.map((item) => item.slug));
  const categorySlug = new Map(items.map((item) => [item.categoryName, item.categorySlug]));
  let nextId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
  let added = 0;

  for (const entry of data.entries ?? []) {
    const name = typeof entry.API === "string" ? entry.API.trim().slice(0, 120) : "";
    const url = typeof entry.Link === "string" ? entry.Link.trim().slice(0, 500) : "";
    if (!name || !/^https?:\/\//i.test(url)) continue;
    const nameKey = name.toLowerCase();
    const urlKey = url.replace(/\/+$/, "").toLowerCase();
    if (names.has(nameKey) || urls.has(urlKey)) continue;

    const categoryName = typeof entry.Category === "string" && entry.Category.trim() ? entry.Category.trim().slice(0, 80) : "Open Data";
    if (!categorySlug.has(categoryName)) categorySlug.set(categoryName, slugify(categoryName));
    let slug = slugify(name) || String(nextId + 1);
    while (slugs.has(slug)) slug = `${slug}-${nextId + 1}`.slice(0, 160);

    const auth = entry.Auth === "apiKey" || entry.Auth === "OAuth" || entry.Auth === "X-Mashape-Key" || entry.Auth === "User-Agent" ? entry.Auth : null;
    nextId += 1;
    items.push({
      id: nextId,
      name,
      slug,
      url,
      description: typeof entry.Description === "string" ? entry.Description.slice(0, 400) : "",
      auth,
      https: url.toLowerCase().startsWith("https:"),
      cors: entry.Cors === "yes" || entry.Cors === "no" ? entry.Cors : "unknown",
      categoryName,
      categorySlug: categorySlug.get(categoryName),
      pricing: "free",
    });
    names.add(nameKey);
    urls.add(urlKey);
    slugs.add(slug);
    added += 1;
  }

  process.stdout.write(`Added ${added} APIs from the community list\n`);
}

await mergePaidApis(items);
await markFreemium(items);
items.sort(byName);

const catalog = {
  source: `${endpoint} and https://github.com/marcelscruz/public-apis and https://github.com/Bigibyte/apis-collection and https://apislist.com`,
  updated: new Date().toISOString(),
  count: items.length,
  items,
};

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(catalog));
process.stdout.write(`Wrote ${items.length} APIs to public/catalog.json\n`);
