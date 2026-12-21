"use client";
// Fase 4: barra avanzamento lezione (passi completati) + XP di sessione.
import type { Lang } from "@/lib/i18n";
import { SESSION_XP_MAX, lessonUi } from "@/lib/lesson-interactions";
import styles from "./lesson.module.css";

export default function LessonProgress({ steps, sessionXp, lang }: {
  steps: { label: string; done: boolean }[];
  sessionXp: number;
  lang: Lang;
}) {
  const done = steps.filter((s) => s.done).length;
  return (
    <div className={styles.progressWrap}>
      <div className={styles.progressTop}>
        <span className={styles.progressLabel}>
          {lessonUi.progressLabel[lang]}: {done}/{steps.length}
        </span>
        <span className={styles.xpChip}>
          {lessonUi.sessionXp[lang]}: {sessionXp}/{SESSION_XP_MAX} XP
        </span>
      </div>
      <div
        className={styles.segments}
        role="progressbar"
        aria-label={lessonUi.progressLabel[lang]}
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={done}
      >
        {steps.map((s, i) => (
          <div key={i} className={`${styles.segment}${s.done ? ` ${styles.segmentDone}` : ""}`}>
            {s.done ? "✓" : i + 1}<span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
