"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pause, Play, Radio as RadioIcon, SkipBack, SkipForward } from "lucide-react";
import { FaSpotify } from "react-icons/fa";

import { artistSlugForTrack, freqForTrack, radioArtists } from "../data/radio";
import { usePresets } from "../lib/presets";
import { useMusic } from "../music/MusicProvider";
import { Led } from "./ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE RADIO 2.0 — LA APP
   Primero celular: arriba la marca, tres pestañas y el dial de
   estaciones (cada artista del programa en su frecuencia; se desliza
   con el dedo). Abajo, "En el aire": el visor de lo que suena, sobre
   la barra del sitio. En escritorio todo se abre a lo ancho y el
   visor flota abajo al centro.
   ═══════════════════════════════════════════════════════════════ */

const TABS = [
  { href: "/radio", label: "Inicio" },
  { href: "/radio/buscar", label: "Buscar" },
  { href: "/radio/presets", label: "Presets" },
];

export default function RadioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/radio" ? pathname === "/radio" : pathname.startsWith(href));

  return (
    <div className="relative min-h-screen bg-black">
      {/* En celular queda fija solo esta fila (marca + pestañas); el dial
          se va con el scroll para dejar lugar a la música */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/90 pb-2 pt-[max(0.6rem,env(safe-area-inset-top))] backdrop-blur-xl md:static md:border-0 md:bg-transparent md:pb-0 md:pt-[6.5rem] md:backdrop-blur-none">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 md:justify-between md:px-8">
          <Link href="/radio" className="flex shrink-0 items-center gap-2" aria-label="Darkside Radio — inicio">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ds-red shadow-[0_0_20px_rgba(229,9,20,0.5)]">
              <RadioIcon size={18} />
            </span>
            <span className="hidden font-display text-xl font-bold uppercase leading-none md:inline">
              Darkside <span className="text-ds-red">Radio</span>
            </span>
            <span className="hidden rounded border border-ds-red/50 px-1 font-mono text-[10px] text-ds-red-soft md:inline">2.0</span>
          </Link>
          <nav aria-label="Darkside Radio" className="grid flex-1 grid-cols-3 rounded-full border border-white/10 bg-white/[0.04] p-1 md:flex md:flex-none">
            {TABS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={isActive(t.href) ? "page" : undefined}
                className={`rounded-full px-2 py-2 text-center font-mono text-[11px] uppercase tracking-[0.1em] transition md:px-4 md:py-1.5 ${
                  isActive(t.href) ? "bg-ds-red text-white shadow-[0_0_16px_rgba(229,9,20,0.45)]" : "text-white/60 md:hover:text-white"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <StationDial pathname={pathname} />

      <main className="mx-auto max-w-6xl px-4 pb-44 md:px-8 md:pb-36">{children}</main>

      <OnAirBar />
    </div>
  );
}

/* ── El dial de estaciones: un artista por frecuencia ── */
function StationDial({ pathname }: { pathname: string }) {
  const { current, isPlaying } = useMusic();
  const { presetNumber } = usePresets();
  const rail = useRef<HTMLDivElement>(null);

  /* La estación abierta queda a la vista */
  useEffect(() => {
    const r = rail.current;
    const el = r?.querySelector<HTMLElement>("[aria-current='page']");
    if (r && el) r.scrollTo({ left: el.offsetLeft - r.clientWidth / 2 + el.clientWidth / 2 });
  }, [pathname]);

  return (
    <div className="relative border-b border-white/10 pt-3 md:mt-4 md:border-0">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-black to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-black to-transparent" />
      <div ref={rail} className="no-scrollbar mx-auto flex max-w-6xl snap-x gap-1 overflow-x-auto px-4 pb-2 md:px-8">
        {radioArtists.map((a) => {
          const href = `/radio/artista/${a.artist.slug}`;
          const here = pathname === href;
          const live = isPlaying && !!current && a.tracks.some((t) => t.id === current.id);
          const preset = presetNumber(a.artist.slug);
          return (
            <Link
              key={a.artist.slug}
              href={href}
              aria-current={here ? "page" : undefined}
              aria-label={`${a.freq} FM: ${a.displayName}`}
              className="relative flex w-[4.75rem] shrink-0 snap-center flex-col items-center gap-1 pb-4 pt-1"
            >
              <span
                className={`relative h-12 w-12 overflow-hidden rounded-full border-2 transition ${
                  here ? "border-ds-red shadow-[0_0_18px_rgba(229,9,20,0.6)]" : live ? "border-ds-red/70" : "border-white/15"
                }`}
              >
                <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="48px" className="object-cover" />
              </span>
              {live && <span className="absolute right-3 top-1 h-2.5 w-2.5 rounded-full border-2 border-black bg-ds-red motion-safe:animate-pulse" />}
              {preset > 0 && (
                <span className="absolute left-2.5 top-0.5 rounded bg-white px-1 font-mono text-[9px] font-bold leading-tight text-black">P{preset}</span>
              )}
              <Led freq={a.freq} className={`text-[11px] ${here ? "" : "opacity-75"}`} />
              <span className="w-full truncate text-center text-[10px] text-white/55">{a.displayName}</span>
            </Link>
          );
        })}
      </div>
      {/* rayitas del dial al pie */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-2"
        style={{ backgroundImage: "repeating-linear-gradient(to right, rgba(255,255,255,0.25) 0 1px, transparent 1px 12px)" }}
      />
    </div>
  );
}

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/* ── En el aire: el visor de lo que suena ── */
function OnAirBar() {
  const { current, isPlaying, audio, toggle, next, prev, seek, setSheetOpen } = useMusic();
  const [time, setTime] = useState({ now: 0, total: 0 });

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const update = () => setTime({ now: el.currentTime, total: el.duration || 0 });
    el.addEventListener("timeupdate", update);
    el.addEventListener("loadedmetadata", update);
    return () => {
      el.removeEventListener("timeupdate", update);
      el.removeEventListener("loadedmetadata", update);
    };
  }, [audio, current]);

  if (!current) return null;
  const slug = artistSlugForTrack(current.id);
  const freq = freqForTrack(current.id);
  const progress = time.total ? time.now / time.total : 0;

  return (
    <div
      role="region"
      aria-label="En el aire"
      className="fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 overflow-hidden rounded-2xl border border-ds-red/30 bg-[#0d0d0f]/95 shadow-[0_-10px_40px_rgba(0,0,0,0.7),inset_0_0_30px_rgba(229,9,20,0.08)] backdrop-blur-xl md:inset-x-auto md:bottom-5 md:left-1/2 md:w-[min(56rem,calc(100%-3rem))] md:-translate-x-1/2"
    >
      <div className="flex items-center gap-3 p-2 pr-3 md:p-3">
        <button onClick={() => setSheetOpen(true)} aria-label="Abrir el reproductor" className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/15">
            <Image
              src={current.cover}
              alt=""
              fill
              sizes="48px"
              className={`object-cover motion-safe:animate-[spin_10s_linear_infinite] ${isPlaying ? "" : "[animation-play-state:paused]"}`}
            />
            <span aria-hidden className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-black" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
              <span className={`h-1.5 w-1.5 rounded-full ${isPlaying ? "bg-ds-red shadow-[0_0_8px_#E50914] motion-safe:animate-pulse" : "bg-white/30"}`} />
              <span className={isPlaying ? "text-ds-red-soft" : "text-white/45"}>{isPlaying ? "En el aire" : "En pausa"}</span>
              {freq && <span className="text-white/45">· {freq} FM</span>}
            </span>
            <span className="block truncate font-display text-[15px] font-bold uppercase leading-tight">{current.title}</span>
            <span className="block truncate text-xs text-white/55">{current.artist}</span>
          </span>
        </button>

        <div className="hidden w-[38%] items-center gap-2 lg:flex">
          <span className="w-9 text-right font-mono text-[10px] tabular-nums text-white/45">{formatTime(time.now)}</span>
          <input
            type="range"
            min={0}
            max={time.total || 1}
            step={0.1}
            value={time.now}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Posición del tema"
            className="radio-range h-1 flex-1 cursor-pointer"
            style={{ "--progress": `${progress * 100}%` } as React.CSSProperties}
          />
          <span className="w-9 font-mono text-[10px] tabular-nums text-white/45">{formatTime(time.total)}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {slug && (
            <Link
              href={`/radio/artista/${slug}`}
              className="mr-1 hidden rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/70 md:block md:hover:border-white/50"
            >
              Estación
            </Link>
          )}
          {current.spotify && (
            <a href={current.spotify} target="_blank" rel="noopener noreferrer" aria-label="Escuchar completo en Spotify" className="hidden h-10 w-10 items-center justify-center text-white/55 md:flex md:hover:text-[#1DB954]">
              <FaSpotify size={17} />
            </a>
          )}
          <button onClick={prev} aria-label="Anterior" className="hidden h-10 w-10 items-center justify-center text-white/70 md:flex md:hover:text-white">
            <SkipBack size={19} fill="currentColor" />
          </button>
          <button
            onClick={() => toggle()}
            aria-label={isPlaying ? "Pausar" : "Reproducir"}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-ds-red text-white shadow-[0_0_20px_rgba(229,9,20,0.5)] active:scale-95"
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
          </button>
          <button onClick={next} aria-label="Siguiente" className="flex h-10 w-10 items-center justify-center text-white/70 md:hover:text-white">
            <SkipForward size={19} fill="currentColor" />
          </button>
        </div>
      </div>
      <div className="h-0.5 bg-white/10 lg:hidden">
        <div className="h-full origin-left bg-ds-red" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}
