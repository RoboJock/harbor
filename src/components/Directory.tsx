"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { readCatalog } from "../lib/catalog";
import { matches } from "../lib/filter";
import type { Catalog } from "../lib/types";
import { ApiList } from "./ApiList";

export function Directory() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");

  const qParam = params.get("q") ?? "";
  const [q, setQ] = useState(qParam);
  const writtenQuery = useRef(qParam);
  const category = params.get("category") ?? "";
  const auth = params.get("auth") ?? "any";
  const httpsOnly = params.get("https") === "yes";
  const cors = params.get("cors") ?? "any";
  const filters = { q, category, auth, httpsOnly, cors };

  useEffect(() => {
    if (qParam !== writtenQuery.current) {
      writtenQuery.current = qParam;
      setQ(qParam);
    }
  }, [qParam]);

  useEffect(() => {
    let cancel = false;
    fetch("/catalog.json")
      .then((response) => {
        if (!response.ok) throw new Error("missing");
        return response.json();
      })
      .then((data: unknown) => {
        if (cancel) return;
        const next = readCatalog(data);
        if (!next || next.items.length === 0) setError("The API list didn't load.");
        else setCatalog(next);
      })
      .catch(() => {
        if (!cancel) setError("The API list didn't load. Run npm run catalog, then refresh.");
      });
    return () => {
      cancel = true;
    };
  }, []);

  function update(patch: Record<string, string | null>) {
    const search = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value) search.delete(key);
      else search.set(key, value);
    }
    const text = search.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  }

  const categories = useMemo(() => {
    if (!catalog) return [];
    const names = new Map<string, string>();
    const counts = new Map<string, number>();
    for (const item of catalog.items) {
      names.set(item.categorySlug, item.categoryName);
      if (matches(item, filters, true)) counts.set(item.categorySlug, (counts.get(item.categorySlug) ?? 0) + 1);
    }
    return [...names.entries()]
      .map(([slug, name]) => ({ slug, name, count: counts.get(slug) ?? 0 }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [catalog, q, category, auth, httpsOnly, cors]);

  const results = useMemo(() => {
    if (!catalog) return [];
    return catalog.items.filter((item) => matches(item, filters));
  }, [catalog, q, category, auth, httpsOnly, cors]);

  const listed = categories.filter((item) => item.count > 0 || item.slug === category);
  const matchCount = categories.reduce((sum, item) => sum + item.count, 0);
  const browsing = !q.trim() && !category;
  const filtersOn = auth !== "any" || httpsOnly || cors !== "any";
  const activeName = categories.find((item) => item.slug === category)?.name ?? "this category";
  const updated = catalog?.updated
    ? new Date(catalog.updated).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })
    : "";

  return (
    <div className="workspace">
      <aside className="sidebar">
        <p className="side-label">Categories</p>
        <ul className="cat-list">
          <li>
            <button type="button" aria-current={!category ? "true" : undefined} onClick={() => update({ category: null })}>
              <span>All categories</span>
              <span className="count">{matchCount.toLocaleString()}</span>
            </button>
          </li>
          {listed.map((item) => (
            <li key={item.slug}>
              <button
                type="button"
                aria-current={category === item.slug ? "true" : undefined}
                onClick={() => update({ category: category === item.slug ? null : item.slug })}
              >
                <span>{item.name}</span>
                <span className="count">{item.count.toLocaleString()}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="desk">
        <form
          className="search-form"
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >
          <label className="search-label" htmlFor="api-search">
            Search
          </label>
          <input
            id="api-search"
            className="search"
            value={q}
            placeholder="Search by name or what it does"
            spellCheck={false}
            onChange={(event) => {
              const value = event.target.value;
              writtenQuery.current = value;
              setQ(value);
              update({ q: value || null });
            }}
          />
        </form>

        <div className="filters">
          <label>
            Auth
            <select value={auth} onChange={(event) => update({ auth: event.target.value === "any" ? null : event.target.value })}>
              <option value="any">Any auth</option>
              <option value="none">No key</option>
              <option value="apiKey">API key</option>
              <option value="OAuth">OAuth</option>
              <option value="other">Other</option>
            </select>
          </label>
          <button type="button" className="chip" aria-pressed={httpsOnly} onClick={() => update({ https: httpsOnly ? null : "yes" })}>
            HTTPS only
          </button>
          <label>
            CORS
            <select value={cors === "yes" || cors === "no" ? cors : "any"} onChange={(event) => update({ cors: event.target.value === "any" ? null : event.target.value })}>
              <option value="any">Any CORS</option>
              <option value="yes">CORS open</option>
              <option value="no">No CORS</option>
            </select>
          </label>
          {filtersOn ? (
            <button type="button" className="linkish" onClick={() => update({ auth: null, https: null, cors: null })}>
              Clear filters
            </button>
          ) : null}
        </div>

        <label className="category-select">
          Category
          <select value={category} onChange={(event) => update({ category: event.target.value || null })}>
            <option value="">All categories</option>
            {listed.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name} ({item.count})
              </option>
            ))}
          </select>
        </label>

        {error ? <p className="status">{error}</p> : null}
        {!catalog && !error ? <p className="status">Loading the list…</p> : null}

        {catalog && browsing ? (
          <div className="intro">
            <p className="stat">{catalog.items.length.toLocaleString()}</p>
            <p>
              free APIs across {categories.length} categories. Search by name, or pick a category. Results stay grouped
              by category.
            </p>
            {updated ? <p className="hint">List updated {updated}.</p> : null}
            {filtersOn ? <p className="hint">Filters are on, so the category counts are smaller than the full list.</p> : null}
          </div>
        ) : null}

        {catalog && !browsing && results.length === 0 ? (
          <p className="status">
            {category ? `Nothing in ${activeName} matches.` : "Nothing matches. Try another word, or clear the filters."}
          </p>
        ) : null}

        {catalog && !browsing && results.length > 0 ? (
          <>
            <p className="result-count">
              {results.length.toLocaleString()} {results.length === 1 ? "API" : "APIs"}
              {q.trim() ? ` matching “${q.trim()}”` : ""}
            </p>
            <ApiList items={results} resetKey={`${q}|${category}|${auth}|${httpsOnly}|${cors}`} />
          </>
        ) : null}
      </section>
    </div>
  );
}
