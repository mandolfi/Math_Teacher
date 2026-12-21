"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Lang } from "./i18n";
import type { ErrorTag } from "./math";

export type { Progress, SchulaufgabeResult } from "./progress-types";
import { emptyProgress, migrateProgress, type Progress, type SchulaufgabeResult } from "./progress-types";

const KEY = "mathe-teacher-v1";
const empty = emptyProgress;

interface Ctx {
  p: Progress;
  xp: number;
  setLang: (l: Lang) => void;
  completeLesson: (id: string) => void;
  completeLab: (blockCode: string, xp: number) => void;
  isLabDone: (blockCode: string) => boolean;
  recordExercise: (solved: boolean, correctFirstTry: boolean, errorTag?: ErrorTag) => void;
  recordSchulaufgabe: (r: SchulaufgabeResult) => void;
  recordErrors: (tags: ErrorTag[]) => void;
  reset: () => void;
}

const ProgressCtx = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Progress>(empty);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setP(migrateProgress(JSON.parse(raw)));
    } catch { /* progressi locali non leggibili: si riparte da zero */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(KEY, JSON.stringify(p));
      document.documentElement.lang = p.lang;
    }
  }, [p, loaded]);

  const value = useMemo<Ctx>(() => ({
    p,
    xp: p.lessonsDone.length * 20
      + Object.values(p.labsXp).reduce((s, v) => s + v, 0)
      + p.exerciseXp,
    setLang: (lang) => setP((s) => ({ ...s, lang })),
    completeLesson: (id) =>
      setP((s) => (s.lessonsDone.includes(id) ? s : { ...s, lessonsDone: [...s.lessonsDone, id] })),
    completeLab: (blockCode, xp) =>
      setP((s) => s.labsDone.includes(blockCode) ? s : {
        ...s,
        labsDone: [...s.labsDone, blockCode],
        labsXp: { ...s.labsXp, [blockCode]: xp },
      }),
    isLabDone: (blockCode) => p.labsDone.includes(blockCode),
    recordExercise: (solved, correctFirstTry, errorTag) =>
      setP((s) => ({
        ...s,
        solved: s.solved + (solved ? 1 : 0),
        exerciseXp: s.exerciseXp + (solved ? (correctFirstTry ? 5 : 2) : 0),
        errors: errorTag
          ? { ...s.errors, [errorTag]: (s.errors[errorTag] ?? 0) + 1 }
          : s.errors,
        attempts: errorTag
          ? { ...s.attempts, [errorTag]: (s.attempts[errorTag] ?? 0) + 1 }
          : s.attempts,
      })),
    recordSchulaufgabe: (r) =>
      setP((s) => ({ ...s, schulaufgaben: [r, ...s.schulaufgaben].slice(0, 30) })),
    recordErrors: (tags) =>
      setP((s) => {
        const errors = { ...s.errors };
        const attempts = { ...s.attempts };
        for (const tag of tags) {
          errors[tag] = (errors[tag] ?? 0) + 1;
          attempts[tag] = (attempts[tag] ?? 0) + 1;
        }
        return { ...s, errors, attempts };
      }),
    reset: () => setP((s) => ({ ...empty, lang: s.lang })),
  }), [p]);

  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressCtx);
  if (!ctx) throw new Error("useProgress fuori da ProgressProvider");
  return ctx;
}
