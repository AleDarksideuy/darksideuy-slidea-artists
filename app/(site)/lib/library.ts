"use client";

import { useCallback, useSyncExternalStore } from "react";

/* ═══════════════════════════════════════════════════════════════
   TU BIBLIOTECA EN DARKSIDE SHOWCASE
   Los artistas que cada persona sigue. Sin cuentas ni base de datos:
   queda en el navegador (localStorage).
   ═══════════════════════════════════════════════════════════════ */

/* Conserva el nombre viejo (Spotlight) para no perder a quién sigue cada persona */
const KEY = "darkside-spotlight:siguiendo";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: string[] } = { raw: null, value: EMPTY };

function read(): string[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const parsed = JSON.parse(raw ?? "[]");
    if (Array.isArray(parsed)) value = parsed.filter((x): x is string => typeof x === "string");
  } catch {}
  cache = { raw, value };
  return value;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useLibrary() {
  const following = useSyncExternalStore(subscribe, read, () => EMPTY);

  /* El último que se sigue queda primero */
  const toggleFollow = useCallback((slug: string) => {
    const now = read();
    const next = now.includes(slug) ? now.filter((s) => s !== slug) : [slug, ...now];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  }, []);

  return { following, isFollowing: (slug: string) => following.includes(slug), toggleFollow };
}
