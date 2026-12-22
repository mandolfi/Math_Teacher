import type { MetadataRoute } from "next";
import { blocks } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const main: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/kurs`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/labor`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/uebungen`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/schulaufgabe`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/wiederholen`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/fach`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/grundschule`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/familie`, changeFrequency: "monthly", priority: 0.7 },
    ...["deutsch", "englisch", "geographie", "natur-technik"].flatMap((f) =>
      [5, 6].map((g) => ({
        url: `${SITE_URL}/fach/${f}?klasse=${g}`,
        changeFrequency: "monthly" as const, priority: 0.8,
      }))),
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];
  const labs = blocks.map((b) => ({
    url: `${SITE_URL}/labor/${b.code}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  const lessons = blocks.flatMap((b) =>
    b.lessons.map((l) => ({
      url: `${SITE_URL}/lektion/${l.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  );
  const gradeVariants = ["/", "/kurs", "/labor", "/uebungen", "/schulaufgabe", "/wiederholen"]
    .map((path) => ({
      url: `${SITE_URL}${path}?klasse=6`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  return [...main, ...gradeVariants, ...labs, ...lessons];
}
