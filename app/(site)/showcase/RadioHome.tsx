"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { currentArtists, inShowcase, latestReleases, pastArtists, radioArtists, radioGenres, radioPlaylists, radioTracks, type RadioArtist } from "../data/radio";
import { motion } from "framer-motion";

import MonthlyPicks from "./MonthlyPicks";
import { ArtistInvite } from "./RadioShell";
import { ArtistCircle, PlaylistCard, PlayButton, QuickPicks, Rail, ReleaseCard, Reveal, SectionTitle, useCoverVars, useQueueState } from "./ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE SHOWCASE — INICIO
   Saludo, géneros, destacados, selección rápida, artistas,
   playlists y nuevos lanzamientos.
   ═══════════════════════════════════════════════════════════════ */

/* Artista que colabora hoy con Darkside: tarjeta grande con su foto,
   lo último que sacó y play */
function NowInDarkside({ item }: { item: RadioArtist }) {
  const { artist, displayName, tracks, releases, genres } = item;
  const vars = useCoverVars(artist.image);
  const latest = releases[0];
  return (
    <div style={vars} className="group relative isolate overflow-hidden rounded-3xl bg-[rgba(var(--c),0.25)]">
      <Link href={`/showcase/artista/${artist.slug}`} aria-label={`Ver a ${displayName}`} className="absolute inset-0 z-10" />
      <div className="relative aspect-[16/10] w-full sm:aspect-[16/9]">
        <Image
          src={artist.image}
          alt=""
          fill
          sizes="(max-width: 768px) 130vw, 40rem"
          quality={90}
          className="radio-kenburns object-cover object-[center_30%] transition duration-700 md:group-hover:scale-105"
        />
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[rgba(11,11,12,0.95)] via-[rgba(11,11,12,0.35)] to-transparent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 md:p-6">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ds-red px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Colabora hoy
          </span>
          <p className="mt-2 truncate font-display text-[clamp(1.9rem,8vw,3rem)] font-bold leading-none">{displayName}</p>
          <p className="mt-1.5 truncate text-sm text-white/70">{genres.join(" · ")}</p>
          {latest && (
            <p className="mt-0.5 truncate text-sm font-semibold text-white">Nuevo: {latest.title}</p>
          )}
        </div>
        {tracks.length > 0 && (
          <div className="relative z-20 shrink-0">
            <PlayButton ids={tracks.map((t) => t.id)} size="lg" label={displayName} />
          </div>
        )}
      </div>
    </div>
  );
}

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
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="font-display text-[2rem] font-bold leading-tight tracking-tight md:text-5xl"
      >
        {hello}
      </motion.h1>
      <p className="mt-1 text-sm text-white/55 md:text-base">Artistas que tenés que escuchar, elegidos por Darkside.</p>

      <MonthlyPicks />

      {/* Géneros (chips) */}
      <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        <span className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black">Todo</span>
        {radioGenres.map((g) => (
          <Link
            key={g}
            href={`/showcase/buscar?genero=${encodeURIComponent(g)}`}
            className="shrink-0 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white/90 transition active:bg-white/20 md:hover:bg-white/20"
          >
            {g}
          </Link>
        ))}
      </div>

      <Reveal className="mt-7">
        <Rail kind="wide">
          <Featured />
        </Rail>
      </Reveal>

      <Reveal className="mt-10">
        <SectionTitle subtitle="Empezá por acá" title="Selección rápida" />
        <QuickPicks tracks={radioTracks} />
      </Reveal>

      {currentArtists.length > 0 && (
        <Reveal className="mt-10">
          <SectionTitle subtitle="Artistas que colaboran hoy con nosotros" title="Colaborando con Darkside" />
          <div className="grid gap-4 md:grid-cols-2">
            {currentArtists.map((a) => (
              <NowInDarkside key={a.artist.slug} item={a} />
            ))}
          </div>
        </Reveal>
      )}

      {inShowcase.length > 0 && (
        <Reveal className="mt-10">
          <SectionTitle subtitle="Artistas que promocionan su música acá" title="En Showcase" />
          <Rail kind="circle">
            {inShowcase.map((a) => (
              <ArtistCircle key={a.artist.slug} item={a} />
            ))}
          </Rail>
        </Reveal>
      )}

      <Reveal className="mt-10">
        <SectionTitle subtitle="Artistas que colaboraron con nosotros" title="Pasaron por Darkside" href="/showcase/biblioteca" />
        <Rail kind="circle">
          {pastArtists.map((a) => (
            <ArtistCircle key={a.artist.slug} item={a} />
          ))}
        </Rail>
      </Reveal>

      <Reveal className="mt-10">
        <SectionTitle title="Playlists" />
        <Rail kind="square">
          {radioPlaylists.map((p) => (
            <PlaylistCard key={p.id} playlist={p} />
          ))}
        </Rail>
      </Reveal>

      <Reveal className="mt-10">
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
      </Reveal>

      <Reveal className="mt-12">
        <ArtistInvite />
      </Reveal>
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
          href={`/showcase/artista/${a.artist.slug}`}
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
  const vars = useCoverVars(image);
  const { playing } = useQueueState(ids);
  return (
    <div
      style={vars}
      className={`group relative snap-start overflow-hidden rounded-3xl bg-white/5 shadow-[0_20px_50px_rgba(var(--c),0.25)] transition duration-300 active:scale-[0.98] md:hover:-translate-y-1 md:hover:shadow-[0_26px_60px_rgba(var(--c),0.4)] ${
        playing ? "ring-2 ring-ds-red" : ""
      }`}
    >
      <div className="relative aspect-[16/11] overflow-hidden">
        {image && <Image src={image} alt="" fill sizes="(max-width: 768px) 110vw, 40vw" quality={90} className="radio-kenburns object-cover" />}
        {/* degradé con el color de la portada, como en Apple Music */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[rgba(var(--c),0.95)] via-[rgba(var(--c),0.25)] to-transparent" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">{label}</p>
          {href ? (
            <Link href={href} className="mt-0.5 block truncate font-display text-2xl font-bold tracking-tight after:absolute after:inset-0">
              {title}
            </Link>
          ) : (
            <p className="mt-0.5 truncate font-display text-2xl font-bold tracking-tight">{title}</p>
          )}
          <p className="line-clamp-1 text-sm text-white/70">{subtitle}</p>
        </div>
        {ids.length > 0 && <PlayButton ids={ids} label={title} variant="white" />}
      </div>
    </div>
  );
}
