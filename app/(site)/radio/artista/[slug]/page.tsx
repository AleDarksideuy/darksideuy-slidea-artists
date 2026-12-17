import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getRadioArtist, radioArtists } from "../../../data/radio";
import ArtistPortal from "./ArtistPortal";

/* Un portal por artista del programa, generado de antemano */
export function generateStaticParams() {
  return radioArtists.map((a) => ({ slug: a.artist.slug }));
}

export async function generateMetadata({ params }: PageProps<"/radio/artista/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = getRadioArtist(slug);
  if (!item) return { title: "Artista no encontrado" };
  const description =
    item.artist.description || `${item.artist.category} · ${item.artist.city}, ${item.artist.country}. Escuchalo en Darkside Radio.`;
  return {
    title: item.displayName,
    description,
    alternates: { canonical: `/radio/artista/${slug}` },
    openGraph: { title: `${item.displayName} — Darkside Radio`, description, type: "profile", images: [item.artist.image] },
    twitter: { title: `${item.displayName} — Darkside Radio`, description, images: [item.artist.image] },
  };
}

export default async function ArtistPortalPage({ params }: PageProps<"/radio/artista/[slug]">) {
  const { slug } = await params;
  if (!getRadioArtist(slug)) notFound();
  return <ArtistPortal slug={slug} />;
}
