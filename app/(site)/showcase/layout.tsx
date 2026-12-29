import type { Metadata } from "next";

import RadioShell from "./RadioShell";

export const metadata: Metadata = {
  title: {
    default: "Darkside Showcase",
    template: "%s — Darkside Showcase",
  },
  description:
    "Darkside Showcase: la vitrina de Darkside UY para artistas que quieren promocionar su música. Escuchá sus temas, sus lanzamientos y el perfil de cada uno.",
  alternates: { canonical: "/showcase" },
};

export default function RadioLayout({ children }: LayoutProps<"/showcase">) {
  return <RadioShell>{children}</RadioShell>;
}
