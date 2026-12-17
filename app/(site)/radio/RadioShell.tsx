"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Library, Maximize2, Pause, Play, Radio as RadioIcon, Search, SkipBack, SkipForward } from "lucide-react";
import { FaSpotify } from "react-icons/fa";

import { artistSlugForTrack, radioArtists } from "../data/radio";
import { useFollows } from "../lib/follows";
import { useMusic } from "../music/MusicProvider";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE RADIO 2.0 — LA APP
   Como una app de música: barra lateral (Inicio, Buscar, Tu
   biblioteca y los artistas del programa), el contenido en el centro
   y el reproductor fijo abajo. En celular: pestañas arriba y el
   reproductor compacto sobre la barra del sitio.
   ═══════════════════════════════════════════════════════════════ */

const TABS = [
  { href: "/radio", label: "Inicio", icon: Home },
  { href: "/radio/buscar", label: "Buscar", icon: Search },
  { href: "/radio/biblioteca", label: "Tu biblioteca", icon: Library },
];

export default function RadioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/radio" ? pathname === "/radio" : pathname.startsWith(href));

  return (
    <div className="relative min-h-screen bg-black">
      {/* ── Celular: marca y pestañas ── */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-black/90 px-4 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl md:hidden">
        <Brand />
        <nav aria-label="Darkside Radio" className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={isActive(t.href) ? "page" : undefined}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                isActive(t.href) ? "bg-white text-black" : "bg-white/10 text-white/80"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="mx-auto grid max-w-[1600px] gap-2 px-2 pb-36 md:grid-cols-[16rem_minmax(0,1fr)] md:px-4 md:pb-28 md:pt-[6.5rem] lg:grid-cols-[18rem_minmax(0,1fr)]">
        {/* ── Escritorio: barra lateral ── */}
        <aside className="sticky top-[6.5rem] hidden h-[calc(100vh-6.5rem-6.5rem)] flex-col gap-2 md:flex">
          <nav aria-label="Darkside Radio" className="rounded-xl bg-[#121212] px-3 py-4">
            <div className="px-3 pb-3">
              <Brand />
            </div>
            {TABS.slice(0, 2).map((t) => {
              const Icon = t.icon;
              const active = isActive(t.href);
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-4 rounded-lg px-3 py-2.5 font-semibold transition ${active ? "text-white" : "text-white/60 hover:text-white"}`}
                >
                  <Icon size={22} strokeWidth={active ? 2.4 : 1.8} />
                  {t.label}
                </Link>
              );
            })}
          </nav>
          <SidebarLibrary active={isActive("/radio/biblioteca")} pathname={pathname} />
        </aside>

        <main className="min-w-0 overflow-hidden rounded-xl bg-gradient-to-b from-[#1a1a1d] to-[#0d0d0f] md:min-h-[calc(100vh-6.5rem-6.5rem)]">
          {children}
        </main>
      </div>

      <PlayerBar />
    </div>
  );
}

function Brand() {
  return (
    <Link href="/radio" className="flex items-center gap-2.5" aria-label="Darkside Radio — inicio">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ds-red shadow-[0_0_20px_rgba(229,9,20,0.5)]">
        <RadioIcon size={18} />
      </span>
      <span className="font-display text-lg font-bold uppercase leading-none tracking-tight">
        Darkside <span className="text-ds-red">Radio</span>
      </span>
      <span className="rounded border border-white/20 px-1 font-mono text-[10px] text-white/60">2.0</span>
    </Link>
  );
}

/* Biblioteca: primero los que la persona sigue, después todo el programa */
function SidebarLibrary({ active, pathname }: { active: boolean; pathname: string }) {
  const { follows } = useFollows();
  const followed = follows.map((slug) => radioArtists.find((a) => a.artist.slug === slug)).filter((a) => !!a);
  const rest = radioArtists.filter((a) => !follows.includes(a.artist.slug));

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl bg-[#121212]">
      <Link
        href="/radio/biblioteca"
        className={`flex items-center gap-4 px-6 pb-2 pt-4 font-semibold transition ${active ? "text-white" : "text-white/60 hover:text-white"}`}
      >
        <Library size={22} strokeWidth={active ? 2.4 : 1.8} />
        Tu biblioteca
      </Link>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {followed.length > 0 && <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-white/40">Seguís</p>}
        {followed.map((a) => (
          <SidebarArtist key={a.artist.slug} item={a} current={pathname === `/radio/artista/${a.artist.slug}`} />
        ))}
        <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-white/40">Artistas del programa</p>
        {rest.map((a) => (
          <SidebarArtist key={a.artist.slug} item={a} current={pathname === `/radio/artista/${a.artist.slug}`} />
        ))}
      </div>
    </div>
  );
}

function SidebarArtist({ item, current }: { item: (typeof radioArtists)[number]; current: boolean }) {
  return (
    <Link
      href={`/radio/artista/${item.artist.slug}`}
      aria-current={current ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg p-2 transition hover:bg-white/[0.07] ${current ? "bg-white/[0.1]" : ""}`}
    >
      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white/5">
        <Image src={item.artist.avatar || item.artist.image} alt="" fill sizes="44px" className="object-cover" />
      </span>
      <span className="min-w-0">
        <span className={`block truncate text-[15px] ${current ? "text-ds-red-soft" : ""}`}>{item.displayName}</span>
        <span className="block truncate text-xs text-white/50">Artista</span>
      </span>
    </Link>
  );
}

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/* ── El reproductor fijo abajo ── */
function PlayerBar() {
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
  const progress = time.total ? time.now / time.total : 0;

  return (
    <div
      role="region"
      aria-label="Reproductor de Darkside Radio"
      className="fixed inset-x-2 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 overflow-hidden rounded-xl border border-white/10 bg-[#181818]/95 shadow-[0_-10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl md:inset-x-0 md:bottom-0 md:rounded-none md:border-x-0 md:border-b-0 md:bg-black"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-2 md:h-[5.5rem] md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)] md:px-4">
        {/* Tema */}
        <div className="flex min-w-0 items-center gap-3">
          <button onClick={() => setSheetOpen(true)} aria-label="Abrir el reproductor" className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md md:h-14 md:w-14">
            <Image src={current.cover} alt="" fill sizes="56px" className="object-cover" />
          </button>
          <div className="min-w-0">
            <button onClick={() => setSheetOpen(true)} className="block max-w-full truncate text-left text-sm font-semibold md:hover:underline">
              {current.title}
            </button>
            {slug ? (
              <Link href={`/radio/artista/${slug}`} className="block truncate text-xs text-white/55 hover:text-white hover:underline">
                {current.artist}
              </Link>
            ) : (
              <span className="block truncate text-xs text-white/55">{current.artist}</span>
            )}
          </div>
        </div>

        {/* Controles */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2 md:gap-5">
            <button onClick={prev} aria-label="Anterior" className="hidden h-9 w-9 items-center justify-center text-white/70 hover:text-white md:flex">
              <SkipBack size={20} fill="currentColor" />
            </button>
            <button
              onClick={() => toggle()}
              aria-label={isPlaying ? "Pausar" : "Reproducir"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 active:scale-95"
            >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
            </button>
            <button onClick={next} aria-label="Siguiente" className="flex h-9 w-9 items-center justify-center text-white/70 hover:text-white">
              <SkipForward size={20} fill="currentColor" />
            </button>
          </div>
          <div className="hidden w-full max-w-xl items-center gap-2 md:flex">
            <span className="w-10 text-right font-mono text-[11px] tabular-nums text-white/50">{formatTime(time.now)}</span>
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
            <span className="w-10 font-mono text-[11px] tabular-nums text-white/50">{formatTime(time.total)}</span>
          </div>
        </div>

        {/* Extras */}
        <div className="hidden items-center justify-end gap-2 md:flex">
          <span className="mr-2 rounded-full border border-white/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white/50">Preview</span>
          {current.spotify && (
            <a
              href={current.spotify}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Escuchar completo en Spotify"
              className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:text-[#1DB954]"
            >
              <FaSpotify size={18} />
            </a>
          )}
          <button onClick={() => setSheetOpen(true)} aria-label="Reproductor a pantalla completa" className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:text-white">
            <Maximize2 size={17} />
          </button>
        </div>
      </div>
      {/* Progreso en celular */}
      <div className="h-0.5 bg-white/10 md:hidden">
        <div className="h-full origin-left bg-white" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}
