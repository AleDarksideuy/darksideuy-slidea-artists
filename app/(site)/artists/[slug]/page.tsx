import { permanentRedirect } from "next/navigation";

/* La ficha del artista ahora vive en su portal de Darkside Showcase:
   los links viejos (/artists/<slug>) llevan ahí. */
export default async function ArtistPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  permanentRedirect(`/showcase/artista/${slug}`);
}
