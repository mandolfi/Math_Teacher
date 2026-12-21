// Generatori esercizi blocco 5.3.1 — Multiplikation und Division ganzer Zahlen.
// Divisioni sempre esatte; trappole diagnostiche PRD; params verificabili nei test.
import {
  digitSum, divisibleBy, formatDE, primeFactors, ri2, shuffleArr,
  type ErrorTag, type Rng,
} from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, GenExercise } from "../exercise-types.ts";

const fmt = (n: number) => formatDE(n).replace("-", "−");
const par = (n: number) => (n < 0 ? `(−${fmt(-n)})` : fmt(n));
const pick = <T,>(arr: T[], rng: Rng) => arr[ri2(rng, 0, arr.length - 1)];
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶" };
const sup = (e: number) => String(e).split("").map((c) => SUP[c] ?? c).join("");

function traps(list: { value: number; tag: ErrorTag }[], answer: number) {
  const seen = new Set<number>();
  return list.filter((tr) => {
    if (!Number.isFinite(tr.value) || tr.value === answer || seen.has(tr.value)) return false;
    seen.add(tr.value);
    return true;
  });
}

// ---------- mulDivSign: prodotti/quozienti con segni ----------
function genMulDivSign(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const op = rng() < 0.55 ? "·" : ":";
  const max = level === 1 ? 9 : level === 2 ? 15 : 25;
  let a = 0, b = 0, answer = 0;
  if (op === "·") {
    a = ri2(rng, 2, max) * (rng() < 0.7 ? -1 : 1);
    b = ri2(rng, 2, max) * (a < 0 ? (rng() < 0.6 ? -1 : 1) : -1); // almeno un negativo
    answer = a * b;
  } else {
    const qAbs = ri2(rng, 2, max);
    const bAbs = ri2(rng, 2, level === 1 ? 9 : 12);
    const qSign = rng() < 0.5 ? -1 : 1;
    const bSign = rng() < 0.6 ? -1 : 1;
    answer = qAbs * qSign;
    b = bAbs * bSign;
    a = answer * b; // divisione esatta per costruzione
    if (a > 0 && b > 0) { b = -b; a = -a; } // almeno un negativo
  }
  const same = (a < 0) === (b < 0);
  return {
    type: "mulDivSign", block: "5.3.1", level,
    params: { a, b, op },
    prompt: t(
      `Berechne: ${par(a)} ${op} ${par(b)} = ?`,
      `Calcola: ${par(a)} ${op} ${par(b)} = ?`,
      `Calculate: ${par(a)} ${op} ${par(b)} = ?`
    ),
    visual: { kind: "term", expr: `${par(a)} ${op} ${par(b)}` },
    answer,
    traps: traps([
      { value: -answer, tag: "sign-product" },
      { value: op === "·" ? a + b : a - b, tag: "generic" },
      { value: Math.abs(answer) + (answer < 0 ? 1 : -1), tag: "generic" },
    ], answer),
    defaultTag: "sign-product",
    hint: t(
      "Erst die Beträge rechnen, dann das Vorzeichen: gleich → plus, verschieden → minus.",
      "Prima calcola i valori assoluti (Betrag), poi il segno: uguali → più, diversi → meno.",
      "Calculate the Beträge first, then the sign: same → plus, different → minus."
    ),
    solution: [
      t(
        `Beträge: ${fmt(Math.abs(a))} ${op} ${fmt(Math.abs(b))} = ${fmt(Math.abs(answer))}.`,
        `Valori assoluti: ${fmt(Math.abs(a))} ${op} ${fmt(Math.abs(b))} = ${fmt(Math.abs(answer))}.`,
        `Beträge: ${fmt(Math.abs(a))} ${op} ${fmt(Math.abs(b))} = ${fmt(Math.abs(answer))}.`
      ),
      t(
        `${same ? "Gleiche" : "Verschiedene"} Vorzeichen → ${answer >= 0 ? "plus" : "minus"}: ${par(a)} ${op} ${par(b)} = ${fmt(answer)}.`,
        `Segni ${same ? "uguali" : "diversi"} → ${answer >= 0 ? "più" : "meno"}: ${par(a)} ${op} ${par(b)} = ${fmt(answer)}.`,
        `${same ? "Same" : "Different"} signs → ${answer >= 0 ? "plus" : "minus"}: ${par(a)} ${op} ${par(b)} = ${fmt(answer)}.`
      ),
    ],
  };
}

// ---------- columnMulDiv: schriftlich, con Überschlag ----------
function genColumnMulDiv(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const op = rng() < 0.55 ? "·" : ":";
  let a = 0, b = 0, answer = 0, carryTrap = 0;
  if (op === "·") {
    if (level === 1) { a = ri2(rng, 23, 98); b = ri2(rng, 3, 9); }
    else if (level === 2) { a = rng() < 0.5 ? ri2(rng, 123, 987) : ri2(rng, 24, 96); b = a > 100 ? ri2(rng, 3, 9) : ri2(rng, 12, 49); }
    else { a = ri2(rng, 124, 986); b = ri2(rng, 12, 89); }
    answer = a * b;
    if (b < 10) {
      // riporto dimenticato: ogni cifra × b, si scrive solo l'unità del prodotto parziale
      const digits = String(a).split("").map(Number);
      carryTrap = Number(digits.map((d, i) =>
        i === 0 ? String(d * b) : String((d * b) % 10)).join(""));
    } else {
      // spostamento dimenticato: a·(unità) + a·(decina) senza ×10
      carryTrap = a * (b % 10) + a * Math.floor(b / 10);
    }
  } else {
    if (level === 1) { b = ri2(rng, 3, 9); answer = ri2(rng, 24, 98); }
    else if (level === 2) { b = ri2(rng, 3, 9); answer = ri2(rng, 123, 987); }
    else { b = ri2(rng, 12, 49); answer = ri2(rng, 24, 198); }
    a = answer * b; // esatta
    // trappola: una cifra del quoziente sbagliata di 1 (riporto/resto perso)
    carryTrap = answer >= 100 ? answer - 10 : answer + 1;
  }
  const estA = Math.round(a / 10) * 10;
  const est = op === "·" ? estA * b : Math.round(a / b / 10) * 10;
  return {
    type: "columnMulDiv", block: "5.3.1", level,
    params: { a, b, op },
    prompt: t(
      `Berechne schriftlich: ${fmt(a)} ${op} ${fmt(b)} = ? (Mache zuerst einen Überschlag.)`,
      `Calcola in colonna (schriftlich): ${fmt(a)} ${op} ${fmt(b)} = ? (Prima fai una stima, Überschlag.)`,
      `Calculate in columns (schriftlich): ${fmt(a)} ${op} ${fmt(b)} = ? (Make an estimate, Überschlag, first.)`
    ),
    visual: { kind: "column", a, b, op },
    answer,
    traps: traps([
      { value: carryTrap, tag: "column-carry" },
      { value: op === "·" ? answer + 10 * b : answer - 1, tag: "column-carry" },
      { value: est, tag: "generic" },
    ], answer),
    defaultTag: "column-carry",
    hint: t(
      op === "·"
        ? `Überschlag: ${fmt(a)} · ${fmt(b)} ≈ ${fmt(est)}. Dann Stelle für Stelle — Übertrag nie vergessen!`
        : `Überschlag: ${fmt(a)} : ${fmt(b)} ≈ ${fmt(est)}. Dann Stelle für Stelle fragen: Wie oft passt ${fmt(b)} hinein?`,
      op === "·"
        ? `Stima (Überschlag): ${fmt(a)} · ${fmt(b)} ≈ ${fmt(est)}. Poi posizione per posizione — non dimenticare il riporto (Übertrag)!`
        : `Stima (Überschlag): ${fmt(a)} : ${fmt(b)} ≈ ${fmt(est)}. Poi posizione per posizione: quante volte ci sta ${fmt(b)}?`,
      op === "·"
        ? `Estimate (Überschlag): ${fmt(a)} · ${fmt(b)} ≈ ${fmt(est)}. Then place by place — never forget the carry (Übertrag)!`
        : `Estimate (Überschlag): ${fmt(a)} : ${fmt(b)} ≈ ${fmt(est)}. Then place by place: how many times does ${fmt(b)} fit?`
    ),
    solution: [
      t(
        `Überschlag: ${fmt(a)} ${op} ${fmt(b)} ≈ ${fmt(est)}.`,
        `Stima (Überschlag): ${fmt(a)} ${op} ${fmt(b)} ≈ ${fmt(est)}.`,
        `Estimate (Überschlag): ${fmt(a)} ${op} ${fmt(b)} ≈ ${fmt(est)}.`
      ),
      t(
        op === "·"
          ? `Schriftlich Stelle für Stelle mit Übertrag: ${fmt(a)} · ${fmt(b)} = ${fmt(answer)}.`
          : `Schriftlich Stelle für Stelle: ${fmt(a)} : ${fmt(b)} = ${fmt(answer)}. Probe: ${fmt(answer)} · ${fmt(b)} = ${fmt(a)} ✓`,
        op === "·"
          ? `In colonna, posizione per posizione con il riporto: ${fmt(a)} · ${fmt(b)} = ${fmt(answer)}.`
          : `In colonna, posizione per posizione: ${fmt(a)} : ${fmt(b)} = ${fmt(answer)}. Prova (Probe): ${fmt(answer)} · ${fmt(b)} = ${fmt(a)} ✓`,
        op === "·"
          ? `In columns, place by place with the carry: ${fmt(a)} · ${fmt(b)} = ${fmt(answer)}.`
          : `In columns, place by place: ${fmt(a)} : ${fmt(b)} = ${fmt(answer)}. Probe: ${fmt(answer)} · ${fmt(b)} = ${fmt(a)} ✓`
      ),
    ],
  };
}

// ---------- divisibility: Teilbarkeit 2/3/5/10, Quersumme ----------
function genDivisibility(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const variant = rng() < 0.35 ? 1 : 0; // 1 = Quersumme numerica
  const lo = level === 1 ? 24 : level === 2 ? 120 : 1200;
  const hi = level === 1 ? 980 : level === 2 ? 9800 : 98000;
  if (variant === 1) {
    let n = ri2(rng, lo, hi);
    for (let i = 0; i < 50 && digitSum(n) === n % 10; i++) n = ri2(rng, lo, hi);
    const qs = digitSum(n);
    const div3 = divisibleBy(qs, 3);
    return {
      type: "divisibility", block: "5.3.1", level,
      params: { variant, n, d: 3 },
      prompt: t(
        `Berechne die Quersumme von ${fmt(n)}. (Damit prüfst du die Teilbarkeit durch 3.)`,
        `Calcola la Quersumme (somma delle cifre) di ${fmt(n)}. (Così controlli la divisibilità per 3.)`,
        `Calculate the Quersumme (digit sum) of ${fmt(n)}. (That tests divisibility by 3.)`
      ),
      answer: qs,
      traps: traps([
        { value: n % 10, tag: "divisibility-3" }, // solo ultima cifra
        { value: String(n).length, tag: "generic" },
        { value: qs + 1, tag: "generic" },
      ], qs),
      defaultTag: "divisibility-3",
      hint: t(
        "Quersumme heißt: alle Ziffern addieren — nicht nur die letzte anschauen.",
        "Quersumme significa: somma tutte le cifre — non guardare solo l'ultima.",
        "Quersumme means: add all digits — don't just look at the last one."
      ),
      solution: [
        t(
          `${String(n).split("").join(" + ")} = ${qs}.`,
          `${String(n).split("").join(" + ")} = ${qs}.`,
          `${String(n).split("").join(" + ")} = ${qs}.`
        ),
        t(
          `${qs} ist ${div3 ? "" : "nicht "}durch 3 teilbar, also ist ${fmt(n)} ${div3 ? "" : "nicht "}durch 3 teilbar.`,
          `${qs} ${div3 ? "è" : "non è"} divisibile per 3, quindi ${fmt(n)} ${div3 ? "è" : "non è"} divisibile per 3.`,
          `${qs} is ${div3 ? "" : "not "}divisible by 3, so ${fmt(n)} is ${div3 ? "" : "not "}divisible by 3.`
        ),
      ],
    };
  }
  // variante opzioni: quale numero è divisibile per d? (trappola ultima cifra per d=3)
  const d = rng() < 0.5 ? 3 : pick([2, 5, 10], rng);
  const gen = (cond: (n: number) => boolean) => {
    for (let i = 0; i < 500; i++) {
      const n = ri2(rng, lo, hi);
      if (cond(n)) return n;
    }
    return -1;
  };
  const correct = gen((n) => divisibleBy(n, d) && (d !== 3 || ![3, 6, 9].includes(n % 10)));
  // trappola: per d=3 ultima cifra 3/6/9 ma Quersumme non divisibile per 3
  const trapN = d === 3
    ? gen((n) => [3, 6, 9].includes(n % 10) && !divisibleBy(n, 3))
    : gen((n) => !divisibleBy(n, d));
  const others: number[] = [];
  for (let i = 0; i < 500 && others.length < 2; i++) {
    const n = ri2(rng, lo, hi);
    if (!divisibleBy(n, d) && n !== trapN && n !== correct && !others.includes(n)) others.push(n);
  }
  const candidates = shuffleArr([correct, trapN, ...others], rng);
  const answer = candidates.indexOf(correct);
  const rule = d === 3
    ? t("Für die 3 zählt die Quersumme, nicht die letzte Ziffer.", "Per il 3 conta la Quersumme, non l'ultima cifra.", "For 3, the Quersumme counts, not the last digit.")
    : t(`Für die ${d} zählt die letzte Ziffer.`, `Per il ${d} conta l'ultima cifra.`, `For ${d}, the last digit counts.`);
  return {
    type: "divisibility", block: "5.3.1", level,
    params: { variant, d, candidates, correctValue: correct },
    prompt: t(
      `Welche Zahl ist durch ${d} teilbar?`,
      `Quale numero è divisibile per ${d}?`,
      `Which number is divisible by ${d}?`
    ),
    options: candidates.map(fmt),
    answer,
    traps: traps([
      { value: candidates.indexOf(trapN), tag: d === 3 ? "divisibility-3" : "generic" },
    ], answer),
    defaultTag: d === 3 ? "divisibility-3" : "generic",
    hint: rule,
    solution: [
      t(
        d === 3
          ? `Quersumme von ${fmt(correct)}: ${String(correct).split("").join(" + ")} = ${digitSum(correct)} — durch 3 teilbar.`
          : `${fmt(correct)} endet auf ${correct % 10} — durch ${d} teilbar.`,
        d === 3
          ? `Quersumme di ${fmt(correct)}: ${String(correct).split("").join(" + ")} = ${digitSum(correct)} — divisibile per 3.`
          : `${fmt(correct)} finisce con ${correct % 10} — divisibile per ${d}.`,
        d === 3
          ? `Quersumme of ${fmt(correct)}: ${String(correct).split("").join(" + ")} = ${digitSum(correct)} — divisible by 3.`
          : `${fmt(correct)} ends in ${correct % 10} — divisible by ${d}.`
      ),
      t(
        `Probe: ${fmt(correct)} : ${d} = ${fmt(correct / d)}. Die anderen Zahlen gehen nicht glatt auf.`,
        `Prova: ${fmt(correct)} : ${d} = ${fmt(correct / d)}. Gli altri numeri non si dividono esattamente.`,
        `Check: ${fmt(correct)} : ${d} = ${fmt(correct / d)}. The other numbers don't divide exactly.`
      ),
    ],
  };
}

// ---------- primeFactor: Primfaktorzerlegung completa ----------
function genPrimeFactor(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const primes = level === 1 ? [2, 3, 5, 7] : level === 2 ? [2, 3, 5, 7, 11] : [2, 3, 5, 7, 11, 13];
  const maxN = level === 1 ? 120 : level === 2 ? 400 : 1000;
  let factors: number[] = [];
  let n = 1;
  for (let tries = 0; tries < 200; tries++) {
    const k = ri2(rng, 3, level === 1 ? 4 : 5);
    factors = Array.from({ length: k }, () => pick(primes, rng)).sort((x, y) => x - y);
    n = factors.reduce((p, f) => p * f, 1);
    if (n >= 24 && n <= maxN) break;
  }
  factors = primeFactors(n);
  // trappola incompleta: fondi due fattori primi in uno composto (prodotto = n)
  const incomplete = [factors[0] * factors[1], ...factors.slice(2)].sort((x, y) => x - y);
  // distrattori: fattore mancante / fattore sbagliato
  const missing = factors.slice(1);
  const wrong = [...factors.slice(0, -1), factors[factors.length - 1] + 2].sort((x, y) => x - y);
  const fmtF = (fs: number[]) => fs.map(fmt).join(" · ");
  const optionSets = [factors, incomplete, missing, wrong];
  const options = shuffleArr(optionSets.map(fmtF), rng);
  const answer = options.indexOf(fmtF(factors));
  // catena di divisioni per la soluzione
  const chain: string[] = [];
  let rest = n;
  for (const f of factors) { chain.push(`${fmt(rest)} : ${f} = ${fmt(rest / f)}`); rest /= f; }
  return {
    type: "primeFactor", block: "5.3.1", level,
    params: { n, factors, incomplete },
    prompt: t(
      `Welche ist die vollständige Primfaktorzerlegung von ${fmt(n)}?`,
      `Qual è la Primfaktorzerlegung (scomposizione in fattori primi) completa di ${fmt(n)}?`,
      `Which is the complete Primfaktorzerlegung (prime factorisation) of ${fmt(n)}?`
    ),
    options,
    answer,
    traps: traps([
      { value: options.indexOf(fmtF(incomplete)), tag: "prime-factor-incomplete" },
      { value: options.indexOf(fmtF(missing)), tag: "generic" },
    ], answer),
    defaultTag: "prime-factor-incomplete",
    hint: t(
      "Teile immer durch die kleinste Primzahl, die passt (2, 3, 5, 7 …) — bis nur Primzahlen übrig sind. Teilbarkeitsregeln helfen!",
      "Dividi sempre per il più piccolo numero primo che ci sta (2, 3, 5, 7…) — finché restano solo primi. Le regole di divisibilità aiutano!",
      "Always divide by the smallest prime that fits (2, 3, 5, 7 …) — until only primes remain. Divisibility rules help!"
    ),
    solution: [
      t(
        `Schritt für Schritt: ${chain.join(", ")}.`,
        `Passo dopo passo: ${chain.join(", ")}.`,
        `Step by step: ${chain.join(", ")}.`
      ),
      t(
        `${fmt(n)} = ${fmtF(factors)}. Alle Faktoren sind Primzahlen — fertig.`,
        `${fmt(n)} = ${fmtF(factors)}. Tutti i fattori sono primi — finito.`,
        `${fmt(n)} = ${fmtF(factors)}. All factors are prime — done.`
      ),
    ],
  };
}

// ---------- counting: Zählprinzip / Baumdiagramm ----------
const CONTEXTS = [
  {
    items: [t("T-Shirts", "magliette", "T-shirts"), t("Hosen", "pantaloni", "pairs of trousers"), t("Mützen", "cappelli", "hats")],
    what: t("Outfits", "outfit", "outfits"),
  },
  {
    items: [t("Eissorten", "gusti di gelato", "ice-cream flavours"), t("Waffeln", "cialde", "cones"), t("Toppings", "topping", "toppings")],
    what: t("verschiedene Eis", "gelati diversi", "different ice creams"),
  },
  {
    items: [t("Pullover", "maglioni", "jumpers"), t("Röcke", "gonne", "skirts"), t("Schals", "sciarpe", "scarves")],
    what: t("Kombinationen", "combinazioni", "combinations"),
  },
];
function genCounting(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const ctx = pick(CONTEXTS, rng);
  const cats = level === 1 ? 2 : 3;
  let counts: number[] = [];
  for (let tries = 0; tries < 100; tries++) {
    counts = Array.from({ length: cats }, () =>
      ri2(rng, 2, level === 1 ? 6 : level === 2 ? 7 : 9));
    const prod = counts.reduce((p, c) => p * c, 1);
    const sum = counts.reduce((s, c) => s + c, 0);
    if (prod !== sum && prod <= 720) break;
  }
  const answer = counts.reduce((p, c) => p * c, 1);
  const sum = counts.reduce((s, c) => s + c, 0);
  const list = (lang: "de" | "it" | "en") =>
    counts.map((c, i) => `${c} ${ctx.items[i][lang]}`).join(lang === "de" ? ", " : ", ");
  // albero per 2 categorie con poche foglie
  const tree = cats === 2 && answer <= 30
    ? {
        kind: "tree" as const,
        root: {
          label: "Start",
          children: Array.from({ length: counts[0] }, (_, i) => ({
            label: `${String.fromCharCode(65 + i)}`,
            children: Array.from({ length: counts[1] }, (_, j) => ({
              label: `${String.fromCharCode(65 + i)}${j + 1}`,
            })),
          })),
        },
      }
    : undefined;
  return {
    type: "counting", block: "5.3.1", level,
    params: { counts },
    prompt: t(
      `Du hast ${list("de")}. Wie viele ${ctx.what.de} kannst du daraus zusammenstellen? (Zählprinzip!)`,
      `Hai ${list("it")}. Quanti ${ctx.what.it} puoi comporre? (Zählprinzip!)`,
      `You have ${list("en")}. How many ${ctx.what.en} can you put together? (Zählprinzip!)`
    ),
    visual: tree,
    answer,
    traps: traps([
      { value: sum, tag: "counting-principle" },
      { value: counts[0] * counts[1], tag: "generic" },
      { value: answer + counts[0], tag: "generic" },
    ], answer),
    defaultTag: "counting-principle",
    hint: t(
      "Zählprinzip: Für jede erste Wahl gibt es alle zweiten Wahlen — also multiplizieren, nicht addieren. Denk ans Baumdiagramm!",
      "Zählprinzip: per ogni prima scelta ci sono tutte le seconde scelte — quindi moltiplica, non sommare. Pensa al Baumdiagramm!",
      "Zählprinzip: for each first choice there are all the second choices — so multiply, don't add. Think of the Baumdiagramm!"
    ),
    solution: [
      t(
        `Zählprinzip: ${counts.join(" · ")} Möglichkeiten.`,
        `Zählprinzip: ${counts.join(" · ")} possibilità.`,
        `Zählprinzip: ${counts.join(" · ")} possibilities.`
      ),
      t(
        `${counts.join(" · ")} = ${fmt(answer)} ${ctx.what.de}. (Addieren gäbe nur ${sum} — falsch!)`,
        `${counts.join(" · ")} = ${fmt(answer)} ${ctx.what.it}. (Sommando verrebbe solo ${sum} — sbagliato!)`,
        `${counts.join(" · ")} = ${fmt(answer)} ${ctx.what.en}. (Adding would give only ${sum} — wrong!)`
      ),
    ],
  };
}

// ---------- powers: Potenzen, Zehnerpotenzen, Quadratzahlen ----------
function genPowers(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const variant = ri2(rng, 0, 2); // 0 potenza, 1 Zehnerpotenz, 2 quadrato/inverso
  let base = 0, exp = 0, answer = 0, prompt: GenExercise["prompt"], hint: GenExercise["hint"];
  let solution: GenExercise["solution"];
  if (variant === 1) {
    base = 10;
    exp = level === 1 ? ri2(rng, 2, 4) : ri2(rng, 3, 6);
    answer = 10 ** exp;
    prompt = t(
      `Berechne die Zehnerpotenz: 10${sup(exp)} = ?`,
      `Calcola la Zehnerpotenz (potenza di dieci): 10${sup(exp)} = ?`,
      `Calculate the Zehnerpotenz (power of ten): 10${sup(exp)} = ?`
    );
    hint = t(
      "Der Exponent zählt die Nullen: 10² = 100, 10³ = 1.000 …",
      "L'esponente conta gli zeri: 10² = 100, 10³ = 1.000…",
      "The exponent counts the zeros: 10² = 100, 10³ = 1.000 …"
    );
    solution = [
      t(`10${sup(exp)} = ${Array.from({ length: exp }, () => "10").join(" · ")}.`,
        `10${sup(exp)} = ${Array.from({ length: exp }, () => "10").join(" · ")}.`,
        `10${sup(exp)} = ${Array.from({ length: exp }, () => "10").join(" · ")}.`),
      t(`Das ist eine 1 mit ${exp} Nullen: ${fmt(answer)}.`,
        `È un 1 con ${exp} zeri: ${fmt(answer)}.`,
        `That is a 1 with ${exp} zeros: ${fmt(answer)}.`),
    ];
  } else if (variant === 2 && rng() < 0.4) {
    // inverso: quale numero al quadrato dà ...? (quadrati fino a 400)
    base = ri2(rng, level === 1 ? 3 : 11, 20);
    exp = 2;
    const sq = base * base;
    answer = base;
    prompt = t(
      `Welche Zahl ergibt quadriert ${fmt(sq)}? Also: ?² = ${fmt(sq)}`,
      `Quale numero, elevato al quadrato, dà ${fmt(sq)}? Cioè: ?² = ${fmt(sq)}`,
      `Which number squared gives ${fmt(sq)}? That is: ?² = ${fmt(sq)}`
    );
    hint = t(
      "Quadratzahlen bis 20² = 400: 11² = 121, 12² = 144, 13² = 169, 14² = 196, 15² = 225 …",
      "Quadrati fino a 20² = 400: 11² = 121, 12² = 144, 13² = 169, 14² = 196, 15² = 225…",
      "Squares up to 20² = 400: 11² = 121, 12² = 144, 13² = 169, 14² = 196, 15² = 225 …"
    );
    solution = [
      t(`${base}² = ${base} · ${base} = ${fmt(sq)}.`,
        `${base}² = ${base} · ${base} = ${fmt(sq)}.`,
        `${base}² = ${base} · ${base} = ${fmt(sq)}.`),
      t(`Die gesuchte Zahl ist ${base}.`,
        `Il numero cercato è ${base}.`,
        `The number is ${base}.`),
    ];
    return {
      type: "powers", block: "5.3.1", level,
      params: { variant: 3, base, exp, square: sq },
      prompt, answer,
      traps: traps([
        { value: sq / 2, tag: "power-as-multiply" },
        { value: base + 1, tag: "generic" },
        { value: base - 1, tag: "generic" },
      ], answer),
      defaultTag: "power-as-multiply", hint, solution,
    };
  } else if (variant === 2) {
    base = ri2(rng, level === 1 ? 3 : 11, 20);
    exp = 2;
    answer = base * base;
    prompt = t(
      `Berechne die Quadratzahl: ${base}² = ?`,
      `Calcola il quadrato: ${base}² = ?`,
      `Calculate the square: ${base}² = ?`
    );
    hint = t(
      `${base}² heißt ${base} · ${base} — nicht ${base} · 2!`,
      `${base}² significa ${base} · ${base} — non ${base} · 2!`,
      `${base}² means ${base} · ${base} — not ${base} · 2!`
    );
    solution = [
      t(`${base}² = ${base} · ${base}.`, `${base}² = ${base} · ${base}.`, `${base}² = ${base} · ${base}.`),
      t(`${base} · ${base} = ${fmt(answer)}.`, `${base} · ${base} = ${fmt(answer)}.`, `${base} · ${base} = ${fmt(answer)}.`),
    ];
  } else {
    // potenza generale; evita 2² (trappola = risposta)
    do {
      base = pick(level === 1 ? [2, 3, 4, 5] : level === 2 ? [2, 3, 4, 5, 6] : [2, 3, 4, 5, 6, 7], rng);
      exp = level === 1 ? ri2(rng, 2, 3) : ri2(rng, 2, 5);
    } while (base ** exp === base * exp || base ** exp > 100000);
    answer = base ** exp;
    prompt = t(
      `Berechne die Potenz: ${base}${sup(exp)} = ?`,
      `Calcola la potenza (Potenz): ${base}${sup(exp)} = ?`,
      `Calculate the power (Potenz): ${base}${sup(exp)} = ?`
    );
    hint = t(
      `Der Exponent zählt die Faktoren: ${base}${sup(exp)} = ${Array.from({ length: exp }, () => base).join(" · ")} — nicht ${base} · ${exp}!`,
      `L'esponente conta i fattori: ${base}${sup(exp)} = ${Array.from({ length: exp }, () => base).join(" · ")} — non ${base} · ${exp}!`,
      `The exponent counts the factors: ${base}${sup(exp)} = ${Array.from({ length: exp }, () => base).join(" · ")} — not ${base} · ${exp}!`
    );
    solution = [
      t(`${base}${sup(exp)} = ${Array.from({ length: exp }, () => base).join(" · ")}.`,
        `${base}${sup(exp)} = ${Array.from({ length: exp }, () => base).join(" · ")}.`,
        `${base}${sup(exp)} = ${Array.from({ length: exp }, () => base).join(" · ")}.`),
      t(`Ausgerechnet: ${base}${sup(exp)} = ${fmt(answer)} (nicht ${base} · ${exp} = ${base * exp}).`,
        `Calcolato: ${base}${sup(exp)} = ${fmt(answer)} (non ${base} · ${exp} = ${base * exp}).`,
        `Worked out: ${base}${sup(exp)} = ${fmt(answer)} (not ${base} · ${exp} = ${base * exp}).`),
    ];
  }
  return {
    type: "powers", block: "5.3.1", level,
    params: { variant, base, exp },
    prompt, answer,
    traps: traps([
      { value: base * exp, tag: "power-as-multiply" },
      { value: base + exp, tag: "generic" },
      { value: base ** (exp - 1), tag: "generic" },
    ], answer),
    defaultTag: "power-as-multiply", hint, solution,
  };
}

// ---------- equationMulDiv: a·x=b, x:a=b, a:x=b ----------
function genEquationMulDiv(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const form = ri2(rng, 0, 2); // 0: a·x=b, 1: x:a=b, 2: a:x=b
  const max = level === 1 ? 9 : level === 2 ? 15 : 25;
  let a = ri2(rng, 2, max);
  const x = ri2(rng, 2, max) * (level === 3 && form === 0 && rng() < 0.4 ? -1 : 1);
  if (level === 3 && form !== 2 && rng() < 0.3) a = -a;
  if (form === 1) {
    // x:a=b con b intero: scegli b, x = a·b
    const bb = ri2(rng, 2, max) * (x < 0 ? -1 : 1);
    const xx = a * bb;
    return finishEq(level, form, a, bb, xx);
  }
  if (form === 2) { const b = ri2(rng, 2, max); return finishEq(level, form, x * b, b, x); }
  // form 0: a·x=b
  const b = a * x;
  return finishEq(level, form, a, b, x,
    `${par(a)} · x = ${fmt(b)}`, `x = ${fmt(b)} : ${par(a)} = ${fmt(x)}`, `${par(a)} · ${par(x)} = ${fmt(b)}`);
}

function finishEq(
  level: 1 | 2 | 3, form: number, a: number, b: number, x: number,
  eqIn?: string, solveIn?: string, probeIn?: string
): GenExercise {
  let eq = eqIn ?? "", solve = solveIn ?? "", probe = probeIn ?? "";
  if (form === 1) {
    eq = `x : ${par(a)} = ${fmt(b)}`;
    solve = `x = ${fmt(b)} · ${par(a)} = ${fmt(x)}`;
    probe = `${par(x)} : ${par(a)} = ${fmt(b)}`;
  } else if (form === 2) {
    eq = `${fmt(a)} : x = ${fmt(b)}`;
    solve = `x = ${fmt(a)} : ${fmt(b)} = ${fmt(x)}`;
    probe = `${fmt(a)} : ${fmt(x)} = ${fmt(b)}`;
  }
  const trapList: { value: number; tag: ErrorTag }[] =
    form === 2
      ? [
          { value: a * b, tag: "equation-division-inverse" },
          { value: a - b, tag: "generic" },
          { value: a + b, tag: "generic" },
        ]
      : form === 0
        ? [
            { value: a * b, tag: "equation-division-inverse" },
            { value: b - a, tag: "generic" },
            { value: -x, tag: "sign-product" },
          ]
        : [
            { value: b, tag: "generic" },
            { value: a + b, tag: "generic" },
            { value: -x, tag: "sign-product" },
          ];
  return {
    type: "equationMulDiv", block: "5.3.1", level,
    params: { form, a, b, x },
    prompt: t(
      `Löse die Gleichung: ${eq}. Wie groß ist x?`,
      `Risolvi l'equazione (Gleichung): ${eq}. Quanto vale x?`,
      `Solve the equation (Gleichung): ${eq}. What is x?`
    ),
    visual: { kind: "term", expr: eq, highlight: "x" },
    answer: x,
    traps: traps(trapList, x),
    defaultTag: "equation-division-inverse",
    hint: t(
      form === 2
        ? "x ist der Teiler: Wie oft passt x in die erste Zahl? Rechne rückwärts — und mache die Probe!"
        : "Rechne rückwärts: Mal wird zu Geteilt und Geteilt wird zu Mal. Danach Probe machen!",
      form === 2
        ? "x è il divisore: quante volte sta x nel primo numero? Calcola al contrario — e fai la prova (Probe)!"
        : "Calcola al contrario: la moltiplicazione diventa divisione e viceversa. Poi fai la prova (Probe)!",
      form === 2
        ? "x is the divisor: how many times does x fit into the first number? Work backwards — and do the Probe!"
        : "Work backwards: multiplication becomes division and division becomes multiplication. Then do the Probe!"
    ),
    solution: [
      t(`Rückwärts: ${solve}.`, `Al contrario: ${solve}.`, `Backwards: ${solve}.`),
      t(`Probe: ${probe} ✓`, `Prova (Probe): ${probe} ✓`, `Probe: ${probe} ✓`),
    ],
  };
}

export const defs531: ExerciseDef[] = [
  {
    type: "mulDivSign", block: "5.3.1",
    name: t("Vorzeichen bei Mal und Geteilt", "Segni in moltiplicazione e divisione", "Signs in multiplication and division"),
    generate: genMulDivSign,
  },
  {
    type: "columnMulDiv", block: "5.3.1",
    name: t("Schriftlich mal und geteilt", "Moltiplicazione e divisione in colonna", "Column multiplication and division"),
    generate: genColumnMulDiv,
  },
  {
    type: "divisibility", block: "5.3.1",
    name: t("Teilbarkeit und Quersumme", "Divisibilità e Quersumme", "Divisibility and Quersumme"),
    generate: genDivisibility,
  },
  {
    type: "primeFactor", block: "5.3.1",
    name: t("Primfaktorzerlegung", "Scomposizione in fattori primi", "Prime factorisation"),
    generate: genPrimeFactor,
  },
  {
    type: "counting", block: "5.3.1",
    name: t("Zählprinzip und Baumdiagramm", "Zählprinzip e Baumdiagramm", "Zählprinzip and Baumdiagramm"),
    generate: genCounting,
  },
  {
    type: "powers", block: "5.3.1",
    name: t("Potenzen und Quadratzahlen", "Potenze e quadrati", "Powers and squares"),
    generate: genPowers,
  },
  {
    type: "equationMulDiv", block: "5.3.1",
    name: t("Gleichungen mit Mal und Geteilt", "Equazioni con moltiplicazione e divisione", "Equations with multiplication and division"),
    generate: genEquationMulDiv,
  },
];

