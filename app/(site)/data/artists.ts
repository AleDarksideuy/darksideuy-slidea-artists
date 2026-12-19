export interface Project {
  name: string;

  image?: string;

  description?: string;

  genre?: string;

  country?: string;

  city?: string;

  year?: string;

  instagram?: string;

  facebook?: string;

  youtube?: string;

  spotify?: string;
}

export interface Release {
  title: string;

  type: "Single" | "EP" | "Album" | "Live Session" | "Live Show";

  status:
    | "Lanzado"
    | "Próximamente"
    | "Grabación"
    | "Mezcla"
    | "Masterización";

  cover?: string;

  description?: string;

  releaseDate?: string;

  spotify?: string;

  youtube?: string;

  appleMusic?: string;

  soundcloud?: string;

  presave?: string;

  tracks?: string[];
}

export interface Artist {
  
  slug: string;
  name: string;
  legalName: string;
  country: string;
  countryCode: string;
  city: string;
  category: string;
  description: string;
  image: string;
  avatar: string;

    heroVideo?: string;

  instagram?: string;
  facebook?: string;
  youtube?: string;
  spotify?: string;

    youtubePlaylist?: string;

    latestDates?: {
  title: string;
  date: string;
  location: string;
  description: string;
}[];

  projects?: Project[];
  
  releases?: Release[];

  /* ── Portal en Darkside Spotlight (todo opcional) ──
     Lo que se cargue acá aparece en /spotlight/artista/<slug>; lo que
     no, no se muestra (no se inventa nada).
     bio          párrafos de la biografía (si falta, se usa "description")
     quote        una frase del artista, va destacada
     members      integrantes de la banda: { name, role }
     influences   artistas o estilos que lo inspiran
     since        desde cuándo hace música, ej. "2018"
     booking      contacto para contrataciones (mail o link); si falta,
                  el botón lleva al formulario de contacto de Darkside */

  /* true = colabora HOY con Darkside. Los demás se muestran como
     "Pasó por Darkside" (colaboraron con la productora, ya no). Cuando un
     artista empieza o deja de colaborar con Darkside, se cambia solo esto. */
  current?: boolean;

  /* Hasta 3 publicaciones o reels de Instagram para su portal (links
     públicos, el primero va destacado como "Lo último"). Se eligen a mano. */
  instagramPosts?: string[];

  /* Temas de Spotify para su Setlist cuando no tiene temas subidos a
     Spotlight (por ejemplo, de sus distintos proyectos). "by" = el
     proyecto o artista que lo firma, si no es él. */
  spotifyPicks?: { title: string; spotify: string; by?: string; duration?: string }[];
  bio?: string[];
  quote?: string;
  members?: { name: string; role?: string }[];
  influences?: string[];
  since?: string;
  booking?: string;
}



export const artists: Artist[] = [

     {
  slug: "martin-arbelo",
      
  name: "MARTIN ARBELO",
  legalName: "Martin Arbelo",
  country: "Uruguay",
  countryCode: "uy",
  city: "Paysandú",
  category: "Rock pop",
  description: "",
  image: "/artists/martinarbelo.webp",
  avatar: "/artists/martinavatar.jpg",
  heroVideo: "/artists/martin arbelo/martinarbeloclip.mp4",
 projects: [
  {
    name: "ANTAGÓNICA",
    instagram: "https://www.instagram.com/antagonica.oficial/",
    youtube: "https://www.youtube.com/@antagonica.oficial",
    spotify: "https://open.spotify.com/artist/6YOfMfQCuI65SY2aM8YN6b?si=T7a-LPeHTHGOu3WVxZQvpw",
    facebook: "https://www.facebook.com/profile.php?id=100047391682890",
  },
  {
    name: "LA CRISIS URUGUAYA",
    instagram: "https://www.instagram.com/la_crisis_uruguaya/",
    youtube: "https://www.youtube.com/@LaCrisisUruguaya",
    spotify: "https://open.spotify.com/artist/03iaw5bKJhdF0xNPSX7dt0?si=vaeiykZgSEW6gzVjn9dwhQ",
    facebook: "https://www.facebook.com/profile.php?id=61559026508674",
  },
  {
    name: "LA CASA DEL DINOSAURIO",
    instagram: "https://www.instagram.com/lacasadeldinosaurio/",
    youtube: "https://www.youtube.com/@lacasadeldinosaurio8375/videos",
    spotify: "https://open.spotify.com/artist/1HaOLPqqdeaBqSc97k3WhF?si=Os8EjOdnQzy1d-YMKU-PGg",
    facebook: "https://www.facebook.com/profile.php?id=100063124245171",
  },
],
  /* Selección de sus tres proyectos (Spotify, diciembre 2026) */
  spotifyPicks: [
    { title: "Indiferencia Más", by: "Antagónica", duration: "4:17", spotify: "https://open.spotify.com/intl-es/track/6SZJ6klWBSaHlPYq8LEZa4" },
    { title: "Shake babilón", by: "La Crisis Uruguaya", duration: "3:05", spotify: "https://open.spotify.com/intl-es/track/3sERtsc5nkufQUJrIJekTx" },
    { title: "Sola", by: "La Casa del Dinosaurio", duration: "3:58", spotify: "https://open.spotify.com/intl-es/track/2EqprpHzKuOiDYrzrdLXPv" },
    { title: "Es Lo Que Hay", by: "Antagónica", duration: "3:21", spotify: "https://open.spotify.com/intl-es/track/57Qg9nbKATJ87pDefQYaYP" },
    { title: "Sociedad tilinga", by: "La Crisis Uruguaya", duration: "2:49", spotify: "https://open.spotify.com/intl-es/track/60Up7QicSauBB9cR0L4StF" },
  ],
},
   {
    slug: "el-asturiano",
    name: "EL ASTURIANO",
    legalName: "Manuel Alvarez",
    country: "Uruguay",
    countryCode: "uy",
    city: "Florida",
    category: "Folklore / Rock / Murga",
    description: "",
    image: "/artists/elasturiano.jpeg",
    avatar: "/artists/elasturianoavatar.jpg",
    heroVideo: "/artists/elasturiano/elasturianoclip.mp4",
    instagram: "https://www.instagram.com/manuel_el_asturiano/",
    youtube: "https://www.youtube.com/@Elasturiano-i2w",
    spotify: "",
    facebook: "",
  },
 

  {
    slug: "zonno",
    name: "ZONNO",
    legalName: " Zonno",
    country: "Uruguay",
    countryCode: "uy",
    city: "Tacuarembó",
    category: "Soul / Musica Disco / Funk",
    description: "",
    image: "/artists/zonno.webp",
    avatar: "/artists/zonnoavatar.jpg",
    heroVideo: "/artists/zonno/zonnoclip.mp4",
    instagram: "https://www.instagram.com/zonnobanda/",
    youtube: "https://www.youtube.com/@zonnobanda",
    spotify: "https://open.spotify.com/intl-es/track/1AKc89yAyiN4prGhTUMvQv?nd=1&dlsi=3a65f028d2714121&autoplay_ok=1",
    facebook: "",
      releases: [
  {
    title: "Otra Vez En La Luna",

    type: "Album",

    cover: "/releases/otra vez en la luna.webp",

    description:
      "No te pierdas el nuevo álbum de Zonno.",

    status: "Lanzado",

    releaseDate: "Octubre 2026",

    spotify: "https://open.spotify.com/intl-es/album/4h0wRnIF4f49OemwwCOgnD",

    tracks: [
      "Si Para Buscarte",
      "Te Espero",
      "Otra Vez En La Luna",
      "No Verbal",
      "Dame Una Moneda",
      "No Hay Problemas",
      "No Hay Mas Venenos",
      "Quiero Ver",
      "Solo Sentir",
    ],
  },
  
],

    
  },

  {
    slug: "lupretinia",
    name: "LUPRETINIA",
    legalName: "Agustina Scelzi",
    country: "Argentina",
    countryCode: "ar",
    city: "Entre Ríos",
    category: "Indie / Dreampop",
    description:
      "",
    image: "/artists/lupretinia.jpeg",
    avatar: "/artists/lupretiniaavatar.jpg",
    heroVideo: "/artists/lupretinia/intro.mp4",
    instagram: "https://www.instagram.com/lupretinia/ ",
    youtube: "https://www.youtube.com/@lupretinia ",
    spotify: "https://open.spotify.com/intl-es/artist/6960ZeP0HXwRLo81fBpAlW?si=jy_tH49xQyKtc5ACjbgATg",
        releases: [
  {
    title: "202X",

    type: "Album",

    cover: "/artists/releases/202X_Cover.webp",

    description:
      "Nuevo álbum, ya disponible en todas las plataformas.",

    status: "Lanzado",

    releaseDate: "Junio 2026",

    
  },
  
],
    
  },

  {
    slug: "carlin-levratto",
    name: "CARLÍN LEVRATTO",
    legalName: "Carlín Levratto",
    country: "Uruguay",
    countryCode: "uy",
    city: "Tacuarembó",
    category: "Música Popular Uruguaya",
    description: "",
    image: "/artists/carlin levratto.webp",
    avatar: "/artists/carlinavatar.jpg",
    heroVideo: "/artists/carlin levratto/carlinlevrattoclip.mp4",
    instagram: "https://www.instagram.com/carlin.levratto/",
    youtube: "https://www.youtube.com/@carlevai",
    spotify: "https://open.spotify.com/intl-es/artist/7Lq6Vty6qBho4kbSmhnckh",
    facebook: "",
                releases: [
  {
    title: "El Viaje",

    type: "EP",

    cover: "/artists/releases/El_Viaje_Cover.webp",

    description:
      "Nuevo EP, ya disponible en todas las plataformas.",

    status: "Lanzado",

    releaseDate: "Diciembre 2025",

    
  },
  
],
  },

  {
    slug: "johann-heyss",
    name: "JOHANN HEYSS",
    legalName: "Alexandre Gomes Soares",
    country: "BRASIL",
    countryCode: "br",
    city: "Rio de Janeiro",
    category: "Electrónico / Pop",
    description: "",
    image: "/artists/johann heyss.jpeg",
    avatar: "/artists/johanavatar.jpg",
    heroVideo: "/artists/johann heyss/johannheyssclip.mp4",
    instagram: "https://www.instagram.com/johannheyss/",
    youtube: "https://www.youtube.com/@JohannHeyssVideos",
    spotify: "https://open.spotify.com/intl-pt/artist/1iQU6w9tV52V9ElHIhqxlS?si=44E3GuG0S3C1nx0QeEQddg",
    facebook: "https://www.facebook.com/HeyssJohann",
     releases: [
  {
    title: "Adepto",

    type: "Album",

    cover: "/artists/releases/Adepto_Cover.jpg",

    description:
      "Nuevo álbum, ya disponible en todas las plataformas.",

    status: "Lanzado",

    releaseDate: "Junio 2026",

    
  },
  
],
  },

 

  {
  slug: "amys-band",
  current: true,
  instagramPosts: [
    "https://www.instagram.com/amysband.uy/reel/DhGn0ntzWpg/", // "Quizás mañana" sale el 20/12
    "https://www.instagram.com/amysband.uy/p/DgxrKkdkWGa/", // anuncio de "Quizás Mañana"
    "https://www.instagram.com/amysband.uy/p/DgnKWZfkXp-/", // salió "Nuevos Tiempos"
  ],
  name: "AMY'S BAND",
  legalName: "Valeria Amy Vázquez",
  country: "Uruguay",
  countryCode: "uy",
  city: "Montevideo",
  category: "Música Popular Uruguaya",
  description: "",
  image: "/artists/amysband.webp",
  avatar: "/artists/amyavatar.jpg",
  heroVideo: "/artists/amys band/amysbandclip.mp4",
  instagram: "https://www.instagram.com/amysband.uy/",
  facebook: "",
  youtube: "https://www.youtube.com/channel/UCxxOUibNVeQUC4zCT1H3duA",
  spotify: "https://open.spotify.com/intl-es/artist/5P0w0QjIpRH0EpkRomA6Ug",
  releases: [
    {
      title: "Nuevos Tiempos",
      type: "Single",
      cover: "/artists/releases/Nuevos_Tiempos_Cover.webp",
      description: "Nuevo single, ya disponible en todas las plataformas.",
      status: "Lanzado",
      releaseDate: "Diciembre 2026",
      spotify: "https://open.spotify.com/intl-es/album/6b4C0KaX5CB5t2rNksSR8s",
    },
    {
      title: "Esperar",
      type: "Single",
      cover: "/artists/releases/Esperar_Cover.webp",
      status: "Lanzado",
      releaseDate: "Noviembre 2026",
      spotify: "https://open.spotify.com/intl-es/album/0Pm1fjmXooTCt1WVXbTWWb",
    },
    {
      title: "Una Vez Más",
      type: "Single",
      cover: "/artists/releases/Una_Vez_Mas_Cover.webp",
      status: "Lanzado",
      releaseDate: "Noviembre 2026",
      spotify: "https://open.spotify.com/intl-es/album/3AWcOhkTr7tD2vruxkiaMm",
    },
  ],
},

  /* Vuelven el 24/11 para "Pasaron por Darkside" (habían salido en octubre).
     Sin clip de portada: los videos pesaban 22 MB entre los tres. */
  {
    slug: "los-espejos",
    name: "LOS ESPEJOS",
    legalName: "Los Espejos",
    country: "Uruguay",
    countryCode: "uy",
    city: "Montevideo",
    category: "Rock",
    description: "",
    image: "/artists/losespejos.webp",
    avatar: "/artists/losespejosavatar.jpg",
    heroVideo: "/artists/los espejos/losespejosclip.mp4",
    instagram: "https://www.instagram.com/losespejosuy/",
    youtube: "https://www.youtube.com/@losespejosuy",
    spotify: "https://open.spotify.com/intl-es/artist/5P08EnfFwAuPjUGX6ZMR2w?si=1jPw7mTGRWOHjVA2sKp97g",
    facebook: "",
    releases: [
      {
        title: "No La Mires Más",
        type: "Album",
        cover: "/artists/releases/No_La_Mires_Mas_Cover.jpg",
        description: "Nuevo álbum, ya disponible en todas las plataformas.",
        status: "Lanzado",
        releaseDate: "Julio 2025",
      },
    ],
  },
  {
    slug: "teo-avila",
    name: "TEO AVILA",
    legalName: "Teo Avila",
    country: "Argentina",
    countryCode: "ar",
    city: "Buenos Aires",
    category: "Rock Instrumental",
    description: "",
    image: "/artists/teoavila.webp",
    avatar: "/artists/teoavatar.jpg",
    instagram: "https://www.instagram.com/teoavila_guitar?igsh=a3RvZnZscXZwcmt2",
    youtube: "https://youtube.com/@teoavila_?si=pEUyJzsT5qzK81uu",
    spotify: "https://open.spotify.com/artist/42tN9bb1iRlIkPX7fUN58h?si=mQfczjLGSHO6sMg9iyg75g",
    facebook: "",
    youtubePlaylist: "https://www.youtube.com/playlist?list=PLZz0qpO44mee4dKXKjT1Z5edRmeoQcsTB",
    latestDates: [
      {
        title: "SKATEPARK UNDERFEST",
        date: "11 JUL 2026",
        location: "Mercedes, Uruguay",
        description:
          "Evento multitudinario que combina show en vivo, skate sesh, feria de emprendedores locales y exposición de artes visuales.",
      },
    ],
  },
  {
    slug: "breshith",
    name: "B'RESHITH",
    legalName: "B'reshith Burstens Santome",
    country: "Perú",
    countryCode: "pe",
    city: "Lima",
    category: "Rock Andino Fusión",
    description: "",
    image: "/artists/bereshith.webp",
    avatar: "/artists/bereshitavatar.jpg",
    instagram: "https://www.instagram.com/BRESHITHB/",
    youtube: "https://www.youtube.com/@BreshithB",
    spotify: "https://open.spotify.com/intl-es/artist/1WtMR7arixVIgC9ckyhyOE",
    facebook: "https://www.facebook.com/BreshithB/",
    releases: [
      {
        title: "Ídolos",
        type: "Single",
        cover: "/artists/releases/Idolos_Cover.webp",
        description: "Nuevo single, ya disponible en todas las plataformas.",
        status: "Lanzado",
        releaseDate: "Marzo 2026",
      },
    ],
  },
  {
    slug: "sofi-carrique",
    name: "SOFI CARRIQUE",
    legalName: "Sofia Carrique",
    country: "ESTADOS UNIDOS / URUGUAY",
    countryCode: "us",
    city: "MIAMI",
    category: "Pop Latino",
    description: "",
    image: "/artists/soficarrique.webp",
    avatar: "/artists/sofiavatar.jpg",
    instagram: "https://www.instagram.com/sofi.carrique/",
    youtube: "https://youtu.be/64LCJ-PppFI?si=oxh3yF1XG0jN-Xfh",
    spotify: "https://open.spotify.com/track/12F0ivCgOcFKBON42Qkft2?si=6WJRUak6Tv2gMMgtUPNnGg",
    facebook: "",
    releases: [
      {
        title: "En Miami",
        type: "Single",
        cover: "/artists/releases/En_Miami_Cover.webp",
        description: "Nuevo single, ya disponible en todas las plataformas.",
        status: "Lanzado",
        releaseDate: "Marzo 2026",
      },
    ],
  },
  {
    slug: "naz",
    name: "NAZ",
    legalName: "NAZ",
    country: "Uruguay",
    countryCode: "uy",
    city: "Mercedes",
    category: "Indie",
    description: "",
    image: "/releases/naz-cover.webp",
    avatar: "/releases/naz-cover.webp",
    instagram: "",
    youtube: "",
    spotify: "https://open.spotify.com/intl-es/artist/5br4waJYHlabNgF8FBRdfR",
    facebook: "",
    youtubePlaylist: "https://youtube.com/playlist?list=PLGXkX-oM2avJABfYZvlaN28KT4AaBAyZg",
    releases: [
      {
        title: "Fundirme de nuevo en un Abrazo",
        type: "Album",
        cover: "/releases/naz-cover.webp",
        description: "Darkside desarrolló el universo visual y musical completo del álbum.",
        status: "Lanzado",
        spotify: "https://open.spotify.com/intl-es/album/5OoZMtkcph4FzXOgyTQcom",
        youtube: "https://youtube.com/playlist?list=PLGXkX-oM2avJABfYZvlaN28KT4AaBAyZg",
        tracks: ["Agua glaciar", "Primavera", "Es tu mirar", "Domingo", "Ojos de rio", "Katarsis", "Juli"],
      },
    ],
  },
  {
    slug: "cimarrones",
    name: "CIMARRONES",
    legalName: "Cimarrones",
    country: "Uruguay",
    countryCode: "uy",
    city: "Maldonado",
    category: "Rap / Hip-Hop",
    description: "",
    image: "/releases/porfiao-cover2.webp",
    avatar: "/releases/porfiao-cover2.webp",
    instagram: "",
    youtube: "",
    spotify: "https://open.spotify.com/intl-es/artist/17AGTiJvYmhABRO8ils24i",
    facebook: "",
    youtubePlaylist: "https://youtube.com/playlist?list=PLirZ0CJi5fSXAogL1Q8AH9QW8_lXZ8C5d",
    releases: [
      {
        title: "Porfiao",
        type: "Album",
        cover: "/releases/porfiao-cover2.webp",
        description: "Darkside desarrolló el proyecto audiovisual y musical completo del álbum.",
        status: "Lanzado",
        releaseDate: "Enero 2026",
        spotify: "https://open.spotify.com/intl-es/album/07t08qgwKvLTwTl9TKgAuF",
        youtube: "https://youtube.com/playlist?list=PLirZ0CJi5fSXAogL1Q8AH9QW8_lXZ8C5d",
        tracks: [
          "Está todo mal",
          "Maldo suena",
          "Porfiao",
          "Serenata",
          "Hasta el amanecer",
          "Prometeo",
          "Tik Tak",
          "Una noche más",
          "Mano arriba",
        ],
      },
    ],
  },
];