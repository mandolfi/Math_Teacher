// Sanitizzazione + merge dei progressi (puro, testato in tests/phase3-account).
//
// Regola di merge (locale <-> remoto, multi-dispositivo, prima migrazione):
// mai perdere progressi completati.
// - lessonsDone / labsDone: unione
// - labsXp: massimo per blocco
// - exerciseXp / solved: massimo (non somma: lo stesso stato ri-sincronizzato
//   più volte non deve gonfiare i numeri)
// - errors / attempts: massimo per tag (stesso motivo; il prezzo è che errori
//   fatti in contemporanea su due dispositivi possono essere sottocontati)
// - schulaufgaben: unione con dedupe (data+blocco+punteggio+errori), max 30
// - lang: quella del PRIMO argomento (il chiamante mette per primo lo stato
//   di cui vuole tenere la lingua: sul client il locale, sul server l'incoming)
import type { Lang } from "./i18n.ts";
import type { ErrorTag } from "./math.ts";
import {
  emptyProgress,
  migrateProgress,
  type Progress,
  type SchulaufgabeResult,
} from "./progress-types.ts";
import { DEFAULT_SUBJECT, isSubjectId } from "./subjects.ts";
import {
  MAX_STUDY_SESSIONS, MAX_XP_EVENTS, mergeStudySessions, mergeXpEvents,
  type StudySession, type XpEvent, type XpSource,
} from "./xp-ledger.ts";

const LANGS: Lang[] = ["de", "it", "en"];
const KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9:_./-]*$/;
const MAX_LESSONS = 200;
const MAX_LABS = 50;
const MAX_KEY_LENGTH = 128;
const MAX_LAB_XP = 1000;
const MAX_EXERCISE_XP = 1_000_000;
const MAX_SOLVED = 1_000_000;
const MAX_TAG_COUNT = 100_000;
const MAX_SCHULAUFGABEN = 30;

export const ERROR_TAGS: ErrorTag[] = [
  "negative-order", "betrag-confusion", "rounding-place", "rounding-direction",
  "scale", "place-value", "sign-subtract-negative", "sign-bracket",
  "equation-inverse", "column-carry", "coordinate-swap", "angle-scale",
  "quadrilateral-inclusion", "parallel-perpendicular", "divisibility-3",
  "sign-product", "equation-division-inverse", "power-as-multiply",
  "prime-factor-incomplete", "counting-principle", "precedence-left-right",
  "distribute-minus", "unit-factor", "time-base100", "dreisatz-inverse",
  "scale-factor", "area-perimeter", "area-unit-factor", "cuboid-double-count",
  // fase 5 — Klasse 6
  "fraction-part-whole", "fraction-expand-only-one", "fraction-compare-denominator",
  "decimal-place-shift", "fraction-add-denominators", "fraction-common-denominator",
  "fraction-multiply-cross", "fraction-divide-no-reciprocal", "rational-sign",
  "term-precedence-rational", "area-formula-half", "area-height-slant",
  "volume-unit-factor", "volume-surface-mix", "percent-base-confused",
  "percent-rate-value", "diagram-scale-misread",
  "generic",
];
const TAG_SET = new Set<string>(ERROR_TAGS);

function isKey(v: unknown): v is string {
  return typeof v === "string" && v.length >= 1 && v.length <= MAX_KEY_LENGTH && KEY_PATTERN.test(v);
}
function isCount(v: unknown, max: number): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;
}
function cleanTagCounts(v: unknown): Partial<Record<ErrorTag, number>> | null {
  if (v === undefined) return {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const out: Partial<Record<ErrorTag, number>> = {};
  for (const [tag, n] of Object.entries(v as Record<string, unknown>)) {
    if (!TAG_SET.has(tag)) continue; // tag sconosciuti: ignorati, non fatali
    if (!isCount(n, MAX_TAG_COUNT)) return null;
    if (n > 0) out[tag as ErrorTag] = Math.floor(n);
  }
  return out;
}
function cleanSchulaufgaben(v: unknown): SchulaufgabeResult[] | null {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > MAX_SCHULAUFGABEN) return null;
  const out: SchulaufgabeResult[] = [];
  for (const item of v) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const r = item as Record<string, unknown>;
    if (typeof r.date !== "string" || r.date.length < 1 || r.date.length > 40) return null;
    if (!isKey(r.block)) return null;
    if (!isCount(r.score, 10_000) || !isCount(r.maxScore, 10_000)) return null;
    const errors = cleanTagCounts(r.errors);
    if (!errors) return null;
    out.push({ date: r.date, block: r.block, score: r.score, maxScore: r.maxScore, errors });
  }
  return out;
}

const XP_SOURCES: XpSource[] = ["opening", "lesson", "lab", "exercise", "boss", "schulaufgabe", "review"];

function cleanXpEvents(v: unknown): XpEvent[] | null {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > MAX_XP_EVENTS) return null;
  const out: XpEvent[] = [];
  for (const item of v) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const e = item as Record<string, unknown>;
    if (!isKey(e.id) || typeof e.ts !== "string" || e.ts.length > 40
      || Number.isNaN(Date.parse(e.ts))) return null;
    if (!isSubjectId(e.subject)) return null;
    if (!isCount(e.grade, 13) || !isCount(e.points, 1_000_000)) return null;
    if (!XP_SOURCES.includes(e.source as XpSource)) return null;
    if (e.block !== undefined && !isKey(e.block)) return null;
    if (e.ref !== undefined && !isKey(e.ref)) return null;
    out.push({
      id: e.id, ts: e.ts, subject: e.subject, grade: Math.floor(e.grade),
      ...(e.block ? { block: e.block as string } : {}),
      source: e.source as XpSource, points: Math.floor(e.points),
      ...(e.ref ? { ref: e.ref as string } : {}),
    });
  }
  return mergeXpEvents(out, []);
}

function cleanStudySessions(v: unknown): StudySession[] | null {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.length > MAX_STUDY_SESSIONS) return null;
  const out: StudySession[] = [];
  for (const item of v) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const x = item as Record<string, unknown>;
    if (!isKey(x.id) || typeof x.startedAt !== "string" || x.startedAt.length > 40
      || Number.isNaN(Date.parse(x.startedAt))) return null;
    if (!isSubjectId(x.subject)) return null;
    if (!isCount(x.grade, 13) || !isCount(x.seconds, 7 * 24 * 3600)) return null;
    if (typeof x.activity !== "string" || x.activity.length > 128) return null;
    out.push({
      id: x.id, subject: x.subject, grade: Math.floor(x.grade),
      activity: x.activity, startedAt: x.startedAt, seconds: Math.floor(x.seconds),
    });
  }
  return mergeStudySessions(out, []);
}

/**
 * Validazione stretta di uno stato progressi in arrivo (API): ritorna null
 * su campi malformati o fuori limite. Accetta anche lo schema fase 1
 * ({ labDone: boolean }) e lo migra.
 */
export function parseProgress(raw: unknown): Progress | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  // migrateProgress ripara i tipi sbagliati (utile per il locale): per
  // l'input API invece un tipo sbagliato è un errore, va respinto prima.
  const rawObj = raw as Record<string, unknown>;
  for (const field of ["lessonsDone", "labsDone", "schulaufgaben", "bossBadges", "xpEvents", "studySessions"] as const) {
    if (field in rawObj && !Array.isArray(rawObj[field])) return null;
  }
  for (const field of ["labsXp", "errors", "attempts"] as const) {
    const v = rawObj[field];
    if (field in rawObj && (!v || typeof v !== "object" || Array.isArray(v))) return null;
  }
  for (const field of ["exerciseXp", "solved", "currentGrade"] as const) {
    if (field in rawObj && typeof rawObj[field] !== "number") return null;
  }
  const r = migrateProgress(raw) as unknown as Record<string, unknown>;

  const lang = LANGS.includes(r.lang as Lang) ? (r.lang as Lang) : "de";
  if (!Array.isArray(r.lessonsDone) || r.lessonsDone.length > MAX_LESSONS) return null;
  if (!r.lessonsDone.every(isKey)) return null;
  if (!Array.isArray(r.labsDone) || r.labsDone.length > MAX_LABS) return null;
  if (!r.labsDone.every(isKey)) return null;
  if (!r.labsXp || typeof r.labsXp !== "object" || Array.isArray(r.labsXp)) return null;
  const labsXp: Record<string, number> = {};
  for (const [k, v] of Object.entries(r.labsXp as Record<string, unknown>)) {
    if (!isKey(k) || !isCount(v, MAX_LAB_XP)) return null;
    labsXp[k] = v;
  }
  if (Object.keys(labsXp).length > MAX_LABS) return null;
  if (!isCount(r.exerciseXp ?? 0, MAX_EXERCISE_XP)) return null;
  if (!isCount(r.solved ?? 0, MAX_SOLVED)) return null;
  const bossRaw = (r.bossBadges ?? []) as unknown[];
  if (!Array.isArray(bossRaw) || bossRaw.length > MAX_LABS || !bossRaw.every(isKey)) return null;
  const errors = cleanTagCounts(r.errors);
  const attempts = cleanTagCounts(r.attempts);
  const schulaufgaben = cleanSchulaufgaben(r.schulaufgaben);
  const xpEvents = cleanXpEvents(r.xpEvents);
  const studySessions = cleanStudySessions(r.studySessions);
  if (!errors || !attempts || !schulaufgaben || !xpEvents || !studySessions) return null;
  const profileId = typeof r.profileId === "string" && isKey(r.profileId) ? r.profileId : null;

  return {
    lang,
    lessonsDone: [...new Set(r.lessonsDone as string[])],
    labsDone: [...new Set(r.labsDone as string[])],
    labsXp,
    exerciseXp: Math.floor((r.exerciseXp as number) ?? 0),
    solved: Math.floor((r.solved as number) ?? 0),
    errors,
    attempts,
    schulaufgaben,
    bossBadges: [...new Set(bossRaw as string[])],
    currentGrade: (r.currentGrade as number) ?? 5,
    profileId,
    subject: isSubjectId(r.subject) ? r.subject : DEFAULT_SUBJECT,
    xpEvents,
    studySessions,
  };
}

/** Come parseProgress, ma non fallisce mai: input illeggibile -> stato vuoto. */
export function sanitizeProgress(raw: unknown): Progress {
  return parseProgress(raw) ?? { ...emptyProgress };
}

function maxTagCounts(
  a: Partial<Record<ErrorTag, number>>,
  b: Partial<Record<ErrorTag, number>>,
): Partial<Record<ErrorTag, number>> {
  const out: Partial<Record<ErrorTag, number>> = { ...a };
  for (const [tag, n] of Object.entries(b)) {
    const t = tag as ErrorTag;
    out[t] = Math.max(out[t] ?? 0, n ?? 0);
  }
  return out;
}

function schulKey(r: SchulaufgabeResult): string {
  const errs = Object.entries(r.errors).sort().map(([k, v]) => `${k}:${v}`).join(",");
  return `${r.date}|${r.block}|${r.score}|${r.maxScore}|${errs}`;
}

/** Merge senza perdite (vedi regola in testa al file). Idempotente. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const labsXp: Record<string, number> = { ...a.labsXp };
  for (const [k, v] of Object.entries(b.labsXp)) {
    labsXp[k] = Math.max(labsXp[k] ?? 0, v);
  }
  const schul = new Map<string, SchulaufgabeResult>();
  for (const r of [...a.schulaufgaben, ...b.schulaufgaben]) schul.set(schulKey(r), r);
  return {
    lang: a.lang,
    lessonsDone: [...new Set([...a.lessonsDone, ...b.lessonsDone])],
    labsDone: [...new Set([...a.labsDone, ...b.labsDone])],
    labsXp,
    exerciseXp: Math.max(a.exerciseXp, b.exerciseXp),
    solved: Math.max(a.solved, b.solved),
    errors: maxTagCounts(a.errors, b.errors),
    attempts: maxTagCounts(a.attempts, b.attempts),
    schulaufgaben: [...schul.values()]
      .sort((x, y) => y.date.localeCompare(x.date))
      .slice(0, MAX_SCHULAUFGABEN),
    bossBadges: [...new Set([...(a.bossBadges ?? []), ...(b.bossBadges ?? [])])],
    currentGrade: a.currentGrade ?? b.currentGrade ?? 5,
    profileId: a.profileId ?? b.profileId ?? null,
    subject: a.subject ?? b.subject ?? DEFAULT_SUBJECT,
    xpEvents: mergeXpEvents(a.xpEvents ?? [], b.xpEvents ?? []),
    studySessions: mergeStudySessions(a.studySessions ?? [], b.studySessions ?? []),
  };
}

export function progressXp(p: Progress): number {
  return p.lessonsDone.length * 20
    + Object.values(p.labsXp).reduce((s, v) => s + v, 0)
    + p.exerciseXp;
}

export function isProgressEmpty(p: Progress): boolean {
  return p.lessonsDone.length === 0 && p.labsDone.length === 0
    && p.exerciseXp === 0 && p.solved === 0 && p.schulaufgaben.length === 0
    && (p.bossBadges ?? []).length === 0
    && Object.keys(p.errors).length === 0;
}
