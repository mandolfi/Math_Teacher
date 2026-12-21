// Helper condivisi generatori fase 4 (boss/sach/interazioni).
import type { ErrorTag } from "../math.ts";

export interface Trap { value: number; tag: ErrorTag }

/** Toglie trappole uguali alla risposta o duplicate (checkGenExercise). */
export function cleanTraps(answer: number, traps: Trap[], tolerance = 0): Trap[] {
  const seen = new Set<number>();
  return traps.filter((t) => {
    if (!Number.isFinite(t.value)) return false;
    if (Math.abs(t.value - answer) <= Math.max(tolerance, 1e-9)) return false;
    const key = Math.round(t.value * 1000);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Arrotonda a centesimi (denaro) evitando code binarie. */
export const cents = (n: number): number => Math.round(n * 100) / 100;
