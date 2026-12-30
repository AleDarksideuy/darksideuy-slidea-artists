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
  tiktok?: string;

    /* playlist o video que se reproduce en la sección Videos */
    youtubePlaylist?: string;

    latestDates?: {
  title: string;
  date: string;
  location: string;
  description: string;
}[];

  projects?: Project[];
  
  releases?: Release[];

  /* ── Portal en Darkside Showcase (todo opcional) ──
     Lo que se cargue acá aparece en /showcase/artista/<slug>; lo que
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

  /* true = promociona su música en Darkside Showcase (llegó por el
     formulario de /showcase/postulate). No colabora ni colaboró con la
     productora: va en el grupo "En Showcase", sin botón de contratar, y
     no aparece en los artistas de la home. */
  showcase?: boolean;

  /* Qué parte de la foto se ve cuando se recorta (object-position), si el
     encuadre de siempre corta caras. Ej.: "50% 0%" = pegada arriba. */
  focus?: string;

  /* Hasta 3 publicaciones o reels de Instagram para su portal (links
     públicos, el primero va destacado como "Lo último"). Se eligen a mano. */
  instagramPosts?: string[];

  /* Temas de Spotify para su Setlist cuando no tiene temas subidos a
     Showcase (por ejemplo, de sus distintos proyectos). "by" = el
     proyecto o artista que lo firma, si no es él. */
  spotifyPicks?: { title: string; spotify?: string; youtube?: string; by?: string; duration?: string }[];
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "No da", duration: "3:02", spotify: "https://open.spotify.com/intl-es/track/4M6MwpnCZpjl3yYEP7QGxu" },
      { title: "TE ESPERO", duration: "3:38", spotify: "https://open.spotify.com/intl-es/track/4SPeMjxyiWPKchFxxQhQxK" },
      { title: "OTRA VEZ EN LA LUNA", duration: "3:51", spotify: "https://open.spotify.com/intl-es/track/32dJNJ22edRbeSrdscB4Dq" },
      { title: "SI PARA BUSCARTE", duration: "3:20", spotify: "https://open.spotify.com/intl-es/track/6X9TAX0Rfz5Oarvxi82JqK" },
    ],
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
    spotify: "https://open.spotify.com/intl-es/artist/1xamWQ8W4EaJKACaFKtwEl",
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "JOANIC", duration: "2:51", spotify: "https://open.spotify.com/intl-es/track/3uTFXyEXsDEfMDEXV6ACFR" },
      { title: "Origami", duration: "3:15", spotify: "https://open.spotify.com/intl-es/track/12hGptLudKv6PJfJ9mNbbm" },
      { title: "Un cigarrito (202X version)", duration: "3:06", spotify: "https://open.spotify.com/intl-es/track/3SqHpy69YIb7KQYPdvRZkI" },
      { title: "HONDO AL MAR (202X version)", duration: "2:04", spotify: "https://open.spotify.com/intl-es/track/6gLZdYsSjZmkaxnwcy1Ej6" },
    ],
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "El Viaje", duration: "3:19", spotify: "https://open.spotify.com/intl-es/track/1lurAy9SdEGn6sMhPaZmQV" },
      { title: "Inertes", duration: "2:58", spotify: "https://open.spotify.com/intl-es/track/2928NItsEMkbxg9hVFP34d" },
      { title: "La otra Inés", duration: "2:24", spotify: "https://open.spotify.com/intl-es/track/7E6Sp3ahbE6vVHxwGETBz0" },
      { title: "La Pregunta", duration: "3:24", spotify: "https://open.spotify.com/intl-es/track/2iontlxe9iHRDuddRytoFM" },
      { title: "A Doña Nena (en vivo)", duration: "4:14", spotify: "https://open.spotify.com/intl-es/track/4eysnHXd8564sSPFrBkzi3" },
    ],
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "The Fall", duration: "4:43", spotify: "https://open.spotify.com/intl-es/track/0n25tgd6bjbYcl8fJPjSVc" },
      { title: "Sea monster", duration: "3:17", spotify: "https://open.spotify.com/intl-es/track/5BEAUKDqpN7hEp5UWpeixS" },
      { title: "Sea candies", duration: "3:41", spotify: "https://open.spotify.com/intl-es/track/6KkW6K5AJFla9l3ax0KIMx" },
      { title: "Demian's kiss", duration: "5:04", spotify: "https://open.spotify.com/intl-es/track/6qAaGLnPekVe4YIrUJFZc2" },
    ],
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
      title: "Quizás Mañana",
      type: "Single",
      cover: "/artists/releases/Quizas_Manana_Cover.webp",
      description: "Nuevo single, ya disponible en todas las plataformas.",
      status: "Lanzado",
      releaseDate: "Diciembre 2026",
      spotify: "https://open.spotify.com/intl-es/album/7FlSIeCs5vTKkkQpCIBJax",
    },
    {
      title: "Nuevos Tiempos",
      type: "Single",
      cover: "/artists/releases/Nuevos_Tiempos_Cover.webp",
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "Todavía Acá", duration: "3:28", spotify: "https://open.spotify.com/intl-es/track/5NNe5slEdnRMdMntE3SkHb" },
      { title: "Alienígena", duration: "5:17", spotify: "https://open.spotify.com/intl-es/track/65EQY5uSMfWeMjnLUc51Lk" },
      { title: "Tensión Superficial", duration: "3:30", spotify: "https://open.spotify.com/intl-es/track/7J3Xuzv2q0rGYm2Fwz0KwB" },
      { title: "Ultramar", duration: "4:12", spotify: "https://open.spotify.com/intl-es/track/3dOBhiNFXZbXlFJ1fZ8Vm1" },
    ],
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "Kirin", duration: "4:26", spotify: "https://open.spotify.com/intl-es/track/2on4NJqoGlgROCVkBpaNlC" },
      { title: "Serendipia", duration: "3:32", spotify: "https://open.spotify.com/intl-es/track/2UNMB3LAm0ISi0CIIBnDVy" },
      { title: "Conspiración", duration: "3:27", spotify: "https://open.spotify.com/intl-es/track/16vRvnGLoPKPEMfRMapDsG" },
      { title: "Denuedo", duration: "2:23", spotify: "https://open.spotify.com/intl-es/track/25lHpTa0iXeyqy8EUs9qOm" },
      { title: "Genki-Dama", duration: "7:29", spotify: "https://open.spotify.com/intl-es/track/0vFr0YhOeYk5dfLY2YRjk4" },
    ],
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "Somos Millones", duration: "3:30", spotify: "https://open.spotify.com/intl-es/track/21OEliis7wbnkQQdW75y33" },
      { title: "Libre (Qhispikay)", duration: "2:49", spotify: "https://open.spotify.com/intl-es/track/2jZojGOJGZXn3hD1aUM9uB" },
      { title: "Fisura", duration: "3:18", spotify: "https://open.spotify.com/intl-es/track/1bGy6OBkc28y8mlOOhKOZi" },
      { title: "Alborada", duration: "2:47", spotify: "https://open.spotify.com/intl-es/track/0LDofxXWdBvOXhBFEnSyXu" },
      { title: "Cenizas", duration: "3:03", spotify: "https://open.spotify.com/intl-es/track/3i3ZmMPy8fjcoU8yJdLzT5" },
    ],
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "EN MIAMI", duration: "3:22", spotify: "https://open.spotify.com/intl-es/track/5DLXvs82DZRcPEvR8SDEdV" },
    ],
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
    spotify: "https://open.spotify.com/intl-es/artist/74FFhvGoe0oAvK2GqU2HUX",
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "Agua glaciar", duration: "3:26", spotify: "https://open.spotify.com/intl-es/track/38MVLrFSso7rdQw2PoFU1i" },
      { title: "Es tu mirar", duration: "3:49", spotify: "https://open.spotify.com/intl-es/track/4Duvu3lYFXdJlilPbSGf6L" },
      { title: "Juli", duration: "4:24", spotify: "https://open.spotify.com/intl-es/track/6ool6VvYQ9HV6mdczlnnlV" },
      { title: "Ojos de rio", duration: "3:10", spotify: "https://open.spotify.com/intl-es/track/7Gw49pgOkSCH0NbEnECOpL" },
      { title: "Katarsis", duration: "2:56", spotify: "https://open.spotify.com/intl-es/track/6hnFZ5V9nUjIjRgm3PvmcR" },
    ],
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
    /* Selección de su Spotify para el Setlist (diciembre 2026) */
    spotifyPicks: [
      { title: "Mano arriba", duration: "3:13", spotify: "https://open.spotify.com/intl-es/track/2aFvZ7UY323CJYIEzep65P" },
      { title: "Porfiao", duration: "3:07", spotify: "https://open.spotify.com/intl-es/track/1csaXM0339Pcmlf5z9l7ub" },
      { title: "Maldo suena", duration: "2:58", spotify: "https://open.spotify.com/intl-es/track/2BBOo6CCKDUFJU5G2QOT0D" },
      { title: "Prometeo", duration: "2:57", spotify: "https://open.spotify.com/intl-es/track/7mManzESeS3dllU4V6GEuD" },
      { title: "Hasta el amanecer", duration: "3:54", spotify: "https://open.spotify.com/intl-es/track/3BM6j0bCisJ2PPxp0DxB2u" },
    ],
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
  /* ── En Showcase: artistas que llegaron por el formulario ── */
  {
    slug: "leo-silveira",
    showcase: true,
    name: "Leo Silveira",
    legalName: "Leo Silveira",
    country: "Uruguay",
    countryCode: "uy",
    city: "Salto",
    category: "Rock instrumental",
    description: "Rock instrumental melódico, cargado de melodías y cambios rítmicos.",
    bio: [
      "Rock instrumental melódico, cargado de melodías y cambios rítmicos.",
      "Este proyecto se basa en mi necesidad de componer música con un sentido estético y conceptual. En intentar plasmar en melodías y ritmos; ideales, sentimientos y paisajes. Siempre con una impronta volcada hacia lo que es el Rock en sus diferentes vertientes.",
    ],
    image: "/artists/leosilveira.webp",
    focus: "0% 15%",
    avatar: "/artists/leosilveira.webp",
    instagram: "https://www.instagram.com/leosilveiragtr/",
    youtube: "https://www.youtube.com/@LeoSilveiraGTR",
    spotify: "https://open.spotify.com/intl-es/artist/1etRmPcmqfZFIxoTCrpB9h",
    youtubePlaylist: "https://www.youtube.com/watch?v=7d7AUEeKIx4", // "Awen", video oficial
    releases: [
      {
        title: "La orden secreta",
        type: "Album",
        status: "Lanzado",
        cover: "/artists/releases/La_Orden_Secreta_Cover.webp",
        releaseDate: "Abril 2024",
        spotify: "https://open.spotify.com/intl-es/album/0KX7MUTJI5ypHpZgCgqfrO",
        tracks: ["La orden secreta", "Dream of Saturday", "Inclemencias en Yamadera", "Jenga", "Awen", "La fiesta de los locos", "Caroline"],
      },
    ],
  },
  {
    slug: "romantic-barrio",
    showcase: true,
    name: "Romantic Barrio",
    legalName: "Romantic Barrio",
    country: "México",
    countryCode: "mx",
    city: "Ciudad de México",
    category: "Cumbia",
    description: "Somos un dúo conformado por John y Nina que integra los sonidos de la calle con la cumbia y frecuencias sonideras y cadenciosas.",
    members: [{ name: "John" }, { name: "Nina" }],
    image: "/artists/romanticbarrio.webp",
    avatar: "/artists/romanticbarrio.webp",
    focus: "50% 0%",
    instagram: "https://www.instagram.com/romanticbarrio/",
    youtube: "https://www.youtube.com/@romanticbarrio",
    tiktok: "https://www.tiktok.com/@romantic.barrio",
    youtubePlaylist: "https://www.youtube.com/watch?v=01ES27Drp1I", // "Mío y de nadie más", video oficial
    spotify: "https://open.spotify.com/intl-es/artist/26PSg4VS9mbqKqNoKsQuKs",
    releases: [
      {
        title: "El Romántico",
        type: "Single",
        status: "Lanzado",
        cover: "/artists/releases/El_Romantico_Cover.webp",
        releaseDate: "Octubre 2026",
        spotify: "https://open.spotify.com/intl-es/album/5g9Uok9KoKkiBra6Gx81Ak",
        youtube: "https://www.youtube.com/watch?v=J1DwpEedkzM",
      },
      {
        title: "Mío y de nadie más",
        type: "Single",
        status: "Lanzado",
        cover: "/artists/releases/Mio_Y_De_Nadie_Mas_Cover.webp",
        releaseDate: "Junio 2026",
        spotify: "https://open.spotify.com/intl-es/album/0nxDtIWCoOHw7Mu8YXL51M",
        youtube: "https://www.youtube.com/watch?v=01ES27Drp1I",
      },
    ],
  },
  {
    slug: "lucio",
    showcase: true,
    name: "Lucio!",
    legalName: "Lucio!",
    country: "Uruguay",
    countryCode: "uy",
    city: "Montevideo",
    category: "Pop / Jazz / Rock",
    description: "Pop, jazz y rock con mensajes de superación, disciplina y positivismo.",
    bio: [
      "Me gusta plasmar mi energía en la música. Por lo general intento transmitir mensajes como la superación, la disciplina y saber mirar con positivismo las cosas que suceden.",
    ],
    image: "/artists/lucio.webp",
    avatar: "/artists/lucio.webp",
    focus: "50% 38%",
    instagram: "https://www.instagram.com/lucio.uy/",
    youtube: "https://www.youtube.com/@lucio_uy",
    youtubePlaylist: "https://www.youtube.com/watch?v=5ME-xUl831I", // "Antibalas", video oficial
    instagramPosts: ["https://www.instagram.com/p/DeLHoBHEbxg/"], // show en vivo en Punta del Este
    spotifyPicks: [
      { title: "Analógico", youtube: "https://www.youtube.com/watch?v=sNm0YLpLRwg" },
      { title: "Antibalas", youtube: "https://www.youtube.com/watch?v=5ME-xUl831I" },
    ],
  },
  {
    slug: "hedone",
    showcase: true,
    name: "HEDONÉ",
    legalName: "HEDONÉ",
    country: "Argentina",
    countryCode: "ar",
    city: "Buenos Aires",
    category: "Indie rock progresivo",
    description: "Indie rock progresivo desde Buenos Aires.",
    bio: [
      "Hedoné es la diosa griega del deseo, el placer y el goce: una búsqueda de equilibrio entre cuerpo y alma. Acuerpa el ocio, el exceso y la pasión, reflejando cómo saboreamos el vacío en la búsqueda infinita de satisfacción. Un llamado a la comunidad en constante transformación. Esto somos.",
    ],
    image: "/artists/hedone.webp",
    avatar: "/artists/hedone.webp",
    focus: "50% 35%",
    instagram: "https://www.instagram.com/hedonebanda/",
    youtube: "https://www.youtube.com/@hedonebanda",
    youtubePlaylist: "https://www.youtube.com/watch?v=KpGDWtklq3g", // "Sesión en la terraza", con Chiro
    spotify: "https://open.spotify.com/intl-es/artist/5hv0lGqR3uvmLzCSRin4bZ",
    spotifyPicks: [
      { title: "Mnémica", duration: "2:49", spotify: "https://open.spotify.com/intl-es/track/3D9DcotBuSTIyiF4UwOhqK" },
      { title: "Yiwil", duration: "4:22", spotify: "https://open.spotify.com/intl-es/track/5pXoDvbISGO31jxMPCPNTm" },
      { title: "Cruz del ente", duration: "4:01", spotify: "https://open.spotify.com/intl-es/track/3yn0ZD8t1PO8cCQRXnF3bd" },
      { title: "Vals de mí", duration: "6:18", spotify: "https://open.spotify.com/intl-es/track/4o2S69WVE7XozRlWQMzzr6", youtube: "https://www.youtube.com/watch?v=Bt2Y9v3RHms" },
      { title: "Vorágine", duration: "3:50", spotify: "https://open.spotify.com/intl-es/track/1UivO3dF9y94Qlus24SXjQ", youtube: "https://www.youtube.com/watch?v=hs_YaE88TXA" },
    ],
    releases: [
      {
        title: "Ecos de un éxtasis",
        type: "EP",
        status: "Lanzado",
        cover: "/artists/releases/Ecos_De_Un_Extasis_Cover.webp",
        releaseDate: "Julio 2026",
        spotify: "https://open.spotify.com/intl-es/album/2PUJdZX1KM14PXTyHUaXNV",
        tracks: ["Yiwil", "Mnémica", "Cruz del ente", "Vorágine", "Vals de mí"],
      },
      {
        title: "Vorágine",
        type: "Live Session",
        status: "Lanzado",
        cover: "/artists/releases/Voragine_Cover.webp",
        releaseDate: "Noviembre 2025",
        spotify: "https://open.spotify.com/intl-es/album/1I8vL9XFdWlseXsIjvCBwr",
        youtube: "https://www.youtube.com/watch?v=hs_YaE88TXA",
      },
      {
        title: "Vals de mí",
        type: "Live Session",
        status: "Lanzado",
        cover: "/artists/releases/Vals_De_Mi_Cover.webp",
        releaseDate: "Octubre 2025",
        spotify: "https://open.spotify.com/intl-es/album/7wwKH7ZEJyt1iEMZb5KJlx",
        youtube: "https://www.youtube.com/watch?v=Bt2Y9v3RHms",
      },
    ],
  },
  {
    slug: "maleva",
    showcase: true,
    name: "Maleva",
    legalName: "Maleva",
    country: "Argentina",
    countryCode: "ar",
    city: "Buenos Aires",
    category: "Folk experimental / Fusión latinoamericana / Electrónica",
    description: "Música latinoamericana experimental con tintes electrónicos.",
    bio: [
      "Maleva es un proyecto de música latinoamericana experimental con tintes electrónicos. La sensibilidad guía siempre el viaje, con imágenes poéticas que remiten a la naturaleza y se preguntan por el paso del tiempo, la creatividad, los duelos, la luz, la oscuridad y el goce. Una experiencia sensorial.",
    ],
    image: "/artists/maleva.webp", // es la portada de "Hidromasaje": la única imagen que mandó
    avatar: "/artists/maleva.webp",
    focus: "70% 40%",
    instagram: "https://www.instagram.com/malevva/",
    youtube: "https://www.youtube.com/@malevva",
    youtubePlaylist: "https://www.youtube.com/watch?v=q5zarCaA1BI", // "Lumaré", sesión en vivo
    spotify: "https://open.spotify.com/intl-es/artist/4dmcBpqZolOPVCfJShX4W5",
    spotifyPicks: [
      { title: "Salvación o Delirio", duration: "2:55", spotify: "https://open.spotify.com/intl-es/track/4fWnO1FviGGRF0zm5erNNh" },
      { title: "Trabado (en vivo)", duration: "3:12", spotify: "https://open.spotify.com/intl-es/track/58yJFzFJKGHZiogqGdhqxY" },
      { title: "Pierdo", duration: "2:21", spotify: "https://open.spotify.com/intl-es/track/6A0MW2wyh9ZhRhRxbwUlCp" },
      { title: "Luz", duration: "4:42", spotify: "https://open.spotify.com/intl-es/track/3OjnsRYqWCRbVl9DmpsBc2" },
      { title: "Sonar", duration: "3:03", spotify: "https://open.spotify.com/intl-es/track/00jgLVyQRolZTaBQeC0MgM" },
    ],
    releases: [
      /* Sale el 10/1/2027: ese día, status "Lanzado" y su link de Spotify */
      {
        title: "Hidromasaje",
        type: "Single",
        status: "Próximamente",
        cover: "/artists/releases/Hidromasaje_Cover.webp",
        releaseDate: "10 de enero de 2027",
        description: "Composición: Maleva. Producción y mezcla: Sebastián Del Negro. Masterización: Gonzalo Julian Peralta (Dazine).",
      },
      {
        title: "Lumaré",
        type: "Live Session",
        status: "Lanzado",
        cover: "/artists/releases/Lumare_Cover.webp",
        releaseDate: "Abril 2026",
        spotify: "https://open.spotify.com/intl-es/album/3pZr3et9yyjAoLPHtL2sA5",
        youtube: "https://www.youtube.com/watch?v=q5zarCaA1BI",
        tracks: ["Luz", "Pierdo", "Trabado"],
      },
      {
        title: "¿Dónde está la casa?",
        type: "Album",
        status: "Lanzado",
        cover: "/artists/releases/Donde_Esta_La_Casa_Cover.webp",
        releaseDate: "Agosto 2023",
        spotify: "https://open.spotify.com/intl-es/album/5pMOhewNm3jWRyfqtAZpy6",
        youtube: "https://www.youtube.com/watch?v=orDzlpesTUY",
        tracks: ["Viajere", "Cómo?", "Salvación o Delirio", "Sonar", "Sonar al Sol"],
      },
    ],
  },
];