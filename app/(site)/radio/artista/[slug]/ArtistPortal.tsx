"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Share2 } from "lucide-react";
import { FaFacebook, FaInstagram, FaSpotify, FaYoutube } from "react-icons/fa";

import { getRadioArtist, matchesGenre, radioArtists, spotifyEmbed } from "../../../data/radio";
import { useCoverColor } from "../../../lib/color";
import { shareLink } from "../../../lib/share";
import { ArtistCircle, FollowButton, PlayButton, Rail, ReleaseCard, Reveal, SectionTitle, TrackList } from "../../ui";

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

  /* El color del artista (de su foto) tiñe la página. --mix es ese color
     ya mezclado con el fondo: la portada termina justo en ese tono. */
  const color = useCoverColor(artist.image);
  const mix = color
    .split(",")
    .map((v) => Math.round(Number(v) * 0.38 + 11 * 0.62))
    .join(", ");

  /* Barra compacta arriba cuando la portada sale de pantalla */
  const sentinel = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), { rootMargin: "-120px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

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
    <article className="relative isolate" style={{ "--c": color, "--mix": mix } as React.CSSProperties}>
      {/* ── Barra compacta (aparece al bajar) ── */}
      <div className="sticky top-[3.6rem] z-20 h-0 md:top-[5.75rem]">
        <div
          aria-hidden={!compact}
          className={`-mx-4 flex h-14 items-center gap-3 bg-[rgba(var(--mix),0.92)] px-4 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl transition duration-300 md:mx-0 md:rounded-2xl ${
            compact ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
          }`}
        >
          <PlayButton ids={tracks.map((t) => t.id)} size="sm" label={displayName} />
          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
            <Image src={artist.avatar || artist.image} alt="" fill sizes="32px" className="object-cover" />
          </span>
          <span className="truncate font-display text-lg font-bold">{displayName}</span>
        </div>
      </div>

      {/* ── Portada ── */}
      <header className="relative -mx-4 overflow-hidden md:mx-0 md:rounded-t-3xl">
        <div className="relative aspect-square max-h-[68svh] w-full overflow-hidden sm:aspect-[16/10] md:aspect-[21/9]">
          <motion.div initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
            <Image src={artist.image} alt="" fill priority sizes="(max-width: 768px) 100vw, 72rem" className="object-cover object-[center_30%]" />
          </motion.div>
          {/* termina en el color del artista */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[rgb(var(--mix))] transition-colors duration-700" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 bottom-0 px-4 pb-4 md:px-8 md:pb-6"
        >
          <p className="flex items-center gap-1.5 text-sm text-white/80">
            <Image src={`/flags/${artist.countryCode}.svg`} alt="" width={16} height={12} className="rounded-[2px]" />
            {artist.city}, {country}
          </p>
          <h1 className="mt-1 font-display text-[clamp(2.6rem,12vw,6rem)] font-bold leading-[0.92] tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.5)]">
            {displayName}
          </h1>
        </motion.div>
      </header>
      <div ref={sentinel} aria-hidden />

      {/* el color sigue debajo de la portada y se desvanece */}
      <div aria-hidden className="pointer-events-none absolute inset-x-[-1rem] -z-10 h-80 bg-gradient-to-b from-[rgb(var(--mix))] to-transparent transition-colors duration-700 md:inset-x-0" />

      {/* ── Acciones ── */}
      <div className="flex items-center gap-3 pt-3">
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
          <Reveal>
            <SectionTitle title="Populares" />
            {tracks.length ? (
              <TrackList tracks={tracks} showArtist={false} numbered />
            ) : (
              <p className="rounded-xl bg-white/[0.06] p-4 text-sm text-white/60">
                Todavía no hay temas de {displayName} en Darkside Radio.{embed ? " Escuchalo completo en Spotify, acá abajo." : ""}
              </p>
            )}
          </Reveal>

          {releases.length > 0 && (
            <Reveal className="mt-10">
              <SectionTitle title="Discografía" />
              <Rail kind="square">
                {releases.map((r) => (
                  <ReleaseCard key={r.title} release={r} />
                ))}
              </Rail>
            </Reveal>
          )}

          {embed && <SpotifyEmbed src={embed} name={displayName} />}
        </div>

        <aside className="flex min-w-0 flex-col gap-10">
          {artist.latestDates && artist.latestDates.length > 0 && (
            <Reveal>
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
            </Reveal>
          )}

          <Reveal>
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
          </Reveal>

          {artist.projects && artist.projects.length > 0 && (
            <Reveal>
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
            </Reveal>
          )}
        </aside>
      </div>

      <Reveal className="mt-12">
        <SectionTitle title="Artistas parecidos" />
        <Rail kind="circle">
          {similar.map((a) => (
            <ArtistCircle key={a.artist.slug} item={a} />
          ))}
        </Rail>
      </Reveal>
    </article>
  );
}

/* El reproductor de Spotify pesa: se carga recién al tocar */
function SpotifyEmbed({ src, name }: { src: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Reveal className="mt-10">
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
    </Reveal>
  );
}

function titleCase(s: string) {
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}
