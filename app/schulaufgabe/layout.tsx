import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/schulaufgabe",
  "Schulaufgaben-Simulation",
  "Schulaufgaben üben wie in der Schule: mit Zeit, ohne Taschenrechner, mit Punktestand und Auswertung pro Fehlertyp. 5. Klasse Gymnasium Bayern.",
);

export default function SchulaufgabeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
