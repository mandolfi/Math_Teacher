"use client";
import { useRef, useState } from "react";
import { applyMathKey, parseGermanNumber, type ErrorTag, type MathKey } from "@/lib/math";
import {
  diagnoseGen, isBossExercise, isCorrect,
  type ExerciseLevel, type GenExercise,
} from "@/lib/exercise-types";
import type { InteractionScore } from "@/lib/game";
import { errorFeedback, ui, type L, type Lang } from "@/lib/i18n";
import Visual from "./Visual";
import OrderInput from "./inputs/OrderInput";
import LineInput from "./inputs/LineInput";
import MatchInput from "./inputs/MatchInput";
import TableInput from "./inputs/TableInput";
import gameStyles from "./game.module.css";

export interface ExerciseResult {
  solved: boolean;
  firstTry: boolean;
  tag?: ErrorTag;
  /** fase 4: per badge Boss / combo / missione (coordinatore: vedi lib/game.ts) */
  boss?: boolean;
  block?: string;
  type?: string;
  level?: ExerciseLevel;
  /** interazioni: elementi corretti / totali */
  score?: number;
  total?: number;
}

const keyTxt = {
  keyboard: { de: "Mathe-Tastatur", it: "Tastiera matematica", en: "Maths keyboard" } as L,
  minus: { de: "Minuszeichen wechseln", it: "Cambia segno meno", en: "Toggle minus sign" } as L,
  comma: { de: "Komma", it: "Virgola", en: "Comma" } as L,
  backspace: { de: "Letzte Ziffer löschen", it: "Cancella ultima cifra", en: "Delete last digit" } as L,
  clear: { de: "Alles löschen", it: "Cancella tutto", en: "Clear all" } as L,
  enter: { de: "Antwort prüfen", it: "Controlla la risposta", en: "Check answer" } as L,
  digit: { de: "Ziffer", it: "Cifra", en: "Digit" } as L,
  partial: {
    de: "{a} von {b} richtig — schau dir den Tipp an und versuch es noch einmal.",
    it: "{a} su {b} giusti: guarda il suggerimento e riprova.",
    en: "{a} of {b} correct — read the hint and try again.",
  } as L,
};

/**
 * Carta esercizio unificata: prompt, visual, opzioni, input numerico
 * (virgola tedesca + tastiera matematica completa) o interazione
 * tappabile fase 4 (order/line/match/table), diagnosi errore, secondo
 * tentativo guidato, soluzione passo passo solo dopo i tentativi.
 * mode "exam": niente feedback, una sola risposta, onResult subito
 * (le interazioni funzionano uguali: un solo invio).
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
  const [partial, setPartial] = useState<{ score: number; total: number } | null>(null);
  const [ixKey, setIxKey] = useState(0); // rimonta l'interazione al 2° tentativo
  const inputRef = useRef<HTMLInputElement>(null);

  const meta = {
    boss: isBossExercise(ex), block: ex.block, type: ex.type, level: ex.level,
  };

  const submit = (given: number, score?: { score: number; total: number }) => {
    if (state === "solved" || state === "revealed") return;
    if (mode === "exam") {
      const ok = isCorrect(ex, given);
      setState(ok ? "solved" : "revealed");
      onResult({
        solved: ok, firstTry: ok,
        tag: ok ? undefined : diagnoseGen(ex, given),
        ...meta, ...(score ?? {}),
      });
      return;
    }
    if (isCorrect(ex, given)) {
      setState("solved");
      onResult({
        solved: true, firstTry: attempts === 0,
        tag: attempts > 0 ? tag : undefined,
        ...meta, ...(score ?? {}),
      });
    } else {
      const t = diagnoseGen(ex, given);
      setTag(t);
      if (score) setPartial(score);
      if (attempts >= 1) {
        setState("revealed");
        onResult({ solved: false, firstTry: false, tag: t, ...meta, ...(score ?? {}) });
      } else {
        setAttempts(1);
        setState("wrong");
        setInput("");
        setIxKey((k) => k + 1);
        inputRef.current?.focus();
      }
    }
  };

  const submitInput = () => {
    const value = parseGermanNumber(input);
    if (Number.isFinite(value)) submit(value);
  };

  const submitInteraction = (s: InteractionScore) =>
    submit(s.given, { score: s.score, total: s.total });

  const pressKey = (key: MathKey) => {
    setInput((s) => applyMathKey(s, key));
    inputRef.current?.focus();
  };

  const done = state === "solved" || state === "revealed";
  const ix = ex.interaction;

  return (
    <div>
      <p className="exercise-q">{ex.prompt[lang]}</p>
      {ex.visual && <div className="anim" style={{ margin: "14px 0" }}><Visual visual={ex.visual} /></div>}

      {ix ? (
        <div key={ixKey}>
          {ix.kind === "order" && (
            <OrderInput ix={ix} lang={lang} disabled={done} onSubmit={submitInteraction} />
          )}
          {ix.kind === "line" && (
            <LineInput ix={ix} lang={lang} disabled={done} onSubmit={submitInteraction} />
          )}
          {ix.kind === "match" && (
            <MatchInput ix={ix} lang={lang} disabled={done} onSubmit={submitInteraction} />
          )}
          {ix.kind === "table" && (
            <TableInput ix={ix} lang={lang} disabled={done} onSubmit={submitInteraction} />
          )}
        </div>
      ) : (ex.options || ex.optionsL) ? (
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
          <div className={gameStyles.keyboard} role="group" aria-label={keyTxt.keyboard[lang]}>
            {(["7", "8", "9", "backspace", "4", "5", "6", "clear",
              "1", "2", "3", "minus", "comma", "0", "slash"] as MathKey[]).map((key) => (
              <button key={key} type="button" className={gameStyles.key} disabled={done}
                aria-label={
                  key === "backspace" ? keyTxt.backspace[lang]
                  : key === "clear" ? keyTxt.clear[lang]
                  : key === "minus" ? keyTxt.minus[lang]
                  : key === "comma" ? keyTxt.comma[lang]
                  : key === "slash" ? "Bruchstrich /"
                  : `${keyTxt.digit[lang]} ${key}`
                }
                onClick={() => pressKey(key)}>
                {key === "backspace" ? "⌫" : key === "clear" ? "C" : key === "minus" ? "−" : key === "comma" ? "," : key === "slash" ? "/" : key}
              </button>
            ))}
            <button type="button"
              className={`${gameStyles.key} ${gameStyles.keyWide} ${gameStyles.keyEnter}`}
              disabled={done} aria-label={keyTxt.enter[lang]} onClick={submitInput}>
              ✓ {ui.checkAnswer[lang]}
            </button>
          </div>
        </>
      )}

      {mode !== "exam" && state === "wrong" && (
        <div className={`feedback no ${gameStyles.shake}`} aria-live="polite">
          <p>{errorFeedback[tag][lang]}</p>
          {partial && (
            <p style={{ marginTop: 10 }}>
              {keyTxt.partial[lang]
                .replace("{a}", String(partial.score))
                .replace("{b}", String(partial.total))}
            </p>
          )}
          <p style={{ marginTop: 10 }}><b>{ui.hint[lang]}:</b> {ex.hint[lang]}</p>
          <p style={{ marginTop: 10 }}><b>{ui.tryAgain[lang]}!</b></p>
        </div>
      )}
      {mode !== "exam" && state === "solved" && (
        <div className={`feedback ok ${gameStyles.pop}`} aria-live="polite">
          <p><b>{ui.correct[lang]}</b></p>
          {ex.solution.map((s, i) => <p key={i} style={{ marginTop: 6 }}>{s[lang]}</p>)}
        </div>
      )}
      {mode !== "exam" && state === "revealed" && (
        <div className={`feedback no ${gameStyles.shake}`} aria-live="polite">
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
