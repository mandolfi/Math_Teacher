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
