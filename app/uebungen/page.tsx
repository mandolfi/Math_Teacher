"use client";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  diagnose, formatDE, generateExercise, seededRng, EXERCISE_TYPES,
  type ErrorTag, type Exercise, type ExerciseType,
} from "@/lib/math";
import { errorFeedback, errorNames, fill, ui, type L, type Lang } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { NumberLineSvg } from "@/components/Visual";

const typeNames: Record<ExerciseType, L> = {
  placeValue: { de: "Stellenwert", it: "Valore posizionale", en: "Place value" },
  rounding: { de: "Runden", it: "Arrotondamento (Runden)", en: "Rounding (Runden)" },
  compare: { de: "Vergleichen", it: "Confrontare", en: "Comparing" },
  betrag: { de: "Betrag", it: "Betrag", en: "Betrag" },
  numberLine: { de: "Zahlengerade", it: "Retta numerica", en: "Number line" },
  order: { de: "Ordnen", it: "Ordinare", en: "Ordering" },
};
const mixed: L = { de: "Gemischt", it: "Misto", en: "Mixed" };
const placeNames: Record<number, L> = {
  10: { de: "Zehner", it: "decine", en: "tens" },
  100: { de: "Hunderter", it: "centinaia", en: "hundreds" },
  1000: { de: "Tausender", it: "migliaia", en: "thousands" },
  10000: { de: "Zehntausender", it: "decine di migliaia", en: "ten-thousands" },
};
const posNames: L[] = [
  { de: "Einerstelle", it: "posizione delle unità", en: "ones place" },
  { de: "Zehnerstelle", it: "posizione delle decine", en: "tens place" },
  { de: "Hunderterstelle", it: "posizione delle centinaia", en: "hundreds place" },
  { de: "Tausenderstelle", it: "posizione delle migliaia", en: "thousands place" },
  { de: "Zehntausenderstelle", it: "posizione delle decine di migliaia", en: "ten-thousands place" },
  { de: "Hunderttausenderstelle", it: "posizione delle centinaia di migliaia", en: "hundred-thousands place" },
  { de: "Millionenstelle", it: "posizione dei milioni", en: "millions place" },
];

function prompt(ex: Exercise, lang: Lang): string {
  const p = ex.params as Record<string, number>;
  switch (ex.type) {
    case "placeValue":
      return {
        de: `Welchen Wert hat die Ziffer ${p.digit} in der Zahl ${formatDE(p.n)}? (Sie steht an der ${posNames[p.pos].de}.)`,
        it: `Che valore ha la cifra ${p.digit} nel numero ${formatDE(p.n)}? (Sta nella ${posNames[p.pos].it}.)`,
        en: `What is the value of the digit ${p.digit} in ${formatDE(p.n)}? (It is in the ${posNames[p.pos].en}.)`,
      }[lang];
    case "rounding":
      return {
        de: `Runde ${formatDE(p.n)} auf ${placeNames[p.place].de}.`,
        it: `Arrotonda ${formatDE(p.n)} alle ${placeNames[p.place].it}.`,
        en: `Round ${formatDE(p.n)} to the nearest ${placeNames[p.place].en}.`,
      }[lang];
    case "compare":
      return {
        de: "Welche Zahl ist größer?",
        it: "Quale numero è più grande?",
        en: "Which number is bigger?",
      }[lang];
    case "betrag":
      return p.inverse === 1
        ? {
            de: `Eine negative Zahl hat den Betrag ${formatDE(p.n)}. Welche Zahl ist es?`,
            it: `Un numero negativo ha Betrag ${formatDE(p.n)}. Che numero è?`,
            en: `A negative number has Betrag ${formatDE(p.n)}. Which number is it?`,
          }[lang]
        : {
            de: `Wie groß ist der Betrag von ${formatDE(p.n)}? Schreibe |${formatDE(p.n)}| = ?`,
            it: `Quanto vale il Betrag di ${formatDE(p.n)}? Scrivi |${formatDE(p.n)}| = ?`,
            en: `What is the Betrag of ${formatDE(p.n)}? Write |${formatDE(p.n)}| = ?`,
          }[lang];
    case "numberLine":
      return {
        de: `Welche Zahl steht am markierten Punkt? (Jeder Strich ist ${formatDE(p.step)} wert.)`,
        it: `Che numero c'è nel punto segnato? (Ogni segno vale ${formatDE(p.step)}.)`,
        en: `Which number is at the marked point? (Each tick is worth ${formatDE(p.step)}.)`,
      }[lang];
    case "order":
      return {
        de: "Welche Reihe ist richtig geordnet — von der kleinsten zur größten Zahl?",
        it: "Quale serie è ordinata bene — dal numero più piccolo al più grande?",
        en: "Which row is ordered correctly — from smallest to biggest?",
      }[lang];
  }
}

function hint(ex: Exercise, lang: Lang): string {
  const p = ex.params as Record<string, number>;
  switch (ex.type) {
    case "placeValue":
      return {
        de: `Zähle die Stellen von rechts. Die ${p.digit} steht an der ${posNames[p.pos].de} — multipliziere sie mit dem Wert dieser Stelle.`,
        it: `Conta le posizioni da destra. Il ${p.digit} sta nella ${posNames[p.pos].it}: moltiplicalo per il valore di quella posizione.`,
        en: `Count places from the right. The ${p.digit} is in the ${posNames[p.pos].en} — multiply it by that place's value.`,
      }[lang];
    case "rounding":
      return {
        de: `Markiere die ${placeNames[p.place].de}stelle in ${formatDE(p.n)} und schau nur auf die Ziffer direkt rechts davon.`,
        it: `Segna la posizione delle ${placeNames[p.place].it} in ${formatDE(p.n)} e guarda solo la cifra subito a destra.`,
        en: `Mark the ${placeNames[p.place].en} place in ${formatDE(p.n)} and look only at the digit directly to its right.`,
      }[lang];
    case "compare":
    case "order":
      return {
        de: "Stell dir die Zahlen auf der Zahlengeraden vor: Weiter rechts heißt größer. Bei Negativen ist −2 größer als −9.",
        it: "Immagina i numeri sulla retta: più a destra significa più grande. Tra i negativi, −2 è più grande di −9.",
        en: "Picture the numbers on the number line: further right means bigger. Among negatives, −2 is bigger than −9.",
      }[lang];
    case "betrag":
      return {
        de: "Der Betrag ist der Abstand zur Null. Zähle die Schritte bis zur Null — das Vorzeichen fällt weg.",
        it: "Il Betrag è la distanza dallo zero. Conta i passi fino allo zero — il segno sparisce.",
        en: "The Betrag is the distance from zero. Count the steps to zero — the sign disappears.",
      }[lang];
    case "numberLine":
      return {
        de: `Starte beim linken Wert ${formatDE(p.min)} und gehe Strich für Strich: Jeder Strich addiert ${formatDE(p.step)}.`,
        it: `Parti dal valore a sinistra, ${formatDE(p.min)}, e avanza segno per segno: ogni segno aggiunge ${formatDE(p.step)}.`,
        en: `Start at the left-hand value ${formatDE(p.min)} and move tick by tick: each tick adds ${formatDE(p.step)}.`,
      }[lang];
  }
}

function solution(ex: Exercise, lang: Lang): string {
  const p = ex.params as Record<string, number>;
  switch (ex.type) {
    case "placeValue":
      return `${p.digit} · ${formatDE(10 ** p.pos)} = ${formatDE(ex.answer)}`;
    case "rounding": {
      const right = Math.floor(p.n / (p.place / 10)) % 10;
      return {
        de: `Rechts von der Rundungsstelle steht ${right} → ${right >= 5 ? "aufrunden" : "abrunden"}: ${formatDE(p.n)} ≈ ${formatDE(ex.answer)}`,
        it: `A destra della posizione c'è ${right} → arrotonda ${right >= 5 ? "su" : "giù"}: ${formatDE(p.n)} ≈ ${formatDE(ex.answer)}`,
        en: `Right of the rounding place is ${right} → round ${right >= 5 ? "up" : "down"}: ${formatDE(p.n)} ≈ ${formatDE(ex.answer)}`,
      }[lang];
    }
    case "compare": {
      const opts = ex.options as number[];
      return `${formatDE(Math.max(...opts))} > ${formatDE(Math.min(...opts))}`;
    }
    case "betrag":
      return p.inverse === 1 ? `|${formatDE(ex.answer)}| = ${formatDE(p.n)}` : `|${formatDE(p.n)}| = ${formatDE(ex.answer)}`;
    case "numberLine":
      return `${formatDE(p.min)} + ${p.k} · ${formatDE(p.step)} = ${formatDE(ex.answer)}`;
    case "order":
      return ((ex.options as number[][])[ex.answer]).map(formatDE).join(" < ");
  }
}

export default function Uebungen() {
  const { p, recordExercise } = useProgress();
  const lang = p.lang;
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [filter, setFilter] = useState<ExerciseType | "mixed">("mixed");
  const [ex, setEx] = useState<Exercise>(() => generateExercise("compare", 1, seededRng(20261220)));
  const [input, setInput] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [state, setState] = useState<"open" | "wrong" | "solved" | "revealed">("open");
  const [tag, setTag] = useState<ErrorTag>("generic");
  const inputRef = useRef<HTMLInputElement>(null);

  const newExercise = useCallback((lvl: 1 | 2 | 3, f: ExerciseType | "mixed") => {
    const type = f === "mixed"
      ? EXERCISE_TYPES[Math.floor(Math.random() * EXERCISE_TYPES.length)]
      : f;
    setEx(generateExercise(type, lvl));
    setInput(""); setAttempts(0); setState("open");
  }, []);


  const stats = useMemo(
    () => Object.entries(p.errors).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)),
    [p.errors]
  );
  const maxErr = stats[0]?.[1] ?? 1;

  const submit = (given: number) => {
    if (state === "solved" || state === "revealed") return;
    if (given === ex.answer) {
      setState("solved");
      recordExercise(true, attempts === 0, attempts > 0 ? tag : undefined);
    } else {
      const t = diagnose(ex, given);
      setTag(t);
      if (attempts >= 1) {
        setState("revealed");
        recordExercise(false, false, t);
      } else {
        setAttempts(1);
        setState("wrong");
        setInput("");
        inputRef.current?.focus();
      }
    }
  };

  const submitInput = () => {
    const cleaned = input.replace(/\./g, "").replace(",", ".").trim();
    if (cleaned === "" || cleaned === "-") return;
    const value = Number(cleaned);
    if (Number.isFinite(value)) submit(value);
  };

  return (
    <>
      <h1>{ui.exercises[lang]}</h1>
      <p className="lead">
        {{
          de: "Block 5.1.1 · immer neue Zahlen · bei Fehlern erfährst du, welcher Gedanke falsch war.",
          it: "Blocco 5.1.1 · numeri sempre nuovi · se sbagli, scopri quale ragionamento era sbagliato.",
          en: "Block 5.1.1 · fresh numbers every time · mistakes come with a diagnosis.",
        }[lang]}
      </p>

      <div className="level-switch" role="group" aria-label={ui.level[lang]}>
        {([1, 2, 3] as const).map((l) => (
          <button key={l} className={level === l ? "active" : ""}
            onClick={() => { setLevel(l); newExercise(l, filter); }}>
            {ui.level[lang]} {l}
          </button>
        ))}
      </div>
      <div className="level-switch" role="group" aria-label="Typ">
        <button className={filter === "mixed" ? "active" : ""}
          onClick={() => { setFilter("mixed"); newExercise(level, "mixed"); }}>
          {mixed[lang]}
        </button>
        {EXERCISE_TYPES.map((t) => (
          <button key={t} className={filter === t ? "active" : ""}
            onClick={() => { setFilter(t); newExercise(level, t); }}>
            {typeNames[t][lang]}
          </button>
        ))}
      </div>

      <div className="card">
        <p className="eyebrow">{typeNames[ex.type][lang]} · {ui.level[lang]} {ex.level}</p>
        <p className="exercise-q">{prompt(ex, lang)}</p>

        {ex.type === "numberLine" && (
          <NumberLineSvg
            min={(ex.params as Record<string, number>).min}
            max={(ex.params as Record<string, number>).max}
            step={(ex.params as Record<string, number>).step}
            markers={[{ v: ex.answer, tone: "b", label: "?" }]}
          />
        )}

        {ex.options ? (
          <div className="options">
            {ex.options.map((opt, i) => (
              <button key={i}
                className={`option${(state === "solved" || state === "revealed") && i === ex.answer ? " right" : ""}`}
                onClick={() => submit(i)}
                disabled={state === "solved" || state === "revealed"}>
                {Array.isArray(opt) ? opt.map(formatDE).join("  <  ") : formatDE(opt)}
              </button>
            ))}
          </div>
        ) : (
          <>
            <div className="answer-row">
              <input ref={inputRef} className="answer-input" value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") submitInput(); }}
                inputMode="numeric" aria-label={ui.yourAnswer[lang]}
                placeholder={ui.yourAnswer[lang]}
                disabled={state === "solved" || state === "revealed"} />
              <button className="btn primary" onClick={submitInput}
                disabled={state === "solved" || state === "revealed"}>
                {ui.checkAnswer[lang]}
              </button>
            </div>
            <div className="math-keys" aria-hidden>
              <button tabIndex={-1} onClick={() => setInput((s) => (s.startsWith("-") ? s.slice(1) : "-" + s))}>−</button>
              <button tabIndex={-1} onClick={() => setInput((s) => s + ",")}>,</button>
            </div>
          </>
        )}

        {state === "wrong" && (
          <div className="feedback no" aria-live="polite">
            <p>{errorFeedback[tag][lang]}</p>
            <p style={{ marginTop: 10 }}><b>{ui.hint[lang]}:</b> {hint(ex, lang)}</p>
            <p style={{ marginTop: 10 }}><b>{ui.tryAgain[lang]}!</b></p>
          </div>
        )}
        {state === "solved" && (
          <div className="feedback ok" aria-live="polite">
            <p><b>{ui.correct[lang]}</b> {solution(ex, lang)}</p>
          </div>
        )}
        {state === "revealed" && (
          <div className="feedback no" aria-live="polite">
            <p>{errorFeedback[tag][lang]}</p>
            <p style={{ marginTop: 10 }}><b>{ui.solution[lang]}:</b> {solution(ex, lang)}</p>
          </div>
        )}

        <div className="cta-row">
          <button className="btn ghost" onClick={() => newExercise(level, filter)}>
            {ui.newExercise[lang]} →
          </button>
        </div>
      </div>

      <section className="section">
        <h2>{ui.statsTitle[lang]}</h2>
        <p>{fill(ui.solvedCount[lang], { n: p.solved })}</p>
        {stats.length === 0 ? (
          <p className="small">{ui.statsEmpty[lang]}</p>
        ) : (
          stats.map(([t, count]) => (
            <div className="stat-bar" key={t}>
              <span>{errorNames[t][lang]}</span>
              <div className="bar" style={{ width: `${Math.max(8, ((count ?? 0) / maxErr) * 220)}px` }} />
              <b>{count}</b>
            </div>
          ))
        )}
      </section>
    </>
  );
}
