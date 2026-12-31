"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FaInstagram } from "react-icons/fa";

import { CUENTAS, type Cuenta } from "../data/cuentas";
import { useReducedMotion } from "../lib/device";

/* ═══════════════════════════════════════════════════════════════
   LAS SIETE CUENTAS — EL TABLERO
   "Todo sale de Darkside", dibujado: la madre arriba y un cable a cada
   cuenta, en el orden en que se fueron sumando. Al elegir una, su cable
   se enciende desde la madre y abajo se abre su ficha: el emblema en
   grande, la historia y los accesos. Con la madre elegida se encienden
   todos. Las siete fichas ocupan el mismo lugar, así la página no salta.
   Textos y fotos: data/cuentas.ts
   ═══════════════════════════════════════════════════════════════ */

const [mother, ...children] = CUENTAS.items;
const pad = (n: number) => String(n).padStart(2, "0");

/* El cable de la madre (al centro) a una columna: baja, cruza y baja */
function Cable({ x, on }: { x: number; on: boolean }) {
  const base = "absolute bg-ds-red shadow-[0_0_10px_rgba(229,9,20,0.9)] transition-transform ease-out motion-reduce:transition-none";
  const step = (n: number) => ({ transitionDuration: on ? "180ms" : "0ms", transitionDelay: on ? `${n * 160}ms` : "0ms" });
  return (
    <>
      <span className={`${base} left-1/2 top-0 h-1/2 w-0.5 -translate-x-1/2 origin-top ${on ? "scale-y-100" : "scale-y-0"}`} style={step(0)} />
      <span
        className={`${base} top-1/2 h-0.5 -translate-y-1/2 ${x < 50 ? "origin-right" : "origin-left"} ${on ? "scale-x-100" : "scale-x-0"}`}
        style={{ left: `${Math.min(x, 50)}%`, width: `${Math.abs(x - 50)}%`, ...step(1) }}
      />
      <span
        className={`${base} top-1/2 h-1/2 w-0.5 -translate-x-1/2 origin-top ${on ? "scale-y-100" : "scale-y-0"}`}
        style={{ left: `${x}%`, ...step(2) }}
      />
    </>
  );
}

function Cables({ columns, active, className }: { columns: number; active: number; className: string }) {
  const centers = Array.from({ length: columns }, (_, c) => ((c + 0.5) / columns) * 100);
  return (
    <div aria-hidden className={`relative h-12 md:h-20 ${className}`}>
      {/* Apagados */}
      <span className="absolute left-1/2 top-0 h-1/2 w-px -translate-x-1/2 bg-white/20" />
      <span className="absolute top-1/2 h-px bg-white/20" style={{ left: `${centers[0]}%`, right: `${centers[0]}%` }} />
      {centers.map((x) => (
        <span key={x} className="absolute top-1/2 h-1/2 w-px -translate-x-1/2 bg-white/20" style={{ left: `${x}%` }} />
      ))}
      {/* Encendidos */}
      {centers.map((x, c) => (
        <Cable key={x} x={x} on={active === 0 || (active - 1) % columns === c} />
      ))}
    </div>
  );
}

function tileClass(on: boolean) {
  return `relative block w-full overflow-hidden rounded-2xl border bg-black transition duration-300 motion-reduce:transition-none ${
    on
      ? "border-ds-red shadow-[0_0_32px_rgba(229,9,20,0.45)]"
      : "border-white/12 opacity-65 group-hover:border-white/40 group-hover:opacity-100"
  }`;
}

export default function Cuentas() {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const sheet = useRef<HTMLDivElement>(null);
  const current: Cuenta = CUENTAS.items[active];

  /* En celular la ficha queda abajo del tablero: al elegir (o al pasar a la
     siguiente, con el botón al final de la ficha), se muestra desde el principio */
  const choose = (i: number) => {
    setActive(i);
    const top = sheet.current?.getBoundingClientRect().top ?? 0;
    if (window.matchMedia("(max-width: 767px)").matches && (top < 0 || top > window.innerHeight * 0.45)) {
      sheet.current?.scrollIntoView({ block: "start", behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  return (
    <section id={CUENTAS.id} className="relative px-5 pt-24 md:px-10 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-12">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ds-red-soft">{CUENTAS.kicker}</p>
            <h2 className="mt-3 font-display text-[clamp(2.6rem,11vw,6rem)] font-bold uppercase leading-[0.9]">
              {CUENTAS.title[0]}
              <br />
              {CUENTAS.title[1]}
            </h2>
          </div>
          <p className="max-w-md text-sm text-white/65 md:text-base">{CUENTAS.intro}</p>
        </header>

        {/* ── El tablero ── */}
        <div role="group" aria-label="Elegí una cuenta" className="mt-10 md:mt-16">
          <button
            type="button"
            onClick={() => choose(0)}
            aria-pressed={active === 0}
            aria-label={`@${mother.handle}, la madre`}
            className="group mx-auto block w-full max-w-[17rem] active:scale-[0.98] md:max-w-sm"
          >
            <span className={tileClass(active === 0)}>
              <span className="flex items-center text-left">
                <Image src={mother.image} alt="" width={160} height={160} sizes="160px" className="h-24 w-24 md:h-36 md:w-36" />
                <span className="min-w-0 pr-4">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-ds-red-soft">{mother.joined}</span>
                  <span className="mt-1 block font-display text-xl font-bold uppercase leading-none md:text-3xl">{mother.short}</span>
                </span>
              </span>
            </span>
          </button>

          <Cables columns={3} active={active} className="md:hidden" />
          <Cables columns={6} active={active} className="hidden md:block" />

          <div className="grid grid-cols-3 md:grid-cols-6">
            {children.map((c, n) => {
              const i = n + 1;
              const on = i === active;
              const lit = on || active === 0;
              return (
                <div key={c.handle} className="px-1 md:px-2">
                  {/* En celular el cable sigue hasta la segunda fila */}
                  {n > 2 && (
                    <span aria-hidden className={`mx-auto my-1.5 block h-5 md:hidden ${lit ? "w-0.5 bg-ds-red shadow-[0_0_10px_rgba(229,9,20,0.9)]" : "w-px bg-white/20"}`} />
                  )}
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    aria-pressed={on}
                    aria-label={`@${c.handle}`}
                    className="group block w-full text-center active:scale-[0.97]"
                  >
                    <span className={`${tileClass(on)} aspect-square`}>
                      <Image src={c.image} alt="" fill sizes="(max-width: 768px) 33vw, 180px" className="object-cover" />
                    </span>
                    <span className={`mt-2 block font-display text-[13px] font-bold leading-tight transition-colors md:text-base ${on ? "text-white" : "text-white/70"}`}>
                      {c.short}
                    </span>
                    <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] md:text-[11px] ${on ? "text-ds-red-soft" : "text-white/50"}`}>
                      {c.joined}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── La ficha de la cuenta elegida ── */}
        <div
          ref={sheet}
          className="mt-8 scroll-mt-20 overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0b0b0c] shadow-[0_30px_80px_rgba(0,0,0,0.6)] md:mt-12 md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]"
        >
          {/* El emblema, en grande y a contraluz */}
          <div className="relative h-56 overflow-hidden border-b border-white/10 bg-black md:h-auto md:min-h-[30rem] md:border-b-0 md:border-r">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,rgba(229,9,20,0.75),rgba(229,9,20,0.18)_45%,transparent_72%)]" />
            <motion.div
              key={current.handle}
              aria-hidden
              initial={reducedMotion ? false : { opacity: 0, x: 0, y: 0, scale: 1, rotate: 0, ...current.enter }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 mix-blend-screen contrast-[1.25]"
            >
              <Image src={current.image} alt="" fill sizes="(max-width: 768px) 100vw, 520px" className={`md:object-cover ${current.bleed ? "object-cover object-top" : "object-contain"}`} />
            </motion.div>
          </div>

          <div className="flex flex-col p-5 md:p-10">
            <div className="grid flex-1" aria-live="polite">
              {CUENTAS.items.map((c, i) => {
                const on = i === active;
                /* Cada bloque entra un poco después que el anterior */
                const enter = (n: number) => ({
                  className: `transition duration-500 ease-out motion-reduce:transition-none ${on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`,
                  style: { transitionDelay: on ? `${120 + n * 80}ms` : "0ms", transitionDuration: on ? undefined : "0ms" },
                });
                return (
                  <article key={c.handle} className={`col-start-1 row-start-1 ${on ? "" : "invisible"}`}>
                    <div {...enter(0)}>
                      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ds-red-soft">{c.tag}</p>
                      <div className="mt-1.5 flex items-baseline justify-between gap-4">
                        <h3 className="text-[15px] font-medium text-white/65 md:text-base">@{c.handle}</h3>
                        <span aria-hidden className="shrink-0 font-mono text-[11px] tracking-[0.12em] text-white/50">
                          {pad(i + 1)}/{pad(CUENTAS.items.length)}
                        </span>
                      </div>
                    </div>
                    <div {...enter(1)}>
                      <p className="mt-4 text-balance font-display text-[1.45rem] font-bold leading-[1.12] md:text-[2.1rem]">{c.lead}</p>
                    </div>
                    {c.stat && (
                      <div {...enter(2)}>
                        <p className="mt-5 flex flex-wrap items-baseline gap-x-3 border-l-2 border-ds-red pl-4">
                          <span className="font-display text-3xl font-bold leading-tight text-ds-red md:text-4xl">{c.stat.value}</span>
                          <span className="text-sm text-white/70">{c.stat.label}</span>
                        </p>
                      </div>
                    )}
                    <div {...enter(3)}>
                      <dl className="mt-6 grid gap-5 border-t border-white/10 pt-5 lg:grid-cols-2 lg:gap-8">
                        {c.notes.map((note) => (
                          <div key={note.label}>
                            <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">{note.label}</dt>
                            <dd className="mt-1.5 text-[15px] leading-relaxed text-white/80">{note.text}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Accesos: siempre en el mismo lugar */}
            <div className="mt-7 flex flex-wrap gap-2.5">
              <a
                href={`https://www.instagram.com/${current.handle}/`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver @${current.handle} en Instagram`}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-ds-red px-5 font-display text-xs font-bold uppercase tracking-[0.12em] transition active:scale-[0.98] md:flex-none md:px-6 md:hover:brightness-110"
              >
                <FaInstagram size={17} aria-hidden /> Ver cuenta <ArrowUpRight size={16} aria-hidden />
              </a>
              <button
                type="button"
                onClick={() => choose((active + 1) % CUENTAS.items.length)}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/20 px-5 font-display text-xs font-bold uppercase tracking-[0.12em] transition active:scale-[0.98] md:flex-none md:px-6 md:hover:border-white/50"
              >
                Siguiente <ArrowRight size={16} aria-hidden />
              </button>
              {/* Guarda su renglón en celular aunque la cuenta no tenga link */}
              {current.link ? (
                <Link
                  href={current.link.href}
                  className="flex min-h-11 w-full items-center justify-center gap-1 text-sm font-medium text-white/65 md:w-auto md:px-3 md:hover:text-white"
                >
                  {current.link.label} <ArrowRight size={15} aria-hidden />
                </Link>
              ) : (
                <span aria-hidden className="block min-h-11 w-full md:hidden" />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
