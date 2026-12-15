"use client";

import { byCategory } from "../lib/filter";
import { ApiList } from "./ApiList";
import { useAuth } from "./AuthProvider";

export function Saved() {
  const { user, configured, ready, favorites, setAuthOpen } = useAuth();

  if (!ready) return <p className="status">Loading your account…</p>;

  if (!configured) {
    return (
      <div className="intro">
        <h2 className="page-title">Saved</h2>
        <p>Saving needs a Firebase project. You can still search the list.</p>
        <button type="button" className="sign-in" onClick={() => setAuthOpen(true)}>
          How to connect it
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="intro">
        <h2 className="page-title">Saved</h2>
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
      <h2 className="page-title">Saved</h2>
      {items.length === 0 ? (
        <p className="status">Nothing saved yet. When you find an API you like, hit Save.</p>
      ) : (
        <ApiList items={items} resetKey="saved" heading="h3" />
      )}
    </section>
  );
}
