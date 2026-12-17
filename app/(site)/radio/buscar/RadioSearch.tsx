"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { genreColor, latestReleases, matchesGenre, normalize, radioArtists, radioGenres, radioTracks } from "../../data/radio";
import { ArtistCard, ReleaseCard, Shelf, TrackList } from "../ui";

/* ═══════════════════════════════════════════════════════════════
   BUSCAR
   Artistas, temas y lanzamientos. Sin texto: los géneros para
   explorar. /radio/buscar?genero=Rock filtra por género.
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
        (a) => inGenre(a.artist.category) && (!q || hit(a.artist.name, a.artist.legalName, a.artist.category, a.artist.city, a.artist.country, ...(a.artist.projects ?? []).map((p) => p.name)))
      ),
      tracks: radioTracks.filter((t) => inGenre(t.genre) && (!q || hit(t.title, t.artist, t.genre))),
      releases: latestReleases.filter((r) => inGenre(r.genre ?? "") && (!q || hit(r.release, r.artist, r.genre))),
    };
  }, [q, genre]);

  const searching = q.length > 0 || !!genre;
  const empty = !results.artists.length && !results.tracks.length && !results.releases.length;

  return (
    <div className="px-4 pb-10 pt-6 md:px-8 md:pt-8">
      <label className="relative block max-w-xl">
        <span className="sr-only">Buscar en Darkside Radio</span>
        <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/50" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="¿Qué querés escuchar?"
          autoFocus
          className="h-12 w-full rounded-full border border-white/10 bg-white/[0.08] pl-12 pr-4 text-[15px] outline-none placeholder:text-white/45 focus:border-white/40 focus:bg-white/[0.12]"
        />
      </label>

      {genre && (
        <div className="mt-4 flex items-center gap-2">
          <span className="text-sm text-white/55">Género:</span>
          <button
            onClick={() => router.replace("/radio/buscar")}
            className="flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold"
            style={{ background: genreColor(genre) }}
          >
            {genre} <X size={14} />
          </button>
        </div>
      )}

      {!searching ? (
        <section className="mt-8">
          <h1 className="mb-3 font-display text-xl font-bold md:text-2xl">Explorar todo</h1>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {radioGenres.map((g) => (
              <Link
                key={g}
                href={`/radio/buscar?genero=${encodeURIComponent(g)}`}
                className="flex aspect-[16/10] items-start overflow-hidden rounded-lg p-3 font-display text-lg font-bold leading-tight transition hover:brightness-110"
                style={{ background: `linear-gradient(135deg, ${genreColor(g)}, ${genreColor(g)}66)` }}
              >
                {g}
              </Link>
            ))}
          </div>
        </section>
      ) : empty ? (
        <p className="mt-12 text-center text-white/55">
          No encontramos nada{query && <> para “{query}”</>}. Probá con otro nombre o género.
        </p>
      ) : (
        <>
          {results.tracks.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-2 px-1 font-display text-xl font-bold md:text-2xl">Temas</h2>
              <TrackList tracks={results.tracks} />
            </section>
          )}
          {results.artists.length > 0 && (
            <Shelf title="Artistas">
              {results.artists.map((a) => (
                <ArtistCard key={a.artist.slug} item={a} />
              ))}
            </Shelf>
          )}
          {results.releases.length > 0 && (
            <Shelf title="Lanzamientos">
              {results.releases.map((r) => (
                <ReleaseCard
                  key={r.id}
                  release={{ title: r.release, type: r.type, cover: r.image, year: r.year, spotify: r.spotify, youtube: r.youtube }}
                  artistName={r.artist}
                  artistSlug={r.artistSlug}
                />
              ))}
            </Shelf>
          )}
        </>
      )}
    </div>
  );
}
