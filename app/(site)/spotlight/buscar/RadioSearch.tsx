"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { latestReleases, matchesGenre, normalize, radioArtists, radioGenres, radioTracks } from "../../data/radio";
import { ArtistCircle, Rail, ReleaseCard, Reveal, SectionTitle, TrackList } from "../ui";

/* ═══════════════════════════════════════════════════════════════
   BUSCAR
   Artistas, temas y lanzamientos. Sin texto: las categorías por
   género. /spotlight/buscar?genero=Rock filtra por género.
   ═══════════════════════════════════════════════════════════════ */

/* Tonos de Darkside para las categorías (del rojo al bordó y grises) */
const TONES = ["#E50914", "#8E1B2C", "#B4233A", "#5B1220", "#3A3A40", "#C2410C", "#7F1D1D", "#52525B"];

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
  /* Una portada para cada categoría */
  const coverFor = (g: string) => radioTracks.find((t) => matchesGenre(t.genre, g))?.cover ?? radioArtists.find((a) => matchesGenre(a.artist.category, g))?.artist.avatar;

  return (
    <div className="pt-3 md:pt-2">
      <h1 className="font-display text-[1.75rem] font-bold leading-tight md:text-4xl">Buscar</h1>
      <label className="relative mt-4 block max-w-2xl">
        <span className="sr-only">Buscar en Darkside Spotlight</span>
        <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/60" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Artistas, temas o géneros"
          enterKeyHint="search"
          className="h-12 w-full rounded-xl bg-white pl-12 pr-4 text-[16px] text-black outline-none placeholder:text-black/50 focus:ring-2 focus:ring-ds-red"
        />
      </label>

      {genre && (
        <div className="mt-4 flex items-center gap-2">
          <button onClick={() => router.replace("/spotlight/buscar")} className="flex min-h-9 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-black">
            {genre} <X size={15} />
          </button>
        </div>
      )}

      {!searching ? (
        <Reveal className="mt-8">
          <SectionTitle title="Explorar géneros" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {radioGenres.map((g, i) => {
              const cover = coverFor(g);
              return (
                <Link
                  key={g}
                  href={`/spotlight/buscar?genero=${encodeURIComponent(g)}`}
                  className="group relative aspect-[16/10] overflow-hidden rounded-2xl p-3 shadow-[0_10px_30px_rgba(0,0,0,0.35)] transition duration-300 active:scale-[0.97] md:hover:-translate-y-1"
                  style={{ background: TONES[i % TONES.length] }}
                >
                  <span className="relative z-10 font-display text-lg font-bold leading-tight">{g}</span>
                  {cover && (
                    <span className="absolute -bottom-2 -right-4 aspect-square h-[70%] w-auto rotate-[22deg] overflow-hidden rounded-md shadow-[0_6px_20px_rgba(0,0,0,0.5)] transition duration-500 md:group-hover:rotate-[14deg] md:group-hover:scale-110">
                      <Image src={cover} alt="" fill sizes="90px" className="object-cover" />
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </Reveal>
      ) : empty ? (
        <p className="mt-14 text-center text-white/55">
          No encontramos nada{query && <> para “{query}”</>}. Probá con otro nombre o género.
        </p>
      ) : (
        <>
          {results.tracks.length > 0 && (
            <Reveal className="mt-8">
              <SectionTitle title="Temas" />
              <TrackList tracks={results.tracks} />
            </Reveal>
          )}
          {results.artists.length > 0 && (
            <Reveal className="mt-10">
              <SectionTitle title="Artistas" />
              <Rail kind="circle">
                {results.artists.map((a) => (
                  <ArtistCircle key={a.artist.slug} item={a} />
                ))}
              </Rail>
            </Reveal>
          )}
          {results.releases.length > 0 && (
            <Reveal className="mt-10">
              <SectionTitle title="Lanzamientos" />
              <Rail kind="square">
                {results.releases.map((r) => (
                  <ReleaseCard
                    key={r.id}
                    release={{ title: r.release, type: r.type, cover: r.image, year: r.year, spotify: r.spotify, youtube: r.youtube }}
                    artistName={r.artist}
                    artistSlug={r.artistSlug}
                  />
                ))}
              </Rail>
            </Reveal>
          )}
        </>
      )}
    </div>
  );
}
