// Contratto esercizi fase 2: ogni blocco fornisce ExerciseDef[] in lib/gen/b*.ts.
// Un esercizio generato porta già testi nelle 3 lingue, trappole diagnostiche,
// suggerimento e soluzione passo passo. La UI (uebungen/wiederholen/schulaufgabe)
// è unica per tutti i blocchi.
import type { L } from "./i18n";
import type { ErrorTag, Rng } from "./math";
import type { Visual } from "./types";

export interface GenExercise {
  type: string;
  block: string;
  level: 1 | 2 | 3;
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
}

export interface ExerciseDef {
  type: string;
  block: string;
  name: L;
  generate: (level: 1 | 2 | 3, rng: Rng) => GenExercise;
}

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
  return null;
}
