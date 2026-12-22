// Grundschule Klasse 1 (6–7 anni): contenuti e helper puri, senza React.
// Binario separato dal Gymnasium: quasi niente testo, tutto per immagini e
// audio (TTS tedesco nel componente). Le parole esempio sono tedesche e
// iniziano davvero con la lettera mostrata (verificato nei test).

export interface LetterItem {
  letter: string;
  word: string; // parola esempio tedesca, inizia con `letter`
  emoji: string;
  kind: "ding" | "tier" | "farbe";
}

export const LETTERS: LetterItem[] = [
  { letter: "A", word: "Apfel", emoji: "🍎", kind: "ding" },
  { letter: "B", word: "Bär", emoji: "🐻", kind: "tier" },
  { letter: "C", word: "Clown", emoji: "🤡", kind: "ding" },
  { letter: "D", word: "Drache", emoji: "🐉", kind: "tier" },
  { letter: "E", word: "Elefant", emoji: "🐘", kind: "tier" },
  { letter: "F", word: "Fisch", emoji: "🐟", kind: "tier" },
  { letter: "G", word: "Giraffe", emoji: "🦒", kind: "tier" },
  { letter: "H", word: "Hund", emoji: "🐶", kind: "tier" },
  { letter: "I", word: "Igel", emoji: "🦔", kind: "tier" },
  { letter: "J", word: "Jacke", emoji: "🧥", kind: "ding" },
  { letter: "K", word: "Katze", emoji: "🐱", kind: "tier" },
  { letter: "L", word: "Löwe", emoji: "🦁", kind: "tier" },
  { letter: "M", word: "Maus", emoji: "🐭", kind: "tier" },
  { letter: "N", word: "Nase", emoji: "👃", kind: "ding" },
  { letter: "O", word: "Oma", emoji: "👵", kind: "ding" },
  { letter: "P", word: "Pferd", emoji: "🐴", kind: "tier" },
  { letter: "Q", word: "Qualle", emoji: "🪼", kind: "tier" },
  { letter: "R", word: "Rot", emoji: "🔴", kind: "farbe" },
  { letter: "S", word: "Sonne", emoji: "☀️", kind: "ding" },
  { letter: "T", word: "Tiger", emoji: "🐯", kind: "tier" },
  { letter: "U", word: "Uhu", emoji: "🦉", kind: "tier" },
  { letter: "V", word: "Vogel", emoji: "🐦", kind: "tier" },
  { letter: "W", word: "Wal", emoji: "🐳", kind: "tier" },
  { letter: "X", word: "Xylophon", emoji: "🎼", kind: "ding" },
  { letter: "Y", word: "Yoyo", emoji: "🪀", kind: "ding" },
  { letter: "Z", word: "Zebra", emoji: "🦓", kind: "tier" },
];

export interface ColorItem { id: string; name: string; hex: string; emoji: string }
export const COLORS: ColorItem[] = [
  { id: "rot", name: "Rot", hex: "#e53935", emoji: "🔴" },
  { id: "blau", name: "Blau", hex: "#1e88e5", emoji: "🔵" },
  { id: "gelb", name: "Gelb", hex: "#fdd835", emoji: "🟡" },
  { id: "gruen", name: "Grün", hex: "#43a047", emoji: "🟢" },
  { id: "orange", name: "Orange", hex: "#fb8c00", emoji: "🟠" },
  { id: "lila", name: "Lila", hex: "#8e24aa", emoji: "🟣" },
  { id: "rosa", name: "Rosa", hex: "#ec407a", emoji: "🌸" },
  { id: "braun", name: "Braun", hex: "#6d4c41", emoji: "🟤" },
  { id: "schwarz", name: "Schwarz", hex: "#212121", emoji: "⚫" },
  { id: "weiss", name: "Weiß", hex: "#ffffff", emoji: "⚪" },
];

export interface AnimalItem { id: string; name: string; emoji: string }
export const ANIMALS: AnimalItem[] = [
  { id: "hund", name: "Hund", emoji: "🐶" },
  { id: "katze", name: "Katze", emoji: "🐱" },
  { id: "baer", name: "Bär", emoji: "🐻" },
  { id: "elefant", name: "Elefant", emoji: "🐘" },
  { id: "frosch", name: "Frosch", emoji: "🐸" },
  { id: "vogel", name: "Vogel", emoji: "🐦" },
  { id: "fisch", name: "Fisch", emoji: "🐟" },
  { id: "pferd", name: "Pferd", emoji: "🐴" },
  { id: "maus", name: "Maus", emoji: "🐭" },
  { id: "loewe", name: "Löwe", emoji: "🦁" },
  { id: "affe", name: "Affe", emoji: "🐵" },
  { id: "ente", name: "Ente", emoji: "🦆" },
];

export interface ShapeItem { id: string; name: string; symbol: string }
export const SHAPES: ShapeItem[] = [
  { id: "kreis", name: "Kreis", symbol: "●" },
  { id: "quadrat", name: "Quadrat", symbol: "■" },
  { id: "dreieck", name: "Dreieck", symbol: "▲" },
  { id: "rechteck", name: "Rechteck", symbol: "▬" },
  { id: "stern", name: "Stern", symbol: "★" },
  { id: "herz", name: "Herz", symbol: "♥" },
];

export interface NumberItem { value: number; word: string }
export const NUMBERS: NumberItem[] = [
  { value: 1, word: "eins" }, { value: 2, word: "zwei" }, { value: 3, word: "drei" },
  { value: 4, word: "vier" }, { value: 5, word: "fünf" }, { value: 6, word: "sechs" },
  { value: 7, word: "sieben" }, { value: 8, word: "acht" }, { value: 9, word: "neun" },
  { value: 10, word: "zehn" },
];

/** Oggetti grandi e contabili per Mathe Zählen. */
export const COUNTABLES: { id: string; name: string; emoji: string }[] = [
  { id: "apfel", name: "Äpfel", emoji: "🍎" },
  { id: "stern", name: "Sterne", emoji: "⭐" },
  { id: "ball", name: "Bälle", emoji: "⚽" },
  { id: "blume", name: "Blumen", emoji: "🌸" },
  { id: "fisch", name: "Fische", emoji: "🐟" },
  { id: "auto", name: "Autos", emoji: "🚗" },
  { id: "schmetterling", name: "Schmetterlinge", emoji: "🦋" },
  { id: "erdbeere", name: "Erdbeeren", emoji: "🍓" },
];

// ---- HSU (Heimat- und Sachunterricht) ----

export interface SeasonItem {
  id: string; name: string; emoji: string;
  /** Cosa appartiene a questa stagione (risposta giusta). */
  match: { label: string; emoji: string };
}
export const SEASONS: SeasonItem[] = [
  { id: "fruehling", name: "Frühling", emoji: "🌷", match: { label: "Blume", emoji: "🌸" } },
  { id: "sommer", name: "Sommer", emoji: "☀️", match: { label: "Eis", emoji: "🍦" } },
  { id: "herbst", name: "Herbst", emoji: "🍂", match: { label: "Blatt", emoji: "🍁" } },
  { id: "winter", name: "Winter", emoji: "❄️", match: { label: "Schneemann", emoji: "⛄" } },
];

export interface BodyPart { id: string; name: string; emoji: string }
export const BODY_PARTS: BodyPart[] = [
  { id: "kopf", name: "Kopf", emoji: "🙂" },
  { id: "auge", name: "Auge", emoji: "👁️" },
  { id: "ohr", name: "Ohr", emoji: "👂" },
  { id: "nase", name: "Nase", emoji: "👃" },
  { id: "mund", name: "Mund", emoji: "👄" },
  { id: "hand", name: "Hand", emoji: "✋" },
  { id: "fuss", name: "Fuß", emoji: "🦶" },
  { id: "bauch", name: "Bauch", emoji: "👕" },
];

export const AMPEL = {
  rot: { name: "Rot", hex: "#e53935", meaning: "Stopp", emoji: "✋" },
  gruen: { name: "Grün", hex: "#43a047", meaning: "Gehen", emoji: "🚶" },
} as const;

export const NATURE: { id: string; name: string; emoji: string }[] = [
  { id: "baum", name: "Baum", emoji: "🌳" },
  { id: "blume", name: "Blume", emoji: "🌻" },
  { id: "sonne", name: "Sonne", emoji: "☀️" },
  { id: "regen", name: "Regen", emoji: "🌧️" },
  { id: "schnee", name: "Schnee", emoji: "❄️" },
  { id: "blatt", name: "Blatt", emoji: "🍃" },
];

/** Incoraggiamenti brevi in tedesco (letti dal TTS, mai punizioni). */
export const PRAISE = ["Toll gemacht!", "Super!", "Genau richtig!", "Klasse!", "Wunderbar!"];
export const ENCOURAGE = ["Fast! Versuch es noch mal.", "Du schaffst das!", "Schau noch einmal hin."];

// ---- Helper puri (seedati: stessi round a parità di seed, testabili) ----

/** RNG deterministico (mulberry32). */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleSeeded<T>(items: readonly T[], seed: number): T[] {
  const rng = seededRng(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** `count` elementi distinti scelti in modo deterministico dal seed. */
export function pickRound<T>(items: readonly T[], count: number, seed: number): T[] {
  return shuffleSeeded(items, seed).slice(0, Math.max(0, Math.min(count, items.length)));
}

/** Scelte per un compito: la risposta giusta + distrattori distinti, mescolati. */
export function makeChoices<T>(
  correct: T, pool: readonly T[], seed: number, total = 3,
  key: (item: T) => string = (item) => String(item),
): T[] {
  const distractors = shuffleSeeded(
    pool.filter((item) => key(item) !== key(correct)), seed + 17,
  ).slice(0, Math.max(0, total - 1));
  return shuffleSeeded([correct, ...distractors], seed + 101);
}

export interface LetterRound { target: LetterItem; choices: LetterItem[] }
export function letterRound(seed: number): LetterRound {
  const [target] = pickRound(LETTERS, 1, seed);
  return { target, choices: makeChoices(target, LETTERS, seed, 3, (l) => l.letter) };
}

export interface CountingRound {
  count: number; object: (typeof COUNTABLES)[number]; choices: number[];
}
export function countingRound(seed: number): CountingRound {
  const rng = seededRng(seed);
  const count = 1 + Math.floor(rng() * 10);
  const object = COUNTABLES[Math.floor(rng() * COUNTABLES.length)];
  const pool = NUMBERS.map((n) => n.value);
  return { count, object, choices: makeChoices(count, pool, seed, 3) };
}

export interface AdditionRound { a: number; b: number; sum: number; object: (typeof COUNTABLES)[number]; choices: number[] }
export function additionRound(seed: number): AdditionRound {
  const rng = seededRng(seed);
  const a = 1 + Math.floor(rng() * 5); // 1..5
  const b = 1 + Math.floor(rng() * (10 - a)); // somma entro 10
  const object = COUNTABLES[Math.floor(rng() * COUNTABLES.length)];
  const pool = NUMBERS.map((n) => n.value);
  return { a, b, sum: a + b, object, choices: makeChoices(a + b, pool, seed, 3) };
}

// ---- Tracciamento lettera: punteggio tollerante ----

export interface Point { x: number; y: number } // coordinate normalizzate 0..1

export interface TraceScore {
  /** Quanta parte della lettera guida è stata coperta dal tratto (0..1). */
  coverage: number;
  /** Quanta parte del tratto sta dentro il riquadro della lettera (0..1). */
  insideRatio: number;
  score: number;
  passed: boolean;
}

/**
 * Riconoscimento gentile: conta quanto della lettera guida il dito ha
 * "toccato" (entro `tolerance`) e quanto tratto è rimasto nel riquadro.
 * Passa con copertura >= soglia (default 55%): mai punire, solo incoraggiare.
 */
export function scoreTrace(
  guidePoints: readonly Point[],
  strokePoints: readonly Point[],
  tolerance = 0.09,
  passThreshold = 0.55,
): TraceScore {
  if (guidePoints.length === 0 || strokePoints.length === 0) {
    return { coverage: 0, insideRatio: 0, score: 0, passed: false };
  }
  const tol2 = tolerance * tolerance;
  let covered = 0;
  for (const g of guidePoints) {
    if (strokePoints.some((s) => (s.x - g.x) ** 2 + (s.y - g.y) ** 2 <= tol2)) covered++;
  }
  const coverage = covered / guidePoints.length;
  // Riquadro della guida, allargato di mezza tolleranza per le dita piccole.
  const xs = guidePoints.map((p) => p.x), ys = guidePoints.map((p) => p.y);
  const pad = tolerance / 2;
  const minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad;
  const minY = Math.min(...ys) - pad, maxY = Math.max(...ys) + pad;
  const inside = strokePoints.filter(
    (s) => s.x >= minX && s.x <= maxX && s.y >= minY && s.y <= maxY,
  ).length;
  const insideRatio = inside / strokePoints.length;
  const score = coverage * 0.85 + insideRatio * 0.15;
  return { coverage, insideRatio, score, passed: coverage >= passThreshold };
}
