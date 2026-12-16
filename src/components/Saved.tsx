"use client";

import { byCategory } from "../lib/filter";
import { ApiList } from "./ApiList";
import { useAuth } from "./AuthProvider";

export function Saved() {
  const { user, configured, ready, favorites, setAuthOpen } = useAuth();

  if (!ready) return <p className="status">Loading your account…</p>;

  if (!configured) return null;

  if (!user) {
    return (
      <div className="intro">
        <h1 className="page-title">Favorited</h1>
        <p>Sign in to keep APIs here and come back to them later.</p>
        <button type="button" className="sign-in" onClick={() => setAuthOpen(true)}>
          Sign in
        </button>
      </div>
    );
  }

  const items = [...favorites.values()].sort(byCategory);

  return (
    <section className="saved">
      <h1 className="page-title">Favorited</h1>
      {items.length === 0 ? (
        <p className="status">Nothing favorited yet. Tap the star next to an API when you want to keep it.</p>
      ) : (
        <ApiList items={items} resetKey="saved" heading="h3" />
      )}
    </section>
  );
}
