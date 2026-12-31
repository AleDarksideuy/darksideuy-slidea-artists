import { artists, type Artist, type Release } from "./artists";
import { PLAYLISTS } from "./home";
import { undergroundTracks, type Track } from "./discover";
import { showcaseArtists } from "./showcase";

/* ═══════════════════════════════════════════════════════════════
   DARKSIDE SHOWCASE — DATOS DE LA PLATAFORMA
   No hay que cargar nada dos veces: la plataforma se arma sola con
   lo que ya está en el sitio.

   · Cada artista de data/artists.ts tiene su portal en
     /showcase/artista/<slug>. Un artista nuevo que empieza a colaborar con
     Darkside: se suma a esa lista y su portal aparece solo.
   · Sus temas salen de data/discover.ts: se reconocen por el nombre
     del artista (o de uno de sus proyectos, en "projects").
   · Sus lanzamientos: los "releases" de la ficha más los del
     Showcase (data/showcase.ts) con el mismo nombre.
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

export type ArtistStatus = "current" | "showcase" | "past";

export type RadioArtist = {
  artist: Artist;
  /* Nombre como se muestra (las fichas lo tienen en mayúsculas) */
  displayName: string;
  tracks: Track[];
  releases: RadioRelease[];
  genres: string[];
  /* colabora hoy con Darkside */
  current: boolean;
  /* current: colabora hoy · showcase: promociona su música acá · past: pasó por Darkside */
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
  /* Showcase: suma lo que la ficha no tiene, y completa links/portada */
  for (const s of showcaseArtists) {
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

  const status: ArtistStatus = artist.current ? "current" : artist.showcase ? "showcase" : "past";
  return { artist, /* los de Showcase, tal como lo pidieron en el formulario */ displayName: artist.showcase ? artist.name : titleCase(artist.name.trim()), tracks, releases, genres, current: status === "current", status };
}

/* Primero los que colaboran hoy, después los de Showcase y al final los que pasaron */
const ORDER: Record<ArtistStatus, number> = { current: 0, showcase: 1, past: 2 };
/* Todos los que tienen portal, estén o no a la vista en Showcase */
export const allArtists: RadioArtist[] = artists.map(buildArtist).sort((a, b) => ORDER[a.status] - ORDER[b.status]);

/* De los que pasaron por Darkside, solo estos se muestran en Showcase. Los demás
   conservan su portal (se llega desde "Pasaron por Darkside", en la home), pero
   no salen en Showcase: ni ellos, ni sus temas, ni sus lanzamientos.
   Para volver a mostrar a uno: sumar su slug acá. */
const PAST_IN_SHOWCASE = new Set(["martin-arbelo"]);
const isListed = (a: RadioArtist) => a.status !== "past" || PAST_IN_SHOWCASE.has(a.artist.slug);

/* Los que se ven en Showcase */
export const radioArtists = allArtists.filter(isListed);
export const currentArtists = radioArtists.filter((a) => a.current);
export const inShowcase = radioArtists.filter((a) => a.status === "showcase");
export const pastArtists = radioArtists.filter((a) => a.status === "past");

/* Cómo se nombra la relación con Darkside */
const STATUS_LABEL: Record<ArtistStatus, string> = {
  current: "Colabora con Darkside",
  showcase: "En Showcase",
  past: "Pasó por Darkside",
};
export const statusLabel = (status: ArtistStatus) => STATUS_LABEL[status];

export function getRadioArtist(slug: string) {
  return allArtists.find((a) => a.artist.slug === slug);
}

/* De un tema a su portal (si el artista tiene uno) */
const trackToArtist = new Map<string, string>();
for (const a of allArtists) for (const t of a.tracks) trackToArtist.set(t.id, a.artist.slug);
export const artistSlugForTrack = (trackId: string) => trackToArtist.get(trackId);

/* Los temas que suenan en Showcase: todos menos los de artistas que no se muestran */
const hiddenTracks = new Set(allArtists.filter((a) => !isListed(a)).flatMap((a) => a.tracks.map((t) => t.id)));
export const radioTracks = undergroundTracks.filter((t) => !hiddenTracks.has(t.id));

/* ── Playlists ──
   Darkside's Pick (todos los temas), una "Showcase" por género con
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
  { id: "darkside-pick", title: "Darkside's Pick", subtitle: "La selección de Darkside", tracks: radioTracks },
  ...MIX_GENRES.map((g) => ({
    id: `showcase-${normalize(g)}`,
    title: `Showcase ${g}`,
    subtitle: `Lo más ${g.toLowerCase()} de los artistas Darkside`,
    tracks: radioTracks.filter((t) => normalize(t.genre).includes(normalize(g))),
  })).filter((p) => p.tracks.length >= 2),
  ...PLAYLISTS.items.map((p) => ({ id: normalize(p.name), title: p.name, subtitle: p.subtitle, tracks: [], soon: true })),
];

/* Lanzamientos para la portada: los ya publicados de los artistas que se ven
   en Showcase, del más nuevo al más viejo */
const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/* "Diciembre 2026" → 202612 */
const dateOrder = (date?: string) =>
  Number(yearOf(date) ?? 0) * 100 + MONTHS.findIndex((m) => date?.toLowerCase().includes(m)) + 1;

export const latestReleases = radioArtists
  .flatMap((a) =>
    a.releases
      .filter((r) => r.cover && (!r.status || r.status === "Lanzado"))
      .map((r) => ({
        id: `${a.artist.slug}-${normalize(r.title)}`,
        artist: a.displayName,
        artistSlug: a.artist.slug,
        release: r.title,
        type: r.type,
        year: r.year,
        genre: a.artist.category,
        image: r.cover,
        spotify: r.spotify,
        youtube: r.youtube,
        order: dateOrder(r.date ?? r.year),
      }))
  )
  .sort((a, b) => b.order - a.order);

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
   La sección grande de arriba de Showcase. Para el mes siguiente:
   cambiar "month" y "picks" (el id de cada tema está en data/discover.ts;
   el primero es el destacado). "note" es una línea de por qué lo
   recomendamos. */
export const MONTHLY = {
  month: "Enero",
  year: 2027,
  intro: "Cuatro artistas para arrancar el año, elegidos por Darkside.",
  picks: [
    { track: "hedone-01", note: "Indie rock progresivo desde Buenos Aires, de su EP “Ecos de un éxtasis”." },
    { track: "maleva-01", note: "Un minuto de adelanto: el tema completo sale el 10 de enero." },
    { track: "lucio-01", note: "Pop desde Montevideo, con buena energía para el verano." },
    { track: "amys-band-12", note: "El nombre lo dice todo para empezar el año." },
  ],
};

export const monthlyPicks = MONTHLY.picks
  .map((p) => {
    const track = undergroundTracks.find((t) => t.id === p.track);
    return track ? { track, note: p.note, slug: artistSlugForTrack(track.id) } : null;
  })
  .filter((p): p is { track: Track; note: string; slug: string | undefined } => p !== null);
