/* ═══════════════════════════════════════════════════════════════
   POSTULACIÓN A DARKSIDE SPOTLIGHT
   El formulario de /spotlight/postulate replica el Google Form
   "Formulario de ingreso" y le manda las respuestas a ese mismo form:
   llegan a sus respuestas (y a su planilla, si tiene) como si la persona
   lo hubiera completado en Google.

   Si se cambia el Google Form (preguntas nuevas, otro orden, opciones),
   hay que actualizar esta lista: cada "entry" es el número de la
   pregunta en Google. Se leen abriendo el form publicado y buscando
   "entry." en el código de la página.
   Editar: https://docs.google.com/forms/d/15eGi-cfAc_Vcr3PSMO-1xZxFj0UBCEztoBunI5AVh4Y/edit
   ═══════════════════════════════════════════════════════════════ */

export const FORM_ACTION =
  "https://docs.google.com/forms/d/e/1FAIpQLSel2ecmLusoB42bVDy_4PFQIWedLutoZ4o_kkdVJwuCvgPizA/formResponse";

export type FieldKind =
  "text" | "email" | "tel" | "url" | "textarea" | "date" | "yesno" | "consent";

export interface Field {
  entry: number;
  label: string;
  help?: string;
  kind: FieldKind;
  required?: boolean;
  placeholder?: string;
  /* consent: el texto exacto de la opción en Google (se envía tal cual) */
  consent?: string;
  autoComplete?: string;
}

export interface Step {
  /* índice de la sección en Google (para pageHistory) */
  page: number;
  title: string;
  intro?: string;
  fields: Field[];
}

/* Canción 1 es obligatoria; 2 a 5 se suman con "Agregar otra canción" */
export const SONGS: { title: Field; link: Field }[] = [
  [1003935321, 757373533],
  [1175712232, 1309734589],
  [1269265281, 1350465384],
  [392859188, 1751417390],
  [1917762520, 197156368],
].map(([title, link], i) => ({
  title: {
    entry: title,
    label: `Canción ${i + 1} · Título`,
    kind: "text",
    required: i === 0,
  },
  link: {
    entry: link,
    label: `Canción ${i + 1} · Link`,
    help:
      i === 0
        ? "Spotify, YouTube, Bandcamp, SoundCloud o Apple Music."
        : undefined,
    kind: "url",
    required: i === 0,
    placeholder: "https://",
  },
}));

export const HAS_UNRELEASED = 1271782668;

export const STEPS: Step[] = [
  {
    page: 0,
    title: "Tu proyecto",
    intro:
      "Con esto armamos tu espacio en Darkside Spotlight. Te lleva unos 5 minutos.",
    fields: [
      {
        entry: 1304146378,
        label: "Nombre artístico",
        help: "Como querés que aparezca en la plataforma.",
        kind: "text",
        required: true,
      },
      {
        entry: 2048708265,
        label: "Tu nombre y apellido",
        help: "De quien completa el formulario.",
        kind: "text",
        required: true,
        autoComplete: "name",
      },
      {
        entry: 1490145085,
        label: "País",
        kind: "text",
        required: true,
        autoComplete: "country-name",
      },
      {
        entry: 1759864039,
        label: "Ciudad",
        kind: "text",
        required: true,
        autoComplete: "address-level2",
      },
      {
        entry: 823435454,
        label: "WhatsApp",
        help: "Con el código de país.",
        kind: "tel",
        required: true,
        placeholder: "+598 99 123 456",
        autoComplete: "tel",
      },
      {
        entry: 47511795,
        label: "Mail",
        kind: "email",
        required: true,
        autoComplete: "email",
      },
      {
        entry: 210646674,
        label: "Género o géneros",
        kind: "text",
        required: true,
        placeholder: "Ej.: rock alternativo, trap, folk",
      },
      {
        entry: 507267849,
        label: "Bio corta",
        help: "Contá tu proyecto en pocas líneas. Es el texto que va a acompañar tu música.",
        kind: "textarea",
        required: true,
      },
      {
        entry: 39576083,
        label: "Instagram",
        help: "Tu usuario, con @.",
        kind: "text",
        required: true,
        placeholder: "@tuproyecto",
      },
      {
        entry: 572042166,
        label: "Otras redes",
        help: "TikTok, YouTube, Facebook… (opcional)",
        kind: "text",
      },
      {
        entry: 151249195,
        label: "Foto del proyecto",
        help: "Link a una foto en buena calidad (Google Drive, Dropbox o WeTransfer). Revisá que el link sea público.",
        kind: "url",
        required: true,
        placeholder: "https://",
      },
    ],
  },
  {
    page: 1,
    title: "Tu música",
    intro:
      "Elegí hasta 5 canciones: tus últimos lanzamientos o lo que mejor te representa hoy.",
    fields: [
      /* las canciones (SONGS) se dibujan antes de estos campos */
      {
        entry: 1741475437,
        label: "¿Alguna es una pieza especial?",
        help: "Un en vivo, una sesión, un videoclip… Contanos cuál y por qué. (Opcional)",
        kind: "textarea",
      },
      {
        entry: HAS_UNRELEASED,
        label: "¿Tenés un tema inédito para mostrar como adelanto?",
        help: "Lo mostramos en un espacio especial, solo un minuto, y aclarando que es inédito.",
        kind: "yesno",
        required: true,
      },
    ],
  },
  {
    page: 2,
    title: "Tu tema inédito",
    intro:
      "Se muestra un fragmento de hasta un minuto, como adelanto, hasta la fecha de lanzamiento.",
    fields: [
      {
        entry: 341605535,
        label: "Título del tema",
        kind: "text",
        required: true,
      },
      {
        entry: 1224971426,
        label: "Link a la pista",
        help: "Google Drive, Dropbox o WeTransfer. Si podés, en WAV o MP3 de buena calidad.",
        kind: "url",
        required: true,
        placeholder: "https://",
      },
      {
        entry: 1773209887,
        label: "Créditos",
        help: "Composición, producción, mezcla, masterización, músicos invitados.",
        kind: "textarea",
        required: true,
      },
      {
        entry: 651156618,
        label: "Link a la portada",
        kind: "url",
        required: true,
        placeholder: "https://",
      },
      {
        entry: 674870702,
        label: "Fecha de lanzamiento",
        help: "Si todavía no la tenés, poné una aproximada.",
        kind: "date",
        required: true,
      },
      {
        entry: 693552352,
        label: "Autorización del adelanto",
        kind: "consent",
        required: true,
        consent:
          "Autorizo a Darkside UY a mostrar un fragmento de hasta un minuto de este tema inédito en su plataforma web, como adelanto y con los créditos correspondientes.",
      },
    ],
  },
  {
    page: 3,
    title: "Último paso",
    fields: [
      {
        entry: 327121559,
        label: "Autorización",
        kind: "consent",
        required: true,
        consent:
          "Autorizo a Darkside UY a mostrar mi música, mi foto y mi bio en su plataforma web, con los créditos correspondientes. Puedo pedir que se retire cuando quiera.",
      },
      {
        entry: 1194719590,
        label: "¿Algo más que quieras contarnos?",
        help: "(Opcional)",
        kind: "textarea",
      },
    ],
  },
];
