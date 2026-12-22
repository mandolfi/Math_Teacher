// Architettura multi-classe (fase 5).
// Una classe = blocchi con grade + generatori con block di quella classe.
// Aggiungere Klasse 7-10 (o il binario Grundschule) = dati nuovi qui e
// nei registri contenuto/esercizi, nessuna riscrittura UI.
// I progressi sono separati per codice blocco / id lezione; XP e badge
// restano totali globali coerenti tra classi.
import { blocks } from "./content.ts";
import type { Block } from "./types.ts";
import type { L } from "./i18n.ts";
import { DEFAULT_SUBJECT, type SchoolTrack, type SubjectId } from "./subjects.ts";

export interface GradeInfo {
  grade: number;
  /** binario scolastico: gymnasium oggi, grundschule col pilota Klasse 1 */
  track: SchoolTrack;
  /** es. "Klasse 5 · Gymnasium" */
  label: L;
  short: L;
}

export const GRADES: GradeInfo[] = [
  {
    grade: 5,
    track: "gymnasium",
    label: { de: "Klasse 5 · Gymnasium", it: "Klasse 5 · Gymnasium", en: "Grade 5 · Gymnasium" },
    short: { de: "Klasse 5", it: "Klasse 5", en: "Grade 5" },
  },
  {
    grade: 6,
    track: "gymnasium",
    label: { de: "Klasse 6 · Gymnasium", it: "Klasse 6 · Gymnasium", en: "Grade 6 · Gymnasium" },
    short: { de: "Klasse 6", it: "Klasse 6", en: "Grade 6" },
  },
];

export const gradeOfBlock = (code: string): number => {
  const b = blocks.find((x) => x.code === code);
  if (b?.grade) return b.grade;
  const n = parseInt(code, 10);
  return Number.isFinite(n) ? n : 5;
};

export const blocksForGrade = (grade: number, subject: SubjectId = DEFAULT_SUBJECT): Block[] =>
  blocks.filter((b) => (b.grade ?? gradeOfBlock(b.code)) === grade
    && (b.subject ?? DEFAULT_SUBJECT) === subject);

/** Contenuti per materia+classe: nuova materia = dati, stessa UI. */
export const blocksForSubjectGrade = blocksForGrade;

export const isGrade = (v: unknown): v is number =>
  typeof v === "number" && GRADES.some((g) => g.grade === v);

/** Legge ?klasse= (o ?grade=) con fallback alla classe salvata / 5. */
export function parseGradeParam(
  raw: string | null | undefined,
  fallback = 5,
): number {
  const n = raw ? parseInt(raw, 10) : NaN;
  return isGrade(n) ? n : isGrade(fallback) ? fallback : 5;
}

export const classSelectorTexts = {
  choose: {
    de: "Deine Klasse",
    it: "La tua classe",
    en: "Your grade",
  } as L,
};
