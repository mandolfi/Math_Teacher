import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ProgressProvider } from "@/lib/progress";

export const metadata: Metadata = {
  title: "Mathe Teacher — Mathematik 5. Klasse Gymnasium Bayern",
  description:
    "Interaktive Mathematik für die 5. Klasse Gymnasium in Bayern (LehrplanPLUS): kurze Lektionen, Labore zum Anfassen, Aufgaben mit Fehlerdiagnose. DE / IT / EN.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>
        <ProgressProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </ProgressProvider>
      </body>
    </html>
  );
}
