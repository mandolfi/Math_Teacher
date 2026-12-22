// Motore materie generico (fase 5+): Deutsch/Englisch/Geographie/NuT e
// future materie usano lo stesso schema dati + UI. Matematica ha il suo
// motore generatori (lib/gen); qui banca esercizi verificata con varianti
// generate (shuffle seedato, distrattori dalla banca) e diagnosi per tag.
import type { L } from "./i18n.ts";
import type { SubjectId } from "./subjects.ts";
import { seededRng } from "./math.ts";

export interface SubjectLesson {
  id: string;
  title: L;
  minutes: number;
  mission: L;
  explain: L[];
  terms: { de: string; it: string; en: string }[];
  example: { title: L; steps: L[] };
  mistake: L;
  remember: L[];
  check: { question: L; options: string[]; answer: number; explain: L };
}

export type SubjectExerciseKind = "choice" | "input" | "order" | "match";

export interface SubjectExercise {
  id: string;
  block: string;
  kind: SubjectExerciseKind;
  difficulty: 1 | 2 | 3;
  /** tag errore per diagnosi/ripasso (es. "deutsch-kasus") */
  tag: string;
  prompt: L;
  /** choice: opzioni; order: elementi in ordine corretto; match: coppie "a|b" */
  options?: string[];
  /** choice: indice risposta; input: risposte accettate (normalizzate) */
  answer: number | string[];
  hint: L;
  explain: L;
}

export interface SubjectBlock {
  code: string; // es. "deutsch-5-1"
  subject: SubjectId;
  grade: number;
  title: L;
  goal: L;
  lessons: SubjectLesson[];
  exercises: SubjectExercise[];
  /** challenge manipolabile del blocco (componente in components/subjects) */
  challenge: { id: string; title: L; goal: L };
}

export interface SubjectCourse {
  subject: SubjectId;
  grade: number;
  blocks: SubjectBlock[];
}

export const normalizeAnswer = (s: string): string =>
  s.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.!?]+$/, "");

export function checkSubjectAnswer(
  ex: SubjectExercise,
  given: number | string | string[],
): boolean {
  if (ex.kind === "choice") return given === ex.answer;
  if (ex.kind === "input") {
    const accept = (ex.answer as string[]).map(normalizeAnswer);
    return typeof given === "string" && accept.includes(normalizeAnswer(given));
  }
  if (ex.kind === "order") {
    return Array.isArray(given)
      && given.length === (ex.options?.length ?? 0)
      && given.every((v, i) => v === ex.options?.[i]);
  }
  // match: given = coppie "a|b" scelte, confronto come insieme
  if (!Array.isArray(given)) return false;
  const want = new Set(ex.options ?? []);
  return given.length === want.size && given.every((v) => want.has(v));
}

/** Variante generata: opzioni mescolate con seed (stessa domanda, ordine nuovo). */
export function shuffleExercise(ex: SubjectExercise, seed: number): SubjectExercise {
  if (ex.kind !== "choice" || !ex.options) return ex;
  const rng = seededRng(seed);
  const idx = ex.options.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return {
    ...ex,
    options: idx.map((i) => ex.options![i]),
    answer: idx.indexOf(ex.answer as number),
  };
}

/** Pool esercizi di un corso, opzionalmente per difficoltà massima. */
export function courseExercises(course: SubjectCourse, maxDifficulty = 3): SubjectExercise[] {
  return course.blocks.flatMap((b) => b.exercises.filter((e) => e.difficulty <= maxDifficulty));
}
