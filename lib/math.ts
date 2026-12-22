// Motore matematico puro (nessuna dipendenza da React): generazione esercizi
// verificati, diagnosi dell'errore specifico, funzioni di base del blocco 5.1.1.
// Testato in tests/math.test.ts con `npm test`.

export type ExerciseType =
  | "placeValue" // valore posizionale / lettura numeri grandi
  | "rounding" // Runden
  | "compare" // confronto interi (scegli il maggiore)
  | "betrag" // Betrag
  | "numberLine" // posizione su retta con scala data
  | "order"; // ordinamento interi (scegli la serie corretta)

export type ErrorTag =
  | "negative-order" // "-8 > -3 perché 8 > 3"
  | "betrag-confusion" // confonde Betrag e numero
  | "rounding-place" // arrotonda alla cifra sbagliata
  | "rounding-direction" // cifra giusta, direzione sbagliata
  | "scale" // scala della retta letta male
  | "place-value" // valore posizionale
  // fase 2 — tassonomia PRD per blocco
  | "sign-subtract-negative" // 5.1.2: "− (−5)" trattato come −5
  | "sign-bracket" // 5.1.2/5.3.2: segno perso nelle parentesi
  | "equation-inverse" // 5.1.2: a−x=b risolta come x=a+b
  | "column-carry" // 5.1.2/5.3.1: riporto/prestito in colonna
  | "coordinate-swap" // 5.2: (y,x) invece di (x,y)
  | "angle-scale" // 5.2: scala sbagliata del Geodreieck (supplementare)
  | "quadrilateral-inclusion" // 5.2: "ogni rettangolo è un quadrato"
  | "parallel-perpendicular" // 5.2: parallel/senkrecht confusi, Abstand non perpendicolare
  | "divisibility-3" // 5.3.1: divisibilità per 3 come "ultima cifra"
  | "sign-product" // 5.3.1: segno del prodotto/quoziente con negativi
  | "equation-division-inverse" // 5.3.1: a:x=b risolta come x=a·b
  | "power-as-multiply" // 5.3.1: potenza letta come base×esponente
  | "prime-factor-incomplete" // 5.3.1: scomposizione fermata a fattori non primi
  | "counting-principle" // 5.3.1: Zählprinzip — somma invece di prodotto
  | "precedence-left-right" // 5.3.2: calcolo strettamente da sinistra a destra
  | "distribute-minus" // 5.3.2: meno distribuito solo sul primo termine
  | "unit-factor" // 5.4.1: conversione con fattore 10 invece di 100/1000
  | "time-base100" // 5.4.1: 1,5 h = 1 h 50 min
  | "dreisatz-inverse" // 5.4.1: Dreisatz impostato al contrario
  | "scale-factor" // 5.4.1: Maßstab applicato al contrario
  | "area-perimeter" // 5.4.2: Umfang vs Flächeninhalt
  | "area-unit-factor" // 5.4.2: 1 m² = 100 cm² (fattore lineare)
  | "cuboid-double-count" // 5.4.2: facce contate due volte / dimenticate
  // fase 5 — Klasse 6
  | "fraction-part-whole" // 6.1.1: Zähler/Nenner scambiati, Anteil vs Ganzes
  | "fraction-expand-only-one" // 6.1.1: Erweitern/Kürzen solo Zähler o solo Nenner
  | "fraction-compare-denominator" // 6.1.1: denominatore più grande = frazione più grande
  | "decimal-place-shift" // 6.1.2: virgola/posizione decimale sbagliata
  | "fraction-add-denominators" // 6.1.3: addizionare anche i denominatori
  | "fraction-common-denominator" // 6.1.3: denominatore comune sbagliato
  | "fraction-multiply-cross" // 6.1.4: moltiplicare incrociato invece che dritto
  | "fraction-divide-no-reciprocal" // 6.1.4: dividere senza Kehrwert
  | "rational-sign" // 6.1.3-6.1.5: segno con razionali negativi
  | "term-precedence-rational" // 6.1.5: Punkt vor Strich con frazioni
  | "area-formula-half" // 6.2.1: /2 dimenticato (Dreieck/Trapez) o in più (Parallelogramm)
  | "area-height-slant" // 6.2.1: lato obliquo invece dell'altezza
  | "volume-unit-factor" // 6.2.2: fattore 10/100 invece di 1000
  | "volume-surface-mix" // 6.2.2: Volumen vs Oberfläche
  | "percent-base-confused" // 6.3: Grundwert/Prozentwert confusi
  | "percent-rate-value" // 6.3: Prozentsatz invece del Prozentwert
  | "diagram-scale-misread" // 6.3: scala del diagramma letta male/manipolata
  | "generic";

export interface Exercise {
  type: ExerciseType;
  level: 1 | 2 | 3;
  /** parametri numerici per costruire il testo nelle 3 lingue */
  params: Record<string, number | number[]>;
  /** risposta numerica (per order/compare: indice dell'opzione giusta) */
  answer: number;
  /** opzioni per esercizi a scelta; assente = input numerico */
  options?: (number | number[])[];
  /** valori sbagliati "tipici" -> diagnosi */
  traps: { value: number; tag: ErrorTag }[];
}

export type Rng = () => number;

/** RNG deterministico per i test (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ri = (rng: Rng, min: number, max: number) =>
  min + Math.floor(rng() * (max - min + 1));

export const betrag = (n: number) => Math.abs(n);

/** Arrotonda n al multiplo di `place` (10, 100, 1000...), regola tedesca: ab 5 aufrunden. */
export function roundTo(n: number, place: number): number {
  return Math.round(n / place) * place;
}

/** Valore della cifra in posizione `pos` (0 = unità) di n, es. digitValue(4721,2)=700. */
export function digitValue(n: number, pos: number): number {
  const d = Math.floor(Math.abs(n) / 10 ** pos) % 10;
  return d * 10 ** pos;
}

export function digitAt(n: number, pos: number): number {
  return Math.floor(Math.abs(n) / 10 ** pos) % 10;
}

/** Posizione x (0..1) di un valore su una retta da min a max. */
export function linePosition(value: number, min: number, max: number): number {
  return (value - min) / (max - min);
}

/** Valore più vicino a una posizione x (0..1), agganciato al passo `step`. */
export function valueAtPosition(x: number, min: number, max: number, step: number): number {
  const raw = min + x * (max - min);
  const snapped = Math.round((raw - min) / step) * step + min;
  return Math.min(max, Math.max(min, snapped));
}

/** Formato tedesco: punto per le migliaia. 1234567 -> "1.234.567" */
export function formatDE(n: number): string {
  return n.toLocaleString("de-DE");
}

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function genPlaceValue(level: 1 | 2 | 3, rng: Rng): Exercise {
  const digits = level === 1 ? 4 : level === 2 ? 6 : 7;
  let n = ri(rng, 1, 9);
  for (let i = 1; i < digits; i++) n = n * 10 + ri(rng, 0, 9);
  // posizione con cifra diversa da 0 e diversa dalle unità quando possibile
  let pos = ri(rng, 1, digits - 1);
  for (let tries = 0; tries < 20 && digitAt(n, pos) === 0; tries++) pos = ri(rng, 1, digits - 1);
  const answer = digitValue(n, pos);
  const digit = digitAt(n, pos);
  return {
    type: "placeValue", level,
    params: { n, pos, digit },
    answer,
    traps: [
      { value: digit, tag: "place-value" as ErrorTag }, // risponde solo la cifra
      { value: digitValue(n, pos - 1), tag: "place-value" as ErrorTag }, // una posizione più a destra
      { value: digitValue(n, Math.min(pos + 1, digits - 1)), tag: "place-value" as ErrorTag },
    ].filter((t) => t.value !== answer),
  };
}

function genRounding(level: 1 | 2 | 3, rng: Rng): Exercise {
  const places = level === 1 ? [10, 100] : level === 2 ? [100, 1000] : [1000, 10000];
  const place = places[ri(rng, 0, places.length - 1)];
  // n con cifra decisiva mai 0, così l'arrotondamento cambia davvero il numero
  let n = ri(rng, place * 2, place * 90);
  if (digitAt(n, Math.log10(place) - 1) === 0) n += place / 10 * ri(rng, 1, 9);
  const answer = roundTo(n, place);
  const wrongPlace = roundTo(n, place * 10);
  const wrongPlace2 = roundTo(n, place / 10);
  const wrongDir = answer === Math.floor(n / place) * place
    ? answer + place : answer - place;
  return {
    type: "rounding", level,
    params: { n, place },
    answer,
    traps: [
      { value: wrongPlace, tag: "rounding-place" as ErrorTag },
      { value: wrongPlace2, tag: "rounding-place" as ErrorTag },
      { value: wrongDir, tag: "rounding-direction" as ErrorTag },
      { value: n, tag: "rounding-place" as ErrorTag },
    ].filter((t) => t.value !== answer),
  };
}

function genCompare(level: 1 | 2 | 3, rng: Rng): Exercise {
  const range = level === 1 ? 10 : level === 2 ? 30 : 120;
  let a = -ri(rng, 1, range);
  let b = -ri(rng, 1, range);
  if (level === 3 && rng() < 0.5) b = ri(rng, 0, range); // misto segno
  if (a === b) b -= 1;
  const options = shuffle([a, b], rng);
  return {
    type: "compare", level,
    params: { a, b },
    options,
    answer: options.indexOf(Math.max(a, b)),
    traps: [],
  };
}

function genBetrag(level: 1 | 2 | 3, rng: Rng): Exercise {
  const range = level === 1 ? 12 : level === 2 ? 60 : 400;
  const n = -ri(rng, 1, range);
  // variante: "quale numero ha Betrag k ed è negativo?" quando level>=2
  const inverse = level >= 2 && rng() < 0.5;
  if (inverse) {
    return {
      type: "betrag", level,
      params: { n: betrag(n), inverse: 1 },
      answer: n,
      traps: [{ value: betrag(n), tag: "betrag-confusion" as ErrorTag }],
    };
  }
  return {
    type: "betrag", level,
    params: { n, inverse: 0 },
    answer: betrag(n),
    traps: [
      { value: n, tag: "betrag-confusion" as ErrorTag }, // risponde il numero stesso
      { value: n - 1, tag: "generic" as ErrorTag },
    ],
  };
}

function genNumberLine(level: 1 | 2 | 3, rng: Rng): Exercise {
  const configs = [
    { min: -10, max: 10, step: 1 },
    { min: -20, max: 20, step: 2 },
    { min: -50, max: 50, step: 5 },
    { min: 0, max: 1000, step: 100 },
    { min: -100, max: 100, step: 10 },
  ];
  const cfg = level === 1 ? configs[ri(rng, 0, 1)] : level === 2 ? configs[ri(rng, 1, 3)] : configs[ri(rng, 2, 4)];
  const ticks = Math.round((cfg.max - cfg.min) / cfg.step);
  const k = ri(rng, 1, ticks - 1);
  const value = cfg.min + k * cfg.step;
  // trappole: conta i segni partendo da 0 ignorando min; usa step sbagliato
  const traps = [
    { value: k * cfg.step, tag: "scale" as ErrorTag },
    { value: value + cfg.step, tag: "scale" as ErrorTag },
    { value: value - cfg.step, tag: "scale" as ErrorTag },
    { value: k, tag: "scale" as ErrorTag },
  ].filter((t) => t.value !== value);
  return {
    type: "numberLine", level,
    params: { min: cfg.min, max: cfg.max, step: cfg.step, k },
    answer: value,
    traps,
  };
}

function genOrder(level: 1 | 2 | 3, rng: Rng): Exercise {
  const range = level === 1 ? 9 : level === 2 ? 25 : 90;
  const count = level === 1 ? 4 : 5;
  const set = new Set<number>();
  while (set.size < count) {
    const v = ri(rng, -range, range);
    if (v !== 0) set.add(v);
  }
  const nums = [...set];
  const correct = [...nums].sort((x, y) => x - y);
  // distrattori: ordina per Betrag; ordina i negativi "al contrario"
  const byBetrag = [...nums].sort((x, y) => betrag(x) - betrag(y));
  const negReversed = [...nums].sort((x, y) => {
    if (x < 0 && y < 0) return y - x;
    return x - y;
  });
  const descending = [...correct].reverse();
  const seen = new Set<string>();
  const options: number[][] = [];
  for (const o of [correct, byBetrag, negReversed, descending]) {
    const key = o.join(",");
    if (!seen.has(key)) { seen.add(key); options.push(o); }
  }
  const shuffled = shuffle(options, rng);
  return {
    type: "order", level,
    params: { nums },
    options: shuffled,
    answer: shuffled.findIndex((o) => o.join(",") === correct.join(",")),
    traps: [],
  };
}

const GENERATORS: Record<ExerciseType, (l: 1 | 2 | 3, r: Rng) => Exercise> = {
  placeValue: genPlaceValue,
  rounding: genRounding,
  compare: genCompare,
  betrag: genBetrag,
  numberLine: genNumberLine,
  order: genOrder,
};

export const EXERCISE_TYPES = Object.keys(GENERATORS) as ExerciseType[];

export function generateExercise(type: ExerciseType, level: 1 | 2 | 3, rng: Rng = Math.random): Exercise {
  return GENERATORS[type](level, rng);
}

/** Diagnosi: quale errore tipico spiega la risposta sbagliata? */
export function diagnose(ex: Exercise, given: number): ErrorTag {
  if (given === ex.answer) return "generic";
  // scelte: compare/order — l'errore è quasi sempre l'ordine dei negativi
  if (ex.type === "compare" || ex.type === "order") return "negative-order";
  const trap = ex.traps.find((t) => t.value === given);
  if (trap) return trap.tag;
  if (ex.type === "betrag") return "betrag-confusion";
  if (ex.type === "rounding") return "rounding-place";
  if (ex.type === "numberLine") return "scale";
  if (ex.type === "placeValue") return "place-value";
  return "generic";
}

/** Verifica indipendente della soluzione (usata dai test e come rete di sicurezza). */
export function verifyExercise(ex: Exercise): boolean {
  const p = ex.params;
  switch (ex.type) {
    case "placeValue":
      return ex.answer === digitValue(p.n as number, p.pos as number) && ex.answer > 0;
    case "rounding": {
      const n = p.n as number, place = p.place as number;
      return ex.answer % place === 0 && Math.abs(ex.answer - n) <= place / 2
        && ex.answer === roundTo(n, place);
    }
    case "compare": {
      const opts = ex.options as number[];
      return opts[ex.answer] === Math.max(...opts) && opts[0] !== opts[1];
    }
    case "betrag":
      return p.inverse === 1
        ? betrag(ex.answer) === (p.n as number) && ex.answer < 0
        : ex.answer === betrag(p.n as number);
    case "numberLine": {
      const { min, max, step, k } = p as Record<string, number>;
      return ex.answer === min + k * step && ex.answer > min && ex.answer < max;
    }
    case "order": {
      const opts = ex.options as number[][];
      const chosen = opts[ex.answer];
      const sorted = [...chosen].sort((x, y) => x - y);
      return chosen.join(",") === sorted.join(",")
        && new Set(opts.map((o) => o.join(","))).size === opts.length;
    }
  }
}

// ---------- helper fase 2 (puri, testati) ----------
export const ri2 = ri;
export function shuffleArr<T>(arr: T[], rng: Rng): T[] { return shuffle(arr, rng); }

export function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a;
}
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
/** Fattori primi con molteplicità, es. primeFactors(60)=[2,2,3,5]. */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  let x = Math.abs(n);
  for (let d = 2; d * d <= x; d++) while (x % d === 0) { out.push(d); x /= d; }
  if (x > 1) out.push(x);
  return out;
}
export function digitSum(n: number): number {
  return String(Math.abs(n)).split("").reduce((s, c) => s + Number(c), 0);
}
export const divisibleBy = (n: number, d: number) => n % d === 0;

/** Formato decimale tedesco: 1234.5 -> "1.234,5"; trim zeri finali. */
export function formatDecimalDE(n: number, maxFrac = 3): string {
  const s = n.toLocaleString("de-DE", { maximumFractionDigits: maxFrac });
  return s;
}
/**
 * Parsing input tedesco: "1.234,5" / "-3,5" / "−3,5" (meno tipografico) /
 * "+42" / ",5" -> number (NaN se invalido: doppia virgola, virgola finale,
 * lettere, segno in mezzo). Il punto è solo separatore delle migliaia.
 */
export function parseGermanNumber(input: string): number {
  // Fase 5: frazioni "3/4", "-5/6" e gemischte Zahlen "1 1/2" (esatte a/b).
  const frac = input.trim().replace(/−/g, "-")
    .match(/^([+-]?\d+)\s+(\d+)\/(\d+)$|^([+-]?\d+)\/(\d+)$/);
  if (frac) {
    if (frac[1] !== undefined) {
      const whole = Number(frac[1]), n = Number(frac[2]), d = Number(frac[3]);
      if (d === 0) return NaN;
      return whole + (whole < 0 ? -n / d : n / d);
    }
    const n = Number(frac[4]), d = Number(frac[5]);
    return d === 0 ? NaN : n / d;
  }
  const cleaned = input.trim().replace(/\s/g, "").replace(/−/g, "-");
  if (!/^[+-]?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(cleaned)
    && !/^[+-]?,\d+$/.test(cleaned)) return NaN;
  return Number(cleaned.replace(/\./g, "").replace(",", "."));
}

export type MathKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
  | "minus" | "comma" | "slash" | "backspace" | "clear";

/**
 * Tastiera matematica (fase 4, pura): applica un tasto al testo corrente.
 * Niente doppia virgola, niente zeri iniziali infiniti, minus fa toggle
 * del segno. Il risultato resta sempre editabile anche da tastiera fisica.
 */
export function applyMathKey(input: string, key: MathKey): string {
  if (key === "clear") return "";
  if (key === "backspace") return input.slice(0, -1);
  if (key === "minus") {
    if (input.startsWith("-") || input.startsWith("−")) return input.slice(1);
    return "-" + input;
  }
  if (key === "slash") {
    if (input.includes("/") || input.includes(",") || input === "" || input === "-") return input;
    return input + "/";
  }
  if (key === "comma") {
    if (input.includes(",")) return input;
    if (input === "" ) return "0,";
    if (input === "-") return "-0,";
    return input + ",";
  }
  // cifra
  if (input === "0") return key;
  if (input === "-0") return "-" + key;
  if (input.replace(/[^0-9]/g, "").length >= 12) return input;
  return input + key;
}

export const rectArea = (w: number, h: number) => w * h;
export const rectPerimeter = (w: number, h: number) => 2 * (w + h);
export const cuboidSurface = (a: number, b: number, c: number) => 2 * (a * b + a * c + b * c);
export const cuboidVolume = (a: number, b: number, c: number) => a * b * c;

/** Conversioni unità: fattori verso unità base. */
export const UNIT_FACTORS: Record<string, Record<string, number>> = {
  length: { mm: 0.001, cm: 0.01, dm: 0.1, m: 1, km: 1000 },
  mass: { mg: 0.001, g: 1, kg: 1000, t: 1_000_000 },
  money: { ct: 0.01, "€": 1 },
  time: { s: 1, min: 60, h: 3600, d: 86400 },
  area: { "mm²": 0.000001, "cm²": 0.0001, "dm²": 0.01, "m²": 1, a: 100, ha: 10000, "km²": 1_000_000 },
};
export function convertUnit(value: number, kind: string, from: string, to: string): number {
  const table = UNIT_FACTORS[kind];
  return (value * table[from]) / table[to];
}
/** Dreisatz proporzionale: a -> b, c -> ? */
export const dreisatz = (a: number, b: number, c: number) => (b / a) * c;
/** Maßstab 1:k — da carta a realtà (stessa unità) e viceversa. */
export const scaleToReal = (mapValue: number, k: number) => mapValue * k;
export const scaleToMap = (realValue: number, k: number) => realValue / k;

/** Angolo (gradi 0..180) in B del triangolo A-B-C. */
export function angleAt(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  const v1 = [ax - bx, ay - by], v2 = [cx - bx, cy - by];
  const dot = v1[0] * v2[0] + v1[1] * v2[1];
  const m = Math.hypot(...v1) * Math.hypot(...v2);
  return (Math.acos(Math.min(1, Math.max(-1, dot / m))) * 180) / Math.PI;
}
export const distance = (ax: number, ay: number, bx: number, by: number) =>
  Math.hypot(bx - ax, by - ay);

/** Valuta un termine con + − · : parentesi (numeri interi/decimali con punto). */
export function evalTerm(expr: string): number {
  const tokens = expr.replace(/−/g, "-").replace(/×/g, "·").match(/\d+(?:\.\d+)?|[+\-·:()]/g);
  if (!tokens) return NaN;
  const toks: string[] = tokens;
  let pos = 0;
  const peek = () => toks[pos];
  function parseExpr(): number {
    let v = parseTerm();
    while (peek() === "+" || peek() === "-") { const op = toks[pos++]; const r = parseTerm(); v = op === "+" ? v + r : v - r; }
    return v;
  }
  function parseTerm(): number {
    let v = parseFactor();
    while (peek() === "·" || peek() === ":") { const op = toks[pos++]; const r = parseFactor(); v = op === "·" ? v * r : v / r; }
    return v;
  }
  function parseFactor(): number {
    if (peek() === "-") { pos++; return -parseFactor(); }
    if (peek() === "+") { pos++; return parseFactor(); }
    if (peek() === "(") { pos++; const v = parseExpr(); if (peek() === ")") pos++; return v; }
    return Number(toks[pos++]);
  }
  const v = parseExpr();
  return pos === toks.length ? v : NaN;
}
