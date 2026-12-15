import { readFile, writeFile } from "node:fs/promises";

const listUrl = "https://apislist.com/apis?price=freetier";

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function pricingKey(value) {
  return value
    .toLowerCase()
    .replace(/\bapi\b/g, " ")
    .replace(/[^a-z0-9]+/g, "");
}

export async function freeTierNames() {
  const names = new Set();
  for (let page = 1; page <= 30; page += 1) {
    const url = page === 1 ? listUrl : `${listUrl}&page=${page}`;
    const response = await fetch(url, {
      headers: { Accept: "text/html", "User-Agent": "HarborCatalogRefresh/0.1" },
    });
    if (!response.ok) throw new Error(`Free tier list failed on page ${page} with ${response.status}`);
    const html = await response.text();
    const before = names.size;
    for (const article of html.matchAll(/<article class="lst-row">([\s\S]*?)<\/article>/g)) {
      if (!article[1].includes("Free tier")) continue;
      const name = article[1].match(/<h3 class="lst-name">\s*<a[^>]*>([^<]+)<\/a>/)?.[1];
      if (!name) continue;
      const key = pricingKey(decode(name));
      if (key) names.add(key);
    }
    if (names.size === before) break;
  }
  return names;
}

export async function markFreemium(items) {
  const names = await freeTierNames();
  let marked = 0;
  for (const item of items) {
    const key = pricingKey(item.name);
    if (!key || !names.has(key)) continue;
    if (item.pricing === "freemium") continue;
    item.pricing = "freemium";
    marked += 1;
  }
  process.stdout.write(`Marked ${marked} APIs as free and paid, from ${names.size} free-tier names\n`);
  return { marked, listed: names.size };
}

if (process.argv.includes("--write")) {
  const catalogPath = new URL("../public/catalog.json", import.meta.url);
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  await markFreemium(catalog.items);
  const source = "https://apislist.com";
  if (typeof catalog.source === "string" && !catalog.source.includes(source)) {
    catalog.source = `${catalog.source} and ${source}`;
  }
  catalog.updated = new Date().toISOString();
  catalog.count = catalog.items.length;
  await writeFile(catalogPath, JSON.stringify(catalog));
  const counts = { free: 0, paid: 0, freemium: 0, other: 0 };
  for (const item of catalog.items) counts[item.pricing] = (counts[item.pricing] ?? 0) + 1;
  process.stdout.write(`${JSON.stringify(counts)}\n`);
}
