"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Handshake,
  History,
  CalendarDays,
  ListMusic,
  Mail,
  Play,
  Quote,
  Share2,
  Radio,
  Sparkles,
} from "lucide-react";
import {
  FaApple,
  FaFacebook,
  FaInstagram,
  FaSpotify,
  FaTiktok,
  FaYoutube,
} from "react-icons/fa";
import type { IconType } from "react-icons";

import { EVENTS } from "../../../data/cartelera";
import {
  getRadioArtist,
  matchesGenre,
  MONTHLY,
  monthlyPicks,
  normalize,
  radioArtists,
  spotifyEmbed,
  youtubeEmbed,
  type RadioRelease,
} from "../../../data/radio";
import { dateParts, whenLabel } from "../../../lib/cartelera";
import HeroClip from "./HeroClip";
import InstagramPosts from "./InstagramPosts";
import { Batea, Setlist } from "./MusicCrate";
import { useCoverColor } from "../../../lib/color";
import { shareLink } from "../../../lib/share";
import {
  ArtistCircle,
  FollowButton,
  PlayButton,
  Rail,
  Reveal,
  SectionTitle,
  useCoverVars,
} from "../../ui";

/* ═══════════════════════════════════════════════════════════════
   PORTAL DEL ARTISTA
   La casa del artista dentro de Darkside Showcase: su música, sus
   videos, sus fechas, quién es y dónde seguirlo. Arriba, una barra de
   secciones (Música · Videos · Agenda · Sobre · Redes) que queda fija
   al bajar.
   Todo sale de data/artists.ts (más discover.ts, showcase.ts y
   cartelera.ts). Lo que un artista no tiene cargado no se muestra:
   los campos para completar su portal (bio, frase, integrantes,
   influencias, desde cuándo, contacto) están explicados en el tipo
   Artist de data/artists.ts.
   ═══════════════════════════════════════════════════════════════ */

type SectionId =
  "musica" | "videos" | "agenda" | "instagram" | "sobre" | "redes";
const SECTION_LABEL: Record<SectionId, string> = {
  musica: "Música",
  videos: "Videos",
  agenda: "Agenda",
  instagram: "Instagram",
  sobre: "Sobre",
  redes: "Redes",
};

export default function ArtistPortal({ slug }: { slug: string }) {
  const item = getRadioArtist(slug)!;
  const { artist, displayName, tracks, releases, genres } = item;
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
    const io = new IntersectionObserver(
      ([e]) => setCompact(!e.isIntersecting),
      { rootMargin: "-120px 0px 0px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* ── Lo que tiene cada sección ── */
  const country = titleCase(artist.country);
  const ids = tracks.map((t) => t.id);
  const embed = spotifyEmbed(artist.spotify);
  const latest =
    releases.find((r) => r.status && r.status !== "Lanzado") ?? releases[0];
  /* Sin temas para escuchar acá: los elegidos en Spotify, o el último
     disco con canciones */
  const picks = artist.spotifyPicks ?? [];
  const setlistRelease = tracks.length || picks.length
    ? undefined
    : releases.find((r) => r.tracks?.length);

  const video =
    youtubeEmbed(artist.youtubePlaylist) ??
    youtubeEmbed(artist.youtube) ??
    releases.map((r) => youtubeEmbed(r.youtube)).find(Boolean);
  const isPlaylist = !!video?.includes("videoseries");
  const channel =
    artist.youtube?.trim() && !youtubeEmbed(artist.youtube)
      ? artist.youtube.trim()
      : undefined;

  const events = EVENTS.filter((e) =>
    e.artists?.some(
      (a) => a === slug || normalize(a) === normalize(artist.name),
    ),
  );
  const dates = artist.latestDates ?? [];

  const socials = SOCIALS.map((s) => ({
    ...s,
    href: artist[s.key]?.trim(),
  })).filter((s) => s.href);

  const inMonthly = monthlyPicks.some((p) => p.slug === slug);
  const projects = artist.projects ?? [];

  const igPosts = artist.instagramPosts ?? [];
  const sections: SectionId[] = [
    "musica",
    ...(video || channel ? (["videos"] as const) : []),
    "agenda",
    ...(igPosts.length ? (["instagram"] as const) : []),
    "sobre",
    ...(socials.length ? (["redes"] as const) : []),
  ];
  const [active, setActive] = useActiveSection(sections);

  /* Parecidos: primero los que comparten género, después el resto */
  const others = radioArtists.filter((a) => a.artist.slug !== slug);
  const similar = [
    ...others.filter((a) =>
      genres.some((g) => matchesGenre(a.artist.category, g)),
    ),
    ...others.filter(
      (a) => !genres.some((g) => matchesGenre(a.artist.category, g)),
    ),
  ].slice(0, 8);

  const stats = [
    tracks.length ? plural(tracks.length, "tema", "temas") : "",
    releases.length
      ? plural(releases.length, "lanzamiento", "lanzamientos")
      : "",
    projects.length ? plural(projects.length, "proyecto", "proyectos") : "",
  ].filter(Boolean);

  const share = async () => {
    const result = await shareLink({
      title: `${displayName} — Darkside Showcase`,
      text: `Escuchá a ${displayName} en Darkside Showcase`,
      path: `/showcase/artista/${slug}`,
    });
    if (result === "copied") {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <article
      className="relative isolate"
      style={{ "--c": color, "--mix": mix } as React.CSSProperties}
    >
      {/* ── Barra compacta (aparece al bajar): play, nombre y secciones ── */}
      <div className="sticky top-[3.6rem] z-20 h-0 md:top-[5.75rem]">
        <div
          aria-hidden={!compact}
          className={`-mx-4 bg-[rgba(var(--mix),0.94)] px-4 pb-2 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl transition duration-300 md:mx-0 md:flex md:h-16 md:items-center md:gap-6 md:rounded-2xl md:px-5 md:pb-0 ${
            compact
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-2 opacity-0"
          }`}
        >
          <div className="flex h-12 min-w-0 items-center gap-3 md:shrink-0">
            <PlayButton ids={ids} size="sm" label={displayName} />
            <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full">
              <Image
                src={artist.image}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            </span>
            <span className="truncate font-display text-lg font-bold">
              {displayName}
            </span>
          </div>
          <SectionNav
            sections={sections}
            active={active}
            onPick={setActive}
            tabIndex={compact ? 0 : -1}
          />
        </div>
      </div>

      {/* ── Portada ── */}
      <header className="relative -mx-4 overflow-hidden md:mx-0 md:rounded-t-3xl">
        <div className="relative aspect-square max-h-[68svh] w-full overflow-hidden sm:aspect-[16/10] md:aspect-[21/9]">
          <motion.div
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={artist.image}
              alt=""
              fill
              priority
              sizes="(max-width: 768px) 160vw, 72rem"
              quality={90}
              className="object-cover object-[center_30%]"
              style={artist.focus ? { objectPosition: artist.focus } : undefined}
            />
          </motion.div>
          <HeroClip src={artist.heroVideo} />
          {/* termina en el color del artista */}
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[rgb(var(--mix))] transition-colors duration-700"
          />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 bottom-0 px-4 pb-4 md:px-8 md:pb-6"
        >
          <p className="flex flex-wrap items-center gap-2">
            {item.current ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide backdrop-blur-md">
                <Handshake size={14} className="text-ds-red-soft" /> Colabora
                con Darkside
              </span>
            ) : item.status === "showcase" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide backdrop-blur-md">
                <Radio size={13} className="text-ds-red-soft" /> En Showcase
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white/75 backdrop-blur-md">
                <History size={13} /> Pasó por Darkside
              </span>
            )}
            {inMonthly && (
              <span className="inline-flex items-center gap-1 rounded-full bg-ds-red px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide">
                <Sparkles size={13} /> Recomendado en{" "}
                {MONTHLY.month.toLowerCase()}
              </span>
            )}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.6rem,12vw,6rem)] font-bold leading-[0.92] tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.5)]">
            {displayName}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-white/80">
            <Image
              src={`/flags/${artist.countryCode}.svg`}
              alt=""
              width={16}
              height={12}
              className="rounded-[2px]"
            />
            {titleCase(artist.city)}, {country}
          </p>
        </motion.div>
      </header>
      <div ref={sentinel} aria-hidden />

      {/* el color sigue debajo de la portada y se desvanece */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-1rem] -z-10 h-80 bg-gradient-to-b from-[rgb(var(--mix))] to-transparent transition-colors duration-700 md:inset-x-0"
      />

      <div className="md:px-8">
        {/* ── Acciones ── */}
        <div className="flex items-center gap-3 pt-3">
          <PlayButton ids={ids} size="lg" label={displayName} />
          <FollowButton slug={slug} name={displayName} />
          <button
            onClick={share}
            aria-label="Compartir"
            className="flex h-10 min-w-10 items-center justify-center rounded-full text-white/70 active:bg-white/10 md:hover:text-white"
          >
            {copied ? (
              <span className="text-xs font-medium text-ds-red-soft">
                Copiado
              </span>
            ) : (
              <Share2 size={20} />
            )}
          </button>
        </div>

        {/* géneros y números */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {genres.map((g) => (
            <span
              key={g}
              className="rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/80"
            >
              {g}
            </span>
          ))}
          {stats.length > 0 && (
            <span className="text-xs text-white/50">{stats.join(" · ")}</span>
          )}
        </div>

        {/* secciones */}
        <div className="mt-6">
          <SectionNav sections={sections} active={active} onPick={setActive} />
        </div>

        {/* ══ MÚSICA ══ */}
        <PortalSection id="musica">
          {latest && (
            <LatestRelease release={latest} hideTracks={latest === setlistRelease} />
          )}

          <div
            className={`grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8 ${latest ? "mt-10" : ""}`}
          >
            <Reveal>
              {tracks.length || picks.length || setlistRelease ? (
                <Setlist
                  tracks={tracks}
                  picks={picks}
                  release={setlistRelease}
                  artistSpotify={artist.spotify?.trim() || undefined}
                  name={displayName}
                />
              ) : (
                <p className="rounded-xl bg-white/[0.06] p-4 text-sm text-white/60">
                  Todavía no hay temas de {displayName} en Darkside Showcase.
                  {embed ? " Escuchalo completo en Spotify." : ""}
                </p>
              )}
            </Reveal>
            {embed ? (
              <SpotifyEmbed src={embed} name={displayName} />
            ) : (
              <div className="hidden lg:block" />
            )}
          </div>

          {releases.length > 1 && <Batea releases={releases} />}
        </PortalSection>

        <div
          className={`lg:grid lg:gap-8 ${video || channel ? "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : ""}`}
        >
          {/* ══ VIDEOS ══ */}
          {(video || channel) && (
            <PortalSection id="videos">
              <Reveal>
                <SectionTitle title="Videos" />
                {video && (
                  <VideoEmbed
                    src={video}
                    name={displayName}
                    poster={artist.image}
                    playlist={isPlaylist}
                  />
                )}
                {channel && (
                  <a
                    href={channel}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex min-h-[64px] items-center gap-4 rounded-2xl bg-white/[0.06] p-4 transition active:bg-white/10 md:hover:bg-white/10 ${video ? "mt-3" : ""}`}
                  >
                    <FaYoutube size={30} className="shrink-0 text-[#FF0000]" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        Canal de YouTube
                      </span>
                      <span className="block truncate text-sm text-white/55">
                        {handleOf(channel, "youtube") ??
                          `Todos los videos de ${displayName}`}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={18}
                      className="shrink-0 text-white/50"
                    />
                  </a>
                )}
              </Reveal>
            </PortalSection>
          )}

          {/* ══ AGENDA ══ */}
          <PortalSection id="agenda">
            <Reveal>
              <SectionTitle title="Agenda" />
              {events.length + dates.length > 0 ? (
                <ul className="flex flex-col gap-2">
                  {events.map((e) => {
                    const p = e.date ? dateParts(e.date) : null;
                    return (
                      <li
                        key={e.id}
                        className="flex gap-4 rounded-2xl bg-white/[0.06] p-4"
                      >
                        <DateBlock
                          top={p ? p.monthShort : "A conf."}
                          big={p ? String(p.day) : "—"}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wide text-ds-red-soft">
                            {e.done ? "Ya se hizo · " : ""}
                            {whenLabel(e)}
                          </p>
                          <p className="font-semibold">{e.title}</p>
                          <p className="text-sm text-white/55">
                            {[e.place, e.city].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                  {dates.map((d) => {
                    const [day, month] = d.date.split(" ");
                    return (
                      <li
                        key={d.title + d.date}
                        className="flex gap-4 rounded-2xl bg-white/[0.06] p-4"
                      >
                        <DateBlock top={month ?? ""} big={day ?? ""} />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wide text-ds-red-soft">
                            {d.date}
                          </p>
                          <p className="font-semibold">{titleCase(d.title)}</p>
                          <p className="text-sm text-white/55">{d.location}</p>
                          {d.description && (
                            <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                              {d.description}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="flex items-start gap-4 rounded-2xl bg-white/[0.06] p-4">
                  <CalendarDays
                    size={22}
                    className="mt-0.5 shrink-0 text-white/50"
                  />
                  <div>
                    <p className="font-semibold">
                      Todavía no hay fechas anunciadas
                    </p>
                    <p className="mt-0.5 text-sm text-white/55">
                      Seguí a {displayName} para tenerlo a mano, y mirá lo que
                      se viene en Darkside.
                    </p>
                    <Link
                      href="/#cartelera"
                      className="mt-2 inline-flex items-center gap-1 text-sm font-semibold md:hover:underline"
                    >
                      Ver la cartelera <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              )}
            </Reveal>
          </PortalSection>
        </div>

        {/* ══ INSTAGRAM ══ */}
        {igPosts.length > 0 && (
          <PortalSection id="instagram">
            <Reveal>
              <SectionTitle
                title="En Instagram"
                subtitle={
                  handleOf(artist.instagram ?? "", "instagram") ?? displayName
                }
              />
              <InstagramPosts posts={igPosts} name={displayName} />
            </Reveal>
          </PortalSection>
        )}

        {/* ══ SOBRE ══ */}
        <PortalSection id="sobre">
          <Reveal>
            <SectionTitle title={`Sobre ${displayName}`} />
            <About item={item} country={country} />
          </Reveal>

          {projects.length > 0 && (
            <Reveal className="mt-10">
              <SectionTitle
                title="Proyectos"
                subtitle={`Donde también toca ${displayName}`}
              />
              <ul className="grid gap-2 sm:grid-cols-2">
                {projects.map((p) => (
                  <li
                    key={p.name}
                    className="flex min-h-[60px] items-center justify-between gap-3 rounded-2xl bg-white/[0.06] px-4"
                  >
                    <span className="truncate font-semibold">
                      {titleCase(p.name)}
                    </span>
                    <span className="flex shrink-0">
                      {(
                        [
                          [
                            p.spotify,
                            "Spotify",
                            FaSpotify,
                            "md:hover:text-[#1DB954]",
                          ],
                          [
                            p.instagram,
                            "Instagram",
                            FaInstagram,
                            "md:hover:text-white",
                          ],
                          [
                            p.youtube,
                            "YouTube",
                            FaYoutube,
                            "md:hover:text-[#FF0000]",
                          ],
                        ] as const
                      )
                        .filter(([href]) => href)
                        .map(([href, label, Icon, hover]) => (
                          <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${p.name} en ${label}`}
                            className={`flex h-11 w-10 items-center justify-center text-white/55 ${hover}`}
                          >
                            <Icon size={17} />
                          </a>
                        ))}
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </PortalSection>

        {/* ══ REDES ══ */}
        {socials.length > 0 && (
          <PortalSection id="redes">
            <Reveal>
              <SectionTitle title="Redes" subtitle={`Seguí a ${displayName}`} />
              <ul className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
                {socials.map((s) => {
                  const Icon = s.icon;
                  return (
                    <li key={s.key}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-[68px] items-center gap-4 rounded-2xl bg-white/[0.06] p-3 pr-4 transition active:scale-[0.98] active:bg-white/10 md:hover:bg-white/10"
                      >
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${s.bg}`}
                        >
                          <Icon size={21} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{s.label}</span>
                          <span className="block truncate text-sm text-white/55">
                            {handleOf(s.href!, s.key) ?? s.cta}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={18}
                          className="shrink-0 text-white/40 transition md:group-hover:translate-x-0.5 md:group-hover:-translate-y-0.5 md:group-hover:text-white"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </PortalSection>
        )}

        {/* ── Contratar: solo quien colabora hoy con Darkside (o tiene su
            propio contacto cargado) ── */}
        {(item.current || artist.booking) && (
          <Reveal className="mt-12">
            <Booking
              name={displayName}
              booking={artist.booking}
              image={artist.image}
            />
          </Reveal>
        )}

        <Reveal className="mt-12">
          <SectionTitle title="Artistas parecidos" />
          <Rail kind="circle">
            {similar.map((a) => (
              <ArtistCircle key={a.artist.slug} item={a} />
            ))}
          </Rail>
        </Reveal>
      </div>
    </article>
  );
}

/* ── Barra de secciones ── */

/* La sección que está en pantalla, para marcarla en la barra */
function useActiveSection(sections: SectionId[]) {
  const [active, setActive] = useState<SectionId>(sections[0]);
  const key = sections.join(",");
  useEffect(() => {
    const els = key
      .split(",")
      .map((id) => document.getElementById(`portal-${id}`))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setActive(e.target.id.replace("portal-", "") as SectionId);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    /* arriba de la primera sección (la portada) vuelve a marcar la primera */
    const first = els[0];
    const onScroll = () => {
      if (first && first.getBoundingClientRect().top > window.innerHeight * 0.4)
        setActive(first.id.replace("portal-", "") as SectionId);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);
  return [active, setActive] as const;
}

function SectionNav({
  sections,
  active,
  onPick,
  tabIndex,
}: {
  sections: SectionId[];
  active: SectionId;
  onPick: (id: SectionId) => void;
  tabIndex?: number;
}) {
  const go = (id: SectionId) => {
    onPick(id);
    document
      .getElementById(`portal-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  /* en celular la barra se desliza: la sección activa queda a la vista */
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    const btn = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (nav && btn)
      nav.scrollTo({
        left: btn.offsetLeft - nav.clientWidth / 2 + btn.clientWidth / 2,
        behavior: "smooth",
      });
  }, [active]);
  return (
    <nav
      ref={ref}
      aria-label="Secciones del artista"
      className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0"
    >
      {sections.map((id) => (
        <button
          key={id}
          tabIndex={tabIndex}
          onClick={() => go(id)}
          aria-current={active === id ? "true" : undefined}
          className={`h-9 shrink-0 rounded-full px-4 text-sm font-semibold transition active:scale-95 ${
            active === id
              ? "bg-white text-black"
              : "bg-white/[0.08] text-white/80 md:hover:bg-white/15"
          }`}
        >
          {SECTION_LABEL[id]}
        </button>
      ))}
    </nav>
  );
}

function PortalSection({
  id,
  children,
}: {
  id: SectionId;
  children: ReactNode;
}) {
  return (
    <div
      id={`portal-${id}`}
      className="mt-10 scroll-mt-[8.5rem] md:mt-12 md:scroll-mt-[11rem]"
    >
      {children}
    </div>
  );
}

/* ── Música ── */

/* El último lanzamiento (o el que viene), bien grande */
function LatestRelease({
  release,
  hideTracks = false,
}: {
  release: RadioRelease;
  /* el setlist ya muestra estas canciones */
  hideTracks?: boolean;
}) {
  const vars = useCoverVars(release.cover);
  const upcoming = !!release.status && release.status !== "Lanzado";
  const when = release.date || release.year;
  const links = (
    [
      [release.presave, "Pre-save", Sparkles, "bg-ds-red text-white"],
      [release.spotify, "Spotify", FaSpotify, "bg-[#1DB954] text-black"],
      [release.youtube, "YouTube", FaYoutube, "bg-white/10 text-white"],
      [release.appleMusic, "Apple Music", FaApple, "bg-white/10 text-white"],
    ] as const
  ).filter(([href]) => href);

  return (
    <Reveal>
      <div
        style={vars}
        className="relative overflow-hidden rounded-3xl bg-[rgba(var(--c),0.22)] p-4 md:p-6"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[rgba(var(--c),0.45)] blur-[80px]"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
          <span className="relative block aspect-square w-40 shrink-0 overflow-hidden rounded-2xl bg-white/5 shadow-[0_18px_40px_rgba(0,0,0,0.5)] sm:w-48 md:w-56">
            {release.cover && (
              <Image
                src={release.cover}
                alt={`Portada de ${release.title}`}
                fill
                sizes="(max-width: 768px) 160px, 224px"
                className="object-cover"
              />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/70">
              {upcoming ? release.status : "Último lanzamiento"}
            </p>
            <h2 className="mt-1 font-display text-[clamp(1.9rem,8vw,3.25rem)] font-bold leading-[0.95] tracking-tight">
              {release.title}
            </h2>
            <p className="mt-1.5 text-sm text-white/70">
              {[
                release.type,
                when,
                release.tracks?.length
                  ? plural(release.tracks.length, "canción", "canciones")
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {release.description && (
              <p className="mt-2 max-w-prose text-sm leading-relaxed text-white/75">
                {release.description}
              </p>
            )}
            {links.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {links.map(([href, label, Icon, cls]) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition active:scale-95 md:hover:brightness-110 ${cls}`}
                  >
                    <Icon size={16} /> {label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        {!hideTracks && release.tracks && release.tracks.length > 0 && (
          <details className="group relative mt-4 rounded-2xl bg-black/25 open:pb-2">
            <summary className="flex h-12 cursor-pointer list-none items-center gap-2 px-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              <ListMusic size={17} /> Ver las canciones
              <span className="ml-auto text-white/50 transition group-open:rotate-180">
                ▾
              </span>
            </summary>
            <ol className="px-4">
              {release.tracks.map((t, i) => (
                <li
                  key={t}
                  className="flex min-h-[40px] items-center gap-3 border-t border-white/[0.06] text-sm"
                >
                  <span className="w-5 text-right tabular-nums text-white/45">
                    {i + 1}
                  </span>
                  <span className="truncate">{t}</span>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </Reveal>
  );
}

/* El reproductor de Spotify pesa: se carga recién al tocar */
function SpotifyEmbed({ src, name }: { src: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Reveal>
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
            <span className="block font-semibold">
              Abrir el reproductor de Spotify
            </span>
            <span className="block text-sm text-white/55">
              Toda la música de {name}, sin salir de Darkside Showcase
            </span>
          </span>
        </button>
      )}
    </Reveal>
  );
}

/* ── Videos ── */

/* YouTube también pesa: primero una portada con play, el video al tocar */
function VideoEmbed({
  src,
  name,
  poster,
  playlist,
}: {
  src: string;
  name: string;
  poster: string;
  playlist: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
      {open ? (
        <iframe
          title={`Videos de ${name}`}
          src={`${src}${src.includes("?") ? "&" : "?"}autoplay=1&rel=0`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="group absolute inset-0 text-left"
          aria-label={`Ver ${playlist ? "los videos" : "el video"} de ${name}`}
        >
          <Image
            src={poster}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 60rem"
            className="object-cover opacity-60 transition duration-500 md:group-hover:scale-105"
          />
          <span
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
          />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-ds-red shadow-[0_10px_40px_rgba(229,9,20,0.55)] transition group-active:scale-95 md:group-hover:scale-110">
            <Play size={26} fill="currentColor" className="ml-1" />
          </span>
          <span className="absolute inset-x-4 bottom-4">
            <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/70">
              <FaYoutube size={14} className="text-[#FF0000]" />{" "}
              {playlist ? "Playlist de videos" : "Video destacado"}
            </span>
            <span className="mt-0.5 block font-display text-xl font-bold">
              {name}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

/* ── Agenda ── */

function DateBlock({ top, big }: { top: string; big: string }) {
  return (
    <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[rgba(var(--c),0.3)] leading-none">
      <span className="text-[10px] font-bold uppercase tracking-wide text-white/75">
        {top}
      </span>
      <span className="mt-1 font-display text-2xl font-bold">{big}</span>
    </span>
  );
}

/* ── Sobre ── */

function About({
  item,
  country,
}: {
  item: NonNullable<ReturnType<typeof getRadioArtist>>;
  country: string;
}) {
  const { artist, displayName, genres } = item;
  const bio = artist.bio?.length
    ? artist.bio
    : artist.description?.trim()
      ? [artist.description.trim()]
      : [];
  const legal = artist.legalName?.trim();
  const facts: { label: string; value: ReactNode }[] = [
    ...(legal && normalize(legal) !== normalize(artist.name)
      ? [{ label: "Nombre", value: legal }]
      : []),
    {
      label: "Origen",
      value: (
        <span className="inline-flex items-center gap-1.5">
          <Image
            src={`/flags/${artist.countryCode}.svg`}
            alt=""
            width={16}
            height={12}
            className="rounded-[2px]"
          />
          {titleCase(artist.city)}, {country}
        </span>
      ),
    },
    { label: "Género", value: genres.join(" · ") },
    ...(artist.since ? [{ label: "Desde", value: artist.since }] : []),
    {
      label: "Darkside",
      value: item.current ? (
        <span className="text-ds-red-soft">Colabora con Darkside</span>
      ) : item.status === "showcase" ? (
        "En Showcase"
      ) : (
        "Colaboró con Darkside"
      ),
    },
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-6">
      <div className="min-w-0">
        {artist.quote && (
          <blockquote className="mb-4 rounded-2xl bg-[rgba(var(--c),0.18)] p-5">
            <Quote size={22} className="text-ds-red" />
            <p className="mt-2 font-display text-xl font-bold leading-snug md:text-2xl">
              {artist.quote}
            </p>
            <footer className="mt-2 text-sm text-white/55">
              — {displayName}
            </footer>
          </blockquote>
        )}
        <div className="overflow-hidden rounded-2xl bg-white/[0.06]">
          <span className="relative block aspect-[16/9]">
            <Image
              src={artist.image}
              alt={displayName}
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              quality={90}
              className="object-cover"
              style={artist.focus ? { objectPosition: artist.focus } : undefined}
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"
            />
          </span>
          <span className="block p-4">
            {bio.length ? (
              bio.map((p, i) => (
                <span
                  key={i}
                  className="mb-3 block text-[15px] leading-relaxed text-white/80 last:mb-0"
                >
                  {p}
                </span>
              ))
            ) : (
              <span className="block text-[15px] leading-relaxed text-white/75">
                {item.current
                  ? `${displayName} colabora con Darkside UY.`
                  : item.status === "showcase"
                    ? `${displayName} está en Darkside Showcase.`
                    : `${displayName} colaboró con Darkside UY.`}{" "}
                {genres.join(", ")} desde {titleCase(artist.city)}, {country}.
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        <dl className="overflow-hidden rounded-2xl bg-white/[0.06]">
          {facts.map((f) => (
            <div
              key={f.label}
              className="flex min-h-[52px] items-center justify-between gap-4 border-b border-white/[0.06] px-4 py-2 last:border-0"
            >
              <dt className="text-sm text-white/50">{f.label}</dt>
              <dd className="text-right text-sm font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>

        {artist.members && artist.members.length > 0 && (
          <div className="rounded-2xl bg-white/[0.06] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">
              Integrantes
            </p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {artist.members.map((m) => (
                <li
                  key={m.name}
                  className="flex items-baseline justify-between gap-3 text-sm"
                >
                  <span className="font-semibold">{m.name}</span>
                  {m.role && <span className="text-white/55">{m.role}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {artist.influences && artist.influences.length > 0 && (
          <div className="rounded-2xl bg-white/[0.06] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">
              Influencias
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {artist.influences.map((x) => (
                <span
                  key={x}
                  className="rounded-full bg-white/[0.08] px-3 py-1 text-xs font-medium"
                >
                  {x}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Contratar ── */

function Booking({
  name,
  booking,
  image,
}: {
  name: string;
  booking?: string;
  image: string;
}) {
  const href = booking?.trim()
    ? booking.includes("@") && !booking.startsWith("http")
      ? `mailto:${booking.trim()}`
      : booking.trim()
    : "/#contacto";
  const external = href.startsWith("http");
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ds-red/90 via-[#7a0710] to-[#1a0306] p-5 md:px-10 md:py-9">
      <Image
        src={image}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 60rem"
        className="object-cover opacity-15 mix-blend-luminosity"
      />
      <div className="relative md:flex md:items-center md:justify-between md:gap-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-white/75">
            Shows · Festivales · Colaboraciones
          </p>
          <h2 className="mt-1 font-display text-[clamp(1.6rem,6.5vw,2.5rem)] font-bold leading-tight">
            ¿Querés a {name} en tu evento?
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-white/80">
            Escribinos y lo coordinamos desde Darkside.
          </p>
        </div>
        <a
          href={href}
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="mt-4 inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-6 text-sm font-bold text-black transition active:scale-95 md:mt-0 md:h-14 md:px-8 md:text-base md:hover:bg-white/90"
        >
          <Mail size={17} /> Contratar
        </a>
      </div>
    </div>
  );
}

/* ── Redes ── */

const SOCIALS: {
  key: "instagram" | "spotify" | "youtube" | "tiktok" | "facebook";
  label: string;
  icon: IconType;
  bg: string;
  cta: string;
}[] = [
  {
    key: "instagram",
    label: "Instagram",
    icon: FaInstagram,
    bg: "bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af]",
    cta: "Seguilo en Instagram",
  },
  {
    key: "spotify",
    label: "Spotify",
    icon: FaSpotify,
    bg: "bg-[#1DB954]",
    cta: "Escuchalo en Spotify",
  },
  {
    key: "youtube",
    label: "YouTube",
    icon: FaYoutube,
    bg: "bg-[#FF0000]",
    cta: "Sus videos",
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: FaTiktok,
    bg: "bg-black ring-1 ring-white/20",
    cta: "Sus videos cortos",
  },
  {
    key: "facebook",
    label: "Facebook",
    icon: FaFacebook,
    bg: "bg-[#1877F2]",
    cta: "Su página",
  },
];

/* "@usuario" a partir del link, cuando se puede */
function handleOf(url: string, kind: string) {
  try {
    const parts = new URL(url.trim()).pathname.split("/").filter(Boolean);
    if (kind === "instagram" && parts[0]) return `@${parts[0]}`;
    if (kind === "youtube" || kind === "tiktok") return parts.find((p) => p.startsWith("@"));
  } catch {
    /* link mal escrito: se muestra el texto genérico */
  }
  return undefined;
}

/* ── Texto ── */

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

function titleCase(s: string) {
  if (s !== s.toUpperCase()) return s;
  return s
    .toLowerCase()
    .replace(
      /(^|[\s/-])(\p{L})/gu,
      (_, sep: string, ch: string) => sep + ch.toUpperCase(),
    );
}
