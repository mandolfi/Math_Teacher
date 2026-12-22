"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gcd } from "@/lib/math";
import { formatRat, rat, ratDiv, ratEq, ratMul, ratReciprocal } from "@/lib/rational";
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
  // Runde 1
  r1: {
    de: "Anteil von Anteil: Wie viel ist {a}/{b} von {c}/{d}? Färbe zuerst {c} von {d} Spalten (oben antippen), dann {a} von {b} Zeilen (links antippen). Die doppelt gefärbten Felder sind die Antwort. Ziel: richtig gefärbt und Ergebnis vollständig gekürzt.",
    it: "Parte di una parte (Anteil von Anteil): quanto è {a}/{b} di {c}/{d}? Colora prima {c} colonne su {d} (tocca in alto), poi {a} righe su {b} (tocca a sinistra). Le caselle colorate due volte sono la risposta. Obiettivo: colorazione giusta e risultato ridotto completamente.",
    en: "Share of a share (Anteil von Anteil): how much is {a}/{b} of {c}/{d}? First colour {c} of {d} columns (tap at the top), then {a} of {b} rows (tap on the left). The doubly coloured cells are the answer. Goal: coloured correctly and result fully reduced.",
  } as L,
  columns: { de: "Spalten", it: "colonne", en: "columns" } as L,
  rows: { de: "Zeilen", it: "righe", en: "rows" } as L,
  overlap: { de: "Doppelt gefärbt: {n} von {total} Feldern", it: "Colorate due volte: {n} caselle su {total}", en: "Doubly coloured: {n} of {total} cells" } as L,
  r1Cols: {
    de: "Es sind {got} Spalten gefärbt, gebraucht werden {want} von {total}: {c}/{d} heißt {c} von {d} Spalten.",
    it: "Sono colorate {got} colonne, ne servono {want} su {total}: {c}/{d} significa {c} colonne su {d}.",
    en: "{got} columns are coloured, {want} of {total} are needed: {c}/{d} means {c} of {d} columns.",
  } as L,
  r1Rows: {
    de: "Die Spalten stimmen, aber es sind {got} Zeilen gefärbt statt {want} von {total}: {a}/{b} heißt {a} von {b} Zeilen — von dem, was schon gefärbt ist.",
    it: "Le colonne sono giuste, ma sono colorate {got} righe invece di {want} su {total}: {a}/{b} significa {a} righe su {b} — di ciò che è già colorato.",
    en: "The columns are right, but {got} rows are coloured instead of {want} of {total}: {a}/{b} means {a} of {b} rows — of what is already coloured.",
  } as L,
  r1ResultWrong: {
    de: "Die Färbung stimmt — jetzt zählen: {n} doppelt gefärbte Felder von {total} insgesamt, also {n}/{total}, und dann kürzen. „Von“ heißt bei Brüchen: malnehmen.",
    it: "La colorazione è giusta — ora conta: {n} caselle colorate due volte su {total} in totale, cioè {n}/{total}, poi riduci. «Di» con le frazioni significa moltiplicare.",
    en: "The colouring is right — now count: {n} doubly coloured cells out of {total} in total, so {n}/{total}, then reduce. “Of” with fractions means multiply.",
  } as L,
  r1Ok: {
    de: "Stimmt: {a}/{b} von {c}/{d} = {result}. „Von“ ist Malnehmen! Weiter zum Kürzen vor dem Malnehmen.",
    it: "Esatto: {a}/{b} di {c}/{d} = {result}. «Di» è moltiplicare! Avanti con la riduzione prima di moltiplicare.",
    en: "Correct: {a}/{b} of {c}/{d} = {result}. “Of” is multiplying! On to reducing before multiplying.",
  } as L,
  // Runde 2
  r2: {
    de: "Kürzen vor dem Malnehmen: {task} = ? Tippe einen Zähler und einen Nenner an, stelle die Kürzungszahl ein und kürze — so lange, bis nichts mehr geht. Dann Ergebnis eintragen. Ziel: vollständig über Kreuz gekürzt und richtiges Ergebnis.",
    it: "Ridurre prima di moltiplicare: {task} = ? Tocca un numeratore e un denominatore, imposta il fattore di riduzione e riduci — finché non si può più. Poi inserisci il risultato. Obiettivo: ridotto completamente in croce e risultato giusto.",
    en: "Reduce before multiplying: {task} = ? Tap one numerator and one denominator, set the reduction factor and reduce — until nothing more works. Then enter the result. Goal: fully cross-reduced and correct result.",
  } as L,
  divisor: { de: "Kürzungszahl", it: "Fattore di riduzione", en: "Reduction factor" } as L,
  reduceBy: { de: "Kürzen durch {k}", it: "Riduci per {k}", en: "Reduce by {k}" } as L,
  reset: { de: "Von vorne", it: "Ricomincia", en: "Start over" } as L,
  selected: { de: "Ausgewählt: {sel}", it: "Selezionati: {sel}", en: "Selected: {sel}" } as L,
  none: { de: "noch nichts", it: "ancora nulla", en: "nothing yet" } as L,
  r2SelectTwo: {
    de: "Wähle genau zwei Zahlen aus: einen Zähler (oben) und einen Nenner (unten).",
    it: "Scegli esattamente due numeri: un numeratore (sopra) e un denominatore (sotto).",
    en: "Choose exactly two numbers: one numerator (top) and one denominator (bottom).",
  } as L,
  r2SameSide: {
    de: "Zwei Zähler (oder zwei Nenner) darf man nicht gegeneinander kürzen — Kürzen geht nur Zähler gegen Nenner, sonst änderst du den Wert.",
    it: "Non puoi ridurre due numeratori (o due denominatori) tra loro — si riduce solo numeratore contro denominatore, altrimenti cambi il valore.",
    en: "You cannot reduce two numerators (or two denominators) against each other — reducing only works numerator against denominator, otherwise you change the value.",
  } as L,
  r2NotDivisor: {
    de: "{k} teilt nicht beide ausgewählten Zahlen glatt. Suche einen gemeinsamen Teiler von {x} und {y}.",
    it: "{k} non divide esattamente entrambi i numeri scelti. Cerca un divisore comune di {x} e {y}.",
    en: "{k} does not divide both chosen numbers exactly. Find a common divisor of {x} and {y}.",
  } as L,
  r2Reduced: {
    de: "Gekürzt: {x} und {y} durch {k}. Geht noch mehr?",
    it: "Ridotto: {x} e {y} per {k}. Si può ancora?",
    en: "Reduced: {x} and {y} by {k}. Can you do more?",
  } as L,
  r2Still: {
    de: "Da geht noch was: {x} und {y} lassen sich noch durch {g} kürzen. Erst vollständig kürzen, dann malnehmen — das spart große Zahlen.",
    it: "Si può ancora: {x} e {y} si riducono ancora per {g}. Prima riduci completamente, poi moltiplica — così eviti numeri grandi.",
    en: "More is possible: {x} and {y} still reduce by {g}. Fully reduce first, then multiply — that saves big numbers.",
  } as L,
  r2ResultWrong: {
    de: "Vollständig gekürzt — jetzt Zähler mal Zähler und Nenner mal Nenner: {task2}.",
    it: "Ridotto completamente — ora numeratore per numeratore e denominatore per denominatore: {task2}.",
    en: "Fully reduced — now numerator times numerator and denominator times denominator: {task2}.",
  } as L,
  r2Ok: {
    de: "Stimmt: {task} = {result} — klein gekürzt, leicht gerechnet. Weiter zur Division!",
    it: "Esatto: {task} = {result} — ridotto piccolo, calcolo facile. Avanti con la divisione!",
    en: "Correct: {task} = {result} — reduced small, easy to calculate. On to division!",
  } as L,
  // Runde 3
  r3a: {
    de: "Division heißt Aufteilen: Wie viele {piece}-Stücke passen in {wholes} Ganze? Tippe jedes Stück an und zähle mit. Ziel: alle Stücke gezählt.",
    it: "Dividere significa ripartire: quanti pezzi da {piece} stanno in {wholes} interi? Tocca ogni pezzo e conta. Obiettivo: tutti i pezzi contati.",
    en: "Division means sharing out: how many {piece} pieces fit into {wholes} wholes? Tap each piece and count along. Goal: all pieces counted.",
  } as L,
  counted: { de: "Gezählt: {n} Stücke", it: "Contati: {n} pezzi", en: "Counted: {n} pieces" } as L,
  r3aOneWhole: {
    de: "Das ist erst ein Ganzes: In jedem Ganzen stecken {d} Stücke, und es sind {wholes} Ganze.",
    it: "Questo è solo un intero: in ogni intero ci sono {d} pezzi, e gli interi sono {wholes}.",
    en: "That is only one whole: each whole contains {d} pieces, and there are {wholes} wholes.",
  } as L,
  r3aTooFew: {
    de: "Noch nicht alle: Tippe wirklich jedes Stück in allen {wholes} Balken an — pro Ganzem sind es {d}.",
    it: "Non ancora tutti: tocca davvero ogni pezzo in tutte le {wholes} barre — per intero sono {d}.",
    en: "Not all yet: really tap every piece in all {wholes} bars — there are {d} per whole.",
  } as L,
  r3aOk: {
    de: "Genau: {wholes} : {piece} = {n} Stücke. Jetzt die Regel dazu: der Kehrwert!",
    it: "Esatto: {wholes} : {piece} = {n} pezzi. Ora la regola: il reciproco (Kehrwert)!",
    en: "Exactly: {wholes} : {piece} = {n} pieces. Now the rule for it: the reciprocal (Kehrwert)!",
  } as L,
  r3b: {
    de: "Mit dem Kehrwert: {task} = ? Stelle zuerst den Kehrwert des zweiten Bruchs ein, dann das Ergebnis. Ziel: Kehrwert richtig umgedreht und Ergebnis vollständig gekürzt.",
    it: "Con il reciproco (Kehrwert): {task} = ? Imposta prima il reciproco della seconda frazione, poi il risultato. Obiettivo: reciproco girato correttamente e risultato ridotto completamente.",
    en: "With the reciprocal (Kehrwert): {task} = ? First set the reciprocal of the second fraction, then the result. Goal: reciprocal flipped correctly and result fully reduced.",
  } as L,
  kehrwert: { de: "Kehrwert von {frac}", it: "Reciproco (Kehrwert) di {frac}", en: "Reciprocal (Kehrwert) of {frac}" } as L,
  r3bNotFlipped: {
    de: "Das ist noch der Bruch selbst, nicht sein Kehrwert: Beim Kehrwert tauschen Zähler und Nenner die Plätze.",
    it: "Questa è ancora la frazione stessa, non il suo reciproco: nel reciproco numeratore e denominatore si scambiano di posto.",
    en: "That is still the fraction itself, not its reciprocal: in the reciprocal, numerator and denominator swap places.",
  } as L,
  r3bWrongFrac: {
    de: "Du hast den ersten Bruch umgedreht — umgedreht wird nur der zweite, der hinter dem Divisionszeichen.",
    it: "Hai girato la prima frazione — si gira solo la seconda, quella dopo il segno di divisione.",
    en: "You flipped the first fraction — only the second one flips, the one after the division sign.",
  } as L,
  r3bKehrWrong: {
    de: "Der Kehrwert stimmt noch nicht: Zähler und Nenner des zweiten Bruchs tauschen — aus {frac} wird ein Bruch mit Zähler {wantZ}.",
    it: "Il reciproco non è ancora giusto: numeratore e denominatore della seconda frazione si scambiano — da {frac} ottieni una frazione con numeratore {wantZ}.",
    en: "The reciprocal is not right yet: numerator and denominator of the second fraction swap — {frac} becomes a fraction with numerator {wantZ}.",
  } as L,
  r3bNoFlipResult: {
    de: "Das sieht aus wie Malnehmen ohne Umdrehen. Division durch einen Bruch = Malnehmen mit seinem Kehrwert: {task2}.",
    it: "Sembra una moltiplicazione senza girare. Dividere per una frazione = moltiplicare per il suo reciproco: {task2}.",
    en: "That looks like multiplying without flipping. Dividing by a fraction = multiplying by its reciprocal: {task2}.",
  } as L,
  r3bResultWrong: {
    de: "Der Kehrwert stimmt — jetzt wie bei der Multiplikation: Zähler mal Zähler, Nenner mal Nenner, dann kürzen: {task2}.",
    it: "Il reciproco è giusto — ora come nella moltiplicazione: numeratore per numeratore, denominatore per denominatore, poi riduci: {task2}.",
    en: "The reciprocal is right — now like multiplication: numerator times numerator, denominator times denominator, then reduce: {task2}.",
  } as L,
  r3bOk: {
    de: "Stimmt: {task} = {task2} = {result}. Kehrwert-Meister!",
    it: "Esatto: {task} = {task2} = {result}. Maestro del reciproco!",
    en: "Correct: {task} = {task2} = {result}. Reciprocal master!",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du kannst „Anteil von Anteil“ als Multiplikation sehen, vor dem Malnehmen über Kreuz kürzen und durch einen Bruch mit dem Kehrwert teilen — Block 6.1.4.",
    it: "Sai vedere «parte di una parte» come moltiplicazione, ridurre in croce prima di moltiplicare e dividere per una frazione con il reciproco — blocco 6.1.4.",
    en: "You can see “share of a share” as multiplication, cross-reduce before multiplying and divide by a fraction using the reciprocal — block 6.1.4.",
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

function FracSteppers({ lang, z, d, setZ, setD, done, zMax = 36 }: {
  lang: Lang; z: number; d: number; setZ: (v: number) => void; setD: (v: number) => void;
  done: boolean; zMax?: number;
}) {
  return (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", margin: "12px 0" }}>
      <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
        <b>{txt.zaehler[lang]}</b>
        <Stepper label={txt.zaehler[lang]} display={String(z)}
          onDec={() => setZ(Math.max(0, z - 1))} onInc={() => setZ(Math.min(zMax, z + 1))}
          decDisabled={z <= 0 || done} incDisabled={z >= zMax || done} />
      </span>
      <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
        <b>{txt.nenner[lang]}</b>
        <Stepper label={txt.nenner[lang]} display={String(d)}
          onDec={() => setD(Math.max(1, d - 1))} onInc={() => setD(Math.min(36, d + 1))}
          decDisabled={d <= 1 || done} incDisabled={done} />
      </span>
    </div>
  );
}

// ---------------- Runde 1: Anteil von Anteil ----------------
const R1_TASKS: [number, number, number, number][] = [
  [2, 3, 3, 4], [3, 4, 2, 5], [2, 5, 3, 4], [3, 5, 1, 2], [1, 3, 3, 5], [3, 4, 4, 5],
];

function Round1({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [a, b, c, d] = useMemo(() => R1_TASKS[ri(0, R1_TASKS.length - 1)], []);
  const correct = ratMul(rat(a, b), rat(c, d));
  const [colOn, setColOn] = useState<boolean[]>(Array.from({ length: d }, () => false));
  const [rowOn, setRowOn] = useState<boolean[]>(Array.from({ length: b }, () => false));
  const [z, setZ] = useState(0);
  const [rd, setRd] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const colCount = colOn.filter(Boolean).length;
  const rowCount = rowOn.filter(Boolean).length;
  const overlap = colCount * rowCount;
  const total = b * d;

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (colCount !== c)
      return fail(fill(txt.r1Cols[lang], { got: colCount, want: c, total: d, c, d }));
    if (rowCount !== a)
      return fail(fill(txt.r1Rows[lang], { got: rowCount, want: a, total: b, a, b }));
    if (z > 0 && ratEq(rat(z, rd), correct)) {
      const g = gcd(z, rd);
      if (g > 1) return fail(fill(txt.notReduced[lang], { frac: `${z}/${rd}`, g }));
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r1Ok[lang], { a, b, c, d, result: formatRat(correct) }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    fail(fill(txt.r1ResultWrong[lang], { n: overlap, total }));
  };

  const toggleBtn = (on: boolean, label: string, onClick: () => void) => (
    <button type="button" aria-pressed={on} aria-label={label} onClick={onClick} disabled={done}
      style={{
        minHeight: 48, minWidth: 44, flex: 1, borderRadius: 10, fontWeight: 800, fontSize: "1.1rem",
        border: "2.5px solid #22304a", cursor: "pointer",
        background: on ? "#e8a13a" : "#fff", color: "#22304a", padding: 0,
      }}>
      {on ? "✓" : "·"}
    </button>
  );

  return (
    <div>
      <p>{fill(txt.r1[lang], { a, b, c, d })}</p>
      <div style={{ maxWidth: 440, margin: "14px auto" }}>
        <div style={{ display: "flex", gap: 4, marginLeft: 52 }}>
          {colOn.map((on, i) => (
            <span key={i} style={{ flex: 1, display: "flex" }}>
              {toggleBtn(on, `${txt.columns[lang]} ${i + 1}`, () => {
                setColOn(colOn.map((v, j) => (j === i ? !v : v))); setMsg(null);
              })}
            </span>
          ))}
        </div>
        {rowOn.map((row, r) => (
          <div key={r} style={{ display: "flex", gap: 4, marginTop: 4, alignItems: "stretch" }}>
            <span style={{ width: 48, display: "flex", flexShrink: 0 }}>
              {toggleBtn(row, `${txt.rows[lang]} ${r + 1}`, () => {
                setRowOn(rowOn.map((v, j) => (j === r ? !v : v))); setMsg(null);
              })}
            </span>
            {colOn.map((col, ci) => (
              <div key={ci} aria-hidden style={{
                flex: 1, minWidth: 0, height: 52, borderRadius: 8,
                border: "2px solid #22304a",
                background: col && row ? "#0e7c66" : col ? "#bfe3d6" : row ? "#fdeecb" : "#f4efe0",
              }} />
            ))}
          </div>
        ))}
      </div>
      <p aria-live="polite" style={{ fontWeight: 700 }}>
        {fill(txt.overlap[lang], { n: overlap, total })}
        {" · "}{txt.result[lang]}: {z}/{rd}
      </p>
      <FracSteppers lang={lang} z={z} d={rd}
        setZ={(v) => { setZ(v); setMsg(null); }} setD={(v) => { setRd(v); setMsg(null); }}
        done={done} />
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 2: Kürzen über Kreuz ----------------
const R2_TASKS: [number, number, number, number][] = [
  [4, 5, 15, 8], [6, 7, 14, 9], [9, 10, 5, 12], [8, 15, 25, 16], [12, 25, 15, 16],
];

function Round2({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const orig = useMemo(() => R2_TASKS[ri(0, R2_TASKS.length - 1)], []);
  const [vals, setVals] = useState<number[]>([...orig]);
  const [selected, setSelected] = useState<number[]>([]);
  const [k, setK] = useState(2);
  const [z, setZ] = useState(0);
  const [rd, setRd] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const task = `${orig[0]}/${orig[1]} · ${orig[2]}/${orig[3]}`;
  const correct = ratMul(rat(orig[0], orig[1]), rat(orig[2], orig[3]));
  const isNum = (i: number) => i === 0 || i === 2;

  const applyReduce = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (selected.length !== 2) return fail(txt.r2SelectTwo[lang]);
    const [i, j] = selected;
    if (isNum(i) === isNum(j)) return fail(txt.r2SameSide[lang]);
    if (vals[i] % k !== 0 || vals[j] % k !== 0)
      return fail(fill(txt.r2NotDivisor[lang], { k, x: vals[i], y: vals[j] }));
    const next = [...vals];
    next[i] /= k; next[j] /= k;
    setVals(next);
    setSelected([]);
    setMsg({ ok: true, text: fill(txt.r2Reduced[lang], { x: vals[i], y: vals[j], k }) });
  };

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    const pairs: [number, number][] = [[0, 1], [2, 3], [0, 3], [2, 1]];
    for (const [i, j] of pairs) {
      const g = gcd(vals[i], vals[j]);
      if (g > 1) return fail(fill(txt.r2Still[lang], { x: vals[i], y: vals[j], g }));
    }
    if (z > 0 && ratEq(rat(z, rd), correct)) {
      const g = gcd(z, rd);
      if (g > 1) return fail(fill(txt.notReduced[lang], { frac: `${z}/${rd}`, g }));
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r2Ok[lang], { task, result: formatRat(correct) }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    fail(fill(txt.r2ResultWrong[lang], {
      task2: `${vals[0]}·${vals[2]}/${vals[1]}·${vals[3]}`,
    }));
  };

  const chip = (i: number) => (
    <button type="button" aria-pressed={selected.includes(i)}
      aria-label={`${isNum(i) ? txt.zaehler[lang] : txt.nenner[lang]} ${vals[i]}`}
      disabled={done}
      onClick={() => {
        setSelected(selected.includes(i)
          ? selected.filter((j) => j !== i)
          : [...selected.slice(-1), i]);
        setMsg(null);
      }}
      style={{
        minWidth: 72, minHeight: 60, borderRadius: 16, fontSize: "1.6rem", fontWeight: 800,
        border: "3px solid #22304a", cursor: "pointer", color: "#22304a",
        background: selected.includes(i) ? "#e8a13a" : isNum(i) ? "#fdeecb" : "#e7f3ee",
      }}>
      {vals[i]}
    </button>
  );

  return (
    <div>
      <p>{fill(txt.r2[lang], { task })}</p>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", justifyContent: "center", margin: "16px 0" }}>
        <span style={{ display: "grid", gap: 6, justifyItems: "center" }}>
          {chip(0)}
          <span aria-hidden style={{ width: 72, borderTop: "3.5px solid #22304a" }} />
          {chip(1)}
        </span>
        <span style={{ fontSize: "1.8rem", fontWeight: 800 }}>·</span>
        <span style={{ display: "grid", gap: 6, justifyItems: "center" }}>
          {chip(2)}
          <span aria-hidden style={{ width: 72, borderTop: "3.5px solid #22304a" }} />
          {chip(3)}
        </span>
      </div>
      <p className="small" aria-live="polite">
        {fill(txt.selected[lang], {
          sel: selected.length ? selected.map((i) => vals[i]).join(" + ") : txt.none[lang],
        })}
      </p>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
          <b>{txt.divisor[lang]}</b>
          <Stepper label={txt.divisor[lang]} display={String(k)}
            onDec={() => { setK(Math.max(2, k - 1)); setMsg(null); }}
            onInc={() => { setK(Math.min(15, k + 1)); setMsg(null); }}
            decDisabled={k <= 2 || done} incDisabled={done} />
        </span>
        <button type="button" className="btn primary small-btn" onClick={applyReduce} disabled={done}>
          {fill(txt.reduceBy[lang], { k })}
        </button>
        <button type="button" className="btn ghost small-btn" disabled={done}
          onClick={() => { setVals([...orig]); setSelected([]); setMsg(null); }}>
          {txt.reset[lang]}
        </button>
      </div>
      <p style={{ fontWeight: 800, fontSize: "1.2rem" }} aria-live="polite">
        {txt.result[lang]}: {z}/{rd}
      </p>
      <FracSteppers lang={lang} z={z} d={rd}
        setZ={(v) => { setZ(v); setMsg(null); }} setD={(v) => { setRd(v); setMsg(null); }}
        done={done} />
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 3: Division / Kehrwert ----------------
const R3A_TASKS: [number, number][] = [[3, 4], [2, 6], [4, 3], [3, 5]];
const R3B_TASKS: [number, number, number, number][] = [
  [3, 4, 1, 8], [2, 3, 4, 9], [5, 6, 5, 12], [4, 5, 2, 15], [7, 10, 7, 20],
];

function Round3A({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [wholes, d] = useMemo(() => R3A_TASKS[ri(0, R3A_TASKS.length - 1)], []);
  const total = wholes * d;
  const [counted, setCounted] = useState<boolean[]>(Array.from({ length: total }, () => false));
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);
  const n = counted.filter(Boolean).length;

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (n === total) {
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r3aOk[lang], { wholes, piece: `1/${d}`, n: total }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    if (n === d) return fail(fill(txt.r3aOneWhole[lang], { d, wholes }));
    fail(fill(txt.r3aTooFew[lang], { d, wholes }));
  };

  return (
    <div>
      <p>{fill(txt.r3a[lang], { piece: `1/${d}`, wholes })}</p>
      {Array.from({ length: wholes }, (_, w) => (
        <div key={w} style={{ display: "flex", gap: 3, margin: "8px 0" }}>
          {Array.from({ length: d }, (_, i) => {
            const idx = w * d + i;
            return (
              <button key={i} type="button" aria-pressed={counted[idx]}
                aria-label={`1/${d} · ${idx + 1}`} disabled={done}
                onClick={() => {
                  setCounted(counted.map((v, j) => (j === idx ? !v : v)));
                  setMsg(null);
                }}
                style={{
                  flex: 1, minWidth: 0, minHeight: 56, borderRadius: 8, padding: 0,
                  border: "2.5px solid #22304a", cursor: "pointer",
                  background: counted[idx] ? "#0e7c66" : "#e9e2cf",
                  color: counted[idx] ? "#fff" : "#22304a", fontWeight: 800,
                }}>
                {counted[idx] ? "✓" : `1/${d}`}
              </button>
            );
          })}
        </div>
      ))}
      <p aria-live="polite" style={{ fontWeight: 800, fontSize: "1.2rem" }}>
        {fill(txt.counted[lang], { n })}
      </p>
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

function Round3B({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const [a, b, c, d] = useMemo(() => R3B_TASKS[ri(0, R3B_TASKS.length - 1)], []);
  const divisor = rat(c, d);
  const kehr = ratReciprocal(divisor);
  const correct = ratDiv(rat(a, b), divisor);
  const task = `${a}/${b} : ${c}/${d}`;
  const task2 = `${a}/${b} · ${kehr.n}/${kehr.d}`;
  const [kz, setKz] = useState(0);
  const [kd, setKd] = useState(1);
  const [z, setZ] = useState(0);
  const [rd, setRd] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    const givenKehr = kz > 0 ? rat(kz, kd) : null;
    if (!givenKehr || !ratEq(givenKehr, kehr)) {
      if (givenKehr && ratEq(givenKehr, divisor)) return fail(txt.r3bNotFlipped[lang]);
      if (givenKehr && ratEq(givenKehr, ratReciprocal(rat(a, b)))) return fail(txt.r3bWrongFrac[lang]);
      return fail(fill(txt.r3bKehrWrong[lang], { frac: `${c}/${d}`, wantZ: kehr.n }));
    }
    if (z > 0 && ratEq(rat(z, rd), correct)) {
      const g = gcd(z, rd);
      if (g > 1) return fail(fill(txt.notReduced[lang], { frac: `${z}/${rd}`, g }));
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r3bOk[lang], { task, task2, result: formatRat(correct) }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    if (z > 0 && ratEq(rat(z, rd), ratMul(rat(a, b), divisor)))
      return fail(fill(txt.r3bNoFlipResult[lang], { task2 }));
    fail(fill(txt.r3bResultWrong[lang], { task2 }));
  };

  return (
    <div>
      <p>{fill(txt.r3b[lang], { task })}</p>
      <p style={{ fontWeight: 800, fontSize: "1.2rem" }} aria-live="polite">
        {fill(txt.kehrwert[lang], { frac: `${c}/${d}` })}: {kz}/{kd}
      </p>
      <FracSteppers lang={lang} z={kz} d={kd}
        setZ={(v) => { setKz(v); setMsg(null); }} setD={(v) => { setKd(v); setMsg(null); }}
        done={done} />
      <p style={{ fontWeight: 800, fontSize: "1.2rem" }} aria-live="polite">
        {txt.result[lang]}: {z}/{rd}
      </p>
      <FracSteppers lang={lang} z={z} d={rd}
        setZ={(v) => { setZ(v); setMsg(null); }} setD={(v) => { setRd(v); setMsg(null); }}
        done={done} />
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

export default function Lab614({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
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
            <Link className="btn primary" href="/uebungen?block=6.1.4">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
