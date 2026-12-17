"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BadgeCheck, Pause, Play } from "lucide-react";
import { FaSpotify, FaYoutube } from "react-icons/fa";

import type { Track } from "../data/discover";
import { artistSlugForTrack, type RadioArtist, type RadioRelease } from "../data/radio";
import { useMusic } from "../music/MusicProvider";

/* ═══════════════════════════════════════════════════════════════
   PIEZAS DE DARKSIDE RADIO 2.0
   Botón de play, lista de temas, tarjetas de artista y lanzamiento,
   y la fila horizontal ("estante") de la portada.
   ═══════════════════════════════════════════════════════════════ */

/* ¿Esta lista es la que está sonando? */
export function useQueueState(ids: string[]) {
  const { tracks, current, isPlaying, queueIds } = useMusic();
  /* Sin lista elegida suena la lista general (todos los temas) */
  const list = queueIds ?? tracks.map((t) => t.id);
  const active = !!current && list.length === ids.length && ids.every((id) => list.includes(id)) && ids.includes(current.id);
  return { active, playing: active && isPlaying };
}

/* Botón rojo redondo: reproduce una lista, o pausa si ya es la que suena */
export function PlayButton({ ids, size = "md", label }: { ids: string[]; size?: "sm" | "md" | "lg"; label: string }) {
  const { playQueue, toggle } = useMusic();
  const { active, playing } = useQueueState(ids);
  if (!ids.length) return null;
  const dims = size === "lg" ? "h-14 w-14" : size === "sm" ? "h-10 w-10" : "h-12 w-12";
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
      className={`${dims} flex shrink-0 items-center justify-center rounded-full bg-ds-red text-white shadow-[0_8px_24px_rgba(229,9,20,0.45)] transition hover:scale-105 hover:brightness-110 active:scale-95`}
    >
      {playing ? <Pause size={icon} fill="currentColor" /> : <Play size={icon} fill="currentColor" className="ml-0.5" />}
    </button>
  );
}

/* Ecualizador animado para el tema que suena */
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

/* Lista de temas, numerada, como en Spotify. Tocar un tema reproduce
   la lista desde ahí. */
export function TrackList({ tracks, showArtist = true, showCover = true }: { tracks: Track[]; showArtist?: boolean; showCover?: boolean }) {
  const { current, isPlaying, playQueue, toggle } = useMusic();
  const ids = tracks.map((t) => t.id);
  return (
    <ol className="flex flex-col">
      {tracks.map((t, i) => {
        const isCurrent = current?.id === t.id;
        const slug = artistSlugForTrack(t.id);
        return (
          <li key={t.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => (isCurrent ? toggle() : playQueue(ids, t.id))}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  if (isCurrent) toggle();
                  else playQueue(ids, t.id);
                }
              }}
              aria-label={`${isCurrent && isPlaying ? "Pausar" : "Reproducir"} ${t.title} de ${t.artist}`}
              className="group grid cursor-pointer grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 py-2 outline-none transition hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-ds-red/60 md:grid-cols-[2rem_minmax(0,1fr)_minmax(0,0.6fr)_auto] md:px-3"
            >
              <span className="flex justify-center font-mono text-sm tabular-nums text-white/45">
                {isCurrent && isPlaying ? (
                  <Bars />
                ) : (
                  <>
                    <span className="group-hover:hidden">{i + 1}</span>
                    <Play size={14} fill="currentColor" className="hidden text-white group-hover:block" />
                  </>
                )}
              </span>
              <span className="flex min-w-0 items-center gap-3">
                {showCover && (
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded">
                    <Image src={t.cover} alt="" fill sizes="40px" className="object-cover" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className={`block truncate text-[15px] font-medium ${isCurrent ? "text-ds-red-soft" : ""}`}>{t.title}</span>
                  {showArtist && (
                    <span className="block truncate text-sm text-white/55">
                      {slug ? (
                        <Link href={`/radio/artista/${slug}`} onClick={(e) => e.stopPropagation()} className="hover:text-white hover:underline">
                          {t.artist}
                        </Link>
                      ) : (
                        t.artist
                      )}
                    </span>
                  )}
                </span>
              </span>
              <span className="hidden truncate text-sm text-white/45 md:block">{t.genre}</span>
              <span className="flex items-center gap-3">
                {t.spotify && (
                  <a
                    href={t.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`${t.title} en Spotify`}
                    className="text-white/40 hover:text-[#1DB954]"
                  >
                    <FaSpotify size={15} />
                  </a>
                )}
                <span className="font-mono text-xs tabular-nums text-white/45">{t.duration}</span>
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* Tarjeta de artista (foto redonda) */
export function ArtistCard({ item }: { item: RadioArtist }) {
  const { artist, displayName, tracks } = item;
  /* Toda la tarjeta lleva al portal (link estirado); el play va encima */
  return (
    <div className="group relative flex w-full flex-col rounded-xl p-3 transition hover:bg-white/[0.07]">
      <span className="relative block">
        <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <Image src={artist.avatar || artist.image} alt="" fill sizes="(max-width: 768px) 40vw, 180px" className="object-cover" />
        </span>
        {tracks.length > 0 && (
          <span className="absolute bottom-1 right-1 z-10 hidden translate-y-2 opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100 md:block">
            <PlayButton ids={tracks.map((t) => t.id)} label={displayName} />
          </span>
        )}
      </span>
      <Link href={`/radio/artista/${artist.slug}`} className="mt-3 truncate font-semibold after:absolute after:inset-0 after:content-['']">
        {displayName}
      </Link>
      <span className="truncate text-sm text-white/50">Artista · {artist.city}</span>
    </div>
  );
}

/* Tarjeta de lanzamiento (portada cuadrada) */
export function ReleaseCard({
  release,
  artistName,
  artistSlug,
}: {
  release: RadioRelease;
  artistName?: string;
  artistSlug?: string;
}) {
  const href = release.spotify || release.youtube;
  const sub = [release.year, release.type].filter(Boolean).join(" · ");
  return (
    <div className="group flex w-full flex-col rounded-xl p-3 transition hover:bg-white/[0.07]">
      <span className="relative block aspect-square w-full overflow-hidden rounded-md bg-white/5 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
        {release.cover && <Image src={release.cover} alt={`Portada de ${release.title}`} fill sizes="(max-width: 768px) 40vw, 180px" className="object-cover" />}
        {release.status && release.status !== "Lanzado" && (
          <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ds-red-soft">
            {release.status}
          </span>
        )}
      </span>
      <span className="mt-3 truncate font-semibold">{release.title}</span>
      <span className="truncate text-sm text-white/50">
        {sub}
        {artistName && (
          <>
            {" · "}
            {artistSlug ? (
              <Link href={`/radio/artista/${artistSlug}`} className="hover:text-white hover:underline">
                {artistName}
              </Link>
            ) : (
              artistName
            )}
          </>
        )}
      </span>
      {href && (
        <span className="mt-2 flex gap-2">
          {release.spotify && (
            <a href={release.spotify} target="_blank" rel="noopener noreferrer" aria-label={`${release.title} en Spotify`} className="text-white/45 hover:text-[#1DB954]">
              <FaSpotify size={16} />
            </a>
          )}
          {release.youtube && (
            <a href={release.youtube} target="_blank" rel="noopener noreferrer" aria-label={`${release.title} en YouTube`} className="text-white/45 hover:text-ds-red">
              <FaYoutube size={16} />
            </a>
          )}
        </span>
      )}
    </div>
  );
}

/* Fila con título; en celular se desliza de costado, en escritorio es grilla */
export function Shelf({ title, subtitle, href, children }: { title: string; subtitle?: string; href?: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <div className="mb-2 flex items-end justify-between gap-4 px-1">
        <div>
          <h2 className="font-display text-xl font-bold md:text-2xl">{title}</h2>
          {subtitle && <p className="text-sm text-white/50">{subtitle}</p>}
        </div>
        {href && (
          <Link href={href} className="shrink-0 text-xs font-bold uppercase tracking-wider text-white/50 hover:text-white">
            Mostrar todo
          </Link>
        )}
      </div>
      <div className="no-scrollbar -mx-1 grid auto-cols-[42%] grid-flow-col gap-1 overflow-x-auto sm:auto-cols-[30%] md:grid-flow-row md:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] md:overflow-visible">
        {children}
      </div>
    </section>
  );
}

/* Sello de "artista del programa" */
export function ProgramBadge() {
  return (
    <span className="flex items-center gap-1.5 text-sm font-medium text-white/85">
      <BadgeCheck size={18} className="text-ds-red" fill="#ffffff22" />
      Artista Darkside
    </span>
  );
}
