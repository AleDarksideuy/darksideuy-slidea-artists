import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getRadioArtist, radioArtists } from "../../../data/radio";
import { ArtistJsonLd } from "../../../components/JsonLd";
import ArtistPortal from "./ArtistPortal";

/* Un portal por artista del programa, generado de antemano */
export function generateStaticParams() {
  return radioArtists.map((a) => ({ slug: a.artist.slug }));
}

export async function generateMetadata({ params }: PageProps<"/spotlight/artista/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = getRadioArtist(slug);
  if (!item) return { title: "Artista no encontrado" };
  const description =
    item.artist.description ||
    `${item.artist.category} · ${item.artist.city}, ${item.artist.country}. ${item.current ? "Colabora con Darkside" : "Pasó por Darkside"}. Escuchalo en Darkside Spotlight.`;
  return {
    title: item.displayName,
    description,
    alternates: { canonical: `/spotlight/artista/${slug}` },
    openGraph: { title: `${item.displayName} — Darkside Spotlight`, description, type: "profile", images: [item.artist.image] },
    twitter: { title: `${item.displayName} — Darkside Spotlight`, description, images: [item.artist.image] },
  };
}

export default async function ArtistPortalPage({ params }: PageProps<"/spotlight/artista/[slug]">) {
  const { slug } = await params;
  const item = getRadioArtist(slug);
  if (!item) notFound();
  return (
    <>
      <ArtistJsonLd artist={item.artist} />
      <ArtistPortal slug={slug} />
    </>
  );
}
