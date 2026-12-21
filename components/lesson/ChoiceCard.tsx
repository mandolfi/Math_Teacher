"use client";
// Fase 4: carta a scelta con feedback immediato — usata per la previsione
// (prima dell'animazione) e per il checkpoint (a metà lezione).
// XP di sessione solo se la prima risposta è giusta; onSolved chiamato una volta.
import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { ui } from "@/lib/i18n";
import type { Choice } from "@/lib/lesson-interactions";
import styles from "./lesson.module.css";

export default function ChoiceCard({
  choice,
  lang,
  xp,
  onSolved,
}: {
  choice: Choice;
  lang: Lang;
  xp: number;
  onSolved: (firstTry: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [state, setState] = useState<"open" | "wrong" | "right">("open");
  const attempts = useRef(0);
  const solved = useRef(false);

  function pick(i: number) {
    if (state === "right") return;
    attempts.current += 1;
    setSelected(i);
    if (i === choice.answer) {
      setState("right");
      if (!solved.current) {
        solved.current = true;
        onSolved(attempts.current === 1);
      }
    } else {
      setState("wrong");
    }
  }

  return (
    <div>
      <p className={styles.question}>{choice.question[lang]}</p>
      <div className="options" role="group" aria-label={choice.question[lang]}>
        {choice.options.map((opt, i) => (
          <button
            key={i}
            className={`option${selected === i ? " selected" : ""}${
              state === "right" && i === choice.answer ? " right" : ""}${
              state === "wrong" && selected === i ? " wrong" : ""}`}
            onClick={() => pick(i)}
            aria-pressed={selected === i}
            disabled={state === "right"}
          >
            {opt[lang]}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {state === "wrong" && (
          <div className={styles.feedbackHint}>
            <p><b>{ui.notYet[lang]}</b></p>
            <p>{choice.hint[lang]}</p>
          </div>
        )}
        {state === "right" && (
          <div className={styles.feedbackOk}>
            <p>
              <b>{ui.correct[lang]}</b>
              {attempts.current === 1 && <span className={styles.xpBadge}>+{xp} XP</span>}
            </p>
            <p>{choice.feedback[lang]}</p>
          </div>
        )}
      </div>
    </div>
  );
}
