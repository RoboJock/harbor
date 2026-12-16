import { readFile, writeFile } from "node:fs/promises";
import { pricingKey } from "./mark-freemium.mjs";

const listUrl = "https://apislist.com/apis?price=freetier";
const headers = { Accept: "text/html", "User-Agent": "HarborCatalogRefresh/0.1" };

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function cleanUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    for (const key of [...url.searchParams.keys()]) {
      if (key.startsWith("utm_")) url.searchParams.delete(key);
    }
    return url.href;
  } catch {
    return "";
  }
}

async function freeTierPaths() {
  const paths = new Map();
  for (let page = 1; page <= 30; page += 1) {
    const url = page === 1 ? listUrl : `${listUrl}&page=${page}`;
    const response = await fetch(url, { headers });
    if (!response.ok) throw new Error(`Free tier list failed on page ${page} with ${response.status}`);
    const html = await response.text();
    const before = paths.size;
    for (const article of html.matchAll(/<article class="lst-row">([\s\S]*?)<\/article>/g)) {
      if (!article[1].includes("Free tier")) continue;
      const link = article[1].match(/<h3 class="lst-name">\s*<a href="(\/api\/\d+\/[^"]+)"[^>]*>([^<]+)<\/a>/);
      if (!link) continue;
      const key = pricingKey(decode(link[2]));
      if (key && !paths.has(key)) paths.set(key, link[1]);
    }
    if (paths.size === before) break;
  }
  return paths;
}

function sentencesOf(html) {
  const prose = html.match(/<div class="det-prose">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const text = decode(prose.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  return text.split(/(?<=[.!?])\s+/).map((sentence) => sentence.trim()).filter(Boolean);
}

function pickDocs(html) {
  const href = html.match(/href="(https?:\/\/[^"]+)"[^>]*>\s*Open the docs/i)?.[1];
  return cleanUrl(href ?? "");
}

function pickPaidDocs(html, docs) {
  const prose = html.match(/<div class="det-prose">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const hrefs = [...prose.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((match) => cleanUrl(match[1])).filter(Boolean);
  const paid = hrefs.find((url) => /pricing|\/plans|billing|subscribe/i.test(url) && url !== docs);
  return paid ?? "";
}

async function paidDocsFromSite(docs) {
  if (!docs) return "";
  try {
    const response = await fetch(docs, { headers, signal: AbortSignal.timeout(8000), redirect: "follow" });
    if (!response.ok) return "";
    const html = (await response.text()).slice(0, 180000);
    const page = new URL(docs);
    for (const match of html.matchAll(/href="([^"]+)"/g)) {
      let next;
      try {
        next = new URL(decode(match[1]), page);
      } catch {
        continue;
      }
      if (next.protocol !== "https:" && next.protocol !== "http:") continue;
      if (next.hostname !== page.hostname && !next.hostname.endsWith(`.${page.hostname}`)) continue;
      if (!/pricing|\/price(?:\/|$|\?)|\/plans(?:\/|$|\?)|billing/i.test(next.pathname + next.search)) continue;
      return cleanUrl(next.href);
    }
  } catch {
    return "";
  }
  return "";
}

function clip(value) {
  return value
    .replace(/^(Authentication and pricing|What you can do|Good to know)\s+/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 320);
}

async function pool(items, size, worker) {
  const queue = [...items];
  const runners = Array.from({ length: size }, async () => {
    while (queue.length) {
      const item = queue.shift();
      if (item) await worker(item);
    }
  });
  await Promise.all(runners);
}

const catalogPath = new URL("../public/catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(catalogPath, "utf8"));
const paths = await freeTierPaths();
const targets = catalog.items.filter((item) => item.pricing === "freemium" && paths.has(pricingKey(item.name)));
let freeNotes = 0;
let paidNotes = 0;
let paidLinks = 0;

await pool(targets, 5, async (item) => {
  const path = paths.get(pricingKey(item.name));
  try {
    const response = await fetch(`https://apislist.com${path}`, { headers, signal: AbortSignal.timeout(12000) });
    if (!response.ok) return;
    const html = await response.text();
    const lines = sentencesOf(html);
    const freeOffer = clip(lines.filter((line) => /free tier|free plan|free version|free quota|calls? per|credits? per|requests? per/i.test(line)).join(" "));
    const paidOffer = clip(
      lines.filter((line) => /\b(paid plan|paid tier|premium|subscription|upgrade|higher plan|paid version)\b/i.test(line) && !/free tier/i.test(line)).join(" "),
    );
    const freeDocs = pickDocs(html) || cleanUrl(item.url);
    let paidDocs = pickPaidDocs(html, freeDocs);
    if (!paidDocs) paidDocs = await paidDocsFromSite(freeDocs);
    if (paidDocs === freeDocs) paidDocs = "";
    if (freeOffer) {
      item.freeOffer = freeOffer;
      freeNotes += 1;
    }
    if (paidOffer) {
      item.paidOffer = paidOffer;
      paidNotes += 1;
    }
    if (freeDocs) item.freeDocs = freeDocs;
    if (paidDocs) {
      item.paidDocs = paidDocs;
      paidLinks += 1;
    }
  } catch {
    // Skip a page that did not load. The price label still shows.
  }
});

catalog.updated = new Date().toISOString();
await writeFile(catalogPath, JSON.stringify(catalog));
console.log(`targets ${targets.length}, free notes ${freeNotes}, paid notes ${paidNotes}, paid docs ${paidLinks}`);
