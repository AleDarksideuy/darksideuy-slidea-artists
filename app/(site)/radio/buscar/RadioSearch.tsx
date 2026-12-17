"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { latestReleases, matchesGenre, normalize, radioArtists, radioGenres, radioTracks } from "../../data/radio";
import { Kicker, Rail, ReleaseCard, SectionHead, StationCard, TrackList } from "../ui";

/* ═══════════════════════════════════════════════════════════════
   BUSCAR SEÑAL
   Estaciones (artistas), temas y lanzamientos. Sin texto: los
   géneros. /radio/buscar?genero=Rock filtra por género.
   ═══════════════════════════════════════════════════════════════ */

export default function RadioSearch() {
  const params = useSearchParams();
  const router = useRouter();
  const genre = params.get("genero");
  const [query, setQuery] = useState(params.get("q") ?? "");

  const q = normalize(query);
  const results = useMemo(() => {
    const hit = (...texts: (string | undefined)[]) => texts.some((t) => t && normalize(t).includes(q));
    const inGenre = (text: string) => !genre || matchesGenre(text, genre);
    return {
      artists: radioArtists.filter(
        (a) =>
          inGenre(a.artist.category) &&
          (!q || hit(a.artist.name, a.artist.legalName, a.artist.category, a.artist.city, a.artist.country, a.freq, ...(a.artist.projects ?? []).map((p) => p.name)))
      ),
      tracks: radioTracks.filter((t) => inGenre(t.genre) && (!q || hit(t.title, t.artist, t.genre))),
      releases: latestReleases.filter((r) => inGenre(r.genre ?? "") && (!q || hit(r.release, r.artist, r.genre))),
    };
  }, [q, genre]);

  const searching = q.length > 0 || !!genre;
  const empty = !results.artists.length && !results.tracks.length && !results.releases.length;

  return (
    <div className="pt-6 md:pt-10">
      <Kicker>Buscar señal</Kicker>
      <label className="relative mt-2 block">
        <span className="sr-only">Buscar en Darkside Radio</span>
        <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ds-red-soft" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Artista, tema, género o frecuencia"
          enterKeyHint="search"
          className="h-14 w-full rounded-2xl border border-ds-red/25 bg-black/70 pl-12 pr-4 font-mono text-[15px] text-white shadow-[inset_0_0_30px_rgba(229,9,20,0.1)] outline-none placeholder:text-white/35 focus:border-ds-red/70"
        />
      </label>

      {genre && (
        <div className="mt-4 flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.15em] text-white/50">Género</span>
          <button
            onClick={() => router.replace("/radio/buscar")}
            className="flex min-h-9 items-center gap-1.5 rounded-full bg-ds-red px-3 font-mono text-xs uppercase tracking-[0.12em]"
          >
            {genre} <X size={14} />
          </button>
        </div>
      )}

      {!searching ? (
        <section className="mt-10">
          <SectionHead kicker="Explorar" title="Por género" />
          <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
            {radioGenres.map((g) => {
              const n = radioArtists.filter((a) => matchesGenre(a.artist.category, g)).length + radioTracks.filter((t) => matchesGenre(t.genre, g)).length;
              return (
                <li key={g}>
                  <Link href={`/radio/buscar?genero=${encodeURIComponent(g)}`} className="flex min-h-[56px] items-center justify-between gap-3 px-1 transition md:hover:bg-white/[0.04]">
                    <span className="font-display text-lg font-bold uppercase">{g}</span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/40">{n} en Darkside</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : empty ? (
        <p className="mt-14 text-center font-mono text-sm uppercase tracking-[0.15em] text-white/45">
          Sin señal{query && <> para “{query}”</>}. Probá con otro nombre o género.
        </p>
      ) : (
        <>
          {results.artists.length > 0 && (
            <section className="mt-10">
              <SectionHead kicker={`${results.artists.length} encontradas`} title="Estaciones" />
              <Rail kind="station">
                {results.artists.map((a) => (
                  <StationCard key={a.artist.slug} item={a} />
                ))}
              </Rail>
            </section>
          )}
          {results.tracks.length > 0 && (
            <section className="mt-10">
              <SectionHead kicker={`${results.tracks.length} encontrados`} title="Temas" />
              <TrackList tracks={results.tracks} />
            </section>
          )}
          {results.releases.length > 0 && (
            <section className="mt-10">
              <SectionHead kicker="Spotlight" title="Lanzamientos" />
              <Rail kind="release">
                {results.releases.map((r) => (
                  <ReleaseCard
                    key={r.id}
                    release={{ title: r.release, type: r.type, cover: r.image, year: r.year, spotify: r.spotify, youtube: r.youtube }}
                    artistName={r.artist}
                    artistSlug={r.artistSlug}
                  />
                ))}
              </Rail>
            </section>
          )}
        </>
      )}
    </div>
  );
}
