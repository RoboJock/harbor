"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AuthDialog } from "./AuthDialog";
import { useAuth } from "./AuthProvider";
import { ThemeToggle } from "./ThemeToggle";

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const { user, ready, notice, setAuthOpen, signOut } = useAuth();
  const onSaved = pathname === "/saved";
  const homeIdle = pathname === "/" && !(params.get("q") ?? "").trim() && !params.get("category") && !params.get("api") && params.get("all") !== "yes";

  return (
    <div className={homeIdle ? "page home-page" : "page"}>
      <header className="top">
        {homeIdle ? null : (
          <Link href="/" className="corner-mark">
            Harbor
          </Link>
        )}
        <nav className="nav">
          <Link href="/?all=yes" aria-current={pathname === "/" && params.get("all") === "yes" && !(params.get("q") ?? "").trim() && !params.get("category") && !params.get("api") ? "page" : undefined}>
            All APIs
          </Link>
          <Link href="/tutorial" aria-current={pathname === "/tutorial" ? "page" : undefined}>
            Tutorial
          </Link>
          <Link href="/faq" aria-current={pathname === "/faq" ? "page" : undefined}>
            FAQ
          </Link>
          {user ? (
            <>
              <Link href="/saved" aria-current={onSaved ? "page" : undefined}>
                Favorited
              </Link>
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
          <ThemeToggle />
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
          Listings come from the <a href="https://publicapis.lol">public APIs directory</a> and a{" "}
          <a href="https://github.com/Bigibyte/apis-collection">public catalog of paid APIs</a>.
        </p>
      </footer>
      <AuthDialog />
      {pathname === "/" ? <BackToTop /> : null}
    </div>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 280);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      className="to-top"
      aria-label="Back to top"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 14.5 12 8.5l6 6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
