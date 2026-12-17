import type { Metadata } from "next";

import Presets from "./Presets";

export const metadata: Metadata = {
  title: "Presets",
  robots: { index: false },
};

export default function PresetsPage() {
  return <Presets />;
}
