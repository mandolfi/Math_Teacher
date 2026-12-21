"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "./i18n";
import type { ErrorTag } from "./math";
import { authClient } from "./auth/client";
import { mergeProgress, progressXp, sanitizeProgress } from "./progress-merge";

export type { Progress, SchulaufgabeResult } from "./progress-types";
import { emptyProgress, migrateProgress, type Progress, type SchulaufgabeResult } from "./progress-types";

const KEY = "mathe-teacher-v1";
const OWNER_KEY = "mathe-teacher-owner";
const empty = emptyProgress;

export type AccountStatus = "loading" | "guest" | "signed-in" | "offline" | "unconfigured";
export type SyncState = "idle" | "syncing" | "synced" | "offline";
export interface AccountUser { id: string; name: string | null; email: string | null }

interface Ctx {
  p: Progress;
  xp: number;
  accountStatus: AccountStatus;
  user: AccountUser | null;
  syncState: SyncState;
  signOut: () => Promise<void>;
  clearAfterAccountDelete: () => void;
  setLang: (l: Lang) => void;
  completeLesson: (id: string) => void;
  completeLab: (blockCode: string, xp: number) => void;
  isLabDone: (blockCode: string) => boolean;
  recordExercise: (solved: boolean, correctFirstTry: boolean, errorTag?: ErrorTag) => void;
  recordSchulaufgabe: (r: SchulaufgabeResult) => void;
  recordBossBadge: (blockCode: string) => void;
  recordErrors: (tags: ErrorTag[]) => void;
  reset: () => void;
}

const ProgressCtx = createContext<Ctx | null>(null);

async function postProgress(progress: Progress, reset = false): Promise<Progress | null> {
  const res = await fetch("/api/progress", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ progress, ...(reset ? { reset: true } : {}) }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { progress?: unknown };
  return sanitizeProgress(data.progress);
}

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Progress>(empty);
  const [loaded, setLoaded] = useState(false);
  const [accountStatus, setAccountStatus] = useState<AccountStatus>("loading");
  const [user, setUser] = useState<AccountUser | null>(null);
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const syncReady = useRef(false);
  const pendingReset = useRef(false);
  const lastSyncedJson = useRef<string | null>(null);
  const pRef = useRef(p);
  pRef.current = p;

  // 1) Local progress first (guest mode works exactly as before), then
  //    account check + first-login migration / merge.
  useEffect(() => {
    let local = empty;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) local = migrateProgress(JSON.parse(raw));
      // Migrazione badge Boss fase 4 (registro locale provvisorio -> progressi sync)
      try {
        const legacy = JSON.parse(localStorage.getItem("mathe-teacher-boss-badges-v1") ?? "[]") as { block?: unknown }[];
        const codes = legacy.map((b) => b?.block).filter((c): c is string => typeof c === "string");
        if (codes.length) local = { ...local, bossBadges: [...new Set([...local.bossBadges, ...codes])] };
      } catch { /* registro legacy illeggibile: ignorato */ }
    } catch { /* progressi locali non leggibili: si riparte da zero */ }
    setP(local);
    setLoaded(true);

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/progress", { credentials: "same-origin" });
        if (cancelled) return;
        if (res.status === 503) { setAccountStatus("unconfigured"); return; }
        if (res.status === 401) { setAccountStatus("guest"); return; }
        if (!res.ok) throw new Error("progress unavailable");
        const data = (await res.json()) as { user?: AccountUser; progress?: unknown };
        const remote = sanitizeProgress(data.progress);
        const accountUser = data.user ?? null;
        // Shared-device guard: local progress that belongs to a DIFFERENT
        // account is never merged into this one; the remote state wins.
        let owner: string | null = null;
        try { owner = localStorage.getItem(OWNER_KEY); } catch { /* ignore */ }
        const foreignLocal = Boolean(owner && accountUser && owner !== accountUser.id);
        const merged = foreignLocal ? remote : mergeProgress(local, remote);
        if (accountUser) {
          try { localStorage.setItem(OWNER_KEY, accountUser.id); } catch { /* ignore */ }
        }
        setUser(accountUser);
        setAccountStatus("signed-in");
        setP(merged);
        // Migration: push the merged state back (union/max server-side too).
        setSyncState("syncing");
        const saved = await postProgress(merged).catch(() => null);
        if (cancelled) return;
        if (saved) {
          const final = mergeProgress(merged, saved);
          lastSyncedJson.current = JSON.stringify(final);
          setP(final);
          setSyncState("synced");
        } else {
          setSyncState("offline");
        }
        syncReady.current = true;
      } catch {
        if (!cancelled) {
          setAccountStatus("offline");
          setSyncState("offline");
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // 2) Always keep the local copy up to date (offline fallback).
  useEffect(() => {
    if (loaded) {
      try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* ignore */ }
      document.documentElement.lang = p.lang;
    }
  }, [p, loaded]);

  // 3) Debounced sync while signed in. Failures never block the app:
  //    progress stays local and the next change (or reload) retries.
  useEffect(() => {
    if (!loaded || accountStatus !== "signed-in" || !syncReady.current) return;
    const json = JSON.stringify(p);
    if (!pendingReset.current && json === lastSyncedJson.current) return;
    setSyncState("syncing");
    const id = setTimeout(() => {
      const reset = pendingReset.current;
      pendingReset.current = false;
      postProgress(pRef.current, reset)
        .then((saved) => {
          if (!saved) { setSyncState("offline"); return; }
          const final = reset ? saved : mergeProgress(pRef.current, saved);
          lastSyncedJson.current = JSON.stringify(final);
          if (JSON.stringify(final) !== JSON.stringify(pRef.current)) setP(final);
          setSyncState("synced");
        })
        .catch(() => setSyncState("offline"));
    }, 800);
    return () => clearTimeout(id);
  }, [p, loaded, accountStatus]);

  const signOut = useCallback(async () => {
    try { await authClient.signOut(); } catch { /* still leave */ }
    syncReady.current = false;
    setUser(null);
    setAccountStatus("guest");
    setSyncState("idle");
    // Local progress stays on the device (guest mode), tagged with its
    // owner so it is never merged into a different account.
  }, []);

  const clearAfterAccountDelete = useCallback(() => {
    syncReady.current = false;
    pendingReset.current = false;
    lastSyncedJson.current = null;
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(OWNER_KEY);
    } catch { /* ignore */ }
    setP((s) => ({ ...empty, lang: s.lang }));
    setUser(null);
    setAccountStatus("guest");
    setSyncState("idle");
  }, []);

  const value = useMemo<Ctx>(() => ({
    p,
    xp: progressXp(p),
    accountStatus,
    user,
    syncState,
    signOut,
    clearAfterAccountDelete,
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
    recordBossBadge: (blockCode) =>
      setP((s) => (s.bossBadges.includes(blockCode)
        ? s
        : { ...s, bossBadges: [...s.bossBadges, blockCode] })),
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
    reset: () => {
      pendingReset.current = true;
      setP((s) => ({ ...empty, lang: s.lang }));
    },
  }), [p, accountStatus, user, syncState, signOut, clearAfterAccountDelete]);

  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressCtx);
  if (!ctx) throw new Error("useProgress fuori da ProgressProvider");
  return ctx;
}
