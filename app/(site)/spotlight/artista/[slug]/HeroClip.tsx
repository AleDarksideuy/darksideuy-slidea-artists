"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

import { useMusic } from "../../../music/MusicProvider";

/* ═══════════════════════════════════════════════════════════════
   CLIP DE PORTADA
   Los primeros 10 segundos del clip del artista (heroVideo en
   data/artists.ts) en bucle y sin sonido, sobre su foto, como en las
   portadas de las apps de música. Con el botón se le activa el sonido.
   · Arranca recién con la página cargada y solo baja esos segundos.
   · No arranca con "ahorro de datos" ni con "reducir movimiento":
     ahí queda la foto.
   · Si suena un tema de Spotlight, el clip no le pisa el audio.
   ═══════════════════════════════════════════════════════════════ */

const LOOP_SECONDS = 10;

export default function HeroClip({ src }: { src?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const { isPlaying, toggle } = useMusic();

  useEffect(() => {
    const el = video.current;
    if (!el || !src) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = () => {
      el.src = encodeURI(src);
      el.play().catch(() => {});
    };
    if (document.readyState === "complete") {
      const t = setTimeout(start, 300);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [src]);

  /* Si arranca un tema, el clip vuelve a quedar en silencio */
  const [wasPlaying, setWasPlaying] = useState(isPlaying);
  if (isPlaying !== wasPlaying) {
    setWasPlaying(isPlaying);
    if (isPlaying) setMuted(true);
  }

  if (!src) return null;

  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    if (muted) {
      if (isPlaying) toggle();
      el.currentTime = 0;
      el.play().catch(() => {});
    }
    setMuted((m) => !m);
  };

  return (
    <>
      <video
        ref={video}
        muted={muted}
        playsInline
        preload="none"
        aria-hidden
        onPlaying={() => setReady(true)}
        onTimeUpdate={(e) => {
          if (e.currentTarget.currentTime >= LOOP_SECONDS) e.currentTarget.currentTime = 0;
        }}
        onEnded={(e) => {
          e.currentTarget.currentTime = 0;
          e.currentTarget.play().catch(() => {});
        }}
        className={`absolute inset-0 h-full w-full object-cover object-[center_30%] transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
      />
      {ready && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? "Activar el sonido del clip" : "Silenciar el clip"}
          className="absolute right-3 top-3 z-10 flex h-11 items-center gap-2 rounded-full bg-black/55 px-3.5 text-xs font-semibold uppercase tracking-wide backdrop-blur-md transition active:scale-95 md:right-5 md:top-5 md:hover:bg-black/75"
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} className="text-ds-red-soft" />}
          {muted ? "Clip" : "Sonando"}
        </button>
      )}
    </>
  );
}
