"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";

import { latestReleases, radioArtists, radioGenres, radioPlaylists, radioTracks } from "../data/radio";
import { ArtistCircle, PlaylistCard, PlayButton, QuickPicks, Rail, ReleaseCard, SectionTitle } from "./ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE RADIO 2.0 — INICIO
   Saludo, géneros, destacados, selección rápida, artistas,
   playlists y nuevos lanzamientos.
   ═══════════════════════════════════════════════════════════════ */

function greeting() {
  const h = new Date().getHours();
  return h < 6 ? "Buenas noches" : h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches";
}
const noop = () => () => {};

export default function RadioHome() {
  /* La hora es la de quien mira: en el servidor va un saludo neutro */
  const hello = useSyncExternalStore(noop, greeting, () => "Hola");

  return (
    <div className="pt-3 md:pt-2">
      <h1 className="font-display text-[1.75rem] font-bold leading-tight md:text-4xl">{hello}</h1>

      {/* Géneros (chips) */}
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        <span className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">Todo</span>
        {radioGenres.map((g) => (
          <Link
            key={g}
            href={`/radio/buscar?genero=${encodeURIComponent(g)}`}
            className="shrink-0 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/90 transition active:bg-white/20 md:hover:bg-white/20"
          >
            {g}
          </Link>
        ))}
      </div>

      <section className="mt-7">
        <Rail kind="wide">
          <Featured />
        </Rail>
      </section>

      <section className="mt-10">
        <SectionTitle subtitle="Empezá por acá" title="Selección rápida" />
        <QuickPicks tracks={radioTracks} />
      </section>

      <section className="mt-10">
        <SectionTitle title="Artistas de Darkside" href="/radio/biblioteca" />
        <Rail kind="circle">
          {radioArtists.map((a) => (
            <ArtistCircle key={a.artist.slug} item={a} />
          ))}
        </Rail>
      </section>

      <section className="mt-10">
        <SectionTitle title="Playlists" />
        <Rail kind="square">
          {radioPlaylists.map((p) => (
            <PlaylistCard key={p.id} playlist={p} />
          ))}
        </Rail>
      </section>

      <section className="mt-10">
        <SectionTitle title="Nuevos lanzamientos" />
        <Rail kind="square">
          {latestReleases.map((r) => (
            <ReleaseCard
              key={r.id}
              release={{ title: r.release, type: r.type, cover: r.image, year: r.year, spotify: r.spotify, youtube: r.youtube }}
              artistName={r.artist}
              artistSlug={r.artistSlug}
            />
          ))}
        </Rail>
      </section>
    </div>
  );
}

/* Destacados: Darkside's Pick y los artistas con lanzamiento reciente */
function Featured() {
  const pick = radioPlaylists[0];
  const withNews = radioArtists.filter((a) => a.releases.length > 0).slice(0, 2);
  return (
    <>
      <FeaturedCard
        image={pick.tracks[0]?.cover}
        label="Playlist destacada"
        title="Darkside's Pick"
        subtitle={`${pick.tracks.length} temas de artistas emergentes elegidos por Darkside`}
        ids={pick.tracks.map((t) => t.id)}
      />
      {withNews.map((a) => (
        <FeaturedCard
          key={a.artist.slug}
          href={`/radio/artista/${a.artist.slug}`}
          image={a.artist.image}
          label={`Nuevo ${a.releases[0].type === "Album" ? "álbum" : a.releases[0].type}`}
          title={a.releases[0].title}
          subtitle={a.displayName}
          ids={a.tracks.map((t) => t.id)}
        />
      ))}
    </>
  );
}

function FeaturedCard({ href, image, label, title, subtitle, ids }: { href?: string; image?: string; label: string; title: string; subtitle: string; ids: string[] }) {
  return (
    <div className="group relative snap-start overflow-hidden rounded-2xl bg-white/5">
      <div className="relative aspect-[16/11]">
        {image && <Image src={image} alt="" fill sizes="(max-width: 768px) 86vw, 33vw" className="object-cover transition duration-500 md:group-hover:scale-105" />}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ds-red-soft">{label}</p>
          {href ? (
            <Link href={href} className="mt-0.5 block truncate font-display text-xl font-bold after:absolute after:inset-0">
              {title}
            </Link>
          ) : (
            <p className="mt-0.5 truncate font-display text-xl font-bold">{title}</p>
          )}
          <p className="line-clamp-1 text-sm text-white/70">{subtitle}</p>
        </div>
        {ids.length > 0 && <PlayButton ids={ids} label={title} />}
      </div>
    </div>
  );
}
