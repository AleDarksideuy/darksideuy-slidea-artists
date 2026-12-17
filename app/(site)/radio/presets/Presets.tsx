"use client";

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";

import { radioArtists } from "../../data/radio";
import { usePresets } from "../../lib/presets";
import { Kicker, Led, Rail, SectionHead, StationCard } from "../ui";

/* ═══════════════════════════════════════════════════════════════
   PRESETS
   Como los botones de la radio del auto: P1 a P6 con las estaciones
   que cada persona guardó (en su navegador). Las que pasan de seis
   siguen en la lista.
   ═══════════════════════════════════════════════════════════════ */

const SLOTS = 6;

export default function Presets() {
  const { presets, togglePreset } = usePresets();
  const saved = presets.map((slug) => radioArtists.find((a) => a.artist.slug === slug)).filter((a) => !!a);
  const slots = Array.from({ length: Math.max(SLOTS, saved.length) }, (_, i) => saved[i]);

  return (
    <div className="pt-6 md:pt-10">
      <Kicker>Tus estaciones</Kicker>
      <h1 className="mt-1 font-display text-3xl font-bold uppercase leading-none md:text-5xl">Presets</h1>
      <p className="mt-3 max-w-md text-sm text-white/55">
        Guardá tus estaciones favoritas desde el portal de cada artista con <strong className="text-white">Guardar preset</strong>. Quedan en este dispositivo.
      </p>

      <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {slots.map((a, i) => (
          <li key={a?.artist.slug ?? `vacio-${i}`}>
            {a ? (
              <div className="relative flex h-full items-center gap-3 rounded-2xl border border-ds-red/40 bg-ds-red/[0.08] p-3">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                  <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] font-bold text-white/60">P{i + 1}</span>
                  <Link href={`/radio/artista/${a.artist.slug}`} className="block truncate font-display font-bold uppercase leading-tight after:absolute after:inset-0">
                    {a.displayName}
                  </Link>
                  <Led freq={a.freq} className="text-xs" />
                </span>
                <button
                  onClick={() => togglePreset(a.artist.slug)}
                  aria-label={`Quitar ${a.displayName} de tus presets`}
                  className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/50 active:bg-white/10 md:hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex h-full min-h-[4.5rem] items-center gap-3 rounded-2xl border border-dashed border-white/15 p-3 text-white/35">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 font-mono text-sm">P{i + 1}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.15em]">Libre</span>
              </div>
            )}
          </li>
        ))}
      </ol>

      <section className="mt-12">
        <SectionHead kicker={`${radioArtists.length} estaciones`} title="Todo el programa" />
        <Rail kind="station">
          {radioArtists.map((a) => (
            <StationCard key={a.artist.slug} item={a} />
          ))}
        </Rail>
      </section>
    </div>
  );
}
