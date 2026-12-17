"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Share2 } from "lucide-react";
import { FaFacebook, FaInstagram, FaSpotify, FaYoutube } from "react-icons/fa";

import { getRadioArtist, matchesGenre, radioArtists, spotifyEmbed } from "../../../data/radio";
import { shareLink } from "../../../lib/share";
import { ArtistCircle, FollowButton, PlayButton, Rail, ReleaseCard, SectionTitle, TrackList } from "../../ui";

/* ═══════════════════════════════════════════════════════════════
   PORTAL DEL ARTISTA
   Como el perfil de un artista en una app de música: portada con el
   nombre, reproducir y seguir, temas populares, discografía, la
   música completa en Spotify, fechas, acerca de, proyectos y
   artistas parecidos. Todo sale de data/artists.ts (más
   discover.ts y spotlight.ts): no hay nada que cargar acá.
   ═══════════════════════════════════════════════════════════════ */

export default function ArtistPortal({ slug }: { slug: string }) {
  const item = getRadioArtist(slug)!;
  const { artist, displayName, tracks, releases, genres, freq } = item;
  const [copied, setCopied] = useState(false);

  const embed = spotifyEmbed(artist.spotify);
  const country = titleCase(artist.country);
  /* Parecidos: primero los que comparten género, después el resto */
  const others = radioArtists.filter((a) => a.artist.slug !== slug);
  const similar = [
    ...others.filter((a) => genres.some((g) => matchesGenre(a.artist.category, g))),
    ...others.filter((a) => !genres.some((g) => matchesGenre(a.artist.category, g))),
  ].slice(0, 8);

  const socials = [
    { href: artist.spotify, label: "Spotify", icon: FaSpotify },
    { href: artist.instagram, label: "Instagram", icon: FaInstagram },
    { href: artist.youtube, label: "YouTube", icon: FaYoutube },
    { href: artist.facebook, label: "Facebook", icon: FaFacebook },
  ].filter((s) => s.href?.trim());

  const share = async () => {
    const result = await shareLink({
      title: `${displayName} — Darkside Radio`,
      text: `Escuchá a ${displayName} en Darkside Radio`,
      path: `/radio/artista/${slug}`,
    });
    if (result === "copied") {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <article>
      {/* ── Portada ── */}
      <header className="relative -mx-4 overflow-hidden md:mx-0 md:rounded-2xl">
        <div className="relative aspect-square max-h-[68svh] w-full sm:aspect-[16/10] md:aspect-[21/9]">
          <Image src={artist.image} alt="" fill priority sizes="(max-width: 768px) 100vw, 72rem" className="object-cover object-[center_30%]" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0b0b0c]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 px-4 pb-4 md:px-8 md:pb-6">
          <p className="flex items-center gap-1.5 text-sm text-white/80">
            <Image src={`/flags/${artist.countryCode}.svg`} alt="" width={16} height={12} className="rounded-[2px]" />
            {artist.city}, {country}
          </p>
          <h1 className="mt-1 font-display text-[clamp(2.4rem,11vw,5.5rem)] font-bold leading-[0.95] tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.5)]">
            {displayName}
          </h1>
        </div>
      </header>

      {/* ── Acciones ── */}
      <div className="mt-3 flex items-center gap-3">
        <PlayButton ids={tracks.map((t) => t.id)} size="lg" label={displayName} />
        <FollowButton slug={slug} name={displayName} />
        <button onClick={share} aria-label="Compartir" className="flex h-10 min-w-10 items-center justify-center rounded-full text-white/70 active:bg-white/10 md:hover:text-white">
          {copied ? <span className="text-xs font-medium text-ds-red-soft">Copiado</span> : <Share2 size={20} />}
        </button>
        <span className="ml-auto rounded-full border border-white/15 px-2.5 py-1 text-[11px] font-medium text-white/60" title="Su frecuencia en Darkside Radio">
          {freq} FM
        </span>
      </div>
      <p className="mt-3 text-sm text-white/55">{genres.join(" · ")}</p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0">
          <section>
            <SectionTitle title="Populares" />
            {tracks.length ? (
              <TrackList tracks={tracks} showArtist={false} numbered />
            ) : (
              <p className="rounded-xl bg-white/[0.06] p-4 text-sm text-white/60">
                Todavía no hay temas de {displayName} en Darkside Radio.{embed ? " Escuchalo completo en Spotify, acá abajo." : ""}
              </p>
            )}
          </section>

          {releases.length > 0 && (
            <section className="mt-10">
              <SectionTitle title="Discografía" />
              <Rail kind="square">
                {releases.map((r) => (
                  <ReleaseCard key={r.title} release={r} />
                ))}
              </Rail>
            </section>
          )}

          {embed && <SpotifyEmbed src={embed} name={displayName} />}
        </div>

        <aside className="flex min-w-0 flex-col gap-10">
          {artist.latestDates && artist.latestDates.length > 0 && (
            <section>
              <SectionTitle title="Fechas" />
              <ul className="flex flex-col gap-2">
                {artist.latestDates.map((d) => (
                  <li key={d.title + d.date} className="flex gap-3 rounded-xl bg-white/[0.06] p-4">
                    <CalendarDays size={20} className="mt-0.5 shrink-0 text-ds-red" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ds-red-soft">{d.date}</p>
                      <p className="font-semibold">{d.title}</p>
                      <p className="text-sm text-white/55">{d.location}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <SectionTitle title="Acerca de" />
            <Link href={`/artists/${slug}`} className="group block overflow-hidden rounded-xl bg-white/[0.06]">
              <span className="relative block aspect-[16/10]">
                <Image src={artist.image} alt={displayName} fill sizes="(max-width: 1024px) 100vw, 30vw" className="object-cover transition duration-500 md:group-hover:scale-105" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              </span>
              <span className="block p-4">
                <span className="block text-sm leading-relaxed text-white/75">
                  {artist.description || `${displayName} es parte de los artistas de Darkside UY. ${genres.join(", ")} desde ${artist.city}, ${country}.`}
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                  Ver ficha completa <ArrowUpRight size={15} />
                </span>
              </span>
            </Link>
            {socials.length > 0 && (
              <div className="mt-3 flex gap-2">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <a
                      key={s.label}
                      href={s.href!.trim()}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${displayName} en ${s.label}`}
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-white/75 transition active:bg-white/15 md:hover:bg-white/15 md:hover:text-white"
                    >
                      <Icon size={18} />
                    </a>
                  );
                })}
              </div>
            )}
          </section>

          {artist.projects && artist.projects.length > 0 && (
            <section>
              <SectionTitle title="Proyectos" />
              <ul>
                {artist.projects.map((p) => (
                  <li key={p.name} className="flex min-h-[52px] items-center justify-between gap-3 border-b border-white/[0.06]">
                    <span className="truncate font-medium">{titleCase(p.name)}</span>
                    <span className="flex shrink-0">
                      {p.spotify && (
                        <a href={p.spotify} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en Spotify`} className="flex h-10 w-10 items-center justify-center text-white/55 md:hover:text-[#1DB954]">
                          <FaSpotify size={17} />
                        </a>
                      )}
                      {p.instagram && (
                        <a href={p.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en Instagram`} className="flex h-10 w-10 items-center justify-center text-white/55 md:hover:text-white">
                          <FaInstagram size={17} />
                        </a>
                      )}
                      {p.youtube && (
                        <a href={p.youtube} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en YouTube`} className="flex h-10 w-10 items-center justify-center text-white/55 md:hover:text-white">
                          <FaYoutube size={17} />
                        </a>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <section className="mt-12">
        <SectionTitle title="Artistas parecidos" />
        <Rail kind="circle">
          {similar.map((a) => (
            <ArtistCircle key={a.artist.slug} item={a} />
          ))}
        </Rail>
      </section>
    </article>
  );
}

/* El reproductor de Spotify pesa: se carga recién al tocar */
function SpotifyEmbed({ src, name }: { src: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="mt-10">
      <SectionTitle title="Completo en Spotify" />
      {open ? (
        <iframe
          title={`${name} en Spotify`}
          src={src}
          width="100%"
          height="352"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="rounded-xl border-0"
        />
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex min-h-[72px] w-full items-center gap-4 rounded-xl bg-white/[0.06] p-4 text-left transition active:bg-white/10 md:hover:bg-white/10"
        >
          <FaSpotify size={32} className="shrink-0 text-[#1DB954]" />
          <span>
            <span className="block font-semibold">Abrir el reproductor de Spotify</span>
            <span className="block text-sm text-white/55">Toda la música de {name}, sin salir de Darkside Radio</span>
          </span>
        </button>
      )}
    </section>
  );
}

function titleCase(s: string) {
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}
