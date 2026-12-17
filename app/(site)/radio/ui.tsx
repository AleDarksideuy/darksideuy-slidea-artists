"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Lock, Pause, Play, Radio as RadioIcon } from "lucide-react";
import { FaSpotify, FaYoutube } from "react-icons/fa";

import type { Track } from "../data/discover";
import { artistSlugForTrack, freqForTrack, type RadioArtist, type RadioPlaylist, type RadioRelease } from "../data/radio";
import { usePresets } from "../lib/presets";
import { useMusic } from "../music/MusicProvider";

/* ═══════════════════════════════════════════════════════════════
   PIEZAS DE DARKSIDE RADIO 2.0
   El lenguaje es el de la radio de la home: pantalla LED roja,
   frecuencias, el dial con sus rayitas, "en el aire" y presets.
   Se usan en /radio, en los portales y en la sección de la home.
   Pensadas primero para celular (carriles que se deslizan con el
   dedo); en escritorio pasan a grilla.
   ═══════════════════════════════════════════════════════════════ */

/* ── Tipografía y señales ── */

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-mono text-[11px] uppercase tracking-[0.25em] text-ds-red-soft ${className}`}>{children}</p>;
}

/* Frecuencia en LED rojo, como la pantalla de la radio */
export function Led({ freq, className = "" }: { freq: string; className?: string }) {
  return (
    <span className={`font-mono font-bold tabular-nums text-ds-red-soft [text-shadow:0_0_12px_rgba(229,9,20,0.75)] ${className}`}>
      {freq}
      <span className="ml-1 text-[0.55em] font-normal">FM</span>
    </span>
  );
}

export function OnAir({ label = "En el aire" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-ds-red bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white backdrop-blur">
      <span className="h-1.5 w-1.5 rounded-full bg-ds-red shadow-[0_0_8px_#E50914] motion-safe:animate-pulse" />
      {label}
    </span>
  );
}

/* Rayitas del dial, como separador */
export function DialTicks({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`h-3 ${className}`}
      style={{
        backgroundImage:
          "repeating-linear-gradient(to right, rgba(255,255,255,0.35) 0 1px, transparent 1px 11px), repeating-linear-gradient(to right, rgba(229,9,20,0.8) 0 2px, transparent 2px 55px)",
        backgroundSize: "auto 55%, auto 100%",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "0 100%, 0 0",
      }}
    />
  );
}

/* Encabezado de sección: etiqueta mono + título en mayúsculas */
export function SectionHead({ kicker, title, href, hrefLabel = "Ver todo" }: { kicker: string; title: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div className="min-w-0">
        <Kicker>{kicker}</Kicker>
        <h2 className="mt-1 font-display text-2xl font-bold uppercase leading-none md:text-3xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1 pb-0.5 font-mono text-[11px] uppercase tracking-[0.15em] text-white/55 hover:text-white">
          {hrefLabel} <ArrowRight size={13} />
        </Link>
      )}
    </div>
  );
}

/* Carril: en celular se desliza de costado (con imán), en escritorio es grilla */
const RAIL_COLS = {
  station: "auto-cols-[46%] sm:auto-cols-[31%] md:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]",
  release: "auto-cols-[42%] sm:auto-cols-[28%] md:grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]",
  playlist: "auto-cols-[78%] sm:auto-cols-[46%] md:grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]",
};
export function Rail({ kind, children }: { kind: keyof typeof RAIL_COLS; children: ReactNode }) {
  return (
    <div
      className={`no-scrollbar -mx-4 grid snap-x snap-mandatory scroll-px-4 grid-flow-col gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:snap-none md:grid-flow-row md:overflow-visible md:px-0 ${RAIL_COLS[kind]}`}
    >
      {children}
    </div>
  );
}

/* ── Reproducción ── */

/* ¿Esta lista es la que está sonando? */
export function useQueueState(ids: string[]) {
  const { tracks, current, isPlaying, queueIds } = useMusic();
  /* Sin lista elegida suena la lista general (todos los temas) */
  const list = queueIds ?? tracks.map((t) => t.id);
  const active = !!current && list.length === ids.length && ids.every((id) => list.includes(id)) && ids.includes(current.id);
  return { active, playing: active && isPlaying };
}

/* Botón rojo: reproduce una lista, o pausa si ya es la que suena */
export function PlayButton({ ids, size = "md", label, text }: { ids: string[]; size?: "sm" | "md" | "lg"; label: string; text?: string }) {
  const { playQueue, toggle } = useMusic();
  const { active, playing } = useQueueState(ids);
  if (!ids.length) return null;
  const dims = size === "lg" ? "h-14 min-w-14" : size === "sm" ? "h-10 min-w-10" : "h-12 min-w-12";
  const icon = size === "lg" ? 24 : size === "sm" ? 16 : 20;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (active) toggle();
        else playQueue(ids);
      }}
      aria-label={playing ? `Pausar ${label}` : `Reproducir ${label}`}
      className={`${dims} relative z-10 flex shrink-0 items-center justify-center gap-2 rounded-full bg-ds-red text-white shadow-[0_0_30px_rgba(229,9,20,0.5)] transition active:scale-95 md:hover:brightness-110 ${text ? "px-5" : ""}`}
    >
      {playing ? <Pause size={icon} fill="currentColor" /> : <Play size={icon} fill="currentColor" className={text ? "" : "ml-0.5"} />}
      {text && <span className="font-display text-sm font-bold uppercase tracking-[0.12em]">{playing ? "Pausar" : text}</span>}
    </button>
  );
}

/* Ecualizador del tema que suena */
function Bars() {
  return (
    <span aria-hidden className="flex h-3.5 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-[3px] origin-bottom rounded-sm bg-ds-red motion-safe:animate-[radio-eq_0.9s_ease-in-out_infinite]"
          style={{ height: "100%", animationDelay: `${i * 0.18}s` }}
        />
      ))}
    </span>
  );
}

/* Lista de temas ("rotación"). Tocar un tema reproduce la lista desde ahí. */
export function TrackList({ tracks, showArtist = true }: { tracks: Track[]; showArtist?: boolean }) {
  const { current, isPlaying, playQueue, toggle } = useMusic();
  const ids = tracks.map((t) => t.id);
  const play = (t: Track) => (current?.id === t.id ? toggle() : playQueue(ids, t.id));

  return (
    <ol className="divide-y divide-white/[0.06]">
      {tracks.map((t, i) => {
        const isCurrent = current?.id === t.id;
        const slug = artistSlugForTrack(t.id);
        const freq = freqForTrack(t.id);
        return (
          <li key={t.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => play(t)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  play(t);
                }
              }}
              aria-label={`${isCurrent && isPlaying ? "Pausar" : "Reproducir"} ${t.title} de ${t.artist}`}
              className={`group grid min-h-[64px] cursor-pointer grid-cols-[1.75rem_3rem_minmax(0,1fr)_auto] items-center gap-3 py-2 outline-none transition focus-visible:bg-white/[0.06] md:grid-cols-[2rem_3rem_minmax(0,1fr)_8rem_auto] md:rounded-lg md:px-2 md:hover:bg-white/[0.05] ${
                isCurrent ? "md:bg-ds-red/[0.08]" : ""
              }`}
            >
              <span className="flex justify-center font-mono text-xs tabular-nums text-white/40">
                {isCurrent && isPlaying ? <Bars /> : String(i + 1).padStart(2, "0")}
              </span>
              <span className={`relative h-12 w-12 overflow-hidden rounded-lg ${isCurrent ? "ring-2 ring-ds-red" : ""}`}>
                <Image src={t.cover} alt="" fill sizes="48px" className="object-cover" />
                <span className="absolute inset-0 hidden items-center justify-center bg-black/50 md:group-hover:flex">
                  {isCurrent && isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                </span>
              </span>
              <span className="min-w-0">
                <span className={`block truncate font-semibold ${isCurrent ? "text-ds-red-soft" : ""}`}>{t.title}</span>
                {showArtist && (
                  <span className="block truncate text-sm text-white/55">
                    {slug ? (
                      <Link href={`/radio/artista/${slug}`} onClick={(e) => e.stopPropagation()} className="md:hover:text-white md:hover:underline">
                        {t.artist}
                      </Link>
                    ) : (
                      t.artist
                    )}
                  </span>
                )}
              </span>
              <span className="hidden min-w-0 md:block">
                {freq ? <Led freq={freq} className="text-xs" /> : <span className="font-mono text-xs uppercase text-white/35">{t.genre}</span>}
              </span>
              <span className="flex items-center gap-3 pr-1">
                {t.spotify && (
                  <a
                    href={t.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`${t.title} en Spotify`}
                    className="text-white/40 md:hover:text-[#1DB954]"
                  >
                    <FaSpotify size={15} />
                  </a>
                )}
                <span className="font-mono text-xs tabular-nums text-white/40">{t.duration}</span>
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ── Tarjetas ── */

/* Estación (artista): foto vertical, frecuencia en LED y nombre de afiche */
export function StationCard({ item }: { item: RadioArtist }) {
  const { artist, displayName, tracks, freq } = item;
  const { current, isPlaying } = useMusic();
  const { presetNumber } = usePresets();
  const preset = presetNumber(artist.slug);
  const live = isPlaying && !!current && tracks.some((t) => t.id === current.id);

  return (
    <div className="group relative snap-start overflow-hidden rounded-2xl border border-white/10 bg-ds-ink">
      <div className="relative aspect-[3/4]">
        <Image src={artist.image} alt="" fill sizes="(max-width: 768px) 46vw, 220px" className="object-cover transition duration-500 md:group-hover:scale-105" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/95" />
      </div>
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
        <span className="rounded-md bg-black/70 px-2 py-1 backdrop-blur">
          <Led freq={freq} className="text-sm" />
        </span>
        {live ? (
          <OnAir label="Al aire" />
        ) : preset ? (
          <span className="rounded-md border border-white/20 bg-black/60 px-1.5 py-0.5 font-mono text-[10px] text-white/80">P{preset}</span>
        ) : null}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
        <div className="min-w-0">
          <Link
            href={`/radio/artista/${artist.slug}`}
            className="block font-display text-lg font-bold uppercase leading-[0.95] after:absolute after:inset-0 after:content-[''] md:text-xl"
          >
            {displayName}
          </Link>
          <p className="mt-1 truncate font-mono text-[10px] uppercase tracking-[0.15em] text-white/55">{artist.city}</p>
        </div>
        {tracks.length > 0 && <PlayButton ids={tracks.map((t) => t.id)} size="sm" label={displayName} />}
      </div>
    </div>
  );
}

/* Lanzamiento: portada, tipo y año en mono, título en mayúsculas */
export function ReleaseCard({ release, artistName, artistSlug }: { release: RadioRelease; artistName?: string; artistSlug?: string }) {
  const meta = [release.type, release.year].filter(Boolean).join(" · ");
  return (
    <div className="snap-start">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-white/5">
        {release.cover && <Image src={release.cover} alt={`Portada de ${release.title}`} fill sizes="(max-width: 768px) 42vw, 200px" className="object-cover" />}
        {release.status && release.status !== "Lanzado" && (
          <span className="absolute left-2 top-2 rounded-md bg-ds-red px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider">{release.status}</span>
        )}
        {(release.spotify || release.youtube) && (
          <span className="absolute bottom-2 right-2 flex gap-1.5">
            {release.spotify && (
              <a
                href={release.spotify}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${release.title} en Spotify`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white/85 backdrop-blur md:hover:text-[#1DB954]"
              >
                <FaSpotify size={16} />
              </a>
            )}
            {release.youtube && (
              <a
                href={release.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${release.title} en YouTube`}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/75 text-white/85 backdrop-blur md:hover:text-ds-red"
              >
                <FaYoutube size={16} />
              </a>
            )}
          </span>
        )}
      </div>
      {meta && <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">{meta}</p>}
      <p className="mt-0.5 line-clamp-2 font-display text-sm font-bold uppercase leading-tight md:text-base">{release.title}</p>
      {artistName && (
        <p className="truncate text-sm text-white/55">
          {artistSlug ? (
            <Link href={`/radio/artista/${artistSlug}`} className="md:hover:text-white md:hover:underline">
              {artistName}
            </Link>
          ) : (
            artistName
          )}
        </p>
      )}
    </div>
  );
}

/* Playlist: portadas en mosaico (o estática si está en preparación) */
export function PlaylistCard({ playlist }: { playlist: RadioPlaylist }) {
  const ids = playlist.tracks.map((t) => t.id);
  const { active } = useQueueState(ids);
  const covers = [...new Set(playlist.tracks.map((t) => t.cover))].slice(0, 4);

  return (
    <div
      className={`relative flex snap-start items-center gap-4 overflow-hidden rounded-2xl border p-3 ${
        active ? "border-ds-red/60 bg-ds-red/10" : playlist.soon ? "border-dashed border-white/15" : "border-white/10 bg-white/[0.04]"
      }`}
    >
      <div className="relative shrink-0">
      <div className="relative grid aspect-square w-24 grid-cols-2 overflow-hidden rounded-xl bg-black md:w-28">
        {playlist.soon ? (
          <>
            <span aria-hidden className="radio-static absolute inset-0 opacity-40" />
            <span className="absolute inset-0 flex items-center justify-center text-white/60">
              <Lock size={22} />
            </span>
          </>
        ) : covers.length >= 4 ? (
          covers.map((c) => (
            <span key={c} className="relative">
              <Image src={c} alt="" fill sizes="56px" className="object-cover" />
            </span>
          ))
        ) : (
          covers[0] && <Image src={covers[0]} alt="" fill sizes="112px" className="object-cover" />
        )}
      </div>
      {/* el play va sobre el mosaico: el título tiene todo el ancho */}
      {!playlist.soon && (
        <span className="absolute -bottom-1 -right-1">
          <PlayButton ids={ids} size="sm" label={playlist.title} />
        </span>
      )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">{playlist.soon ? "En preparación" : `Playlist · ${playlist.tracks.length} temas`}</p>
        <p className="mt-1 font-display text-lg font-bold uppercase leading-tight">{playlist.title}</p>
        <p className="line-clamp-2 text-sm text-white/55">{playlist.subtitle}</p>
      </div>
    </div>
  );
}

/* Guardar la estación en los presets */
export function PresetButton({ slug, name }: { slug: string; name: string }) {
  const { presetNumber, togglePreset } = usePresets();
  const n = presetNumber(slug);
  return (
    <button
      onClick={() => togglePreset(slug)}
      aria-pressed={n > 0}
      aria-label={n ? `Quitar ${name} de tus presets` : `Guardar ${name} en tus presets`}
      className={`flex h-12 items-center gap-2 rounded-full border px-4 font-mono text-xs uppercase tracking-[0.15em] transition active:scale-95 ${
        n ? "border-ds-red bg-ds-red/15 text-white" : "border-white/25 text-white/85 md:hover:border-white/60"
      }`}
    >
      <RadioIcon size={16} className={n ? "text-ds-red" : ""} />
      {n ? `Preset P${n}` : "Guardar preset"}
    </button>
  );
}
