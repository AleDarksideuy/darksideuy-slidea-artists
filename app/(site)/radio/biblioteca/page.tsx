import type { Metadata } from "next";

import Library from "./Library";

export const metadata: Metadata = {
  title: "Tu biblioteca",
  robots: { index: false },
};

export default function LibraryPage() {
  return <Library />;
}
