"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Share2 } from "lucide-react";
import { FaFacebook, FaInstagram, FaSpotify, FaYoutube } from "react-icons/fa";

import { getRadioArtist, radioArtists, spotifyEmbed } from "../../../data/radio";
import { shareLink } from "../../../lib/share";
import { useMusic } from "../../../music/MusicProvider";
import { DialTicks, Kicker, Led, OnAir, PlayButton, PresetButton, Rail, ReleaseCard, SectionHead, StationCard, TrackList } from "../../ui";

/* ═══════════════════════════════════════════════════════════════
   PORTAL DEL ARTISTA: SU ESTACIÓN
   Cada artista del programa tiene su frecuencia en Darkside Radio.
   Portada con la frecuencia en LED, "Sintonizar", guardar en presets,
   su transmisión (temas), archivo (discografía), agenda, proyectos y
   redes. Todo sale de data/artists.ts (más discover.ts y
   spotlight.ts): no hay nada que cargar acá.
   ═══════════════════════════════════════════════════════════════ */

export default function ArtistPortal({ slug }: { slug: string }) {
  const item = getRadioArtist(slug)!;
  const { artist, displayName, tracks, releases, genres, freq } = item;
  const { current, isPlaying } = useMusic();
  const [copied, setCopied] = useState(false);

  const live = isPlaying && !!current && tracks.some((t) => t.id === current.id);
  const embed = spotifyEmbed(artist.spotify);
  const index = radioArtists.findIndex((a) => a.artist.slug === slug);
  /* Las estaciones vecinas en el dial, empezando por la siguiente */
  const others = [...radioArtists.slice(index + 1), ...radioArtists.slice(0, index)].slice(0, 6);
  const country = titleCase(artist.country);

  const socials = [
    { href: artist.spotify, label: "Spotify", icon: FaSpotify, hover: "md:hover:text-[#1DB954]" },
    { href: artist.instagram, label: "Instagram", icon: FaInstagram, hover: "md:hover:text-[#E1306C]" },
    { href: artist.youtube, label: "YouTube", icon: FaYoutube, hover: "md:hover:text-ds-red" },
    { href: artist.facebook, label: "Facebook", icon: FaFacebook, hover: "md:hover:text-[#1877F2]" },
  ].filter((s) => s.href?.trim());

  const share = async () => {
    const result = await shareLink({
      title: `${displayName} — Darkside Radio ${freq} FM`,
      text: `Sintonizá a ${displayName} en Darkside Radio · ${freq} FM`,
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
      <header className="relative -mx-4 overflow-hidden md:mx-0 md:mt-8 md:rounded-[1.75rem] md:border md:border-white/10">
        <div className="relative aspect-[4/5] max-h-[72svh] w-full sm:aspect-[16/10] md:aspect-[21/9]">
          <Image src={artist.image} alt="" fill priority sizes="(max-width: 768px) 100vw, 72rem" className="object-cover object-[center_30%]" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black" />
          {/* estática muy leve, como la pantalla de la radio */}
          <span aria-hidden className="radio-static absolute inset-0 opacity-[0.07]" />
        </div>

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 md:p-6">
          <span className="rounded-xl border border-ds-red/30 bg-black/70 px-3 py-2 backdrop-blur">
            <Led freq={freq} className="text-3xl leading-none md:text-4xl" />
          </span>
          {live && <OnAir />}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 md:p-8">
          <Kicker>Estación Darkside</Kicker>
          <h1 className="mt-2 font-display text-[clamp(2.75rem,13vw,7rem)] font-bold uppercase leading-[0.85] tracking-tight [text-shadow:0_4px_30px_rgba(0,0,0,0.6)]">
            {displayName}
          </h1>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-white/80">
            <Image src={`/flags/${artist.countryCode}.svg`} alt="" width={18} height={13} className="rounded-sm" />
            {artist.city}, {country}
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {genres.map((g) => (
              <li key={g}>
                <Link
                  href={`/radio/buscar?genero=${encodeURIComponent(g)}`}
                  className="block rounded-full border border-white/20 bg-black/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/80 backdrop-blur md:hover:border-ds-red"
                >
                  {g}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* ── Acciones ── */}
      <div className="flex flex-wrap items-center gap-3 pt-5">
        {tracks.length > 0 ? (
          <PlayButton ids={tracks.map((t) => t.id)} size="lg" label={displayName} text="Sintonizar" />
        ) : (
          artist.spotify && (
            <a
              href={artist.spotify}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center gap-2 rounded-full bg-[#1DB954] px-5 font-display text-sm font-bold uppercase tracking-[0.12em] text-black active:scale-95"
            >
              <FaSpotify size={20} /> Escuchar
            </a>
          )
        )}
        <PresetButton slug={slug} name={displayName} />
        <button
          onClick={share}
          aria-label="Compartir estación"
          className="flex h-12 min-w-12 items-center justify-center rounded-full border border-white/15 px-3 text-white/75 active:scale-95 md:hover:border-white/50"
        >
          {copied ? <span className="font-mono text-[10px] uppercase text-ds-red-soft">Copiado</span> : <Share2 size={18} />}
        </button>
      </div>
      {socials.length > 0 && (
        <div className="mt-3 flex items-center gap-1">
          {socials.map((s) => {
            const Icon = s.icon;
            return (
              <a
                key={s.label}
                href={s.href!.trim()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${displayName} en ${s.label}`}
                className={`flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.05] text-white/70 transition ${s.hover}`}
              >
                <Icon size={18} />
              </a>
            );
          })}
        </div>
      )}

      <DialTicks className="mt-6 opacity-40" />

      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0">
          {/* ── Transmisión ── */}
          <section>
            <SectionHead kicker="Transmisión" title="En Darkside Radio" />
            {tracks.length ? (
              <TrackList tracks={tracks} showArtist={false} />
            ) : (
              <p className="rounded-2xl border border-dashed border-white/15 p-5 font-mono text-xs uppercase leading-relaxed tracking-[0.12em] text-white/45">
                Esta estación todavía no transmite temas en Darkside Radio.
                {embed ? " Escuchala completa en Spotify, acá abajo." : ""}
              </p>
            )}
          </section>

          {embed && <SpotifyEmbed src={embed} name={displayName} />}

          {/* ── Archivo ── */}
          {releases.length > 0 && (
            <section className="mt-12">
              <SectionHead kicker="Archivo" title="Discografía" />
              <Rail kind="release">
                {releases.map((r) => (
                  <ReleaseCard key={r.title} release={r} />
                ))}
              </Rail>
            </section>
          )}
        </div>

        {/* ── Ficha, agenda y proyectos ── */}
        <aside className="flex min-w-0 flex-col gap-10">
          <section>
            <SectionHead kicker="Ficha" title="La estación" />
            <dl className="divide-y divide-white/[0.06] border-y border-white/[0.06] text-sm">
              <Row label="Frecuencia">
                <Led freq={freq} />
              </Row>
              <Row label="Desde">
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-white/40" /> {artist.city}, {country}
                </span>
              </Row>
              <Row label="Género">{genres.join(" · ")}</Row>
              {tracks.length > 0 && <Row label="Al aire">{tracks.length === 1 ? "1 tema" : `${tracks.length} temas`}</Row>}
              {releases.length > 0 && <Row label="Lanzamientos">{releases.length}</Row>}
            </dl>
            {artist.description && <p className="mt-4 text-sm leading-relaxed text-white/70">{artist.description}</p>}
            <Link
              href={`/artists/${slug}`}
              className="mt-4 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.15em] text-white/70 md:hover:text-ds-red-soft"
            >
              Ver ficha completa <ArrowUpRight size={14} />
            </Link>
          </section>

          {artist.latestDates && artist.latestDates.length > 0 && (
            <section>
              <SectionHead kicker="Agenda" title="Fechas" />
              <ul className="flex flex-col gap-2">
                {artist.latestDates.map((d) => (
                  <li key={d.title + d.date} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <CalendarDays size={20} className="mt-0.5 shrink-0 text-ds-red" />
                    <div className="min-w-0">
                      <p className="font-mono text-xs uppercase tracking-wider text-ds-red-soft">{d.date}</p>
                      <p className="font-display font-bold uppercase">{d.title}</p>
                      <p className="text-sm text-white/55">{d.location}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {artist.projects && artist.projects.length > 0 && (
            <section>
              <SectionHead kicker="También en" title="Proyectos" />
              <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {artist.projects.map((p) => (
                  <li key={p.name} className="flex min-h-[56px] items-center justify-between gap-3">
                    <span className="truncate font-display font-bold uppercase">{p.name}</span>
                    <span className="flex shrink-0">
                      {p.spotify && (
                        <a href={p.spotify} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en Spotify`} className="flex h-10 w-10 items-center justify-center text-white/55 md:hover:text-[#1DB954]">
                          <FaSpotify size={17} />
                        </a>
                      )}
                      {p.instagram && (
                        <a href={p.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en Instagram`} className="flex h-10 w-10 items-center justify-center text-white/55 md:hover:text-[#E1306C]">
                          <FaInstagram size={17} />
                        </a>
                      )}
                      {p.youtube && (
                        <a href={p.youtube} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} en YouTube`} className="flex h-10 w-10 items-center justify-center text-white/55 md:hover:text-ds-red">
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

      {/* ── Seguir girando el dial ── */}
      <section className="mt-14">
        <SectionHead kicker="Seguí girando el dial" title="Otras estaciones" href="/radio/presets" hrefLabel="Todas" />
        <Rail kind="station">
          {others.map((a) => (
            <StationCard key={a.artist.slug} item={a} />
          ))}
        </Rail>
      </section>
    </article>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[48px] items-center justify-between gap-4">
      <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/45">{label}</dt>
      <dd className="text-right text-white/85">{children}</dd>
    </div>
  );
}

/* El reproductor de Spotify pesa: se carga recién al tocar */
function SpotifyEmbed({ src, name }: { src: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="mt-10">
      <SectionHead kicker="Señal completa" title="En Spotify" />
      {open ? (
        <iframe
          title={`${name} en Spotify`}
          src={src}
          width="100%"
          height="352"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="rounded-2xl border-0"
        />
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex min-h-[72px] w-full items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition active:bg-white/[0.06] md:hover:border-[#1DB954]/50"
        >
          <FaSpotify size={32} className="shrink-0 text-[#1DB954]" />
          <span>
            <span className="block font-display font-bold uppercase">Abrir el reproductor de Spotify</span>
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
