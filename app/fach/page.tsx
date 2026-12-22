"use client";
// Selettore materia x classe (Gymnasium 5/6) + Grundschule + famiglia.
import Link from "next/link";
import { SUBJECTS } from "@/lib/subjects";
import { ALL_COURSES } from "@/lib/subjects-content";
import { useProgress } from "@/lib/progress";
import type { L } from "@/lib/i18n";

const txt = {
  title: { de: "Fächer", it: "Materie", en: "Subjects" } as L,
  sub: {
    de: "Mathematik, Deutsch, Englisch, Geographie, Natur und Technik — Klasse 5 und 6 Gymnasium Bayern.",
    it: "Matematica, tedesco, inglese, geografia, scienze e tecnica — Klasse 5 e 6 Gymnasium Baviera.",
    en: "Maths, German, English, geography, science — Years 5 and 6 Gymnasium Bavaria.",
  } as L,
  grundschule: { de: "🌈 Grundschule Klasse 1", it: "🌈 Grundschule Klasse 1", en: "🌈 Primary Year 1" } as L,
  familie: { de: "👨‍👩‍👧‍👦 Familie & Belohnungen", it: "👨‍👩‍👧‍👦 Famiglia e premi", en: "👨‍👩‍👧‍👦 Family & rewards" } as L,
  blocks: { de: "Blöcke", it: "blocchi", en: "blocks" } as L,
  lessons: { de: "Lektionen", it: "lezioni", en: "lessons" } as L,
};

const icons: Record<string, string> = {
  mathe: "🔢", deutsch: "📚", englisch: "🇬🇧", geographie: "🗺️",
  "natur-technik": "🔬", hsu: "🌱",
};

export default function FachPage() {
  const { p } = useProgress();
  const lang = p.lang;
  return (
    <main className="wrap" style={{ display: "grid", gap: 18, paddingTop: 24, paddingBottom: 40 }}>
      <h1 style={{ margin: 0 }}>{txt.title[lang]}</h1>
      <p style={{ margin: 0 }}>{txt.sub[lang]}</p>
      <div style={{ display: "grid", gap: 12 }}>
        {SUBJECTS.filter((s) => s.tracks.includes("gymnasium")).map((s) => (
          <section key={s.id} className="lab-stage" style={{ display: "grid", gap: 10 }}>
            <h2 style={{ margin: 0 }}>{icons[s.id]} {s.name[lang]}</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {[5, 6].map((grade) => {
                const course = ALL_COURSES.find((c) => c.subject === s.id && c.grade === grade);
                const href = s.id === "mathe"
                  ? `/kurs?klasse=${grade}`
                  : `/fach/${s.id}?klasse=${grade}`;
                const detail = s.id === "mathe"
                  ? ""
                  : course
                    ? ` · ${course.blocks.length} ${txt.blocks[lang]}, ${course.blocks.reduce((n, b) => n + b.lessons.length, 0)} ${txt.lessons[lang]}`
                    : "";
                return (
                  <Link key={grade} href={href} className="btn"
                    style={{ minHeight: 48, display: "inline-flex", alignItems: "center", padding: "10px 18px" }}>
                    Klasse {grade}{detail}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Link href="/grundschule" className="btn primary"
          style={{ minHeight: 52, display: "inline-flex", alignItems: "center", padding: "12px 20px", fontSize: 18 }}>
          {txt.grundschule[lang]}
        </Link>
        <Link href="/familie" className="btn"
          style={{ minHeight: 52, display: "inline-flex", alignItems: "center", padding: "12px 20px", fontSize: 18 }}>
          {txt.familie[lang]}
        </Link>
      </div>
    </main>
  );
}
