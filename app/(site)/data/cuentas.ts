/* ═══════════════════════════════════════════════════════════════
   LAS SIETE CUENTAS
   Las cuentas de Instagram que maneja Darkside y la historia de cada
   una. La sección es home/Cuentas.tsx; las fotos de perfil están en
   public/cuentas. La primera es la madre: de ella salen las demás.
   Los textos los aprobó el equipo: no sumar números ni fechas nuevas.
   ═══════════════════════════════════════════════════════════════ */

export type Cuenta = {
  /* Usuario de Instagram, sin @ */
  handle: string;
  /* Nombre y fecha cortos, para el mapa */
  short: string;
  joined: string;
  image: string;
  /* Qué es (la madre) o desde cuándo existe */
  tag: string;
  /* La frase grande de la ficha */
  lead: string;
  /* Un dato en grande, si lo hay */
  stat?: { value: string; label: string };
  notes: { label: string; text: string }[];
  /* Lugar del sitio donde sigue la historia */
  link?: { href: string; label: string };
  /* El emblema toca los dos costados: en celular ocupa todo el ancho */
  bleed?: boolean;
  /* Por dónde entra el emblema al elegirla */
  enter: { x?: string; y?: string; scale?: number; rotate?: number };
};

export const CUENTAS: {
  id: string;
  kicker: string;
  title: [string, string];
  intro: string;
  items: Cuenta[];
} = {
  id: "cuentas",
  kicker: "Siete cuentas, una productora",
  title: ["Todo sale", "de Darkside"],
  intro:
    "Revista, skate, bandas, artistas, un producto digital: hacíamos demasiado para una sola cuenta. En noviembre de 2026 decidimos que cada cosa tuviera su lugar. Son siete cuentas, y todas salen de Darkside.",
  items: [
    {
      handle: "darkside.uy",
      short: "Darkside",
      joined: "La madre",
      image: "/cuentas/darkside.uy.webp",
      tag: "La madre",
      lead: "Es la cuenta de la que salen todas las demás.",
      notes: [
        {
          label: "Qué cuenta",
          text: "Acá contamos la historia de la productora. También vas a encontrar lo más importante de cada una de las otras cuentas.",
        },
        { label: "Para quién", text: "Si recién nos conocés, empezá por acá." },
      ],
      enter: { scale: 0.8 },
    },
    {
      handle: "uruguaybandas",
      short: "Bandas",
      joined: "5 set",
      image: "/cuentas/uruguaybandas.webp",
      tag: "Desde el 5 de setiembre de 2026",
      lead: "Nació para compartir material de bandas uruguayas, y nada más que eso.",
      stat: { value: "1,25 millones", label: "de visualizaciones, superadas en menos de dos meses" },
      notes: [
        { label: "Qué nos probó", text: "Que una cuenta con un solo tema crece rápido." },
        { label: "Para quién", text: "Es para quien escucha bandas de acá y para quien todavía no las descubrió." },
      ],
      enter: { y: "-60%" },
    },
    {
      handle: "skaters.uy",
      short: "Skaters",
      joined: "5 oct",
      image: "/cuentas/skaters.uy.webp",
      tag: "Desde el 5 de octubre de 2026",
      lead: "Nació para que el skate uruguayo tuviera su propio lugar.",
      notes: [
        {
          label: "Qué cuenta",
          text: "Lo que cuesta, lo que alegra y lo que ya se hizo. Es la casa de Skaters del Interior y de su liga.",
        },
        { label: "Para quién", text: "Le habla al skater uruguayo." },
      ],
      link: { href: "#skaters-del-interior", label: "Ver la liga" },
      enter: { rotate: -120, scale: 0.6 },
    },
    {
      handle: "revistacultural.uy",
      short: "Revista",
      joined: "23 nov",
      image: "/cuentas/revistacultural.uy.webp",
      tag: "Desde el 23 de noviembre de 2026",
      lead: "Nuestra revista necesitaba un espacio propio, y es este.",
      notes: [
        { label: "Qué cuenta", text: "Acá compartimos sus artículos. También mostramos cómo se hace cada número." },
        { label: "Para quién", text: "Es para quien la lee y para quien quiere ver cómo se arma." },
      ],
      bleed: true,
      enter: { x: "-60%" },
    },
    {
      handle: "expedientedelartista.uy",
      short: "Expediente",
      joined: "23 nov",
      image: "/cuentas/expedientedelartista.uy.webp",
      tag: "Desde el 23 de noviembre de 2026",
      lead: "El Expediente del Artista es una herramienta que armamos nosotros.",
      notes: [
        {
          label: "Para qué sirve",
          text: "Para que un artista ordene su proyecto. Le dimos una cuenta propia para explicarla con calma.",
        },
        { label: "Para quién", text: "Le habla al artista que quiere poner su proyecto en orden." },
      ],
      link: { href: "/expediente-del-artista", label: "Ver el Expediente" },
      enter: { x: "60%" },
    },
    {
      handle: "artistasemergentes.uy",
      short: "Emergentes",
      joined: "23 nov",
      image: "/cuentas/artistasemergentes.uy.webp",
      tag: "Desde el 23 de noviembre de 2026",
      lead: "Nació para acompañar a quienes están dando los primeros pasos.",
      notes: [
        { label: "Cómo lo hace", text: "Con carruseles y animaciones 3D. Todo en esta cuenta está pensado para ese momento." },
        { label: "Para quién", text: "Si estás arrancando como artista, te habla a vos." },
      ],
      enter: { y: "60%" },
    },
    {
      handle: "bandasporelmundo",
      short: "El mundo",
      joined: "3 dic",
      image: "/cuentas/bandasporelmundo.webp",
      tag: "Desde el 3 de diciembre de 2026",
      lead: "Cuenta cómo empezaron las bandas más conocidas. Porque todas tuvieron un comienzo.",
      notes: [
        { label: "Cómo llegó", text: "Fue la última en sumarse a las siete." },
        { label: "Para quién", text: "Es para quien quiere saber qué hubo antes de la fama." },
      ],
      enter: { scale: 0.3 },
    },
  ],
};
