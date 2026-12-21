import type { Metadata } from "next";
import { findLesson } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> },
): Promise<Metadata> {
  const { id } = await params;
  const found = findLesson(id);
  if (!found) return pageMetadata("/kurs", "Lektionen", "Interaktive Mathe-Lektionen für die 5. Klasse Gymnasium Bayern.");
  const { block, lesson } = found;
  return pageMetadata(
    `/lektion/${lesson.id}`,
    `${lesson.title.de} (${block.code})`,
    `${lesson.hook.de} Interaktive Lektion mit Mission, Vorhersage und Labor-Challenge — 5. Klasse Gymnasium Bayern, LehrplanPLUS.`,
  );
}

export default function LessonLayout({ children }: { children: React.ReactNode }) {
  return children;
}
