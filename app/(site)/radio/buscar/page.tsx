import type { Metadata } from "next";
import { Suspense } from "react";

import RadioSearch from "./RadioSearch";

export const metadata: Metadata = {
  title: "Buscar",
  alternates: { canonical: "/radio/buscar" },
};

export default function SearchPage() {
  return (
    <Suspense>
      <RadioSearch />
    </Suspense>
  );
}
