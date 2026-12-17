"use client";

import Image from "next/image";
import Link from "next/link";

import { latestReleases, radioArtists, radioGenres, radioPlaylists, radioTracks } from "../data/radio";
import { useMusic } from "../music/MusicProvider";
import { DialTicks, Kicker, Led, OnAir, PlaylistCard, PlayButton, Rail, ReleaseCard, SectionHead, StationCard, TrackList } from "./ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE RADIO 2.0 — INICIO
   Arriba, la consola: lo que está al aire (o Darkside's Pick listo
   para sintonizar). Después las estaciones (artistas), playlists,
   la rotación completa, lanzamientos y géneros.
   ═══════════════════════════════════════════════════════════════ */

export default function RadioHome() {
  const pick = radioPlaylists[0];

  return (
    <div className="pt-6 md:pt-10">
      <Console />

      <section className="mt-12">
        <SectionHead kicker={`${radioArtists.length} estaciones`} title="Estaciones del programa" href="/radio/presets" hrefLabel="Presets" />
        <Rail kind="station">
          {radioArtists.map((a) => (
            <StationCard key={a.artist.slug} item={a} />
          ))}
        </Rail>
      </section>

      <section className="mt-12">
        <SectionHead kicker="Para cada momento" title="Playlists" />
        <Rail kind="playlist">
          {radioPlaylists.map((p) => (
            <PlaylistCard key={p.id} playlist={p} />
          ))}
        </Rail>
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <SectionHead kicker="Darkside's Pick" title="En rotación" />
          <div className="mb-4">
            <PlayButton ids={pick.tracks.map((t) => t.id)} size="sm" label="la rotación" />
          </div>
        </div>
        <TrackList tracks={radioTracks} />
      </section>

      <section className="mt-12">
        <SectionHead kicker="Spotlight" title="Últimos lanzamientos" />
        <Rail kind="release">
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

      <section className="mt-12">
        <SectionHead kicker="Explorar" title="Por género" />
        <div className="flex flex-wrap gap-2">
          {radioGenres.map((g) => (
            <Link
              key={g}
              href={`/radio/buscar?genero=${encodeURIComponent(g)}`}
              className="rounded-full border border-white/15 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-white/75 transition active:bg-ds-red/20 md:hover:border-ds-red md:hover:text-white"
            >
              {g}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ── La consola: pantalla LED con lo que suena ── */
function Console() {
  const { current, isPlaying } = useMusic();
  const pick = radioPlaylists[0];
  const ids = pick.tracks.map((t) => t.id);
  const track = current ?? pick.tracks[0];
  const owner = radioArtists.find((a) => a.tracks.some((t) => t.id === track.id));
  /* Temas sin estación propia: su número en Darkside's Pick */
  const pickNumber = String(pick.tracks.findIndex((t) => t.id === track.id) + 1).padStart(2, "0");

  return (
    <section className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-gradient-to-b from-[#16161a] to-ds-ink shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
      {/* la portada difuminada de fondo */}
      <div aria-hidden className="absolute inset-0">
        <Image key={track.id} src={track.cover} alt="" fill sizes="100vw" className="scale-125 object-cover opacity-30 blur-2xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/80" />
      </div>

      <div className="relative grid gap-5 p-5 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-8 md:p-8">
        <div className="relative mx-auto aspect-square w-[min(62vw,15rem)] md:w-56">
          <div className="absolute inset-0 overflow-hidden rounded-full border border-white/10 bg-black shadow-[0_20px_60px_rgba(0,0,0,0.7)]">
            <Image
              src={track.cover}
              alt=""
              fill
              sizes="240px"
              className={`object-cover motion-safe:animate-[spin_18s_linear_infinite] ${isPlaying ? "" : "[animation-play-state:paused]"}`}
            />
          </div>
          <span aria-hidden className="absolute left-1/2 top-1/2 h-[14%] w-[14%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black" />
        </div>

        <div className="min-w-0">
          <div className="rounded-2xl border border-ds-red/25 bg-black/70 p-4 shadow-[inset_0_0_30px_rgba(229,9,20,0.12)]">
            <div className="flex items-start justify-between gap-3">
              {owner ? (
                <Led freq={owner.freq} className="text-[clamp(2.2rem,11vw,3.4rem)] leading-none" />
              ) : (
                <span className="font-mono text-[clamp(2.2rem,11vw,3.4rem)] font-bold leading-none tabular-nums text-ds-red-soft [text-shadow:0_0_12px_rgba(229,9,20,0.75)]">
                  {pickNumber}
                  <span className="ml-1 text-[0.4em] font-normal">/{String(pick.tracks.length).padStart(2, "0")} PICK</span>
                </span>
              )}
              {isPlaying && current ? <OnAir /> : <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">{current ? "En pausa" : "Lista"}</span>}
            </div>
            <p className="mt-3 truncate font-display text-xl font-bold uppercase leading-tight md:text-2xl">{track.title}</p>
            <p className="truncate text-sm text-white/60">
              {owner ? (
                <Link href={`/radio/artista/${owner.artist.slug}`} className="md:hover:text-white md:hover:underline">
                  {track.artist}
                </Link>
              ) : (
                track.artist
              )}{" "}
              · {track.genre}
            </p>
          </div>
          <DialTicks className="mt-3 opacity-60" />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <PlayButton ids={ids} size="lg" label="Darkside's Pick" text="Sintonizar" />
            <div className="min-w-0">
              <Kicker>Darkside&apos;s Pick</Kicker>
              <p className="text-sm text-white/55">{pick.tracks.length} temas de artistas emergentes elegidos por Darkside</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
