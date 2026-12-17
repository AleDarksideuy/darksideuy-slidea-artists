"use client";

import { useCallback, useSyncExternalStore } from "react";

/* ═══════════════════════════════════════════════════════════════
   "SEGUIR" ARTISTAS EN DARKSIDE RADIO
   Sin cuentas ni base de datos: se guarda en el navegador de cada
   persona (localStorage) y arma "Tu biblioteca".
   ═══════════════════════════════════════════════════════════════ */

const KEY = "darkside-radio:follows";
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

export function useFollows() {
  const follows = useSyncExternalStore(subscribe, read, () => EMPTY);

  const toggleFollow = useCallback((slug: string) => {
    const now = read();
    const next = now.includes(slug) ? now.filter((s) => s !== slug) : [slug, ...now];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  }, []);

  return { follows, isFollowing: (slug: string) => follows.includes(slug), toggleFollow };
}
