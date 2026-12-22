// Klasse 6, filone B (fase 5): blocchi 6.1.5 (Terme mit rationalen Zahlen),
// 6.2.1 (Flächeninhalte), 6.2.2 (Volumen), 6.3 (Prozentrechnung).
// Per blocco: >=5 tipi base (livelli 1-3) + 1 Boss (livello 4 vero,
// livelli 1-3 = versione ridotta) + 1 Sachaufgabe (sach:true, maxLevel 4).
// Soluzioni esatte via lib/rational.ts; frazioni come opzioni testuali,
// valori decimali come input numerico con tolerance. params = tutto ciò
// che serve per il ricalcolo indipendente nei test.
import {
  formatDecimalDE, ri2, shuffleArr, type ErrorTag, type Rng,
} from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../exercise-types.ts";
import {
  convertVolume, formatRat, percentOf, percentRate, rat, ratAdd, ratDiv,
  ratMul, ratNeg, ratSub, ratToNumber, type Rational,
} from "../rational.ts";
import { cents, cleanTraps } from "./phase4-shared.ts";

const bossFlag = (level: ExerciseLevel) => (level === 4 ? { boss: true as const } : {});
const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[ri2(rng, 0, arr.length - 1)];
const fr = formatRat;
const dec = ratToNumber;
const fmtD = (n: number): string => formatDecimalDE(Math.round(n * 1000) / 1000);
const par = (r: Rational): string => (r.n < 0 ? `(${fr(r)})` : fr(r));
const sign = (s: number): string => (s < 0 ? "−" : "+");

/** Frazione positiva "scolastica" con denominatore piccolo. */
function frac(rng: Rng, maxN: number, dens: readonly number[]): Rational {
  return rat(ri2(rng, 1, maxN), pick(rng, dens));
}

interface OptResult {
  options: string[];
  answer: number;
  traps: { value: number; tag: ErrorTag }[];
}

/**
 * Opzioni testuali da razionali: corretta + trappole diagnostiche
 * (deduplicate per valore esatto, riempite fino a 4 opzioni).
 * traps.value = indice dell'opzione sbagliata (diagnosi in game.ts).
 */
function optRat(
  rng: Rng, correct: Rational,
  trapList: { value: Rational; tag: ErrorTag }[],
): OptResult {
  const seen = new Set<string>([fr(correct)]);
  const entries: { text: string; tag: ErrorTag | null }[] = [{ text: fr(correct), tag: null }];
  for (const tr of trapList) {
    const text = fr(tr.value);
    if (seen.has(text)) continue;
    seen.add(text);
    entries.push({ text, tag: tr.tag });
  }
  const fillers = [ratAdd(correct, rat(1)), ratSub(correct, rat(1)), ratNeg(correct),
    ratAdd(correct, rat(1, 2)), ratSub(correct, rat(1, 2))];
  for (const f of fillers) {
    if (entries.length >= 4) break;
    const text = fr(f);
    if (seen.has(text)) continue;
    seen.add(text);
    entries.push({ text, tag: "generic" });
  }
  const shuffled = shuffleArr(entries, rng);
  return {
    options: shuffled.map((e) => e.text),
    answer: shuffled.findIndex((e) => e.tag === null),
    traps: shuffled.flatMap((e, i) => (e.tag ? [{ value: i, tag: e.tag }] : [])),
  };
}

const numTraps = (
  answer: number, list: { value: number; tag: ErrorTag }[], tolerance = 0,
) => cleanTraps(answer, list, tolerance);

// ============================ 6.1.5 Terme ============================

// Punkt vor Strich: A ± B·C (livello 3: A negativo)
function genTermPrecedence(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = level === 1 ? [2, 3, 4] : [2, 3, 4, 5, 6];
  const a0 = frac(rng, level === 1 ? 5 : 9, dens);
  const a = level === 3 ? ratNeg(a0) : a0;
  const b = frac(rng, level === 1 ? 4 : 7, dens);
  const c = frac(rng, level === 1 ? 4 : 7, dens);
  const s = level === 1 ? 1 : pick(rng, [1, -1]);
  const prod = ratMul(b, c);
  const correct = s > 0 ? ratAdd(a, prod) : ratSub(a, prod);
  const o = optRat(rng, correct, [
    { value: ratMul(s > 0 ? ratAdd(a, b) : ratSub(a, b), c), tag: "term-precedence-rational" },
    { value: s > 0 ? ratSub(a, prod) : ratAdd(a, prod), tag: "rational-sign" },
    { value: ratAdd(ratAdd(a, b), c), tag: "term-precedence-rational" },
  ]);
  const expr = `${par(a)} ${sign(s)} ${fr(b)} · ${fr(c)}`;
  return {
    type: "k6TermPrecedence", block: "6.1.5", level,
    params: { an: a.n, ad: a.d, bn: b.n, bd: b.d, cn: c.n, cd: c.d, s },
    prompt: t(
      `Berechne den Term ${expr}. Achtung: Punktrechnung vor Strichrechnung!`,
      `Calcola il termine ${expr}. Attenzione: moltiplicazioni prima di addizioni e sottrazioni!`,
      `Calculate the term ${expr}. Careful: multiplication before addition and subtraction!`,
    ),
    ...o,
    defaultTag: "term-precedence-rational",
    hint: t(
      "Zuerst das Produkt B · C ausrechnen, erst dann addieren oder subtrahieren.",
      "Prima calcola il prodotto B · C, solo dopo somma o sottrai.",
      "Work out the product B · C first, only then add or subtract.",
    ),
    solution: [
      t(`Punktrechnung zuerst: ${fr(b)} · ${fr(c)} = ${fr(prod)}.`,
        `Prima la moltiplicazione: ${fr(b)} · ${fr(c)} = ${fr(prod)}.`,
        `Multiplication first: ${fr(b)} · ${fr(c)} = ${fr(prod)}.`),
      t(`Dann: ${par(a)} ${sign(s)} ${fr(prod)} = ${fr(correct)}.`,
        `Poi: ${par(a)} ${sign(s)} ${fr(prod)} = ${fr(correct)}.`,
        `Then: ${par(a)} ${sign(s)} ${fr(prod)} = ${fr(correct)}.`),
    ],
  };
}

// Klammern: (A ± B) · C bzw. (A ± B) : C (livello 3: Klammer negativ)
function genTermBrackets(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = [2, 3, 4, 5, 6];
  let a = frac(rng, 7, dens);
  let b = frac(rng, 7, dens);
  const c = frac(rng, 5, dens);
  const s = level === 1 ? 1 : -1;
  if (level === 3 && dec(a) > dec(b)) [a, b] = [b, a]; // A − B negativ
  if (level === 2 && dec(a) < dec(b)) [a, b] = [b, a];
  const inner = s > 0 ? ratAdd(a, b) : ratSub(a, b);
  const div = level >= 2;
  const apply = (x: Rational): Rational => (div ? ratDiv(x, c) : ratMul(x, c));
  const correct = apply(inner);
  const o = optRat(rng, correct, [
    { value: s > 0 ? ratAdd(a, apply(b)) : ratSub(a, apply(b)), tag: "term-precedence-rational" },
    { value: apply(s > 0 ? ratSub(a, b) : ratAdd(a, b)), tag: "rational-sign" },
    { value: s > 0 ? ratAdd(apply(a), b) : ratSub(apply(a), b), tag: "term-precedence-rational" },
  ]);
  const expr = `(${fr(a)} ${sign(s)} ${fr(b)}) ${div ? ":" : "·"} ${fr(c)}`;
  return {
    type: "k6TermBrackets", block: "6.1.5", level,
    params: { an: a.n, ad: a.d, bn: b.n, bd: b.d, cn: c.n, cd: c.d, s, div: div ? 1 : 0 },
    prompt: t(
      `Berechne den Term ${expr}. Die Klammer kommt zuerst!`,
      `Calcola il termine ${expr}. La parentesi viene prima!`,
      `Calculate the term ${expr}. The bracket comes first!`,
    ),
    ...o,
    defaultTag: "term-precedence-rational",
    hint: t(
      div ? "Erst die Klammer ausrechnen, dann durch den Bruch teilen (mit dem Kehrwert malnehmen)."
        : "Erst die Klammer ausrechnen, dann mit dem Bruch malnehmen.",
      div ? "Prima la parentesi, poi dividi per la frazione (moltiplica per il reciproco)."
        : "Prima la parentesi, poi moltiplica per la frazione.",
      div ? "Bracket first, then divide by the fraction (multiply by its reciprocal)."
        : "Bracket first, then multiply by the fraction.",
    ),
    solution: [
      t(`Klammer: ${fr(a)} ${sign(s)} ${fr(b)} = ${fr(inner)}.`,
        `Parentesi: ${fr(a)} ${sign(s)} ${fr(b)} = ${fr(inner)}.`,
        `Bracket: ${fr(a)} ${sign(s)} ${fr(b)} = ${fr(inner)}.`),
      t(`${par(inner)} ${div ? ":" : "·"} ${fr(c)} = ${fr(correct)}.`,
        `${par(inner)} ${div ? ":" : "·"} ${fr(c)} = ${fr(correct)}.`,
        `${par(inner)} ${div ? ":" : "·"} ${fr(c)} = ${fr(correct)}.`),
    ],
  };
}

// Distributivgesetz: k · (A ± B), livello 3 mit negativem Faktor
function genDistributive(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = [2, 3, 4, 5, 6, 8];
  const a = frac(rng, 7, dens);
  const b = frac(rng, 7, dens);
  const s = level === 1 ? 1 : pick(rng, [1, -1]);
  const k = level === 1 ? rat(ri2(rng, 2, 9))
    : level === 2 ? frac(rng, 5, [2, 3, 4])
    : ratNeg(pick(rng, [rat(ri2(rng, 2, 6)), frac(rng, 5, [2, 3])]));
  const ka = ratMul(k, a);
  const kb = ratMul(k, b);
  const correct = s > 0 ? ratAdd(ka, kb) : ratSub(ka, kb);
  const o = optRat(rng, correct, [
    { value: s > 0 ? ratAdd(ka, b) : ratSub(ka, b), tag: "term-precedence-rational" },
    { value: s > 0 ? ratSub(ka, kb) : ratAdd(ka, kb), tag: "rational-sign" },
    { value: ratMul(k, ratAdd(a, b)), tag: "rational-sign" },
  ]);
  const expr = `${par(k)} · (${fr(a)} ${sign(s)} ${fr(b)})`;
  return {
    type: "k6Distributive", block: "6.1.5", level,
    params: { kn: k.n, kd: k.d, an: a.n, ad: a.d, bn: b.n, bd: b.d, s },
    prompt: t(
      `Berechne geschickt mit dem Distributivgesetz: ${expr}. Verteile den Faktor auf beide Summanden!`,
      `Calcola in modo furbo con la proprietà distributiva: ${expr}. Distribuisci il fattore su entrambi i termini!`,
      `Calculate cleverly with the distributive law: ${expr}. Distribute the factor over both terms!`,
    ),
    ...o,
    defaultTag: "term-precedence-rational",
    hint: t(
      "Der Faktor vor der Klammer wird mit jedem Teil in der Klammer multipliziert — auch mit dem zweiten, samt Vorzeichen.",
      "Il fattore davanti alla parentesi si moltiplica con ogni parte dentro la parentesi, anche la seconda, segno compreso.",
      "The factor in front of the bracket multiplies every part inside — including the second one, sign and all.",
    ),
    solution: [
      t(`Ausmultiplizieren: ${par(k)} · ${fr(a)} ${sign(s)} ${par(k)} · ${fr(b)} = ${fr(ka)} ${sign(s)} ${par(kb)}.`,
        `Distribuisci: ${par(k)} · ${fr(a)} ${sign(s)} ${par(k)} · ${fr(b)} = ${fr(ka)} ${sign(s)} ${par(kb)}.`,
        `Expand: ${par(k)} · ${fr(a)} ${sign(s)} ${par(k)} · ${fr(b)} = ${fr(ka)} ${sign(s)} ${par(kb)}.`),
      t(`Ergebnis: ${fr(correct)}.`, `Risultato: ${fr(correct)}.`, `Result: ${fr(correct)}.`),
    ],
  };
}

// Überschlag: Faktoren nahe an ganzen Zahlen schätzen
function genTermEstimate(level: ExerciseLevel, rng: Rng): GenExercise {
  const m = ri2(rng, 3, 9);
  const n = ri2(rng, 3, 12);
  const q = level === 3 ? ri2(rng, 2, 9) : 0;
  const near = (base: number): Rational =>
    rat(base * 10 + pick(rng, [-1, 1]), 10);
  const x = near(m);
  const y = level === 1 ? rat(n) : near(n);
  const z = level === 3 ? near(q) : rat(0);
  const estimate = m * n + q;
  const expr = level === 3
    ? `${fr(x)} · ${fr(y)} + ${fr(z)}`
    : `${fr(x)} · ${fr(y)}`;
  const o = optRat(rng, rat(estimate), [
    { value: rat((m - 1) * n + q), tag: "generic" },
    { value: rat((m + 1) * n + q), tag: "generic" },
    { value: rat(estimate * 10), tag: "decimal-place-shift" },
  ]);
  return {
    type: "k6TermEstimate", block: "6.1.5", level,
    params: {
      m, n, q, xn: x.n, xd: x.d, yn: y.n, yd: y.d, zn: z.n, zd: z.d,
    },
    prompt: t(
      `Überschlag: Welcher Wert liegt am nächsten am Ergebnis von ${expr}? Runde jeden Faktor auf eine ganze Zahl.`,
      `Stima: quale valore è più vicino al risultato di ${expr}? Arrotonda ogni fattore a un numero intero.`,
      `Estimate: which value is closest to the result of ${expr}? Round each factor to a whole number.`,
    ),
    ...o,
    defaultTag: "generic",
    hint: t(
      `${fr(x)} ist ungefähr ${m}${level >= 2 ? ` und ${fr(y)} ungefähr ${n}` : ""}. Erst runden, dann rechnen.`,
      `${fr(x)} è circa ${m}${level >= 2 ? ` e ${fr(y)} circa ${n}` : ""}. Prima arrotonda, poi calcola.`,
      `${fr(x)} is about ${m}${level >= 2 ? ` and ${fr(y)} is about ${n}` : ""}. Round first, then calculate.`,
    ),
    solution: [
      t(`Gerundet: ${fr(x)} ≈ ${m}${level >= 2 ? `, ${fr(y)} ≈ ${n}` : ""}${level === 3 ? `, ${fr(z)} ≈ ${q}` : ""}.`,
        `Arrotondati: ${fr(x)} ≈ ${m}${level >= 2 ? `, ${fr(y)} ≈ ${n}` : ""}${level === 3 ? `, ${fr(z)} ≈ ${q}` : ""}.`,
        `Rounded: ${fr(x)} ≈ ${m}${level >= 2 ? `, ${fr(y)} ≈ ${n}` : ""}${level === 3 ? `, ${fr(z)} ≈ ${q}` : ""}.`),
      t(`Überschlag: ${m} · ${n}${level === 3 ? ` + ${q}` : ""} = ${estimate}.`,
        `Stima: ${m} · ${n}${level === 3 ? ` + ${q}` : ""} = ${estimate}.`,
        `Estimate: ${m} · ${n}${level === 3 ? ` + ${q}` : ""} = ${estimate}.`),
    ],
  };
}

// Term einsetzen: T(x) = a·x ± b für x = Bruch (livello 3: a und x negativ)
function genTermSubstitute(level: ExerciseLevel, rng: Rng): GenExercise {
  const a0 = ri2(rng, 2, level === 1 ? 6 : 9);
  const a = level === 3 ? -a0 : a0;
  const x0 = frac(rng, 5, [2, 3, 4, 5]);
  const x = level === 1 ? x0 : ratNeg(x0);
  const b = frac(rng, 7, [2, 3, 4, 6]);
  const s = level === 1 ? 1 : pick(rng, [1, -1]);
  const prod = ratMul(rat(a), x);
  const correct = s > 0 ? ratAdd(prod, b) : ratSub(prod, b);
  const o = optRat(rng, correct, [
    { value: s > 0 ? ratAdd(ratAdd(rat(a), x), b) : ratSub(ratAdd(rat(a), x), b), tag: "term-precedence-rational" },
    { value: s > 0 ? ratAdd(ratNeg(prod), b) : ratSub(ratNeg(prod), b), tag: "rational-sign" },
    { value: ratMul(rat(a), s > 0 ? ratAdd(x, b) : ratSub(x, b)), tag: "term-precedence-rational" },
  ]);
  return {
    type: "k6TermSubstitute", block: "6.1.5", level,
    params: { a, xn: x.n, xd: x.d, bn: b.n, bd: b.d, s },
    prompt: t(
      `Setze ein: T(x) = ${a} · x ${sign(s)} ${fr(b)} für x = ${fr(x)}. Wie groß ist T(${fr(x)})?`,
      `Sostituisci: T(x) = ${a} · x ${sign(s)} ${fr(b)} per x = ${fr(x)}. Quanto vale T(${fr(x)})?`,
      `Substitute: T(x) = ${a} · x ${sign(s)} ${fr(b)} for x = ${fr(x)}. What is T(${fr(x)})?`,
    ),
    ...o,
    defaultTag: "rational-sign",
    hint: t(
      "x durch den Bruch ersetzen (mit Klammer, wenn negativ), dann Punkt vor Strich und Vorzeichen beachten.",
      "Sostituisci x con la frazione (tra parentesi se negativa), poi moltiplicazione prima e attenzione ai segni.",
      "Replace x by the fraction (in brackets if negative), then multiplication first and watch the signs.",
    ),
    solution: [
      t(`Einsetzen: ${a} · ${par(x)} ${sign(s)} ${fr(b)}. Produkt: ${a} · ${par(x)} = ${fr(prod)}.`,
        `Sostituzione: ${a} · ${par(x)} ${sign(s)} ${fr(b)}. Prodotto: ${a} · ${par(x)} = ${fr(prod)}.`,
        `Substitute: ${a} · ${par(x)} ${sign(s)} ${fr(b)}. Product: ${a} · ${par(x)} = ${fr(prod)}.`),
      t(`Ergebnis: ${fr(prod)} ${sign(s)} ${fr(b)} = ${fr(correct)}.`,
        `Risultato: ${fr(prod)} ${sign(s)} ${fr(b)} = ${fr(correct)}.`,
        `Result: ${fr(prod)} ${sign(s)} ${fr(b)} = ${fr(correct)}.`),
    ],
  };
}

// Boss 6.1.5: Klammer · Bruch, minus negativer Quotient, (L4) + Produkt
function genBossTerm(level: ExerciseLevel, rng: Rng): GenExercise {
  const dens = [2, 3, 4];
  const a = frac(rng, 8, dens);
  const b = frac(rng, 8, dens);
  const c = frac(rng, 5, dens);
  const d = frac(rng, 6, dens);
  const e = level === 1 ? rat(1) : frac(rng, 5, dens);
  const f = frac(rng, 5, dens);
  const g = frac(rng, 5, dens);
  const inner = ratSub(a, b);
  const bracketProd = ratMul(inner, c);
  const quotient = ratDiv(d, e);
  const extra = level === 4 ? ratMul(f, g) : rat(0);
  const correct = ratAdd(ratAdd(bracketProd, quotient), extra);
  const o = optRat(rng, correct, [
    { value: ratAdd(ratSub(bracketProd, quotient), extra), tag: "rational-sign" },
    { value: ratAdd(ratSub(a, ratMul(b, c)), ratAdd(quotient, extra)), tag: "term-precedence-rational" },
    { value: ratAdd(ratMul(ratAdd(a, b), c), ratAdd(quotient, extra)), tag: "rational-sign" },
  ]);
  const tail = level === 1 ? `+ ${fr(d)}`
    : level === 2 ? `+ ${fr(d)} : ${fr(e)}`
    : `− (−${fr(d)} : ${fr(e)})${level === 4 ? ` + ${fr(f)} · ${fr(g)}` : ""}`;
  const expr = `(${fr(a)} − ${fr(b)}) · ${fr(c)} ${tail}`;
  return {
    type: "k6BossRationalTerm", block: "6.1.5", level, ...bossFlag(level),
    params: {
      an: a.n, ad: a.d, bn: b.n, bd: b.d, cn: c.n, cd: c.d,
      dn: d.n, dd: d.d, en: e.n, ed: e.d, fn: f.n, fd: f.d, gn: g.n, gd: g.d,
    },
    prompt: t(
      `Boss-Term: Berechne ${expr}. Reihenfolge: Klammer, Punktrechnung, Strichrechnung — und ein Minus vor einer negativen Zahl wird zu Plus.`,
      `Termine Boss: calcola ${expr}. Ordine: parentesi, moltiplicazioni/divisioni, addizioni/sottrazioni — e un meno davanti a un numero negativo diventa più.`,
      `Boss term: calculate ${expr}. Order: brackets, multiplication/division, addition/subtraction — and a minus before a negative number becomes plus.`,
    ),
    ...o,
    defaultTag: "term-precedence-rational",
    hint: t(
      "Arbeite Baustein für Baustein: erst die Klammer mal Bruch, dann den Quotienten, dann alles addieren.",
      "Lavora blocco per blocco: prima la parentesi per la frazione, poi il quoziente, poi somma tutto.",
      "Work block by block: bracket times fraction first, then the quotient, then add everything.",
    ),
    solution: [
      t(`Klammer: ${fr(a)} − ${fr(b)} = ${fr(inner)}; mal ${fr(c)}: ${fr(bracketProd)}.`,
        `Parentesi: ${fr(a)} − ${fr(b)} = ${fr(inner)}; per ${fr(c)}: ${fr(bracketProd)}.`,
        `Bracket: ${fr(a)} − ${fr(b)} = ${fr(inner)}; times ${fr(c)}: ${fr(bracketProd)}.`),
      t(level >= 3
        ? `− (−${fr(d)} : ${fr(e)}) = + ${fr(quotient)}${level === 4 ? ` und ${fr(f)} · ${fr(g)} = ${fr(extra)}` : ""}.`
        : `Quotient: ${fr(d)}${level === 2 ? ` : ${fr(e)}` : ""} = ${fr(quotient)}.`,
      level >= 3
        ? `− (−${fr(d)} : ${fr(e)}) = + ${fr(quotient)}${level === 4 ? ` e ${fr(f)} · ${fr(g)} = ${fr(extra)}` : ""}.`
        : `Quoziente: ${fr(d)}${level === 2 ? ` : ${fr(e)}` : ""} = ${fr(quotient)}.`,
      level >= 3
        ? `− (−${fr(d)} : ${fr(e)}) = + ${fr(quotient)}${level === 4 ? ` and ${fr(f)} · ${fr(g)} = ${fr(extra)}` : ""}.`
        : `Quotient: ${fr(d)}${level === 2 ? ` : ${fr(e)}` : ""} = ${fr(quotient)}.`),
      t(`Summe: ${fr(correct)}.`, `Somma: ${fr(correct)}.`, `Sum: ${fr(correct)}.`),
    ],
  };
}

// Sachaufgabe 6.1.5: Rezept — Basis + n Portionen − Vorrat (L3+: auf Flaschen verteilen)
function genSachRecipe(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = rat(ri2(rng, 2, 6), pick(rng, [2, 4]));       // Basis in l
  const b = rat(ri2(rng, 1, 3), 4);                       // pro Portion
  const n = ri2(rng, 2, level >= 3 ? 8 : 5);
  const c = rat(ri2(rng, 1, 3), 4);                       // schon vorhanden
  const k = level >= 3 ? pick(rng, [2, 4]) : 1;           // Flaschen
  const total = ratSub(ratAdd(a, ratMul(rat(n), b)), c);
  const answer = dec(ratDiv(total, rat(k)));
  const leftRight = dec(ratDiv(ratSub(ratMul(ratAdd(a, rat(n)), b), c), rat(k)));
  return {
    type: "k6SachRecipeTerm", block: "6.1.5", level, sach: true,
    params: { an: a.n, ad: a.d, bn: b.n, bd: b.d, cn: c.n, cd: c.d, n, k },
    prompt: t(
      `Für ein Fest brauchst du ${fmtD(dec(a))} l Saft als Basis und für jede der ${n} Gruppen noch ${fmtD(dec(b))} l dazu. ${fmtD(dec(c))} l hast du schon zu Hause. Wie viel Saft musst du noch kaufen${k > 1 ? `, wenn du die Menge gleichmäßig auf ${k} Flaschen verteilst — wie viel kommt in jede Flasche` : ""} (in l)?`,
      `Per una festa ti servono ${fmtD(dec(a))} l di succo come base e per ognuno dei ${n} gruppi altri ${fmtD(dec(b))} l. A casa hai già ${fmtD(dec(c))} l. Quanto succo devi ancora comprare${k > 1 ? `, se dividi la quantità in parti uguali in ${k} bottiglie — quanto va in ogni bottiglia` : ""} (in l)?`,
      `For a party you need ${fmtD(dec(a))} l of juice as a base and ${fmtD(dec(b))} l extra for each of the ${n} groups. You already have ${fmtD(dec(c))} l at home. How much juice do you still need to buy${k > 1 ? `, if you split the amount equally into ${k} bottles — how much goes into each bottle` : ""} (in l)?`,
    ),
    unit: "l", tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: leftRight, tag: "term-precedence-rational" },
      { value: dec(ratDiv(ratAdd(ratAdd(a, ratMul(rat(n), b)), c), rat(k))), tag: "rational-sign" },
      { value: dec(ratDiv(ratAdd(a, ratMul(rat(n), b)), rat(k))), tag: "generic" },
    ], 0.001),
    defaultTag: "term-precedence-rational",
    hint: t(
      "Als Term: Basis + Gruppen · Menge pro Gruppe − Vorrat. Punktrechnung vor Strichrechnung!",
      "Come termine: base + gruppi · quantità per gruppo − scorta. Moltiplicazione prima di addizione e sottrazione!",
      "As a term: base + groups · amount per group − stock. Multiplication before addition and subtraction!",
    ),
    solution: [
      t(`Term: ${fmtD(dec(a))} + ${n} · ${fmtD(dec(b))} − ${fmtD(dec(c))} = ${fmtD(dec(a))} + ${fmtD(dec(ratMul(rat(n), b)))} − ${fmtD(dec(c))} = ${fmtD(dec(total))} l.`,
        `Termine: ${fmtD(dec(a))} + ${n} · ${fmtD(dec(b))} − ${fmtD(dec(c))} = ${fmtD(dec(a))} + ${fmtD(dec(ratMul(rat(n), b)))} − ${fmtD(dec(c))} = ${fmtD(dec(total))} l.`,
        `Term: ${fmtD(dec(a))} + ${n} · ${fmtD(dec(b))} − ${fmtD(dec(c))} = ${fmtD(dec(a))} + ${fmtD(dec(ratMul(rat(n), b)))} − ${fmtD(dec(c))} = ${fmtD(dec(total))} l.`),
      ...(k > 1 ? [t(`Pro Flasche: ${fmtD(dec(total))} l : ${k} = ${fmtD(answer)} l.`,
        `Per bottiglia: ${fmtD(dec(total))} l : ${k} = ${fmtD(answer)} l.`,
        `Per bottle: ${fmtD(dec(total))} l : ${k} = ${fmtD(answer)} l.`)] : []),
    ],
  };
}

// ============================ 6.2.1 Flächen ============================

/** g/h als Dezimalwerte: L1 ganzzahlig, L2 mit ,5-Schritten. */
const dim = (level: ExerciseLevel, rng: Rng, min: number, max: number): number =>
  level === 1 ? ri2(rng, min, max) : ri2(rng, min * 2, max * 2) / 2;

// Parallelogramm: A = g·h, schräge Seite s als Falle (L3: h gesucht)
function genAreaParallelogram(level: ExerciseLevel, rng: Rng): GenExercise {
  const g = dim(level, rng, 4, 14);
  const h = dim(level, rng, 3, 10);
  const s = h + ri2(rng, 1, 4);
  const area = g * h;
  const inverse = level === 3;
  const answer = inverse ? h : area;
  return {
    type: "k6AreaParallelogram", block: "6.2.1", level,
    params: { g, h, s, inverse: inverse ? 1 : 0 },
    prompt: t(
      inverse
        ? `Ein Parallelogramm hat den Flächeninhalt ${fmtD(area)} cm² und die Grundseite g = ${fmtD(g)} cm. Die schräge Seite ist ${fmtD(s)} cm lang. Wie groß ist die Höhe h in cm?`
        : `Ein Parallelogramm hat die Grundseite g = ${fmtD(g)} cm, die Höhe h = ${fmtD(h)} cm und die schräge Seite ${fmtD(s)} cm. Berechne den Flächeninhalt in cm².`,
      inverse
        ? `Un parallelogramma ha area ${fmtD(area)} cm² e base g = ${fmtD(g)} cm. Il lato obliquo è lungo ${fmtD(s)} cm. Quanto vale l'altezza h in cm?`
        : `Un parallelogramma ha base g = ${fmtD(g)} cm, altezza h = ${fmtD(h)} cm e lato obliquo ${fmtD(s)} cm. Calcola l'area in cm².`,
      inverse
        ? `A parallelogram has area ${fmtD(area)} cm² and base g = ${fmtD(g)} cm. The slanted side is ${fmtD(s)} cm long. What is the height h in cm?`
        : `A parallelogram has base g = ${fmtD(g)} cm, height h = ${fmtD(h)} cm and slanted side ${fmtD(s)} cm. Calculate its area in cm².`,
    ),
    visual: {
      kind: "shape",
      points: [[0, 0], [g, 0], [g + Math.min(2, g / 3), h], [Math.min(2, g / 3), h]],
      labels: ["A", "B", "C", "D"],
    },
    unit: inverse ? "cm" : "cm²", tolerance: 0.001,
    answer,
    traps: numTraps(answer, inverse ? [
      { value: area / s, tag: "area-height-slant" },
      { value: area / (2 * g), tag: "area-formula-half" },
      { value: area - g, tag: "generic" },
    ] : [
      { value: g * s, tag: "area-height-slant" },
      { value: area / 2, tag: "area-formula-half" },
      { value: 2 * (g + s), tag: "area-perimeter" },
    ], 0.001),
    defaultTag: "area-height-slant",
    hint: t(
      "Parallelogramm: A = g · h — die Höhe steht senkrecht auf g, die schräge Seite zählt nicht. Kein : 2!",
      "Parallelogramma: A = g · h — l'altezza è perpendicolare alla base, il lato obliquo non conta. Niente : 2!",
      "Parallelogram: A = g · h — the height is perpendicular to the base, the slanted side does not count. No ÷ 2!",
    ),
    solution: inverse ? [
      t(`A = g · h, also h = A : g = ${fmtD(area)} cm² : ${fmtD(g)} cm = ${fmtD(h)} cm.`,
        `A = g · h, quindi h = A : g = ${fmtD(area)} cm² : ${fmtD(g)} cm = ${fmtD(h)} cm.`,
        `A = g · h, so h = A ÷ g = ${fmtD(area)} cm² ÷ ${fmtD(g)} cm = ${fmtD(h)} cm.`),
    ] : [
      t(`A = g · h = ${fmtD(g)} cm · ${fmtD(h)} cm = ${fmtD(area)} cm². Die schräge Seite ${fmtD(s)} cm wird nicht gebraucht.`,
        `A = g · h = ${fmtD(g)} cm · ${fmtD(h)} cm = ${fmtD(area)} cm². Il lato obliquo di ${fmtD(s)} cm non serve.`,
        `A = g · h = ${fmtD(g)} cm · ${fmtD(h)} cm = ${fmtD(area)} cm². The slanted side of ${fmtD(s)} cm is not needed.`),
    ],
  };
}

// Dreieck: A = g·h/2 (L3: h gesucht)
function genAreaTriangle(level: ExerciseLevel, rng: Rng): GenExercise {
  const g = dim(level, rng, 4, 16);
  const h = dim(level, rng, 3, 12);
  const s = h + ri2(rng, 1, 5);
  const area = (g * h) / 2;
  const inverse = level === 3;
  const answer = inverse ? h : area;
  return {
    type: "k6AreaTriangle", block: "6.2.1", level,
    params: { g, h, s, inverse: inverse ? 1 : 0 },
    prompt: t(
      inverse
        ? `Ein Dreieck hat den Flächeninhalt ${fmtD(area)} cm² und die Grundseite g = ${fmtD(g)} cm. Eine andere Seite ist ${fmtD(s)} cm lang. Wie groß ist die Höhe h zu g in cm?`
        : `Ein Dreieck hat die Grundseite g = ${fmtD(g)} cm, die zugehörige Höhe h = ${fmtD(h)} cm und eine weitere Seite von ${fmtD(s)} cm. Berechne den Flächeninhalt in cm².`,
      inverse
        ? `Un triangolo ha area ${fmtD(area)} cm² e base g = ${fmtD(g)} cm. Un altro lato è lungo ${fmtD(s)} cm. Quanto vale l'altezza h relativa a g, in cm?`
        : `Un triangolo ha base g = ${fmtD(g)} cm, altezza corrispondente h = ${fmtD(h)} cm e un altro lato di ${fmtD(s)} cm. Calcola l'area in cm².`,
      inverse
        ? `A triangle has area ${fmtD(area)} cm² and base g = ${fmtD(g)} cm. Another side is ${fmtD(s)} cm long. What is the height h belonging to g, in cm?`
        : `A triangle has base g = ${fmtD(g)} cm, the matching height h = ${fmtD(h)} cm and another side of ${fmtD(s)} cm. Calculate its area in cm².`,
    ),
    visual: {
      kind: "shape",
      points: [[0, 0], [g, 0], [g / 3, h]],
      labels: ["A", "B", "C"],
    },
    unit: inverse ? "cm" : "cm²", tolerance: 0.001,
    answer,
    traps: numTraps(answer, inverse ? [
      { value: area / g, tag: "area-formula-half" },
      { value: (2 * area) / s, tag: "area-height-slant" },
      { value: area - g, tag: "generic" },
    ] : [
      { value: g * h, tag: "area-formula-half" },
      { value: (g * s) / 2, tag: "area-height-slant" },
      { value: g + h + s, tag: "area-perimeter" },
    ], 0.001),
    defaultTag: "area-formula-half",
    hint: t(
      "Dreieck: A = g · h : 2. Das : 2 nicht vergessen — ein Dreieck ist ein halbes Parallelogramm.",
      "Triangolo: A = g · h : 2. Non dimenticare il : 2 — un triangolo è mezzo parallelogramma.",
      "Triangle: A = g · h ÷ 2. Don't forget the ÷ 2 — a triangle is half a parallelogram.",
    ),
    solution: inverse ? [
      t(`A = g · h : 2, also h = 2 · A : g = 2 · ${fmtD(area)} : ${fmtD(g)} = ${fmtD(h)} cm.`,
        `A = g · h : 2, quindi h = 2 · A : g = 2 · ${fmtD(area)} : ${fmtD(g)} = ${fmtD(h)} cm.`,
        `A = g · h ÷ 2, so h = 2 · A ÷ g = 2 · ${fmtD(area)} ÷ ${fmtD(g)} = ${fmtD(h)} cm.`),
    ] : [
      t(`A = g · h : 2 = ${fmtD(g)} · ${fmtD(h)} : 2 = ${fmtD(g * h)} : 2 = ${fmtD(area)} cm².`,
        `A = g · h : 2 = ${fmtD(g)} · ${fmtD(h)} : 2 = ${fmtD(g * h)} : 2 = ${fmtD(area)} cm².`,
        `A = g · h ÷ 2 = ${fmtD(g)} · ${fmtD(h)} ÷ 2 = ${fmtD(g * h)} ÷ 2 = ${fmtD(area)} cm².`),
    ],
  };
}

// Trapez: A = (a+c)/2 · h (L3: h gesucht)
function genAreaTrapezoid(level: ExerciseLevel, rng: Rng): GenExercise {
  const c = dim(level, rng, 3, 9);
  const a = c + dim(level, rng, 2, 7);
  const h = dim(level, rng, 3, 10);
  const s = h + ri2(rng, 1, 4);
  const area = ((a + c) / 2) * h;
  const inverse = level === 3;
  const answer = inverse ? h : area;
  const off = (a - c) / 2;
  return {
    type: "k6AreaTrapezoid", block: "6.2.1", level,
    params: { a, c, h, s, inverse: inverse ? 1 : 0 },
    prompt: t(
      inverse
        ? `Ein Trapez hat den Flächeninhalt ${fmtD(area)} cm² und die parallelen Seiten a = ${fmtD(a)} cm und c = ${fmtD(c)} cm. Die schräge Seite ist ${fmtD(s)} cm lang. Wie groß ist die Höhe h in cm?`
        : `Ein Trapez hat die parallelen Seiten a = ${fmtD(a)} cm und c = ${fmtD(c)} cm, die Höhe h = ${fmtD(h)} cm und eine schräge Seite von ${fmtD(s)} cm. Berechne den Flächeninhalt in cm².`,
      inverse
        ? `Un trapezio ha area ${fmtD(area)} cm² e lati paralleli a = ${fmtD(a)} cm e c = ${fmtD(c)} cm. Il lato obliquo è lungo ${fmtD(s)} cm. Quanto vale l'altezza h in cm?`
        : `Un trapezio ha lati paralleli a = ${fmtD(a)} cm e c = ${fmtD(c)} cm, altezza h = ${fmtD(h)} cm e un lato obliquo di ${fmtD(s)} cm. Calcola l'area in cm².`,
      inverse
        ? `A trapezium has area ${fmtD(area)} cm² and parallel sides a = ${fmtD(a)} cm and c = ${fmtD(c)} cm. The slanted side is ${fmtD(s)} cm long. What is the height h in cm?`
        : `A trapezium has parallel sides a = ${fmtD(a)} cm and c = ${fmtD(c)} cm, height h = ${fmtD(h)} cm and a slanted side of ${fmtD(s)} cm. Calculate its area in cm².`,
    ),
    visual: {
      kind: "shape",
      points: [[0, 0], [a, 0], [off + c, h], [off, h]],
      labels: ["A", "B", "C", "D"],
    },
    unit: inverse ? "cm" : "cm²", tolerance: 0.001,
    answer,
    traps: numTraps(answer, inverse ? [
      { value: area / (a + c), tag: "area-formula-half" },
      { value: (2 * area) / (a + s), tag: "area-height-slant" },
      { value: area / a, tag: "generic" },
    ] : [
      { value: (a + c) * h, tag: "area-formula-half" },
      { value: ((a + c) / 2) * s, tag: "area-height-slant" },
      { value: ((a - c) / 2) * h, tag: "generic" },
    ], 0.001),
    defaultTag: "area-formula-half",
    hint: t(
      "Trapez: A = (a + c) : 2 · h — erst die parallelen Seiten mitteln, dann mal Höhe. Die schräge Seite ist nicht die Höhe!",
      "Trapezio: A = (a + c) : 2 · h — prima la media dei lati paralleli, poi per l'altezza. Il lato obliquo non è l'altezza!",
      "Trapezium: A = (a + c) ÷ 2 · h — average the parallel sides first, then times the height. The slanted side is not the height!",
    ),
    solution: inverse ? [
      t(`A = (a + c) : 2 · h, also h = 2 · A : (a + c) = 2 · ${fmtD(area)} : ${fmtD(a + c)} = ${fmtD(h)} cm.`,
        `A = (a + c) : 2 · h, quindi h = 2 · A : (a + c) = 2 · ${fmtD(area)} : ${fmtD(a + c)} = ${fmtD(h)} cm.`,
        `A = (a + c) ÷ 2 · h, so h = 2 · A ÷ (a + c) = 2 · ${fmtD(area)} ÷ ${fmtD(a + c)} = ${fmtD(h)} cm.`),
    ] : [
      t(`A = (${fmtD(a)} + ${fmtD(c)}) : 2 · ${fmtD(h)} = ${fmtD((a + c) / 2)} · ${fmtD(h)} = ${fmtD(area)} cm².`,
        `A = (${fmtD(a)} + ${fmtD(c)}) : 2 · ${fmtD(h)} = ${fmtD((a + c) / 2)} · ${fmtD(h)} = ${fmtD(area)} cm².`,
        `A = (${fmtD(a)} + ${fmtD(c)}) ÷ 2 · ${fmtD(h)} = ${fmtD((a + c) / 2)} · ${fmtD(h)} = ${fmtD(area)} cm².`),
    ],
  };
}

// Zusammengesetzte Flächen: L1 Haus (Rechteck+Dreieck), L2 L-Form,
// L3 Haus minus Fenster
function genAreaComposite(level: ExerciseLevel, rng: Rng): GenExercise {
  const w = ri2(rng, 6, 14);
  const h = ri2(rng, 4, 9);
  const x = ri2(rng, 2, 6);   // Dreieckshöhe bzw. Ausschnitt-Breite
  const y = ri2(rng, 2, 4);   // Fenster-Breite bzw. Ausschnitt-Höhe
  const z = ri2(rng, 1, 3);   // Fenster-Höhe
  const variant = level;
  const answer = variant === 1 ? w * h + (w * x) / 2
    : variant === 2 ? w * h - x * y
    : w * h + (w * x) / 2 - y * z;
  const desc = variant === 1
    ? t(`Eine Hauswand besteht aus einem Rechteck (${w} m breit, ${h} m hoch) und einem Dreieck als Giebel darüber (Grundseite ${w} m, Höhe ${x} m). Wie groß ist die Wandfläche in m²?`,
        `Una parete è formata da un rettangolo (largo ${w} m, alto ${h} m) e sopra un triangolo come timpano (base ${w} m, altezza ${x} m). Quanto vale la superficie in m²?`,
        `A house wall consists of a rectangle (${w} m wide, ${h} m high) with a triangle as gable on top (base ${w} m, height ${x} m). What is the wall area in m²?`)
    : variant === 2
    ? t(`Ein L-förmiger Raum passt in ein Rechteck von ${w} m mal ${h} m, aber eine Ecke von ${x} m mal ${y} m fehlt. Wie groß ist die Bodenfläche in m²?`,
        `Una stanza a L sta in un rettangolo di ${w} m per ${h} m, ma manca un angolo di ${x} m per ${y} m. Quanto vale la superficie del pavimento in m²?`,
        `An L-shaped room fits into a rectangle of ${w} m by ${h} m, but a corner of ${x} m by ${y} m is missing. What is the floor area in m²?`)
    : t(`Eine Hauswand: Rechteck ${w} m breit und ${h} m hoch, darüber ein Dreiecksgiebel (Grundseite ${w} m, Höhe ${x} m). Ein Fenster von ${y} m mal ${z} m wird nicht gestrichen. Wie groß ist die zu streichende Fläche in m²?`,
        `Una parete: rettangolo largo ${w} m e alto ${h} m, sopra un timpano triangolare (base ${w} m, altezza ${x} m). Una finestra di ${y} m per ${z} m non va dipinta. Quanto vale la superficie da dipingere in m²?`,
        `A house wall: rectangle ${w} m wide and ${h} m high, a triangular gable on top (base ${w} m, height ${x} m). A window of ${y} m by ${z} m is not painted. What area has to be painted, in m²?`);
  return {
    type: "k6AreaComposite", block: "6.2.1", level,
    params: { w, h, x, y, z, variant },
    prompt: desc,
    visual: variant === 2
      ? { kind: "rect", w, h, unit: "m", cutW: x, cutH: y }
      : { kind: "rect", w, h, unit: "m", splitY: h - z },
    unit: "m²", tolerance: 0.001,
    answer,
    traps: numTraps(answer, variant === 2 ? [
      { value: w * h + x * y, tag: "generic" },
      { value: w * h, tag: "generic" },
      { value: 2 * (w + h), tag: "area-perimeter" },
    ] : [
      { value: w * h + w * x - (variant === 3 ? y * z : 0), tag: "area-formula-half" },
      { value: w * h, tag: "generic" },
      ...(variant === 3 ? [{ value: w * h + (w * x) / 2 + y * z, tag: "generic" as ErrorTag }] : []),
    ], 0.001),
    defaultTag: "area-formula-half",
    hint: t(
      "Zerlege die Figur in Rechteck und Dreieck (bzw. großes Rechteck minus Ecke) und rechne die Teile einzeln.",
      "Dividi la figura in rettangolo e triangolo (oppure rettangolo grande meno l'angolo) e calcola le parti una a una.",
      "Split the figure into rectangle and triangle (or big rectangle minus corner) and work out the parts one by one.",
    ),
    solution: variant === 2 ? [
      t(`Großes Rechteck: ${w} · ${h} = ${w * h} m². Fehlende Ecke: ${x} · ${y} = ${x * y} m².`,
        `Rettangolo grande: ${w} · ${h} = ${w * h} m². Angolo mancante: ${x} · ${y} = ${x * y} m².`,
        `Big rectangle: ${w} · ${h} = ${w * h} m². Missing corner: ${x} · ${y} = ${x * y} m².`),
      t(`Bodenfläche: ${w * h} − ${x * y} = ${fmtD(answer)} m².`,
        `Pavimento: ${w * h} − ${x * y} = ${fmtD(answer)} m².`,
        `Floor area: ${w * h} − ${x * y} = ${fmtD(answer)} m².`),
    ] : [
      t(`Rechteck: ${w} · ${h} = ${w * h} m². Dreieck: ${w} · ${x} : 2 = ${fmtD((w * x) / 2)} m².`,
        `Rettangolo: ${w} · ${h} = ${w * h} m². Triangolo: ${w} · ${x} : 2 = ${fmtD((w * x) / 2)} m².`,
        `Rectangle: ${w} · ${h} = ${w * h} m². Triangle: ${w} · ${x} ÷ 2 = ${fmtD((w * x) / 2)} m².`),
      t(variant === 3
        ? `Zusammen ${fmtD(w * h + (w * x) / 2)} m² minus Fenster ${y} · ${z} = ${y * z} m²: ${fmtD(answer)} m².`
        : `Zusammen: ${w * h} + ${fmtD((w * x) / 2)} = ${fmtD(answer)} m².`,
      variant === 3
        ? `Totale ${fmtD(w * h + (w * x) / 2)} m² meno finestra ${y} · ${z} = ${y * z} m²: ${fmtD(answer)} m².`
        : `Totale: ${w * h} + ${fmtD((w * x) / 2)} = ${fmtD(answer)} m².`,
      variant === 3
        ? `Together ${fmtD(w * h + (w * x) / 2)} m² minus window ${y} · ${z} = ${y * z} m²: ${fmtD(answer)} m².`
        : `Together: ${w * h} + ${fmtD((w * x) / 2)} = ${fmtD(answer)} m².`),
    ],
  };
}

// Interaktion match: Figur -> Flächenformel (L3: umgekehrte Formeln)
function genAreaFormulaMatch(level: ExerciseLevel, rng: Rng): GenExercise {
  const rows = [
    { id: "parallelogramm", name: t("Parallelogramm", "Parallelogramma", "Parallelogram"),
      formula: "A = g · h", inverse: "h = A : g" },
    { id: "dreieck", name: t("Dreieck", "Triangolo", "Triangle"),
      formula: "A = g · h : 2", inverse: "h = 2 · A : g" },
    { id: "trapez", name: t("Trapez", "Trapezio", "Trapezium"),
      formula: "A = (a + c) : 2 · h", inverse: "h = 2 · A : (a + c)" },
    { id: "rechteck", name: t("Rechteck", "Rettangolo", "Rectangle"),
      formula: "A = a · b", inverse: "b = A : a" },
  ];
  const chosen = level === 1 ? rows.slice(0, 3) : rows;
  const inverse = level === 3;
  const left = chosen.map((r) => ({ id: r.id, label: r.name }));
  const right = shuffleArr(
    chosen.map((r) => ({ id: `f-${r.id}`, label: t(
      inverse ? r.inverse : r.formula,
      inverse ? r.inverse : r.formula,
      inverse ? r.inverse : r.formula,
    ) })),
    rng,
  );
  return {
    type: "k6AreaFormulaMatch", block: "6.2.1", level,
    params: { count: chosen.length, inverse: inverse ? 1 : 0 },
    prompt: t(
      inverse
        ? "Ordne jeder Figur die Formel für ihre Höhe zu (beim Rechteck: für die zweite Seite)."
        : "Ordne jeder Figur ihre Flächenformel zu.",
      inverse
        ? "Abbina a ogni figura la formula della sua altezza (per il rettangolo: del secondo lato)."
        : "Abbina a ogni figura la sua formula dell'area.",
      inverse
        ? "Match each figure with the formula for its height (for the rectangle: for the second side)."
        : "Match each figure with its area formula.",
    ),
    interaction: {
      kind: "match", left, right,
      pairs: Object.fromEntries(chosen.map((r) => [r.id, `f-${r.id}`])),
    },
    answer: chosen.length,
    traps: [],
    defaultTag: "area-formula-half",
    hint: t(
      "Dreieck und Trapez haben ein : 2 in der Formel, Parallelogramm und Rechteck nicht.",
      "Triangolo e trapezio hanno un : 2 nella formula, parallelogramma e rettangolo no.",
      "Triangle and trapezium have a ÷ 2 in their formula, parallelogram and rectangle do not.",
    ),
    solution: chosen.map((r) => t(
      `${r.name.de}: ${inverse ? r.inverse : r.formula}`,
      `${r.name.it}: ${inverse ? r.inverse : r.formula}`,
      `${r.name.en}: ${inverse ? r.inverse : r.formula}`,
    )),
  };
}

// Boss 6.2.1: Garten = Trapez + Dreieck − Weg, (L3+) mal Preis pro m²
function genBossGarden(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = ri2(rng, 10, 18);
  const c = ri2(rng, 5, 9);
  const h = ri2(rng, 6, 10);
  const g = ri2(rng, 4, 8);
  const ht = ri2(rng, 3, 6);
  const pw = ri2(rng, 1, 2);
  const ph = ri2(rng, 4, 8);
  const s = h + ri2(rng, 1, 3);
  const price = pick(rng, [2, 3, 4, 5]);
  const trapArea = ((a + c) / 2) * h;
  const triArea = (g * ht) / 2;
  const path = level >= 2 ? pw * ph : 0;
  const area = trapArea + triArea - path;
  const askCost = level >= 3;
  const answer = askCost ? cents(area * price) : area;
  return {
    type: "k6BossGardenArea", block: "6.2.1", level, ...bossFlag(level),
    params: { a, c, h, g, ht, pw, ph, s, price, askCost: askCost ? 1 : 0, withPath: level >= 2 ? 1 : 0 },
    prompt: t(
      `Boss-Garten: Die Rasenfläche besteht aus einem Trapez (parallele Seiten ${a} m und ${c} m, Höhe ${h} m, schräge Seite ${s} m) und einem Dreieck daneben (Grundseite ${g} m, Höhe ${ht} m).${level >= 2 ? ` Ein Weg von ${pw} m mal ${ph} m wird nicht eingesät.` : ""}${askCost ? ` Grassamen kostet ${price} € pro m². Wie viel kostet der Samen in €?` : " Wie groß ist die Rasenfläche in m²?"}`,
      `Giardino Boss: il prato è formato da un trapezio (lati paralleli ${a} m e ${c} m, altezza ${h} m, lato obliquo ${s} m) e da un triangolo accanto (base ${g} m, altezza ${ht} m).${level >= 2 ? ` Un sentiero di ${pw} m per ${ph} m non viene seminato.` : ""}${askCost ? ` I semi costano ${price} € al m². Quanto costano in €?` : " Quanto vale la superficie del prato in m²?"}`,
      `Boss garden: the lawn consists of a trapezium (parallel sides ${a} m and ${c} m, height ${h} m, slanted side ${s} m) and a triangle next to it (base ${g} m, height ${ht} m).${level >= 2 ? ` A path of ${pw} m by ${ph} m is not sown.` : ""}${askCost ? ` Grass seed costs ${price} € per m². How much does the seed cost in €?` : " What is the lawn area in m²?"}`,
    ),
    unit: askCost ? "€" : "m²", tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: askCost ? cents(((a + c) * h + g * ht - path) * price) : (a + c) * h + g * ht - path, tag: "area-formula-half" },
      { value: askCost ? cents((((a + c) / 2) * s + triArea - path) * price) : ((a + c) / 2) * s + triArea - path, tag: "area-height-slant" },
      ...(level >= 2 ? [{ value: askCost ? cents((trapArea + triArea + path) * price) : trapArea + triArea + path, tag: "generic" as ErrorTag }] : []),
      ...(askCost ? [{ value: area, tag: "generic" as ErrorTag }] : []),
    ], 0.001),
    defaultTag: "area-formula-half",
    hint: t(
      "Teilflächen einzeln: Trapez (a + c) : 2 · h, Dreieck g · h : 2, Weg abziehen. Die schräge Seite ist keine Höhe!",
      "Aree parziali una a una: trapezio (a + c) : 2 · h, triangolo g · h : 2, sentiero da togliere. Il lato obliquo non è un'altezza!",
      "Part areas one by one: trapezium (a + c) ÷ 2 · h, triangle g · h ÷ 2, subtract the path. The slanted side is not a height!",
    ),
    solution: [
      t(`Trapez: (${a} + ${c}) : 2 · ${h} = ${fmtD(trapArea)} m². Dreieck: ${g} · ${ht} : 2 = ${fmtD(triArea)} m².`,
        `Trapezio: (${a} + ${c}) : 2 · ${h} = ${fmtD(trapArea)} m². Triangolo: ${g} · ${ht} : 2 = ${fmtD(triArea)} m².`,
        `Trapezium: (${a} + ${c}) ÷ 2 · ${h} = ${fmtD(trapArea)} m². Triangle: ${g} · ${ht} ÷ 2 = ${fmtD(triArea)} m².`),
      t(level >= 2
        ? `Minus Weg ${pw} · ${ph} = ${path} m²: Rasenfläche ${fmtD(area)} m².`
        : `Rasenfläche: ${fmtD(trapArea)} + ${fmtD(triArea)} = ${fmtD(area)} m².`,
      level >= 2
        ? `Meno sentiero ${pw} · ${ph} = ${path} m²: prato ${fmtD(area)} m².`
        : `Prato: ${fmtD(trapArea)} + ${fmtD(triArea)} = ${fmtD(area)} m².`,
      level >= 2
        ? `Minus path ${pw} · ${ph} = ${path} m²: lawn area ${fmtD(area)} m².`
        : `Lawn area: ${fmtD(trapArea)} + ${fmtD(triArea)} = ${fmtD(area)} m².`),
      ...(askCost ? [t(`Kosten: ${fmtD(area)} · ${price} € = ${fmtD(answer)} €.`,
        `Costo: ${fmtD(area)} · ${price} € = ${fmtD(answer)} €.`,
        `Cost: ${fmtD(area)} · ${price} € = ${fmtD(answer)} €.`)] : []),
    ],
  };
}

// Sachaufgabe 6.2.1: Segel (Dreieck) + Fahne (Parallelogramm), Stoffpreis, Verschnitt
function genSachSail(level: ExerciseLevel, rng: Rng): GenExercise {
  const g = ri2(rng, 3, 6);
  const h = ri2(rng, 4, 8);
  const b = ri2(rng, 2, 4);
  const fh = ri2(rng, 1, 3);
  const s = fh + ri2(rng, 1, 2);
  const price = pick(rng, [4, 5, 6, 8, 10]);
  const area = (g * h) / 2 + b * fh;
  const waste = level >= 3;
  const askCost = level >= 2;
  const fabric = waste ? area * 1.1 : area;
  const answer = askCost ? cents(fabric * price) : area;
  return {
    type: "k6SachSailArea", block: "6.2.1", level, sach: true,
    params: { g, h, b, fh, s, price, askCost: askCost ? 1 : 0, waste: waste ? 1 : 0 },
    prompt: t(
      `Ein dreieckiges Segel hat die Grundseite ${g} m und die Höhe ${h} m. Dazu kommt eine Fahne als Parallelogramm mit Grundseite ${b} m, Höhe ${fh} m und schräger Seite ${s} m.${askCost ? ` Stoff kostet ${price} € pro m².${waste ? " Für Verschnitt rechnest du 10 % Stoff dazu." : ""} Wie viel zahlst du in €?` : " Wie viel Stoff brauchst du insgesamt in m²?"}`,
      `Una vela triangolare ha base ${g} m e altezza ${h} m. In più una bandiera a parallelogramma con base ${b} m, altezza ${fh} m e lato obliquo ${s} m.${askCost ? ` La stoffa costa ${price} € al m².${waste ? " Per gli scarti aggiungi il 10 % di stoffa." : ""} Quanto paghi in €?` : " Quanta stoffa ti serve in totale, in m²?"}`,
      `A triangular sail has base ${g} m and height ${h} m. Plus a flag shaped as a parallelogram with base ${b} m, height ${fh} m and slanted side ${s} m.${askCost ? ` Fabric costs ${price} € per m².${waste ? " Add 10 % fabric for waste." : ""} How much do you pay in €?` : " How much fabric do you need in total, in m²?"}`,
    ),
    unit: askCost ? "€" : "m²", tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: askCost ? cents((g * h + b * fh) * (waste ? 1.1 : 1) * price) : g * h + b * fh, tag: "area-formula-half" },
      { value: askCost ? cents(((g * h) / 2 + b * s) * (waste ? 1.1 : 1) * price) : (g * h) / 2 + b * s, tag: "area-height-slant" },
      ...(waste ? [{ value: cents(area * price), tag: "generic" as ErrorTag }] : []),
      ...(askCost ? [{ value: cents(fabric), tag: "generic" as ErrorTag }] : []),
    ], 0.001),
    defaultTag: "area-formula-half",
    hint: t(
      "Segel = Dreieck (g · h : 2), Fahne = Parallelogramm (g · h, ohne : 2 und ohne schräge Seite).",
      "Vela = triangolo (g · h : 2), bandiera = parallelogramma (g · h, senza : 2 e senza lato obliquo).",
      "Sail = triangle (g · h ÷ 2), flag = parallelogram (g · h, no ÷ 2 and no slanted side).",
    ),
    solution: [
      t(`Segel: ${g} · ${h} : 2 = ${fmtD((g * h) / 2)} m². Fahne: ${b} · ${fh} = ${b * fh} m². Zusammen ${fmtD(area)} m².`,
        `Vela: ${g} · ${h} : 2 = ${fmtD((g * h) / 2)} m². Bandiera: ${b} · ${fh} = ${b * fh} m². Totale ${fmtD(area)} m².`,
        `Sail: ${g} · ${h} ÷ 2 = ${fmtD((g * h) / 2)} m². Flag: ${b} · ${fh} = ${b * fh} m². Together ${fmtD(area)} m².`),
      ...(waste ? [t(`Mit 10 % Verschnitt: ${fmtD(area)} · 1,1 = ${fmtD(fabric)} m².`,
        `Con il 10 % di scarti: ${fmtD(area)} · 1,1 = ${fmtD(fabric)} m².`,
        `With 10 % waste: ${fmtD(area)} · 1.1 = ${fmtD(fabric)} m².`)] : []),
      ...(askCost ? [t(`Kosten: ${fmtD(fabric)} · ${price} € = ${fmtD(answer)} €.`,
        `Costo: ${fmtD(fabric)} · ${price} € = ${fmtD(answer)} €.`,
        `Cost: ${fmtD(fabric)} · ${price} € = ${fmtD(answer)} €.`)] : []),
    ],
  };
}

// ============================ 6.2.2 Volumen ============================

// Quader: V = a·b·c (L3: fehlende Kante), Oberfläche als Falle
function genVolumeCuboid(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = dim(level, rng, 3, 12);
  const b = dim(level, rng, 2, 9);
  const c = dim(level, rng, 2, 8);
  const volume = a * b * c;
  const surface = 2 * (a * b + a * c + b * c);
  const inverse = level === 3;
  const answer = inverse ? c : volume;
  return {
    type: "k6VolumeCuboid", block: "6.2.2", level,
    params: { a, b, c, inverse: inverse ? 1 : 0 },
    prompt: t(
      inverse
        ? `Ein Quader hat das Volumen ${fmtD(volume)} cm³ und die Kanten a = ${fmtD(a)} cm und b = ${fmtD(b)} cm. Wie lang ist die dritte Kante c in cm?`
        : `Ein Quader hat die Kanten a = ${fmtD(a)} cm, b = ${fmtD(b)} cm und c = ${fmtD(c)} cm. Berechne sein Volumen in cm³.`,
      inverse
        ? `Un parallelepipedo ha volume ${fmtD(volume)} cm³ e spigoli a = ${fmtD(a)} cm e b = ${fmtD(b)} cm. Quanto è lungo il terzo spigolo c in cm?`
        : `Un parallelepipedo ha spigoli a = ${fmtD(a)} cm, b = ${fmtD(b)} cm e c = ${fmtD(c)} cm. Calcola il suo volume in cm³.`,
      inverse
        ? `A cuboid has volume ${fmtD(volume)} cm³ and edges a = ${fmtD(a)} cm and b = ${fmtD(b)} cm. How long is the third edge c in cm?`
        : `A cuboid has edges a = ${fmtD(a)} cm, b = ${fmtD(b)} cm and c = ${fmtD(c)} cm. Calculate its volume in cm³.`,
    ),
    visual: { kind: "volume", a, b, c, unit: "cm" },
    unit: inverse ? "cm" : "cm³", tolerance: 0.001,
    answer,
    traps: numTraps(answer, inverse ? [
      { value: volume / (a + b), tag: "volume-surface-mix" },
      { value: volume - a * b, tag: "generic" },
      { value: surface, tag: "volume-surface-mix" },
    ] : [
      { value: surface, tag: "volume-surface-mix" },
      { value: a * b, tag: "volume-surface-mix" },
      { value: a + b + c, tag: "generic" },
    ], 0.001),
    defaultTag: "volume-surface-mix",
    hint: t(
      "Volumen = Grundfläche mal Höhe: V = a · b · c. Die Oberfläche (alle Seitenflächen) ist etwas anderes!",
      "Volume = area di base per altezza: V = a · b · c. La superficie totale è un'altra cosa!",
      "Volume = base area times height: V = a · b · c. The surface area (all faces) is something else!",
    ),
    solution: inverse ? [
      t(`V = a · b · c, also c = V : (a · b) = ${fmtD(volume)} : ${fmtD(a * b)} = ${fmtD(c)} cm.`,
        `V = a · b · c, quindi c = V : (a · b) = ${fmtD(volume)} : ${fmtD(a * b)} = ${fmtD(c)} cm.`,
        `V = a · b · c, so c = V ÷ (a · b) = ${fmtD(volume)} ÷ ${fmtD(a * b)} = ${fmtD(c)} cm.`),
    ] : [
      t(`Grundfläche: ${fmtD(a)} · ${fmtD(b)} = ${fmtD(a * b)} cm². Volumen: ${fmtD(a * b)} · ${fmtD(c)} = ${fmtD(volume)} cm³.`,
        `Base: ${fmtD(a)} · ${fmtD(b)} = ${fmtD(a * b)} cm². Volume: ${fmtD(a * b)} · ${fmtD(c)} = ${fmtD(volume)} cm³.`,
        `Base: ${fmtD(a)} · ${fmtD(b)} = ${fmtD(a * b)} cm². Volume: ${fmtD(a * b)} · ${fmtD(c)} = ${fmtD(volume)} cm³.`),
    ],
  };
}

// Würfel: V = a³ (L3: Kante aus Volumen), Oberfläche 6a² als Falle
function genVolumeCube(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = level === 2 ? ri2(rng, 3, 16) / 2 : ri2(rng, 3, 9);
  const volume = a ** 3;
  const inverse = level === 3;
  const answer = inverse ? a : volume;
  return {
    type: "k6VolumeCube", block: "6.2.2", level,
    params: { a, inverse: inverse ? 1 : 0 },
    prompt: t(
      inverse
        ? `Ein Würfel hat das Volumen ${fmtD(volume)} cm³. Wie lang ist eine Kante in cm?`
        : `Ein Würfel hat die Kantenlänge ${fmtD(a)} cm. Berechne sein Volumen in cm³.`,
      inverse
        ? `Un cubo ha volume ${fmtD(volume)} cm³. Quanto è lungo uno spigolo in cm?`
        : `Un cubo ha spigolo di ${fmtD(a)} cm. Calcola il suo volume in cm³.`,
      inverse
        ? `A cube has volume ${fmtD(volume)} cm³. How long is one edge in cm?`
        : `A cube has edge length ${fmtD(a)} cm. Calculate its volume in cm³.`,
    ),
    visual: { kind: "volume", a, b: a, c: a, unit: "cm" },
    unit: inverse ? "cm" : "cm³", tolerance: 0.001,
    answer,
    traps: numTraps(answer, inverse ? [
      { value: volume / 6, tag: "volume-surface-mix" },
      { value: volume / 3, tag: "power-as-multiply" },
      { value: a * a, tag: "volume-surface-mix" },
    ] : [
      { value: 6 * a * a, tag: "volume-surface-mix" },
      { value: 3 * a, tag: "power-as-multiply" },
      { value: a * a, tag: "volume-surface-mix" },
    ], 0.001),
    defaultTag: "volume-surface-mix",
    hint: t(
      "Würfel: V = a · a · a = a³. 6 · a² wäre die Oberfläche aller sechs Seiten.",
      "Cubo: V = a · a · a = a³. 6 · a² sarebbe la superficie delle sei facce.",
      "Cube: V = a · a · a = a³. 6 · a² would be the surface of all six faces.",
    ),
    solution: inverse ? [
      t(`Gesucht ist a mit a³ = ${fmtD(volume)}. Probe: ${fmtD(a)}³ = ${fmtD(a)} · ${fmtD(a)} · ${fmtD(a)} = ${fmtD(volume)}. Also a = ${fmtD(a)} cm.`,
        `Serve a con a³ = ${fmtD(volume)}. Verifica: ${fmtD(a)}³ = ${fmtD(a)} · ${fmtD(a)} · ${fmtD(a)} = ${fmtD(volume)}. Quindi a = ${fmtD(a)} cm.`,
        `We need a with a³ = ${fmtD(volume)}. Check: ${fmtD(a)}³ = ${fmtD(a)} · ${fmtD(a)} · ${fmtD(a)} = ${fmtD(volume)}. So a = ${fmtD(a)} cm.`),
    ] : [
      t(`V = a³ = ${fmtD(a)} · ${fmtD(a)} · ${fmtD(a)} = ${fmtD(volume)} cm³.`,
        `V = a³ = ${fmtD(a)} · ${fmtD(a)} · ${fmtD(a)} = ${fmtD(volume)} cm³.`,
        `V = a³ = ${fmtD(a)} · ${fmtD(a)} · ${fmtD(a)} = ${fmtD(volume)} cm³.`),
    ],
  };
}

// Volumeneinheiten umrechnen: Faktor 1000 zwischen Nachbareinheiten
function genVolumeConvert(level: ExerciseLevel, rng: Rng): GenExercise {
  const templates: { from: string; to: string; values: Rational[] }[] =
    level === 1 ? [
      { from: "dm³", to: "cm³", values: [rat(2), rat(5, 2), rat(4), rat(7)] },
      { from: "cm³", to: "dm³", values: [rat(2000), rat(3500), rat(6000)] },
      { from: "l", to: "ml", values: [rat(3, 2), rat(2), rat(5, 2)] },
      { from: "ml", to: "l", values: [rat(1500), rat(2500), rat(4000)] },
    ] : level === 2 ? [
      { from: "mm³", to: "cm³", values: [rat(3000), rat(4500), rat(8000)] },
      { from: "cm³", to: "mm³", values: [rat(3), rat(5, 2), rat(6)] },
      { from: "m³", to: "dm³", values: [rat(2), rat(3, 2), rat(5)] },
      { from: "dm³", to: "l", values: [rat(4), rat(7, 2), rat(9)] },
    ] : [
      { from: "m³", to: "l", values: [rat(1, 2), rat(6, 5), rat(2)] },
      { from: "cm³", to: "l", values: [rat(2500), rat(750), rat(4000)] },
      { from: "mm³", to: "ml", values: [rat(3000), rat(5500), rat(9000)] },
      { from: "l", to: "m³", values: [rat(500), rat(1200), rat(2500)] },
    ];
  const tpl = pick(rng, templates);
  const value = pick(rng, tpl.values);
  const answer = dec(convertVolume(value, tpl.from, tpl.to));
  return {
    type: "k6VolumeConvert", block: "6.2.2", level,
    params: { valueNum: value.n, valueDen: value.d, from: tpl.from, to: tpl.to },
    prompt: t(
      `Rechne um: ${fmtD(dec(value))} ${tpl.from} = ? ${tpl.to}. Denke an den Faktor 1000 zwischen benachbarten Volumeneinheiten (1 l = 1 dm³).`,
      `Converti: ${fmtD(dec(value))} ${tpl.from} = ? ${tpl.to}. Ricorda il fattore 1000 tra unità di volume vicine (1 l = 1 dm³).`,
      `Convert: ${fmtD(dec(value))} ${tpl.from} = ? ${tpl.to}. Remember the factor 1000 between neighbouring volume units (1 l = 1 dm³).`,
    ),
    visual: {
      kind: "ladder",
      steps: [
        { label: "mm³", factor: "·1000" }, { label: "cm³ = ml", factor: "·1000" },
        { label: "dm³ = l", factor: "·1000" }, { label: "m³" },
      ],
    },
    unit: tpl.to, tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: answer * 10, tag: "volume-unit-factor" },
      { value: answer / 10, tag: "volume-unit-factor" },
      { value: dec(value), tag: "volume-unit-factor" },
    ], 0.001),
    defaultTag: "volume-unit-factor",
    hint: t(
      "Bei Volumen ist der Faktor 1000 (nicht 10 oder 100): 1 dm³ = 1000 cm³, 1 l = 1000 ml, 1 m³ = 1000 l.",
      "Per i volumi il fattore è 1000 (non 10 o 100): 1 dm³ = 1000 cm³, 1 l = 1000 ml, 1 m³ = 1000 l.",
      "For volumes the factor is 1000 (not 10 or 100): 1 dm³ = 1000 cm³, 1 l = 1000 ml, 1 m³ = 1000 l.",
    ),
    solution: [
      t(`${fmtD(dec(value))} ${tpl.from} = ${fmtD(answer)} ${tpl.to} (Faktor 1000 pro Stufe, 1 l = 1 dm³ = 1000 cm³).`,
        `${fmtD(dec(value))} ${tpl.from} = ${fmtD(answer)} ${tpl.to} (fattore 1000 per gradino, 1 l = 1 dm³ = 1000 cm³).`,
        `${fmtD(dec(value))} ${tpl.from} = ${fmtD(answer)} ${tpl.to} (factor 1000 per step, 1 l = 1 dm³ = 1000 cm³).`),
    ],
  };
}

// Zusammengesetzte Körper: L1 zwei Quader, L2 Quader minus Ecke, L3 L-Prisma
function genVolumeComposite(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = ri2(rng, 6, 12), b = ri2(rng, 4, 8), c = ri2(rng, 3, 6);
  const x = ri2(rng, 2, 5), y = ri2(rng, 2, 4), z = ri2(rng, 1, 3);
  const variant = level;
  const answer = variant === 1 ? a * b * c + x * y * z
    : variant === 2 ? a * b * c - x * y * z
    : (a * b - x * y) * c;
  const prompt = variant === 1
    ? t(`Ein Körper besteht aus zwei Quadern: ${a} cm × ${b} cm × ${c} cm und ${x} cm × ${y} cm × ${z} cm. Berechne das Gesamtvolumen in cm³.`,
        `Un solido è formato da due parallelepipedi: ${a} cm × ${b} cm × ${c} cm e ${x} cm × ${y} cm × ${z} cm. Calcola il volume totale in cm³.`,
        `A solid consists of two cuboids: ${a} cm × ${b} cm × ${c} cm and ${x} cm × ${y} cm × ${z} cm. Calculate the total volume in cm³.`)
    : variant === 2
    ? t(`Aus einem Quader ${a} cm × ${b} cm × ${c} cm wird eine Ecke von ${x} cm × ${y} cm × ${z} cm herausgeschnitten. Berechne das restliche Volumen in cm³.`,
        `Da un parallelepipedo ${a} cm × ${b} cm × ${c} cm viene tagliato via un angolo di ${x} cm × ${y} cm × ${z} cm. Calcola il volume rimanente in cm³.`,
        `A corner of ${x} cm × ${y} cm × ${z} cm is cut out of a cuboid ${a} cm × ${b} cm × ${c} cm. Calculate the remaining volume in cm³.`)
    : t(`Ein L-förmiges Prisma: Die L-Grundfläche passt in ein Rechteck ${a} cm × ${b} cm, eine Ecke ${x} cm × ${y} cm fehlt. Das Prisma ist ${c} cm hoch. Berechne das Volumen in cm³.`,
        `Un prisma a L: la base a L sta in un rettangolo ${a} cm × ${b} cm, manca un angolo ${x} cm × ${y} cm. Il prisma è alto ${c} cm. Calcola il volume in cm³.`,
        `An L-shaped prism: the L base fits into a rectangle ${a} cm × ${b} cm, a corner ${x} cm × ${y} cm is missing. The prism is ${c} cm high. Calculate the volume in cm³.`);
  return {
    type: "k6VolumeComposite", block: "6.2.2", level,
    params: { a, b, c, x, y, z, variant },
    prompt,
    visual: { kind: "volume", a, b, c, unit: "cm" },
    unit: "cm³", tolerance: 0.001,
    answer,
    traps: numTraps(answer, variant === 1 ? [
      { value: a * b * c, tag: "generic" },
      { value: 2 * (a * b + a * c + b * c), tag: "volume-surface-mix" },
      { value: a * b * c - x * y * z, tag: "generic" },
    ] : [
      { value: variant === 2 ? a * b * c + x * y * z : (a * b + x * y) * c, tag: "generic" },
      { value: a * b * c, tag: "generic" },
      { value: 2 * (a * b + a * c + b * c), tag: "volume-surface-mix" },
    ], 0.001),
    defaultTag: "volume-surface-mix",
    hint: t(
      variant === 3
        ? "Erst die L-Grundfläche (Rechteck minus Ecke), dann mal Höhe."
        : "Teilvolumen einzeln ausrechnen, dann addieren bzw. subtrahieren.",
      variant === 3
        ? "Prima la base a L (rettangolo meno angolo), poi per l'altezza."
        : "Calcola i volumi parziali uno a uno, poi somma o sottrai.",
      variant === 3
        ? "First the L base (rectangle minus corner), then times the height."
        : "Work out the part volumes one by one, then add or subtract.",
    ),
    solution: variant === 3 ? [
      t(`Grundfläche: ${a} · ${b} − ${x} · ${y} = ${a * b} − ${x * y} = ${a * b - x * y} cm².`,
        `Base: ${a} · ${b} − ${x} · ${y} = ${a * b} − ${x * y} = ${a * b - x * y} cm².`,
        `Base: ${a} · ${b} − ${x} · ${y} = ${a * b} − ${x * y} = ${a * b - x * y} cm².`),
      t(`Volumen: ${a * b - x * y} · ${c} = ${answer} cm³.`,
        `Volume: ${a * b - x * y} · ${c} = ${answer} cm³.`,
        `Volume: ${a * b - x * y} · ${c} = ${answer} cm³.`),
    ] : [
      t(`Großer Quader: ${a} · ${b} · ${c} = ${a * b * c} cm³. Kleiner Quader: ${x} · ${y} · ${z} = ${x * y * z} cm³.`,
        `Parallelepipedo grande: ${a} · ${b} · ${c} = ${a * b * c} cm³. Piccolo: ${x} · ${y} · ${z} = ${x * y * z} cm³.`,
        `Big cuboid: ${a} · ${b} · ${c} = ${a * b * c} cm³. Small cuboid: ${x} · ${y} · ${z} = ${x * y * z} cm³.`),
      t(variant === 1
        ? `Zusammen: ${a * b * c} + ${x * y * z} = ${answer} cm³.`
        : `Rest: ${a * b * c} − ${x * y * z} = ${answer} cm³.`,
      variant === 1
        ? `Totale: ${a * b * c} + ${x * y * z} = ${answer} cm³.`
        : `Resto: ${a * b * c} − ${x * y * z} = ${answer} cm³.`,
      variant === 1
        ? `Together: ${a * b * c} + ${x * y * z} = ${answer} cm³.`
        : `Remainder: ${a * b * c} − ${x * y * z} = ${answer} cm³.`),
    ],
  };
}

// Interaktion order: Volumina in gemischten Einheiten ordnen
function genVolumeOrder(level: ExerciseLevel, rng: Rng): GenExercise {
  const count = level === 1 ? 4 : 5;
  const pool = [250, 500, 750, 1000, 1500, 2000, 3000, 5000];
  const chosen = shuffleArr(pool, rng).slice(0, count);
  const represent = (cm3: number): string => {
    const units = level === 3
      ? ["ml", "cm³", "l", "dm³", "mm³"]
      : ["ml", "cm³", "l", "dm³"];
    const unit = pick(rng, units);
    const value = unit === "l" || unit === "dm³" ? cm3 / 1000
      : unit === "mm³" ? cm3 * 1000
      : cm3;
    return `${fmtD(value)} ${unit}`;
  };
  const items = chosen.map((cm3, i) => ({
    id: `v${i}`,
    label: t(represent(cm3), "", ""),
  }));
  // Etiketten sind sprachneutral (Zahl + Einheit): alle drei Sprachen gleich
  for (const item of items) item.label = t(item.label.de, item.label.de, item.label.de);
  const correctOrder = chosen
    .map((cm3, i) => ({ cm3, id: `v${i}` }))
    .sort((p, q) => p.cm3 - q.cm3)
    .map((p) => p.id);
  const sortedLabels = correctOrder.map(
    (id) => items.find((i) => i.id === id)!.label.de,
  );
  return {
    type: "k6VolumeOrder", block: "6.2.2", level,
    params: { cm3: chosen },
    prompt: t(
      "Ordne die Volumina von klein nach groß. Rechne vorher alles in dieselbe Einheit um (1 l = 1 dm³ = 1000 cm³ = 1000 ml).",
      "Ordina i volumi dal più piccolo al più grande. Prima converti tutto nella stessa unità (1 l = 1 dm³ = 1000 cm³ = 1000 ml).",
      "Order the volumes from smallest to largest. Convert everything to the same unit first (1 l = 1 dm³ = 1000 cm³ = 1000 ml).",
    ),
    interaction: { kind: "order", items, correctOrder },
    answer: count,
    traps: [],
    defaultTag: "volume-unit-factor",
    hint: t(
      "In cm³ umrechnen: ml und cm³ sind gleich viel, 1 l = 1000 cm³. Dann vergleichen.",
      "Converti in cm³: ml e cm³ sono uguali, 1 l = 1000 cm³. Poi confronta.",
      "Convert to cm³: ml and cm³ are the same, 1 l = 1000 cm³. Then compare.",
    ),
    solution: [
      t(`Richtig geordnet: ${sortedLabels.join(" < ")}.`,
        `Ordine giusto: ${sortedLabels.join(" < ")}.`,
        `Correct order: ${sortedLabels.join(" < ")}.`),
    ],
  };
}

// Boss 6.2.2: Aquarium — Füllhöhe, Deko-Würfel, Eimer aufrunden
function genBossAquarium(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = pick(rng, [60, 80, 100]);
  const b = pick(rng, [30, 40, 50]);
  const c = pick(rng, [40, 50, 60]);
  const fh = c - pick(rng, [5, 10]);
  const s = pick(rng, [10, 20]);
  const bucket = pick(rng, [5, 10]);
  const height = level === 1 ? c : fh;
  const deco = level >= 3 ? s ** 3 : 0;
  const litres = (a * b * height - deco) / 1000;
  const answer = level === 4 ? Math.ceil(litres / bucket) : litres;
  return {
    type: "k6BossAquarium", block: "6.2.2", level, ...bossFlag(level),
    params: { a, b, c, fh, s, bucket, ask: level },
    prompt: t(
      `Boss-Aquarium: Ein Becken ist innen ${a} cm lang, ${b} cm breit und ${c} cm hoch.${level >= 2 ? ` Das Wasser steht ${fh} cm hoch.` : " Es wird ganz gefüllt."}${level >= 3 ? ` Eine Deko in Würfelform (Kante ${s} cm) steht im Wasser.` : ""}${level === 4 ? ` Du füllst mit einem ${bucket}-l-Eimer. Wie viele Eimer brauchst du mindestens?` : " Wie viele Liter Wasser sind im Becken?"}`,
      `Acquario Boss: una vasca è internamente lunga ${a} cm, larga ${b} cm e alta ${c} cm.${level >= 2 ? ` L'acqua è alta ${fh} cm.` : " Viene riempita del tutto."}${level >= 3 ? ` Una decorazione a cubo (spigolo ${s} cm) sta nell'acqua.` : ""}${level === 4 ? ` Riempi con un secchio da ${bucket} l. Quanti secchi ti servono almeno?` : " Quanti litri d'acqua ci sono nella vasca?"}`,
      `Boss aquarium: a tank is ${a} cm long, ${b} cm wide and ${c} cm high inside.${level >= 2 ? ` The water is ${fh} cm deep.` : " It is filled completely."}${level >= 3 ? ` A cube-shaped decoration (edge ${s} cm) stands in the water.` : ""}${level === 4 ? ` You fill it with a ${bucket} l bucket. How many buckets do you need at least?` : " How many litres of water are in the tank?"}`,
    ),
    visual: { kind: "volume", a: a / 10, b: b / 10, c: c / 10, unit: "dm" },
    unit: level === 4 ? undefined : "l", tolerance: 0.001,
    answer,
    traps: numTraps(answer, level === 4 ? [
      { value: Math.floor(litres / bucket), tag: "rounding-direction" },
      { value: Math.ceil((a * b * height) / 1000 / bucket), tag: "generic" },
      { value: Math.ceil(litres * 10 / bucket), tag: "volume-unit-factor" },
    ] : [
      { value: litres * 10, tag: "volume-unit-factor" },
      { value: litres / 10, tag: "volume-unit-factor" },
      ...(level >= 3 ? [{ value: (a * b * height) / 1000, tag: "generic" as ErrorTag }] : []),
      ...(level === 2 ? [{ value: (a * b * c) / 1000, tag: "generic" as ErrorTag }] : []),
    ], 0.001),
    defaultTag: "volume-unit-factor",
    hint: t(
      "Volumen in cm³ ausrechnen, dann in Liter umrechnen: 1000 cm³ = 1 l. Deko verdrängt Wasser, also abziehen.",
      "Calcola il volume in cm³, poi converti in litri: 1000 cm³ = 1 l. La decorazione sposta acqua, quindi va sottratta.",
      "Work out the volume in cm³, then convert to litres: 1000 cm³ = 1 l. The decoration displaces water, so subtract it.",
    ),
    solution: [
      t(`Wasservolumen: ${a} · ${b} · ${height} = ${fmtD(a * b * height)} cm³${level >= 3 ? ` minus Deko ${s}³ = ${fmtD(deco)} cm³: ${fmtD(a * b * height - deco)} cm³` : ""}.`,
        `Volume d'acqua: ${a} · ${b} · ${height} = ${fmtD(a * b * height)} cm³${level >= 3 ? ` meno decorazione ${s}³ = ${fmtD(deco)} cm³: ${fmtD(a * b * height - deco)} cm³` : ""}.`,
        `Water volume: ${a} · ${b} · ${height} = ${fmtD(a * b * height)} cm³${level >= 3 ? ` minus decoration ${s}³ = ${fmtD(deco)} cm³: ${fmtD(a * b * height - deco)} cm³` : ""}.`),
      t(`In Litern: ${fmtD(a * b * height - deco)} cm³ : 1000 = ${fmtD(litres)} l.`,
        `In litri: ${fmtD(a * b * height - deco)} cm³ : 1000 = ${fmtD(litres)} l.`,
        `In litres: ${fmtD(a * b * height - deco)} cm³ ÷ 1000 = ${fmtD(litres)} l.`),
      ...(level === 4 ? [t(`Eimer: ${fmtD(litres)} l : ${bucket} l = ${fmtD(litres / bucket)} → aufrunden: ${answer} Eimer.`,
        `Secchi: ${fmtD(litres)} l : ${bucket} l = ${fmtD(litres / bucket)} → per eccesso: ${answer} secchi.`,
        `Buckets: ${fmtD(litres)} l ÷ ${bucket} l = ${fmtD(litres / bucket)} → round up: ${answer} buckets.`)] : []),
    ],
  };
}

// Sachaufgabe 6.2.2: Regentonne (dm -> Liter), Tage reichen
function genSachRainBarrel(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = pick(rng, [5, 6, 8, 10]);       // dm
  const b = pick(rng, [4, 5]);              // dm
  const c = ri2(rng, 6, 10);                // dm
  const volumeL = a * b * c;                // dm³ = l
  const daily = pick(rng, [4, 5, 6, 8, 10, 12, 15, 20].filter((d) => volumeL % d === 0));
  const barrels = level >= 2 ? 2 : 1;
  const rain = level >= 3 ? daily * ri2(rng, 1, 4) : 0;
  const total = barrels * volumeL + rain;
  const answer = total / daily;
  return {
    type: "k6SachRainBarrel", block: "6.2.2", level, sach: true,
    params: { a, b, c, daily, barrels, rain },
    prompt: t(
      `${barrels === 2 ? "Zwei Regentonnen" : "Eine Regentonne"} ${barrels === 2 ? "sind" : "ist"} innen ${a} dm lang, ${b} dm breit und ${c} dm hoch und ${barrels === 2 ? "sind" : "ist"} voll.${rain > 0 ? ` Durch Regen kommen noch ${rain} l dazu.` : ""} Jeden Tag gießt du ${daily} l im Garten. Für wie viele Tage reicht das Wasser?`,
      `${barrels === 2 ? "Due cisterne per la pioggia" : "Una cisterna per la pioggia"} ${barrels === 2 ? "sono" : "è"} internamente lunga ${a} dm, larga ${b} dm e alta ${c} dm, ed è piena${barrels === 2 ? " (entrambe)" : ""}.${rain > 0 ? ` Con la pioggia si aggiungono ancora ${rain} l.` : ""} Ogni giorno versi ${daily} l in giardino. Per quanti giorni basta l'acqua?`,
      `${barrels === 2 ? "Two rain barrels are" : "A rain barrel is"} ${a} dm long, ${b} dm wide and ${c} dm high inside and completely full.${rain > 0 ? ` Rain adds another ${rain} l.` : ""} Every day you pour ${daily} l in the garden. For how many days does the water last?`,
    ),
    visual: { kind: "volume", a, b, c, unit: "dm" },
    tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: total, tag: "generic" },
      { value: (barrels * volumeL) / daily, tag: "generic" },
      { value: answer * 10, tag: "volume-unit-factor" },
      { value: 2 * (a * b + a * c + b * c), tag: "volume-surface-mix" },
    ], 0.001),
    defaultTag: "volume-unit-factor",
    hint: t(
      "Erst das Volumen in dm³: 1 dm³ = 1 l. Dann durch den Tagesverbrauch teilen.",
      "Prima il volume in dm³: 1 dm³ = 1 l. Poi dividi per il consumo giornaliero.",
      "First the volume in dm³: 1 dm³ = 1 l. Then divide by the daily use.",
    ),
    solution: [
      t(`Volumen ${barrels === 2 ? "pro Tonne" : ""}: ${a} · ${b} · ${c} = ${volumeL} dm³ = ${volumeL} l.${barrels === 2 || rain > 0 ? ` Gesamt: ${total} l.` : ""}`,
        `Volume ${barrels === 2 ? "per cisterna" : ""}: ${a} · ${b} · ${c} = ${volumeL} dm³ = ${volumeL} l.${barrels === 2 || rain > 0 ? ` Totale: ${total} l.` : ""}`,
        `Volume ${barrels === 2 ? "per barrel" : ""}: ${a} · ${b} · ${c} = ${volumeL} dm³ = ${volumeL} l.${barrels === 2 || rain > 0 ? ` Total: ${total} l.` : ""}`),
      t(`Tage: ${total} l : ${daily} l = ${answer} Tage.`,
        `Giorni: ${total} l : ${daily} l = ${answer} giorni.`,
        `Days: ${total} l ÷ ${daily} l = ${answer} days.`),
    ],
  };
}

// ============================ 6.3 Prozent ============================

/** Prozentsatz als Rational (auch 12,5 % = 25/2), Grundwert ganzzahlig. */
function percentSetup(level: ExerciseLevel, rng: Rng, allowOver100 = false):
  { p: Rational; g: number; w: Rational } {
  const p = level === 3
    ? pick(rng, [rat(5, 2), rat(15, 2), rat(25, 2), rat(35, 2),
        ...(allowOver100 ? [rat(120), rat(150), rat(125)] : [])])
    : rat(pick(rng, level === 1 ? [5, 10, 20, 25, 50] : [4, 12, 15, 30, 40, 60, 75, 80]));
  const g = level === 3 ? pick(rng, [40, 80, 120, 200, 400])
    : pick(rng, [20, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300]);
  // percentOf nimmt ganzzahlige Prozente: p = p.n/p.d -> durch p.d teilen
  const w = ratDiv(percentOf(p.n, rat(g)), rat(p.d));
  return { p, g, w };
}

const fmtP = (p: Rational): string => `${fmtD(dec(p))} %`;

// Prozentwert: W = p % von G
function genPercentValue(level: ExerciseLevel, rng: Rng): GenExercise {
  const { p, g, w } = percentSetup(level, rng);
  const answer = dec(w);
  const money = rng() < 0.6 || !Number.isInteger(dec(w));
  return {
    type: "k6PercentValue", block: "6.3", level,
    params: { pNum: p.n, pDen: p.d, g, money: money ? 1 : 0 },
    prompt: t(
      money
        ? `Berechne den Prozentwert: ${fmtP(p)} von ${g} € sind wie viel €?`
        : `In einer Schule mit ${g} Kindern kommen ${fmtP(p)} mit dem Rad. Wie viele Kinder sind das?`,
      money
        ? `Calcola il valore percentuale: il ${fmtP(p)} di ${g} € quanto è, in €?`
        : `In una scuola con ${g} bambini, il ${fmtP(p)} viene in bicicletta. Quanti bambini sono?`,
      money
        ? `Calculate the percentage value: ${fmtP(p)} of ${g} € is how many €?`
        : `At a school with ${g} children, ${fmtP(p)} come by bike. How many children is that?`,
    ),
    visual: { kind: "percent", value: dec(p) },
    unit: money ? "€" : undefined, tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: dec(p), tag: "percent-rate-value" },
      { value: g - answer, tag: "percent-base-confused" },
      { value: answer * 10, tag: "decimal-place-shift" },
    ], 0.001),
    defaultTag: "percent-rate-value",
    hint: t(
      `Prozentwert W = p % von G: erst 1 % von ${g} ausrechnen (${fmtD(g / 100)}), dann mal ${fmtD(dec(p))}.`,
      `Valore percentuale W = p % di G: prima l'1 % di ${g} (${fmtD(g / 100)}), poi per ${fmtD(dec(p))}.`,
      `Percentage value W = p % of G: first 1 % of ${g} (${fmtD(g / 100)}), then times ${fmtD(dec(p))}.`,
    ),
    solution: [
      t(`1 % von ${g} = ${fmtD(g / 100)}. Also ${fmtP(p)} von ${g} = ${fmtD(dec(p))} · ${fmtD(g / 100)} = ${fmtD(answer)}${money ? " €" : ""}.`,
        `1 % di ${g} = ${fmtD(g / 100)}. Quindi il ${fmtP(p)} di ${g} = ${fmtD(dec(p))} · ${fmtD(g / 100)} = ${fmtD(answer)}${money ? " €" : ""}.`,
        `1 % of ${g} = ${fmtD(g / 100)}. So ${fmtP(p)} of ${g} = ${fmtD(dec(p))} · ${fmtD(g / 100)} = ${fmtD(answer)}${money ? " €" : ""}.`),
    ],
  };
}

// Prozentsatz: p = W/G in %
function genPercentRate(level: ExerciseLevel, rng: Rng): GenExercise {
  const { p, g, w } = percentSetup(level, rng, true);
  const answer = dec(percentRate(w, rat(g)));
  return {
    type: "k6PercentRate", block: "6.3", level,
    params: { pNum: p.n, pDen: p.d, g, wNum: w.n, wDen: w.d },
    prompt: t(
      `Wie viel Prozent sind ${fmtD(dec(w))} von ${g}? Berechne den Prozentsatz in %.`,
      `Che percentuale è ${fmtD(dec(w))} di ${g}? Calcola la percentuale in %.`,
      `What percentage is ${fmtD(dec(w))} of ${g}? Calculate the percentage rate in %.`,
    ),
    unit: "%", tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: dec(w), tag: "percent-rate-value" },
      { value: dec(percentRate(rat(g), w)), tag: "percent-base-confused" },
      { value: 100 - answer, tag: "percent-base-confused" },
    ], 0.001),
    defaultTag: "percent-base-confused",
    hint: t(
      `Prozentsatz p = W : G: Der Grundwert ${g} ist das Ganze (100 %), ${fmtD(dec(w))} ist der Teil.`,
      `Percentuale p = W : G: il valore base ${g} è il tutto (100 %), ${fmtD(dec(w))} è la parte.`,
      `Percentage rate p = W ÷ G: the base value ${g} is the whole (100 %), ${fmtD(dec(w))} is the part.`,
    ),
    solution: [
      t(`p = ${fmtD(dec(w))} : ${g} = ${fmtD(dec(w) / g)} = ${fmtD(answer)} %.`,
        `p = ${fmtD(dec(w))} : ${g} = ${fmtD(dec(w) / g)} = ${fmtD(answer)} %.`,
        `p = ${fmtD(dec(w))} ÷ ${g} = ${fmtD(dec(w) / g)} = ${fmtD(answer)} %.`),
    ],
  };
}

// Grundwert: G aus W und p
function genPercentBase(level: ExerciseLevel, rng: Rng): GenExercise {
  const { p, g, w } = percentSetup(level, rng, true);
  const answer = g;
  const wrongBase = dec(ratDiv(percentOf(p.n, w), rat(p.d)));
  return {
    type: "k6PercentBase", block: "6.3", level,
    params: { pNum: p.n, pDen: p.d, g, wNum: w.n, wDen: w.d },
    prompt: t(
      `${fmtD(dec(w))} € sind ${fmtP(p)} eines Preises. Wie hoch ist der ganze Preis (Grundwert) in €?`,
      `${fmtD(dec(w))} € sono il ${fmtP(p)} di un prezzo. Quanto vale l'intero prezzo (valore base) in €?`,
      `${fmtD(dec(w))} € is ${fmtP(p)} of a price. What is the whole price (base value) in €?`,
    ),
    unit: "€", tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: wrongBase, tag: "percent-base-confused" },
      { value: dec(w) + dec(p), tag: "percent-rate-value" },
      { value: dec(w) - dec(p), tag: "percent-rate-value" },
    ], 0.001),
    defaultTag: "percent-base-confused",
    hint: t(
      `Nicht ${fmtP(p)} von ${fmtD(dec(w))} rechnen! ${fmtD(dec(w))} ist schon der Teil. Erst 1 % finden: ${fmtD(dec(w))} : ${fmtD(dec(p))}, dann mal 100.`,
      `Non calcolare il ${fmtP(p)} di ${fmtD(dec(w))}! ${fmtD(dec(w))} è già la parte. Prima trova l'1 %: ${fmtD(dec(w))} : ${fmtD(dec(p))}, poi per 100.`,
      `Don't calculate ${fmtP(p)} of ${fmtD(dec(w))}! ${fmtD(dec(w))} is already the part. Find 1 % first: ${fmtD(dec(w))} ÷ ${fmtD(dec(p))}, then times 100.`,
    ),
    solution: [
      t(`${fmtP(p)} entsprechen ${fmtD(dec(w))} €, also 1 % = ${fmtD(dec(w) / dec(p))} €.`,
        `Il ${fmtP(p)} corrisponde a ${fmtD(dec(w))} €, quindi 1 % = ${fmtD(dec(w) / dec(p))} €.`,
        `${fmtP(p)} corresponds to ${fmtD(dec(w))} €, so 1 % = ${fmtD(dec(w) / dec(p))} €.`),
      t(`Grundwert (100 %): 100 · ${fmtD(dec(w) / dec(p))} € = ${g} €.`,
        `Valore base (100 %): 100 · ${fmtD(dec(w) / dec(p))} € = ${g} €.`,
        `Base value (100 %): 100 · ${fmtD(dec(w) / dec(p))} € = ${g} €.`),
    ],
  };
}

// Rabatt / Zinsen (1 Jahr): Endbetrag statt nur Prozentwert
function genPercentDiscountInterest(level: ExerciseLevel, rng: Rng): GenExercise {
  const { p, g, w } = percentSetup(level, rng);
  const interest = rng() < 0.5;
  const amount = dec(w);
  const answer = cents(interest ? g + amount : g - amount);
  return {
    type: "k6PercentDiscountInterest", block: "6.3", level,
    params: { pNum: p.n, pDen: p.d, g, interest: interest ? 1 : 0 },
    prompt: t(
      interest
        ? `Du legst ${g} € für ein Jahr an und bekommst ${fmtP(p)} Zinsen. Wie viel Geld hast du nach einem Jahr in €?`
        : `Eine Jacke kostet ${g} €. Im Sale gibt es ${fmtP(p)} Rabatt. Wie viel zahlst du noch in €?`,
      interest
        ? `Investi ${g} € per un anno e ricevi il ${fmtP(p)} di interessi. Quanti soldi hai dopo un anno, in €?`
        : `Una giacca costa ${g} €. Ai saldi c'è uno sconto del ${fmtP(p)}. Quanto paghi ancora, in €?`,
      interest
        ? `You invest ${g} € for one year and get ${fmtP(p)} interest. How much money do you have after one year, in €?`
        : `A jacket costs ${g} €. In the sale there is a ${fmtP(p)} discount. How much do you still pay, in €?`,
    ),
    unit: "€", tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      { value: amount, tag: "percent-rate-value" },
      { value: cents(interest ? g - amount : g + amount), tag: "percent-base-confused" },
      { value: dec(p), tag: "percent-rate-value" },
    ], 0.001),
    defaultTag: "percent-rate-value",
    hint: t(
      interest
        ? "Erst die Zinsen (Prozentwert) ausrechnen, dann zum Kapital addieren — gefragt ist der Endbetrag."
        : "Erst den Rabatt (Prozentwert) ausrechnen, dann vom Preis abziehen — gefragt ist der Endpreis.",
      interest
        ? "Prima calcola gli interessi (valore percentuale), poi sommali al capitale: è chiesto l'importo finale."
        : "Prima calcola lo sconto (valore percentuale), poi toglilo dal prezzo: è chiesto il prezzo finale.",
      interest
        ? "Work out the interest (percentage value) first, then add it to the capital — the final amount is asked for."
        : "Work out the discount (percentage value) first, then subtract it from the price — the final price is asked for.",
    ),
    solution: [
      t(`${interest ? "Zinsen" : "Rabatt"}: ${fmtP(p)} von ${g} € = ${fmtD(amount)} €.`,
        `${interest ? "Interessi" : "Sconto"}: il ${fmtP(p)} di ${g} € = ${fmtD(amount)} €.`,
        `${interest ? "Interest" : "Discount"}: ${fmtP(p)} of ${g} € = ${fmtD(amount)} €.`),
      t(interest
        ? `Endbetrag: ${g} € + ${fmtD(amount)} € = ${fmtD(answer)} €.`
        : `Endpreis: ${g} € − ${fmtD(amount)} € = ${fmtD(answer)} €.`,
      interest
        ? `Importo finale: ${g} € + ${fmtD(amount)} € = ${fmtD(answer)} €.`
        : `Prezzo finale: ${g} € − ${fmtD(amount)} € = ${fmtD(answer)} €.`,
      interest
        ? `Final amount: ${g} € + ${fmtD(amount)} € = ${fmtD(answer)} €.`
        : `Final price: ${g} € − ${fmtD(amount)} € = ${fmtD(answer)} €.`),
    ],
  };
}

// Diagramme lesen + relative Häufigkeit + manipulative Skala
function genPercentDiagram(level: ExerciseLevel, rng: Rng): GenExercise {
  const labels = ["A", "B", "C", "D"];
  if (level === 1) {
    const values = [ri2(rng, 2, 9) * 10, ri2(rng, 2, 9) * 10, ri2(rng, 2, 9) * 10, ri2(rng, 2, 9) * 10];
    const i = ri2(rng, 0, 3);
    let j = ri2(rng, 0, 3);
    if (j === i) j = (j + 1) % 4;
    const answer = Math.abs(values[i] - values[j]);
    return {
      type: "k6PercentDiagram", block: "6.3", level,
      params: { variant: 1, values, i, j },
      prompt: t(
        `Das Säulendiagramm zeigt Verkaufszahlen. Wie groß ist der Unterschied zwischen Säule ${labels[i]} und Säule ${labels[j]}? Lies die Werte an der Skala ab, nicht nur die Säulenlängen.`,
        `Il diagramma a colonne mostra le vendite. Quanto vale la differenza tra la colonna ${labels[i]} e la colonna ${labels[j]}? Leggi i valori sulla scala, non solo le lunghezze.`,
        `The bar chart shows sales figures. How large is the difference between bar ${labels[i]} and bar ${labels[j]}? Read the values from the scale, not just the bar lengths.`,
      ),
      visual: { kind: "bars", items: values.map((v, k) => ({ label: labels[k], value: v })) },
      tolerance: 0.001,
      answer,
      traps: numTraps(answer, [
        { value: values[i] + values[j], tag: "diagram-scale-misread" },
        { value: Math.max(values[i], values[j]), tag: "diagram-scale-misread" },
        { value: answer / 10, tag: "diagram-scale-misread" },
      ], 0.001),
      defaultTag: "diagram-scale-misread",
      hint: t(
        "Jede Säule an der Skala ablesen (hier: Zehnerschritte), dann die Differenz bilden.",
        "Leggi ogni colonna sulla scala (qui: passi da dieci), poi fai la differenza.",
        "Read each bar from the scale (here: steps of ten), then take the difference.",
      ),
      solution: [
        t(`Säule ${labels[i]}: ${values[i]}, Säule ${labels[j]}: ${values[j]}. Unterschied: ${answer}.`,
          `Colonna ${labels[i]}: ${values[i]}, colonna ${labels[j]}: ${values[j]}. Differenza: ${answer}.`,
          `Bar ${labels[i]}: ${values[i]}, bar ${labels[j]}: ${values[j]}. Difference: ${answer}.`),
      ],
    };
  }
  if (level === 2) {
    // relative Häufigkeit aus dem Diagramm
    const [total, p] = pick(rng, [[20, 25], [40, 25], [20, 40], [40, 60], [50, 40], [50, 10]] as const);
    const hit = (total * p) / 100;
    const rest = total - hit;
    const others = [Math.floor(rest / 3), Math.floor(rest / 3), rest - 2 * Math.floor(rest / 3)];
    const values = shuffleArr([hit, ...others], rng);
    const i = values.indexOf(hit);
    return {
      type: "k6PercentDiagram", block: "6.3", level,
      params: { variant: 2, values, i, total },
      prompt: t(
        `Bei einer Umfrage unter ${total} Kindern zeigt das Diagramm die Stimmen für vier Spiele. Wie groß ist die relative Häufigkeit von Spiel ${labels[i]} in %?`,
        `In un sondaggio tra ${total} bambini il diagramma mostra i voti per quattro giochi. Quanto vale la frequenza relativa del gioco ${labels[i]} in %?`,
        `In a survey of ${total} children, the chart shows the votes for four games. What is the relative frequency of game ${labels[i]} in %?`,
      ),
      visual: { kind: "bars", items: values.map((v, k) => ({ label: labels[k], value: v })) },
      unit: "%", tolerance: 0.001,
      answer: p,
      traps: numTraps(p, [
        { value: hit, tag: "percent-rate-value" },
        { value: 100 - p, tag: "percent-base-confused" },
        { value: total - hit, tag: "percent-base-confused" },
      ], 0.001),
      defaultTag: "percent-rate-value",
      hint: t(
        `Relative Häufigkeit = absolute Häufigkeit : Gesamtzahl. Spiel ${labels[i]} hat ${hit} von ${total} Stimmen.`,
        `Frequenza relativa = frequenza assoluta : totale. Il gioco ${labels[i]} ha ${hit} voti su ${total}.`,
        `Relative frequency = absolute frequency ÷ total. Game ${labels[i]} has ${hit} of ${total} votes.`,
      ),
      solution: [
        t(`${hit} : ${total} = ${fmtD(hit / total)} = ${p} %.`,
          `${hit} : ${total} = ${fmtD(hit / total)} = ${p} %.`,
          `${hit} ÷ ${total} = ${fmtD(hit / total)} = ${p} %.`),
      ],
    };
  }
  // Level 3: manipulative Skala (Achse beginnt nicht bei 0)
  const base = pick(rng, [40, 80, 100, 200]);
  const p = pick(rng, [10, 20, 25, 50]);
  const grown = base + (base * p) / 100;
  const axisStart = base - pick(rng, [10, 20]);
  const values = [base, grown];
  return {
    type: "k6PercentDiagram", block: "6.3", level,
    params: { variant: 3, values, axisStart },
    prompt: t(
      `Ein Diagramm zeigt: Letztes Jahr ${base} Mitglieder, dieses Jahr ${grown}. Die Achse beginnt aber erst bei ${axisStart}, dadurch sieht die zweite Säule viel größer aus. Um wie viel Prozent ist die Mitgliederzahl wirklich gestiegen?`,
      `Un diagramma mostra: l'anno scorso ${base} soci, quest'anno ${grown}. Ma l'asse parte da ${axisStart}, così la seconda colonna sembra molto più grande. Di che percentuale è cresciuto davvero il numero di soci?`,
      `A chart shows: last year ${base} members, this year ${grown}. But the axis only starts at ${axisStart}, so the second bar looks much bigger. By what percentage did the membership really grow?`,
    ),
    visual: {
      kind: "bars",
      items: [
        { label: "letztes Jahr", value: base },
        { label: "dieses Jahr", value: grown },
      ],
    },
    unit: "%", tolerance: 0.001,
    answer: p,
    traps: numTraps(p, [
      { value: grown - base, tag: "percent-rate-value" },
      { value: Math.round(((grown - axisStart) / (base - axisStart) - 1) * 100), tag: "diagram-scale-misread" },
      { value: dec(percentRate(rat(grown - base), rat(grown))), tag: "percent-base-confused" },
    ], 0.001),
    defaultTag: "diagram-scale-misread",
    hint: t(
      `Vergiss die Säulenlängen: Zuwachs = ${grown} − ${base}, Grundwert ist der alte Wert ${base}.`,
      `Dimentica le lunghezze delle colonne: aumento = ${grown} − ${base}, il valore base è il vecchio valore ${base}.`,
      `Forget the bar lengths: increase = ${grown} − ${base}, the base value is the old value ${base}.`,
    ),
    solution: [
      t(`Zuwachs: ${grown} − ${base} = ${grown - base}. Prozentsatz: ${grown - base} : ${base} = ${p} %. Die abgeschnittene Achse täuscht nur optisch.`,
        `Aumento: ${grown} − ${base} = ${grown - base}. Percentuale: ${grown - base} : ${base} = ${p} %. L'asse tagliato inganna solo l'occhio.`,
        `Increase: ${grown} − ${base} = ${grown - base}. Percentage: ${grown - base} ÷ ${base} = ${p} %. The cut-off axis only fools the eye.`),
    ],
  };
}

// Interaktion table: Grundwert / Prozentsatz / Prozentwert ergänzen
function genPercentTable(level: ExerciseLevel, rng: Rng): GenExercise {
  const rowCount = level === 1 ? 2 : 3;
  const triples: { g: number; p: number; w: number; blankCol: number }[] = [];
  const used = new Set<string>();
  while (triples.length < rowCount) {
    const g = pick(rng, [40, 50, 80, 100, 120, 200, 250, 400]);
    const p = pick(rng, level === 3 ? [5, 12, 15, 35, 45, 65] : [10, 20, 25, 50, 75]);
    const w = dec(percentOf(p, rat(g)));
    const key = `${g}-${p}`;
    if (used.has(key) || !Number.isInteger(w)) continue;
    used.add(key);
    triples.push({ g, p, w, blankCol: ri2(rng, 0, 2) });
  }
  const rows = triples.map((tr) => {
    const cells: (string | null)[] = [`${tr.g} €`, `${tr.p} %`, `${tr.w} €`];
    cells[tr.blankCol] = null;
    return cells;
  });
  const blanks = triples.map((tr, row) => ({
    row, col: tr.blankCol,
    answer: [tr.g, tr.p, tr.w][tr.blankCol],
    tolerance: 0.001,
  }));
  return {
    type: "k6PercentTable", block: "6.3", level,
    params: {
      gs: triples.map((tr) => tr.g),
      ps: triples.map((tr) => tr.p),
      ws: triples.map((tr) => tr.w),
      blankCols: triples.map((tr) => tr.blankCol),
    },
    prompt: t(
      "Ergänze die Prozenttabelle: In jeder Zeile fehlt ein Wert (Grundwert, Prozentsatz oder Prozentwert).",
      "Completa la tabella delle percentuali: in ogni riga manca un valore (valore base, percentuale o valore percentuale).",
      "Complete the percentage table: each row is missing one value (base value, percentage rate or percentage value).",
    ),
    interaction: {
      kind: "table",
      columns: [
        t("Grundwert G", "Valore base G", "Base value G"),
        t("Prozentsatz p", "Percentuale p", "Percentage rate p"),
        t("Prozentwert W", "Valore percentuale W", "Percentage value W"),
      ],
      rows, blanks,
    },
    answer: blanks.length,
    traps: [],
    defaultTag: "percent-base-confused",
    hint: t(
      "W = p % von G. Fehlt p: W : G. Fehlt G: W ist der Teil, erst 1 % finden, dann mal 100.",
      "W = p % di G. Se manca p: W : G. Se manca G: W è la parte, prima trova l'1 %, poi per 100.",
      "W = p % of G. If p is missing: W ÷ G. If G is missing: W is the part, find 1 % first, then times 100.",
    ),
    solution: triples.map((tr) => t(
      `G = ${tr.g} €, p = ${tr.p} %, W = ${tr.w} € (Probe: ${tr.p} % von ${tr.g} = ${tr.w}).`,
      `G = ${tr.g} €, p = ${tr.p} %, W = ${tr.w} € (verifica: il ${tr.p} % di ${tr.g} = ${tr.w}).`,
      `G = ${tr.g} €, p = ${tr.p} %, W = ${tr.w} € (check: ${tr.p} % of ${tr.g} = ${tr.w}).`,
    )),
  };
}

// Boss 6.3: Sale-Kette — Rabatt, zweiter Rabatt auf reduzierten Preis, Wechselgeld
function genBossSale(level: ExerciseLevel, rng: Rng): GenExercise {
  const price = pick(rng, [80, 100, 120, 150, 200, 240]);
  const p1 = pick(rng, [10, 20, 25, 30, 40]);
  const p2 = pick(rng, [10, 20]);
  const coupon = pick(rng, [5, 10]);
  const afterFirstRat = ratSub(rat(price), percentOf(p1, rat(price)));
  const afterFirst = cents(dec(afterFirstRat));
  const afterSecond = level === 4
    ? cents(dec(ratSub(afterFirstRat, ratDiv(percentOf(p2, afterFirstRat), rat(1)))))
    : level === 3 ? cents(afterFirst - coupon) : afterFirst;
  const bill = [50, 100, 100, 200, 200].find((x) => x > afterSecond) ?? 200;
  const answer = level === 1 ? afterFirst : cents(bill - afterSecond);
  return {
    type: "k6BossSaleChain", block: "6.3", level, ...bossFlag(level),
    params: { price, p1, p2, coupon, bill, ask: level },
    prompt: t(
      `Boss-Sale: Ein Fahrrad kostet ${price} €. Zuerst gibt es ${p1} % Rabatt.${level === 3 ? ` Mit einem Gutschein sparst du danach noch ${coupon} €.` : ""}${level === 4 ? ` Auf den reduzierten Preis gibt es an der Kasse noch einmal ${p2} % Rabatt.` : ""}${level === 1 ? " Wie viel zahlst du in €?" : ` Du zahlst mit einem ${bill}-€-Schein. Wie viel Wechselgeld bekommst du in €?`}`,
      `Saldi Boss: una bicicletta costa ${price} €. Prima c'è uno sconto del ${p1} %.${level === 3 ? ` Con un buono risparmi poi ancora ${coupon} €.` : ""}${level === 4 ? ` Sul prezzo già ridotto, alla cassa c'è un altro sconto del ${p2} %.` : ""}${level === 1 ? " Quanto paghi in €?" : ` Paghi con una banconota da ${bill} €. Quanto resto ricevi, in €?`}`,
      `Boss sale: a bike costs ${price} €. First there is a ${p1} % discount.${level === 3 ? ` A voucher then saves you another ${coupon} €.` : ""}${level === 4 ? ` At the till there is another ${p2} % discount on the reduced price.` : ""}${level === 1 ? " How much do you pay in €?" : ` You pay with a ${bill} € note. How much change do you get in €?`}`,
    ),
    unit: "€", tolerance: 0.001,
    answer,
    traps: numTraps(answer, [
      ...(level === 4 ? [{
        value: cents(bill - (price - dec(percentOf(p1 + p2, rat(price))))),
        tag: "percent-base-confused" as ErrorTag,
      }] : []),
      { value: level === 1 ? dec(percentOf(p1, rat(price))) : cents(bill - price), tag: "percent-rate-value" },
      ...(level >= 2 ? [{ value: afterSecond, tag: "generic" as ErrorTag }] : []),
      ...(level === 3 ? [{ value: cents(bill - afterFirst), tag: "generic" as ErrorTag }] : []),
    ], 0.001),
    defaultTag: "percent-base-confused",
    hint: t(
      level === 4
        ? "Der zweite Rabatt gilt für den schon reduzierten Preis, nicht für den alten: Prozente darf man nicht einfach addieren!"
        : "Erst den Rabatt vom Preis abziehen, dann das Wechselgeld ausrechnen.",
      level === 4
        ? "Il secondo sconto vale sul prezzo già ridotto, non su quello vecchio: le percentuali non si sommano!"
        : "Prima togli lo sconto dal prezzo, poi calcola il resto.",
      level === 4
        ? "The second discount applies to the already reduced price, not the old one: you cannot simply add percentages!"
        : "Subtract the discount from the price first, then work out the change.",
    ),
    solution: [
      t(`Erster Rabatt: ${p1} % von ${price} € = ${fmtD(dec(percentOf(p1, rat(price))))} €. Preis danach: ${fmtD(afterFirst)} €.`,
        `Primo sconto: il ${p1} % di ${price} € = ${fmtD(dec(percentOf(p1, rat(price))))} €. Prezzo dopo: ${fmtD(afterFirst)} €.`,
        `First discount: ${p1} % of ${price} € = ${fmtD(dec(percentOf(p1, rat(price))))} €. Price after: ${fmtD(afterFirst)} €.`),
      ...(level === 4 ? [t(`Zweiter Rabatt: ${p2} % von ${fmtD(afterFirst)} € = ${fmtD(cents(afterFirst - afterSecond))} €. Endpreis: ${fmtD(afterSecond)} €.`,
        `Secondo sconto: il ${p2} % di ${fmtD(afterFirst)} € = ${fmtD(cents(afterFirst - afterSecond))} €. Prezzo finale: ${fmtD(afterSecond)} €.`,
        `Second discount: ${p2} % of ${fmtD(afterFirst)} € = ${fmtD(cents(afterFirst - afterSecond))} €. Final price: ${fmtD(afterSecond)} €.`)] : []),
      ...(level === 3 ? [t(`Minus Gutschein: ${fmtD(afterFirst)} € − ${coupon} € = ${fmtD(afterSecond)} €.`,
        `Meno buono: ${fmtD(afterFirst)} € − ${coupon} € = ${fmtD(afterSecond)} €.`,
        `Minus voucher: ${fmtD(afterFirst)} € − ${coupon} € = ${fmtD(afterSecond)} €.`)] : []),
      ...(level >= 2 ? [t(`Wechselgeld: ${bill} € − ${fmtD(afterSecond)} € = ${fmtD(answer)} €.`,
        `Resto: ${bill} € − ${fmtD(afterSecond)} € = ${fmtD(answer)} €.`,
        `Change: ${bill} € − ${fmtD(afterSecond)} € = ${fmtD(answer)} €.`)] : []),
    ],
  };
}

// Sachaufgabe 6.3: Klassenwahl — relative Häufigkeit / Anzahl aus Prozent
function genSachSurvey(level: ExerciseLevel, rng: Rng): GenExercise {
  const [total, p] = pick(rng, [[20, 25], [40, 25], [20, 40], [40, 60], [50, 40], [50, 60]] as const);
  const hit = (total * p) / 100;
  const rest = total - hit;
  const other = Math.floor(rest / 2);
  const values = [hit, other, rest - other];
  const names = [
    t("Fußball", "calcio", "football"),
    t("Basketball", "basket", "basketball"),
    t("Tischtennis", "ping pong", "table tennis"),
  ];
  const combined = level === 4;
  const askCount = level === 3;
  const combinedP = dec(percentRate(rat(values[0] + values[1]), rat(total)));
  const answer = combined ? combinedP : askCount ? hit : p;
  return {
    type: "k6SachSurveyPercent", block: "6.3", level, sach: true,
    params: { values, total, askCount: askCount ? 1 : 0, combined: combined ? 1 : 0 },
    prompt: t(
      askCount
        ? `In einer Klasse mit ${total} Kindern wählen ${p} % Fußball als Lieblingssport. Wie viele Kinder sind das? (Das Diagramm zeigt die Stimmen.)`
        : combined
        ? `In einer Klasse mit ${total} Kindern stimmen ${values[0]} für Fußball und ${values[1]} für Basketball. Wie groß ist ihr Anteil zusammen in %?`
        : `In einer Klasse mit ${total} Kindern stimmen ${hit} für Fußball als Lieblingssport. Wie groß ist die relative Häufigkeit in %?`,
      askCount
        ? `In una classe con ${total} bambini, il ${p} % sceglie il calcio come sport preferito. Quanti bambini sono? (Il diagramma mostra i voti.)`
        : combined
        ? `In una classe con ${total} bambini, ${values[0]} votano calcio e ${values[1]} basket. Quanto vale la loro quota insieme, in %?`
        : `In una classe con ${total} bambini, ${hit} votano il calcio come sport preferito. Quanto vale la frequenza relativa in %?`,
      askCount
        ? `In a class of ${total} children, ${p} % choose football as their favourite sport. How many children is that? (The chart shows the votes.)`
        : combined
        ? `In a class of ${total} children, ${values[0]} vote for football and ${values[1]} for basketball. What is their share together in %?`
        : `In a class of ${total} children, ${hit} vote for football as their favourite sport. What is the relative frequency in %?`,
    ),
    visual: {
      kind: "bars",
      items: values.map((v, k) => ({ label: names[k].de, value: v })),
    },
    unit: askCount ? undefined : "%", tolerance: 0.001,
    answer,
    traps: numTraps(answer, askCount ? [
      { value: p, tag: "percent-rate-value" },
      { value: total - hit, tag: "percent-base-confused" },
    ] : [
      { value: combined ? values[0] + values[1] : hit, tag: "percent-rate-value" },
      { value: 100 - answer, tag: "percent-base-confused" },
    ], 0.001),
    defaultTag: "percent-rate-value",
    hint: t(
      askCount
        ? `Prozentwert: ${p} % von ${total} Kindern — erst 1 %, dann mal ${p}.`
        : `Relative Häufigkeit = Stimmen : Gesamtzahl (${total}), dann in Prozent umwandeln.`,
      askCount
        ? `Valore percentuale: il ${p} % di ${total} bambini — prima l'1 %, poi per ${p}.`
        : `Frequenza relativa = voti : totale (${total}), poi converti in percentuale.`,
      askCount
        ? `Percentage value: ${p} % of ${total} children — 1 % first, then times ${p}.`
        : `Relative frequency = votes ÷ total (${total}), then convert to percent.`,
    ),
    solution: [
      t(askCount
        ? `${p} % von ${total} = ${hit} Kinder.`
        : combined
        ? `Zusammen ${values[0]} + ${values[1]} = ${values[0] + values[1]} von ${total}: ${values[0] + values[1]} : ${total} = ${fmtD(answer)} %.`
        : `${hit} : ${total} = ${fmtD(hit / total)} = ${p} %.`,
      askCount
        ? `Il ${p} % di ${total} = ${hit} bambini.`
        : combined
        ? `Insieme ${values[0]} + ${values[1]} = ${values[0] + values[1]} su ${total}: ${values[0] + values[1]} : ${total} = ${fmtD(answer)} %.`
        : `${hit} : ${total} = ${fmtD(hit / total)} = ${p} %.`,
      askCount
        ? `${p} % of ${total} = ${hit} children.`
        : combined
        ? `Together ${values[0]} + ${values[1]} = ${values[0] + values[1]} of ${total}: ${values[0] + values[1]} ÷ ${total} = ${fmtD(answer)} %.`
        : `${hit} ÷ ${total} = ${fmtD(hit / total)} = ${p} %.`),
    ],
  };
}

// ============================ Registry ============================

export const defsK6B: ExerciseDef<ExerciseLevel>[] = [
  // 6.1.5 Terme mit rationalen Zahlen
  { type: "k6TermPrecedence", block: "6.1.5",
    name: t("Punkt vor Strich mit Brüchen", "Moltiplicazione prima con le frazioni", "Multiplication first with fractions"),
    generate: genTermPrecedence },
  { type: "k6TermBrackets", block: "6.1.5",
    name: t("Klammern mit Brüchen", "Parentesi con le frazioni", "Brackets with fractions"),
    generate: genTermBrackets },
  { type: "k6Distributive", block: "6.1.5",
    name: t("Distributivgesetz", "Proprietà distributiva", "Distributive law"),
    generate: genDistributive },
  { type: "k6TermEstimate", block: "6.1.5",
    name: t("Überschlag", "Stima", "Estimating"),
    generate: genTermEstimate },
  { type: "k6TermSubstitute", block: "6.1.5",
    name: t("Term einsetzen", "Sostituire nel termine", "Substituting into a term"),
    generate: genTermSubstitute },
  { type: "k6BossRationalTerm", block: "6.1.5", boss: true, maxLevel: 4,
    name: t("Boss: rationaler Term", "Boss: termine razionale", "Boss: rational term"),
    generate: genBossTerm },
  { type: "k6SachRecipeTerm", block: "6.1.5", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Saft fürs Fest", "Problema: succo per la festa", "Word problem: juice for the party"),
    generate: genSachRecipe },
  // 6.2.1 Flächeninhalte
  { type: "k6AreaParallelogram", block: "6.2.1",
    name: t("Fläche Parallelogramm", "Area del parallelogramma", "Area of a parallelogram"),
    generate: genAreaParallelogram },
  { type: "k6AreaTriangle", block: "6.2.1",
    name: t("Fläche Dreieck", "Area del triangolo", "Area of a triangle"),
    generate: genAreaTriangle },
  { type: "k6AreaTrapezoid", block: "6.2.1",
    name: t("Fläche Trapez", "Area del trapezio", "Area of a trapezium"),
    generate: genAreaTrapezoid },
  { type: "k6AreaComposite", block: "6.2.1",
    name: t("Zusammengesetzte Flächen", "Aree composte", "Composite areas"),
    generate: genAreaComposite },
  { type: "k6AreaFormulaMatch", block: "6.2.1",
    name: t("Flächenformeln zuordnen", "Abbina le formule dell'area", "Match the area formulas"),
    generate: genAreaFormulaMatch },
  { type: "k6BossGardenArea", block: "6.2.1", boss: true, maxLevel: 4,
    name: t("Boss: Gartenfläche", "Boss: area del giardino", "Boss: garden area"),
    generate: genBossGarden },
  { type: "k6SachSailArea", block: "6.2.1", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Segel & Fahne", "Problema: vela e bandiera", "Word problem: sail & flag"),
    generate: genSachSail },
  // 6.2.2 Volumen
  { type: "k6VolumeCuboid", block: "6.2.2",
    name: t("Volumen Quader", "Volume del parallelepipedo", "Volume of a cuboid"),
    generate: genVolumeCuboid },
  { type: "k6VolumeCube", block: "6.2.2",
    name: t("Volumen Würfel", "Volume del cubo", "Volume of a cube"),
    generate: genVolumeCube },
  { type: "k6VolumeConvert", block: "6.2.2",
    name: t("Volumeneinheiten umrechnen", "Convertire le unità di volume", "Converting volume units"),
    generate: genVolumeConvert },
  { type: "k6VolumeComposite", block: "6.2.2",
    name: t("Zusammengesetzte Körper", "Solidi composti", "Composite solids"),
    generate: genVolumeComposite },
  { type: "k6VolumeOrder", block: "6.2.2",
    name: t("Volumina ordnen", "Ordina i volumi", "Order the volumes"),
    generate: genVolumeOrder },
  { type: "k6BossAquarium", block: "6.2.2", boss: true, maxLevel: 4,
    name: t("Boss: Aquarium", "Boss: acquario", "Boss: aquarium"),
    generate: genBossAquarium },
  { type: "k6SachRainBarrel", block: "6.2.2", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Regentonne", "Problema: cisterna per la pioggia", "Word problem: rain barrel"),
    generate: genSachRainBarrel },
  // 6.3 Prozentrechnung
  { type: "k6PercentValue", block: "6.3",
    name: t("Prozentwert", "Valore percentuale", "Percentage value"),
    generate: genPercentValue },
  { type: "k6PercentRate", block: "6.3",
    name: t("Prozentsatz", "Percentuale", "Percentage rate"),
    generate: genPercentRate },
  { type: "k6PercentBase", block: "6.3",
    name: t("Grundwert", "Valore base", "Base value"),
    generate: genPercentBase },
  { type: "k6PercentDiscountInterest", block: "6.3",
    name: t("Rabatt & Zinsen", "Sconto e interessi", "Discount & interest"),
    generate: genPercentDiscountInterest },
  { type: "k6PercentDiagram", block: "6.3",
    name: t("Diagramme lesen", "Leggere i diagrammi", "Reading charts"),
    generate: genPercentDiagram },
  { type: "k6PercentTable", block: "6.3",
    name: t("Prozenttabelle", "Tabella delle percentuali", "Percentage table"),
    generate: genPercentTable },
  { type: "k6BossSaleChain", block: "6.3", boss: true, maxLevel: 4,
    name: t("Boss: Sale-Kette", "Boss: catena di sconti", "Boss: sale chain"),
    generate: genBossSale },
  { type: "k6SachSurveyPercent", block: "6.3", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Klassenwahl", "Problema: votazione in classe", "Word problem: class vote"),
    generate: genSachSurvey },
];
