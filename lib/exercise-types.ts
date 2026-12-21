// Contratto esercizi fase 2 + fase 4: ogni blocco fornisce ExerciseDef[]
// in lib/gen/b*.ts (boss/sach/interazioni in lib/gen/boss.ts,
// sachaufgaben.ts, interactions.ts). Un esercizio generato porta già testi
// nelle 3 lingue, trappole diagnostiche, suggerimento e soluzione passo
// passo. La UI (uebungen/wiederholen/schulaufgabe) è unica per tutti.
//
// Fase 4: livello 4 = «Boss» (problemi composti multi-passo, solo def con
// boss:true). ExerciseLevel estende 1|2|3 in modo retrocompatibile: le def
// esistenti (generate 1|2|3) restano valide, generateAtLevel() clampa il
// livello 4 a 3 per le def che non lo supportano (maxLevel).
import type { L } from "./i18n";
import type { ErrorTag, Rng } from "./math";
import type { Visual } from "./types";

export type ExerciseLevel = 1 | 2 | 3 | 4;

/** Elemento tappabile con etichetta localizzata (order/match). */
export interface TapItem {
  id: string;
  label: L;
}

/**
 * Interazioni fase 4 (retrocompatibile: campo opzionale).
 * Valutazione pura in lib/game.ts (evaluateOrder/Match/Table/Line).
 * Codifica `answer` dell'esercizio:
 * - order/match/table: numero massimo di elementi corretti (score pieno)
 * - line: valore da posizionare sulla Zahlengerade
 */
export type Interaction =
  | { kind: "order"; items: TapItem[]; correctOrder: string[] }
  | { kind: "line"; min: number; max: number; step: number; target: number; unit?: string }
  | { kind: "match"; left: TapItem[]; right: TapItem[]; pairs: Record<string, string> }
  | {
      kind: "table";
      columns: L[];
      /** righe di celle: stringa = dato mostrato, null = casella da completare */
      rows: (string | null)[][];
      blanks: { row: number; col: number; answer: number; tolerance?: number }[];
    };

export interface GenExercise {
  type: string;
  block: string;
  level: ExerciseLevel;
  /** parametri per verifica indipendente nei test */
  params: Record<string, number | string | number[]>;
  prompt: L;
  visual?: Visual;
  /** opzioni testuali (già formattate DE); assenti = input numerico */
  options?: string[];
  /** opzioni localizzate (alternative a options, es. ragionamento Sachaufgabe) */
  optionsL?: L[];
  /** risposta: valore numerico, oppure indice opzione se options presente */
  answer: number;
  /** tolleranza per risposte decimali (default 0) */
  tolerance?: number;
  /** unità mostrata accanto all'input, es. "cm", "€", "°" */
  unit?: string;
  /** valori sbagliati tipici -> diagnosi */
  traps: { value: number; tag: ErrorTag }[];
  /** tag usato se l'errore non corrisponde a nessuna trappola */
  defaultTag: ErrorTag;
  hint: L;
  /** soluzione passo passo */
  solution: L[];
  /** Sachaufgabe: ragionamento guidato (per Schulaufgabe) */
  sach?: boolean;
  /** Boss fase 4: problema composto multi-passo (livello 4) */
  boss?: boolean;
  /** interazione tappabile fase 4 (order/line/match/table) */
  interaction?: Interaction;
}

export interface ExerciseDef<Lv extends ExerciseLevel = 1 | 2 | 3> {
  type: string;
  block: string;
  name: L;
  /** true = tipo Boss: genera il vero livello 4 (badge, vedi lib/game.ts) */
  boss?: boolean;
  /** true = Sachaufgabe testuale (pool Schulaufgabe garantito) */
  sach?: boolean;
  /** livello massimo supportato (default 3; boss/sach/interazioni: 4) */
  maxLevel?: ExerciseLevel;
  /**
   * Livelli accettati: default 1|2|3 (def fase 2/3 invariate), le def
   * fase 4 dichiarano ExerciseDef<ExerciseLevel> e accettano anche il 4.
   * Sintassi metodo (parametri bivarianti): entrambe stanno in ALL_DEFS
   * come ExerciseDef<ExerciseLevel>[]. Chiamare tramite generateAtLevel()
   * quando il livello può essere 4, così le def senza Boss clampano a 3.
   */
  generate(level: Lv, rng: Rng): GenExercise;
}

/** Livello effettivo per una def: mai sopra il suo maxLevel, mai sotto 1. */
export function effectiveLevel(def: ExerciseDef<ExerciseLevel>, level: ExerciseLevel): ExerciseLevel {
  const max = def.maxLevel ?? 3;
  return Math.min(Math.max(level, 1), max) as ExerciseLevel;
}

/** Genera clampando il livello a ciò che la def supporta (4 -> 3 se non boss). */
export function generateAtLevel(def: ExerciseDef<ExerciseLevel>, level: ExerciseLevel, rng: Rng): GenExercise {
  const lvl = effectiveLevel(def, level);
  return (def.generate as (l: ExerciseLevel, r: Rng) => GenExercise)(lvl, rng);
}

export const isBossExercise = (ex: GenExercise): boolean => ex.boss === true || ex.level === 4;

/** Diagnosi generica: trappola corrispondente, altrimenti defaultTag. */
export function diagnoseGen(ex: GenExercise, given: number): ErrorTag {
  const tol = ex.tolerance ?? 0;
  const trap = ex.traps.find((t) => Math.abs(t.value - given) <= Math.max(tol, 1e-9));
  return trap ? trap.tag : ex.defaultTag;
}

export function isCorrect(ex: GenExercise, given: number): boolean {
  return Math.abs(given - ex.answer) <= (ex.tolerance ?? 0);
}

/** Controlli strutturali validi per ogni esercizio generato (test massivi). */
export function checkGenExercise(ex: GenExercise): string | null {
  if (!Number.isFinite(ex.answer)) return "answer non finita";
  if (![1, 2, 3, 4].includes(ex.level)) return "level fuori range";
  if (ex.boss && ex.level !== 4) return "boss senza livello 4";
  for (const lang of ["de", "it", "en"] as const) {
    if (!ex.prompt[lang] || !ex.hint[lang]) return `testo mancante ${lang}`;
    if (ex.solution.length === 0 || ex.solution.some((s) => !s[lang])) return `soluzione mancante ${lang}`;
  }
  const tol = ex.tolerance ?? 0;
  for (const t of ex.traps) {
    if (Math.abs(t.value - ex.answer) <= tol) return `trappola = risposta (${t.value})`;
  }
  const opts = ex.optionsL ? ex.optionsL.map((o) => o.de) : ex.options;
  if (opts) {
    if (ex.answer < 0 || ex.answer >= opts.length || !Number.isInteger(ex.answer))
      return "indice opzione fuori range";
    if (new Set(opts).size !== opts.length) return "opzioni duplicate";
  }
  const ix = ex.interaction;
  if (ix) {
    if (ix.kind === "order") {
      const ids = ix.items.map((i) => i.id);
      if (new Set(ids).size !== ids.length) return "order: id duplicati";
      if (ix.correctOrder.length !== ids.length
        || [...ix.correctOrder].sort().join() !== [...ids].sort().join())
        return "order: correctOrder non è una permutazione";
      if (ex.answer !== ids.length) return "order: answer != numero elementi";
    } else if (ix.kind === "line") {
      if (!(ix.min < ix.max) || ix.step <= 0) return "line: range/step invalidi";
      if (ix.target < ix.min || ix.target > ix.max) return "line: target fuori range";
      if (ex.answer !== ix.target) return "line: answer != target";
    } else if (ix.kind === "match") {
      const rightIds = new Set(ix.right.map((r) => r.id));
      if (ix.left.length !== ix.right.length) return "match: lati di lunghezza diversa";
      for (const l of ix.left) {
        if (!rightIds.has(ix.pairs[l.id])) return `match: coppia mancante per ${l.id}`;
      }
      if (new Set(Object.values(ix.pairs)).size !== ix.left.length)
        return "match: coppie non biunivoche";
      if (ex.answer !== ix.left.length) return "match: answer != numero coppie";
    } else if (ix.kind === "table") {
      if (ix.blanks.length === 0) return "table: nessuna casella";
      for (const b of ix.blanks) {
        if (ix.rows[b.row]?.[b.col] !== null) return "table: blank su cella non vuota";
        if (!Number.isFinite(b.answer)) return "table: risposta blank non finita";
      }
      if (ex.answer !== ix.blanks.length) return "table: answer != numero caselle";
    }
  }
  return null;
}
