// Export dati account (puro, testato) + frase di conferma cancellazione.
import { progressXp, sanitizeProgress } from "./progress-merge.ts";
import type { Progress } from "./progress-types.ts";

export interface AccountExport {
  app: "mathe-teacher";
  exportVersion: 1;
  exportedAt: string;
  account: { id: string; name: string | null; email: string | null };
  progress: Progress & { totalXp: number };
  recordCreatedAt: string | null;
  recordUpdatedAt: string | null;
}

export function buildAccountExport(
  input: {
    user: { id: string; name: string | null; email: string | null };
    progress: unknown;
    createdAt?: string | null;
    updatedAt?: string | null;
  },
  now: Date,
): AccountExport {
  const progress = sanitizeProgress(input.progress);
  return {
    app: "mathe-teacher",
    exportVersion: 1,
    exportedAt: now.toISOString(),
    account: { id: input.user.id, name: input.user.name, email: input.user.email },
    progress: { ...progress, totalXp: progressXp(progress) },
    recordCreatedAt: input.createdAt ?? null,
    recordUpdatedAt: input.updatedAt ?? null,
  };
}

/** Parola da digitare per cancellare l'account (uguale in DE/IT/EN). */
export const DELETE_CONFIRMATION = "DELETE";

export function isDeleteConfirmed(value: unknown): boolean {
  return typeof value === "string" && value.trim().toUpperCase() === DELETE_CONFIRMATION;
}
