"use client";

import { useCallback, useSyncExternalStore } from "react";

/* ═══════════════════════════════════════════════════════════════
   PRESETS DE DARKSIDE RADIO
   Como los botones de la radio del auto: cada persona guarda sus
   estaciones (artistas) favoritas en P1, P2, P3… Sin cuentas ni base
   de datos: queda en el navegador (localStorage).
   ═══════════════════════════════════════════════════════════════ */

const KEY = "darkside-radio:presets";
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

export function usePresets() {
  const presets = useSyncExternalStore(subscribe, read, () => EMPTY);

  /* Se suma al final: el primero guardado queda en P1 */
  const togglePreset = useCallback((slug: string) => {
    const now = read();
    const next = now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  }, []);

  /* Número de preset (1, 2, 3…) o 0 si no está guardado */
  const presetNumber = (slug: string) => presets.indexOf(slug) + 1;

  return { presets, presetNumber, togglePreset };
}
