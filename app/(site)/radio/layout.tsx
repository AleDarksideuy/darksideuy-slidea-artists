import type { Metadata } from "next";

import RadioShell from "./RadioShell";

export const metadata: Metadata = {
  title: {
    default: "Darkside Radio",
    template: "%s — Darkside Radio",
  },
  description:
    "Darkside Radio 2.0: la plataforma de música de Darkside UY. Escuchá a los artistas emergentes del programa y entrá al portal de cada uno.",
  alternates: { canonical: "/radio" },
};

export default function RadioLayout({ children }: LayoutProps<"/radio">) {
  return <RadioShell>{children}</RadioShell>;
}
