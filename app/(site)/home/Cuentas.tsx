"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FaInstagram } from "react-icons/fa";

import { CUENTAS } from "../data/cuentas";

/* ═══════════════════════════════════════════════════════════════
   LAS SIETE CUENTAS
   Las siete fotos de perfil a la vista, con la madre el doble de
   ancha. Al tocar una se lee su historia al lado (abajo en celular) y
   el botón lleva a su Instagram. Las siete historias ocupan el mismo
   lugar, así la página no salta al cambiar de una a otra.
   Textos y fotos: data/cuentas.ts
   ═══════════════════════════════════════════════════════════════ */

export default function Cuentas() {
  const [active, setActive] = useState(0);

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

        <div className="mt-8 grid gap-3 md:mt-12 lg:grid-cols-[1.15fr_1fr] lg:gap-5">
          {/* ── Las siete fotos: cuatro columnas, la madre ocupa dos ── */}
          <div role="group" aria-label="Elegí una cuenta" className="grid grid-cols-4 gap-2 self-start md:gap-3">
            {CUENTAS.items.map((c, i) => {
              const on = i === active;
              const mother = i === 0;
              return (
                <button
                  key={c.handle}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={on}
                  aria-label={`@${c.handle}`}
                  className={`relative flex items-center overflow-hidden rounded-xl border bg-black text-left transition duration-300 active:scale-[0.97] motion-reduce:transition-none md:rounded-2xl ${
                    mother ? "col-span-2" : "aspect-square"
                  } ${
                    on
                      ? "border-ds-red shadow-[0_0_28px_rgba(229,9,20,0.4)]"
                      : "border-white/10 opacity-60 md:hover:border-white/40 md:hover:opacity-100"
                  }`}
                >
                  {mother ? (
                    <>
                      <span className="relative aspect-square h-full shrink-0">
                        <Image src={c.image} alt="" fill sizes="(max-width: 1024px) 25vw, 160px" className="object-cover" />
                      </span>
                      <span className="min-w-0 pr-2 font-display text-sm font-bold uppercase leading-tight md:text-xl">{c.tag}</span>
                    </>
                  ) : (
                    <Image src={c.image} alt="" fill sizes="(max-width: 1024px) 25vw, 160px" className="object-cover" />
                  )}
                </button>
              );
            })}
          </div>

          {/* ── La historia de la cuenta elegida ── */}
          <div className="grid rounded-[1.75rem] border border-white/10 bg-[#0b0b0c] p-5 md:p-8" aria-live="polite">
            {CUENTAS.items.map((c, i) => (
              <article
                key={c.handle}
                className={`col-start-1 row-start-1 flex flex-col transition-opacity duration-300 motion-reduce:transition-none ${
                  i === active ? "opacity-100" : "invisible opacity-0"
                }`}
              >
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ds-red-soft">{c.tag}</p>
                <h3 className="mt-2 font-display text-[clamp(1.1rem,5.4vw,1.9rem)] font-bold leading-tight lg:text-[1.75rem]">@{c.handle}</h3>
                <div className="mt-4 space-y-1.5 text-[15px] leading-relaxed text-white/75">
                  {c.story.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <a
                  href={`https://www.instagram.com/${c.handle}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver @${c.handle} en Instagram`}
                  className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-full bg-ds-red px-6 font-display text-xs font-bold uppercase tracking-[0.14em] transition active:scale-[0.98] md:self-start md:hover:brightness-110 lg:mt-auto"
                >
                  <FaInstagram size={17} aria-hidden /> Ver en Instagram <ArrowUpRight size={16} aria-hidden />
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
