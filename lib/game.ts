// Meccaniche di gioco fase 4 (pure, testabili, nessuna dipendenza React):
// combo con moltiplicatore, difficoltà adattiva, missione per blocco,
// sfida a tempo opzionale, badge Boss, valutazione delle nuove interazioni.
//
// Scelta punti: gli XP «veri» restano quelli di recordExercise (+5/+2,
// sincronizzati nei progressi). I punti combo qui sono solo punteggio di
// sessione/missione mostrato in UI: non toccano i progressi, non si perde
// mai nulla (niente punti negativi, niente XP tolti).
import { parseGermanNumber } from "./math.ts";
import type { ExerciseLevel, Interaction } from "./exercise-types.ts";

// ---------- combo / punti sessione ----------

/** Moltiplicatore punti dalla combo corrente (prima dell'esercizio). */
export function multiplierForCombo(combo: number): number {
  if (combo >= 6) return 3;
  if (combo >= 3) return 2;
  return 1;
}

export const basePoints = (level: ExerciseLevel): number =>
  level === 4 ? 50 : level === 3 ? 30 : level === 2 ? 20 : 10;

// ---------- stato di gioco ----------

export interface GameState {
  combo: number;
  bestCombo: number;
  /** punti sessione (combo inclusa), separati dagli XP progressi */
  points: number;
  /** livello proposto dall'adattiva (4 solo quando bossReady) */
  suggestedLevel: ExerciseLevel;
  bossReady: boolean;
  correctStreak: number;
  wrongStreak: number;
  missionBlock: string; // codice blocco oppure "all"
  missionTarget: number;
  missionDone: number;
  missionsCompleted: number;
}

export function createGameState(missionBlock = "all", missionTarget = 8): GameState {
  return {
    combo: 0, bestCombo: 0, points: 0,
    suggestedLevel: 1, bossReady: false,
    correctStreak: 0, wrongStreak: 0,
    missionBlock, missionTarget, missionDone: 0, missionsCompleted: 0,
  };
}

export interface GameResultInput {
  solved: boolean;
  firstTry: boolean;
  level: ExerciseLevel;
  block: string;
  /** secondi rimasti nella sfida a tempo opzionale (undefined = timer off) */
  timerSecondsLeft?: number;
}

export interface GameOutcome {
  state: GameState;
  pointsEarned: number;
  multiplier: number;
  /** true se l'adattiva propone ora un livello diverso da prima */
  suggestionChanged: boolean;
  missionJustCompleted: boolean;
}

/**
 * Applica il risultato di un esercizio.
 * - Combo: +1 a ogni primo tentativo giusto, si azzera solo se l'esercizio
 *   non viene risolto; risolto al secondo tentativo la combo resta.
 * - Adattiva: 3 primi tentativi giusti di fila -> propone +1 (a Stufe 3
 *   sblocca la proposta Boss); 2 esercizi non risolti di fila -> propone
 *   -1, mai sotto 1. Nessuna punizione: punti/XP non scendono mai.
 * - Missione: conta gli esercizi risolti nel blocco della missione
 *   (o in tutti i blocchi se missionBlock === "all").
 * - Timer (opzionale): bonus punti se risolto al primo tentativo con
 *   tempo rimasto; a tempo scaduto nessun malus, l'esercizio continua.
 */
export function applyGameResult(s: GameState, r: GameResultInput): GameOutcome {
  const multiplier = multiplierForCombo(s.combo);
  let pointsEarned = 0;
  let combo = s.combo;
  let correctStreak = s.correctStreak;
  let wrongStreak = s.wrongStreak;
  let suggested = s.suggestedLevel;
  let bossReady = s.bossReady;

  if (r.solved && r.firstTry) {
    pointsEarned = basePoints(r.level) * multiplier;
    if (r.timerSecondsLeft !== undefined && r.timerSecondsLeft > 0) {
      pointsEarned += Math.min(20, Math.ceil(r.timerSecondsLeft / 3));
    }
    combo = s.combo + 1;
    correctStreak += 1;
    wrongStreak = 0;
  } else if (r.solved) {
    pointsEarned = Math.round((basePoints(r.level) * multiplier) / 2);
    correctStreak = 0;
    wrongStreak = 0;
  } else {
    combo = 0;
    correctStreak = 0;
    wrongStreak += 1;
  }

  // adattiva: sale dopo una serie, scende dopo errori ripetuti
  if (correctStreak >= 3) {
    if (suggested < 3) {
      suggested = (suggested + 1) as ExerciseLevel;
    } else if (suggested === 3) {
      suggested = 4;
      bossReady = true;
    }
    correctStreak = 0;
  } else if (wrongStreak >= 2) {
    if (suggested > 1) suggested = (suggested - 1) as ExerciseLevel;
    if (suggested < 4) bossReady = false;
    wrongStreak = 0;
  }
  if (r.level === 4 && r.solved) bossReady = true;

  const countsForMission = r.solved && (s.missionBlock === "all" || s.missionBlock === r.block);
  const missionDone = Math.min(s.missionTarget, s.missionDone + (countsForMission ? 1 : 0));
  const missionJustCompleted = countsForMission
    && missionDone >= s.missionTarget && s.missionDone < s.missionTarget;

  return {
    state: {
      ...s,
      combo,
      bestCombo: Math.max(s.bestCombo, combo),
      points: s.points + pointsEarned,
      suggestedLevel: suggested,
      bossReady,
      correctStreak,
      wrongStreak,
      missionDone,
      missionsCompleted: s.missionsCompleted + (missionJustCompleted ? 1 : 0),
    },
    pointsEarned,
    multiplier,
    suggestionChanged: suggested !== s.suggestedLevel,
    missionJustCompleted,
  };
}

/** Nuova missione (cambio blocco o missione completata): combo/punti restano. */
export function startMission(s: GameState, block: string, target = 8): GameState {
  return { ...s, missionBlock: block, missionTarget: target, missionDone: 0 };
}

export const missionProgress = (s: GameState): number =>
  s.missionTarget <= 0 ? 1 : Math.min(1, s.missionDone / s.missionTarget);

/** Secondi della sfida a tempo opzionale per livello (mai obbligatoria). */
export const timerSecondsForLevel = (level: ExerciseLevel): number =>
  level === 4 ? 180 : level === 3 ? 90 : level === 2 ? 75 : 60;

// ---------- badge Boss ----------
/**
 * Badge Boss: registro locale separato dai progressi sincronizzati.
 * Coordinatore/badge-UI: leggere/scrivere localStorage[BOSS_BADGE_KEY],
 * JSON di BossBadge[] ({block, type, at ISO}), dedupe per block+type.
 * Limite dichiarato: non è (ancora) nello schema progressi, quindi non
 * sincronizza tra dispositivi né entra nell'export account; per farlo
 * serve un campo opzionale in progress-types/merge/sanitize.
 * ExerciseCard espone comunque boss/block/type/level in onResult.
 */
export const BOSS_BADGE_KEY = "mathe-teacher-boss-badges-v1";

export interface BossBadge {
  block: string;
  type: string;
  at: string;
}

export function parseBossBadges(raw: string | null): BossBadge[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw) as unknown;
    if (!Array.isArray(v)) return [];
    return v.filter(
      (b): b is BossBadge =>
        !!b && typeof b === "object"
        && typeof (b as BossBadge).block === "string"
        && typeof (b as BossBadge).type === "string"
        && typeof (b as BossBadge).at === "string"
    );
  } catch {
    return [];
  }
}

/** Aggiunge il badge se nuovo; ritorna lista + se è stato sbloccato ora. */
export function recordBossBadge(
  badges: BossBadge[], block: string, type: string, at: string
): { badges: BossBadge[]; unlocked: boolean } {
  if (badges.some((b) => b.block === block && b.type === type)) {
    return { badges, unlocked: false };
  }
  return { badges: [...badges, { block, type, at }], unlocked: true };
}

export const bossBlocksDone = (badges: BossBadge[]): string[] =>
  [...new Set(badges.map((b) => b.block))];

// ---------- valutazione interazioni (logica pura) ----------

export interface InteractionScore {
  correct: boolean;
  score: number;
  total: number;
  /** valore numerico da passare a ExerciseCard.submit (score o valore retta) */
  given: number;
}

export function evaluateOrder(
  ix: Extract<Interaction, { kind: "order" }>, chosen: string[]
): InteractionScore {
  const total = ix.correctOrder.length;
  const score = ix.correctOrder.filter((id, i) => chosen[i] === id).length;
  return { correct: chosen.length === total && score === total, score, total, given: score };
}

export function evaluateMatch(
  ix: Extract<Interaction, { kind: "match" }>, chosen: Record<string, string>
): InteractionScore {
  const total = ix.left.length;
  const score = ix.left.filter((l) => chosen[l.id] === ix.pairs[l.id]).length;
  return { correct: score === total, score, total, given: score };
}

/** values: chiave `${row}-${col}` -> testo digitato (virgola tedesca). */
export function evaluateTable(
  ix: Extract<Interaction, { kind: "table" }>, values: Record<string, string>
): InteractionScore {
  const total = ix.blanks.length;
  let score = 0;
  for (const b of ix.blanks) {
    const v = parseGermanNumber(values[`${b.row}-${b.col}`] ?? "");
    if (Number.isFinite(v) && Math.abs(v - b.answer) <= (b.tolerance ?? 0.001)) score++;
  }
  return { correct: score === total, score, total, given: score };
}

export function evaluateLine(
  ix: Extract<Interaction, { kind: "line" }>, value: number
): InteractionScore {
  const correct = Math.abs(value - ix.target) <= 1e-9;
  return { correct, score: correct ? 1 : 0, total: 1, given: value };
}
