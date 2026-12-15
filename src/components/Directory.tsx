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
  const categorySectionRef = useRef<HTMLElement>(null);
  const openCategories = useRef(false);

  const qParam = params.get("q") ?? "";
  const [q, setQ] = useState(qParam);
  const writtenQuery = useRef(qParam);
  const category = params.get("category") ?? "";
  const auth = params.get("auth") ?? "any";
  const httpsOnly = params.get("https") === "yes";
  const cors = params.get("cors") ?? "any";
  const price = params.get("price") ?? "any";
  const api = params.get("api") ?? "";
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
  }, [catalog, q, category, auth, httpsOnly, cors, price]);

  const results = useMemo(() => {
    if (!catalog) return [];
    return catalog.items.filter((item) => (!api || item.slug === api) && matches(item, filters));
  }, [catalog, q, category, auth, httpsOnly, cors, price, api]);

  const listed = categories.filter((item) => item.count > 0 || item.slug === category);
  const browsing = !q.trim() && !category && !api;

  useEffect(() => {
    if (!browsing || !openCategories.current) return;
    const section = categorySectionRef.current;
    if (!section) return;
    openCategories.current = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      section.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    });
  }, [browsing, catalog]);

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
  const searched = q.trim().length > 0;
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
    update({ q: null, category: null, api: choice.slug });
  }

  function pickAuth(next: string | null) {
    update({ auth: next });
  }

  function goHome() {
    writtenQuery.current = "";
    setQ("");
    update({ q: null, category: null, api: null, auth: null, https: null, cors: null, price: null });
  }

  function pickPrice(next: string | null) {
    update({ price: next });
  }

  function showAllCategories() {
    openCategories.current = true;
    setCategoriesHeld(true);
    setCategoriesVisible(true);
    goHome();
  }

  return (
  <div className={browsing ? "stage home" : "stage desk"}>
    <div className={browsing ? "home-fold" : undefined}>
    <div className="stage-top">
      <h1 className={browsing ? "home-name" : "results-mark"}>
        {browsing ? (
          "Harbor"
        ) : (
          <Link href="/" onClick={(event) => { event.preventDefault(); goHome(); }}>
            Harbor
          </Link>
        )}
      </h1>
      <form className="search-form" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="search-label" htmlFor="api-search">
          Search
        </label>
        <div className="search-shell">
          <SearchIcon />
          <input
            id="api-search"
            className="search-pill"
            value={q}
            placeholder="Search for your desired API"
            spellCheck={false}
            autoFocus={browsing}
            onChange={(event) => {
              const value = event.target.value;
              writtenQuery.current = value;
              setQ(value);
              if (!value.trim()) update({ q: null, api: null, auth: null, https: null, cors: null });
              else update({ q: value, api: null });
            }}
          />
        </div>
      </form>
      <div className="filters">
        <button type="button" className="chip" onClick={pickRandom} disabled={!catalog}>
          Random
        </button>
        {category ? (
          <Link href={`/examples/${category}`} className="chip">
            Examples
          </Link>
        ) : null}
        {searched || category ? (
          <>
            <button type="button" className="chip" aria-pressed={price === "free"} onClick={() => pickPrice(price === "free" ? null : "free")}>
              Free
            </button>
            <button type="button" className="chip" aria-pressed={price === "freeplus"} onClick={() => pickPrice(price === "freeplus" ? null : "freeplus")}>
              Free+
            </button>
            <button type="button" className="chip" aria-pressed={price === "paid"} onClick={() => pickPrice(price === "paid" ? null : "paid")}>
              Paid
            </button>
            {category && !searched && price !== "any" ? (
              <button type="button" className="linkish" onClick={() => pickPrice(null)}>
                Clear
              </button>
            ) : null}
          </>
        ) : null}
        {searched ? (
          <>
            <button type="button" className="chip" aria-pressed={auth === "none"} onClick={() => pickAuth(auth === "none" ? null : "none")}>
              No key
            </button>
            <button type="button" className="chip" aria-pressed={auth === "apiKey"} onClick={() => pickAuth(auth === "apiKey" ? null : "apiKey")}>
              API key
            </button>
            <button type="button" className="chip" aria-pressed={auth === "OAuth"} onClick={() => pickAuth(auth === "OAuth" ? null : "OAuth")}>
              OAuth
            </button>
            <button type="button" className="chip" aria-pressed={httpsOnly} onClick={() => update({ https: httpsOnly ? null : "yes" })}>
              HTTPS
            </button>
            <button type="button" className="chip" aria-pressed={cors === "yes"} onClick={() => update({ cors: cors === "yes" ? null : "yes" })}>
              CORS open
            </button>
            {filtersOn ? (
              <button type="button" className="linkish" onClick={() => update({ auth: null, https: null, cors: null, price: null })}>
                Clear
              </button>
            ) : null}
          </>
        ) : null}
        {!browsing ? (
          <button type="button" className="linkish" onClick={showAllCategories}>
            All categories
          </button>
        ) : null}
      </div>
    </div>

    {error ? <p className="status">{error}</p> : null}
    {!catalog && !error ? <p className="status">Loading the list…</p> : null}
    {catalog && browsing ? <p className="reveal-hint">Scroll to reveal categories</p> : null}
    </div>

    {catalog && browsing ? (
      <section
        ref={categorySectionRef}
        className={categoriesHeld ? "cat-section is-held is-shown" : categoriesVisible ? "cat-section is-shown" : "cat-section"}
        aria-label="Categories"
      >
        <div className="filters cat-price">
          <button type="button" className="chip" aria-pressed={price === "free"} onClick={() => pickPrice(price === "free" ? null : "free")}>
            Free
          </button>
          <button type="button" className="chip" aria-pressed={price === "freeplus"} onClick={() => pickPrice(price === "freeplus" ? null : "freeplus")}>
            Free+
          </button>
          <button type="button" className="chip" aria-pressed={price === "paid"} onClick={() => pickPrice(price === "paid" ? null : "paid")}>
            Paid
          </button>
          {price !== "any" ? (
            <button type="button" className="linkish" onClick={() => pickPrice(null)}>
              Clear
            </button>
          ) : null}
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
                  aria-label={`${item.name}, ${item.count} ${item.count === 1 ? "API" : "APIs"}`}
                  onClick={() => update({ category: item.slug, api: null })}
                >
                  <CategoryIcon slug={item.slug} />
                  <span className="cat-copy">
                    <span>{item.name}</span>
                    <span className="cat-count">{item.count}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    ) : null}

    {catalog && category ? <p className="cat-blurb">{categoryBlurb(category)}</p> : null}

    {catalog && !browsing && results.length === 0 ? (
      <p className="status">
        {category ? `Nothing in ${activeName} matches.` : "Nothing matches. Try another word, or clear the filters."}
      </p>
    ) : null}

    {catalog && !browsing && results.length > 0 ? (
      <>
        <p className="result-count">
          {results.length.toLocaleString()} {results.length === 1 ? "API" : "APIs"}
          {category ? ` in ${activeName}` : ""}
          {q.trim() ? ` matching “${q.trim()}”` : ""}
          {updated ? ` · list updated ${updated}` : ""}
        </p>
        <ApiList items={results} resetKey={`${q}|${category}|${auth}|${httpsOnly}|${cors}|${price}|${api}`} />
      </>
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
