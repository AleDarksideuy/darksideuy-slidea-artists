"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play, Sparkles } from "lucide-react";

import { MONTHLY, monthlyPicks } from "../data/radio";
import { useMusic } from "../music/MusicProvider";
import { Bars, useCoverVars, useQueueState } from "./ui";

/* ═══════════════════════════════════════════════════════════════
   RECOMENDACIONES DEL MES
   Lo primero que se ve al entrar a Spotlight: bien grande, con el
   color de la portada del tema destacado. Se cambia cada mes en
   data/radio.ts (MONTHLY).
   ═══════════════════════════════════════════════════════════════ */

export default function MonthlyPicks() {
  const { current, isPlaying, playQueue, toggle } = useMusic();
  const reduced = useReducedMotion();
  const ids = monthlyPicks.map((p) => p.track.id);
  const { active, playing } = useQueueState(ids);
  const [main, ...rest] = monthlyPicks;
  const vars = useCoverVars(main?.track.cover);
  if (!main) return null;

  /* Tocar un tema: arranca la lista del mes desde ese tema */
  const playPick = (id: string) => {
    if (active && current?.id === id) toggle();
    else playQueue(ids, id);
  };
  const isOn = (id: string) => active && current?.id === id;

  return (
    <motion.section
      aria-labelledby="mes-titulo"
      style={vars}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative isolate -mx-4 mt-5 overflow-hidden px-4 pb-6 pt-6 md:mx-0 md:rounded-[2rem] md:p-10"
    >
      {/* Fondo: la portada destacada, desenfocada y teñida */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image src={main.track.cover} alt="" fill sizes="100vw" className="radio-kenburns scale-125 object-cover opacity-50 blur-2xl saturate-150" />
        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(var(--c),0.55)] via-[rgba(var(--c),0.35)] to-[#0b0b0c]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(229,9,20,0.35),transparent_60%)]" />
      </div>

      <div className="md:grid md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-end md:gap-10">
        {/* ── Título y tema destacado ── (el título se mide con el ancho de
            esta columna, así nunca se corta) */}
        <div className="@container">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-ds-red px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(229,9,20,0.55)]">
            <Sparkles size={13} /> Recomendaciones del mes
          </p>
          <h2 id="mes-titulo" className="mt-3 font-display font-bold uppercase leading-[0.85] tracking-tight">
            <span className="block text-[clamp(2.5rem,16.5cqw,8.5rem)]">{MONTHLY.month}</span>
            <span className="block text-[clamp(1.6rem,7vw,3rem)] text-white/35">{MONTHLY.year}</span>
          </h2>
          <p className="mt-3 max-w-md text-[15px] text-white/75">{MONTHLY.intro}</p>

          {/* Destacado: portada grande */}
          <button
            type="button"
            onClick={() => playPick(main.track.id)}
            aria-label={isOn(main.track.id) && isPlaying ? `Pausar ${main.track.title}` : `Reproducir ${main.track.title} de ${main.track.artist}`}
            className="group mt-6 flex w-full items-center gap-4 rounded-3xl bg-black/30 p-3 text-left ring-1 ring-white/10 backdrop-blur-md transition active:scale-[0.98] md:hover:bg-black/40"
          >
            <span className="relative aspect-square w-[42%] max-w-[13rem] shrink-0 overflow-hidden rounded-2xl shadow-[0_20px_50px_rgba(var(--c),0.5),0_10px_30px_rgba(0,0,0,0.5)]">
              <Image src={main.track.cover} alt="" fill sizes="(max-width: 768px) 42vw, 13rem" className="object-cover transition duration-500 md:group-hover:scale-105" />
              <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 font-mono text-[11px] font-bold backdrop-blur">01</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">El tema del mes</span>
              <span className="mt-1 block font-display text-2xl font-bold leading-tight md:text-3xl">{main.track.title}</span>
              <span className="block truncate text-sm text-white/70">{main.track.artist}</span>
              <span className="mt-2 line-clamp-2 block text-xs text-white/55 md:text-sm">{main.note}</span>
              <span className="mt-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-lg transition md:group-hover:scale-105">
                {isOn(main.track.id) && isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
              </span>
            </span>
          </button>
        </div>

        {/* ── Los demás y escuchar todo ── */}
        <div className="mt-5 md:mt-0">
          <ol className="flex flex-col gap-1.5">
            {rest.map((p, i) => {
              const on = isOn(p.track.id);
              return (
                <li key={p.track.id}>
                  <div className={`flex items-center gap-3 rounded-2xl p-2 transition ${on ? "bg-white/15" : "bg-black/20 md:hover:bg-black/35"}`}>
                    <span className="w-7 shrink-0 text-center font-display text-xl font-bold text-white/40">{String(i + 2).padStart(2, "0")}</span>
                    <button
                      type="button"
                      onClick={() => playPick(p.track.id)}
                      aria-label={on && isPlaying ? `Pausar ${p.track.title}` : `Reproducir ${p.track.title} de ${p.track.artist}`}
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl shadow-[0_6px_18px_rgba(0,0,0,0.45)] active:scale-95"
                    >
                      <Image src={p.track.cover} alt="" fill sizes="64px" className="object-cover" />
                      <span className={`absolute inset-0 flex items-center justify-center bg-black/40 transition ${on ? "opacity-100" : "opacity-0 md:hover:opacity-100"}`}>
                        {on && isPlaying ? <Bars className="h-4 [&>span]:bg-white" /> : <Play size={20} fill="currentColor" />}
                      </span>
                    </button>
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate font-semibold ${on ? "text-ds-red-soft" : ""}`}>{p.track.title}</span>
                      {p.slug ? (
                        <Link href={`/spotlight/artista/${p.slug}`} className="block truncate text-sm text-white/65 md:hover:text-white md:hover:underline">
                          {p.track.artist}
                        </Link>
                      ) : (
                        <span className="block truncate text-sm text-white/65">{p.track.artist}</span>
                      )}
                      <span className="line-clamp-2 block text-xs text-white/45">{p.note}</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          <button
            type="button"
            onClick={() => (active ? toggle() : playQueue(ids))}
            className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ds-red font-display text-[13px] font-bold uppercase tracking-[0.06em] shadow-[0_0_30px_rgba(229,9,20,0.5)] md:text-sm md:tracking-[0.12em] transition active:scale-[0.98] md:hover:brightness-110"
          >
            {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            {playing ? "Pausar" : `Escuchar las ${monthlyPicks.length} recomendaciones`}
          </button>
        </div>
      </div>
    </motion.section>
  );
}
