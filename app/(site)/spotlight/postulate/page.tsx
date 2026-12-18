import type { Metadata } from "next";

import Postulacion from "./Postulacion";

export const metadata: Metadata = {
  title: "Postulate",
  description: "Sumá tu música a Darkside Spotlight, la plataforma de artistas de Darkside UY. Completá el formulario en 5 minutos.",
};

export default function PostulatePage() {
  return <Postulacion />;
}
