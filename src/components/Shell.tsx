"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { AuthDialog } from "./AuthDialog";
import { useAuth } from "./AuthProvider";
import { ThemeToggle } from "./ThemeToggle";

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { user, ready, notice, setAuthOpen, signOut } = useAuth();
  const onSaved = pathname === "/saved";
  const homeIdle = pathname === "/" && !(params.get("q") ?? "").trim() && !params.get("category");

  return (
    <div className={homeIdle ? "page home-page" : "page"}>
      <header className="top">
        <ThemeToggle />
        {onSaved ? (
          <Link href="/" className="corner-mark">
            Harbor
          </Link>
        ) : null}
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
            <button type="button" className="linkish" onClick={() => setAuthOpen(true)} disabled={!ready}>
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
