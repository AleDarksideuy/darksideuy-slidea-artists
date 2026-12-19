import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { artists } from "../../data/artists";
import ArtistProfile from "./ArtistProfile";
import { ArtistJsonLd } from "../../components/JsonLd";

type ArtistPageProps = {
  params: Promise<{ slug: string }>;
};

/* Las fichas se generan de antemano: cargan al instante */
export function generateStaticParams() {
  return artists.map((artist) => ({ slug: artist.slug }));
}

/* Título y descripción al compartir el link del artista.
   La imagen la genera opengraph-image.tsx con la foto del artista. */
export async function generateMetadata({ params }: ArtistPageProps): Promise<Metadata> {
  const { slug } = await params;
  const artist = artists.find((a) => a.slug === slug);
  if (!artist) return { title: "Artista no encontrado" };

  const description =
    artist.description ||
    `${artist.category} · ${artist.city}, ${artist.country}. ${artist.current ? "Colabora" : "Colaboró"} con Darkside UY.`;

  return {
    title: artist.name,
    description,
    alternates: { canonical: `/artists/${artist.slug}` },
    openGraph: { title: `${artist.name} — Darkside UY`, description, type: "profile" },
    twitter: { title: `${artist.name} — Darkside UY`, description },
  };
}

export default async function ArtistPage({ params }: ArtistPageProps) {
  const { slug } = await params;
  const artist = artists.find((a) => a.slug === slug);
  if (!artist) notFound();
  return (
    <>
      <ArtistJsonLd artist={artist} />
      <ArtistProfile artist={artist} />
    </>
  );
}
