import { artists, type Artist, type Release } from "./artists";
import { PLAYLISTS } from "./home";
import { undergroundTracks, type Track } from "./discover";
import { spotlightArtists } from "./spotlight";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE SPOTLIGHT — DATOS DE LA PLATAFORMA
   No hay que cargar nada dos veces: la plataforma se arma sola con
   lo que ya está en el sitio.

   · Cada artista de data/artists.ts tiene su portal en
     /spotlight/artista/<slug>. Un artista nuevo que empieza a colaborar con
     Darkside: se suma a esa lista y su portal aparece solo.
   · Sus temas salen de data/discover.ts: se reconocen por el nombre
     del artista (o de uno de sus proyectos, en "projects").
   · Sus lanzamientos: los "releases" de la ficha más los del
     Spotlight (data/spotlight.ts) con el mismo nombre.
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
  appleMusic?: string;
  presave?: string;
  date?: string;
  description?: string;
  tracks?: string[];
};

export type ArtistStatus = "current" | "spotlight" | "past";

export type RadioArtist = {
  artist: Artist;
  /* Nombre como se muestra (las fichas lo tienen en mayúsculas) */
  displayName: string;
  tracks: Track[];
  releases: RadioRelease[];
  genres: string[];
  /* colabora hoy con Darkside */
  current: boolean;
  /* current: colabora hoy · spotlight: promociona su música acá · past: pasó por Darkside */
  status: ArtistStatus;
};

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

function buildArtist(artist: Artist): RadioArtist {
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
    appleMusic: r.appleMusic,
    presave: r.presave,
    date: r.releaseDate,
    description: r.description,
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

  const status: ArtistStatus = artist.current ? "current" : artist.spotlight ? "spotlight" : "past";
  return { artist, displayName: titleCase(artist.name.trim()), tracks, releases, genres, current: status === "current", status };
}

/* Primero los que colaboran hoy, después los de Spotlight y al final los que pasaron */
const ORDER: Record<ArtistStatus, number> = { current: 0, spotlight: 1, past: 2 };
export const radioArtists: RadioArtist[] = artists.map(buildArtist).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
export const currentArtists = radioArtists.filter((a) => a.current);
export const inSpotlight = radioArtists.filter((a) => a.status === "spotlight");
export const pastArtists = radioArtists.filter((a) => a.status === "past");

/* Cómo se nombra la relación con Darkside */
const STATUS_LABEL: Record<ArtistStatus, string> = {
  current: "Colabora con Darkside",
  spotlight: "En Spotlight",
  past: "Pasó por Darkside",
};
export const statusLabel = (status: ArtistStatus) => STATUS_LABEL[status];

export function getRadioArtist(slug: string) {
  return radioArtists.find((a) => a.artist.slug === slug);
}

/* De un tema a su portal (si el artista tiene uno) */
const trackToArtist = new Map<string, string>();
for (const a of radioArtists) for (const t of a.tracks) trackToArtist.set(t.id, a.artist.slug);
export const artistSlugForTrack = (trackId: string) => trackToArtist.get(trackId);

/* Todos los temas que suenan en la plataforma */
export const radioTracks = undergroundTracks;

/* ── Playlists ──
   Darkside's Pick (todos los temas), una "Spotlight" por género con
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
    id: `spotlight-${normalize(g)}`,
    title: `Spotlight ${g}`,
    subtitle: `Lo más ${g.toLowerCase()} de los artistas Darkside`,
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

/* YouTube: video o playlist que se puede embeber (no canales) */
export function youtubeEmbed(url?: string) {
  if (!url) return undefined;
  const list = url.match(/[?&]list=([\w-]+)/)?.[1];
  if (list) return `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`;
  const id = url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
}

/* ── Recomendaciones del mes ──
   La sección grande de arriba de Spotlight. Para el mes siguiente:
   cambiar "month" y "picks" (el id de cada tema está en data/discover.ts;
   el primero es el destacado). "note" es una línea de por qué lo
   recomendamos. */
export const MONTHLY = {
  month: "Diciembre",
  year: 2026,
  intro: "Lo que más sonó en Darkside este mes. Cuatro artistas para descubrir.",
  picks: [
    { track: "zonno-06", note: "Funk para arrancar el verano: groove de principio a fin." },
    { track: "lupretinia-04", note: "Dreampop para bajar un cambio." },
    { track: "los-espejos-07", note: "Rock de guitarras, directo y sin vueltas." },
    { track: "johann-heyss-09", note: "Techno para cerrar la noche." },
  ],
};

export const monthlyPicks = MONTHLY.picks
  .map((p) => {
    const track = undergroundTracks.find((t) => t.id === p.track);
    return track ? { track, note: p.note, slug: artistSlugForTrack(track.id) } : null;
  })
  .filter((p): p is { track: Track; note: string; slug: string | undefined } => p !== null);
