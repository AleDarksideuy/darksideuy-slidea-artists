"use client";

import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, ChevronRight, Lock, Pause, Play, Plus } from "lucide-react";
import { FaSpotify, FaYoutube } from "react-icons/fa";

import type { Track } from "../data/discover";
import { artistSlugForTrack, radioTracks, statusLabel, type RadioArtist, type RadioPlaylist, type RadioRelease } from "../data/radio";
import { useCoverColor } from "../lib/color";
import { useLibrary } from "../lib/library";
import { useMusic } from "../music/MusicProvider";

/* ═══════════════════════════════════════════════════════════════
   PIEZAS DE DARKSIDE SHOWCASE
   Con la línea de las apps de música: carátulas grandes con el título
   debajo, artistas en círculo, listas de temas limpias y el rojo de
   Darkside como color de acento. Pensadas primero para celular
   (carriles que se deslizan con el dedo); en escritorio, grilla.
   ═══════════════════════════════════════════════════════════════ */

/* ── Movimiento ── */

/* Sección que entra suave al aparecer en pantalla */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.section
      className={className}
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.section>
  );
}

/* Variables de color para una portada: --c = "r, g, b" */
export function useCoverVars(src?: string) {
  const c = useCoverColor(src);
  return { "--c": c } as CSSProperties;
}

/* ── Títulos ── */

export function SectionTitle({ title, subtitle, href }: { title: string; subtitle?: string; href?: string }) {
  const content = (
    <>
      <span className="min-w-0">
        {subtitle && <span className="block text-xs font-medium uppercase tracking-wide text-white/50">{subtitle}</span>}
        <span className="block truncate font-display text-[1.375rem] font-bold leading-tight md:text-2xl">{title}</span>
      </span>
      {href && <ChevronRight size={22} className="shrink-0 text-white/50" />}
    </>
  );
  return href ? (
    <Link href={href} className="mb-3 flex items-end justify-between gap-3 md:hover:[&>span:first-child>span:last-child]:underline">
      {content}
    </Link>
  ) : (
    <div className="mb-3 flex items-end justify-between gap-3">{content}</div>
  );
}

/* Carril: en celular se desliza de costado, en escritorio es grilla */
const RAIL = {
  square: "auto-cols-[40%] sm:auto-cols-[28%] md:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]",
  circle: "auto-cols-[34%] sm:auto-cols-[24%] md:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))]",
  wide: "auto-cols-[86%] sm:auto-cols-[60%] md:grid-cols-2 lg:grid-cols-3",
};
export function Rail({ kind, children }: { kind: keyof typeof RAIL; children: ReactNode }) {
  return (
    <div
      className={`no-scrollbar -mx-4 grid snap-x snap-mandatory scroll-px-4 grid-flow-col gap-4 overflow-x-auto px-4 md:mx-0 md:snap-none md:grid-flow-row md:gap-5 md:overflow-visible md:px-0 ${RAIL[kind]}`}
    >
      {children}
    </div>
  );
}

/* ── Reproducción ── */

/* ¿Esta lista es la que está sonando? */
export function useQueueState(ids: string[]) {
  const { current, isPlaying, queueIds } = useMusic();
  /* Sin lista elegida suena la lista general (todos los temas) */
  const list = queueIds ?? radioTracks.map((t) => t.id);
  const active = !!current && list.length === ids.length && ids.every((id) => list.includes(id)) && ids.includes(current.id);
  return { active, playing: active && isPlaying };
}

/* Botón de play: reproduce una lista, o pausa si ya es la que suena */
export function PlayButton({
  ids,
  label,
  size = "md",
  variant = "red",
  text,
}: {
  ids: string[];
  label: string;
  size?: "sm" | "md" | "lg";
  variant?: "red" | "white";
  text?: string;
}) {
  const { playQueue, toggle } = useMusic();
  const { active, playing } = useQueueState(ids);
  if (!ids.length) return null;
  const dims = size === "lg" ? "h-14 min-w-14" : size === "sm" ? "h-9 min-w-9" : "h-12 min-w-12";
  const icon = size === "lg" ? 24 : size === "sm" ? 15 : 20;
  const color = variant === "white" ? "bg-white text-black" : "bg-ds-red text-white";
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
      className={`${dims} ${color} relative z-10 flex shrink-0 items-center justify-center gap-2 rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.4)] transition active:scale-95 md:hover:scale-105 ${text ? "px-6" : ""}`}
    >
      {playing ? <Pause size={icon} fill="currentColor" /> : <Play size={icon} fill="currentColor" className={text ? "" : "ml-0.5"} />}
      {text && <span className="text-[15px] font-semibold">{playing ? "Pausa" : text}</span>}
    </button>
  );
}

/* Ecualizador del tema que suena */
export function Bars({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden className={`flex h-3.5 items-end gap-[2px] ${className}`}>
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

/* Un tema en una fila: carátula, título, artista */
function TrackRow({ track, index, onPlay, showArtist = true, numbered = false }: { track: Track; index: number; onPlay: () => void; showArtist?: boolean; numbered?: boolean }) {
  const { current, isPlaying } = useMusic();
  const isCurrent = current?.id === track.id;
  const slug = artistSlugForTrack(track.id);
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onPlay}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPlay();
        }
      }}
      aria-label={`${isCurrent && isPlaying ? "Pausar" : "Reproducir"} ${track.title} de ${track.artist}`}
      className={`group relative flex min-h-[60px] cursor-pointer items-center gap-3 rounded-xl py-1.5 outline-none transition active:scale-[0.99] focus-visible:bg-white/[0.08] md:px-2 md:hover:bg-white/[0.06] ${
        isCurrent ? "bg-gradient-to-r from-ds-red/[0.14] to-transparent md:px-2" : ""
      } ${isCurrent ? "-mx-2 px-2" : ""}`}
    >
      {numbered && <span className="w-5 shrink-0 text-center text-sm tabular-nums text-white/45">{index + 1}</span>}
      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-white/5 shadow-[0_4px_14px_rgba(0,0,0,0.4)]">
        <Image src={track.cover} alt="" fill sizes="48px" className="object-cover transition duration-300 md:group-hover:scale-110" />
        {isCurrent && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55">
            {isPlaying ? <Bars /> : <Play size={16} fill="currentColor" />}
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] font-medium ${isCurrent ? "text-ds-red-soft" : ""}`}>{track.title}</span>
        <span className="block truncate text-[13px] text-white/55">
          {showArtist ? (
            <>
              {slug ? (
                <Link href={`/showcase/artista/${slug}`} onClick={(e) => e.stopPropagation()} className="md:hover:text-white md:hover:underline">
                  {track.artist}
                </Link>
              ) : (
                track.artist
              )}
              {" · "}
            </>
          ) : null}
          {track.genre}
        </span>
      </span>
      {track.spotify && (
        <a
          href={track.spotify}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          aria-label={`${track.title} en Spotify`}
          className="hidden text-white/40 md:block md:hover:text-[#1DB954]"
        >
          <FaSpotify size={16} />
        </a>
      )}
      <span className="shrink-0 text-xs tabular-nums text-white/45">{track.duration}</span>
    </div>
  );
}

/* Lista de temas. Tocar uno reproduce la lista desde ahí. */
export function TrackList({ tracks, showArtist = true, numbered = false }: { tracks: Track[]; showArtist?: boolean; numbered?: boolean }) {
  const { current, playQueue, toggle } = useMusic();
  const ids = tracks.map((t) => t.id);
  return (
    <ol>
      {tracks.map((t, i) => (
        <li key={t.id}>
          <TrackRow track={t} index={i} numbered={numbered} showArtist={showArtist} onPlay={() => (current?.id === t.id ? toggle() : playQueue(ids, t.id))} />
        </li>
      ))}
    </ol>
  );
}

/* Selección rápida (como en YouTube Music): columnas de 4 temas que se
   deslizan de costado en celular */
export function QuickPicks({ tracks }: { tracks: Track[] }) {
  const { current, playQueue, toggle } = useMusic();
  const ids = tracks.map((t) => t.id);
  const columns: Track[][] = [];
  for (let i = 0; i < tracks.length; i += 4) columns.push(tracks.slice(i, i + 4));
  return (
    <div className="no-scrollbar -mx-4 grid snap-x snap-mandatory scroll-px-4 auto-cols-[88%] grid-flow-col gap-4 overflow-x-auto px-4 sm:auto-cols-[60%] md:mx-0 md:auto-cols-fr md:grid-cols-2 md:grid-flow-row md:gap-x-8 md:px-0">
      {columns.map((col, c) => (
        <ol key={c} className="snap-start">
          {col.map((t, i) => (
            <li key={t.id}>
              <TrackRow track={t} index={c * 4 + i} onPlay={() => (current?.id === t.id ? toggle() : playQueue(ids, t.id))} />
            </li>
          ))}
        </ol>
      ))}
    </div>
  );
}

/* ── Tarjetas ── */

/* Artista en círculo */
export function ArtistCircle({ item }: { item: RadioArtist }) {
  const { artist, displayName, tracks } = item;
  const { current, isPlaying } = useMusic();
  const live = isPlaying && !!current && tracks.some((t) => t.id === current.id);
  const vars = useCoverVars(artist.image);
  return (
    <Link href={`/showcase/artista/${artist.slug}`} style={vars} className="group block snap-start text-center transition active:scale-[0.97]">
      <span
        className={`relative block aspect-square rounded-full p-[3px] transition duration-300 md:group-hover:-translate-y-1 ${
          live ? "bg-gradient-to-tr from-ds-red via-[#ff5b63] to-[rgb(var(--c))]" : "bg-transparent md:group-hover:bg-[rgba(var(--c),0.6)]"
        }`}
      >
        <span className="relative block h-full w-full overflow-hidden rounded-full bg-white/5 shadow-[0_10px_30px_rgba(var(--c),0.35)]">
          {/* la foto principal (en alta) y no el avatar de 150 px, que se veía borroso */}
          <Image src={artist.image} alt="" fill sizes="(max-width: 768px) 55vw, 340px" quality={90} style={artist.focus ? { objectPosition: artist.focus } : undefined} className="object-cover object-[center_25%] transition duration-500 md:group-hover:scale-110" />
        </span>
        {live && (
          <span className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0b0b0c] bg-ds-red">
            <Bars className="h-3 [&>span]:bg-white" />
          </span>
        )}
      </span>
      <span className="mt-2 block truncate text-sm font-semibold">{displayName}</span>
      <span className={`block truncate text-xs ${item.current && !live ? "font-medium text-ds-red-soft" : "text-white/50"}`}>
        {/* la marca roja solo para quien colabora hoy con Darkside; el resto, su ciudad */}
        {live ? "Sonando ahora" : item.current ? statusLabel("current") : titleCaseCity(artist.city)}
      </span>
    </Link>
  );
}

/* Carátula cuadrada con título debajo (lanzamientos y discografía) */
export function ReleaseCard({ release, artistName, artistSlug }: { release: RadioRelease; artistName?: string; artistSlug?: string }) {
  const href = release.spotify || release.youtube;
  const sub = [release.type, release.year].filter(Boolean).join(" · ");
  const vars = useCoverVars(release.cover);
  const cover = (
    <span
      style={vars}
      className="relative block aspect-square overflow-hidden rounded-xl bg-white/5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition duration-300 md:group-hover:-translate-y-1 md:group-hover:shadow-[0_18px_40px_rgba(var(--c),0.45)]"
    >
      {release.cover && <Image src={release.cover} alt={`Portada de ${release.title}`} fill sizes="(max-width: 768px) 40vw, 180px" className="object-cover transition duration-300 md:group-hover:scale-105" />}
      {release.status && release.status !== "Lanzado" && (
        <span className="absolute left-2 top-2 rounded bg-ds-red px-1.5 py-0.5 text-[10px] font-bold uppercase">{release.status}</span>
      )}
      {release.youtube && !release.spotify && (
        <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white">
          <FaYoutube size={14} />
        </span>
      )}
      {release.spotify && (
        <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-[#1DB954]">
          <FaSpotify size={15} />
        </span>
      )}
    </span>
  );
  return (
    <div className="group snap-start transition active:scale-[0.97]">
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Escuchar ${release.title}`}>
          {cover}
        </a>
      ) : (
        cover
      )}
      <p className="mt-2 truncate text-sm font-semibold">{release.title}</p>
      <p className="truncate text-xs text-white/50">
        {artistName ? (
          artistSlug ? (
            <Link href={`/showcase/artista/${artistSlug}`} className="md:hover:text-white md:hover:underline">
              {artistName}
            </Link>
          ) : (
            artistName
          )
        ) : (
          sub
        )}
        {artistName && sub ? ` · ${sub}` : ""}
      </p>
    </div>
  );
}

/* Playlist: carátula cuadrada (mosaico de portadas) con play encima */
export function PlaylistCard({ playlist }: { playlist: RadioPlaylist }) {
  const ids = playlist.tracks.map((t) => t.id);
  const covers = [...new Set(playlist.tracks.map((t) => t.cover))];
  const { playing } = useQueueState(ids);
  const vars = useCoverVars(covers[0]);
  return (
    <div style={vars} className="group relative snap-start transition active:scale-[0.97]">
      <span
        className={`relative grid aspect-square grid-cols-2 overflow-hidden rounded-xl bg-[#1c1c1f] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition duration-300 md:group-hover:-translate-y-1 md:group-hover:shadow-[0_18px_40px_rgba(var(--c),0.45)] ${
          playing ? "ring-2 ring-ds-red ring-offset-2 ring-offset-[#0b0b0c]" : ""
        }`}
      >
        {playlist.soon ? (
          <span className="col-span-2 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-white/[0.08] to-transparent text-white/50">
            <Lock size={24} />
            <span className="text-xs font-medium">Próximamente</span>
          </span>
        ) : covers.length >= 4 ? (
          covers.slice(0, 4).map((c) => (
            <span key={c} className="relative">
              <Image src={c} alt="" fill sizes="90px" className="object-cover" />
            </span>
          ))
        ) : (
          <span className="relative col-span-2">
            <Image src={covers[0]} alt="" fill sizes="180px" className="object-cover" />
          </span>
        )}
        {playing && (
          <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-black/70 px-2 py-1 text-[10px] font-semibold backdrop-blur">
            <Bars className="h-2.5" /> Sonando
          </span>
        )}
        {!playlist.soon && (
          <span className={`absolute bottom-2 right-2 transition md:translate-y-1 md:group-hover:translate-y-0 md:group-hover:opacity-100 ${playing ? "md:translate-y-0 md:opacity-100" : "md:opacity-0"}`}>
            <PlayButton ids={ids} size="md" label={playlist.title} />
          </span>
        )}
      </span>
      <p className="mt-2 truncate text-sm font-semibold">{playlist.title}</p>
      <p className="truncate text-xs text-white/50">{playlist.soon ? playlist.subtitle : `Playlist · ${playlist.tracks.length} temas`}</p>
    </div>
  );
}

/* Seguir a un artista (queda en Tu biblioteca) */
export function FollowButton({ slug, name }: { slug: string; name: string }) {
  const { isFollowing, toggleFollow } = useLibrary();
  const on = isFollowing(slug);
  return (
    <button
      onClick={() => toggleFollow(slug)}
      aria-pressed={on}
      aria-label={on ? `Dejar de seguir a ${name}` : `Seguir a ${name}`}
      className={`flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition active:scale-95 ${
        on ? "border-white/25 bg-white/10" : "border-white/40 md:hover:border-white"
      }`}
    >
      {on ? <Check size={16} /> : <Plus size={16} />}
      {on ? "Siguiendo" : "Seguir"}
    </button>
  );
}

/* "PAYSANDÚ" → "Paysandú"; deja como está lo que ya trae minúsculas */
function titleCaseCity(s: string) {
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}
