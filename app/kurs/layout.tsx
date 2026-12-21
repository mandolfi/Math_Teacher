import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/kurs",
  "Dein Lernweg — alle 7 Lernbereiche",
  "Die Lernkarte für die 5. Klasse Gymnasium Bayern: 28 Lektionen, 7 Labor-Challenges, Level und Abzeichen nach dem LehrplanPLUS.",
);

export default function KursLayout({ children }: { children: React.ReactNode }) {
  return children;
}
