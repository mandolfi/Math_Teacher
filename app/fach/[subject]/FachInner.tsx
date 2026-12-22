"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { courseFor } from "@/lib/subjects-content";
import { SUBJECTS, isSubjectId } from "@/lib/subjects";
import { useProgress } from "@/lib/progress";
import SubjectCourseView from "@/components/subjects/SubjectCourseView";
import type { L, Lang } from "@/lib/i18n";

const Loading = () => <p>…</p>;
const challenges: Record<string, React.ComponentType<{ lang: Lang; onComplete: () => void }>> = {
  deutsch: dynamic(() => import("@/components/subjects/DeutschChallenge"), { ssr: false, loading: Loading }),
  englisch: dynamic(() => import("@/components/subjects/EnglischChallenge"), { ssr: false, loading: Loading }),
  geographie: dynamic(() => import("@/components/subjects/GeographieChallenge"), { ssr: false, loading: Loading }),
  "natur-technik": dynamic(() => import("@/components/subjects/NaturTechnikChallenge"), { ssr: false, loading: Loading }),
};

const txt = {
  notFound: { de: "Dieses Fach kommt bald.", it: "Questa materia arriva presto.", en: "This subject is coming soon." } as L,
  back: { de: "← Alle Fächer", it: "← Tutte le materie", en: "← All subjects" } as L,
};

export default function FachInner({ subject, grade }: { subject: string; grade: number }) {
  const { p } = useProgress();
  const lang = p.lang;
  const info = SUBJECTS.find((s) => s.id === subject);
  const course = isSubjectId(subject) ? courseFor(subject, grade) : undefined;
  return (
    <main className="wrap" style={{ display: "grid", gap: 18, paddingTop: 24, paddingBottom: 40 }}>
      <Link href="/fach">{txt.back[lang]}</Link>
      <h1 style={{ margin: 0 }}>{info?.name[lang] ?? subject} · Klasse {grade}</h1>
      <div style={{ display: "flex", gap: 10 }}>
        {[5, 6].map((g) => (
          <Link key={g} href={`/fach/${subject}?klasse=${g}`} className="btn"
            aria-current={g === grade ? "page" : undefined}
            style={{ minHeight: 48, display: "inline-flex", alignItems: "center", padding: "10px 18px", fontWeight: g === grade ? 800 : 400 }}>
            Klasse {g}
          </Link>
        ))}
      </div>
      {course
        ? <SubjectCourseView course={course} lang={lang} Challenge={challenges[subject]} />
        : <p>{txt.notFound[lang]}</p>}
    </main>
  );
}
