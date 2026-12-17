"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Home, Library, Maximize2, Pause, Play, Radio, Search, SkipBack, SkipForward } from "lucide-react";
import { FaSpotify } from "react-icons/fa";

import { artistSlugForTrack, getRadioArtist, radioArtists, radioTracks } from "../data/radio";
import { useCoverColor } from "../lib/color";
import { useLibrary } from "../lib/library";
import { useMusic } from "../music/MusicProvider";
import { Bars } from "./ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE SPOTLIGHT — LA APP
   Con la línea de las apps de música.
   · Celular: barra fina arriba, pestañas abajo (Inicio, Buscar,
     Biblioteca y volver a Darkside), el mini reproductor encima de
     las pestañas y "Reproduciendo" a pantalla completa.
   · Escritorio: barra lateral (navegación y artistas), el contenido
     y el reproductor abajo a lo ancho.
   ═══════════════════════════════════════════════════════════════ */

const TABS = [
  { href: "/spotlight", label: "Inicio", icon: Home },
  { href: "/spotlight/buscar", label: "Buscar", icon: Search },
  { href: "/spotlight/biblioteca", label: "Biblioteca", icon: Library },
];

export default function RadioShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/spotlight" ? pathname === "/spotlight" : pathname.startsWith(href));
  const { current, cue } = useMusic();
  /* Color ambiente: el de la portada que suena */
  const ambient = useCoverColor(current?.cover);

  /* Al abrir Spotlight, el reproductor ya tiene un tema: los del
     artista si se entra a su perfil, o uno al azar de Darkside's Pick.
     Suena solo si el navegador lo permite (la persona ya tocó algo en el
     sitio, p. ej. el botón "Entrar a Spotlight"); si no, queda listo y
     el botón de play invita a tocarlo. */
  useEffect(() => {
    const slug = pathname.match(/^\/spotlight\/artista\/([^/]+)/)?.[1];
    const own = slug ? getRadioArtist(slug)?.tracks ?? [] : [];
    const list = own.length ? own : radioTracks;
    const start = own.length ? own[0] : list[Math.floor(Math.random() * list.length)];
    if (!start) return;
    const activated = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? false;
    cue(
      list.map((t) => t.id),
      start.id,
      activated
    );
    // solo al entrar a Spotlight
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative isolate min-h-screen bg-[#0b0b0c]" style={{ "--amb": ambient } as React.CSSProperties}>
      {/* resplandor arriba con el color de lo que suena (cambia suave) */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[70vh] bg-[rgba(var(--amb),0.32)] transition-[background-color] duration-[1200ms] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_0%,#000_10%,transparent_75%)]"
      />
      {/* ── Celular: barra fina arriba ── */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#0b0b0c]/60 px-4 pb-2 pt-[max(0.6rem,env(safe-area-inset-top))] backdrop-blur-xl md:hidden">
        <Brand />
        <Link href="/spotlight/buscar" aria-label="Buscar" className="flex h-10 w-10 items-center justify-center rounded-full text-white/80 active:bg-white/10">
          <Search size={21} />
        </Link>
      </header>

      <div className="mx-auto max-w-[1500px] md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:gap-6 md:px-6 md:pt-[6.5rem] lg:grid-cols-[16.5rem_minmax(0,1fr)]">
        {/* ── Escritorio: barra lateral ── */}
        <aside className="sticky top-[6.5rem] hidden h-[calc(100vh-6.5rem-6rem)] flex-col md:flex">
          <div className="px-3 pb-5">
            <Brand />
          </div>
          <nav aria-label="Darkside Spotlight" className="flex flex-col gap-0.5">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = isActive(t.href);
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium transition ${
                    active ? "bg-white/[0.08] text-white" : "text-white/65 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon size={20} className={active ? "text-ds-red" : ""} />
                  {t.label}
                </Link>
              );
            })}
          </nav>
          <SidebarArtists pathname={pathname} />
          <ArtistInvite compact />
        </aside>

        <main className="min-w-0 px-4 pb-48 md:px-0 md:pb-32">{children}</main>
      </div>

      <MiniPlayer />
      <BottomTabs isActive={isActive} />
      <NowPlaying />
    </div>
  );
}

/* ── Invitación para artistas que quieren promocionar su música ── */
export function ArtistInvite({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <Link
        href="/#llamado-artistas"
        className="group mx-1 mt-3 block rounded-xl bg-gradient-to-br from-ds-red/25 to-white/[0.04] p-3 transition hover:from-ds-red/35"
      >
        <span className="block text-sm font-semibold">¿Sos artista?</span>
        <span className="mt-0.5 block text-xs leading-snug text-white/60">Promocioná tu música en Darkside Spotlight.</span>
        <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-ds-red-soft group-hover:text-white">Postulate →</span>
      </Link>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ds-red/30 via-[#1a0d0f] to-[#0b0b0c] p-6 ring-1 ring-white/10 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-ds-red/30 blur-3xl" />
      <div className="relative">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ds-red-soft">¿Sos artista?</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight md:text-3xl">Poné tu música en el foco</h2>
        <p className="mt-2 max-w-md text-sm text-white/65">
          Darkside Spotlight muestra a los artistas que quieren promocionar su música: tu perfil, tus temas, tus lanzamientos y tus fechas, en
          un solo lugar para compartir.
        </p>
      </div>
      <Link
        href="/#llamado-artistas"
        className="relative mt-5 flex h-12 shrink-0 items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-black transition active:scale-[0.97] md:mt-0 md:hover:scale-[1.03]"
      >
        Quiero estar en Spotlight
      </Link>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/spotlight" className="flex items-center gap-2" aria-label="Darkside Spotlight — inicio">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ds-red">
        <Radio size={17} />
      </span>
      <span className="font-display text-[17px] font-bold leading-none">
        Darkside <span className="text-ds-red">Spotlight</span>
      </span>
    </Link>
  );
}

/* Barra lateral: artistas que seguís primero, después el resto */
function SidebarArtists({ pathname }: { pathname: string }) {
  const { following } = useLibrary();
  const followed = following.map((slug) => radioArtists.find((a) => a.artist.slug === slug)).filter((a) => !!a);
  const rest = radioArtists.filter((a) => !following.includes(a.artist.slug));

  const row = (a: (typeof radioArtists)[number]) => {
    const href = `/spotlight/artista/${a.artist.slug}`;
    const here = pathname === href;
    return (
      <Link
        key={a.artist.slug}
        href={href}
        aria-current={here ? "page" : undefined}
        className={`flex items-center gap-3 rounded-lg px-2 py-1.5 transition hover:bg-white/[0.05] ${here ? "bg-white/[0.08]" : ""}`}
      >
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/5">
          <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="36px" className="object-cover" />
        </span>
        <span className={`truncate text-sm ${here ? "font-semibold text-white" : "text-white/75"}`}>{a.displayName}</span>
      </Link>
    );
  };

  return (
    <div className="mt-6 flex min-h-0 flex-1 flex-col border-t border-white/10 pt-4">
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        {followed.length > 0 && (
          <>
            <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-white/40">Siguiendo</p>
            {followed.map(row)}
            <div className="h-4" />
          </>
        )}
        <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-white/40">Artistas</p>
        {rest.map(row)}
      </div>
    </div>
  );
}

/* ── Celular: pestañas abajo (reemplazan la barra del sitio en /radio) ── */
function BottomTabs({ isActive }: { isActive: (href: string) => boolean }) {
  return (
    <nav
      aria-label="Darkside Spotlight"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b0b0c]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-4">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = isActive(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[58px] flex-col items-center justify-center gap-1 text-[10px] font-medium ${active ? "text-white" : "text-white/50"}`}
              >
                <Icon size={22} strokeWidth={active ? 2.4 : 1.8} className={active ? "text-ds-red" : ""} />
                {t.label}
              </Link>
            </li>
          );
        })}
        <li>
          <Link href="/" className="flex min-h-[58px] flex-col items-center justify-center gap-1 text-[10px] font-medium text-white/50">
            <span className="flex h-[22px] items-center">
              <Image src="/Darksideuy.png" alt="" width={1817} height={394} className="h-[13px] w-auto opacity-70" />
            </span>
            Sitio
          </Link>
        </li>
      </ul>
    </nav>
  );
}

function formatTime(s: number) {
  if (!Number.isFinite(s) || s < 0) return "0:00";
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

/* Tiempo del tema (se actualiza unas 4 veces por segundo) */
function useProgress() {
  const { audio, current } = useMusic();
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
  return { ...time, progress: time.total ? time.now / time.total : 0 };
}

function SeekBar({ className = "" }: { className?: string }) {
  const { seek } = useMusic();
  const { now, total, progress } = useProgress();
  return (
    <input
      type="range"
      min={0}
      max={total || 1}
      step={0.1}
      value={now}
      onChange={(e) => seek(Number(e.target.value))}
      aria-label="Posición del tema"
      className={`radio-range h-1 cursor-pointer ${className}`}
      style={{ "--progress": `${progress * 100}%` } as React.CSSProperties}
    />
  );
}

/* ── El reproductor: compacto en celular, barra a lo ancho en escritorio ── */
function MiniPlayer() {
  const { current, isPlaying, toggle, next, prev, setSheetOpen } = useMusic();
  const { now, total, progress } = useProgress();
  if (!current) return null;
  const slug = artistSlugForTrack(current.id);
  /* Tema cargado que todavía no sonó: el play invita a tocarlo */
  const waiting = !isPlaying && now < 0.2;
  const invite = waiting ? "ring-4 ring-ds-red/60 motion-safe:animate-pulse" : "";

  return (
    <motion.div
      role="region"
      aria-label="Reproductor"
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="fixed inset-x-2 bottom-[calc(3.9rem+env(safe-area-inset-bottom))] z-40 overflow-hidden rounded-2xl bg-[#141416]/95 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl md:inset-x-0 md:bottom-0 md:rounded-none md:border-t md:border-white/10 md:bg-[#0b0b0c]/95"
    >
      {/* teñido con el color de la portada, como en las apps */}
      <div aria-hidden className="absolute inset-0 bg-[rgba(var(--amb),0.55)] transition-[background-color] duration-700 md:bg-transparent md:bg-gradient-to-r md:from-[rgba(var(--amb),0.3)] md:via-transparent md:to-transparent" />
      <div className="relative flex items-center gap-3 p-2 md:grid md:h-[5.25rem] md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] md:px-5">
        <button onClick={() => setSheetOpen(true)} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-white/40" aria-label="Abrir Reproduciendo">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current.id}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg shadow-[0_4px_14px_rgba(0,0,0,0.5)] md:h-14 md:w-14"
            >
              <Image src={current.cover} alt="" fill sizes="56px" className="object-cover" />
            </motion.span>
          </AnimatePresence>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{current.title}</span>
            <span className="block truncate text-xs text-white/55">
              {waiting ? <span className="font-semibold text-white">Tocá play · </span> : null}
              {current.artist}
            </span>
          </span>
        </button>

        {/* escritorio: controles al centro */}
        <div className="hidden flex-col items-center gap-1 md:flex">
          <div className="flex items-center gap-5">
            <button onClick={prev} aria-label="Anterior" className="text-white/70 hover:text-white">
              <SkipBack size={20} fill="currentColor" />
            </button>
            <button onClick={() => toggle()} aria-label={isPlaying ? "Pausar" : "Reproducir"} className={`flex h-10 w-10 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 ${invite}`}>
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
            </button>
            <button onClick={next} aria-label="Siguiente" className="text-white/70 hover:text-white">
              <SkipForward size={20} fill="currentColor" />
            </button>
          </div>
          <div className="flex w-full max-w-xl items-center gap-2 text-[11px] tabular-nums text-white/50">
            <span className="w-9 text-right">{formatTime(now)}</span>
            <SeekBar className="flex-1" />
            <span className="w-9">{formatTime(total)}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1">
          {slug && (
            <Link href={`/spotlight/artista/${slug}`} className="mr-2 hidden text-xs font-medium text-white/60 hover:text-white lg:block">
              Ver artista
            </Link>
          )}
          {current.spotify && (
            <a href={current.spotify} target="_blank" rel="noopener noreferrer" aria-label="Escuchar completo en Spotify" className="hidden h-10 w-10 items-center justify-center text-white/55 hover:text-[#1DB954] md:flex">
              <FaSpotify size={17} />
            </a>
          )}
          <button onClick={() => setSheetOpen(true)} aria-label="Reproduciendo" className="hidden h-10 w-10 items-center justify-center text-white/55 hover:text-white md:flex">
            <Maximize2 size={17} />
          </button>
          {/* celular: play y siguiente */}
          <button onClick={() => toggle()} aria-label={isPlaying ? "Pausar" : "Reproducir"} className={`flex h-10 w-10 items-center justify-center rounded-full md:hidden ${waiting ? "bg-white text-black " + invite : ""}`}>
            {isPlaying ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
          </button>
          <button onClick={next} aria-label="Siguiente" className="flex h-10 w-10 items-center justify-center text-white/80 md:hidden">
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
      </div>
      <div className="relative mx-2 h-[2px] overflow-hidden rounded-full bg-white/20 md:hidden">
        <div className="h-full origin-left bg-white transition-transform duration-300 ease-linear" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </motion.div>
  );
}

/* ── Reproduciendo: pantalla completa ── */
function NowPlaying() {
  const { current, isPlaying, toggle, next, prev, sheetOpen, setSheetOpen, tracks, queueIds, playQueue } = useMusic();
  const { now, total } = useProgress();

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen, setSheetOpen]);

  const queue = queueIds ? tracks.filter((t) => queueIds.includes(t.id)) : tracks;
  const index = current ? queue.findIndex((t) => t.id === current.id) : -1;
  const upNext = index >= 0 ? [...queue.slice(index + 1), ...queue.slice(0, index)] : [];
  const slug = current ? artistSlugForTrack(current.id) : undefined;

  return (
    <AnimatePresence>
      {sheetOpen && current && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Reproduciendo"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 320, damping: 34 }}
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#0b0b0c]"
        >
          {/* fondo: el color de la portada, con manchas que se mueven lento */}
          <div aria-hidden className="fixed inset-0 overflow-hidden bg-[#0b0b0c]">
            <div className="absolute inset-0 bg-gradient-to-b from-[rgba(var(--amb),0.9)] via-[rgba(var(--amb),0.35)] to-[#0b0b0c] transition-[background-image] duration-700" />
            <span className="radio-blob absolute -left-1/4 top-[-10%] h-[70vmax] w-[70vmax] rounded-full bg-[rgba(var(--amb),0.55)] blur-[100px]" />
            <span className="radio-blob radio-blob-2 absolute -right-1/4 top-1/4 h-[55vmax] w-[55vmax] rounded-full bg-ds-red/25 blur-[110px]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-[#0b0b0c]" />
          </div>

          <div className="relative mx-auto max-w-5xl px-6 pb-10 pt-[max(1rem,env(safe-area-inset-top))] md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:gap-12 md:pt-10">
            <div>
              <div className="flex items-center justify-between">
                <button onClick={() => setSheetOpen(false)} aria-label="Cerrar" className="flex h-10 w-10 items-center justify-center rounded-full text-white/85 active:bg-white/10 md:hover:bg-white/10">
                  <ChevronDown size={26} />
                </button>
                <span className="text-xs font-medium text-white/70">Darkside Spotlight</span>
                <span className="h-10 w-10" />
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: isPlaying ? 1 : 0.88, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -10 }}
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                  className="relative mx-auto mt-6 aspect-square w-full max-w-[24rem] overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(var(--amb),0.45),0_20px_50px_rgba(0,0,0,0.6)]"
                >
                  <Image src={current.cover} alt={`${current.title} — ${current.artist}`} fill sizes="(max-width: 768px) 90vw, 24rem" className="object-cover" />
                </motion.div>
              </AnimatePresence>

              <div className="mx-auto mt-8 w-full max-w-[24rem]">
                <p className="truncate font-display text-2xl font-bold">{current.title}</p>
                {slug ? (
                  <Link href={`/spotlight/artista/${slug}`} onClick={() => setSheetOpen(false)} className="block truncate text-white/65 hover:text-white hover:underline">
                    {current.artist}
                  </Link>
                ) : (
                  <p className="truncate text-white/65">{current.artist}</p>
                )}
                <SeekBar className="mt-5 w-full" />
                <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-white/50">
                  <span>{formatTime(now)}</span>
                  <span>{formatTime(total)}</span>
                </div>
                <div className="mt-3 flex items-center justify-center gap-8">
                  <button onClick={prev} aria-label="Anterior" className="text-white active:scale-90">
                    <SkipBack size={32} fill="currentColor" />
                  </button>
                  <button
                    onClick={() => toggle()}
                    aria-label={isPlaying ? "Pausar" : "Reproducir"}
                    className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-white text-black transition active:scale-95"
                  >
                    {isPlaying ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" className="ml-1" />}
                  </button>
                  <button onClick={next} aria-label="Siguiente" className="text-white active:scale-90">
                    <SkipForward size={32} fill="currentColor" />
                  </button>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white/70">Vista previa</span>
                  {current.spotify && (
                    <a href={current.spotify} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-medium text-white/75 hover:text-[#1DB954]">
                      <FaSpotify size={18} /> Tema completo
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* A continuación */}
            <div className="mt-10 md:mt-16">
              <p className="mb-2 font-display text-lg font-bold">A continuación</p>
              <ol>
                {upNext.map((t) => (
                  <li key={t.id}>
                    <button
                      onClick={() => playQueue(queue.map((q) => q.id), t.id)}
                      className="flex w-full items-center gap-3 rounded-md py-1.5 text-left transition active:bg-white/10 md:px-2 md:hover:bg-white/[0.06]"
                    >
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md">
                        <Image src={t.cover} alt="" fill sizes="44px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium">{t.title}</span>
                        <span className="block truncate text-[13px] text-white/55">{t.artist}</span>
                      </span>
                      <span className="text-xs tabular-nums text-white/45">{t.duration}</span>
                    </button>
                  </li>
                ))}
              </ol>
              {upNext.length === 0 && <p className="text-sm text-white/45">No hay más temas en esta lista.</p>}
              {isPlaying && (
                <p className="mt-6 flex items-center gap-2 text-xs text-white/45">
                  <Bars /> Sonando en Darkside Spotlight
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
