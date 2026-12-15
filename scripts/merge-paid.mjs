import { readFile, writeFile } from "node:fs/promises";

const paidList = "https://raw.githubusercontent.com/Bigibyte/apis-collection/main/data/apis.min.json";

const aliases = {
  "AI & ML": "AI",
  "Images & Photography": "Photography",
  "Blockchain & Cryptocurrencies": "Blockchain",
  Commerce: "Shopping",
  "Music & Audio": "Music",
  "Video & Media": "Video",
  "Finance & Economics": "Finance",
  Games: "Games & Comics",
  Fun: "Entertainment",
  "Sport & Fitness": "Sports & Fitness",
  "News & Feeds": "News",
  "Text Analysis & Tools": "Text Analysis",
  "Statistics & Data": "Open Data",
  "Email & SMS": "Email",
  "Validation & Verification": "Data Validation",
  "Content & Dictionaries": "Dictionaries",
  "Food & Drinks": "Food & Drink",
  "Calendar & Time": "Calendar",
  Collaboration: "Documents & Productivity",
  URLs: "URL Shorteners",
  "Authentication & User Management": "Authentication & Authorization",
  "Environment & Nature": "Environment",
  "Files & Storage": "Cloud Storage & File Sharing",
  Random: "Entertainment",
  Recognition: "Machine Learning",
  "Point of Interest": "Geocoding",
  "Open Source": "Open Source Projects",
  "Comics & Anime": "Anime",
  Vehicles: "Vehicle",
  CRM: "Business",
  Databases: "Development",
  Translation: "Text Analysis",
  Space: "Science & Math",
  "Project Management": "Documents & Productivity",
  "Forms & Surveys": "Documents & Productivity",
  Bots: "Development",
  Captcha: "Security",
  Wiki: "Open Data",
  Bookmarks: "Documents & Productivity",
};

export function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function pickCategory(categories) {
  const usable = (categories ?? []).filter((name) => name && name !== "Adult");
  return usable.find((name) => name !== "Other") ?? usable[0] ?? "";
}

export async function mergePaidApis(items) {
  const response = await fetch(paidList, {
    headers: { Accept: "application/json", "User-Agent": "HarborCatalogRefresh/0.1" },
  });
  if (!response.ok) throw new Error(`Paid API list failed with ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Paid API list was not a list");

  const byName = new Map(items.map((item) => [item.name.trim().toLowerCase(), item]));
  const byUrl = new Map(items.map((item) => [item.url.replace(/\/+$/, "").toLowerCase(), item]));
  const slugs = new Set(items.map((item) => item.slug));
  const categorySlug = new Map(items.map((item) => [item.categoryName, item.categorySlug]));
  let nextId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
  let added = 0;
  let marked = 0;

  for (const entry of data) {
    if (entry.pricing !== "paid" || entry.status === "dead") continue;
    const name = typeof entry.name === "string" ? entry.name.trim().slice(0, 120) : "";
    const url = typeof entry.url === "string" ? entry.url.trim().slice(0, 500) : "";
    if (!name || !/^https?:\/\//i.test(url)) continue;
    const nameKey = name.toLowerCase();
    const urlKey = url.replace(/\/+$/, "").toLowerCase();
    const existing = byName.get(nameKey) || byUrl.get(urlKey);
    if (existing) {
      if (existing.pricing !== "paid" && existing.pricing !== "freemium") {
        existing.pricing = "paid";
        marked += 1;
      }
      continue;
    }

    const sourceCategory = pickCategory(entry.categories);
    if (!sourceCategory) continue;
    const categoryName = (aliases[sourceCategory] ?? sourceCategory).slice(0, 80);
    if (!categorySlug.has(categoryName)) categorySlug.set(categoryName, slugify(categoryName));

    let slug = slugify(name) || String(nextId + 1);
    while (slugs.has(slug)) slug = `${slug}-${nextId + 1}`.slice(0, 160);
    const auth = entry.auth_type === "api_key" ? "apiKey" : entry.auth_type === "oauth2" ? "OAuth" : entry.auth_type === "none" ? null : "unknown";
    nextId += 1;
    const item = {
      id: nextId,
      name,
      slug,
      url,
      description: typeof entry.description === "string" ? entry.description.slice(0, 400) : "",
      auth,
      https: url.toLowerCase().startsWith("https:"),
      cors: "unknown",
      categoryName,
      categorySlug: categorySlug.get(categoryName),
      pricing: "paid",
    };
    items.push(item);
    byName.set(nameKey, item);
    byUrl.set(urlKey, item);
    slugs.add(slug);
    added += 1;
  }

  process.stdout.write(`Marked ${marked} existing APIs as paid, added ${added} paid APIs\n`);
  return { added, marked };
}

if (process.argv.includes("--write")) {
  const catalogPath = new URL("../public/catalog.json", import.meta.url);
  const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
  await mergePaidApis(catalog.items);
  catalog.items.sort((a, b) => a.categoryName.localeCompare(b.categoryName) || a.name.localeCompare(b.name));
  const paidSource = "https://github.com/Bigibyte/apis-collection";
  if (typeof catalog.source === "string" && !catalog.source.includes(paidSource)) {
    catalog.source = `${catalog.source} and ${paidSource}`;
  }
  catalog.updated = new Date().toISOString();
  catalog.count = catalog.items.length;
  await writeFile(catalogPath, JSON.stringify(catalog));
  const names = new Map();
  for (const item of catalog.items) {
    if (item.pricing === "paid") names.set(item.categorySlug, item.categoryName);
  }
  process.stdout.write(`Paid categories: ${[...names.entries()].map(([slug, name]) => `${name} (${slug})`).join(", ")}\n`);
  process.stdout.write(`Total ${catalog.items.length}\n`);
}
