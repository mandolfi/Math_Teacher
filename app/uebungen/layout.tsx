import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/uebungen",
  "Übungsaufgaben mit Fehlerdiagnose",
  "40+ Aufgabentypen für die 5. Klasse Gymnasium Bayern mit immer neuen Zahlen — und einer Erklärung, welcher Gedanke bei einem Fehler falsch war.",
);

export default function UebungenLayout({ children }: { children: React.ReactNode }) {
  return children;
}
