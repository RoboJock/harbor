"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "./AuthProvider";

export function AuthDialog() {
  const { authOpen, setAuthOpen, configured, signIn, register } = useAuth();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!authOpen) return;
    emailRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setAuthOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authOpen, setAuthOpen]);

  if (!authOpen) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      if (mode === "up") await register(email, password);
      else await signIn(email, password);
      setPassword("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Couldn't sign in.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="dialog-back" onClick={() => setAuthOpen(false)}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dialog-head">
          <h2 id="auth-title">{mode === "up" ? "Create an account" : "Sign in"}</h2>
          <button type="button" className="linkish" onClick={() => setAuthOpen(false)}>
            Close
          </button>
        </div>
        {configured ? (
          <form onSubmit={submit}>
            <label>
              Email
              <input
                ref={emailRef}
                type="email"
                autoComplete="email"
                value={email}
                required
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={mode === "up" ? "new-password" : "current-password"}
                value={password}
                required
                minLength={6}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {mode === "up" ? <p className="hint">At least 6 characters.</p> : null}
            {error ? <p className="form-error">{error}</p> : null}
            <button type="submit" className="sign-in wide" disabled={pending}>
              {pending ? "Working…" : mode === "up" ? "Create account" : "Sign in"}
            </button>
            <button
              type="button"
              className="linkish switch"
              onClick={() => {
                setMode(mode === "up" ? "in" : "up");
                setError("");
              }}
            >
              {mode === "up" ? "Have an account? Sign in" : "New here? Create an account"}
            </button>
          </form>
        ) : (
          <p className="hint">
            Accounts aren’t connected yet. Add a Firebase web app’s keys to <code>.env.local</code> and turn on email
            sign-in. Search works without an account.
          </p>
        )}
      </div>
    </div>
  );
}
