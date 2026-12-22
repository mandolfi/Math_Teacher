"use client";
// Selettore classe (fase 5): link condivisibili ?klasse=5|6, stato attivo
// evidente, target touch >= 44px. basePath = pagina corrente senza query.
import Link from "next/link";
import { GRADES, classSelectorTexts } from "@/lib/classes";
import type { Lang } from "@/lib/i18n";

export default function ClassSelector({
  grade,
  lang,
  basePath,
  onSelect,
}: {
  grade: number;
  lang: Lang;
  basePath: string;
  onSelect?: (grade: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label={classSelectorTexts.choose[lang]}
      style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "14px 0" }}
    >
      <span className="small" style={{ fontWeight: 700 }}>
        {classSelectorTexts.choose[lang]}:
      </span>
      {GRADES.map((g) => {
        const active = g.grade === grade;
        return (
          <Link
            key={g.grade}
            href={`${basePath}?klasse=${g.grade}`}
            aria-current={active ? "true" : undefined}
            onClick={() => onSelect?.(g.grade)}
            className={`btn ${active ? "primary" : "ghost"}`}
            style={{ minHeight: 44, display: "inline-flex", alignItems: "center" }}
          >
            {active ? "✓ " : ""}{g.short[lang]}
          </Link>
        );
      })}
    </div>
  );
}
