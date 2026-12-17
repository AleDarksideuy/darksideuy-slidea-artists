"use client";

import { radioArtists } from "../../data/radio";
import { useFollows } from "../../lib/follows";
import { ArtistCard } from "../ui";

/* Tu biblioteca: los artistas que seguís (guardados en este navegador)
   y todos los artistas del programa */
export default function Library() {
  const { follows } = useFollows();
  const followed = follows.map((slug) => radioArtists.find((a) => a.artist.slug === slug)).filter((a) => !!a);

  return (
    <div className="px-4 pb-10 pt-6 md:px-8 md:pt-8">
      <h1 className="font-display text-2xl font-bold md:text-3xl">Tu biblioteca</h1>

      <section className="mt-6">
        <h2 className="mb-2 px-1 font-display text-lg font-bold">Artistas que seguís</h2>
        {followed.length ? (
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
            {followed.map((a) => (
              <ArtistCard key={a.artist.slug} item={a} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-white/[0.05] p-5 text-sm text-white/55">
            Todavía no seguís a nadie. Entrá al portal de un artista y tocá <strong className="text-white">Seguir</strong>: va a aparecer acá.
          </p>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-2 px-1 font-display text-lg font-bold">Artistas del programa</h2>
        <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
          {radioArtists.map((a) => (
            <ArtistCard key={a.artist.slug} item={a} />
          ))}
        </div>
      </section>
    </div>
  );
}
