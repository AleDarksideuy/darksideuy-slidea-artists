/* ═══════════════════════════════════════════════════════════════
   LA CIUDAD DENTRO DE LA D
   Relleno de la cara de la D 3D, con la estética de los logos de
   juegos de mundo abierto de los 2000: una ciudad de noche, con bruma
   de farol, colores lavados y grano. Se dibuja con código en un
   canvas (no descarga ninguna imagen). Mismo resultado cada vez: el
   azar sale de una semilla fija.
   ═══════════════════════════════════════════════════════════════ */

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* La D mide 0.793 de ancho por 1 de alto: el lienzo tiene esa forma */
export function drawCity(size: number) {
  const W = Math.round(size * 0.8);
  const H = size;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const rand = seeded(1984);
  const horizon = H * 0.72;

  /* Cielo: de casi negro arriba a la bruma anaranjada de los faroles */
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#1a1b1c");
  sky.addColorStop(0.45, "#2b2925");
  sky.addColorStop(0.8, "#5e4d38");
  sky.addColorStop(1, "#9a7448");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizon);

  /* Un toque del rojo Darkside en la bruma */
  const glow = ctx.createRadialGradient(W * 0.7, horizon, 0, W * 0.7, horizon, W * 0.7);
  glow.addColorStop(0, "rgba(229, 9, 20, 0.28)");
  glow.addColorStop(1, "rgba(229, 9, 20, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, horizon);

  /* Edificios en tres capas: lejos (claros por la bruma) a cerca (negros) */
  const layer = (color: string, minH: number, maxH: number, minW: number, maxW: number, windows: number) => {
    let x = -rand() * maxW;
    while (x < W) {
      const bw = minW + rand() * (maxW - minW);
      const bh = minH + rand() * (maxH - minH);
      const top = horizon - bh;
      ctx.fillStyle = color;
      ctx.fillRect(x, top, bw, bh + 2);
      /* algunas torres con remate o antena */
      if (rand() < 0.25) {
        ctx.fillRect(x + bw * 0.3, top - bh * 0.08, bw * 0.4, bh * 0.08 + 1);
        if (rand() < 0.6) ctx.fillRect(x + bw * 0.48, top - bh * 0.2, Math.max(1, bw * 0.04), bh * 0.12);
      }
      /* ventanas encendidas */
      if (windows > 0) {
        const cw = Math.max(2, W * 0.008);
        const ch = Math.max(2, H * 0.007);
        for (let wy = top + ch * 2; wy < horizon - ch; wy += ch * 2.2) {
          for (let wx = x + cw; wx < x + bw - cw; wx += cw * 2) {
            if (rand() < windows) {
              const warm = rand();
              ctx.fillStyle = warm < 0.8 ? `rgba(255, 196, 110, ${0.45 + rand() * 0.5})` : `rgba(200, 220, 255, ${0.3 + rand() * 0.4})`;
              ctx.fillRect(wx, wy, cw, ch);
            }
          }
        }
      }
      x += bw + rand() * W * 0.01;
    }
  };
  layer("#4a4238", H * 0.25, H * 0.62, W * 0.05, W * 0.12, 0.08);
  layer("#24221f", H * 0.14, H * 0.45, W * 0.06, W * 0.14, 0.22);
  layer("#0d0d0d", H * 0.04, H * 0.2, W * 0.08, W * 0.2, 0.12);

  /* Agua: oscura, con el reflejo de la bruma y de las luces */
  const water = ctx.createLinearGradient(0, horizon, 0, H);
  water.addColorStop(0, "#3a2f22");
  water.addColorStop(0.3, "#151412");
  water.addColorStop(1, "#070707");
  ctx.fillStyle = water;
  ctx.fillRect(0, horizon, W, H - horizon);
  for (let i = 0; i < 160; i++) {
    const rx = rand() * W;
    const ry = horizon + Math.pow(rand(), 1.6) * (H - horizon);
    const fade = 1 - (ry - horizon) / (H - horizon);
    ctx.fillStyle = `rgba(255, 190, 110, ${0.08 + fade * 0.35 * rand()})`;
    ctx.fillRect(rx, ry, W * (0.01 + rand() * 0.05), Math.max(1, H * 0.002));
  }

  /* Puente colgante en primer plano */
  ctx.strokeStyle = "#050505";
  ctx.fillStyle = "#050505";
  const deck = horizon + H * 0.055;
  ctx.fillRect(0, deck, W, H * 0.012);
  const towers = [W * 0.22, W * 0.78];
  const towerTop = deck - H * 0.26;
  for (const tx of towers) {
    ctx.fillRect(tx - W * 0.018, towerTop, W * 0.036, deck - towerTop + H * 0.06);
    ctx.fillRect(tx - W * 0.026, towerTop + H * 0.05, W * 0.052, H * 0.008);
    ctx.fillRect(tx - W * 0.026, towerTop + H * 0.13, W * 0.052, H * 0.008);
  }
  ctx.lineWidth = Math.max(1.5, W * 0.004);
  const cable = (x0: number, x1: number, y0: number, y1: number, sag: number) => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, sag, x1, y1);
    ctx.stroke();
  };
  cable(towers[0], towers[1], towerTop, towerTop, deck + H * 0.02);
  cable(-W * 0.1, towers[0], deck - H * 0.02, towerTop, deck - H * 0.02);
  cable(towers[1], W * 1.1, towerTop, deck - H * 0.02, deck - H * 0.02);
  /* tensores */
  ctx.lineWidth = Math.max(1, W * 0.0015);
  for (let x = towers[0] + W * 0.025; x < towers[1]; x += W * 0.025) {
    const p = (x - towers[0]) / (towers[1] - towers[0]);
    const y = (1 - p) * (1 - p) * towerTop + 2 * (1 - p) * p * (deck + H * 0.02) + p * p * towerTop;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, deck);
    ctx.stroke();
  }
  /* luces del puente */
  for (let x = W * 0.01; x < W; x += W * 0.04) {
    ctx.fillStyle = "rgba(255, 205, 130, 0.9)";
    ctx.fillRect(x, deck - 1, Math.max(1.5, W * 0.004), Math.max(1.5, W * 0.004));
  }

  /* Color lavado, viñeta y grano */
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const px = (i / 4) % W;
    const py = Math.floor(i / 4 / W);
    const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    /* mitad hacia un sepia verdoso: el tono "calle de noche" */
    let r = d[i] * 0.55 + lum * 0.45 * 1.05;
    let g = d[i + 1] * 0.55 + lum * 0.45 * 1.0;
    let b = d[i + 2] * 0.55 + lum * 0.45 * 0.82;
    const dx = px / W - 0.5;
    const dy = py / H - 0.5;
    const vig = 1 - Math.min(1, (dx * dx + dy * dy) * 1.5);
    const n = (rand() - 0.5) * 26;
    r = r * vig + n;
    g = g * vig + n;
    b = b * vig + n;
    d[i] = Math.max(0, Math.min(255, r));
    d[i + 1] = Math.max(0, Math.min(255, g));
    d[i + 2] = Math.max(0, Math.min(255, b));
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
