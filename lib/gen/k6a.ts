// Klasse 6, filone A: 6.1.1 Bruchbegriff/Erweitern/Kürzen/Vergleichen,
// 6.1.2 Dezimalbrüche, 6.1.3 Addition/Subtraktion rationaler Zahlen,
// 6.1.4 Multiplikation/Division rationaler Zahlen.
// Per blocco: 5 tipi base (livelli 1-3) + 1 Boss (livello 4, multi-passo
// con trappola) + 1 Sachaufgabe testuale (maxLevel 4).
// Tutta l'aritmetica passa da lib/rational.ts (esatta, mai float per le
// frazioni); le risposte-frazione sono opzioni testuali formattate, le
// risposte numeriche sono decimali terminanti/interi esatti.
// params contengono i parametri per la verifica indipendente nei test.
import { gcd, ri2, shuffleArr, type ErrorTag, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../exercise-types.ts";
import {
  rat, ratAdd, ratSub, ratMul, ratDiv, ratNeg, ratCmp, ratEq, ratToNumber,
  ratReciprocal, formatRat, formatMixed, ratToDecimalDE, decimalToRat,
  type Rational,
} from "../rational.ts";
import { cleanTraps } from "./phase4-shared.ts";

const bossFlag = (level: ExerciseLevel) => (level === 4 ? { boss: true as const } : {});
const F = formatRat;
const FM = formatMixed;
/** Dezimalbruch DE (virgola); solo per razionali terminanti. */
const dec = (r: Rational): string => {
  const s = ratToDecimalDE(r);
  if (s === null) throw new Error(`dec: ${F(r)} non terminante`);
  return s;
};
const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[ri2(rng, 0, arr.length - 1)];

/** Frazione ridotta casuale; proper: |n| < d. */
function randFrac(rng: Rng, maxDen: number, opts: { proper?: boolean; neg?: boolean; minDen?: number } = {}): Rational {
  const d = ri2(rng, opts.minDen ?? 2, maxDen);
  const maxN = opts.proper ? d - 1 : d + Math.max(2, Math.floor(d / 2));
  let n = ri2(rng, 1, Math.max(1, maxN));
  if (opts.neg && rng() < 0.6) n = -n;
  return rat(n, d);
}

/** Frazione propria ridotta con denominatore in una lista data. */
function fracWithDen(rng: Rng, dens: readonly number[], neg = false): Rational {
  for (let i = 0; i < 50; i++) {
    const d = pick(rng, dens);
    const n = ri2(rng, 1, d - 1);
    if (gcd(n, d) === 1) return rat(neg && rng() < 0.6 ? -n : n, d);
  }
  return rat(1, dens[0]);
}

interface WrongText { text: string; tag: ErrorTag }
interface WrongRat { r: Rational; tag: ErrorTag }

/**
 * Campi opzioni: corretta + trappole testuali (deduplicate, mai uguali alla
 * corretta), mescolate; traps = indici delle opzioni sbagliate con tag.
 */
function optFields(rng: Rng, correct: string, wrongs: WrongText[]) {
  const seen = new Set([correct]);
  const entries: { text: string; tag: ErrorTag | null }[] = [{ text: correct, tag: null }];
  for (const w of wrongs) {
    if (!w.text || seen.has(w.text)) continue;
    seen.add(w.text);
    entries.push({ text: w.text, tag: w.tag });
    if (entries.length >= 4) break;
  }
  const shuffled = shuffleArr(entries, rng);
  return {
    options: shuffled.map((e) => e.text),
    answer: shuffled.findIndex((e) => e.tag === null),
    traps: shuffled.flatMap((e, i) => (e.tag ? [{ value: i, tag: e.tag }] : [])),
  };
}

/** Come optFields, ma le opzioni sono frazioni (o gemischte) formattate. */
function ratOptFields(rng: Rng, correct: Rational, wrongs: WrongRat[], mixed = false) {
  const fmt = mixed ? FM : F;
  // Fallback: falls diagnostische Fallen auf die Antwort kollabieren
  // (z. B. gleichnamig addieren), bleiben trotzdem >= 3 Optionen.
  const fallbacks: WrongRat[] = [
    { r: ratAdd(correct, rat(1, correct.d)), tag: "generic" },
    { r: ratSub(correct, rat(1, correct.d)), tag: "generic" },
    { r: ratAdd(correct, rat(1)), tag: "generic" },
  ];
  return optFields(rng, fmt(correct),
    [...wrongs, ...fallbacks]
      .filter((w) => !ratEq(w.r, correct))
      .map((w) => ({ text: fmt(w.r), tag: w.tag })));
}

/** Campi risposta numerica esatta (intero o decimale terminante). */
function numFields(answer: Rational, traps: { r: Rational; tag: ErrorTag }[], unit?: string) {
  return {
    answer: ratToNumber(answer),
    tolerance: 1e-9,
    ...(unit ? { unit } : {}),
    traps: cleanTraps(ratToNumber(answer),
      traps.map((x) => ({ value: ratToNumber(x.r), tag: x.tag })), 1e-9),
  };
}

// ============================ 6.1.1 Brüche ============================

// Anteil von einem Ganzen: n/d von W (L3: unechter Bruch, Anteil > Ganzes)
function genK6FractionOfWhole(level: ExerciseLevel, rng: Rng): GenExercise {
  const d = level === 1 ? pick(rng, [2, 3, 4, 5, 6, 10]) : ri2(rng, 3, level === 2 ? 9 : 12);
  let n = ri2(rng, 1, d - 1);
  if (level === 3 && rng() < 0.5) n = d + ri2(rng, 1, d - 1); // unechter Bruch
  if (gcd(n, d) !== 1) n = 1;
  const k = ri2(rng, 2, level === 1 ? 9 : 15);
  const whole = d * k;
  const answer = rat(n * k);
  return {
    type: "k6FractionOfWhole", block: "6.1.1", level,
    params: { n, d, whole },
    prompt: t(
      `Wie viel sind ${n}/${d} von ${whole}?`,
      `Quanto sono ${n}/${d} di ${whole}?`,
      `What is ${n}/${d} of ${whole}?`
    ),
    ...numFields(answer, [
      { r: rat(k), tag: "fraction-part-whole" },              // nur 1/d gerechnet
      { r: rat(whole - n), tag: "fraction-part-whole" },      // Zähler abgezogen
      { r: rat(n), tag: "fraction-part-whole" },              // nur Zähler
      ...(n < d ? [{ r: rat(whole), tag: "fraction-part-whole" as ErrorTag }] : []),
    ]),
    defaultTag: "fraction-part-whole",
    hint: t(
      `Erst durch den Nenner teilen (ein Teil), dann mit dem Zähler malnehmen: ${whole} : ${d} · ${n}.`,
      `Prima dividi per il denominatore (una parte), poi moltiplica per il numeratore: ${whole} : ${d} · ${n}.`,
      `First divide by the denominator (one part), then multiply by the numerator: ${whole} : ${d} · ${n}.`
    ),
    solution: [
      t(`Ein Teil: ${whole} : ${d} = ${k}.`,
        `Una parte: ${whole} : ${d} = ${k}.`,
        `One part: ${whole} : ${d} = ${k}.`),
      t(`${n} Teile: ${n} · ${k} = ${n * k}. Also sind ${n}/${d} von ${whole} genau ${n * k}.`,
        `${n} parti: ${n} · ${k} = ${n * k}. Quindi ${n}/${d} di ${whole} sono esattamente ${n * k}.`,
        `${n} parts: ${n} · ${k} = ${n * k}. So ${n}/${d} of ${whole} is exactly ${n * k}.`),
    ],
  };
}

// Erweitern / Kürzen: fehlende Zahl bzw. vollständig gekürzter Bruch
function genK6ExpandReduce(level: ExerciseLevel, rng: Rng): GenExercise {
  const expand = rng() < 0.5;
  const base = fracWithDen(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 7, 8, 9, 11, 12],
    level === 3);
  const f = ri2(rng, 2, level === 1 ? 4 : level === 2 ? 7 : 12);
  const a = base.n, b = base.d;
  if (expand) {
    // a/b = ?/(b·f): Zähler muss mit demselben Faktor wachsen
    const correct = `${a * f}/${b * f}`;
    return {
      type: "k6ExpandReduce", block: "6.1.1", level,
      params: { mode: "expand", a, b, f },
      prompt: t(
        `Erweitere den Bruch ${F(base)} mit ${f}. Welcher Bruch entsteht?`,
        `Espandi (Erweitern) la frazione ${F(base)} per ${f}. Quale frazione si ottiene?`,
        `Expand the fraction ${F(base)} by ${f}. Which fraction do you get?`
      ),
      ...optFields(rng, correct, [
        { text: `${a * f}/${b}`, tag: "fraction-expand-only-one" },       // nur Zähler
        { text: `${a}/${b * f}`, tag: "fraction-expand-only-one" },       // nur Nenner
        { text: `${a + f}/${b + f}`, tag: "fraction-expand-only-one" },   // addiert statt mal
        { text: `${a * f}/${b + f}`, tag: "fraction-expand-only-one" },
      ]),
      defaultTag: "fraction-expand-only-one",
      hint: t(
        `Erweitern heißt: Zähler UND Nenner mit derselben Zahl malnehmen, hier mit ${f}.`,
        `Espandere significa: numeratore E denominatore moltiplicati per lo stesso numero, qui ${f}.`,
        `Expanding means: multiply numerator AND denominator by the same number, here ${f}.`
      ),
      solution: [
        t(`${F(base)} = (${a} · ${f})/(${b} · ${f}) = ${correct}. Der Wert bleibt gleich.`,
          `${F(base)} = (${a} · ${f})/(${b} · ${f}) = ${correct}. Il valore resta uguale.`,
          `${F(base)} = (${a} · ${f})/(${b} · ${f}) = ${correct}. The value stays the same.`),
      ],
    };
  }
  // Kürzen: (a·f)/(b·f) vollständig kürzen -> a/b
  const given = `${a * f}/${b * f}`;
  return {
    type: "k6ExpandReduce", block: "6.1.1", level,
    params: { mode: "reduce", a, b, f },
    prompt: t(
      `Kürze den Bruch ${given} vollständig. Welcher Bruch entsteht?`,
      `Semplifica (Kürzen) completamente la frazione ${given}. Quale frazione si ottiene?`,
      `Reduce the fraction ${given} completely. Which fraction do you get?`
    ),
    ...optFields(rng, F(base), [
      { text: F(rat(a, b * f)), tag: "fraction-expand-only-one" },        // nur Zähler gekürzt
      { text: F(rat(a * f, b)), tag: "fraction-expand-only-one" },        // nur Nenner gekürzt
      { text: `${a * f - f}/${b * f - f}`, tag: "fraction-expand-only-one" }, // subtrahiert
      { text: F(rat(b, a)), tag: "fraction-part-whole" },                 // vertauscht
    ]),
    defaultTag: "fraction-expand-only-one",
    hint: t(
      `Kürzen heißt: Zähler UND Nenner durch dieselbe Zahl teilen. Hier geht es mit ${f} — und danach ist Schluss.`,
      `Semplificare significa: numeratore E denominatore divisi per lo stesso numero. Qui funziona con ${f}, e poi è finita.`,
      `Reducing means: divide numerator AND denominator by the same number. Here ${f} works — and then you are done.`
    ),
    solution: [
      t(`${given} = (${a * f} : ${f})/(${b * f} : ${f}) = ${F(base)}. Weiter kürzen geht nicht.`,
        `${given} = (${a * f} : ${f})/(${b * f} : ${f}) = ${F(base)}. Non si può semplificare oltre.`,
        `${given} = (${a * f} : ${f})/(${b * f} : ${f}) = ${F(base)}. It cannot be reduced further.`),
    ],
  };
}

// Brüche vergleichen (L1 gleicher Zähler, L2 ungleichnamig, L3 negativ/gemischt)
function genK6FractionCompare(level: ExerciseLevel, rng: Rng): GenExercise {
  let x: Rational, y: Rational;
  if (level === 1) {
    // gleicher Zähler: größerer Nenner = kleinere Stücke (die Falle!)
    const n = ri2(rng, 1, 5);
    const d1 = ri2(rng, n + 1, n + 6);
    let d2 = ri2(rng, n + 1, n + 9);
    if (d2 === d1) d2 += 2;
    x = rat(n, d1); y = rat(n, d2);
  } else if (level === 2) {
    do { x = randFrac(rng, 12, { proper: true }); y = randFrac(rng, 12, { proper: true }); }
    while (ratEq(x, y) || x.d === y.d);
  } else {
    // negativ gegen negativ oder gemischte Zahl gegen unechten Bruch
    if (rng() < 0.5) {
      do { x = randFrac(rng, 12, { proper: true }); y = randFrac(rng, 12, { proper: true }); }
      while (ratEq(x, y));
      x = ratNeg(x); y = ratNeg(y);
    } else {
      const w = ri2(rng, 1, 3);
      x = ratAdd(rat(w), fracWithDen(rng, [3, 4, 5, 6, 8]));
      do { y = ratAdd(rat(w), fracWithDen(rng, [3, 4, 5, 6, 7, 9])); } while (ratEq(x, y));
    }
  }
  const bigger = ratCmp(x, y) > 0 ? x : y;
  const smaller = ratCmp(x, y) > 0 ? y : x;
  const fmt = level === 3 && Math.abs(x.n) > x.d ? FM : F;
  return {
    type: "k6FractionCompare", block: "6.1.1", level,
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d },
    prompt: t(
      `Welcher Bruch ist größer: ${fmt(x)} oder ${fmt(y)}?`,
      `Quale frazione è più grande: ${fmt(x)} o ${fmt(y)}?`,
      `Which fraction is larger: ${fmt(x)} or ${fmt(y)}?`
    ),
    ...optFields(rng, fmt(bigger), [
      { text: fmt(smaller), tag: x.n < 0 ? "rational-sign" : "fraction-compare-denominator" },
      { text: `${fmt(x)} = ${fmt(y)}`, tag: "fraction-compare-denominator" },
    ]),
    defaultTag: "fraction-compare-denominator",
    hint: t(
      level === 1
        ? "Gleicher Zähler: Der größere Nenner schneidet das Ganze in mehr, also kleinere Stücke."
        : "Bringe beide auf einen gemeinsamen Nenner (Erweitern), dann vergleiche die Zähler. Bei Minus: weiter links ist kleiner.",
      level === 1
        ? "Stesso numeratore: il denominatore più grande taglia l'intero in più pezzi, quindi più piccoli."
        : "Porta entrambe a un denominatore comune (Erweitern), poi confronta i numeratori. Con il meno: più a sinistra è più piccolo.",
      level === 1
        ? "Same numerator: the larger denominator cuts the whole into more, smaller pieces."
        : "Bring both to a common denominator (expand), then compare numerators. With minus: further left is smaller."
    ),
    solution: [
      t(`Auf den Nenner ${x.d * y.d} erweitert: ${fmt(x)} = ${x.n * y.d}/${x.d * y.d} und ${fmt(y)} = ${y.n * x.d}/${x.d * y.d}.`,
        `Espandendo al denominatore ${x.d * y.d}: ${fmt(x)} = ${x.n * y.d}/${x.d * y.d} e ${fmt(y)} = ${y.n * x.d}/${x.d * y.d}.`,
        `Expanded to denominator ${x.d * y.d}: ${fmt(x)} = ${x.n * y.d}/${x.d * y.d} and ${fmt(y)} = ${y.n * x.d}/${x.d * y.d}.`),
      t(`Also ist ${fmt(bigger)} größer als ${fmt(smaller)}.`,
        `Quindi ${fmt(bigger)} è più grande di ${fmt(smaller)}.`,
        `So ${fmt(bigger)} is larger than ${fmt(smaller)}.`),
    ],
  };
}

// Unechter Bruch <-> gemischte Zahl (L3 auch negativ)
function genK6MixedNumber(level: ExerciseLevel, rng: Rng): GenExercise {
  const whole = ri2(rng, 1, level === 1 ? 4 : 9) * (level === 3 && rng() < 0.5 ? -1 : 1);
  const part = fracWithDen(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 7, 8, 9, 11]);
  const value = ratAdd(rat(whole), rat(whole < 0 ? -part.n : part.n, part.d));
  const toMixed = level === 1 || rng() < 0.5;
  const sign = whole < 0 ? -1 : 1;
  if (toMixed) {
    return {
      type: "k6MixedNumber", block: "6.1.1", level,
      params: { mode: "toMixed", whole, n: part.n, d: part.d },
      prompt: t(
        `Schreibe den unechten Bruch ${F(value)} als gemischte Zahl.`,
        `Scrivi la frazione impropria ${F(value)} come numero misto (gemischte Zahl).`,
        `Write the improper fraction ${F(value)} as a mixed number (gemischte Zahl).`
      ),
      ...ratOptFields(rng, value, [
        { r: ratAdd(rat(whole), rat(sign * part.d, part.n + part.d)), tag: "fraction-part-whole" },
        { r: ratAdd(rat(whole + sign), rat(sign * part.n, part.d)), tag: "fraction-part-whole" },
        { r: ratNeg(value), tag: "rational-sign" },
        { r: ratAdd(rat(whole), rat(sign * (part.n + 1), part.d)), tag: "fraction-part-whole" },
      ], true),
      defaultTag: "fraction-part-whole",
      hint: t(
        `Wie oft passt der Nenner ${part.d} ganz in den Zähler ${Math.abs(value.n)}? Der Rest bleibt als Bruch stehen.`,
        `Quante volte il denominatore ${part.d} sta interamente nel numeratore ${Math.abs(value.n)}? Il resto rimane come frazione.`,
        `How many whole times does the denominator ${part.d} fit into the numerator ${Math.abs(value.n)}? The remainder stays as a fraction.`
      ),
      solution: [
        t(`${Math.abs(value.n)} : ${part.d} = ${Math.abs(whole)} Rest ${part.n}, also ${F(value)} = ${FM(value)}.`,
          `${Math.abs(value.n)} : ${part.d} = ${Math.abs(whole)} resto ${part.n}, quindi ${F(value)} = ${FM(value)}.`,
          `${Math.abs(value.n)} : ${part.d} = ${Math.abs(whole)} remainder ${part.n}, so ${F(value)} = ${FM(value)}.`),
      ],
    };
  }
  return {
    type: "k6MixedNumber", block: "6.1.1", level,
    params: { mode: "toImproper", whole, n: part.n, d: part.d },
    prompt: t(
      `Schreibe die gemischte Zahl ${FM(value)} als unechten Bruch (vollständig gekürzt).`,
      `Scrivi il numero misto ${FM(value)} come frazione impropria (completamente semplificata).`,
      `Write the mixed number ${FM(value)} as an improper fraction (fully reduced).`
    ),
    ...ratOptFields(rng, value, [
      { r: rat(sign * (Math.abs(whole) + part.n), part.d), tag: "fraction-part-whole" }, // addiert statt mal
      { r: rat(sign * Math.abs(whole) * part.n, part.d), tag: "fraction-part-whole" },   // mal Zähler
      { r: ratNeg(value), tag: "rational-sign" },
      { r: rat(sign * (Math.abs(whole) * part.d - part.n), part.d), tag: "fraction-part-whole" },
    ]),
    defaultTag: "fraction-part-whole",
    hint: t(
      `Ganze Zahl mal Nenner plus Zähler, der Nenner bleibt: (${Math.abs(whole)} · ${part.d} + ${part.n})/${part.d}.`,
      `Intero per denominatore più numeratore, il denominatore resta: (${Math.abs(whole)} · ${part.d} + ${part.n})/${part.d}.`,
      `Whole number times denominator plus numerator, denominator stays: (${Math.abs(whole)} · ${part.d} + ${part.n})/${part.d}.`
    ),
    solution: [
      t(`${FM(value)} = (${Math.abs(whole)} · ${part.d} + ${part.n})/${part.d} = ${Math.abs(value.n)}/${part.d} = ${F(value)}.`,
        `${FM(value)} = (${Math.abs(whole)} · ${part.d} + ${part.n})/${part.d} = ${Math.abs(value.n)}/${part.d} = ${F(value)}.`,
        `${FM(value)} = (${Math.abs(whole)} · ${part.d} + ${part.n})/${part.d} = ${Math.abs(value.n)}/${part.d} = ${F(value)}.`),
    ],
  };
}

// Interaktion: Brüche der Größe nach antippen (order)
function genK6FractionOrder(level: ExerciseLevel, rng: Rng): GenExercise {
  const count = level === 1 ? 4 : 5;
  const vals: Rational[] = [];
  let guard = 0;
  while (vals.length < count && guard++ < 500) {
    let v: Rational;
    if (level === 1) v = fracWithDen(rng, [6, 8, 10, 12]);           // gleichnamig-nah
    else if (level === 2) v = randFrac(rng, 12, { proper: true });   // ungleichnamig
    else v = rng() < 0.5 ? ratNeg(randFrac(rng, 9, { proper: true }))
      : ratAdd(rat(ri2(rng, 0, 2)), randFrac(rng, 9, { proper: true }));
    if (!vals.some((u) => ratEq(u, v))) vals.push(v);
  }
  const sorted = [...vals].sort(ratCmp);
  const items = shuffleArr(vals.map((v, i) => ({
    id: `f${i}`, label: t(FM(v), FM(v), FM(v)),
  })), rng);
  const idOf = (v: Rational) => `f${vals.findIndex((u) => ratEq(u, v))}`;
  return {
    type: "k6FractionOrder", block: "6.1.1", level,
    params: { nums: vals.map((v) => v.n), dens: vals.map((v) => v.d) },
    prompt: t(
      "Tippe die Brüche der Reihe nach an: vom kleinsten zum größten. Vorsicht: Ein größerer Nenner heißt nicht größerer Bruch!",
      "Tocca le frazioni in ordine: dalla più piccola alla più grande. Attenzione: denominatore più grande non significa frazione più grande!",
      "Tap the fractions in order: from smallest to largest. Careful: a larger denominator does not mean a larger fraction!"
    ),
    interaction: { kind: "order", items, correctOrder: sorted.map(idOf) },
    answer: count,
    traps: [],
    defaultTag: level === 3 ? "rational-sign" : "fraction-compare-denominator",
    hint: t(
      "Vergleiche paarweise über einen gemeinsamen Nenner. Negative Brüche liegen links von der Null, gemischte Zahlen über 1.",
      "Confronta a coppie con un denominatore comune. Le frazioni negative stanno a sinistra dello zero, i numeri misti sopra 1.",
      "Compare in pairs using a common denominator. Negative fractions lie left of zero, mixed numbers above 1."
    ),
    solution: [
      t(`Richtig geordnet: ${sorted.map(FM).join(" < ")}.`,
        `Ordine giusto: ${sorted.map(FM).join(" < ")}.`,
        `Correct order: ${sorted.map(FM).join(" < ")}.`),
    ],
  };
}

// Boss 6.1.1: Anteil vom Anteil (Rest vom Rest), Falle: 2. Anteil aufs Ganze
function genK6BossFractionRest(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = fracWithDen(rng, level <= 2 ? [2, 3, 4] : [3, 4, 5, 6]);
  const c = fracWithDen(rng, level <= 2 ? [2, 3, 4, 5] : [3, 4, 5, 6, 7]);
  const k = ri2(rng, 2, level === 4 ? 9 : 6);
  const whole = a.d * c.d * k; // beide Schritte gehen glatt auf
  const red = ratMul(a, rat(whole));
  const rest1 = ratSub(rat(whole), red);
  const blue = ratMul(c, rest1);
  const answer = ratSub(rest1, blue);
  const trapWhole = ratSub(ratSub(rat(whole), red), ratMul(c, rat(whole))); // c aufs Ganze
  return {
    type: "k6BossFractionRest", block: "6.1.1", level, ...bossFlag(level),
    params: { whole, an: a.n, ad: a.d, cn: c.n, cd: c.d },
    prompt: t(
      `Boss-Murmeln: In einer Dose sind ${whole} Murmeln. ${F(a)} davon sind rot. Von den übrigen Murmeln sind ${F(c)} blau. Wie viele Murmeln sind weder rot noch blau? Achtung: Der zweite Anteil gilt nur für den Rest!`,
      `Biglie Boss: in una scatola ci sono ${whole} biglie. ${F(a)} sono rosse. Delle biglie rimaste, ${F(c)} sono blu. Quante biglie non sono né rosse né blu? Attenzione: la seconda frazione vale solo per il resto!`,
      `Boss marbles: a box holds ${whole} marbles. ${F(a)} of them are red. Of the remaining marbles, ${F(c)} are blue. How many marbles are neither red nor blue? Careful: the second fraction applies only to the rest!`
    ),
    ...numFields(answer, [
      { r: trapWhole, tag: "fraction-part-whole" },
      { r: rest1, tag: "fraction-part-whole" },                    // Blau vergessen
      { r: ratAdd(red, blue), tag: "fraction-part-whole" },        // rot+blau statt Rest
      { r: blue, tag: "fraction-part-whole" },
    ]),
    defaultTag: "fraction-part-whole",
    hint: t(
      "Zwei Schritte: erst Rot vom Ganzen abziehen, dann Blau nur vom Rest berechnen und auch abziehen.",
      "Due passi: prima togli le rosse dal totale, poi calcola le blu solo sul resto e toglile anche.",
      "Two steps: first subtract red from the whole, then work out blue from the rest only and subtract that too."
    ),
    solution: [
      t(`Rot: ${F(a)} von ${whole} = ${F(red)}. Übrig: ${whole} − ${F(red)} = ${F(rest1)}.`,
        `Rosse: ${F(a)} di ${whole} = ${F(red)}. Restano: ${whole} − ${F(red)} = ${F(rest1)}.`,
        `Red: ${F(a)} of ${whole} = ${F(red)}. Left: ${whole} − ${F(red)} = ${F(rest1)}.`),
      t(`Blau: ${F(c)} von ${F(rest1)} = ${F(blue)}. Weder rot noch blau: ${F(rest1)} − ${F(blue)} = ${F(answer)}.`,
        `Blu: ${F(c)} di ${F(rest1)} = ${F(blue)}. Né rosse né blu: ${F(rest1)} − ${F(blue)} = ${F(answer)}.`,
        `Blue: ${F(c)} of ${F(rest1)} = ${F(blue)}. Neither red nor blue: ${F(rest1)} − ${F(blue)} = ${F(answer)}.`),
    ],
  };
}

// Sachaufgabe 6.1.1: Rezept-Anteil und Rest in Gramm
function genK6SachRecipe(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = fracWithDen(rng, level <= 2 ? [2, 4, 5] : [3, 4, 5, 6, 8]);
  const k = pick(rng, [50, 60, 80, 100, 120, 150, 200]) * (level === 4 ? 2 : 1);
  const whole = a.d * k; // Gramm Mehl in der Packung
  const used = ratMul(a, rat(whole));
  const answer = ratSub(rat(whole), used);
  return {
    type: "k6SachRecipe", block: "6.1.1", level, sach: true,
    params: { whole, an: a.n, ad: a.d },
    prompt: t(
      `In einer Packung sind ${whole} g Mehl. Für einen Kuchen brauchst du ${F(a)} der Packung. Wie viel Gramm Mehl bleiben in der Packung übrig?`,
      `In una confezione ci sono ${whole} g di farina. Per una torta ti serve ${F(a)} della confezione. Quanti grammi di farina restano nella confezione?`,
      `A packet contains ${whole} g of flour. For a cake you need ${F(a)} of the packet. How many grams of flour are left in the packet?`
    ),
    ...numFields(answer, [
      { r: used, tag: "fraction-part-whole" },                     // Verbrauch statt Rest
      { r: rat(whole - a.n), tag: "fraction-part-whole" },         // Zähler in Gramm
      { r: rat(k), tag: "fraction-part-whole" },                   // nur 1/d
    ], "g"),
    defaultTag: "fraction-part-whole",
    hint: t(
      `Erst den Anteil ausrechnen (${whole} : ${a.d} · ${a.n}), dann vom Ganzen abziehen. Gefragt ist der Rest!`,
      `Prima calcola la parte (${whole} : ${a.d} · ${a.n}), poi toglila dal totale. Si chiede il resto!`,
      `First work out the part (${whole} : ${a.d} · ${a.n}), then subtract from the whole. The question asks for what is left!`
    ),
    solution: [
      t(`Verbraucht: ${F(a)} von ${whole} g = ${whole} : ${a.d} · ${a.n} = ${F(used)} g.`,
        `Usata: ${F(a)} di ${whole} g = ${whole} : ${a.d} · ${a.n} = ${F(used)} g.`,
        `Used: ${F(a)} of ${whole} g = ${whole} : ${a.d} · ${a.n} = ${F(used)} g.`),
      t(`Übrig: ${whole} g − ${F(used)} g = ${F(answer)} g.`,
        `Resta: ${whole} g − ${F(used)} g = ${F(answer)} g.`,
        `Left: ${whole} g − ${F(used)} g = ${F(answer)} g.`),
    ],
  };
}

// ========================= 6.1.2 Dezimalbrüche =========================

// Bruch -> Dezimalbruch (nur terminierende Nenner; L3 gemischt/negativ)
function genK6DecimalFromFraction(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = level === 1 ? [2, 4, 5, 10] : level === 2 ? [4, 5, 8, 20, 25, 50] : [8, 16, 20, 25, 40, 125];
  let value = fracWithDen(rng, dens);
  if (level === 3) {
    value = ratAdd(rat(ri2(rng, 1, 4)), value);
    if (rng() < 0.4) value = ratNeg(value);
  }
  const shown = level === 3 ? FM(value) : F(value);
  return {
    type: "k6DecimalFromFraction", block: "6.1.2", level,
    params: { n: value.n, d: value.d },
    prompt: t(
      `Schreibe ${shown} als Dezimalbruch.`,
      `Scrivi ${shown} come numero decimale (Dezimalbruch).`,
      `Write ${shown} as a decimal (Dezimalbruch).`
    ),
    ...optFields(rng, dec(value), [
      { text: dec(ratMul(value, rat(10))), tag: "decimal-place-shift" },
      { text: dec(ratDiv(value, rat(10))), tag: "decimal-place-shift" },
      { text: dec(rat(value.n, 100)), tag: "decimal-place-shift" },   // Zähler als Hundertstel
      { text: dec(ratNeg(value)), tag: "rational-sign" },
    ]),
    defaultTag: "decimal-place-shift",
    hint: t(
      "Erweitere auf den Nenner 10, 100 oder 1000 — dann steht der Zähler direkt hinter dem Komma. Zähle die Stellen genau!",
      "Espandi al denominatore 10, 100 o 1000: poi il numeratore sta subito dopo la virgola. Conta bene le cifre!",
      "Expand to denominator 10, 100 or 1000 — then the numerator sits right after the comma. Count the places carefully!"
    ),
    solution: [
      t(`${shown} = ${dec(value)} (Nenner auf eine Zehnerpotenz erweitert, Stellen hinter dem Komma zählen).`,
        `${shown} = ${dec(value)} (denominatore espanso a una potenza di dieci, conta le cifre dopo la virgola).`,
        `${shown} = ${dec(value)} (denominator expanded to a power of ten, count the digits after the comma).`),
    ],
  };
}

// Dezimalbruch -> vollständig gekürzter Bruch
function genK6FractionFromDecimal(level: ExerciseLevel, rng: Rng): GenExercise {
  const places = level === 1 ? 1 : level === 2 ? pick(rng, [2, 2, 3]) : pick(rng, [2, 3, 3]);
  const scale = 10 ** places;
  let milli = ri2(rng, 1, scale - 1);
  if (level === 3 && rng() < 0.5) milli += ri2(rng, 1, 5) * scale; // > 1
  const value = rat(milli, scale);
  const neg = level === 3 && rng() < 0.3;
  const signed = neg ? ratNeg(value) : value;
  const decStr = dec(signed);
  // Falle Stellenwert: eine Zehnerpotenz zu viel/wenig im Nenner
  const shiftUp = rat(signed.n * 10, signed.d);
  const shiftDown = rat(signed.n, signed.d * 10);
  return {
    type: "k6FractionFromDecimal", block: "6.1.2", level,
    params: { milli: neg ? -milli : milli, places },
    prompt: t(
      `Schreibe den Dezimalbruch ${decStr} als vollständig gekürzten Bruch.`,
      `Scrivi il numero decimale ${decStr} come frazione completamente semplificata.`,
      `Write the decimal ${decStr} as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, signed, [
      { r: shiftDown, tag: "decimal-place-shift" },
      { r: shiftUp, tag: "decimal-place-shift" },
      { r: rat(signed.d, signed.n === 0 ? 1 : signed.n), tag: "fraction-part-whole" },
      { r: ratNeg(signed), tag: "rational-sign" },
    ]),
    defaultTag: "decimal-place-shift",
    hint: t(
      `${places} Stelle${places > 1 ? "n" : ""} hinter dem Komma heißt Nenner ${scale}. Dann vollständig kürzen!`,
      `${places} cifr${places > 1 ? "e" : "a"} dopo la virgola significa denominatore ${scale}. Poi semplifica completamente!`,
      `${places} digit${places > 1 ? "s" : ""} after the comma means denominator ${scale}. Then reduce completely!`
    ),
    solution: [
      t(`${decStr} = ${neg ? "−" : ""}${milli}/${scale} = ${F(signed)} (vollständig gekürzt).`,
        `${decStr} = ${neg ? "−" : ""}${milli}/${scale} = ${F(signed)} (completamente semplificata).`,
        `${decStr} = ${neg ? "−" : ""}${milli}/${scale} = ${F(signed)} (fully reduced).`),
    ],
  };
}

// Stellenwert einer Ziffer im Dezimalbruch (Zehntel/Hundertstel/Tausendstel)
function genK6DecimalPlaceValue(level: ExerciseLevel, rng: Rng): GenExercise {
  const places = level === 1 ? 2 : 3;
  const scale = 10 ** places;
  let milli = ri2(rng, scale / 10, scale * ri2(rng, 1, level === 3 ? 9 : 4));
  const pos = ri2(rng, 1, places); // 1 = Zehntel, 2 = Hundertstel, 3 = Tausendstel
  const digitAtPos = Math.floor(milli / 10 ** (places - pos)) % 10;
  if (digitAtPos === 0) milli += 10 ** (places - pos) * ri2(rng, 1, 9);
  const value = rat(milli, scale);
  const digit = Math.floor(milli / 10 ** (places - pos)) % 10;
  const answer = rat(digit, 10 ** pos);
  const names = [
    t("Zehntel", "decimi", "tenths"),
    t("Hundertstel", "centesimi", "hundredths"),
    t("Tausendstel", "millesimi", "thousandths"),
  ];
  const name = names[pos - 1];
  return {
    type: "k6DecimalPlaceValue", block: "6.1.2", level,
    params: { milli, places, pos },
    prompt: t(
      `Welchen Wert hat die ${name.de}-Ziffer in der Zahl ${dec(value)}? (Als Dezimalbruch angeben.)`,
      `Che valore ha la cifra dei ${name.it} nel numero ${dec(value)}? (Indicalo come numero decimale.)`,
      `What is the value of the ${name.en} digit in the number ${dec(value)}? (Give it as a decimal.)`
    ),
    ...optFields(rng, dec(answer), [
      { text: dec(rat(digit)), tag: "decimal-place-shift" },                    // nur die Ziffer
      { text: dec(rat(digit, 10 ** Math.max(0, pos - 1))), tag: "decimal-place-shift" },
      { text: dec(rat(digit, 10 ** (pos + 1))), tag: "decimal-place-shift" },
      { text: dec(rat(digit + 1, 10 ** pos)), tag: "decimal-place-shift" },
    ]),
    defaultTag: "decimal-place-shift",
    hint: t(
      `Die erste Stelle hinter dem Komma ist Zehntel, die zweite Hundertstel, die dritte Tausendstel. Die Ziffer ist ${digit} — aber an welcher Stelle steht sie?`,
      `La prima cifra dopo la virgola sono i decimi, la seconda i centesimi, la terza i millesimi. La cifra è ${digit}: ma in che posizione sta?`,
      `The first digit after the comma is tenths, the second hundredths, the third thousandths. The digit is ${digit} — but which place is it in?`
    ),
    solution: [
      t(`In ${dec(value)} steht die ${digit} an der ${name.de}-Stelle, also ist ihr Wert ${dec(answer)}.`,
        `In ${dec(value)} la cifra ${digit} sta nella posizione dei ${name.it}, quindi il suo valore è ${dec(answer)}.`,
        `In ${dec(value)} the ${digit} is in the ${name.en} place, so its value is ${dec(answer)}.`),
    ],
  };
}

// Dezimalbrüche vergleichen (Falle: mehr Stellen = größer; L3 negativ)
function genK6DecimalCompare(level: ExerciseLevel, rng: Rng): GenExercise {
  let x: Rational, y: Rational;
  if (level === 1) {
    // 0,a gegen 0,bc mit a > b: längere Zahl ist kleiner
    const a = ri2(rng, 3, 9);
    const b = ri2(rng, 1, a - 1);
    x = rat(a, 10); y = rat(b * 10 + ri2(rng, 1, 9), 100);
    if (rng() < 0.5) [x, y] = [y, x];
  } else if (level === 2) {
    do {
      x = rat(ri2(rng, 11, 999), 100);
      y = rat(ri2(rng, 11, 9999), 1000);
    } while (ratEq(x, y));
  } else {
    do {
      x = ratNeg(rat(ri2(rng, 11, 999), 100));
      y = ratNeg(rat(ri2(rng, 11, 9999), 1000));
    } while (ratEq(x, y));
  }
  const bigger = ratCmp(x, y) > 0 ? x : y;
  const smaller = ratCmp(x, y) > 0 ? y : x;
  return {
    type: "k6DecimalCompare", block: "6.1.2", level,
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d },
    prompt: t(
      `Welche Zahl ist größer: ${dec(x)} oder ${dec(y)}?`,
      `Quale numero è più grande: ${dec(x)} o ${dec(y)}?`,
      `Which number is larger: ${dec(x)} or ${dec(y)}?`
    ),
    ...optFields(rng, dec(bigger), [
      { text: dec(smaller), tag: x.n < 0 ? "rational-sign" : "decimal-place-shift" },
      { text: `${dec(x)} = ${dec(y)}`, tag: "decimal-place-shift" },
    ]),
    defaultTag: "decimal-place-shift",
    hint: t(
      "Vergleiche Stelle für Stelle von links: erst die Ganzen, dann Zehntel, dann Hundertstel. Mehr Stellen heißt nicht größer! Bei Minus ist der kleinere Betrag größer.",
      "Confronta cifra per cifra da sinistra: prima gli interi, poi i decimi, poi i centesimi. Più cifre non significa più grande! Con il meno, il valore assoluto più piccolo è più grande.",
      "Compare place by place from the left: whole part first, then tenths, then hundredths. More digits does not mean larger! With minus, the smaller absolute value is larger."
    ),
    solution: [
      t(`Stellenweise verglichen ist ${dec(bigger)} größer als ${dec(smaller)} (Nullen am Ende ändern nichts: ${dec(smaller)} = ${dec(rat(smaller.n * 10, smaller.d * 10))} mit einer Stelle mehr).`,
        `Confrontando cifra per cifra, ${dec(bigger)} è più grande di ${dec(smaller)} (gli zeri finali non cambiano nulla).`,
        `Comparing place by place, ${dec(bigger)} is larger than ${dec(smaller)} (trailing zeros change nothing).`),
    ],
  };
}

// Interaktion: Bruch <-> Dezimalbruch verbinden (match)
function genK6DecimalMatch(level: ExerciseLevel, rng: Rng): GenExercise {
  const count = level === 1 ? 3 : 4;
  const dens = level === 1 ? [2, 4, 5, 10] : level === 2 ? [4, 5, 8, 20, 25] : [8, 16, 20, 25, 40, 50];
  const vals: Rational[] = [];
  let guard = 0;
  while (vals.length < count && guard++ < 500) {
    let v = fracWithDen(rng, dens);
    if (level === 3 && rng() < 0.5) v = ratAdd(rat(ri2(rng, 1, 3)), v);
    if (!vals.some((u) => ratEq(u, v))) vals.push(v);
  }
  const left = shuffleArr(vals.map((v, i) => ({ id: `b${i}`, label: t(FM(v), FM(v), FM(v)) })), rng);
  const right = shuffleArr(vals.map((v, i) => ({ id: `d${i}`, label: t(dec(v), dec(v), dec(v)) })), rng);
  const pairs = Object.fromEntries(vals.map((_, i) => [`b${i}`, `d${i}`]));
  return {
    type: "k6DecimalMatch", block: "6.1.2", level,
    params: { nums: vals.map((v) => v.n), dens: vals.map((v) => v.d) },
    prompt: t(
      "Verbinde jeden Bruch mit dem passenden Dezimalbruch. Tippe erst links, dann rechts. Achtung auf die Stellen hinter dem Komma!",
      "Collega ogni frazione con il numero decimale giusto. Tocca prima a sinistra, poi a destra. Attenzione alle cifre dopo la virgola!",
      "Match each fraction with the right decimal. Tap left first, then right. Mind the digits after the comma!"
    ),
    interaction: { kind: "match", left, right, pairs },
    answer: count,
    traps: [],
    defaultTag: "decimal-place-shift",
    hint: t(
      "Erweitere jeden Bruch auf 10, 100 oder 1000 im Nenner. 1/4 = 25/100 = 0,25 — nicht 0,4!",
      "Espandi ogni frazione a denominatore 10, 100 o 1000. 1/4 = 25/100 = 0,25, non 0,4!",
      "Expand each fraction to denominator 10, 100 or 1000. 1/4 = 25/100 = 0,25 — not 0,4!"
    ),
    solution: [
      t(`Die Paare: ${vals.map((v) => `${FM(v)} = ${dec(v)}`).join(", ")}.`,
        `Le coppie: ${vals.map((v) => `${FM(v)} = ${dec(v)}`).join(", ")}.`,
        `The pairs: ${vals.map((v) => `${FM(v)} = ${dec(v)}`).join(", ")}.`),
    ],
  };
}

// Boss 6.1.2: Einkauf mit Dezimalpreisen, Gutschein und Wechselgeld
function genK6BossDecimalShopping(level: ExerciseLevel, rng: Rng): GenExercise {
  const priceCents = ri2(rng, 125, level === 4 ? 975 : 650); // Preis pro Stück in Cent
  const count = ri2(rng, 3, level === 4 ? 9 : 6);
  const voucherCents = Math.min(ri2(rng, 1, 8) * 50, priceCents * count - 50);
  const total = rat(priceCents * count - voucherCents, 100);
  const bill = [20, 50, 100].find((b) => ratCmp(rat(b), total) > 0) ?? 100;
  const answer = ratSub(rat(bill), total);
  const price = rat(priceCents, 100);
  return {
    type: "k6BossDecimalShopping", block: "6.1.2", level, sach: true, ...bossFlag(level),
    params: { priceCents, count, voucherCents, bill },
    prompt: t(
      `Boss-Einkauf: Ein Heft kostet ${dec(price)} €. Du kaufst ${count} Hefte, hast einen Gutschein über ${dec(rat(voucherCents, 100))} € und zahlst mit einem ${bill}-€-Schein. Wie viel Wechselgeld bekommst du in €? Achtung: Komma-Stellen genau zählen!`,
      `Spesa Boss: un quaderno costa ${dec(price)} €. Ne compri ${count}, hai un buono da ${dec(rat(voucherCents, 100))} € e paghi con una banconota da ${bill} €. Quanto resto ricevi, in €? Attenzione: conta bene le cifre dopo la virgola!`,
      `Boss shopping: one notebook costs ${dec(price)} €. You buy ${count} notebooks, have a ${dec(rat(voucherCents, 100))} € voucher and pay with a ${bill} € note. How much change do you get, in €? Careful: count the decimal places exactly!`
    ),
    ...numFields(answer, [
      { r: ratSub(rat(bill), rat(priceCents * count, 100)), tag: "generic" },              // Gutschein vergessen
      { r: total, tag: "generic" },                                                        // Preis statt Wechselgeld
      { r: ratSub(rat(bill), ratSub(rat(priceCents * count, 1000), rat(voucherCents, 100))), tag: "decimal-place-shift" }, // Komma verrutscht
      { r: ratSub(rat(bill), ratAdd(rat(priceCents * count, 100), rat(voucherCents, 100))), tag: "generic" }, // Gutschein addiert
    ], "€"),
    defaultTag: "decimal-place-shift",
    hint: t(
      "Drei Schritte: Preis mal Anzahl, Gutschein abziehen, dann Schein minus Betrag. Rechne in Cent, wenn das Komma stört.",
      "Tre passi: prezzo per quantità, togli il buono, poi banconota meno importo. Calcola in centesimi se la virgola dà fastidio.",
      "Three steps: price times count, subtract the voucher, then note minus amount. Work in cents if the comma gets in the way."
    ),
    solution: [
      t(`${count} Hefte: ${count} · ${dec(price)} € = ${dec(rat(priceCents * count, 100))} €. Minus Gutschein: ${dec(total)} €.`,
        `${count} quaderni: ${count} · ${dec(price)} € = ${dec(rat(priceCents * count, 100))} €. Meno il buono: ${dec(total)} €.`,
        `${count} notebooks: ${count} · ${dec(price)} € = ${dec(rat(priceCents * count, 100))} €. Minus voucher: ${dec(total)} €.`),
      t(`Wechselgeld: ${bill} € − ${dec(total)} € = ${dec(answer)} €.`,
        `Resto: ${bill} € − ${dec(total)} € = ${dec(answer)} €.`,
        `Change: ${bill} € − ${dec(total)} € = ${dec(answer)} €.`),
    ],
  };
}

// Sachaufgabe 6.1.2: Längen mit Dezimalbruch umrechnen und addieren
function genK6SachRibbon(level: ExerciseLevel, rng: Rng): GenExercise {
  // Band A in Metern (Dezimalbruch), Band B in cm; Gesamtlänge in cm
  const aCm = ri2(rng, 105, level === 4 ? 975 : 595);       // A als cm, gezeigt in m
  const bCm = ri2(rng, 15, level === 4 ? 240 : 140);
  const a = rat(aCm, 100);                                   // Meter
  const answer = rat(aCm + bCm);
  return {
    type: "k6SachRibbon", block: "6.1.2", level, sach: true,
    params: { aCm, bCm },
    prompt: t(
      `Ein Band ist ${dec(a)} m lang, ein zweites Band ist ${bCm} cm lang. Wie lang sind beide Bänder zusammen in cm?`,
      `Un nastro è lungo ${dec(a)} m, un secondo nastro è lungo ${bCm} cm. Quanto sono lunghi insieme i due nastri, in cm?`,
      `One ribbon is ${dec(a)} m long, a second ribbon is ${bCm} cm long. How long are both ribbons together, in cm?`
    ),
    ...numFields(answer, [
      { r: rat(Math.round(aCm / 10) + bCm), tag: "decimal-place-shift" },  // Faktor 10 statt 100
      { r: rat(aCm * 10 + bCm), tag: "decimal-place-shift" },              // Faktor 1000
      { r: rat(aCm), tag: "generic" },                                     // zweites Band vergessen
      { r: ratAdd(a, rat(bCm)), tag: "decimal-place-shift" },              // einfach addiert
    ], "cm"),
    defaultTag: "decimal-place-shift",
    hint: t(
      "Erst alles in dieselbe Einheit: 1 m = 100 cm, also Komma um zwei Stellen nach rechts. Dann addieren.",
      "Prima tutto nella stessa unità: 1 m = 100 cm, quindi virgola di due posti a destra. Poi somma.",
      "First get everything into the same unit: 1 m = 100 cm, so move the comma two places right. Then add."
    ),
    solution: [
      t(`${dec(a)} m = ${aCm} cm (Komma zwei Stellen nach rechts).`,
        `${dec(a)} m = ${aCm} cm (virgola di due posti a destra).`,
        `${dec(a)} m = ${aCm} cm (comma two places to the right).`),
      t(`Zusammen: ${aCm} cm + ${bCm} cm = ${aCm + bCm} cm.`,
        `Insieme: ${aCm} cm + ${bCm} cm = ${aCm + bCm} cm.`,
        `Together: ${aCm} cm + ${bCm} cm = ${aCm + bCm} cm.`),
    ],
  };
}

// ==================== 6.1.3 Addition / Subtraktion ====================

/** Paar für Add/Sub: L1 gleichnamig, L2 ein Nenner Vielfaches, L3 ungleichnamig. */
function addPair(level: ExerciseLevel, rng: Rng): [Rational, Rational] {
  if (level === 1) {
    const d = pick(rng, [3, 4, 5, 6, 8, 10, 12]);
    return [rat(ri2(rng, 1, d - 1), d), rat(ri2(rng, 1, d - 1), d)];
  }
  if (level === 2) {
    const d = pick(rng, [2, 3, 4, 5, 6]);
    const f = pick(rng, [2, 3]);
    return [fracWithDen(rng, [d]), fracWithDen(rng, [d * f])];
  }
  let x = fracWithDen(rng, [3, 4, 5, 6, 7, 8, 9, 11, 12]);
  let y = fracWithDen(rng, [3, 4, 5, 6, 7, 8, 9, 11, 12]);
  for (let i = 0; i < 50 && (x.d === y.d || x.d % y.d === 0 || y.d % x.d === 0); i++) {
    y = fracWithDen(rng, [3, 4, 5, 6, 7, 8, 9, 11, 12]);
  }
  if (rng() < 0.4) y = ratNeg(y); // negativer zweiter Bruch
  return [x, y];
}

const hauptnenner = (x: Rational, y: Rational) => (x.d * y.d) / gcd(x.d, y.d);

// Brüche addieren
function genK6AddFractions(level: ExerciseLevel, rng: Rng): GenExercise {
  const [x, y] = addPair(level, rng);
  const answer = ratAdd(x, y);
  const hn = hauptnenner(x, y);
  const yShown = y.n < 0 ? `(${F(y)})` : F(y);
  return {
    type: "k6AddFractions", block: "6.1.3", level,
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d },
    prompt: t(
      `Berechne ${F(x)} + ${yShown}. Gib das Ergebnis als vollständig gekürzten Bruch an.`,
      `Calcola ${F(x)} + ${yShown}. Dai il risultato come frazione completamente semplificata.`,
      `Calculate ${F(x)} + ${yShown}. Give the result as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: rat(x.n + y.n, x.d + y.d), tag: "fraction-add-denominators" },              // Nenner addiert
      { r: rat(x.n + y.n, hn), tag: "fraction-common-denominator" },                   // Zähler nicht erweitert
      { r: ratSub(x, y), tag: y.n < 0 ? "rational-sign" : "fraction-common-denominator" },
      { r: rat(x.n * (hn / x.d) + y.n, hn), tag: "fraction-common-denominator" },      // nur einer erweitert
    ]),
    defaultTag: "fraction-add-denominators",
    hint: t(
      `Erst gleichnamig machen (Hauptnenner ${hn}): Zähler und Nenner erweitern. Dann nur die Zähler addieren — der Nenner bleibt!`,
      `Prima rendile con lo stesso denominatore (denominatore comune ${hn}): espandi numeratore e denominatore. Poi somma solo i numeratori: il denominatore resta!`,
      `First make the denominators equal (common denominator ${hn}): expand numerator and denominator. Then add only the numerators — the denominator stays!`
    ),
    solution: [
      t(`Hauptnenner ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn} und ${F(y)} = ${y.n * (hn / y.d)}/${hn}.`,
        `Denominatore comune ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn} e ${F(y)} = ${y.n * (hn / y.d)}/${hn}.`,
        `Common denominator ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn} and ${F(y)} = ${y.n * (hn / y.d)}/${hn}.`),
      t(`${x.n * (hn / x.d)}/${hn} + ${y.n * (hn / y.d)}/${hn} = ${x.n * (hn / x.d) + y.n * (hn / y.d)}/${hn} = ${F(answer)}.`,
        `${x.n * (hn / x.d)}/${hn} + ${y.n * (hn / y.d)}/${hn} = ${x.n * (hn / x.d) + y.n * (hn / y.d)}/${hn} = ${F(answer)}.`,
        `${x.n * (hn / x.d)}/${hn} + ${y.n * (hn / y.d)}/${hn} = ${x.n * (hn / x.d) + y.n * (hn / y.d)}/${hn} = ${F(answer)}.`),
    ],
  };
}

// Brüche subtrahieren (L3: Ergebnis oder Subtrahend negativ)
function genK6SubtractFractions(level: ExerciseLevel, rng: Rng): GenExercise {
  let [x, y] = addPair(level, rng);
  if (level <= 2 && ratCmp(x, y) < 0) [x, y] = [y, x]; // Ergebnis nicht negativ
  if (level === 3 && rng() < 0.4) y = ratNeg(rat(Math.abs(y.n), y.d)); // minus Minus
  const answer = ratSub(x, y);
  const hn = hauptnenner(x, y);
  const yShown = y.n < 0 ? `(${F(y)})` : F(y);
  return {
    type: "k6SubtractFractions", block: "6.1.3", level,
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d },
    prompt: t(
      `Berechne ${F(x)} − ${yShown}. Gib das Ergebnis als vollständig gekürzten Bruch an.`,
      `Calcola ${F(x)} − ${yShown}. Dai il risultato come frazione completamente semplificata.`,
      `Calculate ${F(x)} − ${yShown}. Give the result as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: rat(x.n - y.n, x.d + y.d), tag: "fraction-add-denominators" },
      { r: ratSub(y, x), tag: "rational-sign" },                                       // umgekehrt
      { r: rat(x.n - y.n, hn), tag: "fraction-common-denominator" },                   // Zähler nicht erweitert
      { r: ratAdd(x, rat(Math.abs(y.n), y.d)), tag: y.n < 0 ? "rational-sign" : "fraction-common-denominator" },
    ]),
    defaultTag: "fraction-add-denominators",
    hint: t(
      `Erst gleichnamig machen (Hauptnenner ${hn}), dann Zähler subtrahieren, Nenner bleibt. Minus eine negative Zahl wird zu Plus!`,
      `Prima stesso denominatore (denominatore comune ${hn}), poi sottrai i numeratori, il denominatore resta. Meno un numero negativo diventa più!`,
      `First make denominators equal (common denominator ${hn}), then subtract numerators, denominator stays. Minus a negative number becomes plus!`
    ),
    solution: [
      t(`Hauptnenner ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn} und ${F(y)} = ${y.n * (hn / y.d)}/${hn}.`,
        `Denominatore comune ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn} e ${F(y)} = ${y.n * (hn / y.d)}/${hn}.`,
        `Common denominator ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn} and ${F(y)} = ${y.n * (hn / y.d)}/${hn}.`),
      t(`${x.n * (hn / x.d)}/${hn} − ${y.n * (hn / y.d)}/${hn} = ${x.n * (hn / x.d) - y.n * (hn / y.d)}/${hn} = ${F(answer)}.`,
        `${x.n * (hn / x.d)}/${hn} − ${y.n * (hn / y.d)}/${hn} = ${x.n * (hn / x.d) - y.n * (hn / y.d)}/${hn} = ${F(answer)}.`,
        `${x.n * (hn / x.d)}/${hn} − ${y.n * (hn / y.d)}/${hn} = ${x.n * (hn / x.d) - y.n * (hn / y.d)}/${hn} = ${F(answer)}.`),
    ],
  };
}

// Gemischte Zahlen addieren/subtrahieren (Übertrag bzw. Borgen erzwungen)
function genK6MixedAddSub(level: ExerciseLevel, rng: Rng): GenExercise {
  const sub = level >= 2 && rng() < 0.5;
  const dens = level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 9, 12];
  let p = fracWithDen(rng, dens);
  let q = fracWithDen(rng, dens);
  if (!sub) {
    // Bruchteil-Summe > 1 erzwingen (Übertrag), außer L1 manchmal
    for (let i = 0; i < 60 && level >= 2 && ratCmp(ratAdd(p, q), rat(1)) <= 0; i++) q = fracWithDen(rng, dens);
  } else {
    // p < q erzwingen (Borgen nötig)
    for (let i = 0; i < 60 && ratCmp(p, q) >= 0; i++) { p = fracWithDen(rng, dens); q = fracWithDen(rng, dens); }
  }
  const w1 = ri2(rng, sub ? 2 : 1, level === 3 ? 8 : 5);
  const w2 = ri2(rng, 1, sub ? w1 - 1 : 5);
  const x = ratAdd(rat(w1), p);
  const y = ratAdd(rat(w2), q);
  const answer = sub ? ratSub(x, y) : ratAdd(x, y);
  const hn = hauptnenner(p, q);
  // Falle ohne Übertrag/Borgen: Ganze und Brüche getrennt, Bruchteil falsch
  const noCarry = sub
    ? ratAdd(rat(w1 - w2), ratSub(q, p))                       // Bruchteil umgedreht
    : ratAdd(rat(w1 + w2), ratSub(ratAdd(p, q), rat(1)));      // Übertrag vergessen
  return {
    type: "k6MixedAddSub", block: "6.1.3", level,
    params: { sub: sub ? 1 : 0, w1, pn: p.n, pd: p.d, w2, qn: q.n, qd: q.d },
    prompt: t(
      `Berechne ${FM(x)} ${sub ? "−" : "+"} ${FM(y)}. Gib das Ergebnis als gemischte Zahl an.`,
      `Calcola ${FM(x)} ${sub ? "−" : "+"} ${FM(y)}. Dai il risultato come numero misto.`,
      `Calculate ${FM(x)} ${sub ? "−" : "+"} ${FM(y)}. Give the result as a mixed number.`
    ),
    ...ratOptFields(rng, answer, [
      { r: noCarry, tag: "fraction-common-denominator" },
      { r: ratAdd(rat(sub ? w1 - w2 : w1 + w2), rat(sub ? p.n - q.n : p.n + q.n, p.d + q.d)), tag: "fraction-add-denominators" },
      { r: sub ? ratAdd(x, y) : ratSub(x, y), tag: "fraction-common-denominator" },
      { r: ratAdd(answer, rat(1)), tag: "fraction-common-denominator" },
    ], true),
    defaultTag: "fraction-common-denominator",
    hint: t(
      sub
        ? `Der Bruchteil von ${FM(x)} ist zu klein: Bor­ge 1 Ganzes als ${p.d}/${p.d} dazu, dann Ganze und Brüche getrennt subtrahieren (Hauptnenner ${hn}).`
        : `Ganze und Brüche getrennt addieren (Hauptnenner ${hn}) — und wenn die Bruchteile über 1 kommen, den Übertrag nicht vergessen!`,
      sub
        ? `La parte frazionaria di ${FM(x)} è troppo piccola: prendi in prestito 1 intero come ${p.d}/${p.d}, poi sottrai interi e frazioni separatamente (denominatore comune ${hn}).`
        : `Somma interi e frazioni separatamente (denominatore comune ${hn}): e se le parti frazionarie superano 1, non dimenticare il riporto!`,
      sub
        ? `The fraction part of ${FM(x)} is too small: borrow 1 whole as ${p.d}/${p.d}, then subtract wholes and fractions separately (common denominator ${hn}).`
        : `Add wholes and fractions separately (common denominator ${hn}) — and if the fraction parts pass 1, don't forget the carry!`
    ),
    solution: [
      t(`Bruchteile auf Hauptnenner ${hn}: ${F(p)} = ${p.n * (hn / p.d)}/${hn}, ${F(q)} = ${q.n * (hn / q.d)}/${hn}.`,
        `Parti frazionarie con denominatore comune ${hn}: ${F(p)} = ${p.n * (hn / p.d)}/${hn}, ${F(q)} = ${q.n * (hn / q.d)}/${hn}.`,
        `Fraction parts with common denominator ${hn}: ${F(p)} = ${p.n * (hn / p.d)}/${hn}, ${F(q)} = ${q.n * (hn / q.d)}/${hn}.`),
      t(`${FM(x)} ${sub ? "−" : "+"} ${FM(y)} = ${FM(answer)}${sub ? " (1 Ganzes geborgt)" : " (Übertrag aus den Bruchteilen mitgezählt)"}.`,
        `${FM(x)} ${sub ? "−" : "+"} ${FM(y)} = ${FM(answer)}${sub ? " (1 intero preso in prestito)" : " (riporto dalle parti frazionarie incluso)"}.`,
        `${FM(x)} ${sub ? "−" : "+"} ${FM(y)} = ${FM(answer)}${sub ? " (borrowed 1 whole)" : " (carry from the fraction parts included)"}.`),
    ],
  };
}

// Fehlender Summand: a/b + x = c/d
function genK6MissingAddend(level: ExerciseLevel, rng: Rng): GenExercise {
  const [x0, answer0] = addPair(level, rng);
  const total = ratAdd(x0, answer0);
  const hn = hauptnenner(x0, total);
  return {
    type: "k6MissingAddend", block: "6.1.3", level,
    params: { an: x0.n, ad: x0.d, tn: total.n, td: total.d },
    prompt: t(
      `Welche Zahl fehlt? ${F(x0)} + □ = ${F(total)}`,
      `Quale numero manca? ${F(x0)} + □ = ${F(total)}`,
      `Which number is missing? ${F(x0)} + □ = ${F(total)}`
    ),
    ...ratOptFields(rng, answer0, [
      { r: ratAdd(total, x0), tag: "fraction-common-denominator" },        // addiert statt subtrahiert
      { r: rat(total.n - x0.n, total.d + x0.d), tag: "fraction-add-denominators" },
      { r: ratSub(x0, total), tag: "rational-sign" },                       // umgekehrt
      { r: rat(total.n - x0.n, hn), tag: "fraction-common-denominator" },
    ]),
    defaultTag: "fraction-common-denominator",
    hint: t(
      `Die fehlende Zahl ist die Differenz: □ = ${F(total)} − ${F(x0)}. Erst gleichnamig machen (Hauptnenner ${hn}).`,
      `Il numero mancante è la differenza: □ = ${F(total)} − ${F(x0)}. Prima stesso denominatore (denominatore comune ${hn}).`,
      `The missing number is the difference: □ = ${F(total)} − ${F(x0)}. Make denominators equal first (common denominator ${hn}).`
    ),
    solution: [
      t(`□ = ${F(total)} − ${F(x0)} = ${F(answer0)}. Probe: ${F(x0)} + ${F(answer0)} = ${F(total)}.`,
        `□ = ${F(total)} − ${F(x0)} = ${F(answer0)}. Verifica: ${F(x0)} + ${F(answer0)} = ${F(total)}.`,
        `□ = ${F(total)} − ${F(x0)} = ${F(answer0)}. Check: ${F(x0)} + ${F(answer0)} = ${F(total)}.`),
    ],
  };
}

// Bruch + Dezimalbruch (erst umwandeln, dann addieren)
function genK6FractionPlusDecimal(level: ExerciseLevel, rng: Rng): GenExercise {
  const x = fracWithDen(rng, level === 1 ? [2, 4, 5, 10] : [4, 5, 8, 20, 25]);
  const centsVal = ri2(rng, 5, level === 3 ? 295 : 95);
  let y = rat(centsVal, 100);
  if (level === 3 && rng() < 0.4) y = ratNeg(y);
  const sub = level >= 2 && rng() < 0.4;
  const answer = sub ? ratSub(x, y) : ratAdd(x, y);
  const yShown = y.n < 0 ? `(${dec(y)})` : dec(y);
  return {
    type: "k6FractionPlusDecimal", block: "6.1.3", level,
    params: { an: x.n, ad: x.d, cents: y.n < 0 ? -centsVal : centsVal, sub: sub ? 1 : 0 },
    prompt: t(
      `Berechne ${F(x)} ${sub ? "−" : "+"} ${yShown}. Gib das Ergebnis als Dezimalbruch an.`,
      `Calcola ${F(x)} ${sub ? "−" : "+"} ${yShown}. Dai il risultato come numero decimale.`,
      `Calculate ${F(x)} ${sub ? "−" : "+"} ${yShown}. Give the result as a decimal.`
    ),
    ...optFields(rng, dec(answer), [
      { text: dec(ratAdd(rat(x.n, 100), y)), tag: "decimal-place-shift" },     // Zähler hinter Komma
      { text: dec(sub ? ratAdd(x, y) : ratSub(x, y)), tag: "rational-sign" },
      { text: dec(ratMul(answer, rat(10))), tag: "decimal-place-shift" },
      { text: dec(ratDiv(answer, rat(10))), tag: "decimal-place-shift" },
    ]),
    defaultTag: "decimal-place-shift",
    hint: t(
      `Wandle zuerst den Bruch in einen Dezimalbruch um: ${F(x)} = ${dec(x)}. Dann stellenweise ${sub ? "subtrahieren" : "addieren"}, Komma unter Komma.`,
      `Prima trasforma la frazione in decimale: ${F(x)} = ${dec(x)}. Poi ${sub ? "sottrai" : "somma"} cifra per cifra, virgola sotto virgola.`,
      `First turn the fraction into a decimal: ${F(x)} = ${dec(x)}. Then ${sub ? "subtract" : "add"} place by place, comma under comma.`
    ),
    solution: [
      t(`${F(x)} = ${dec(x)}, also ${dec(x)} ${sub ? "−" : "+"} ${yShown} = ${dec(answer)}.`,
        `${F(x)} = ${dec(x)}, quindi ${dec(x)} ${sub ? "−" : "+"} ${yShown} = ${dec(answer)}.`,
        `${F(x)} = ${dec(x)}, so ${dec(x)} ${sub ? "−" : "+"} ${yShown} = ${dec(answer)}.`),
    ],
  };
}

// Boss 6.1.3: drei Brüche, ungleichnamig, mit Minus-Minus-Falle
function genK6BossThreeFractions(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = level <= 2 ? [3, 4, 6] : [4, 6, 8, 9, 12];
  const x = fracWithDen(rng, dens);
  const y = fracWithDen(rng, dens);
  let z = fracWithDen(rng, dens);
  if (level >= 3) z = ratNeg(z); // − (−z) in der Aufgabe
  const answer = ratSub(ratAdd(x, y), z);
  const hn = (hauptnenner(x, y) * z.d) / gcd(hauptnenner(x, y), z.d);
  const zShown = z.n < 0 ? `(${F(z)})` : F(z);
  return {
    type: "k6BossThreeFractions", block: "6.1.3", level, ...bossFlag(level),
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d, cn: z.n, cd: z.d },
    prompt: t(
      `Boss-Term: Berechne ${F(x)} + ${F(y)} − ${zShown}. Gib das Ergebnis als vollständig gekürzten Bruch an. Vorsicht mit den Vorzeichen und dem Hauptnenner!`,
      `Termine Boss: calcola ${F(x)} + ${F(y)} − ${zShown}. Dai il risultato come frazione completamente semplificata. Attenzione ai segni e al denominatore comune!`,
      `Boss term: calculate ${F(x)} + ${F(y)} − ${zShown}. Give the result as a fully reduced fraction. Mind the signs and the common denominator!`
    ),
    ...ratOptFields(rng, answer, [
      { r: rat(x.n + y.n - z.n, x.d + y.d + z.d), tag: "fraction-add-denominators" },
      { r: ratSub(ratAdd(x, y), rat(Math.abs(z.n), z.d)), tag: "rational-sign" },  // Minus-Minus ignoriert
      { r: rat(x.n + y.n - z.n, hn), tag: "fraction-common-denominator" },         // Zähler nicht erweitert
      { r: ratSub(x, ratAdd(y, z)), tag: "fraction-common-denominator" },
    ]),
    defaultTag: "fraction-common-denominator",
    hint: t(
      `Alle drei auf den Hauptnenner ${hn} erweitern, dann nur die Zähler verrechnen. Minus eine negative Zahl wird zu Plus!`,
      `Espandi tutte e tre al denominatore comune ${hn}, poi calcola solo i numeratori. Meno un numero negativo diventa più!`,
      `Expand all three to the common denominator ${hn}, then work with the numerators only. Minus a negative number becomes plus!`
    ),
    solution: [
      t(`Hauptnenner ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn}, ${F(y)} = ${y.n * (hn / y.d)}/${hn}, ${F(z)} = ${z.n * (hn / z.d)}/${hn}.`,
        `Denominatore comune ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn}, ${F(y)} = ${y.n * (hn / y.d)}/${hn}, ${F(z)} = ${z.n * (hn / z.d)}/${hn}.`,
        `Common denominator ${hn}: ${F(x)} = ${x.n * (hn / x.d)}/${hn}, ${F(y)} = ${y.n * (hn / y.d)}/${hn}, ${F(z)} = ${z.n * (hn / z.d)}/${hn}.`),
      t(`Zähler: ${x.n * (hn / x.d)} + ${y.n * (hn / y.d)} − (${z.n * (hn / z.d)}) = ${x.n * (hn / x.d) + y.n * (hn / y.d) - z.n * (hn / z.d)}. Ergebnis: ${F(answer)}.`,
        `Numeratori: ${x.n * (hn / x.d)} + ${y.n * (hn / y.d)} − (${z.n * (hn / z.d)}) = ${x.n * (hn / x.d) + y.n * (hn / y.d) - z.n * (hn / z.d)}. Risultato: ${F(answer)}.`,
        `Numerators: ${x.n * (hn / x.d)} + ${y.n * (hn / y.d)} − (${z.n * (hn / z.d)}) = ${x.n * (hn / x.d) + y.n * (hn / y.d) - z.n * (hn / z.d)}. Result: ${F(answer)}.`),
    ],
  };
}

// Sachaufgabe 6.1.3: Pizza-Anteile, Rest gesucht
function genK6SachPizza(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = level <= 2 ? [4, 6, 8] : [6, 8, 9, 12];
  let x = fracWithDen(rng, dens);
  let y = fracWithDen(rng, dens);
  for (let i = 0; i < 60 && ratCmp(ratAdd(x, y), rat(1)) >= 0; i++) {
    x = fracWithDen(rng, dens); y = fracWithDen(rng, dens);
  }
  const eaten = ratAdd(x, y);
  const answer = ratSub(rat(1), eaten);
  const hn = hauptnenner(x, y);
  return {
    type: "k6SachPizza", block: "6.1.3", level, sach: true,
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d },
    prompt: t(
      `Von einer Pizza isst Lena ${F(x)} und Leon ${F(y)}. Welcher Anteil der Pizza bleibt übrig? Gib ihn als vollständig gekürzten Bruch an.`,
      `Di una pizza Lena ne mangia ${F(x)} e Leon ${F(y)}. Quale parte della pizza resta? Indicala come frazione completamente semplificata.`,
      `Lena eats ${F(x)} of a pizza and Leon eats ${F(y)}. What fraction of the pizza is left? Give it as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: eaten, tag: "fraction-part-whole" },                                    // gegessen statt Rest
      { r: ratSub(rat(1), rat(x.n + y.n, x.d + y.d)), tag: "fraction-add-denominators" },
      { r: ratSub(rat(1), rat(x.n + y.n, hn)), tag: "fraction-common-denominator" },
      { r: ratSub(x, y), tag: "fraction-common-denominator" },
    ]),
    defaultTag: "fraction-add-denominators",
    hint: t(
      `Erst die gegessenen Anteile addieren (Hauptnenner ${hn}), dann von 1 Ganzen abziehen. Gefragt ist der Rest!`,
      `Prima somma le parti mangiate (denominatore comune ${hn}), poi togli da 1 intero. Si chiede il resto!`,
      `First add the eaten parts (common denominator ${hn}), then subtract from 1 whole. The question asks for what is left!`
    ),
    solution: [
      t(`Gegessen: ${F(x)} + ${F(y)} = ${F(eaten)}.`,
        `Mangiato: ${F(x)} + ${F(y)} = ${F(eaten)}.`,
        `Eaten: ${F(x)} + ${F(y)} = ${F(eaten)}.`),
      t(`Übrig: 1 − ${F(eaten)} = ${F(answer)} der Pizza.`,
        `Resta: 1 − ${F(eaten)} = ${F(answer)} della pizza.`,
        `Left: 1 − ${F(eaten)} = ${F(answer)} of the pizza.`),
    ],
  };
}

// ==================== 6.1.4 Multiplikation / Division ====================

// Bruch mal ganze Zahl (L3: negativer Faktor / gemischte Zahl)
function genK6MultiplyFractionInt(level: ExerciseLevel, rng: Rng): GenExercise {
  let x = fracWithDen(rng, level === 1 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 7, 8, 9, 12]);
  if (level === 3 && rng() < 0.4) x = ratAdd(rat(ri2(rng, 1, 3)), x);
  let n = ri2(rng, 2, level === 1 ? 6 : 12);
  if (level === 3 && rng() < 0.4) n = -n;
  const answer = ratMul(x, rat(n));
  const nShown = n < 0 ? `(${String(n).replace("-", "−")})` : `${n}`;
  return {
    type: "k6MultiplyFractionInt", block: "6.1.4", level,
    params: { an: x.n, ad: x.d, n },
    prompt: t(
      `Berechne ${nShown} · ${FM(x)}. Gib das Ergebnis als vollständig gekürzten Bruch an.`,
      `Calcola ${nShown} · ${FM(x)}. Dai il risultato come frazione completamente semplificata.`,
      `Calculate ${nShown} · ${FM(x)}. Give the result as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: rat(x.n, x.d * Math.abs(n)), tag: "fraction-multiply-cross" },       // Nenner malgenommen
      { r: rat(x.n + n, x.d), tag: "fraction-multiply-cross" },                  // addiert
      { r: rat(n, x.d), tag: "fraction-part-whole" },                            // Zähler vergessen
      { r: ratNeg(answer), tag: "rational-sign" },
    ]),
    defaultTag: "fraction-multiply-cross",
    hint: t(
      `Nur der Zähler wird mit ${Math.abs(n)} malgenommen, der Nenner bleibt. Danach kürzen, wenn es geht. Minus mal Plus gibt Minus!`,
      `Solo il numeratore si moltiplica per ${Math.abs(n)}, il denominatore resta. Poi semplifica se possibile. Meno per più fa meno!`,
      `Only the numerator is multiplied by ${Math.abs(n)}, the denominator stays. Then reduce if you can. Minus times plus gives minus!`
    ),
    solution: [
      t(`${nShown} · ${FM(x)} = (${n} · ${x.n})/${x.d} = ${n * x.n}/${x.d} = ${F(answer)}.`,
        `${nShown} · ${FM(x)} = (${n} · ${x.n})/${x.d} = ${n * x.n}/${x.d} = ${F(answer)}.`,
        `${nShown} · ${FM(x)} = (${n} · ${x.n})/${x.d} = ${n * x.n}/${x.d} = ${F(answer)}.`),
    ],
  };
}

// Bruch mal Bruch (L2 Kürzen über Kreuz, L3 gemischt/negativ)
function genK6MultiplyFractions(level: ExerciseLevel, rng: Rng): GenExercise {
  let x = fracWithDen(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 9, 10, 12]);
  let y = fracWithDen(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 9, 10, 12]);
  if (level === 3 && rng() < 0.5) x = ratAdd(rat(ri2(rng, 1, 3)), x);
  if (level === 3 && rng() < 0.4) y = ratNeg(y);
  const answer = ratMul(x, y);
  const yShown = y.n < 0 ? `(${F(y)})` : F(y);
  return {
    type: "k6MultiplyFractions", block: "6.1.4", level,
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d },
    prompt: t(
      `Berechne ${FM(x)} · ${yShown}. Gib das Ergebnis als vollständig gekürzten Bruch an.`,
      `Calcola ${FM(x)} · ${yShown}. Dai il risultato come frazione completamente semplificata.`,
      `Calculate ${FM(x)} · ${yShown}. Give the result as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: rat(x.n * y.d, x.d * y.n), tag: "fraction-multiply-cross" },          // über Kreuz
      { r: rat(x.n * y.n, x.d + y.d), tag: "fraction-add-denominators" },        // Nenner addiert
      { r: ratAdd(x, y), tag: "fraction-multiply-cross" },                       // addiert
      { r: ratNeg(answer), tag: "rational-sign" },
    ]),
    defaultTag: "fraction-multiply-cross",
    hint: t(
      "Zähler mal Zähler, Nenner mal Nenner — geradeaus, nicht über Kreuz! Vorher darfst du über Kreuz kürzen.",
      "Numeratore per numeratore, denominatore per denominatore: dritto, non incrociato! Prima puoi semplificare in croce.",
      "Numerator times numerator, denominator times denominator — straight across, not crosswise! You may cancel crosswise first."
    ),
    solution: [
      t(`${FM(x)} · ${yShown} = (${x.n} · ${y.n})/(${x.d} · ${y.d}) = ${x.n * y.n}/${x.d * y.d} = ${F(answer)}.`,
        `${FM(x)} · ${yShown} = (${x.n} · ${y.n})/(${x.d} · ${y.d}) = ${x.n * y.n}/${x.d * y.d} = ${F(answer)}.`,
        `${FM(x)} · ${yShown} = (${x.n} · ${y.n})/(${x.d} · ${y.d}) = ${x.n * y.n}/${x.d * y.d} = ${F(answer)}.`),
    ],
  };
}

// Bruch durch ganze Zahl / ganze Zahl durch Bruch
function genK6DivideByInt(level: ExerciseLevel, rng: Rng): GenExercise {
  const x = fracWithDen(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 7, 8, 9]);
  let n = ri2(rng, 2, level === 1 ? 6 : 12);
  if (level === 3 && rng() < 0.4) n = -n;
  const intFirst = level >= 2 && rng() < 0.5; // n : a/b statt a/b : n
  const answer = intFirst ? ratDiv(rat(n), x) : ratDiv(x, rat(n));
  const nShown = n < 0 ? `(${String(n).replace("-", "−")})` : `${n}`;
  const expr = intFirst ? `${nShown} : ${F(x)}` : `${F(x)} : ${nShown}`;
  return {
    type: "k6DivideByInt", block: "6.1.4", level,
    params: { an: x.n, ad: x.d, n, intFirst: intFirst ? 1 : 0 },
    prompt: t(
      `Berechne ${expr}. Gib das Ergebnis als vollständig gekürzten Bruch an.`,
      `Calcola ${expr}. Dai il risultato come frazione completamente semplificata.`,
      `Calculate ${expr}. Give the result as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: intFirst ? ratMul(rat(n), x) : ratMul(x, rat(n)), tag: "fraction-divide-no-reciprocal" }, // mal statt durch
      { r: intFirst ? ratDiv(x, rat(n)) : ratDiv(rat(n), x), tag: "fraction-divide-no-reciprocal" }, // vertauscht
      { r: rat(x.n, x.d), tag: "fraction-divide-no-reciprocal" },                                    // Division vergessen
      { r: ratNeg(answer), tag: "rational-sign" },
    ]),
    defaultTag: "fraction-divide-no-reciprocal",
    hint: t(
      intFirst
        ? `Durch einen Bruch teilen heißt: mit seinem Kehrwert malnehmen. ${n} : ${F(x)} = ${n} · ${F(ratReciprocal(x))}.`
        : `Durch ${Math.abs(n)} teilen heißt: mit 1/${Math.abs(n)} malnehmen, also Nenner mal ${Math.abs(n)} (oder Zähler durch ${Math.abs(n)}, wenn es aufgeht).`,
      intFirst
        ? `Dividere per una frazione significa moltiplicare per il suo reciproco (Kehrwert). ${n} : ${F(x)} = ${n} · ${F(ratReciprocal(x))}.`
        : `Dividere per ${Math.abs(n)} significa moltiplicare per 1/${Math.abs(n)}: denominatore per ${Math.abs(n)} (o numeratore diviso ${Math.abs(n)}, se torna).`,
      intFirst
        ? `Dividing by a fraction means multiplying by its reciprocal (Kehrwert). ${n} : ${F(x)} = ${n} · ${F(ratReciprocal(x))}.`
        : `Dividing by ${Math.abs(n)} means multiplying by 1/${Math.abs(n)}: denominator times ${Math.abs(n)} (or numerator divided by ${Math.abs(n)} if it works out).`
    ),
    solution: [
      t(intFirst
          ? `${expr} = ${n} · ${F(ratReciprocal(x))} = ${F(answer)}.`
          : `${expr} = ${F(x)} · 1/${Math.abs(n)}${n < 0 ? " mit Minus" : ""} = ${F(answer)}.`,
        intFirst
          ? `${expr} = ${n} · ${F(ratReciprocal(x))} = ${F(answer)}.`
          : `${expr} = ${F(x)} · 1/${Math.abs(n)}${n < 0 ? " con il meno" : ""} = ${F(answer)}.`,
        intFirst
          ? `${expr} = ${n} · ${F(ratReciprocal(x))} = ${F(answer)}.`
          : `${expr} = ${F(x)} · 1/${Math.abs(n)}${n < 0 ? " with a minus" : ""} = ${F(answer)}.`),
    ],
  };
}

// Bruch durch Bruch (Kehrwert des zweiten Bruchs)
function genK6DivideFractions(level: ExerciseLevel, rng: Rng): GenExercise {
  let x = fracWithDen(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 9, 10, 12]);
  let y = fracWithDen(rng, level === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 8, 9, 10, 12]);
  if (level === 3 && rng() < 0.5) x = ratAdd(rat(ri2(rng, 1, 3)), x);
  if (level === 3 && rng() < 0.4) y = ratNeg(y);
  const answer = ratDiv(x, y);
  const yShown = y.n < 0 ? `(${F(y)})` : F(y);
  return {
    type: "k6DivideFractions", block: "6.1.4", level,
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d },
    prompt: t(
      `Berechne ${FM(x)} : ${yShown}. Gib das Ergebnis als vollständig gekürzten Bruch an.`,
      `Calcola ${FM(x)} : ${yShown}. Dai il risultato come frazione completamente semplificata.`,
      `Calculate ${FM(x)} : ${yShown}. Give the result as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: ratMul(x, y), tag: "fraction-divide-no-reciprocal" },                 // kein Kehrwert
      { r: ratDiv(y, x), tag: "fraction-divide-no-reciprocal" },                 // falscher Bruch umgedreht
      { r: rat(x.n * y.d, x.d + Math.abs(y.n)), tag: "fraction-multiply-cross" },
      { r: ratNeg(answer), tag: "rational-sign" },
    ]),
    defaultTag: "fraction-divide-no-reciprocal",
    hint: t(
      `Durch einen Bruch teilen = mit dem Kehrwert des zweiten Bruchs malnehmen: ${FM(x)} · ${F(ratReciprocal(y))}. Nur der zweite Bruch wird umgedreht!`,
      `Dividere per una frazione = moltiplicare per il reciproco (Kehrwert) della seconda frazione: ${FM(x)} · ${F(ratReciprocal(y))}. Si gira solo la seconda!`,
      `Dividing by a fraction = multiplying by the reciprocal (Kehrwert) of the second fraction: ${FM(x)} · ${F(ratReciprocal(y))}. Only the second fraction flips!`
    ),
    solution: [
      t(`${FM(x)} : ${yShown} = ${FM(x)} · ${F(ratReciprocal(y))} = (${x.n} · ${y.d})/(${x.d} · ${y.n}) = ${F(answer)}.`,
        `${FM(x)} : ${yShown} = ${FM(x)} · ${F(ratReciprocal(y))} = (${x.n} · ${y.d})/(${x.d} · ${y.n}) = ${F(answer)}.`,
        `${FM(x)} : ${yShown} = ${FM(x)} · ${F(ratReciprocal(y))} = (${x.n} · ${y.d})/(${x.d} · ${y.n}) = ${F(answer)}.`),
    ],
  };
}

// Kehrwert bilden (L2 gemischt, L3 negativ / Dezimalbruch)
function genK6Reciprocal(level: ExerciseLevel, rng: Rng): GenExercise {
  let x = fracWithDen(rng, level === 1 ? [2, 3, 4, 5, 6] : [3, 4, 5, 6, 8, 9]);
  let shown = F(x);
  if (level === 2 && rng() < 0.6) {
    x = ratAdd(rat(ri2(rng, 1, 4)), x);
    shown = FM(x);
  } else if (level === 3 && rng() < 0.5) {
    x = decimalToRat(pick(rng, ["0,25", "0,2", "0,5", "0,125", "0,4", "0,75", "1,25", "2,5"]));
    shown = dec(x);
  } else if (level === 3 && rng() < 0.5) {
    x = ratNeg(ratAdd(rat(ri2(rng, 0, 2)), x));
    shown = FM(x);
  }
  const answer = ratReciprocal(x);
  return {
    type: "k6Reciprocal", block: "6.1.4", level,
    params: { an: x.n, ad: x.d },
    prompt: t(
      `Wie lautet der Kehrwert von ${shown}? Gib ihn als vollständig gekürzten Bruch an.`,
      `Qual è il reciproco (Kehrwert) di ${shown}? Indicalo come frazione completamente semplificata.`,
      `What is the reciprocal (Kehrwert) of ${shown}? Give it as a fully reduced fraction.`
    ),
    ...ratOptFields(rng, answer, [
      { r: x, tag: "fraction-divide-no-reciprocal" },                           // nicht umgedreht
      { r: ratNeg(answer), tag: "rational-sign" },                               // Vorzeichen gedreht
      { r: rat(1, Math.abs(x.n)), tag: "fraction-part-whole" },
      { r: rat(x.d + 1, x.n), tag: "fraction-part-whole" },
    ]),
    defaultTag: "fraction-divide-no-reciprocal",
    hint: t(
      "Kehrwert: Zähler und Nenner tauschen. Gemischte Zahlen und Dezimalbrüche erst als Bruch schreiben. Das Vorzeichen bleibt!",
      "Reciproco: scambia numeratore e denominatore. Numeri misti e decimali prima come frazione. Il segno resta!",
      "Reciprocal: swap numerator and denominator. Write mixed numbers and decimals as a fraction first. The sign stays!"
    ),
    solution: [
      t(`${shown} = ${F(x)}, Kehrwert: Zähler und Nenner tauschen -> ${F(answer)}. Probe: ${F(x)} · ${F(answer)} = 1.`,
        `${shown} = ${F(x)}, reciproco: scambia numeratore e denominatore -> ${F(answer)}. Verifica: ${F(x)} · ${F(answer)} = 1.`,
        `${shown} = ${F(x)}, reciprocal: swap numerator and denominator -> ${F(answer)}. Check: ${F(x)} · ${F(answer)} = 1.`),
    ],
  };
}

// Boss 6.1.4: Produkt durch Bruch, mit Vorzeichen- und Kehrwert-Falle
function genK6BossMulDiv(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = level <= 2 ? [3, 4, 5, 6] : [4, 6, 8, 9, 12];
  let x = fracWithDen(rng, dens);
  const y = fracWithDen(rng, dens);
  let z = fracWithDen(rng, dens);
  if (level >= 3 && rng() < 0.6) x = ratAdd(rat(ri2(rng, 1, 2)), x);
  if (level === 4) z = ratNeg(z);
  const answer = ratDiv(ratMul(x, y), z);
  const zShown = z.n < 0 ? `(${F(z)})` : F(z);
  return {
    type: "k6BossMulDiv", block: "6.1.4", level, ...bossFlag(level),
    params: { an: x.n, ad: x.d, bn: y.n, bd: y.d, cn: z.n, cd: z.d },
    prompt: t(
      `Boss-Term: Berechne (${FM(x)} · ${F(y)}) : ${zShown}. Gib das Ergebnis als vollständig gekürzten Bruch an. Achtung: Kehrwert nur beim Teilen, Vorzeichen nicht verlieren!`,
      `Termine Boss: calcola (${FM(x)} · ${F(y)}) : ${zShown}. Dai il risultato come frazione completamente semplificata. Attenzione: reciproco solo nella divisione, non perdere il segno!`,
      `Boss term: calculate (${FM(x)} · ${F(y)}) : ${zShown}. Give the result as a fully reduced fraction. Careful: reciprocal only for the division, don't lose the sign!`
    ),
    ...ratOptFields(rng, answer, [
      { r: ratMul(ratMul(x, y), z), tag: "fraction-divide-no-reciprocal" },      // kein Kehrwert
      { r: ratDiv(rat(x.n * y.d, x.d * y.n), z), tag: "fraction-multiply-cross" }, // Produkt über Kreuz
      { r: ratNeg(answer), tag: "rational-sign" },
      { r: ratDiv(ratMul(x, y), ratReciprocal(z)), tag: "fraction-divide-no-reciprocal" },
    ]),
    defaultTag: "fraction-divide-no-reciprocal",
    hint: t(
      `Schritt für Schritt: erst das Produkt ${FM(x)} · ${F(y)} (geradeaus), dann durch ${zShown} teilen heißt mit ${F(ratReciprocal(z))} malnehmen.`,
      `Passo per passo: prima il prodotto ${FM(x)} · ${F(y)} (dritto), poi dividere per ${zShown} significa moltiplicare per ${F(ratReciprocal(z))}.`,
      `Step by step: first the product ${FM(x)} · ${F(y)} (straight across), then dividing by ${zShown} means multiplying by ${F(ratReciprocal(z))}.`
    ),
    solution: [
      t(`Produkt: ${FM(x)} · ${F(y)} = ${F(ratMul(x, y))}.`,
        `Prodotto: ${FM(x)} · ${F(y)} = ${F(ratMul(x, y))}.`,
        `Product: ${FM(x)} · ${F(y)} = ${F(ratMul(x, y))}.`),
      t(`Teilen: ${F(ratMul(x, y))} : ${zShown} = ${F(ratMul(x, y))} · ${F(ratReciprocal(z))} = ${F(answer)}.`,
        `Divisione: ${F(ratMul(x, y))} : ${zShown} = ${F(ratMul(x, y))} · ${F(ratReciprocal(z))} = ${F(answer)}.`,
        `Division: ${F(ratMul(x, y))} : ${zShown} = ${F(ratMul(x, y))} · ${F(ratReciprocal(z))} = ${F(answer)}.`),
    ],
  };
}

// Sachaufgabe 6.1.4: Saft in Flaschen abfüllen (Division), L4 mit Kosten
function genK6SachBottles(level: ExerciseLevel, rng: Rng): GenExercise {
  const bottle = fracWithDen(rng, level <= 2 ? [2, 4, 5] : [3, 4, 5, 6, 8]); // Liter pro Flasche
  const bottles = ri2(rng, 4, level === 4 ? 24 : 16);
  const total = ratMul(bottle, rat(bottles));                                 // Liter gesamt
  const priceCents = level === 4 ? pick(rng, [50, 80, 100, 120, 150]) : 0;
  const askPrice = priceCents > 0;
  const answer = askPrice ? rat(bottles * priceCents, 100) : rat(bottles);
  return {
    type: "k6SachBottles", block: "6.1.4", level, sach: true,
    params: { totalN: total.n, totalD: total.d, bn: bottle.n, bd: bottle.d, priceCents },
    prompt: t(
      askPrice
        ? `${FM(total)} l Saft werden in Flaschen zu je ${F(bottle)} l abgefüllt. Jede Flasche wird für ${dec(rat(priceCents, 100))} € verkauft. Wie viel Geld kommt zusammen in €?`
        : `${FM(total)} l Saft werden in Flaschen zu je ${F(bottle)} l abgefüllt. Wie viele Flaschen werden gefüllt?`,
      askPrice
        ? `${FM(total)} l di succo vengono versati in bottiglie da ${F(bottle)} l ciascuna. Ogni bottiglia viene venduta a ${dec(rat(priceCents, 100))} €. Quanto denaro si raccoglie in €?`
        : `${FM(total)} l di succo vengono versati in bottiglie da ${F(bottle)} l ciascuna. Quante bottiglie vengono riempite?`,
      askPrice
        ? `${FM(total)} l of juice are poured into bottles of ${F(bottle)} l each. Each bottle is sold for ${dec(rat(priceCents, 100))} €. How much money is collected, in €?`
        : `${FM(total)} l of juice are poured into bottles of ${F(bottle)} l each. How many bottles are filled?`
    ),
    ...numFields(answer, [
      { r: askPrice ? ratMul(ratMul(total, bottle), rat(priceCents, 100)) : ratMul(total, bottle), tag: "fraction-divide-no-reciprocal" }, // mal statt durch
      { r: askPrice ? rat(bottles) : ratDiv(bottle, total), tag: "fraction-divide-no-reciprocal" },
      { r: askPrice ? ratAdd(rat(bottles), rat(priceCents, 100)) : ratAdd(total, bottle), tag: "generic" },
    ], askPrice ? "€" : undefined),
    defaultTag: "fraction-divide-no-reciprocal",
    hint: t(
      `Anzahl der Flaschen = Gesamtmenge durch Flaschengröße: ${FM(total)} : ${F(bottle)}, also mit dem Kehrwert ${F(ratReciprocal(bottle))} malnehmen.${askPrice ? " Danach mal Preis pro Flasche." : ""}`,
      `Numero di bottiglie = quantità totale diviso grandezza bottiglia: ${FM(total)} : ${F(bottle)}, cioè moltiplica per il reciproco ${F(ratReciprocal(bottle))}.${askPrice ? " Poi per il prezzo a bottiglia." : ""}`,
      `Number of bottles = total amount divided by bottle size: ${FM(total)} : ${F(bottle)}, i.e. multiply by the reciprocal ${F(ratReciprocal(bottle))}.${askPrice ? " Then times the price per bottle." : ""}`
    ),
    solution: [
      t(`Flaschen: ${FM(total)} l : ${F(bottle)} l = ${FM(total)} · ${F(ratReciprocal(bottle))} = ${bottles}.`,
        `Bottiglie: ${FM(total)} l : ${F(bottle)} l = ${FM(total)} · ${F(ratReciprocal(bottle))} = ${bottles}.`,
        `Bottles: ${FM(total)} l : ${F(bottle)} l = ${FM(total)} · ${F(ratReciprocal(bottle))} = ${bottles}.`),
      ...(askPrice
        ? [t(`Geld: ${bottles} · ${dec(rat(priceCents, 100))} € = ${dec(answer)} €.`,
             `Denaro: ${bottles} · ${dec(rat(priceCents, 100))} € = ${dec(answer)} €.`,
             `Money: ${bottles} · ${dec(rat(priceCents, 100))} € = ${dec(answer)} €.`)]
        : []),
    ],
  };
}

// ================================ Export ================================

export const defsK6A: ExerciseDef<ExerciseLevel>[] = [
  // 6.1.1
  { type: "k6FractionOfWhole", block: "6.1.1", name: t("Anteil von einem Ganzen", "Parte di un intero", "Fraction of a whole"), generate: genK6FractionOfWhole },
  { type: "k6ExpandReduce", block: "6.1.1", name: t("Erweitern & Kürzen", "Espandere e semplificare", "Expand & reduce"), generate: genK6ExpandReduce },
  { type: "k6FractionCompare", block: "6.1.1", name: t("Brüche vergleichen", "Confrontare frazioni", "Compare fractions"), generate: genK6FractionCompare },
  { type: "k6MixedNumber", block: "6.1.1", name: t("Gemischte Zahlen", "Numeri misti", "Mixed numbers"), generate: genK6MixedNumber },
  { type: "k6FractionOrder", block: "6.1.1", name: t("Brüche ordnen", "Ordinare frazioni", "Order fractions"), generate: genK6FractionOrder },
  { type: "k6BossFractionRest", block: "6.1.1", boss: true, maxLevel: 4, name: t("Boss: Anteil vom Rest", "Boss: parte del resto", "Boss: fraction of the rest"), generate: genK6BossFractionRest },
  { type: "k6SachRecipe", block: "6.1.1", sach: true, maxLevel: 4, name: t("Sachaufgabe: Mehlpackung", "Problema: confezione di farina", "Word problem: flour packet"), generate: genK6SachRecipe },
  // 6.1.2
  { type: "k6DecimalFromFraction", block: "6.1.2", name: t("Bruch als Dezimalbruch", "Frazione come decimale", "Fraction as decimal"), generate: genK6DecimalFromFraction },
  { type: "k6FractionFromDecimal", block: "6.1.2", name: t("Dezimalbruch als Bruch", "Decimale come frazione", "Decimal as fraction"), generate: genK6FractionFromDecimal },
  { type: "k6DecimalPlaceValue", block: "6.1.2", name: t("Stellenwert im Dezimalbruch", "Valore posizionale decimale", "Decimal place value"), generate: genK6DecimalPlaceValue },
  { type: "k6DecimalCompare", block: "6.1.2", name: t("Dezimalbrüche vergleichen", "Confrontare decimali", "Compare decimals"), generate: genK6DecimalCompare },
  { type: "k6DecimalMatch", block: "6.1.2", name: t("Bruch ↔ Dezimalbruch", "Frazione ↔ decimale", "Fraction ↔ decimal"), generate: genK6DecimalMatch },
  { type: "k6BossDecimalShopping", block: "6.1.2", boss: true, sach: true, maxLevel: 4, name: t("Boss: Einkauf & Wechselgeld", "Boss: spesa e resto", "Boss: shopping & change"), generate: genK6BossDecimalShopping },
  { type: "k6SachRibbon", block: "6.1.2", sach: true, maxLevel: 4, name: t("Sachaufgabe: Bänder", "Problema: nastri", "Word problem: ribbons"), generate: genK6SachRibbon },
  // 6.1.3
  { type: "k6AddFractions", block: "6.1.3", name: t("Brüche addieren", "Somma di frazioni", "Add fractions"), generate: genK6AddFractions },
  { type: "k6SubtractFractions", block: "6.1.3", name: t("Brüche subtrahieren", "Sottrazione di frazioni", "Subtract fractions"), generate: genK6SubtractFractions },
  { type: "k6MixedAddSub", block: "6.1.3", name: t("Gemischte Zahlen +/−", "Numeri misti +/−", "Mixed numbers +/−"), generate: genK6MixedAddSub },
  { type: "k6MissingAddend", block: "6.1.3", name: t("Fehlender Summand", "Addendo mancante", "Missing addend"), generate: genK6MissingAddend },
  { type: "k6FractionPlusDecimal", block: "6.1.3", name: t("Bruch + Dezimalbruch", "Frazione + decimale", "Fraction + decimal"), generate: genK6FractionPlusDecimal },
  { type: "k6BossThreeFractions", block: "6.1.3", boss: true, maxLevel: 4, name: t("Boss: Drei Brüche", "Boss: tre frazioni", "Boss: three fractions"), generate: genK6BossThreeFractions },
  { type: "k6SachPizza", block: "6.1.3", sach: true, maxLevel: 4, name: t("Sachaufgabe: Pizza-Rest", "Problema: resto della pizza", "Word problem: pizza left"), generate: genK6SachPizza },
  // 6.1.4
  { type: "k6MultiplyFractionInt", block: "6.1.4", name: t("Bruch mal ganze Zahl", "Frazione per intero", "Fraction times whole number"), generate: genK6MultiplyFractionInt },
  { type: "k6MultiplyFractions", block: "6.1.4", name: t("Bruch mal Bruch", "Frazione per frazione", "Fraction times fraction"), generate: genK6MultiplyFractions },
  { type: "k6DivideByInt", block: "6.1.4", name: t("Durch ganze Zahl teilen", "Dividere per un intero", "Divide by a whole number"), generate: genK6DivideByInt },
  { type: "k6DivideFractions", block: "6.1.4", name: t("Bruch durch Bruch", "Frazione diviso frazione", "Fraction divided by fraction"), generate: genK6DivideFractions },
  { type: "k6Reciprocal", block: "6.1.4", name: t("Kehrwert", "Reciproco (Kehrwert)", "Reciprocal (Kehrwert)"), generate: genK6Reciprocal },
  { type: "k6BossMulDiv", block: "6.1.4", boss: true, maxLevel: 4, name: t("Boss: Mal & durch", "Boss: per e diviso", "Boss: times & divide"), generate: genK6BossMulDiv },
  { type: "k6SachBottles", block: "6.1.4", sach: true, maxLevel: 4, name: t("Sachaufgabe: Flaschen abfüllen", "Problema: riempire bottiglie", "Word problem: filling bottles"), generate: genK6SachBottles },
];
