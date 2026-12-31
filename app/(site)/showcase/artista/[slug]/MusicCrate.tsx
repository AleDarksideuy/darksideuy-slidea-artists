"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, Sparkles, X } from "lucide-react";
import { FaApple, FaSpotify, FaYoutube } from "react-icons/fa";

import type { Track } from "../../../data/discover";
import type { RadioRelease } from "../../../data/radio";
import { useMusic } from "../../../music/MusicProvider";
import { Bars, Reveal, SectionTitle, useCoverVars } from "../../ui";

/* ═══════════════════════════════════════════════════════════════
   LA MÚSICA DEL PORTAL, CON LENGUAJE DE DARKSIDE
   · Setlist: los temas como la hoja que se pega en el escenario.
     Spotify va primero (así las escuchas suman al artista); los temas
     sin audio propio suenan acá con el reproductor de YouTube o, si no
     hay video, con el de Spotify; el audio
     propio suena dentro de Showcase. Un tema que todavía no está en
     Spotify lleva la marca "Estreno en Showcase".
   · La batea: la discografía como discos en una caja; al elegir uno,
     el vinilo sale de la funda y abajo se ven sus temas y sus links.
   ═══════════════════════════════════════════════════════════════ */

/* Un tema que sale más adelante, o que no está en Spotify ni en YouTube, es un estreno */
export function isPremiere(t: Track) {
  const future = !!t.releaseDate && new Date(`${t.releaseDate}T23:59:59-03:00`).getTime() > Date.now();
  return future || (!t.spotify?.trim() && !t.youtube?.trim());
}

/* Reproductor oficial de un tema que no tenemos en el sitio: YouTube si
   hay video (suena entero para todos), si no Spotify */
function embedOf(p: { spotify?: string; youtube?: string }) {
  const video = p.youtube?.match(/[?&]v=([\w-]+)/)?.[1];
  if (video) return { kind: "youtube" as const, src: `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0&playsinline=1` };
  const track = p.spotify?.match(/track\/(\w+)/)?.[1];
  return track ? { kind: "spotify" as const, src: `https://open.spotify.com/embed/track/${track}` } : undefined;
}

type SetlistRow = {
  key: string;
  title: string;
  duration?: string;
  spotify?: string;
  embed?: ReturnType<typeof embedOf>;
  by?: string;
  track?: Track;
};

export function Setlist({
  tracks,
  picks = [],
  release,
  artistSpotify,
  name,
}: {
  tracks: Track[];
  /* Temas elegidos en Spotify, cuando no hay temas para escuchar acá */
  picks?: { title: string; spotify?: string; youtube?: string; by?: string; duration?: string }[];
  /* Sin temas para escuchar acá: el setlist sale de las canciones de su disco */
  release?: RadioRelease;
  artistSpotify?: string;
  name: string;
}) {
  const { current, isPlaying, playQueue, toggle } = useMusic();
  const ids = tracks.map((t) => t.id);

  /* El tema abierto en su reproductor; se cierra si arranca la música del sitio */
  const [open, setOpen] = useState<string | null>(null);
  const [wasPlaying, setWasPlaying] = useState(isPlaying);
  if (wasPlaying !== isPlaying) {
    setWasPlaying(isPlaying);
    if (isPlaying) setOpen(null);
  }

  /* Primero los que suenan acá, después los elegidos en Spotify; sin
     ninguno de los dos, las canciones de su disco */
  const own: SetlistRow[] = tracks.map((t) => ({ key: t.id, title: t.title, duration: t.duration, spotify: t.spotify?.trim() || undefined, track: t, by: t.artist.toLowerCase() !== name.toLowerCase() ? t.artist : undefined }));
  const fromSpotify: SetlistRow[] = picks.map((p, i) => ({ key: `${i}-${p.title}`, title: p.title, duration: p.duration, spotify: p.spotify, embed: embedOf(p), by: p.by }));
  const rows: SetlistRow[] =
    own.length || fromSpotify.length
      ? [...own, ...fromSpotify]
      : (release?.tracks ?? []).map((title, i) => ({ key: `${i}-${title}`, title, spotify: release?.spotify }));
  if (!rows.length) return null;

  const from = picks.some((p) => p.by)
    ? "Selección de sus proyectos"
    : tracks.length
      ? null
      : picks.length
        ? picks.some((p) => p.spotify) ? "Selección de su Spotify" : "Selección de su YouTube"
      : release
        ? `Del disco “${release.title}”`
        : null;

  return (
    <div className="relative mx-auto max-w-2xl pt-3 md:rotate-[-0.6deg]">
      {/* cinta */}
      <span aria-hidden className="absolute left-6 top-0 z-10 h-6 w-20 -rotate-6 bg-white/40 shadow-sm backdrop-blur-[1px]" />
      <span aria-hidden className="absolute right-6 top-0 z-10 h-6 w-20 rotate-[5deg] bg-white/40 shadow-sm backdrop-blur-[1px]" />

      <div className="relative overflow-hidden rounded-[4px] bg-[#ece6d8] px-4 pb-5 pt-6 text-[#151515] shadow-[0_24px_50px_rgba(0,0,0,0.55)] md:px-7">
        {/* textura del papel */}
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,255,255,0.55),transparent_45%),radial-gradient(circle_at_90%_90%,rgba(120,90,40,0.12),transparent_50%)]" />

        <div className="relative flex items-end justify-between gap-3 border-b-2 border-[#151515] pb-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#151515]/55">Darkside Showcase</p>
            <p className="font-display text-[2.1rem] font-black uppercase leading-none tracking-tight">Setlist</p>
          </div>
          <p className="truncate text-right font-mono text-[11px] uppercase tracking-wider text-[#151515]/65">{name}</p>
        </div>
        {from && <p className="relative mt-2 font-mono text-[11px] uppercase tracking-wider text-[#151515]/55">{from}</p>}

        <ol className="relative mt-1">
          {rows.map((r, i) => {
            const isOpen = !!r.embed && open === r.key;
            const isCurrent = isOpen || (!!r.track && current?.id === r.track.id);
            const active = isOpen || (isCurrent && isPlaying);
            const premiere = r.track ? isPremiere(r.track) : false;
            const play = r.track
              ? () => (isCurrent ? toggle() : playQueue(ids, r.track!.id))
              : r.embed
                ? () => {
                    if (isPlaying) toggle();
                    setOpen(isOpen ? null : r.key);
                  }
                : undefined;
            const action = isOpen ? "Cerrar" : active ? "Pausar" : "Escuchar";
            return (
              <li key={r.key} className="border-b border-dashed border-[#151515]/25 py-1.5">
               <div className="flex min-h-[44px] items-center gap-3">
                <span className="w-7 shrink-0 font-mono text-sm tabular-nums text-[#151515]/45">{String(i + 1).padStart(2, "0")}</span>

                <button
                  type="button"
                  onClick={play}
                  disabled={!play}
                  aria-label={play ? `${action} ${r.title}` : r.title}
                  className="group min-w-0 flex-1 text-left disabled:cursor-default"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`line-clamp-2 font-display text-[1.05rem] font-bold uppercase leading-tight tracking-tight md:text-[1.2rem] ${
                        isCurrent ? "text-ds-red underline decoration-ds-red decoration-[3px] underline-offset-4" : play ? "md:group-hover:underline md:group-hover:decoration-2 md:group-hover:underline-offset-4" : ""
                      }`}
                    >
                      {r.title}
                    </span>
                    {isCurrent && isPlaying && <Bars className="[&>span]:bg-ds-red" />}
                  </span>
                  {r.by && (
                    <span className="mt-0.5 block truncate font-mono text-[11px] uppercase tracking-wider text-[#151515]/55">{r.by}</span>
                  )}
                  {premiere && (
                    <span className="mt-1 inline-block -rotate-2 border-2 border-ds-red px-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ds-red">
                      Estreno en Showcase
                    </span>
                  )}
                </button>

                {r.duration && <span className="hidden shrink-0 font-mono text-xs tabular-nums text-[#151515]/55 sm:block">{r.duration}</span>}

                {r.spotify && (
                  <a
                    href={r.spotify}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Escuchar ${r.title} en Spotify`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#151515] text-[#1DB954] transition active:scale-90 md:hover:scale-105"
                  >
                    <FaSpotify size={18} />
                  </a>
                )}
                {play && (
                  <button
                    type="button"
                    onClick={play}
                    aria-label={`${action} ${r.title} acá`}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition active:scale-90 md:hover:scale-105 ${
                      isCurrent ? "bg-ds-red text-white" : "bg-[#151515]/10 text-[#151515]"
                    }`}
                  >
                    {isOpen ? <X size={18} /> : active ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-[1px]" />}
                  </button>
                )}
               </div>
               {isOpen && r.embed && (
                 <iframe
                   title={`${r.title} — ${name}`}
                   src={r.embed.src}
                   allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                   allowFullScreen
                   className={`mb-2 mt-1 block w-full rounded-xl border-0 bg-[#151515] ${r.embed.kind === "youtube" ? "aspect-video" : "h-[152px]"}`}
                 />
               )}
              </li>
            );
          })}
        </ol>

        {artistSpotify && (
          <a
            href={artistSpotify}
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#1DB954] text-[15px] font-bold text-black transition active:scale-[0.98] md:hover:brightness-110"
          >
            <FaSpotify size={20} /> Seguir a {name} en Spotify
          </a>
        )}
        <p className="relative mt-2 text-center font-mono text-[10px] uppercase tracking-wider text-[#151515]/50">
          {!rows.some((r) => r.spotify) ? "El play suena acá" : rows.some((r) => r.track || r.embed) ? "El play suena acá · el verde abre Spotify" : "Cada tema abre en Spotify"}
        </p>
      </div>
    </div>
  );
}

/* ── La batea ── */

export function Batea({ releases }: { releases: RadioRelease[] }) {
  const [picked, setPicked] = useState(0);
  const release = releases[picked];
  return (
    <Reveal className="mt-12">
      <SectionTitle subtitle="Discografía" title="La batea" />
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 pt-1 md:mx-0 md:flex-wrap md:gap-5 md:overflow-visible md:px-0">
        {releases.map((r, i) => (
          <Record key={r.title} release={r} active={i === picked} onPick={() => setPicked(i)} />
        ))}
      </div>
      <AnimatePresence mode="wait">
        {release && <RecordPanel key={release.title} release={release} />}
      </AnimatePresence>
    </Reveal>
  );
}

function Record({ release, active, onPick }: { release: RadioRelease; active: boolean; onPick: () => void }) {
  const vars = useCoverVars(release.cover);
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={active}
      aria-label={`${release.title}${release.year ? `, ${release.year}` : ""}`}
      style={vars}
      className="group relative w-[44%] shrink-0 snap-start text-left sm:w-[30%] md:w-[190px]"
    >
      <span className="relative block aspect-[1.39/1]">
        {/* el vinilo */}
        <span
          aria-hidden
          className={`absolute left-0 top-[3%] block aspect-square w-[66%] rounded-full shadow-[0_8px_22px_rgba(0,0,0,0.7)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            active ? "translate-x-[54%]" : "translate-x-[22%] md:group-hover:translate-x-[34%]"
          }`}
        >
          <span
            className={`absolute inset-0 rounded-full bg-[repeating-radial-gradient(circle_at_center,#0c0c0d_0_1px,#2c2c30_1px_2.5px)] ring-1 ring-white/15 ${
              active ? "animate-[spin_5s_linear_infinite] motion-reduce:animate-none" : ""
            }`}
          >
            <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent_0deg,rgba(255,255,255,0.22)_40deg,transparent_80deg,transparent_200deg,rgba(255,255,255,0.16)_230deg,transparent_270deg)]" />
            <span className="absolute left-1/2 top-1/2 block h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[rgb(var(--c))]">
              {release.cover && <Image src={release.cover} alt="" fill sizes="60px" className="object-cover" />}
              <span className="absolute left-1/2 top-1/2 h-[14%] w-[14%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0b0b0c]" />
            </span>
          </span>
        </span>
        {/* la funda */}
        <span
          className={`absolute left-0 top-0 block aspect-square w-[72%] overflow-hidden rounded-[6px] bg-white/5 shadow-[0_10px_24px_rgba(0,0,0,0.55)] transition duration-300 ${
            active ? "ring-2 ring-ds-red ring-offset-2 ring-offset-[#0b0b0c]" : "md:group-hover:-translate-y-1"
          }`}
        >
          {release.cover && <Image src={release.cover} alt="" fill sizes="(max-width: 768px) 36vw, 150px" className="object-cover" />}
          <span className="absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-black/35 to-transparent" />
          {release.status && release.status !== "Lanzado" && (
            <span className="absolute left-1.5 top-1.5 rounded bg-ds-red px-1.5 py-0.5 text-[10px] font-bold uppercase">{release.status}</span>
          )}
        </span>
      </span>
      <span className={`mt-1.5 block truncate pr-[28%] text-sm font-semibold ${active ? "text-white" : "text-white/75"}`}>{release.title}</span>
      <span className="block truncate pr-[28%] text-xs text-white/45">{[release.type, release.year].filter(Boolean).join(" · ")}</span>
    </button>
  );
}

function RecordPanel({ release }: { release: RadioRelease }) {
  const vars = useCoverVars(release.cover);
  const links = (
    [
      [release.presave, "Pre-save", Sparkles, "bg-ds-red text-white"],
      [release.spotify, "Spotify", FaSpotify, "bg-[#1DB954] text-black"],
      [release.youtube, "YouTube", FaYoutube, "bg-white/10 text-white"],
      [release.appleMusic, "Apple Music", FaApple, "bg-white/10 text-white"],
    ] as const
  ).filter(([href]) => href);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={vars}
      className="mt-3 rounded-2xl bg-[rgba(var(--c),0.16)] p-4 md:p-5"
    >
      <p className="font-mono text-[11px] uppercase tracking-wider text-white/55">
        {[release.type, release.date || release.year].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-0.5 font-display text-2xl font-bold leading-tight">{release.title}</p>
      {release.description && <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-white/70">{release.description}</p>}
      {release.tracks && release.tracks.length > 0 && (
        <ol className="mt-3 grid gap-x-6 sm:grid-cols-2">
          {release.tracks.map((t, i) => (
            <li key={`${i}-${t}`} className="flex min-h-[36px] items-center gap-3 border-t border-white/[0.07] text-sm">
              <span className="w-5 text-right font-mono text-xs tabular-nums text-white/40">{i + 1}</span>
              <span className="truncate">{t}</span>
            </li>
          ))}
        </ol>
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
    </motion.div>
  );
}
