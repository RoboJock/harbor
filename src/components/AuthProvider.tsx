"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { firebaseAuth, firebaseConfigured, firebaseDb } from "../lib/firebase";
import type { ApiEntry } from "../lib/types";

type HarborUser = { uid: string; email: string };

type AuthValue = {
  ready: boolean;
  configured: boolean;
  user: HarborUser | null;
  authOpen: boolean;
  setAuthOpen: (open: boolean) => void;
  notice: string;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  favorites: Map<string, ApiEntry>;
  toggleFavorite: (entry: ApiEntry) => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

function authMessage(error: unknown) {
  const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
  if (code.includes("invalid-email")) return "That email doesn't look right.";
  if (code.includes("email-already-in-use")) return "That email already has an account. Sign in instead.";
  if (code.includes("wrong-password") || code.includes("invalid-credential")) return "Email or password doesn't match.";
  if (code.includes("weak-password")) return "Use at least 6 characters.";
  if (code.includes("too-many-requests")) return "Too many tries. Wait a moment.";
  if (code.includes("operation-not-allowed") || code.includes("configuration-not-found")) {
    return "Email sign-in isn't turned on for this project yet.";
  }
  return "Couldn't sign in.";
}

function favoriteFromDoc(id: string, data: Record<string, unknown>): ApiEntry | null {
  if (typeof data.name !== "string" || typeof data.url !== "string") return null;
  return {
    id,
    name: data.name,
    slug: typeof data.slug === "string" ? data.slug : id,
    url: data.url,
    description: typeof data.description === "string" ? data.description : "",
    auth: typeof data.auth === "string" && data.auth ? data.auth : null,
    https: data.https === true,
    cors: typeof data.cors === "string" ? data.cors : "unknown",
    categoryName: typeof data.categoryName === "string" ? data.categoryName : "Saved",
    categorySlug: typeof data.categorySlug === "string" ? data.categorySlug : "saved",
    pricing: data.pricing === "paid" || data.pricing === "freemium" ? data.pricing : "free",
    freeOffer: typeof data.freeOffer === "string" ? data.freeOffer : "",
    paidOffer: typeof data.paidOffer === "string" ? data.paidOffer : "",
    freeDocs: typeof data.freeDocs === "string" ? data.freeDocs : "",
    paidDocs: typeof data.paidDocs === "string" ? data.paidDocs : "",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = firebaseConfigured();
  const [ready, setReady] = useState(!configured);
  const [user, setUser] = useState<HarborUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [favorites, setFavorites] = useState<Map<string, ApiEntry>>(new Map());

  useEffect(() => {
    if (!configured) return;
    return onAuthStateChanged(firebaseAuth(), (next: User | null) => {
      setUser(next?.email ? { uid: next.uid, email: next.email } : null);
      setReady(true);
    });
  }, [configured]);

  useEffect(() => {
    if (!configured || !user) {
      setFavorites(new Map());
      return;
    }
    return onSnapshot(
      collection(firebaseDb(), "users", user.uid, "favorites"),
      (snap) => {
        const next = new Map<string, ApiEntry>();
        for (const item of snap.docs) {
          const entry = favoriteFromDoc(item.id, item.data() as Record<string, unknown>);
          if (entry) next.set(item.id, entry);
        }
        setFavorites(next);
      },
      () => setNotice("Couldn't load your saved APIs."),
    );
  }, [configured, user]);

  const value = useMemo<AuthValue>(
    () => ({
      ready,
      configured,
      user,
      authOpen,
      setAuthOpen,
      notice,
      async signIn(email, password) {
        try {
          await signInWithEmailAndPassword(firebaseAuth(), email.trim(), password);
          setAuthOpen(false);
          setNotice("");
        } catch (error) {
          throw new Error(authMessage(error));
        }
      },
      async register(email, password) {
        try {
          await createUserWithEmailAndPassword(firebaseAuth(), email.trim(), password);
          setAuthOpen(false);
          setNotice("");
        } catch (error) {
          throw new Error(authMessage(error));
        }
      },
      async signOut() {
        await firebaseSignOut(firebaseAuth());
      },
      favorites,
      async toggleFavorite(entry) {
        if (!configured || !user) {
          setAuthOpen(true);
          return;
        }
        const ref = doc(firebaseDb(), "users", user.uid, "favorites", entry.id);
        try {
          if (favorites.has(entry.id)) {
            await deleteDoc(ref);
            return;
          }
          await setDoc(ref, {
            name: entry.name.slice(0, 120),
            slug: entry.slug.slice(0, 160),
            url: entry.url.slice(0, 500),
            description: entry.description.slice(0, 400),
            auth: entry.auth ?? "",
            https: entry.https,
            cors: entry.cors.slice(0, 20),
            categoryName: entry.categoryName.slice(0, 80),
            categorySlug: entry.categorySlug.slice(0, 80),
            pricing: entry.pricing,
            freeOffer: entry.freeOffer.slice(0, 400),
            paidOffer: entry.paidOffer.slice(0, 400),
            freeDocs: entry.freeDocs.slice(0, 500),
            paidDocs: entry.paidDocs.slice(0, 500),
            createdAt: serverTimestamp(),
          });
          setNotice("");
        } catch (error) {
          const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
          setNotice(
            code.includes("permission-denied")
              ? "Couldn't save that. Deploy the Firestore rules, then try again."
              : "Couldn't save that API.",
          );
        }
      },
    }),
    [authOpen, configured, favorites, notice, ready, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
