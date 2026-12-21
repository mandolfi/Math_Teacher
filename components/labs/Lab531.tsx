"use client";
// Laboratorio 5.3.1 "Die Primzahlen-Fabrik": scomposizione in fattori primi
// passo passo con albero live, Baumdiagramm con previsione, sfida fino a 1.000.
// La shell mostra già obiettivo/XP/start: qui si parte dal round 1.
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDE, isPrime } from "@/lib/math";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  r1: {
    de: "Zerlege die Zahl in Primfaktoren: Wähle Schritt für Schritt einen Primteiler. Der Faktorbaum wächst live mit.",
    it: "Scomponi il numero in fattori primi: scegli passo dopo passo un divisore primo. L'albero dei fattori cresce dal vivo.",
    en: "Split the number into prime factors: choose a prime divisor step by step. The factor tree grows live.",
  } as L,
  r2: {
    de: "Baumdiagramm: Stelle mit den Reglern deine eigenen Anzahlen ein, schau dir den Baum an — und sage die Gesamtzahl der Möglichkeiten voraus, bevor du sie aufdeckst.",
    it: "Baumdiagramm: imposta con i regolatori le tue quantità, guarda l'albero — e prevedi il totale delle possibilità prima di rivelarlo.",
    en: "Baumdiagramm: set your own numbers with the steppers, look at the tree — and predict the total number of possibilities before revealing it.",
  } as L,
  r3: {
    de: "Die Challenge: Eine Zahl bis 1.000. Teste Teiler, entscheide: Primzahl oder nicht? Ist sie keine Primzahl, zerlege sie — mit höchstens 3 Fehlern!",
    it: "La challenge: un numero fino a 1.000. Prova i divisori e decidi: numero primo o no? Se non è primo, scomponilo — con al massimo 3 errori!",
    en: "The challenge: a number up to 1.000. Test divisors and decide: prime or not? If it isn't prime, split it — with at most 3 mistakes!",
  } as L,
  numberOf: { de: "Zahl {a} von {b}", it: "Numero {a} di {b}", en: "Number {a} of {b}" } as L,
  problemOf: { de: "Aufgabe {a} von {b}", it: "Problema {a} di {b}", en: "Problem {a} of {b}" } as L,
  stillToSplit: { de: "Noch zu zerlegen: {n}", it: "Ancora da scomporre: {n}", en: "Still to split: {n}" } as L,
  choosePrime: { de: "Welcher Primteiler passt in {n}?", it: "Quale divisore primo sta in {n}?", en: "Which prime divisor fits into {n}?" } as L,
  ownDivisor: { de: "… oder eigener Teiler:", it: "… oppure un tuo divisore:", en: "… or your own divisor:" } as L,
  divide: { de: "Teilen", it: "Dividi", en: "Divide" } as L,
  goodSplit: { de: "Genau: {a} = {p} · {b}. Weiter!", it: "Esatto: {a} = {p} · {b}. Continua!", en: "Exactly: {a} = {p} · {b}. Keep going!" } as L,
  notPrime: {
    de: "{p} ist keine Primzahl. Nur Primteiler sind erlaubt — zerlege weiter, bis nur Primzahlen übrig sind.",
    it: "{p} non è un numero primo. Sono ammessi solo divisori primi — continua finché restano solo primi.",
    en: "{p} is not prime. Only prime divisors are allowed — keep splitting until only primes remain.",
  } as L,
  doesNotDivide: {
    de: "{p} teilt {n} nicht glatt. Prüfe die Teilbarkeitsregeln: letzte Ziffer für 2, 5, 10 — Quersumme für 3.",
    it: "{p} non divide esattamente {n}. Controlla le regole di divisibilità: ultima cifra per 2, 5, 10 — Quersumme per 3.",
    en: "{p} does not divide {n} exactly. Check the divisibility rules: last digit for 2, 5, 10 — Quersumme for 3.",
  } as L,
  invalid: { de: "Gib eine ganze Zahl größer als 1 ein.", it: "Inserisci un numero intero maggiore di 1.", en: "Enter a whole number greater than 1." } as L,
  splitDone: {
    de: "Geschafft: {n} = {f}. Alle Faktoren sind Primzahlen!",
    it: "Fatto: {n} = {f}. Tutti i fattori sono numeri primi!",
    en: "Done: {n} = {f}. All factors are prime!",
  } as L,
  next: { de: "Weiter", it: "Avanti", en: "Next" } as L,
  predict: { de: "Deine Vorhersage: Wie viele Möglichkeiten gibt es insgesamt?", it: "La tua previsione: quante possibilità ci sono in totale?", en: "Your prediction: how many possibilities are there in total?" } as L,
  check: { de: "Vorhersage prüfen", it: "Controlla la previsione", en: "Check prediction" } as L,
  predictRight: {
    de: "Genau richtig: {eq} = {total}. Zählprinzip: multiplizieren, nicht addieren!",
    it: "Esatto: {eq} = {total}. Zählprinzip: moltiplicare, non sommare!",
    en: "Exactly right: {eq} = {total}. Zählprinzip: multiply, don't add!",
  } as L,
  predictWrong: {
    de: "Noch nicht. Zähle die Äste auf jeder Stufe des Baums: Für jede erste Wahl gibt es alle zweiten — also multiplizieren, nicht addieren.",
    it: "Non ancora. Conta i rami a ogni livello dell'albero: per ogni prima scelta ci sono tutte le seconde — quindi moltiplica, non sommare.",
    en: "Not yet. Count the branches at each level of the tree: for each first choice there are all the second ones — so multiply, don't add.",
  } as L,
  outfits: { de: "Outfits", it: "outfit", en: "outfits" } as L,
  ice: { de: "verschiedene Eis", it: "gelati diversi", en: "different ice creams" } as L,
  testDivisor: { de: "Teste einen Teiler (kostet keinen Fehler):", it: "Prova un divisore (non costa errori):", en: "Test a divisor (costs no mistake):" } as L,
  divides: { de: "{p} teilt {n} glatt: {n} = {p} · {q}.", it: "{p} divide esattamente {n}: {n} = {p} · {q}.", en: "{p} divides {n} exactly: {n} = {p} · {q}." } as L,
  notDivides: { de: "{p} teilt {n} nicht glatt.", it: "{p} non divide esattamente {n}.", en: "{p} does not divide {n} exactly." } as L,
  isPrimeQ: { de: "Ist {n} eine Primzahl?", it: "{n} è un numero primo?", en: "Is {n} a prime number?" } as L,
  yesPrime: { de: "Ja, Primzahl", it: "Sì, è primo", en: "Yes, prime" } as L,
  noPrime: { de: "Nein, zerlegbar", it: "No, si scompone", en: "No, it splits" } as L,
  primeRight: {
    de: "Richtig: {n} ist eine Primzahl — nur durch 1 und sich selbst teilbar.",
    it: "Giusto: {n} è un numero primo — divisibile solo per 1 e per se stesso.",
    en: "Correct: {n} is prime — divisible only by 1 and itself.",
  } as L,
  compositeRight: {
    de: "Richtig, {n} ist keine Primzahl. Jetzt zerlege die Zahl vollständig in Primfaktoren!",
    it: "Giusto, {n} non è primo. Ora scomponi il numero completamente in fattori primi!",
    en: "Correct, {n} is not prime. Now split it completely into prime factors!",
  } as L,
  predictPrimeWrong: {
    de: "Nicht ganz — teste noch ein paar Teiler und entscheide dann neu. Fehler zählen: {n} von 3.",
    it: "Non proprio — prova ancora qualche divisore e poi decidi di nuovo. Errori: {n} di 3.",
    en: "Not quite — test a few more divisors, then decide again. Mistakes: {n} of 3.",
  } as L,
  errorsLeft: { de: "Fehler in dieser Runde: {n} von höchstens 3", it: "Errori in questo round: {n} di al massimo 3", en: "Mistakes this round: {n} of at most 3" } as L,
  tooMany: {
    de: "Mehr als 3 Fehler — die Fabrik stoppt die Maschine. Versuch es mit einer neuen Zahl noch einmal!",
    it: "Più di 3 errori — la fabbrica ferma la macchina. Riprova con un numero nuovo!",
    en: "More than 3 mistakes — the factory stops the machine. Try again with a new number!",
  } as L,
  newNumber: { de: "Neue Zahl", it: "Numero nuovo", en: "New number" } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du kannst Zahlen in Primfaktoren zerlegen, mit dem Zählprinzip Möglichkeiten vorhersagen und Primzahlen erkennen. Das ist der ganze Block 5.3.1 in einer Challenge.",
    it: "Sai scomporre i numeri in fattori primi, prevedere le possibilità con lo Zählprinzip e riconoscere i numeri primi. È tutto il blocco 5.3.1 in una challenge.",
    en: "You can split numbers into prime factors, predict possibilities with the Zählprinzip and recognise primes. That's the whole block 5.3.1 in one challenge.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
};

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const fmt = (n: number) => formatDE(n);
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

/** Numero composto da fattori primi piccoli, nell'intervallo dato. */
function compositeIn(min: number, max: number): number {
  for (let tries = 0; tries < 300; tries++) {
    const k = ri(3, 5);
    let n = 1;
    for (let i = 0; i < k; i++) n *= PRIMES[ri(0, 5)]; // fattori ≤ 13
    if (n >= min && n <= max) return n;
  }
  return 360;
}
function primeIn(min: number, max: number): number {
  for (let tries = 0; tries < 500; tries++) {
    const n = ri(min, max);
    if (isPrime(n)) return n;
  }
  return 997;
}

/** Albero dei fattori che cresce: ogni split = primo (foglia) + resto. */
function FactorTree({ n, chosen }: { n: number; chosen: number[] }) {
  const node = (value: number, depth: number): React.ReactNode => {
    if (depth >= chosen.length) {
      const leaf = value === 1 || isPrime(value);
      return (
        <div className="tree-node">
          <span className={`tree-chip${leaf ? " leaf" : ""}`}>{fmt(value)}</span>
        </div>
      );
    }
    const p = chosen[depth];
    return (
      <div className="tree-node">
        <span className="tree-chip">{fmt(value)}</span>
        <div className="tree-children">
          <div className="tree-node"><span className="tree-chip leaf">{fmt(p)}</span></div>
          {node(value / p, depth + 1)}
        </div>
      </div>
    );
  };
  return (
    <div className="tree-visual" role="img" aria-label={`${fmt(n)} = ${chosen.join(" · ") || "?"}`}>
      {node(n, 0)}
    </div>
  );
}

interface SplitState { rest: number; chosen: number[]; done: boolean }

function Splitter({
  n, lang, onMistake, onDone, errorBudget,
}: {
  n: number; lang: Lang;
  onMistake: () => void;
  onDone: () => void;
  /** se definito: errori massimi in questa fase (round 3) */
  errorBudget?: { used: number; max: number; onExceed: () => void };
}) {
  const [state, setState] = useState<SplitState>({ rest: n, chosen: [], done: false });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [own, setOwn] = useState("");

  const fail = (text: string) => {
    onMistake();
    setMsg({ ok: false, text });
    if (errorBudget && errorBudget.used + 1 > errorBudget.max) errorBudget.onExceed();
  };

  const tryDivide = (p: number) => {
    if (state.done) return;
    if (!Number.isInteger(p) || p <= 1) { fail(txt.invalid[lang]); return; }
    if (!isPrime(p)) { fail(fill(txt.notPrime[lang], { p: fmt(p) })); return; }
    if (state.rest % p !== 0) {
      fail(fill(txt.doesNotDivide[lang], { p: fmt(p), n: fmt(state.rest) }));
      return;
    }
    const rest = state.rest / p;
    const chosen = [...state.chosen, p];
    const done = rest === 1;
    setState({ rest, chosen, done });
    setOwn("");
    setMsg({
      ok: true,
      text: done
        ? fill(txt.splitDone[lang], { n: fmt(n), f: [...chosen].sort((x, y) => x - y).join(" · ") })
        : fill(txt.goodSplit[lang], { a: fmt(state.rest), p: fmt(p), b: fmt(rest) }),
    });
  };

  return (
    <div>
      <FactorTree n={n} chosen={state.chosen} />
      {state.chosen.length > 0 && (
        <p className="visual-eq">
          {fmt(n)} = {state.chosen.join(" · ")}{state.done ? "" : ` · ${fmt(state.rest)}`}
        </p>
      )}
      {!state.done && (
        <>
          <p className="exercise-q">{fill(txt.choosePrime[lang], { n: fmt(state.rest) })}</p>
          <p className="small">{fill(txt.stillToSplit[lang], { n: fmt(state.rest) })}</p>
          <div className="chips">
            {PRIMES.map((p) => (
              <button key={p} className="chip" onClick={() => tryDivide(p)} aria-label={`${fmt(p)}`}>
                {p}
              </button>
            ))}
          </div>
          <div className="answer-row">
            <label className="small" htmlFor={`own-${n}`}>{txt.ownDivisor[lang]}</label>
            <input
              id={`own-${n}`} className="answer-input" inputMode="numeric" value={own}
              onChange={(e) => setOwn(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") tryDivide(Number(own)); }}
              aria-label={txt.ownDivisor[lang]}
            />
            <button className="btn primary small-btn" onClick={() => tryDivide(Number(own))}>
              {txt.divide[lang]}
            </button>
          </div>
        </>
      )}
      {msg && (
        <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>
      )}
      {state.done && (
        <div className="cta-row">
          <button className="btn primary" onClick={onDone}>{txt.next[lang]} →</button>
        </div>
      )}
    </div>
  );
}

const R2_CONTEXTS = [
  {
    labels: [
      { de: "T-Shirts", it: "Magliette", en: "T-shirts" } as L,
      { de: "Hosen", it: "Pantaloni", en: "Trousers" } as L,
      { de: "Mützen", it: "Cappelli", en: "Hats" } as L,
    ],
    what: txt.outfits,
    init: [3, 4, 2],
  },
  {
    labels: [
      { de: "Eissorten", it: "Gusti", en: "Flavours" } as L,
      { de: "Waffeln", it: "Cialde", en: "Cones" } as L,
      { de: "Toppings", it: "Topping", en: "Toppings" } as L,
    ],
    what: txt.ice,
    init: [4, 3, 2],
  },
];

function CountingProblem({
  index, lang, onMistake, onDone,
}: {
  index: number; lang: Lang; onMistake: () => void; onDone: () => void;
}) {
  const ctx = R2_CONTEXTS[index % R2_CONTEXTS.length];
  const [counts, setCounts] = useState<number[]>(ctx.init);
  const [guess, setGuess] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [solved, setSolved] = useState(false);
  const total = counts.reduce((p, c) => p * c, 1);

  const setCount = (i: number, delta: number) => {
    if (solved) return;
    setCounts((prev) => prev.map((c, j) => (j === i ? Math.min(4, Math.max(2, c + delta)) : c)));
    setMsg(null);
  };

  const check = () => {
    const g = Number(guess);
    if (!Number.isInteger(g) || g <= 0) { setMsg({ ok: false, text: txt.invalid[lang] }); return; }
    if (g === total) {
      setSolved(true);
      setMsg({
        ok: true,
        text: fill(txt.predictRight[lang], { eq: counts.join(" · "), total: fmt(total) }),
      });
    } else {
      onMistake();
      setMsg({ ok: false, text: txt.predictWrong[lang] });
    }
  };

  // Baumdiagramm dai numeri scelti: foglie = combinazioni (totale non etichettato)
  const letters = ["A", "B", "C", "D"];
  const tree = (
    <div className="tree-visual" role="img" aria-label="Baumdiagramm" style={{ justifyContent: "flex-start" }}>
      <div className="tree-node">
        <span className="tree-chip">Start</span>
        <div className="tree-children" style={{ gap: 10 }}>
          {Array.from({ length: counts[0] }, (_, i) => (
            <div className="tree-node" key={i}>
              <span className="tree-chip" style={{ fontSize: "0.95rem", padding: "4px 10px" }}>{letters[i]}</span>
              <div className="tree-children" style={{ gap: 6 }}>
                {Array.from({ length: counts[1] }, (_, j) => (
                  <div className="tree-node" key={j}>
                    <span className="tree-chip" style={{ fontSize: "0.9rem", padding: "3px 8px" }}>{letters[i]}{j + 1}</span>
                    <div className="tree-children" style={{ gap: 4 }}>
                      {Array.from({ length: counts[2] }, (_, k) => (
                        <div className="tree-node" key={k}>
                          <span className="tree-chip leaf" style={{ fontSize: "0.8rem", padding: "2px 6px" }}>
                            {letters[i]}{j + 1}{"·"}{k + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {ctx.labels.map((lab, i) => (
        <div className="slider-row" key={i}>
          <span style={{ minWidth: 130, fontWeight: 700 }}>{lab[lang]}</span>
          <span className="stepper">
            <button onClick={() => setCount(i, -1)} disabled={solved || counts[i] <= 2}
              aria-label={`${lab[lang]} −`}>−</button>
            <span className="val">{counts[i]}</span>
            <button onClick={() => setCount(i, 1)} disabled={solved || counts[i] >= 4}
              aria-label={`${lab[lang]} +`}>+</button>
          </span>
        </div>
      ))}
      {tree}
      {!solved && (
        <>
          <p className="exercise-q">{txt.predict[lang]}</p>
          <div className="answer-row">
            <input
              className="answer-input" inputMode="numeric" value={guess}
              onChange={(e) => setGuess(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") check(); }}
              aria-label={txt.predict[lang]}
            />
            <span className="small">{ctx.what[lang]}</span>
            <button className="btn primary" onClick={check}>{txt.check[lang]}</button>
          </div>
        </>
      )}
      {msg && (
        <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>
      )}
      {solved && (
        <div className="cta-row">
          <button className="btn primary" onClick={onDone}>{txt.next[lang]} →</button>
        </div>
      )}
    </div>
  );
}

export default function Lab531({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1); // 1..3, 4 vinto (intro/obiettivo: shell)
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [r1Index, setR1Index] = useState(0);
  const [r2Index, setR2Index] = useState(0);
  const completedRef = useRef(false);

  // Round 3
  const [r3Key, setR3Key] = useState(0);
  const [r3Errors, setR3Errors] = useState(0);
  const [r3Phase, setR3Phase] = useState<"predict" | "split" | "failed" | "done">("predict");
  const [r3Msg, setR3Msg] = useState<{ ok: boolean; text: string } | null>(null);

  const r1Numbers = useMemo(() => {
    void gameKey;
    return [compositeIn(24, 90), compositeIn(90, 360), compositeIn(360, 1000)];
  }, [gameKey]);

  const r3Number = useMemo(() => {
    void gameKey; void r3Key;
    return Math.random() < 0.5 ? primeIn(200, 1000) : compositeIn(200, 1000);
  }, [gameKey, r3Key]);

  const restart = () => {
    setGameKey((k) => k + 1);
    setRound(1); setTotalMistakes(0); setR1Index(0); setR2Index(0);
    setR3Key((k) => k + 1); setR3Errors(0); setR3Phase("predict"); setR3Msg(null);
  };

  const win = () => {
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
    setRound(4);
  };

  const r3Mistake = () => {
    setTotalMistakes((m) => m + 1);
    setR3Errors((e) => e + 1);
  };

  const r3Predict = (saysPrime: boolean) => {
    const actuallyPrime = isPrime(r3Number);
    if (saysPrime === actuallyPrime) {
      if (actuallyPrime) {
        setR3Phase("done");
        setR3Msg({ ok: true, text: fill(txt.primeRight[lang], { n: fmt(r3Number) }) });
      } else {
        setR3Phase("split");
        setR3Msg({ ok: true, text: fill(txt.compositeRight[lang], { n: fmt(r3Number) }) });
      }
    } else {
      r3Mistake();
      if (r3Errors + 1 > 3) {
        setR3Phase("failed");
        setR3Msg({ ok: false, text: txt.tooMany[lang] });
      } else {
        setR3Msg({
          ok: false,
          text: fill(txt.predictPrimeWrong[lang], { n: r3Errors + 1 }),
        });
      }
    }
  };

  const r3NewNumber = () => {
    setR3Key((k) => k + 1);
    setR3Errors(0);
    setR3Phase("predict");
    setR3Msg(null);
  };

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>

      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <p>{txt.r1[lang]}</p>
          <p className="small">
            {fill(txt.numberOf[lang], { a: r1Index + 1, b: 3 })} · {txt.mistakes[lang].replace("{n}", String(totalMistakes))}
          </p>
          <Splitter
            key={`r1-${gameKey}-${r1Index}`}
            n={r1Numbers[r1Index]}
            lang={lang}
            onMistake={() => setTotalMistakes((m) => m + 1)}
            onDone={() => {
              if (r1Index + 1 >= 3) setRound(2);
              else setR1Index(r1Index + 1);
            }}
          />
        </div>
      )}

      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <p>{txt.r2[lang]}</p>
          <p className="small">
            {fill(txt.problemOf[lang], { a: r2Index + 1, b: 2 })} · {txt.mistakes[lang].replace("{n}", String(totalMistakes))}
          </p>
          <CountingProblem
            key={`r2-${gameKey}-${r2Index}`}
            index={r2Index}
            lang={lang}
            onMistake={() => setTotalMistakes((m) => m + 1)}
            onDone={() => {
              if (r2Index + 1 >= 2) setRound(3);
              else setR2Index(r2Index + 1);
            }}
          />
        </div>
      )}

      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <p>{txt.r3[lang]}</p>
          <p className="term-expr">{fmt(r3Number)}</p>
          <p className="small">
            {fill(txt.errorsLeft[lang], { n: r3Errors })} · {txt.mistakes[lang].replace("{n}", String(totalMistakes))}
          </p>

          {r3Phase === "predict" && (
            <>
              <p>{txt.testDivisor[lang]}</p>
              <div className="chips">
                {PRIMES.map((p) => (
                  <button
                    key={p} className="chip"
                    onClick={() =>
                      setR3Msg({
                        ok: r3Number % p === 0,
                        text: r3Number % p === 0
                          ? fill(txt.divides[lang], { p, n: fmt(r3Number), q: fmt(r3Number / p) })
                          : fill(txt.notDivides[lang], { p, n: fmt(r3Number) }),
                      })
                    }
                    aria-label={`${p}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <p className="exercise-q">{fill(txt.isPrimeQ[lang], { n: fmt(r3Number) })}</p>
              <div className="options">
                <button className="option" onClick={() => r3Predict(true)}>{txt.yesPrime[lang]}</button>
                <button className="option" onClick={() => r3Predict(false)}>{txt.noPrime[lang]}</button>
              </div>
            </>
          )}

          {r3Phase === "split" && (
            <Splitter
              key={`r3-${gameKey}-${r3Key}`}
              n={r3Number}
              lang={lang}
              onMistake={r3Mistake}
              errorBudget={{
                used: r3Errors, max: 3,
                onExceed: () => {
                  setR3Phase("failed");
                  setR3Msg({ ok: false, text: txt.tooMany[lang] });
                },
              }}
              onDone={win}
            />
          )}

          {r3Msg && (
            <div className={`feedback ${r3Msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{r3Msg.text}</p></div>
          )}

          {r3Phase === "done" && (
            <div className="cta-row">
              <button className="btn primary" onClick={win}>{txt.next[lang]} →</button>
            </div>
          )}
          {r3Phase === "failed" && (
            <div className="cta-row">
              <button className="btn primary" onClick={r3NewNumber}>{txt.newNumber[lang]}</button>
            </div>
          )}
        </div>
      )}

      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{txt.mistakes[lang].replace("{n}", String(totalMistakes))}</p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen?block=5.3.1">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
