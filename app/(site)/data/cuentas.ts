/* ═══════════════════════════════════════════════════════════════
   LAS SIETE CUENTAS
   Las cuentas de Instagram que maneja Darkside y la historia de cada
   una. La sección es home/Cuentas.tsx; las fotos de perfil están en
   public/cuentas. La primera es la madre: va en grande.
   Los textos los aprobó el equipo: no sumar números ni fechas nuevas.
   ═══════════════════════════════════════════════════════════════ */

export type Cuenta = {
  /* Usuario de Instagram, sin @ */
  handle: string;
  image: string;
  /* Qué es (la madre) o desde cuándo existe */
  tag: string;
  story: string[];
};

export const CUENTAS = {
  id: "cuentas",
  kicker: "Siete cuentas, una productora",
  title: ["Todo sale", "de Darkside"],
  intro:
    "Revista, skate, bandas, artistas, un producto digital: hacíamos demasiado para una sola cuenta. En noviembre de 2026 decidimos que cada cosa tuviera su lugar. Son siete cuentas, y todas salen de Darkside.",
  items: [
    {
      handle: "darkside.uy",
      image: "/cuentas/darkside.uy.webp",
      tag: "La madre",
      story: [
        "Es la cuenta de la que salen todas las demás.",
        "Acá contamos la historia de la productora.",
        "También vas a encontrar lo más importante de cada una de las otras cuentas.",
        "Si recién nos conocés, empezá por acá.",
      ],
    },
    {
      handle: "uruguaybandas",
      image: "/cuentas/uruguaybandas.webp",
      tag: "Desde el 5 de setiembre de 2026",
      story: [
        "Nació para compartir material de bandas uruguayas, y nada más que eso.",
        "En menos de dos meses pasó 1,25 millones de visualizaciones.",
        "Nos probó que una cuenta con un solo tema crece rápido.",
        "Es para quien escucha bandas de acá y para quien todavía no las descubrió.",
      ],
    },
    {
      handle: "skaters.uy",
      image: "/cuentas/skaters.uy.webp",
      tag: "Desde el 5 de octubre de 2026",
      story: [
        "Nació para que el skate uruguayo tuviera su propio lugar.",
        "Cuenta lo que cuesta, lo que alegra y lo que ya se hizo.",
        "Es la casa de Skaters del Interior y de su liga.",
        "Le habla al skater uruguayo.",
      ],
    },
    {
      handle: "revistacultural.uy",
      image: "/cuentas/revistacultural.uy.webp",
      tag: "Desde el 23 de noviembre de 2026",
      story: [
        "Nuestra revista necesitaba un espacio propio, y es este.",
        "Acá compartimos sus artículos.",
        "También mostramos cómo se hace cada número.",
        "Es para quien la lee y para quien quiere ver cómo se arma.",
      ],
    },
    {
      handle: "expedientedelartista.uy",
      image: "/cuentas/expedientedelartista.uy.webp",
      tag: "Desde el 23 de noviembre de 2026",
      story: [
        "El Expediente del Artista es una herramienta que armamos nosotros.",
        "Sirve para que un artista ordene su proyecto.",
        "Le dimos una cuenta propia para explicarla con calma.",
        "Le habla al artista que quiere poner su proyecto en orden.",
      ],
    },
    {
      handle: "artistasemergentes.uy",
      image: "/cuentas/artistasemergentes.uy.webp",
      tag: "Desde el 23 de noviembre de 2026",
      story: [
        "Nació para acompañar a quienes están dando los primeros pasos.",
        "Lo hace con carruseles y animaciones 3D.",
        "Todo en esta cuenta está pensado para ese momento.",
        "Si estás arrancando como artista, te habla a vos.",
      ],
    },
    {
      handle: "bandasporelmundo",
      image: "/cuentas/bandasporelmundo.webp",
      tag: "Desde el 3 de diciembre de 2026",
      story: [
        "Fue la última en sumarse a las siete.",
        "Cuenta cómo empezaron las bandas más conocidas.",
        "Porque todas tuvieron un comienzo.",
        "Es para quien quiere saber qué hubo antes de la fama.",
      ],
    },
  ] satisfies Cuenta[],
};
