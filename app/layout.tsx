import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceWorker from "@/components/ServiceWorker";
import { ProgressProvider } from "@/lib/progress";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const DESCRIPTION =
  "Interaktive Mathematik für die 5. und 6. Klasse Gymnasium in Bayern (LehrplanPLUS): kurze Lektionen, Labore zum Anfassen, Aufgaben mit Fehlerdiagnose. DE / IT / EN.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mathe Teacher — Mathematik Klasse 5 + 6 Gymnasium Bayern",
    template: "%s · Mathe Teacher",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "de_DE",
    url: `${SITE_URL}/`,
    title: "Mathe Teacher — Mathe verstehen, nicht nur üben.",
    description: DESCRIPTION,
    images: [{ url: `${SITE_URL}/og.svg`, width: 1200, height: 630, alt: SITE_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mathe Teacher — Mathe verstehen, nicht nur üben.",
    description: DESCRIPTION,
    images: [`${SITE_URL}/og.svg`],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0e7c66",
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
        <ServiceWorker />
      </body>
    </html>
  );
}
