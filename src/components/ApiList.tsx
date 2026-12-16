"use client";

import { useEffect, useMemo, useState } from "react";
import { authLabel, byCategory, corsLabel, initial, priceLabel } from "../lib/filter";
import { safeUrl } from "../lib/catalog";
import type { ApiEntry } from "../lib/types";
import { useAuth } from "./AuthProvider";

export function ApiList({ items, resetKey, heading = "h2", hideHeadings = false }: { items: ApiEntry[]; resetKey: string; heading?: "h2" | "h3"; hideHeadings?: boolean }) {
  const { favorites, toggleFavorite } = useAuth();
  const [limit, setLimit] = useState(40);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const Heading = heading;

  useEffect(() => {
    setLimit(40);
  }, [resetKey]);

  const sorted = useMemo(() => [...items].sort(byCategory), [items]);
  const counts = useMemo(() => {
    const next = new Map<string, number>();
    for (const item of sorted) next.set(item.categoryName, (next.get(item.categoryName) ?? 0) + 1);
    return next;
  }, [sorted]);
  const visible = sorted.slice(0, limit);

  let lastCategory = "";

  async function onSave(entry: ApiEntry) {
    setPendingId(entry.id);
    try {
      await toggleFavorite(entry);
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      {visible.map((entry) => {
        const showHeading = entry.categoryName !== lastCategory;
        lastCategory = entry.categoryName;
        const saved = favorites.has(entry.id);
        const freeDocs = safeUrl(entry.freeDocs) || (entry.pricing === "freemium" ? safeUrl(entry.url) : "");
        const paidDocs = safeUrl(entry.paidDocs);
        const paidDocsLink = paidDocs && paidDocs !== freeDocs ? paidDocs : "";
        const docs = entry.pricing === "freemium" ? "" : safeUrl(entry.url);
        return (
          <div key={entry.id}>
            {showHeading && !hideHeadings ? (
              <Heading className="group-title">
                {entry.categoryName}
                <span>{(counts.get(entry.categoryName) ?? 0).toLocaleString()}</span>
              </Heading>
            ) : null}
            <article className="row">
              <div className="row-main">
                <span className="letter" aria-hidden="true">
                  {initial(entry.name)}
                </span>
                <div>
                  <p className="api-name">
                    <button
                      type="button"
                      className={saved ? "star is-on" : "star"}
                      aria-pressed={saved}
                      aria-label={saved ? `Remove ${entry.name} from favorites` : `Favorite ${entry.name}`}
                      disabled={pendingId === entry.id}
                      onClick={() => void onSave(entry)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="M12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.6 12 17.6 6.2 20.6 7.3 14.2 2.6 9.6 9.1 8.7 Z"
                          fill={saved ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <span className="name-text">{entry.name}</span>
                    <span className={`price-tag price-${entry.pricing}`}>{priceLabel(entry.pricing)}</span>
                  </p>
                  {entry.description ? <p className="api-desc">{entry.description}</p> : null}
                  {entry.pricing === "freemium" && (entry.freeOffer || entry.paidOffer) ? (
                    <div className="tiers">
                      <TierLine label="Free" text={entry.freeOffer} />
                      <TierLine label="Paid" text={entry.paidOffer} />
                    </div>
                  ) : null}
                  <p className="meta">
                    <span>{authLabel(entry.auth)}</span>
                    <span>{entry.https ? "HTTPS" : "HTTP only"}</span>
                    <span>{corsLabel(entry.cors)}</span>
                    {freeDocs ? (
                      <span>
                        <a href={freeDocs} target="_blank" rel="noreferrer">
                          Free docs
                        </a>
                      </span>
                    ) : null}
                    {paidDocsLink ? (
                      <span>
                        <a href={paidDocsLink} target="_blank" rel="noreferrer">
                          Paid docs
                        </a>
                      </span>
                    ) : null}
                    {docs ? (
                      <span>
                        <a href={docs} target="_blank" rel="noreferrer">
                          Docs
                        </a>
                      </span>
                    ) : null}
                  </p>
                </div>
              </div>
            </article>
          </div>
        );
      })}
      {sorted.length > limit ? (
        <button type="button" className="more" onClick={() => setLimit((count) => count + 40)}>
          Show more · {limit.toLocaleString()} of {sorted.length.toLocaleString()}
        </button>
      ) : null}
    </div>
  );
}

function TierLine({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <p>
      <strong>{label}.</strong> {text}
    </p>
  );
}
