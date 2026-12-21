import type { Metadata } from "next";
import { blocks } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(
  { params }: { params: Promise<{ code: string }> },
): Promise<Metadata> {
  const { code } = await params;
  const block = blocks.find((b) => b.code === code);
  if (!block) return pageMetadata("/labor", "Labor-Challenges", "Interaktive Mathe-Labore für die 5. Klasse Gymnasium Bayern.");
  return pageMetadata(
    `/labor/${block.code}`,
    `Labor ${block.code}: ${block.labTitle.de}`,
    `${block.labGoal.de} (${block.nameDe}, 5. Klasse Gymnasium Bayern, LehrplanPLUS.)`,
  );
}

export default function LaborCodeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
