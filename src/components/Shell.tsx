"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AuthDialog } from "./AuthDialog";
import { useAuth } from "./AuthProvider";

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, ready, notice, setAuthOpen, signOut } = useAuth();
  const onSaved = pathname === "/saved";

  return (
    <div className="page">
      <header className="top">
        <h1>
          <Link href="/" className="mark">
            Harbor
          </Link>
        </h1>
        <p className="tag">Find free public APIs. Save the ones you want to come back to.</p>
        <nav className="nav">
          <Link href="/saved" aria-current={onSaved ? "page" : undefined}>
            Saved
          </Link>
          {user ? (
            <>
              <span className="email" title={user.email}>
                {user.email}
              </span>
              <button type="button" className="linkish" onClick={() => void signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <button type="button" className="sign-in" onClick={() => setAuthOpen(true)} disabled={!ready}>
              Sign in
            </button>
          )}
        </nav>
      </header>
      {notice ? (
        <p className="notice" role="status">
          {notice}
        </p>
      ) : null}
      <main>{children}</main>
      <footer className="colophon">
        <p>
          Listings come from the <a href="https://publicapis.lol">public APIs directory</a>.
        </p>
      </footer>
      <AuthDialog />
    </div>
  );
}
