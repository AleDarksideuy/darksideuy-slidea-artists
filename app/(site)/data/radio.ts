import { artists, type Artist, type Release } from "./artists";
import { PLAYLISTS } from "./home";
import { undergroundTracks, type Track } from "./discover";
import { spotlightArtists } from "./spotlight";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE RADIO 2.0 — DATOS DE LA PLATAFORMA
   No hay que cargar nada dos veces: la plataforma se arma sola con
   lo que ya está en el sitio.

   · Cada artista de data/artists.ts tiene su portal en
     /radio/artista/<slug>. Un artista nuevo que entra a trabajar con
     Darkside: se suma a esa lista y su portal aparece solo.
   · Sus temas salen de data/discover.ts: se reconocen por el nombre
     del artista (o de uno de sus proyectos, en "projects").
   · Sus lanzamientos: los "releases" de la ficha más los del
     Spotlight (data/spotlight.ts) con el mismo nombre.
   · Cada artista es una estación con su frecuencia FM, según su
     lugar en la lista (el que se suma, toma la siguiente libre).
   ═══════════════════════════════════════════════════════════════ */

/* "B'Reshith", "B'RESHITH" y "breshith" son el mismo nombre */
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export type RadioRelease = {
  title: string;
  type: string;
  cover?: string;
  year?: string;
  status?: Release["status"];
  spotify?: string;
  youtube?: string;
  tracks?: string[];
};

export type RadioArtist = {
  artist: Artist;
  /* Nombre como se muestra (las fichas lo tienen en mayúsculas) */
  displayName: string;
  tracks: Track[];
  releases: RadioRelease[];
  genres: string[];
  /* Frecuencia de la estación, p. ej. "94.5" */
  freq: string;
};

/* 88.1, 89.7, 91.3… hasta 105.7; después intercala (88.5, 90.1…) */
export function stationFreq(index: number) {
  const f = 88.1 + (index % 12) * 1.6 + Math.floor(index / 12) * 0.4;
  return f.toFixed(1);
}

/* "ZONNO" → "Zonno"; deja como está lo que ya trae minúsculas */
function titleCase(name: string) {
  if (name !== name.toUpperCase()) return name;
  return name
    .toLowerCase()
    .replace(/(^|[\s/-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

function yearOf(date?: string) {
  return date?.match(/\d{4}/)?.[0];
}

function buildArtist(artist: Artist, index: number): RadioArtist {
  const names = new Set([artist.name, artist.legalName, ...(artist.projects ?? []).map((p) => p.name)].map(normalize));

  const tracks = undergroundTracks.filter((t) => names.has(normalize(t.artist)));

  const releases: RadioRelease[] = (artist.releases ?? []).map((r) => ({
    title: r.title,
    type: r.type,
    cover: r.cover,
    year: yearOf(r.releaseDate),
    status: r.status,
    spotify: r.spotify,
    youtube: r.youtube,
    tracks: r.tracks,
  }));
  /* Spotlight: suma lo que la ficha no tiene, y completa links/portada */
  for (const s of spotlightArtists) {
    if (!names.has(normalize(s.artist))) continue;
    const same = releases.find((r) => normalize(r.title) === normalize(s.release));
    if (same) {
      same.spotify ||= s.spotify;
      same.youtube ||= s.youtube;
      same.cover ||= s.image;
      same.year ||= s.year;
    } else {
      releases.push({ title: s.release, type: s.type, cover: s.image, year: s.year, spotify: s.spotify, youtube: s.youtube });
    }
  }

  const genres = artist.category
    .split("/")
    .map((g) => g.trim())
    .filter(Boolean);

  return { artist, displayName: titleCase(artist.name.trim()), tracks, releases, genres, freq: stationFreq(index) };
}

export const radioArtists: RadioArtist[] = artists.map((a, i) => buildArtist(a, i));

export function getRadioArtist(slug: string) {
  return radioArtists.find((a) => a.artist.slug === slug);
}

/* De un tema a su portal (si el artista tiene uno) */
const trackToArtist = new Map<string, string>();
for (const a of radioArtists) for (const t of a.tracks) trackToArtist.set(t.id, a.artist.slug);
export const artistSlugForTrack = (trackId: string) => trackToArtist.get(trackId);

/* Todos los temas que suenan en la plataforma */
export const radioTracks = undergroundTracks;

export const freqForTrack = (trackId: string) => {
  const slug = artistSlugForTrack(trackId);
  return slug ? getRadioArtist(slug)?.freq : undefined;
};

/* ── Playlists ──
   Darkside's Pick (todos los temas), una "Frecuencia" por género con
   al menos dos temas, y las que están en preparación (data/home.ts). */
export type RadioPlaylist = {
  id: string;
  title: string;
  subtitle: string;
  tracks: Track[];
  /* En preparación: se muestra, pero todavía no suena */
  soon?: boolean;
};

const MIX_GENRES = ["Pop", "Rock", "Funk"];

export const radioPlaylists: RadioPlaylist[] = [
  { id: "darkside-pick", title: "Darkside's Pick", subtitle: "La selección de Darkside", tracks: undergroundTracks },
  ...MIX_GENRES.map((g) => ({
    id: `frecuencia-${normalize(g)}`,
    title: `Frecuencia ${g}`,
    subtitle: `Lo más ${g.toLowerCase()} de la radio`,
    tracks: undergroundTracks.filter((t) => normalize(t.genre).includes(normalize(g))),
  })).filter((p) => p.tracks.length >= 2),
  ...PLAYLISTS.items.map((p) => ({ id: normalize(p.name), title: p.name, subtitle: p.subtitle, tracks: [], soon: true })),
];

/* Lanzamientos para la portada: Spotlight, del más nuevo al más viejo */
export const latestReleases = spotlightArtists.map((s) => {
  const owner = radioArtists.find((a) => a.artist.name && normalize(a.artist.name) === normalize(s.artist));
  return { ...s, artistSlug: owner?.artist.slug };
});

/* Géneros para "Explorar": de los artistas y de los temas */
export const radioGenres = (() => {
  const count = new Map<string, number>();
  const add = (g: string) => {
    const key = g.trim();
    if (key) count.set(key, (count.get(key) ?? 0) + 1);
  };
  radioArtists.forEach((a) => a.genres.forEach(add));
  radioTracks.forEach((t) => t.genre.split("/").forEach(add));
  return [...count.keys()];
})();

/* Un artista o tema entra en un género si lo menciona */
export const matchesGenre = (text: string, genre: string) => normalize(text).includes(normalize(genre));

/* Spotify: si el link es de artista, se puede embeber su perfil */
export function spotifyEmbed(url?: string) {
  const m = url?.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(artist|album|track|playlist)\/([A-Za-z0-9]+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : undefined;
}
