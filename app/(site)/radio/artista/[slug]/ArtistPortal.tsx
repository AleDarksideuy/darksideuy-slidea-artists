"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Check, MapPin, Plus, Share2 } from "lucide-react";
import { FaFacebook, FaInstagram, FaSpotify, FaYoutube } from "react-icons/fa";

import { getRadioArtist, radioArtists, spotifyEmbed } from "../../../data/radio";
import { useFollows } from "../../../lib/follows";
import { shareLink } from "../../../lib/share";
import { ArtistCard, PlayButton, ProgramBadge, ReleaseCard, Shelf, TrackList } from "../../ui";

/* ═══════════════════════════════════════════════════════════════
   PORTAL DEL ARTISTA
   Lo que ve cualquiera que entra al perfil de un artista del
   programa dentro de Darkside Radio: portada, temas, discografía,
   fechas, proyectos y redes. Todo sale de data/artists.ts (más
   discover.ts y spotlight.ts); no hay nada que cargar acá.
   ═══════════════════════════════════════════════════════════════ */

export default function ArtistPortal({ slug }: { slug: string }) {
  const item = getRadioArtist(slug)!;
  const { artist, displayName, tracks, releases, genres } = item;
  const { isFollowing, toggleFollow } = useFollows();
  const following = isFollowing(slug);
  const [copied, setCopied] = useState(false);

  const embed = spotifyEmbed(artist.spotify);
  const others = radioArtists.filter((a) => a.artist.slug !== slug).slice(0, 6);

  const socials = [
    { href: artist.spotify, label: "Spotify", icon: FaSpotify, hover: "hover:text-[#1DB954]" },
    { href: artist.instagram, label: "Instagram", icon: FaInstagram, hover: "hover:text-[#E1306C]" },
    { href: artist.youtube, label: "YouTube", icon: FaYoutube, hover: "hover:text-ds-red" },
    { href: artist.facebook, label: "Facebook", icon: FaFacebook, hover: "hover:text-[#1877F2]" },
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
      <header className="relative flex h-[19rem] items-end overflow-hidden md:h-[24rem]">
        <Image src={artist.image} alt="" fill priority sizes="(max-width: 768px) 100vw, 80vw" className="object-cover object-[center_30%]" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-[#1a1a1d]" />
        <div className="relative w-full px-4 pb-6 md:px-8 md:pb-8">
          <ProgramBadge />
          <h1 className="mt-2 font-display text-[clamp(2.6rem,9vw,6.5rem)] font-bold leading-[0.9] tracking-tight [text-shadow:0_4px_30px_rgba(0,0,0,0.5)]">
            {displayName}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
            <span className="flex items-center gap-1.5">
              <Image src={`/flags/${artist.countryCode}.svg`} alt="" width={18} height={13} className="rounded-sm" />
              {artist.city}, {titleCase(artist.country)}
            </span>
            <span aria-hidden className="text-white/40">•</span>
            <span>{genres.join(" · ")}</span>
          </p>
        </div>
      </header>

      <div className="px-4 pb-10 md:px-8">
        {/* ── Acciones ── */}
        <div className="flex flex-wrap items-center gap-4 py-5">
          <PlayButton ids={tracks.map((t) => t.id)} size="lg" label={displayName} />
          <button
            onClick={() => toggleFollow(slug)}
            aria-pressed={following}
            className={`flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-bold transition hover:scale-[1.03] ${
              following ? "border-ds-red bg-ds-red/15 text-white" : "border-white/40 text-white hover:border-white"
            }`}
          >
            {following ? <Check size={15} /> : <Plus size={15} />}
            {following ? "Siguiendo" : "Seguir"}
          </button>
          <button onClick={share} aria-label="Compartir portal" className="flex h-9 min-w-9 items-center justify-center rounded-full text-white/60 hover:text-white">
            {copied ? <span className="text-xs font-bold text-ds-red-soft">Link copiado</span> : <Share2 size={20} />}
          </button>
          <span className="flex items-center gap-1">
            {socials.map((s) => {
              const Icon = s.icon;
              return (
                <a
                  key={s.label}
                  href={s.href!.trim()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${displayName} en ${s.label}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition ${s.hover}`}
                >
                  <Icon size={19} />
                </a>
              );
            })}
          </span>
        </div>

        <div className="grid gap-10 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            {/* ── Populares ── */}
            <section>
              <h2 className="mb-2 px-1 font-display text-xl font-bold md:text-2xl">Populares en Darkside</h2>
              {tracks.length ? (
                <TrackList tracks={tracks} showArtist={false} />
              ) : (
                <p className="rounded-xl bg-white/[0.05] p-5 text-sm text-white/55">
                  Todavía no hay temas de {displayName} sonando en Darkside Radio.
                  {embed ? " Mientras tanto, escuchalo completo en Spotify." : ""}
                </p>
              )}
            </section>

            {/* ── Spotify, cargado solo si la persona lo pide ── */}
            {embed && <SpotifyEmbed src={embed} name={displayName} />}
          </div>

          {/* ── Acerca de y fechas ── */}
          <aside className="flex min-w-0 flex-col gap-6">
            <section className="overflow-hidden rounded-2xl bg-white/[0.05]">
              <div className="relative aspect-[16/10]">
                <Image src={artist.image} alt={displayName} fill sizes="(max-width: 1280px) 100vw, 30vw" className="object-cover" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <h2 className="absolute bottom-3 left-4 font-display text-xl font-bold">Acerca de</h2>
              </div>
              <div className="p-4 text-sm text-white/70">
                <p>
                  {artist.description ||
                    `${displayName} es parte del programa de artistas de Darkside UY. ${genres.join(", ")} desde ${artist.city}, ${titleCase(artist.country)}.`}
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-white/50">
                  <MapPin size={14} /> {artist.city}, {titleCase(artist.country)}
                </p>
                <Link href={`/artists/${slug}`} className="mt-4 inline-flex items-center gap-1 font-bold text-white hover:text-ds-red-soft">
                  Ver ficha completa <ArrowUpRight size={15} />
                </Link>
              </div>
            </section>

            {artist.latestDates && artist.latestDates.length > 0 && (
              <section>
                <h2 className="mb-2 px-1 font-display text-xl font-bold">Fechas</h2>
                <ul className="flex flex-col gap-2">
                  {artist.latestDates.map((d) => (
                    <li key={d.title + d.date} className="flex gap-4 rounded-xl bg-white/[0.05] p-4">
                      <CalendarDays size={20} className="mt-0.5 shrink-0 text-ds-red" />
                      <div className="min-w-0">
                        <p className="font-mono text-xs uppercase tracking-wider text-ds-red-soft">{d.date}</p>
                        <p className="font-semibold">{d.title}</p>
                        <p className="text-sm text-white/55">{d.location}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {artist.projects && artist.projects.length > 0 && (
              <section>
                <h2 className="mb-2 px-1 font-display text-xl font-bold">Proyectos</h2>
                <ul className="flex flex-col gap-2">
                  {artist.projects.map((p) => (
                    <li key={p.name} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.05] p-4">
                      <span className="truncate font-semibold">{titleCase(p.name)}</span>
                      <span className="flex shrink-0 gap-1">
                        {p.spotify && (
                          <a href={p.spotify} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en Spotify`} className="p-1.5 text-white/55 hover:text-[#1DB954]">
                            <FaSpotify size={17} />
                          </a>
                        )}
                        {p.instagram && (
                          <a href={p.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en Instagram`} className="p-1.5 text-white/55 hover:text-[#E1306C]">
                            <FaInstagram size={17} />
                          </a>
                        )}
                        {p.youtube && (
                          <a href={p.youtube} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en YouTube`} className="p-1.5 text-white/55 hover:text-ds-red">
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

        {/* ── Discografía ── */}
        {releases.length > 0 && (
          <Shelf title="Discografía">
            {releases.map((r) => (
              <ReleaseCard key={r.title} release={r} />
            ))}
          </Shelf>
        )}

        <Shelf title="Más artistas del programa" href="/radio/biblioteca">
          {others.map((a) => (
            <ArtistCard key={a.artist.slug} item={a} />
          ))}
        </Shelf>
      </div>
    </article>
  );
}

/* El reproductor de Spotify pesa: se carga recién al tocar */
function SpotifyEmbed({ src, name }: { src: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="mt-8">
      <h2 className="mb-2 px-1 font-display text-xl font-bold md:text-2xl">Completo en Spotify</h2>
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
          className="flex w-full items-center gap-4 rounded-xl bg-[#1DB954]/10 p-4 text-left transition hover:bg-[#1DB954]/20"
        >
          <FaSpotify size={34} className="shrink-0 text-[#1DB954]" />
          <span>
            <span className="block font-semibold">Abrir el reproductor de Spotify</span>
            <span className="block text-sm text-white/55">La música completa de {name}, sin salir de Darkside Radio</span>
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
