"use client";
// Vista corso materia: blocchi -> lezioni (missione/spiegazione/esempio/
// errore/check) + esercizi banca + challenge. XP nel registro famiglia.
import { useMemo, useState } from "react";
import type { SubjectBlock, SubjectCourse, SubjectLesson } from "@/lib/subject-engine";
import { useProgress } from "@/lib/progress";
import type { L, Lang } from "@/lib/i18n";
import SubjectExerciseCard from "./SubjectExerciseCard";

const txt = {
  lessons: { de: "Lektionen", it: "Lezioni", en: "Lessons" } as L,
  exercises: { de: "Übungen", it: "Esercizi", en: "Exercises" } as L,
  challenge: { de: "Challenge", it: "Challenge", en: "Challenge" } as L,
  mission: { de: "🎯 Mission", it: "🎯 Missione", en: "🎯 Mission" } as L,
  example: { de: "Beispiel", it: "Esempio", en: "Example" } as L,
  mistake: { de: "⚠️ Typischer Fehler", it: "⚠️ Errore tipico", en: "⚠️ Typical mistake" } as L,
  remember: { de: "Merke dir", it: "Ricorda", en: "Remember" } as L,
  check: { de: "Mini-Check", it: "Mini-check", en: "Mini-check" } as L,
  done: { de: "Lektion geschafft! +20 XP", it: "Lezione completata! +20 XP", en: "Lesson done! +20 XP" } as L,
  finishLesson: { de: "Lektion abschließen", it: "Completa la lezione", en: "Finish lesson" } as L,
  nextExercise: { de: "Nächste Übung →", it: "Prossimo esercizio →", en: "Next exercise →" } as L,
  roundDone: { de: "Runde geschafft! ⭐", it: "Giro completato! ⭐", en: "Round done! ⭐" } as L,
  again: { de: "Noch eine Runde", it: "Un altro giro", en: "Another round" } as L,
  challengeDone: { de: "Challenge geschafft! ⭐", it: "Challenge completata! ⭐", en: "Challenge done! ⭐" } as L,
};

function LessonView({ lesson, lang }: { lesson: SubjectLesson; lang: Lang }) {
  const { p, completeLesson } = useProgress();
  const [picked, setPicked] = useState<number | null>(null);
  const done = p.lessonsDone.includes(lesson.id);
  return (
    <article style={{ display: "grid", gap: 12 }}>
      <h3 style={{ margin: 0 }}>{lesson.title[lang]} · {lesson.minutes} Min</h3>
      <p style={{ margin: 0 }}><strong>{txt.mission[lang]}:</strong> {lesson.mission[lang]}</p>
      {lesson.explain.map((e, i) => <p key={i} style={{ margin: 0 }}>{e[lang]}</p>)}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {lesson.terms.map((term) => (
          <span key={term.de} className="chip" title={`${term.it} / ${term.en}`}>{term.de}</span>
        ))}
      </div>
      <div className="lab-stage" style={{ display: "grid", gap: 6 }}>
        <strong>{txt.example[lang]}: {lesson.example.title[lang]}</strong>
        {lesson.example.steps.map((s, i) => <p key={i} style={{ margin: 0 }}>{i + 1}. {s[lang]}</p>)}
      </div>
      <p style={{ margin: 0 }}>{txt.mistake[lang]}: {lesson.mistake[lang]}</p>
      <ul style={{ margin: 0, paddingLeft: 20 }}>
        {lesson.remember.map((r, i) => <li key={i}>{r[lang]}</li>)}
      </ul>
      <div style={{ display: "grid", gap: 8 }}>
        <strong>{txt.check[lang]}: {lesson.check.question[lang]}</strong>
        {lesson.check.options.map((o, i) => (
          <button key={o} type="button" onClick={() => setPicked(i)}
            style={{
              minHeight: 48, padding: "10px 16px", borderRadius: 12, textAlign: "left",
              border: "2px solid var(--line, #ccc)", cursor: "pointer", fontSize: 16,
              background: picked === i
                ? (i === lesson.check.answer ? "#d9f2d9" : "#f8d7d7")
                : "var(--card, #fff)",
            }}>{o}</button>
        ))}
        {picked !== null && <p role="status" style={{ margin: 0 }}>{lesson.check.explain[lang]}</p>}
      </div>
      {done
        ? <p role="status" style={{ margin: 0 }}>✅ {txt.done[lang]}</p>
        : (
          <button type="button" className="btn primary" style={{ minHeight: 48 }}
            disabled={picked !== lesson.check.answer}
            onClick={() => completeLesson(lesson.id)}>
            {txt.finishLesson[lang]}
          </button>
        )}
    </article>
  );
}

function ExerciseRound({ block, lang }: { block: SubjectBlock; lang: Lang }) {
  const { recordExercise } = useProgress();
  const [round, setRound] = useState(0);
  const [idx, setIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const session = useMemo(() => {
    const all = [...block.exercises];
    const seed = round * 997 + block.code.length * 31;
    return all
      .map((e, i) => ({ e, k: (i * 2654435761 + seed * 40503) % 100000 }))
      .sort((a, b) => a.k - b.k)
      .slice(0, Math.min(8, all.length))
      .map((x) => x.e);
  }, [block, round]);

  if (idx >= session.length) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        <p role="status" style={{ fontSize: 20, margin: 0 }}>{txt.roundDone[lang]}</p>
        <button type="button" className="btn primary" style={{ minHeight: 48 }}
          onClick={() => { setRound(round + 1); setIdx(0); setAnswered(false); }}>
          {txt.again[lang]}
        </button>
      </div>
    );
  }
  const ex = session[idx];
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <p className="eyebrow" style={{ margin: 0 }}>{idx + 1}/{session.length}</p>
      <SubjectExerciseCard
        key={`${round}-${ex.id}`}
        ex={ex} lang={lang} seed={round * 131 + idx * 17 + 7}
        onDone={(solved, firstTry) => {
          recordExercise(solved, firstTry, undefined, {
            block: String(block.grade), type: ex.id, level: ex.difficulty,
          });
          setAnswered(true);
        }}
      />
      {answered && (
        <button type="button" className="btn primary" style={{ minHeight: 48 }}
          onClick={() => { setIdx(idx + 1); setAnswered(false); }}>
          {txt.nextExercise[lang]}
        </button>
      )}
    </div>
  );
}

export default function SubjectCourseView({
  course, lang, Challenge,
}: {
  course: SubjectCourse;
  lang: Lang;
  Challenge?: React.ComponentType<{ lang: Lang; onComplete: () => void }>;
}) {
  const { completeLab, isLabDone } = useProgress();
  const [blockCode, setBlockCode] = useState(course.blocks[0]?.code);
  const [tab, setTab] = useState<"lessons" | "exercises" | "challenge">("lessons");
  const [lessonId, setLessonId] = useState<string | null>(null);
  const block = course.blocks.find((b) => b.code === blockCode) ?? course.blocks[0];
  if (!block) return null;
  const lesson = block.lessons.find((l) => l.id === lessonId) ?? block.lessons[0];

  const tabBtn = (id: typeof tab, label: string) => (
    <button type="button" aria-pressed={tab === id} onClick={() => setTab(id)}
      style={{
        minHeight: 48, padding: "10px 18px", borderRadius: 999, cursor: "pointer",
        border: "2px solid var(--line, #ccc)", fontSize: 16,
        background: tab === id ? "var(--accent, #345)" : "var(--card, #fff)",
        color: tab === id ? "#fff" : "inherit",
      }}>{label}</button>
  );

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "grid", gap: 10 }}>
        {course.blocks.map((b) => (
          <button key={b.code} type="button" aria-pressed={b.code === block.code}
            onClick={() => { setBlockCode(b.code); setLessonId(null); }}
            style={{
              minHeight: 52, padding: "12px 16px", borderRadius: 14, textAlign: "left",
              border: "2px solid var(--line, #ccc)", cursor: "pointer", fontSize: 17,
              background: b.code === block.code ? "#eef4ff" : "var(--card, #fff)",
            }}>
            <strong>{b.title[lang]}</strong>
            <span style={{ display: "block", fontSize: 14, opacity: 0.8 }}>{b.goal[lang]}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {tabBtn("lessons", `📖 ${txt.lessons[lang]}`)}
        {tabBtn("exercises", `✏️ ${txt.exercises[lang]}`)}
        {Challenge && tabBtn("challenge", `🏆 ${txt.challenge[lang]}`)}
      </div>

      {tab === "lessons" && lesson && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {block.lessons.map((l, i) => (
              <button key={l.id} type="button" aria-pressed={l.id === lesson.id}
                onClick={() => setLessonId(l.id)}
                style={{
                  minHeight: 44, padding: "8px 14px", borderRadius: 999, cursor: "pointer",
                  border: "2px solid var(--line, #ccc)",
                  background: l.id === lesson.id ? "#eef4ff" : "var(--card, #fff)",
                }}>{i + 1}. {l.title[lang]}</button>
            ))}
          </div>
          <LessonView key={lesson.id} lesson={lesson} lang={lang} />
        </div>
      )}

      {tab === "exercises" && <ExerciseRound key={block.code} block={block} lang={lang} />}

      {tab === "challenge" && Challenge && (
        <div style={{ display: "grid", gap: 12 }}>
          <h3 style={{ margin: 0 }}>{block.challenge.title[lang]}</h3>
          <p style={{ margin: 0 }}>{block.challenge.goal[lang]}</p>
          {isLabDone(block.code)
            ? <p role="status" style={{ margin: 0 }}>✅ {txt.challengeDone[lang]}</p>
            : <Challenge lang={lang} onComplete={() => completeLab(block.code, 60)} />}
        </div>
      )}
    </div>
  );
}
