import type { MetadataRoute } from "next";

import { artists } from "./(site)/data/artists";
import { radioArtists } from "./(site)/data/radio";
import { PRODUCT_LAUNCHED } from "./(site)/data/proximamente";
import { SITE } from "./(site)/data/site";

/* /sitemap.xml: la lista de páginas para Google. Los artistas se suman
   solos; la página de venta entra recién cuando el producto se lanza. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...artists.map((artist) => ({
      url: `${SITE.url}/artists/${artist.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${SITE.url}/spotlight`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/spotlight/postulate`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    ...radioArtists.map((a) => ({
      url: `${SITE.url}/spotlight/artista/${a.artist.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...(PRODUCT_LAUNCHED
      ? [{ url: `${SITE.url}/expediente-del-artista`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 }]
      : []),
  ];
}
