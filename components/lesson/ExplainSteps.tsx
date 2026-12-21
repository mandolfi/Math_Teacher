"use client";
// Fase 4: spiegazione a passi brevi invece di un muro di testo.
// Un paragrafo alla volta con "Continua a leggere"; termini in <details>.
import { useEffect, useRef, useState } from "react";
import type { L, Lang } from "@/lib/i18n";
import { ui } from "@/lib/i18n";
import { lessonUi } from "@/lib/lesson-interactions";
import styles from "./lesson.module.css";

export default function ExplainSteps({ explain, terms, lang, onAllRead }: {
  explain: L[];
  terms: { de: string; gloss: L }[];
  lang: Lang;
  onAllRead: () => void;
}) {
  const [shown, setShown] = useState(1);
  const fired = useRef(false);
  const allShown = shown >= explain.length;

  useEffect(() => {
    if (allShown && !fired.current) {
      fired.current = true;
      onAllRead();
    }
  }, [allShown, onAllRead]);

  return (
    <div>
      {explain.slice(0, shown).map((para, i) => (
        <div className={styles.explainStep} key={i}>
          <span className={styles.stepCount}>
            {lessonUi.step[lang]} {i + 1} {lessonUi.of[lang]} {explain.length}
          </span>
          <p>{para[lang]}</p>
        </div>
      ))}
      {!allShown && (
        <div className="cta-row">
          <button type="button" className="btn primary" onClick={() => setShown((s) => s + 1)}>
            {lessonUi.readNext[lang]} ↓
          </button>
          <button type="button" className="btn ghost" onClick={() => setShown(explain.length)}>
            {lessonUi.showAll[lang]}
          </button>
        </div>
      )}
      <details className={styles.termsBox}>
        <summary>{ui.terms[lang]}</summary>
        <div className="terms">
          {terms.map((term) => (
            <div className="term" key={term.de}><b>{term.de}</b><span>{term.gloss[lang]}</span></div>
          ))}
        </div>
      </details>
    </div>
  );
}
