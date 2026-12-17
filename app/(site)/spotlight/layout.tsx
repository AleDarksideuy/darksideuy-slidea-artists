import type { Metadata } from "next";

import RadioShell from "./RadioShell";

export const metadata: Metadata = {
  title: {
    default: "Darkside Spotlight",
    template: "%s — Darkside Spotlight",
  },
  description:
    "Darkside Spotlight: la vitrina de Darkside UY para artistas que quieren promocionar su música. Escuchá sus temas, sus lanzamientos y el perfil de cada uno.",
  alternates: { canonical: "/spotlight" },
};

export default function RadioLayout({ children }: LayoutProps<"/spotlight">) {
  return <RadioShell>{children}</RadioShell>;
}
