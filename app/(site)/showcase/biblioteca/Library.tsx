"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { allArtists, radioArtists, radioPlaylists, statusLabel } from "../../data/radio";
import { useLibrary } from "../../lib/library";
import { PlaylistCard, Rail, Reveal, SectionTitle } from "../ui";

/* ═══════════════════════════════════════════════════════════════
   TU BIBLIOTECA
   Los artistas que seguís (guardados en este dispositivo), las
   playlists y todos los artistas de Darkside.
   ═══════════════════════════════════════════════════════════════ */

export default function Library() {
  const { following } = useLibrary();
  const followed = following.map((slug) => allArtists.find((a) => a.artist.slug === slug)).filter((a) => !!a);
  const rest = radioArtists.filter((a) => !following.includes(a.artist.slug));

  const row = (a: (typeof radioArtists)[number]) => (
    <li key={a.artist.slug}>
      <Link href={`/showcase/artista/${a.artist.slug}`} className="flex min-h-[64px] items-center gap-3 rounded-lg py-1.5 transition active:bg-white/[0.06] md:px-2 md:hover:bg-white/[0.05]">
        <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-white/5">
          <Image src={a.artist.image} alt="" fill sizes="96px" style={a.artist.focus ? { objectPosition: a.artist.focus } : undefined} className="object-cover" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{a.displayName}</span>
          <span className="block truncate text-[13px] text-white/50">
            <span className={a.current ? "text-ds-red-soft" : ""}>{statusLabel(a.status)}</span> · {a.artist.city}
          </span>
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

      {rest.some((a) => a.current) && (
        <Reveal className="mt-10">
          <SectionTitle subtitle="Artistas que colaboran hoy con nosotros" title="Colaborando con Darkside" />
          <ul className="md:grid md:grid-cols-2 md:gap-x-6">{rest.filter((a) => a.current).map(row)}</ul>
        </Reveal>
      )}

      {rest.some((a) => a.status === "showcase") && (
        <Reveal className="mt-10">
          <SectionTitle subtitle="Artistas que promocionan su música acá" title="En Showcase" />
          <ul className="md:grid md:grid-cols-2 md:gap-x-6">{rest.filter((a) => a.status === "showcase").map(row)}</ul>
        </Reveal>
      )}

      <Reveal className="mt-10">
        <SectionTitle subtitle="Artistas que colaboraron con nosotros" title="Pasaron por Darkside" />
        <ul className="md:grid md:grid-cols-2 md:gap-x-6">{rest.filter((a) => a.status === "past").map(row)}</ul>
      </Reveal>
    </div>
  );
}
