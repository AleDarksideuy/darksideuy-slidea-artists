"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";

import { PLAYLISTS } from "../data/home";
import { genreColor, latestReleases, matchesGenre, radioArtists, radioGenres, radioTracks } from "../data/radio";
import { ArtistCard, PlayButton, ReleaseCard, Shelf, TrackList } from "./ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE RADIO 2.0 — INICIO
   Saludo según la hora, accesos rápidos a los artistas, Darkside's
   Pick, artistas del programa, lanzamientos y géneros.
   ═══════════════════════════════════════════════════════════════ */

function greeting() {
  const h = new Date().getHours();
  return h < 6 ? "Buenas noches" : h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches";
}
const noop = () => () => {};

export default function RadioHome() {
  /* La hora es la de quien mira: en el servidor va un saludo neutro */
  const hello = useSyncExternalStore(noop, greeting, () => "Hola");
  const quick = radioArtists.slice(0, 8);
  const allIds = radioTracks.map((t) => t.id);

  return (
    <div className="relative">
      {/* Resplandor rojo arriba, como el color de portada en Spotify */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-ds-red/35 to-transparent" />

      <div className="relative px-4 pb-10 pt-6 md:px-8 md:pt-8">
        <h1 className="font-display text-2xl font-bold md:text-3xl">{hello}</h1>

        {/* Accesos rápidos */}
        <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {quick.map((a) => (
            <Link
              key={a.artist.slug}
              href={`/radio/artista/${a.artist.slug}`}
              className="group flex h-14 items-center gap-3 overflow-hidden rounded-md bg-white/[0.08] pr-2 transition hover:bg-white/[0.16] md:h-16"
            >
              <span className="relative h-full aspect-square shrink-0">
                <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-bold">{a.displayName}</span>
            </Link>
          ))}
        </div>

        {/* Darkside's Pick */}
        <section className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-ds-red/25 via-black/40 to-black/60">
          <div className="flex flex-col gap-5 p-5 md:flex-row md:items-end md:p-7">
            <div className="relative grid aspect-square w-36 shrink-0 grid-cols-2 overflow-hidden rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.6)] md:w-44">
              {radioTracks.slice(0, 4).map((t) => (
                <span key={t.id} className="relative">
                  <Image src={t.cover} alt="" fill sizes="88px" className="object-cover" />
                </span>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Playlist</p>
              <h2 className="mt-1 font-display text-4xl font-bold uppercase leading-none md:text-6xl">Darkside&apos;s Pick</h2>
              <p className="mt-3 text-sm text-white/60">
                Música de artistas emergentes seleccionada por Darkside · {radioTracks.length} temas
              </p>
            </div>
            <PlayButton ids={allIds} size="lg" label="Darkside's Pick" />
          </div>
          <div className="border-t border-white/10 p-2 md:p-4">
            <TrackList tracks={radioTracks} />
          </div>
        </section>

        <Shelf title="Artistas del programa" subtitle="Cada uno tiene su portal en Darkside Radio" href="/radio/biblioteca">
          {radioArtists.map((a) => (
            <ArtistCard key={a.artist.slug} item={a} />
          ))}
        </Shelf>

        <Shelf title="Últimos lanzamientos">
          {latestReleases.map((r) => (
            <ReleaseCard
              key={r.id}
              release={{ title: r.release, type: r.type, cover: r.image, year: r.year, spotify: r.spotify, youtube: r.youtube }}
              artistName={r.artist}
              artistSlug={r.artistSlug}
            />
          ))}
        </Shelf>

        {/* Géneros */}
        <section className="mt-10">
          <h2 className="mb-3 px-1 font-display text-xl font-bold md:text-2xl">Explorá por género</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {radioGenres.slice(0, 10).map((g) => {
              const count =
                radioArtists.filter((a) => matchesGenre(a.artist.category, g)).length +
                radioTracks.filter((t) => matchesGenre(t.genre, g)).length;
              return (
                <Link
                  key={g}
                  href={`/radio/buscar?genero=${encodeURIComponent(g)}`}
                  className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-lg p-3 transition hover:brightness-110"
                  style={{ background: `linear-gradient(135deg, ${genreColor(g)}, ${genreColor(g)}66)` }}
                >
                  <span className="font-display text-lg font-bold leading-tight">{g}</span>
                  <span className="text-xs text-white/80">{count} en Darkside</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Lo que viene: playlists curadas */}
        <section className="mt-10 rounded-2xl border border-dashed border-white/15 p-5 md:p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Próximamente</p>
          <h2 className="mt-1 font-display text-xl font-bold md:text-2xl">Playlists de Darkside</h2>
          <p className="mt-2 max-w-xl text-sm text-white/55">{PLAYLISTS.text}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {PLAYLISTS.items.map((p) => (
              <li key={p.name} className="rounded-full border border-white/10 px-4 py-2 text-sm">
                {p.name} <span className="text-white/40">· {p.subtitle}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
