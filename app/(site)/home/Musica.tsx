"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { radioArtists, radioTracks } from "../data/radio";
import { PlayButton, TrackList } from "../spotlight/ui";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE SPOTLIGHT (HOME)
   Solo una vista previa de Darkside Spotlight y el botón para
   entrar: tres temas que ya se pueden escuchar acá mismo, las caras
   de los artistas y "Abrir Darkside Spotlight" (/spotlight). La plataforma
   completa vive en /spotlight.
   ═══════════════════════════════════════════════════════════════ */

const PREVIEW = 3;

export default function Musica() {
  const faces = radioArtists.slice(0, 6);
  const preview = radioTracks.slice(0, PREVIEW);
  const ids = radioTracks.map((t) => t.id);

  return (
    <section id="darkside-pick" className="relative px-5 pt-24 md:px-10 md:pt-36">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0b0b0c] shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
        <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          {/* ── Presentación ── */}
          <div className="relative overflow-hidden p-6 md:p-10">
            <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-ds-red/25 blur-3xl" />
            <p className="relative font-mono text-[11px] uppercase tracking-[0.25em] text-ds-red-soft">Nuevo en Darkside</p>
            <h2 className="relative mt-3 font-display text-[clamp(2.4rem,10vw,4.5rem)] font-bold uppercase leading-[0.9]">
              Darkside <span className="text-ds-red">Spotlight</span>
            </h2>
            <p className="relative mt-4 max-w-sm text-sm text-white/60">
              La vitrina de Darkside para artistas que quieren promocionar su música: sus temas, sus lanzamientos y el perfil de cada uno.
            </p>

            <div className="relative mt-6 flex items-center gap-3">
              <span className="flex -space-x-2.5">
                {faces.map((a) => (
                  <span key={a.artist.slug} className="relative h-9 w-9 overflow-hidden rounded-full border-2 border-[#0b0b0c]">
                    <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                ))}
              </span>
              <span className="text-xs text-white/50">{radioArtists.length} artistas</span>
            </div>

            <Link
              href="/spotlight"
              className="relative mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ds-red font-display text-sm font-bold uppercase tracking-[0.12em] shadow-[0_0_30px_rgba(229,9,20,0.45)] transition active:scale-[0.98] md:w-auto md:px-8 md:hover:brightness-110"
            >
              Entrar a Spotlight <ArrowRight size={18} />
            </Link>
            <Link href="#llamado-artistas" className="relative mt-3 block text-center text-sm text-white/55 md:text-left md:hover:text-white">
              ¿Sos artista? <span className="font-semibold text-white/80 underline-offset-4 md:hover:underline">Sumá tu música</span>
            </Link>
          </div>

          {/* ── Vista previa: Darkside's Pick ── */}
          <div className="border-t border-white/10 bg-white/[0.03] p-4 md:border-l md:border-t-0 md:p-8">
            <div className="flex items-center gap-3">
              <span className="relative grid h-14 w-14 shrink-0 grid-cols-2 overflow-hidden rounded-md">
                {radioTracks.slice(0, 4).map((t) => (
                  <span key={t.id} className="relative">
                    <Image src={t.cover} alt="" fill sizes="28px" className="object-cover" />
                  </span>
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-white/50">Playlist</span>
                <span className="block truncate font-display text-lg font-bold">Darkside&apos;s Pick</span>
              </span>
              <PlayButton ids={ids} label="Darkside's Pick" />
            </div>
            <div className="mt-3">
              <TrackList tracks={preview} />
            </div>
            <Link href="/spotlight" className="mt-2 flex min-h-11 items-center justify-center gap-1 text-sm font-medium text-white/60 md:hover:text-white">
              Ver los {radioTracks.length} temas en la radio <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
