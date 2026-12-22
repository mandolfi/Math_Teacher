// Ripasso adattivo: dai tag di errore registrati alla sessione mirata,
// e segnalazione prerequisiti deboli. Puro e testabile.
import type { ErrorTag } from "./math.ts";
import type { Progress } from "./progress-types.ts";
import { blocks } from "./content.ts";
import { ALL_DEFS, TAG_TO_TYPES, findDef } from "./gen/index.ts";
import type { ExerciseDef } from "./exercise-types.ts";

/** Tag ordinati per numero di errori (desc), solo quelli con errori > 0. */
export function weakestTags(p: Progress, limit = 5): { tag: ErrorTag; count: number }[] {
  return Object.entries(p.errors)
    .filter(([, n]) => (n ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .slice(0, limit)
    .map(([tag, count]) => ({ tag: tag as ErrorTag, count: count ?? 0 }));
}

/** Tag deboli filtrati per classe (i tipi che li allenano sono di quella classe). */
export function weakestTagsForGrade(p: Progress, grade: number, limit = 5) {
  return weakestTags(p, 50)
    .filter(({ tag }) =>
      (TAG_TO_TYPES[tag] ?? []).some((type) => {
        const def = findDef(type);
        return def && parseInt(def.block, 10) === grade;
      }),
    )
    .slice(0, limit);
}

/** Definizioni esercizio che allenano i tag più deboli (deduplicate). */
export function reviewDefs(p: Progress, maxDefs = 6, grade?: number): ExerciseDef[] {
  const out: ExerciseDef[] = [];
  const seen = new Set<string>();
  for (const { tag } of weakestTags(p, 8)) {
    for (const type of TAG_TO_TYPES[tag] ?? []) {
      const def = findDef(type);
      if (def && !seen.has(def.type)
        && (grade === undefined || parseInt(def.block, 10) === grade)) {
        seen.add(def.type);
        out.push(def);
        if (out.length >= maxDefs) return out;
      }
    }
  }
  return out;
}

/**
 * Prerequisiti deboli di un blocco: blocchi prerequisito dove l'utente
 * ha errori registrati in tipi di quel blocco, o lezioni non completate
 * pur avendo già iniziato il blocco corrente.
 */
export function weakPrerequisites(blockCode: string, p: Progress): string[] {
  const block = blocks.find((b) => b.code === blockCode);
  if (!block) return [];
  const weak: string[] = [];
  for (const preCode of block.prerequisites) {
    const pre = blocks.find((b) => b.code === preCode);
    if (!pre) continue;
    const preTypes = new Set(ALL_DEFS.filter((d) => d.block === preCode).map((d) => d.type));
    const hasErrors = Object.entries(p.errors).some(([tag, n]) => {
      if ((n ?? 0) < 2) return false;
      return (TAG_TO_TYPES[tag as ErrorTag] ?? []).some((t) => preTypes.has(t));
    });
    const lessonsMissing = pre.lessons.some((l) => !p.lessonsDone.includes(l.id));
    const startedCurrent = block.lessons.some((l) => p.lessonsDone.includes(l.id));
    if (hasErrors || (lessonsMissing && startedCurrent)) weak.push(preCode);
  }
  return weak;
}

/** Stato blocco: done / in-progress / todo. */
export function blockStatus(blockCode: string, p: Progress): "done" | "in-progress" | "todo" {
  const block = blocks.find((b) => b.code === blockCode);
  if (!block) return "todo";
  const lessonsDone = block.lessons.filter((l) => p.lessonsDone.includes(l.id)).length;
  const labDone = p.labsDone.includes(blockCode);
  if (lessonsDone === block.lessons.length && labDone && block.lessons.length > 0) return "done";
  if (lessonsDone > 0 || labDone) return "in-progress";
  return "todo";
}
