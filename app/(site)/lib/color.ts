"use client";

import { useEffect, useState } from "react";

/* ═══════════════════════════════════════════════════════════════
   COLOR DE UNA PORTADA
   Como en las apps de música: el fondo, el reproductor y el perfil
   del artista toman el color de la imagen. Se calcula en el
   navegador (una imagen chiquita de 24×24 en un canvas), una sola
   vez por imagen. Devuelve "r, g, b" para usar en CSS:
   rgb(var(--c)) o rgba(var(--c), 0.5).
   ═══════════════════════════════════════════════════════════════ */

/* Rojo Darkside oscuro mientras carga (o si falla) */
export const FALLBACK_COLOR = "120, 16, 24";

const cache = new Map<string, string>();

function extract(img: HTMLImageElement) {
  const size = 24;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return FALLBACK_COLOR;
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  /* Promedio pesado por saturación: gana el color con más carácter,
     no el gris del fondo */
  let r = 0,
    g = 0,
    b = 0,
    total = 0;
  for (let i = 0; i < data.length; i += 4) {
    const [pr, pg, pb] = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(pr, pg, pb);
    const min = Math.min(pr, pg, pb);
    const sat = max === 0 ? 0 : (max - min) / max;
    const light = max / 255;
    const w = 0.05 + sat * sat * (light > 0.12 ? 1 : 0.2);
    r += pr * w;
    g += pg * w;
    b += pb * w;
    total += w;
  }
  r /= total;
  g /= total;
  b /= total;

  /* Llevarlo a un tono que funcione de fondo con texto blanco:
     ni muy claro ni apagado del todo */
  const max = Math.max(r, g, b) || 1;
  const target = 150;
  const k = target / max;
  return [r, g, b].map((v) => Math.round(Math.min(255, v * k))).join(", ");
}

export function useCoverColor(src?: string) {
  const [color, setColor] = useState<{ src?: string; value: string }>({ value: FALLBACK_COLOR });

  useEffect(() => {
    if (!src) return;
    const hit = cache.get(src);
    if (hit) {
      const frame = requestAnimationFrame(() => setColor({ src, value: hit }));
      return () => cancelAnimationFrame(frame);
    }
    let alive = true;
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      let value = FALLBACK_COLOR;
      try {
        value = extract(img);
      } catch {}
      cache.set(src, value);
      if (alive) setColor({ src, value });
    };
    img.src = encodeURI(src);
    return () => {
      alive = false;
    };
  }, [src]);

  return color.src === src ? color.value : cache.get(src ?? "") ?? FALLBACK_COLOR;
}
