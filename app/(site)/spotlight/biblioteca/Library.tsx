"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { radioArtists, radioPlaylists } from "../../data/radio";
import { useLibrary } from "../../lib/library";
import { PlaylistCard, Rail, Reveal, SectionTitle } from "../ui";

/* ═══════════════════════════════════════════════════════════════
   TU BIBLIOTECA
   Los artistas que seguís (guardados en este dispositivo), las
   playlists y todos los artistas de Darkside.
   ═══════════════════════════════════════════════════════════════ */

export default function Library() {
  const { following } = useLibrary();
  const followed = following.map((slug) => radioArtists.find((a) => a.artist.slug === slug)).filter((a) => !!a);
  const rest = radioArtists.filter((a) => !following.includes(a.artist.slug));

  const row = (a: (typeof radioArtists)[number]) => (
    <li key={a.artist.slug}>
      <Link href={`/spotlight/artista/${a.artist.slug}`} className="flex min-h-[64px] items-center gap-3 rounded-lg py-1.5 transition active:bg-white/[0.06] md:px-2 md:hover:bg-white/[0.05]">
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-white/5">
          <Image src={a.artist.avatar || a.artist.image} alt="" fill sizes="56px" className="object-cover" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{a.displayName}</span>
          <span className="block truncate text-[13px] text-white/50">Artista · {a.artist.city}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-white/30" />
      </Link>
    </li>
  );

  return (
    <div className="pt-3 md:pt-2">
      <h1 className="font-display text-[1.75rem] font-bold leading-tight md:text-4xl">Biblioteca</h1>

      <Reveal className="mt-6">
        <SectionTitle title="Siguiendo" />
        {followed.length ? (
          <ul className="md:grid md:grid-cols-2 md:gap-x-6">{followed.map(row)}</ul>
        ) : (
          <p className="rounded-xl bg-white/[0.06] p-4 text-sm text-white/60">
            Todavía no seguís a ningún artista. Entrá a su perfil y tocá <strong className="text-white">Seguir</strong>: va a aparecer acá.
          </p>
        )}
      </Reveal>

      <Reveal className="mt-10">
        <SectionTitle title="Playlists" />
        <Rail kind="square">
          {radioPlaylists.map((p) => (
            <PlaylistCard key={p.id} playlist={p} />
          ))}
        </Rail>
      </Reveal>

      <Reveal className="mt-10">
        <SectionTitle title="Todos los artistas" />
        <ul className="md:grid md:grid-cols-2 md:gap-x-6">{rest.map(row)}</ul>
      </Reveal>
    </div>
  );
}
