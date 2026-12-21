"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Lang } from "./i18n";
import type { ErrorTag } from "./math";

export interface Progress {
  lang: Lang;
  lessonsDone: string[];
  labDone: boolean;
  exerciseXp: number;
  solved: number;
  errors: Partial<Record<ErrorTag, number>>;
}

const KEY = "mathe-teacher-v1";
const empty: Progress = { lang: "de", lessonsDone: [], labDone: false, exerciseXp: 0, solved: 0, errors: {} };

interface Ctx {
  p: Progress;
  xp: number;
  setLang: (l: Lang) => void;
  completeLesson: (id: string) => void;
  completeLab: () => void;
  recordExercise: (solved: boolean, correctFirstTry: boolean, errorTag?: ErrorTag) => void;
  reset: () => void;
}

const ProgressCtx = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Progress>(empty);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setP({ ...empty, ...JSON.parse(raw) });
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
    xp: p.lessonsDone.length * 20 + (p.labDone ? 60 : 0) + p.exerciseXp,
    setLang: (lang) => setP((s) => ({ ...s, lang })),
    completeLesson: (id) =>
      setP((s) => (s.lessonsDone.includes(id) ? s : { ...s, lessonsDone: [...s.lessonsDone, id] })),
    completeLab: () => setP((s) => ({ ...s, labDone: true })),
    recordExercise: (solved, correctFirstTry, errorTag) =>
      setP((s) => ({
        ...s,
        solved: s.solved + (solved ? 1 : 0),
        exerciseXp: s.exerciseXp + (correctFirstTry ? 5 : 2),
        errors: errorTag
          ? { ...s.errors, [errorTag]: (s.errors[errorTag] ?? 0) + 1 }
          : s.errors,
      })),
    reset: () => setP((s) => ({ ...empty, lang: s.lang })),
  }), [p]);

  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressCtx);
  if (!ctx) throw new Error("useProgress fuori da ProgressProvider");
  return ctx;
}
