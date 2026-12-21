import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/wiederholen",
  "Gezielt wiederholen",
  "Wiederholen, was wirklich wackelt: Aufgaben genau zu den Fehlertypen, die sich bei deinem Kind häufen. 5. Klasse Gymnasium Bayern.",
);

export default function WiederholenLayout({ children }: { children: React.ReactNode }) {
  return children;
}
