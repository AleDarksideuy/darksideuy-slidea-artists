"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { latestReleases, radioArtists, radioPlaylists } from "../data/radio";
import Radio from "../music/Radio";
import { DialTicks, PlaylistCard, Rail, ReleaseCard, SectionHead, StationCard } from "../radio/ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE RADIO (HOME)
   La puerta a Darkside Radio 2.0 (/radio): el dial para sintonizar
   Darkside's Pick, y debajo lo mismo que hay en la plataforma, con
   sus mismas piezas (radio/ui.tsx): las estaciones de los artistas
   del programa, las playlists y los últimos lanzamientos.
   ═══════════════════════════════════════════════════════════════ */

export default function Musica() {
  return (
    <section id="darkside-pick" className="relative overflow-hidden pt-24 md:pt-36">
      <header className="mx-auto max-w-7xl px-4 md:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ds-red-soft">Darkside Radio 2.0</p>
        <h2 className="mt-3 font-display text-[clamp(2.6rem,11vw,6rem)] font-bold uppercase leading-[0.9]">
          Darkside
          <br />
          <span className="text-ds-red">Radio</span>
        </h2>
        <p className="mt-4 max-w-md text-sm text-white/55">
          Música de artistas emergentes seleccionada por Darkside. Cada artista del programa tiene su estación: girá el dial y sintonizá.
        </p>
      </header>

      {/* El dial (el mini reproductor de abajo se oculta mientras la radio
          está en pantalla) */}
      <div id="darkside-player" className="mx-auto mt-10 max-w-5xl px-4 md:px-10">
        <Radio />
        <PlatformLink />
      </div>

      <div className="mx-auto mt-16 max-w-7xl px-4 md:mt-24 md:px-10">
        <DialTicks className="mb-10 opacity-40" />

        <SectionHead kicker={`${radioArtists.length} estaciones`} title="Estaciones del programa" href="/radio" hrefLabel="Ir a la radio" />
        <Rail kind="station">
          {radioArtists.map((a) => (
            <StationCard key={a.artist.slug} item={a} />
          ))}
        </Rail>

        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-12">
          <div className="min-w-0">
            <SectionHead kicker="Para cada momento" title="Playlists" />
            {/* en escritorio, una debajo de la otra */}
            <div className="lg:hidden">
              <Rail kind="playlist">
                {radioPlaylists.map((p) => (
                  <PlaylistCard key={p.id} playlist={p} />
                ))}
              </Rail>
            </div>
            <div className="hidden flex-col gap-3 lg:flex">
              {radioPlaylists.map((p) => (
                <PlaylistCard key={p.id} playlist={p} />
              ))}
            </div>
          </div>

          <div className="min-w-0">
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
          </div>
        </div>
      </div>
    </section>
  );
}

/* Acceso a la plataforma completa */
function PlatformLink() {
  const faces = radioArtists.slice(0, 5);
  return (
    <Link
      href="/radio"
      className="group mt-4 flex items-center gap-4 rounded-2xl border border-ds-red/30 bg-black/70 p-4 shadow-[inset_0_0_30px_rgba(229,9,20,0.1)] transition active:scale-[0.99] md:p-5 md:hover:border-ds-red/70"
    >
      {/* las caras: chicas y arriba del texto en celular, a la izquierda en escritorio */}
      <span className="hidden shrink-0 -space-x-3 md:flex">
        {faces.map((a) => (
          <span key={a.artist.slug} className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-black">
            <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="48px" className="object-cover" />
          </span>
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="mb-2 flex -space-x-2 md:hidden">
          {faces.map((a) => (
            <span key={a.artist.slug} className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-black">
              <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="32px" className="object-cover" />
            </span>
          ))}
        </span>
        <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ds-red-soft">Nuevo · Plataforma 2.0</span>
        <span className="block font-display text-base font-bold uppercase leading-tight md:text-xl">Entrá a la radio y a la estación de cada artista</span>
      </span>
      <ArrowRight className="shrink-0 text-ds-red transition-transform md:group-hover:translate-x-1" />
    </Link>
  );
}
