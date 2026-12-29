"use client";

import { useEffect, useRef, useState } from "react";
import { FaInstagram } from "react-icons/fa";

/* ═══════════════════════════════════════════════════════════════
   PUBLICACIONES DE INSTAGRAM
   Publicaciones o reels elegidos a mano (campo instagramPosts de
   data/artists.ts; se muestran hasta 3). Se insertan con el iframe
   oficial de Instagram, sin el texto del pie (ocupan un 30 % menos) y
   sin su script: el iframe avisa su alto con un mensaje y se ajusta.
   Cada tarjeta se carga recién al acercarse a la pantalla (Instagram
   pesa y pone sus cookies). Si una publicación se borra o pasa a
   privada, la tarjeta se oculta sola.
   ═══════════════════════════════════════════════════════════════ */

/* "instagram.com/<usuario>/reel/ID/" → { kind: "reel", id: "ID" } */
export function parseInstagram(url: string) {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/);
  return m ? { kind: m[1], id: m[2] } : null;
}

export default function InstagramPosts({
  posts,
  name,
}: {
  posts: string[];
  name: string;
}) {
  const items = posts
    .map((url) => ({ url, post: parseInstagram(url) }))
    .filter((p) => p.post)
    .slice(0, 3);
  return (
    <div className="no-scrollbar -mx-4 grid snap-x snap-mandatory scroll-px-4 auto-cols-[86%] grid-flow-col gap-4 overflow-x-auto px-4 sm:auto-cols-[60%] md:mx-0 md:snap-none md:grid-flow-row md:grid-cols-2 md:items-start md:gap-5 md:overflow-visible md:px-0 xl:grid-cols-3">
      {items.map(({ url, post }, i) => (
        <InstagramCard
          key={url}
          url={url}
          kind={post!.kind}
          id={post!.id}
          name={name}
          featured={i === 0}
        />
      ))}
    </div>
  );
}

function InstagramCard({
  url,
  kind,
  id,
  name,
  featured,
}: {
  url: string;
  kind: string;
  id: string;
  name: string;
  featured: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [height, setHeight] = useState<number | null>(null);
  const [gone, setGone] = useState(false);
  const measured = useRef(false);

  /* Se carga al acercarse a la pantalla */
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* El iframe de Instagram manda su alto ("MEASURE") por postMessage */
  useEffect(() => {
    if (!near) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try {
        if (!/(^|\.)instagram\.com$/.test(new URL(e.origin).hostname)) return;
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.type === "MEASURE" && data.details?.height) {
          measured.current = true;
          setHeight(Math.ceil(data.details.height));
        }
      } catch {
        /* otro mensaje: se ignora */
      }
    };
    window.addEventListener("message", onMessage);
    /* si en 15 s no mandó su alto, la publicación no existe o es privada */
    const timer = setTimeout(() => {
      if (!measured.current) setGone(true);
    }, 15000);
    return () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(timer);
    };
  }, [near]);

  if (gone) return null;

  return (
    <div ref={box} className="snap-start">
      {/* la marca va arriba de la tarjeta; las demás dejan el mismo lugar
          vacío para quedar alineadas */}
      <p
        aria-hidden={!featured}
        className={`mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${featured ? "bg-ds-red" : "invisible"}`}
      >
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Lo
        último
      </p>
      <div className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(0,0,0,0.45)] ring-1 ring-white/10">
        {near ? (
          <iframe
            ref={frame}
            title={`Publicación de ${name} en Instagram`}
            src={`https://www.instagram.com/${kind}/${id}/embed/`}
            className="block w-full border-0 transition-[height] duration-300"
            style={{ height: height ?? 592 }}
            scrolling="no"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          />
        ) : (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[592px] flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white"
          >
            <FaInstagram size={40} />
            <span className="text-sm font-semibold">Ver en Instagram</span>
          </a>
        )}
      </div>
    </div>
  );
}
