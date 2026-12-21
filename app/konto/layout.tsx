import type { Metadata } from "next";

// Pagina account/personale: fuori dagli indici.
export const metadata: Metadata = {
  title: "Mein Konto",
  robots: { index: false, follow: false },
};

export default function KontoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
