import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/labor",
  "Labor-Challenges zum Anfassen",
  "7 interaktive Mathe-Labore für die 5. Klasse Gymnasium Bayern: Zahlengerade ziehen, Skalen ändern, Flächen bauen — verstehen durch Ausprobieren.",
);

export default function LaborLayout({ children }: { children: React.ReactNode }) {
  return children;
}
