"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gcd } from "@/lib/math";
import {
  formatMixed, formatRat, mixedToRat, rat, ratAdd, ratEq, ratSub,
} from "@/lib/rational";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  zaehler: { de: "Zähler", it: "Numeratore (Zähler)", en: "Numerator (Zähler)" } as L,
  nenner: { de: "Nenner", it: "Denominatore (Nenner)", en: "Denominator (Nenner)" } as L,
  result: { de: "Ergebnis", it: "Risultato", en: "Result" } as L,
  notReduced: {
    de: "{frac} hat den richtigen Wert, ist aber nicht vollständig gekürzt: Zähler und Nenner lassen sich noch durch {g} teilen.",
    it: "{frac} ha il valore giusto, ma non è ridotta completamente: numeratore e denominatore si dividono ancora per {g}.",
    en: "{frac} has the right value but is not fully reduced: numerator and denominator still divide by {g}.",
  } as L,
  denomAdded: {
    de: "Nenner darf man nicht addieren! Die Teile bleiben gleich groß ({d}-tel) — nur die Anzahl der Teile (Zähler) verändert sich.",
    it: "I denominatori non si sommano! Le parti restano della stessa grandezza (parti da 1/{d}) — cambia solo il numero di parti (numeratore).",
    en: "Never add denominators! The parts stay the same size ({d}-ths) — only the number of parts (numerator) changes.",
  } as L,
  // Runde 1
  r1: {
    de: "Gleichnamig rechnen: {task} = ? Die Balken zeigen die Teile. Stelle Zähler und Nenner des Ergebnisses ein. Ziel: richtiges Ergebnis, vollständig gekürzt.",
    it: "Calcolo con lo stesso denominatore (gleichnamig): {task} = ? Le barre mostrano le parti. Imposta numeratore e denominatore del risultato. Obiettivo: risultato giusto, ridotto completamente.",
    en: "Same-denominator calculation (gleichnamig): {task} = ? The bars show the parts. Set the numerator and denominator of the result. Goal: correct result, fully reduced.",
  } as L,
  r1Zaehler: {
    de: "Der Nenner stimmt, der Zähler nicht: Zähle die Teile am Balken — {a} {op} {b} Teile sind es.",
    it: "Il denominatore è giusto, il numeratore no: conta le parti sulla barra — sono {a} {op} {b} parti.",
    en: "The denominator is right, the numerator is not: count the parts on the bar — it is {a} {op} {b} parts.",
  } as L,
  r1Nenner: {
    de: "Die Teilgröße ändert sich nicht: Es bleiben {d}-tel, also bleibt der Nenner {d} (außer beim Kürzen am Ende).",
    it: "La grandezza delle parti non cambia: restano parti da 1/{d}, quindi il denominatore resta {d} (tranne nella riduzione finale).",
    en: "The part size does not change: they stay {d}-ths, so the denominator stays {d} (except when reducing at the end).",
  } as L,
  r1Ok: {
    de: "Stimmt: {task} = {result}. Weiter: verschiedene Nenner!",
    it: "Esatto: {task} = {result}. Avanti: denominatori diversi!",
    en: "Correct: {task} = {result}. Next: different denominators!",
  } as L,
  // Runde 2
  r2: {
    de: "Ungleichnamig: {task} = ? Schritt 1: Stelle einen gemeinsamen Nenner ein — die Balken teilen sich neu. Schritt 2: Trage die erweiterten Zähler ein. Schritt 3: Ergebnis-Zähler. Ziel: alle drei Schritte richtig.",
    it: "Denominatori diversi (ungleichnamig): {task} = ? Passo 1: imposta un denominatore comune — le barre si risuddividono. Passo 2: inserisci i numeratori ampliati. Passo 3: numeratore del risultato. Obiettivo: tutti e tre i passi giusti.",
    en: "Different denominators (ungleichnamig): {task} = ? Step 1: set a common denominator — the bars re-subdivide. Step 2: enter the expanded numerators. Step 3: result numerator. Goal: all three steps correct.",
  } as L,
  commonDenom: { de: "Gemeinsamer Nenner", it: "Denominatore comune", en: "Common denominator" } as L,
  expanded1: { de: "Erweitert: {frac} = ?/{d}", it: "Ampliata: {frac} = ?/{d}", en: "Expanded: {frac} = ?/{d}" } as L,
  r2NotCommon: {
    de: "{d} ist kein gemeinsamer Nenner: {frac} lässt sich nicht auf {d}-tel erweitern, weil {bd} kein Teiler von {d} ist. Suche ein gemeinsames Vielfaches von {d1} und {d2}.",
    it: "{d} non è un denominatore comune: {frac} non si può ampliare a parti da 1/{d}, perché {bd} non divide {d}. Cerca un multiplo comune di {d1} e {d2}.",
    en: "{d} is not a common denominator: {frac} cannot be expanded to {d}-ths because {bd} does not divide {d}. Find a common multiple of {d1} and {d2}.",
  } as L,
  r2ExpandedWrong: {
    de: "Erweitern heißt: Zähler UND Nenner mit derselben Zahl malnehmen. {frac} mit {k} erweitert gibt den Zähler {want} — schau auf den neu unterteilten Balken.",
    it: "Ampliare significa moltiplicare numeratore E denominatore per lo stesso numero. {frac} ampliata per {k} dà numeratore {want} — guarda la barra risuddivisa.",
    en: "Expanding means multiplying numerator AND denominator by the same number. {frac} expanded by {k} gives numerator {want} — look at the re-subdivided bar.",
  } as L,
  r2SumWrong: {
    de: "Die erweiterten Brüche stimmen — jetzt nur noch die Zähler {op} rechnen: {e1} {op} {e2}. Der gemeinsame Nenner bleibt stehen.",
    it: "Le frazioni ampliate sono giuste — ora calcola solo i numeratori: {e1} {op} {e2}. Il denominatore comune resta.",
    en: "The expanded fractions are right — now just calculate the numerators: {e1} {op} {e2}. The common denominator stays.",
  } as L,
  r2Ok: {
    de: "Stimmt: {task} = {e1}/{d} {op} {e2}/{d} = {result}. Weiter zu gemischten und negativen Brüchen!",
    it: "Esatto: {task} = {e1}/{d} {op} {e2}/{d} = {result}. Avanti con frazioni miste e negative!",
    en: "Correct: {task} = {e1}/{d} {op} {e2}/{d} = {result}. On to mixed and negative fractions!",
  } as L,
  // Runde 3
  r3a: {
    de: "Gemischte Zahlen: {task} = ? Stelle Ganze, Zähler und Nenner des Ergebnisses ein. Ziel: richtiges Ergebnis als gemischte Zahl, vollständig gekürzt.",
    it: "Numeri misti (gemischte Zahlen): {task} = ? Imposta intero, numeratore e denominatore del risultato. Obiettivo: risultato giusto come numero misto, ridotto completamente.",
    en: "Mixed numbers (gemischte Zahlen): {task} = ? Set the whole part, numerator and denominator of the result. Goal: correct result as a mixed number, fully reduced.",
  } as L,
  whole: { de: "Ganze", it: "Intero", en: "Whole" } as L,
  r3aImproper: {
    de: "Der Wert stimmt, aber der Bruchteil ist unecht: {z}/{d} enthält noch ein Ganzes. Wandle um, bis der Zähler kleiner als der Nenner ist.",
    it: "Il valore è giusto, ma la parte frazionaria è impropria: {z}/{d} contiene ancora un intero. Converti finché il numeratore è minore del denominatore.",
    en: "The value is right, but the fraction part is improper: {z}/{d} still contains a whole. Convert until the numerator is smaller than the denominator.",
  } as L,
  r3aBorrow: {
    de: "Achtung, Borgen: Der Bruchteil vorne ist kleiner als der hinten — du kannst nicht einfach Ganze und Bruchteile getrennt subtrahieren. Mache erst unechte Brüche: {task2}.",
    it: "Attenzione al prestito: la parte frazionaria davanti è minore di quella dietro — non puoi sottrarre separatamente interi e frazioni. Prima trasforma in frazioni improprie: {task2}.",
    en: "Careful, borrowing: the front fraction part is smaller than the back one — you cannot just subtract wholes and fraction parts separately. First make improper fractions: {task2}.",
  } as L,
  r3aWrong: {
    de: "Noch nicht. Trick: Mache aus beiden gemischten Zahlen unechte Brüche ({task2}), rechne, und wandle am Ende zurück.",
    it: "Non ancora. Trucco: trasforma entrambi i numeri misti in frazioni improprie ({task2}), calcola, e alla fine riconverti.",
    en: "Not yet. Trick: turn both mixed numbers into improper fractions ({task2}), calculate, and convert back at the end.",
  } as L,
  r3aOk: {
    de: "Stimmt: {task} = {result}. Jetzt mit Vorzeichen!",
    it: "Esatto: {task} = {result}. Ora con i segni!",
    en: "Correct: {task} = {result}. Now with signs!",
  } as L,
  r3b: {
    de: "Negative Brüche: {task} = ? Der Zahlenstrahl zeigt den Startpunkt, der orange Punkt dein Ergebnis. Stelle Zähler (mit Vorzeichen!) und Nenner ein. Ziel: richtiges Ergebnis, vollständig gekürzt.",
    it: "Frazioni negative: {task} = ? La retta numerica mostra il punto di partenza, il punto arancione il tuo risultato. Imposta numeratore (con il segno!) e denominatore. Obiettivo: risultato giusto, ridotto completamente.",
    en: "Negative fractions: {task} = ? The number line shows the starting point, the orange dot your result. Set the numerator (with sign!) and denominator. Goal: correct result, fully reduced.",
  } as L,
  r3bSign: {
    de: "Der Betrag stimmt, das Vorzeichen nicht: Schau auf den Zahlenstrahl — das Ergebnis liegt auf der {side} Seite der 0.",
    it: "Il valore assoluto è giusto, il segno no: guarda la retta numerica — il risultato sta dalla parte {side} dello 0.",
    en: "The size is right, the sign is not: look at the number line — the result lies on the {side} side of 0.",
  } as L,
  left: { de: "linken (negativen)", it: "sinistra (negativa)", en: "left (negative)" } as L,
  right: { de: "rechten (positiven)", it: "destra (positiva)", en: "right (positive)" } as L,
  r3bWrong: {
    de: "Noch nicht. Bringe beide auf einen gemeinsamen Nenner und rechne dann die Zähler mit Vorzeichen: {task2}.",
    it: "Non ancora. Porta entrambe a un denominatore comune e poi calcola i numeratori con il segno: {task2}.",
    en: "Not yet. Bring both to a common denominator, then calculate the numerators with their signs: {task2}.",
  } as L,
  r3bOk: {
    de: "Stimmt: {task} = {result}. Vorzeichen im Griff!",
    it: "Esatto: {task} = {result}. Segni sotto controllo!",
    en: "Correct: {task} = {result}. Signs under control!",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du kannst gleichnamige und ungleichnamige Brüche addieren und subtrahieren, mit gemischten Zahlen rechnen und negative Brüche sicher einordnen — Block 6.1.3.",
    it: "Sai sommare e sottrarre frazioni con denominatori uguali e diversi, calcolare con numeri misti e gestire frazioni negative — blocco 6.1.3.",
    en: "You can add and subtract fractions with same and different denominators, calculate with mixed numbers and handle negative fractions — block 6.1.3.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
type Msg = { ok: boolean; text: string } | null;

function Stepper({ label, display, onDec, onInc, decDisabled, incDisabled }: {
  label: string; display: string; onDec: () => void; onInc: () => void;
  decDisabled?: boolean; incDisabled?: boolean;
}) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={onDec} disabled={decDisabled} aria-label={`${label} −`}>−</button>
      <span className="val" aria-live="polite">{display}</span>
      <button type="button" onClick={onInc} disabled={incDisabled} aria-label={`${label} +`}>+</button>
    </span>
  );
}

function CheckRow({ lang, msg, mistakes, onCheck, done }: {
  lang: Lang; msg: Msg; mistakes: number; onCheck: () => void; done: boolean;
}) {
  return (
    <>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={onCheck} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </>
  );
}

/** Balken: d Teile, c gefärbt (c darf > d sein: zweiter Balken). */
function Bar({ d, c, height = 44, color = "#0e7c66" }: { d: number; c: number; height?: number; color?: string }) {
  const bars = Math.max(1, Math.ceil(Math.max(c, 1) / d));
  return (
    <div aria-hidden>
      {Array.from({ length: bars }, (_, b) => (
        <div key={b} style={{ display: "flex", gap: 2, margin: "6px 0" }}>
          {Array.from({ length: d }, (_, i) => (
            <div key={i} style={{
              flex: 1, minWidth: 0, height, borderRadius: 6,
              background: b * d + i < c ? color : "#e9e2cf",
              border: "2px solid #22304a",
            }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function FracSteppers({ lang, z, d, setZ, setD, zMin, zMax, dMax, done }: {
  lang: Lang; z: number; d: number; setZ: (v: number) => void; setD: (v: number) => void;
  zMin: number; zMax: number; dMax: number; done: boolean;
}) {
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", margin: "12px 0" }}>
      <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
        <b>{txt.zaehler[lang]}</b>
        <Stepper label={txt.zaehler[lang]} display={String(z).replace("-", "−")}
          onDec={() => setZ(Math.max(zMin, z - 1))} onInc={() => setZ(Math.min(zMax, z + 1))}
          decDisabled={z <= zMin || done} incDisabled={z >= zMax || done} />
      </span>
      <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
        <b>{txt.nenner[lang]}</b>
        <Stepper label={txt.nenner[lang]} display={String(d)}
          onDec={() => setD(Math.max(1, d - 1))} onInc={() => setD(Math.min(dMax, d + 1))}
          decDisabled={d <= 1 || done} incDisabled={d >= dMax || done} />
      </span>
    </div>
  );
}

// ---------------- Runde 1: gleichnamig ----------------
const R1_TASKS: [number, number, string, number][] = [
  [3, 8, "+", 2], [7, 10, "−", 3], [5, 6, "+", 3], [9, 12, "−", 3], [2, 9, "+", 4], [11, 15, "−", 6],
];

function Round1({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [a, d, op, b] = useMemo(() => R1_TASKS[ri(0, R1_TASKS.length - 1)], []);
  const correct = op === "+" ? ratAdd(rat(a, d), rat(b, d)) : ratSub(rat(a, d), rat(b, d));
  const rawZ = op === "+" ? a + b : a - b;
  const task = `${a}/${d} ${op} ${b}/${d}`;
  const [z, setZ] = useState(0);
  const [rd, setRd] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (ratEq(rat(z, rd), correct)) {
      const g = gcd(Math.abs(z), rd);
      if (g > 1) return fail(fill(txt.notReduced[lang], { frac: `${z}/${rd}`, g }));
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r1Ok[lang], { task, result: formatRat(correct) }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    if (rd === d + d && z === rawZ) return fail(fill(txt.denomAdded[lang], { d }));
    if (rd === d || rd === correct.d)
      return fail(fill(txt.r1Zaehler[lang], { a, op, b }));
    fail(fill(txt.r1Nenner[lang], { d }));
  };

  return (
    <div>
      <p>{fill(txt.r1[lang], { task })}</p>
      <Bar d={d} c={a} />
      <p style={{ fontWeight: 800, margin: "2px 0" }}>{op}</p>
      <Bar d={d} c={b} color="#e8a13a" />
      <p style={{ fontWeight: 800, fontSize: "1.25rem" }} aria-live="polite">
        {txt.result[lang]}: {z}/{rd}
      </p>
      {z > 0 && <Bar d={rd} c={z} color="#7c5cbf" height={36} />}
      <FracSteppers lang={lang} z={z} d={rd}
        setZ={(v) => { setZ(v); setMsg(null); }} setD={(v) => { setRd(v); setMsg(null); }}
        zMin={0} zMax={16} dMax={16} done={done} />
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 2: ungleichnamig ----------------
const R2_TASKS: [number, number, string, number, number][] = [
  [1, 2, "+", 1, 3], [3, 4, "−", 1, 6], [2, 3, "+", 1, 4],
  [5, 6, "−", 1, 4], [3, 5, "+", 1, 10], [7, 8, "−", 1, 4],
];

function Round2({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [a, d1, op, b, d2] = useMemo(() => R2_TASKS[ri(0, R2_TASKS.length - 1)], []);
  const task = `${a}/${d1} ${op} ${b}/${d2}`;
  const [commonD, setCommonD] = useState(2);
  const [e1, setE1] = useState(0);
  const [e2, setE2] = useState(0);
  const [sumZ, setSumZ] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const ok1 = commonD % d1 === 0, ok2 = commonD % d2 === 0;
  const wantE1 = ok1 ? a * (commonD / d1) : 0;
  const wantE2 = ok2 ? b * (commonD / d2) : 0;
  const wantSum = op === "+" ? wantE1 + wantE2 : wantE1 - wantE2;
  const result = op === "+" ? ratAdd(rat(a, d1), rat(b, d2)) : ratSub(rat(a, d1), rat(b, d2));

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (!ok1 || !ok2) {
      const bad = !ok1 ? { frac: `${a}/${d1}`, bd: d1 } : { frac: `${b}/${d2}`, bd: d2 };
      return fail(fill(txt.r2NotCommon[lang], { d: commonD, d1, d2, ...bad }));
    }
    if (e1 !== wantE1)
      return fail(fill(txt.r2ExpandedWrong[lang], { frac: `${a}/${d1}`, k: commonD / d1, want: wantE1 }));
    if (e2 !== wantE2)
      return fail(fill(txt.r2ExpandedWrong[lang], { frac: `${b}/${d2}`, k: commonD / d2, want: wantE2 }));
    if (sumZ !== wantSum)
      return fail(fill(txt.r2SumWrong[lang], { e1, e2, op }));
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r2Ok[lang], {
      task, e1, e2, d: commonD, op, result: formatRat(result),
    }) });
    setTimeout(() => onDone(mistakes), 1100);
  };

  const numStepper = (label: string, val: number, set: (v: number) => void) => (
    <span style={{ display: "inline-flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
      <b>{label}</b>
      <Stepper label={label} display={String(val)}
        onDec={() => { set(Math.max(0, val - 1)); setMsg(null); }}
        onInc={() => { set(Math.min(36, val + 1)); setMsg(null); }}
        decDisabled={val <= 0 || done} incDisabled={done} />
    </span>
  );

  return (
    <div>
      <p>{fill(txt.r2[lang], { task })}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "10px 0" }}>
        <b>{txt.commonDenom[lang]}</b>
        <Stepper label={txt.commonDenom[lang]} display={String(commonD)}
          onDec={() => { setCommonD(Math.max(2, commonD - 1)); setMsg(null); }}
          onInc={() => { setCommonD(Math.min(24, commonD + 1)); setMsg(null); }}
          decDisabled={commonD <= 2 || done} incDisabled={commonD >= 24 || done} />
      </div>
      <p style={{ fontWeight: 700, margin: "8px 0 0" }}>{a}/{d1}</p>
      {ok1 ? <Bar d={commonD} c={wantE1} height={36} /> : <Bar d={d1} c={a} height={36} />}
      <p style={{ fontWeight: 700, margin: "8px 0 0" }}>{op} {b}/{d2}</p>
      {ok2 ? <Bar d={commonD} c={wantE2} height={36} color="#e8a13a" /> : <Bar d={d2} c={b} height={36} color="#e8a13a" />}
      <div style={{ display: "grid", gap: 12, margin: "14px 0" }}>
        {numStepper(fill(txt.expanded1[lang], { frac: `${a}/${d1}`, d: commonD }), e1, setE1)}
        {numStepper(fill(txt.expanded1[lang], { frac: `${b}/${d2}`, d: commonD }), e2, setE2)}
        {numStepper(`${txt.result[lang]}: ?/${commonD}`, sumZ, setSumZ)}
      </div>
      {sumZ > 0 && <Bar d={commonD} c={Math.min(sumZ, commonD * 2)} height={36} color="#7c5cbf" />}
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 3: gemischt + negativ ----------------
const R3A_TASKS: [number, number, number, string, number, number, number][] = [
  [2, 1, 3, "−", 1, 2, 3], [1, 3, 4, "+", 2, 1, 2],
  [3, 1, 5, "−", 1, 3, 5], [2, 5, 6, "+", 1, 1, 3],
];
const R3B_TASKS: [number, number, string, number, number][] = [
  [-3, 4, "+", 1, 2], [1, 3, "−", 5, 6], [-2, 5, "−", 1, 5], [-5, 6, "+", 1, 3], [1, 4, "−", 3, 4],
];

function Round3A({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [w1, n1, d1, op, w2, n2, d2] = useMemo(() => R3A_TASKS[ri(0, R3A_TASKS.length - 1)], []);
  const left = mixedToRat(w1, n1, d1), right = mixedToRat(w2, n2, d2);
  const correct = op === "+" ? ratAdd(left, right) : ratSub(left, right);
  const task = `${w1} ${n1}/${d1} ${op} ${w2} ${n2}/${d2}`;
  const task2 = `${left.n}/${left.d} ${op} ${right.n}/${right.d}`;
  const [w, setW] = useState(0);
  const [z, setZ] = useState(0);
  const [d, setD] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    const given = mixedToRat(w, z, d);
    if (ratEq(given, correct)) {
      if (z >= d && z > 0) return fail(fill(txt.r3aImproper[lang], { z, d }));
      const g = z > 0 ? gcd(z, d) : 1;
      if (g > 1) return fail(fill(txt.notReduced[lang], { frac: `${z}/${d}`, g }));
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r3aOk[lang], { task, result: formatMixed(correct) }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    if (d === d1 + d2) return fail(fill(txt.denomAdded[lang], { d: d1 }));
    if (op === "−" && n1 * d2 < n2 * d1)
      return fail(fill(txt.r3aBorrow[lang], { task2 }));
    fail(fill(txt.r3aWrong[lang], { task2 }));
  };

  const mixedBar = (whole: number, n: number, dd: number, color: string) => (
    <div aria-hidden>
      {Array.from({ length: whole }, (_, i) => <Bar key={i} d={dd} c={dd} height={30} color={color} />)}
      <Bar d={dd} c={n} height={30} color={color} />
    </div>
  );

  return (
    <div>
      <p>{fill(txt.r3a[lang], { task })}</p>
      <p style={{ fontWeight: 700, margin: "8px 0 0" }}>{w1} {n1}/{d1}</p>
      {mixedBar(w1, n1, d1, "#0e7c66")}
      <p style={{ fontWeight: 800, margin: "2px 0" }}>{op} {w2} {n2}/{d2}</p>
      {mixedBar(w2, n2, d2, "#e8a13a")}
      <p style={{ fontWeight: 800, fontSize: "1.25rem" }} aria-live="polite">
        {txt.result[lang]}: {w} {z}/{d}
      </p>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
          <b>{txt.whole[lang]}</b>
          <Stepper label={txt.whole[lang]} display={String(w)}
            onDec={() => { setW(Math.max(0, w - 1)); setMsg(null); }}
            onInc={() => { setW(Math.min(8, w + 1)); setMsg(null); }}
            decDisabled={w <= 0 || done} incDisabled={done} />
        </span>
      </div>
      <FracSteppers lang={lang} z={z} d={d}
        setZ={(v) => { setZ(v); setMsg(null); }} setD={(v) => { setD(v); setMsg(null); }}
        zMin={0} zMax={16} dMax={16} done={done} />
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

function Round3B({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [a, d1, op, b, d2] = useMemo(() => R3B_TASKS[ri(0, R3B_TASKS.length - 1)], []);
  const correct = op === "+" ? ratAdd(rat(a, d1), rat(b, d2)) : ratSub(rat(a, d1), rat(b, d2));
  const task = `${formatRat(rat(a, d1))} ${op} ${formatRat(rat(b, d2))}`;
  const lcm = (d1 * d2) / gcd(d1, d2);
  const task2 = `${a * (lcm / d1)}/${lcm} ${op} ${b * (lcm / d2)}/${lcm}`;
  const [z, setZ] = useState(0);
  const [d, setD] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    const given = rat(z, d);
    if (ratEq(given, correct)) {
      const g = gcd(Math.abs(z), d);
      if (g > 1) return fail(fill(txt.notReduced[lang], { frac: `${z}/${d}`, g }));
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r3bOk[lang], { task, result: formatRat(correct) }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    if (correct.n !== 0 && ratEq(given, rat(-correct.n, correct.d)))
      return fail(fill(txt.r3bSign[lang], { side: correct.n < 0 ? txt.left[lang] : txt.right[lang] }));
    if (d === d1 + d2) return fail(fill(txt.denomAdded[lang], { d: d1 }));
    fail(fill(txt.r3bWrong[lang], { task2 }));
  };

  const x = (v: number) => 280 + v * 230;
  const marks: { v: number; label: string; color: string }[] = [
    { v: a / d1, label: formatRat(rat(a, d1)), color: "#0e7c66" },
  ];
  return (
    <div>
      <p>{fill(txt.r3b[lang], { task })}</p>
      <svg viewBox="0 0 560 120" className="numberline" role="img" aria-label={task}>
        <line x1={30} y1={70} x2={530} y2={70} stroke="#22304a" strokeWidth={3.5} />
        {[-1, -0.5, 0, 0.5, 1].map((v) => (
          <g key={v}>
            <line x1={x(v)} y1={60} x2={x(v)} y2={80} stroke="#22304a" strokeWidth={2.5} />
            <text x={x(v)} y={104} textAnchor="middle" fontSize={16} fontWeight={700} fill="#22304a">
              {v === 0 ? "0" : v === -1 ? "−1" : v === 1 ? "1" : v < 0 ? "−1/2" : "1/2"}
            </text>
          </g>
        ))}
        {marks.map((m, i) => (
          <g key={i}>
            <circle cx={x(m.v)} cy={70} r={12} fill={m.color} stroke="#22304a" strokeWidth={2.5} />
            <text x={x(m.v)} y={38} textAnchor="middle" fontSize={18} fontWeight={800} fill="#22304a">{m.label}</text>
          </g>
        ))}
        {z !== 0 && (
          <circle cx={x(Math.max(-1.05, Math.min(1.05, z / d)))} cy={70} r={7} fill="#e8a13a" stroke="#22304a" strokeWidth={2} />
        )}
      </svg>
      <p style={{ fontWeight: 800, fontSize: "1.25rem" }} aria-live="polite">
        {txt.result[lang]}: {String(z).replace("-", "−")}/{d}
      </p>
      <FracSteppers lang={lang} z={z} d={d}
        setZ={(v) => { setZ(v); setMsg(null); }} setD={(v) => { setD(v); setMsg(null); }}
        zMin={-16} zMax={16} dMax={16} done={done} />
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

function Round3({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [phase, setPhase] = useState(0);
  const [mistakesA, setMistakesA] = useState(0);
  if (phase === 0)
    return <Round3A lang={lang} onDone={(m) => { setMistakesA(m); setPhase(1); }} />;
  return <Round3B lang={lang} onDone={(m) => onDone(mistakesA + m)} />;
}

export default function Lab613({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1);
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const completedRef = useRef(false);

  const restart = () => { setGameKey((k) => k + 1); setRound(1); setTotalMistakes(0); };
  const advance = (mistakes: number, next: number) => {
    setTotalMistakes((t) => t + mistakes);
    if (next === 4 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
    setRound(next);
  };

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>
      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <Round1 key={`r1-${gameKey}`} lang={lang} onDone={(m) => advance(m, 2)} />
        </div>
      )}
      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <Round2 key={`r2-${gameKey}`} lang={lang} onDone={(m) => advance(m, 3)} />
        </div>
      )}
      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <Round3 key={`r3-${gameKey}`} lang={lang} onDone={(m) => advance(m, 4)} />
        </div>
      )}
      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{fill(txt.mistakes[lang], { n: totalMistakes })}</p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen?block=6.1.3">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
