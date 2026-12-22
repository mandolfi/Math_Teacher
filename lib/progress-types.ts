// Tipi progressi + migrazione schema (puro, testato in tests/phase2-core).
import type { Lang } from "./i18n.ts";
import type { ErrorTag } from "./math.ts";
import { DEFAULT_SUBJECT, isSubjectId, type SubjectId } from "./subjects.ts";
import { openingEvent, type StudySession, type XpEvent } from "./xp-ledger.ts";

export type { StudySession, XpEvent } from "./xp-ledger.ts";
export type { SubjectId } from "./subjects.ts";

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
  /** fase 5: classe selezionata (5, 6, ...). I progressi sono già separati
   *  per codice blocco/id lezione: la migrazione multi-classe non perde nulla. */
  currentGrade: number;
  /** fase 5 fondamenta famiglia: profilo bambino proprietario dei progressi.
   *  null = titolare account (stato attuale); con account famiglia sarà
   *  l'id del profilo bambino. */
  profileId: string | null;
  /** materia corrente (default mathe; registro in lib/subjects.ts) */
  subject: SubjectId;
  /** registro eventi XP con timestamp (lib/xp-ledger.ts) */
  xpEvents: XpEvent[];
  /** sessioni di studio (heartbeat pagina visibile) per dashboard genitori */
  studySessions: StudySession[];
}

export const emptyProgress: Progress = {
  lang: "de", lessonsDone: [], labsDone: [], labsXp: {},
  exerciseXp: 0, solved: 0, errors: {}, attempts: {}, schulaufgaben: [], bossBadges: [], currentGrade: 5,
  profileId: null, subject: DEFAULT_SUBJECT, xpEvents: [], studySessions: [],
};

/** Totale XP strutturale (stessa formula di progressXp, senza import ciclico). */
export function structuralXp(p: Progress): number {
  return p.lessonsDone.length * 20
    + Object.values(p.labsXp).reduce((s, v) => s + (typeof v === "number" ? v : 0), 0)
    + (typeof p.exerciseXp === "number" ? p.exerciseXp : 0);
}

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
  if (typeof p.currentGrade !== "number" || !Number.isInteger(p.currentGrade)
    || p.currentGrade < 1 || p.currentGrade > 13) p.currentGrade = 5;
  if (!p.errors || typeof p.errors !== "object") p.errors = {};
  if (!p.attempts || typeof p.attempts !== "object") p.attempts = {};
  // Fondamenta famiglia (fase 5): profilo/materia/registro/sessioni.
  if (typeof p.profileId !== "string" || !p.profileId) p.profileId = null;
  if (!isSubjectId(p.subject)) p.subject = DEFAULT_SUBJECT;
  if (!Array.isArray(p.xpEvents)) p.xpEvents = [];
  if (!Array.isArray(p.studySessions)) p.studySessions = [];
  // Migrazione XP storici: un evento di apertura col totale attuale,
  // così il registro spiega il totale senza inventare date passate.
  if (p.xpEvents.length === 0) {
    const total = structuralXp(p);
    if (total > 0) p.xpEvents = [openingEvent(total, new Date().toISOString())];
  }
  return p;
}
