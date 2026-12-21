"use client";
import { useRef, useState } from "react";
import { parseGermanNumber, type ErrorTag } from "@/lib/math";
import { diagnoseGen, isCorrect, type GenExercise } from "@/lib/exercise-types";
import { errorFeedback, ui, type Lang } from "@/lib/i18n";
import Visual from "./Visual";

export interface ExerciseResult {
  solved: boolean;
  firstTry: boolean;
  tag?: ErrorTag;
}

/**
 * Carta esercizio unificata: prompt, visual, opzioni o input numerico
 * (virgola tedesca), diagnosi errore, secondo tentativo guidato,
 * soluzione passo passo solo dopo i tentativi.
 * mode "exam": niente feedback, una sola risposta, onResult subito.
 */
export default function ExerciseCard({
  ex, lang, mode = "practice", onResult, onNext, nextLabel,
}: {
  ex: GenExercise;
  lang: Lang;
  mode?: "practice" | "exam";
  onResult: (r: ExerciseResult) => void;
  onNext?: () => void;
  nextLabel?: string;
}) {
  const [input, setInput] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [state, setState] = useState<"open" | "wrong" | "solved" | "revealed">("open");
  const [tag, setTag] = useState<ErrorTag>("generic");
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (given: number) => {
    if (state === "solved" || state === "revealed") return;
    if (mode === "exam") {
      const ok = isCorrect(ex, given);
      setState(ok ? "solved" : "revealed");
      onResult({ solved: ok, firstTry: ok, tag: ok ? undefined : diagnoseGen(ex, given) });
      return;
    }
    if (isCorrect(ex, given)) {
      setState("solved");
      onResult({ solved: true, firstTry: attempts === 0, tag: attempts > 0 ? tag : undefined });
    } else {
      const t = diagnoseGen(ex, given);
      setTag(t);
      if (attempts >= 1) {
        setState("revealed");
        onResult({ solved: false, firstTry: false, tag: t });
      } else {
        setAttempts(1);
        setState("wrong");
        setInput("");
        inputRef.current?.focus();
      }
    }
  };

  const submitInput = () => {
    const value = parseGermanNumber(input);
    if (Number.isFinite(value)) submit(value);
  };

  const done = state === "solved" || state === "revealed";

  return (
    <div>
      <p className="exercise-q">{ex.prompt[lang]}</p>
      {ex.visual && <div className="anim" style={{ margin: "14px 0" }}><Visual visual={ex.visual} /></div>}

      {(ex.options || ex.optionsL) ? (
        <div className="options">
          {(ex.optionsL ? ex.optionsL.map((o) => o[lang]) : ex.options!).map((opt, i) => (
            <button key={i}
              className={`option${done && mode !== "exam" && i === ex.answer ? " right" : ""}`}
              onClick={() => submit(i)}
              disabled={done}>
              {opt}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="answer-row">
            <input ref={inputRef} className="answer-input" value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") submitInput(); }}
              inputMode="decimal" aria-label={ui.yourAnswer[lang]}
              placeholder={ui.yourAnswer[lang]}
              disabled={done} />
            {ex.unit && <span className="slider-val" aria-hidden>{ex.unit}</span>}
            <button className="btn primary" onClick={submitInput} disabled={done}>
              {ui.checkAnswer[lang]}
            </button>
          </div>
          <div className="math-keys" aria-hidden>
            <button tabIndex={-1} onClick={() => setInput((s) => (s.startsWith("-") ? s.slice(1) : "-" + s))}>−</button>
            <button tabIndex={-1} onClick={() => setInput((s) => s + ",")}>,</button>
          </div>
        </>
      )}

      {mode !== "exam" && state === "wrong" && (
        <div className="feedback no" aria-live="polite">
          <p>{errorFeedback[tag][lang]}</p>
          <p style={{ marginTop: 10 }}><b>{ui.hint[lang]}:</b> {ex.hint[lang]}</p>
          <p style={{ marginTop: 10 }}><b>{ui.tryAgain[lang]}!</b></p>
        </div>
      )}
      {mode !== "exam" && state === "solved" && (
        <div className="feedback ok" aria-live="polite">
          <p><b>{ui.correct[lang]}</b></p>
          {ex.solution.map((s, i) => <p key={i} style={{ marginTop: 6 }}>{s[lang]}</p>)}
        </div>
      )}
      {mode !== "exam" && state === "revealed" && (
        <div className="feedback no" aria-live="polite">
          <p>{errorFeedback[tag][lang]}</p>
          <p style={{ marginTop: 10 }}><b>{ui.solution[lang]}:</b></p>
          <ol className="steps">
            {ex.solution.map((s, i) => <li key={i}>{s[lang]}</li>)}
          </ol>
        </div>
      )}

      {onNext && (mode === "exam" ? done : true) && (
        <div className="cta-row">
          <button className="btn ghost" onClick={onNext}>
            {nextLabel ?? `${ui.newExercise[lang]} →`}
          </button>
        </div>
      )}
    </div>
  );
}
