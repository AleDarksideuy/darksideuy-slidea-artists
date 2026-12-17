/* ═══════════════════════════════════════════════════════════════
   EL MOSAICO DENTRO DE LA D
   Relleno de la cara de la D 3D: un mosaico con fotos del SkatePark
   Underfest (public/underfest/), como los logos de videojuego que
   llevan fotos adentro. Las fotos se piden chicas y optimizadas por
   Next (/_next/image), así que pesan poco. Para cambiarlas: editar
   PHOTOS (rutas dentro de public/).
   ═══════════════════════════════════════════════════════════════ */

export const PHOTOS = [
  "/underfest/portada.jpg",
  "/underfest/show-musical.jpg",
  "/underfest/skate.jpg",
  "/underfest/concurso-outfits.jpg",
  "/underfest/feria.jpg",
  "/underfest/exposicion-artes-visuales.jpg",
];

/* La D mide 0.793 de ancho por 1 de alto: el lienzo tiene esa forma */
export function mosaicCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(size * 0.8);
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#0d0d0f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

function load(src: string, width: number) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
  });
}

/* Dibuja el mosaico (2 columnas × 3 filas) sobre el lienzo. Devuelve
   false si no cargó ninguna foto. */
export async function drawMosaic(canvas: HTMLCanvasElement, photoWidth: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  const images = await Promise.all(PHOTOS.map((src) => load(src, photoWidth)));
  if (!images.some(Boolean)) return false;

  const W = canvas.width;
  const H = canvas.height;
  const cols = 2;
  const rows = 3;
  const gap = Math.round(W * 0.012);
  const cw = (W - gap * (cols - 1)) / cols;
  const ch = (H - gap * (rows - 1)) / rows;

  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, W, H);
  images.forEach((img, i) => {
    if (!img) return;
    const x = (i % cols) * (cw + gap);
    const y = Math.floor(i / cols) * (ch + gap);
    /* recorte "cover": llena la celda sin deformar */
    const scale = Math.max(cw / img.width, ch / img.height);
    const sw = cw / scale;
    const sh = ch / scale;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, cw, ch);
  });

  /* Tono Darkside: un poco de contraste, color algo lavado, sombras
     hacia el rojo, viñeta y grano de película */
  const data = ctx.getImageData(0, 0, W, H);
  const d = data.data;
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < d.length; i += 4) {
    const px = (i / 4) % W;
    const py = Math.floor(i / 4 / W);
    const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    const shadow = Math.max(0, 1 - lum / 110);
    let r = (d[i] * 0.8 + lum * 0.2 - 128) * 1.12 + 128 + shadow * 18;
    let g = (d[i + 1] * 0.8 + lum * 0.2 - 128) * 1.12 + 128 - shadow * 6;
    let b = (d[i + 2] * 0.8 + lum * 0.2 - 128) * 1.12 + 128 - shadow * 4;
    const dx = px / W - 0.5;
    const dy = py / H - 0.5;
    const vig = 1 - Math.min(0.6, (dx * dx + dy * dy) * 1.3);
    const n = (rand() - 0.5) * 22;
    r = r * vig + n;
    g = g * vig + n;
    b = b * vig + n;
    d[i] = Math.max(0, Math.min(255, r));
    d[i + 1] = Math.max(0, Math.min(255, g));
    d[i + 2] = Math.max(0, Math.min(255, b));
  }
  ctx.putImageData(data, 0, 0);

  /* Difuminado de abajo hacia arriba: las fotos se funden en negro con
     un toque de rojo hacia la base de la D y se ven enteras arriba */
  const fade = ctx.createLinearGradient(0, H, 0, H * 0.3);
  fade.addColorStop(0, "rgba(8, 4, 5, 0.97)");
  fade.addColorStop(0.25, "rgba(20, 4, 6, 0.8)");
  fade.addColorStop(0.6, "rgba(20, 4, 6, 0.3)");
  fade.addColorStop(1, "rgba(20, 4, 6, 0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, W, H);
  return true;
}
