// SEO condivisa (fase 4): URL canonico di produzione e helper metadata.
// Titoli/descrizioni in tedesco (lingua di default del sito).
import type { Metadata } from "next";

export const SITE_URL = "https://mathe-teacher.vercel.app";
export const SITE_NAME = "Mathe Teacher";

export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "de_DE",
      url,
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [{ url: `${SITE_URL}/og.svg`, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${SITE_NAME}`,
      description,
      images: [`${SITE_URL}/og.svg`],
    },
  };
}
