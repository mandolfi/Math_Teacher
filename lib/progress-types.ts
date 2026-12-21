// Tipi progressi + migrazione schema (puro, testato in tests/phase2-core).
import type { Lang } from "./i18n.ts";
import type { ErrorTag } from "./math.ts";

export interface SchulaufgabeResult {
  date: string;
  block: string;
  score: number;
  maxScore: number;
  errors: Partial<Record<ErrorTag, number>>;
}

export interface Progress {
  lang: Lang;
  lessonsDone: string[];
  labsDone: string[];
  labsXp: Record<string, number>;
  exerciseXp: number;
  solved: number;
  errors: Partial<Record<ErrorTag, number>>;
  attempts: Partial<Record<ErrorTag, number>>;
  schulaufgaben: SchulaufgabeResult[];
  /** codici blocco con Boss (livello 4) superato — fase 4, sync come il resto */
  bossBadges: string[];
}

export const emptyProgress: Progress = {
  lang: "de", lessonsDone: [], labsDone: [], labsXp: {},
  exerciseXp: 0, solved: 0, errors: {}, attempts: {}, schulaufgaben: [], bossBadges: [],
};

/** Migra lo schema fase 1 ({labDone:boolean}) senza perdere progressi. */
export function migrateProgress(raw: unknown): Progress {
  const r = (raw ?? {}) as Record<string, unknown>;
  const p: Progress = { ...emptyProgress, ...(r as Partial<Progress>) };
  if (!Array.isArray(p.labsDone)) p.labsDone = [];
  if (!p.labsXp || typeof p.labsXp !== "object") p.labsXp = {};
  if (r.labDone === true && !p.labsDone.includes("5.1.1")) {
    p.labsDone = [...p.labsDone, "5.1.1"];
    p.labsXp = { ...p.labsXp, "5.1.1": 60 };
  }
  if (!Array.isArray(p.lessonsDone)) p.lessonsDone = [];
  if (!Array.isArray(p.schulaufgaben)) p.schulaufgaben = [];
  if (!Array.isArray(p.bossBadges)) p.bossBadges = [];
  p.bossBadges = [...new Set(p.bossBadges.filter((x) => typeof x === "string"))];
  if (!p.errors || typeof p.errors !== "object") p.errors = {};
  if (!p.attempts || typeof p.attempts !== "object") p.attempts = {};
  return p;
}
