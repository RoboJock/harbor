"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { readCatalog } from "../lib/catalog";
import { categoryBlurb } from "../lib/categoryCopy";
import { matches } from "../lib/filter";
import type { Catalog } from "../lib/types";
import { ApiList } from "./ApiList";
import { CategoryIcon } from "./CategoryIcon";

export function Directory() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");
  const [categoriesHeld, setCategoriesHeld] = useState(false);
  const [categoriesVisible, setCategoriesVisible] = useState(false);
  const gridRef = useRef<HTMLUListElement>(null);

  const qParam = params.get("q") ?? "";
  const [q, setQ] = useState(qParam);
  const writtenQuery = useRef(qParam);
  const category = params.get("category") ?? "";
  const auth = params.get("auth") ?? "any";
  const httpsOnly = params.get("https") === "yes";
  const cors = params.get("cors") ?? "any";
  const price = params.get("price") ?? "any";
  const api = params.get("api") ?? "";
  const all = params.get("all") === "yes";
  const filters = { q, category, auth, httpsOnly, cors, price };

  useEffect(() => {
    if (qParam !== writtenQuery.current) {
      writtenQuery.current = qParam;
      setQ(qParam);
    }
  }, [qParam]);

  useEffect(() => {
    if (category) window.scrollTo(0, 0);
  }, [category]);

  useEffect(() => {
    const idle =
      pathname === "/" &&
      !(params.get("q") ?? "").trim() &&
      !params.get("category") &&
      !params.get("api") &&
      params.get("all") !== "yes";
    if (idle && params.get("price")) update({ price: null });
    // Only on a fresh page load, so a refresh clears homepage category filters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    const counts = new Map<string, { count: number; free: number; freeplus: number; paid: number }>();
    const priceBlind = { ...filters, price: "any" };
    for (const item of catalog.items) {
      names.set(item.categorySlug, item.categoryName);
      if (!matches(item, priceBlind, true)) continue;
      const row = counts.get(item.categorySlug) ?? { count: 0, free: 0, freeplus: 0, paid: 0 };
      if (item.pricing === "paid") row.paid += 1;
      else if (item.pricing === "freemium") row.freeplus += 1;
      else row.free += 1;
      if (matches(item, filters, true)) row.count += 1;
      counts.set(item.categorySlug, row);
    }
    return [...names.entries()]
      .map(([slug, name]) => ({ slug, name, ...(counts.get(slug) ?? { count: 0, free: 0, freeplus: 0, paid: 0 }) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [catalog, q, category, auth, httpsOnly, cors, price]);

  const results = useMemo(() => {
    if (!catalog) return [];
    return catalog.items.filter((item) => (!api || item.slug === api) && matches(item, filters));
  }, [catalog, q, category, auth, httpsOnly, cors, price, api]);

  const listed = categories.filter((item) => item.count > 0 || item.slug === category);
  const categoryTotal = listed.reduce((sum, item) => sum + item.count, 0);
  const browsing = !q.trim() && !category && !api && !all;

  useEffect(() => {
    if (!browsing || !catalog || categoriesHeld) return;
    const grid = gridRef.current;
    if (!grid) return;
    const buttons = [...grid.querySelectorAll<HTMLButtonElement>(".cat-button")];
    const last = buttons[buttons.length - 1];
    if (!last) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === last) {
            setCategoriesHeld(true);
            setCategoriesVisible(true);
            return;
          }
          if (entry.intersectionRatio >= 0.45) {
            entry.target.classList.add("is-in");
            setCategoriesVisible(true);
          }
        }
      },
      { threshold: [0, 0.45] },
    );

    buttons.forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [browsing, catalog, categoriesHeld, listed.length]);
  const filtersOn = auth !== "any" || httpsOnly || cors !== "any" || price !== "any";
  const activeName = categories.find((item) => item.slug === category)?.name ?? "this category";
  const updated = catalog?.updated
    ? new Date(catalog.updated).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })
    : "";

  function pickRandom() {
    if (!catalog || catalog.items.length === 0) return;
    const pool = price === "any" ? catalog.items : catalog.items.filter((item) => item.pricing === price);
    if (pool.length === 0) return;
    const choice = pool[Math.floor(Math.random() * pool.length)];
    writtenQuery.current = "";
    setQ("");
    update({ q: null, category: null, api: choice.slug, all: null });
  }

  function pickAuth(next: string | null) {
    update({ auth: next });
  }

  function goHome() {
    writtenQuery.current = "";
    setQ("");
    update({ q: null, category: null, api: null, auth: null, https: null, cors: null, price: null, all: null });
  }

  function pickPrice(next: string | null) {
    update({ price: next });
  }

  function writeQuery(value: string) {
    writtenQuery.current = value;
    setQ(value);
    if (!value.trim()) update({ q: null, api: null, all: "yes" });
    else update({ q: value, api: null, all: null });
  }

  function clearFilters() {
    update({ auth: null, https: null, cors: null, price: null, category: null, api: null, all: q.trim() ? null : "yes" });
  }

  return (
  <div className={browsing ? "stage home" : "stage desk"}>
    <div className={browsing ? "home-fold" : undefined}>
    <div className="stage-top">
      {browsing ? <h1 className="home-name">Atlys</h1> : null}
      <div className={browsing ? "home-search" : undefined}>
      {browsing ? <p className="home-tagline">Your one-stop shop for all publicly available APIs.</p> : null}
      <div className="search-row">
      <form className="search-form" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="search-label" htmlFor="api-search">
          Search
        </label>
        <div className="search-shell">
          <SearchIcon />
          <input
            id="api-search"
            className={q ? "search-pill has-clear" : "search-pill"}
            value={q}
            placeholder="Search for your desired API"
            spellCheck={false}
            autoFocus={browsing}
            onChange={(event) => writeQuery(event.target.value)}
          />
          {q ? (
            <button type="button" className="search-clear" aria-label="Clear search" onClick={() => writeQuery("")}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
          <div className="random-wrap">
            <button type="button" className="chip random-btn" onClick={pickRandom} disabled={!catalog} aria-label="Random" aria-describedby="random-tip">
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M16 3.5 28.5 10 16 16.5 3.5 10 Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M3.5 10 16 16.5 16 29 3.5 22.5 Z" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M28.5 10 16 16.5 16 29 28.5 22.5 Z" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <circle cx="16" cy="10" r="1.35" fill="currentColor" />
                <circle cx="8.2" cy="15.2" r="1.15" fill="currentColor" />
                <circle cx="11.4" cy="21.6" r="1.15" fill="currentColor" />
                <circle cx="20.6" cy="13.4" r="1.15" fill="currentColor" />
                <circle cx="22.2" cy="18.2" r="1.15" fill="currentColor" />
                <circle cx="23.8" cy="23" r="1.15" fill="currentColor" />
              </svg>
            </button>
            <span id="random-tip" className="tip" role="tooltip">Picks a random API for you</span>
          </div>
        </div>
      </form>
      </div>
      </div>
      {browsing ? null : (
      <div className="filters">
            <FilterMenu
              label="Price"
              value={price === "any" ? "" : price}
              onChange={(value) => pickPrice(value || null)}
              options={[
                { value: "free", label: "Free" },
                { value: "freeplus", label: "Free+" },
                { value: "paid", label: "Paid" },
              ]}
            />
            <FilterMenu
              label="Sign-in"
              value={auth === "any" ? "" : auth}
              onChange={(value) => pickAuth(value || null)}
              options={[
                { value: "none", label: "No key" },
                { value: "apiKey", label: "API key" },
                { value: "OAuth", label: "OAuth" },
              ]}
            />
            <FilterMenu
              label="Connection"
              value={httpsOnly && cors === "yes" ? "both" : httpsOnly ? "https" : cors === "yes" ? "cors" : ""}
              onChange={(value) =>
                update({
                  https: value === "https" || value === "both" ? "yes" : null,
                  cors: value === "cors" || value === "both" ? "yes" : null,
                })
              }
              options={[
                { value: "https", label: "HTTPS" },
                { value: "cors", label: "CORS open" },
                { value: "both", label: "HTTPS and CORS open" },
              ]}
            />
            <FilterMenu
              label="All categories"
              wide
              value={category}
              onChange={(value) => {
                if (!value) update({ category: null, api: null, all: q.trim() ? null : "yes" });
                else update({ category: value, api: null, all: null });
              }}
              options={[{ value: "", label: "All categories" }, ...categories.map((item) => ({ value: item.slug, label: item.name }))]}
            />
            <button type="button" className="chip clear-filters" onClick={clearFilters} disabled={!filtersOn && !category}>
              Clear filters
            </button>
            {category ? (
              <Link href={`/examples/${category}`} className="chip">
                Examples
              </Link>
            ) : null}
      </div>
      )}
    </div>

    {error ? <p className="status">{error}</p> : null}
    {!catalog && !error ? <p className="status">Loading the list…</p> : null}
    {catalog && browsing ? <p className="reveal-hint">Scroll to reveal categories</p> : null}
    </div>

    {catalog && browsing ? (
      <section
        className={categoriesHeld ? "cat-section is-held is-shown" : categoriesVisible ? "cat-section is-shown" : "cat-section"}
        aria-label="Categories"
      >
        <div className="filters cat-price">
          <button type="button" className="chip price-free" aria-pressed={price === "free"} onClick={() => pickPrice(price === "free" ? null : "free")}>
            Free
          </button>
          <button type="button" className="chip price-freemium" aria-pressed={price === "freeplus"} onClick={() => pickPrice(price === "freeplus" ? null : "freeplus")}>
            Free+
          </button>
          <button type="button" className="chip price-paid" aria-pressed={price === "paid"} onClick={() => pickPrice(price === "paid" ? null : "paid")}>
            Paid
          </button>
          {price !== "any" ? (
            <button type="button" className="linkish" onClick={() => pickPrice(null)}>
              Clear
            </button>
          ) : null}
          <span className="cat-total">
            {categoryTotal.toLocaleString()} {categoryTotal === 1 ? "API" : "APIs"}
          </span>
        </div>
        {listed.length === 0 ? (
          <p className="status">No categories match these filters.</p>
        ) : (
          <ul className="cat-grid" ref={gridRef}>
            {listed.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  className="cat-button"
                  aria-label={
                    price === "any"
                      ? `${item.name}, ${[
                          item.free > 0 ? `${item.free} free` : "",
                          item.freeplus > 0 ? `${item.freeplus} free plus` : "",
                          item.paid > 0 ? `${item.paid} paid` : "",
                        ]
                          .filter(Boolean)
                          .join(", ")}`
                      : `${item.name}, ${item.count} ${item.count === 1 ? "API" : "APIs"}`
                  }
                  onClick={() => update({ category: item.slug, api: null })}
                >
                  <CategoryIcon slug={item.slug} />
                  <span className="cat-copy">
                    <span>{item.name}</span>
                    {price === "any" ? (
                      <span className="cat-split">
                        {item.free > 0 ? <span className="tone-free">{item.free.toLocaleString()}</span> : null}
                        {item.freeplus > 0 ? <span className="tone-freemium">{item.freeplus.toLocaleString()}</span> : null}
                        {item.paid > 0 ? <span className="tone-paid">{item.paid.toLocaleString()}</span> : null}
                      </span>
                    ) : (
                      <span className={`cat-count tone-${price === "freeplus" ? "freemium" : price}`}>{item.count.toLocaleString()}</span>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    ) : null}

    {catalog && !browsing && results.length === 0 ? (
      <>
        {category ? (
          <div className="group-head">
            <h2 className="group-title">{activeName}</h2>
            <p className="cat-blurb">{categoryBlurb(category)}</p>
          </div>
        ) : null}
        <p className="status">
          {category ? `Nothing in ${activeName} matches.` : "Nothing matches. Try another word, or clear the filters."}
        </p>
      </>
    ) : null}

    {catalog && !browsing && results.length > 0 ? (
      <>
        <p className="result-count">
          {results.length.toLocaleString()} {results.length === 1 ? "API" : "APIs"}
          {category ? ` in ${activeName}` : ""}
          {q.trim() ? ` matching “${q.trim()}”` : ""}
          {updated ? ` · list updated ${updated}` : ""}
        </p>
        {category ? (
          <div className="group-head">
            <h2 className="group-title">
              {activeName}
              <span>{results.length.toLocaleString()}</span>
            </h2>
            <p className="cat-blurb">{categoryBlurb(category)}</p>
          </div>
        ) : null}
        <ApiList items={results} hideHeadings={Boolean(category)} resetKey={`${q}|${category}|${auth}|${httpsOnly}|${cors}|${price}|${api}`} />
      </>
    ) : null}
    </div>
  );
}

function FilterMenu({
  label,
  value,
  onChange,
  options,
  wide = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  wide?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === value)?.label ?? label;

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={["filter-menu", value ? "is-set" : "", wide ? "is-wide" : ""].filter(Boolean).join(" ")} ref={rootRef}>
      <button
        type="button"
        className="filter-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((next) => !next)}
      >
        <span>{current}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <div className="filter-pop">
          <ul className="filter-list" role="listbox" aria-label={label}>
            {options.map((option) => (
              <li key={option.value || label}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function SearchIcon() {
  return (
    <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 15.5 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
