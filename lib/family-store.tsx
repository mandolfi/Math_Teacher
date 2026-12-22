"use client";

// Store famiglia (UI): stato locale in localStorage, dominio puro in
// lib/family.ts. Limite onesto di questa fase: tutto vive su QUESTO
// dispositivo. Il codice invito e "unisciti" registrano solo il codice e
// un genitore ospite in locale; la sincronizzazione vera tra i due
// genitori (e tra dispositivi) arriva con /api/family lato server.
// Fino ad allora il trasferimento tra dispositivi è export/import JSON
// (mergeFamily), esposto nella pagina /familie.
//
// Ruoli: "parent" può tutto; "child" può solo chiedere premi per sé.
// Il ritorno al profilo genitore non chiede PIN: su un dispositivo
// condiviso questo NON è una barriera di sicurezza (il PIN bambino
// protegge solo l'ingresso nel profilo bambino, es. dai fratelli).
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";
import {
  decideRedemption, emptyFamily, hashPin, isValidInviteCode, makeInviteCode,
  mergeFamily, normalizeInviteCode, requestRedemption, sanitizeFamily, verifyPin,
  type ChildProfile, type FamilyState, type RedemptionError, type RewardKind,
  type RewardRule,
} from "./family";

export const FAMILY_STORAGE_KEY = "mathe-teacher-family-v1";
const SESSION_KEY = "mathe-teacher-family-session-v1";

export type FamilyRole = "parent" | "child";

export interface NewRuleInput {
  childId: string;
  kind: RewardKind;
  title: string;
  xpCost: number;
}

export type RequestRewardResult =
  | { ok: true }
  | { ok: false; error: RedemptionError | "not-child" | "no-family" };

interface FamilyCtx {
  /** null = nessuna famiglia su questo dispositivo */
  family: FamilyState | null;
  loaded: boolean;
  role: FamilyRole;
  activeChildId: string | null;
  activeChild: ChildProfile | null;
  createFamily: (name: string) => boolean;
  joinFamily: (code: string) => boolean;
  addChild: (nickname: string, avatar: string, grade: number, pin: string) => string | null;
  addRule: (input: NewRuleInput) => boolean;
  /** attiva/disattiva una regola (solo genitore; mai cancella lo storico) */
  setRuleActive: (ruleId: string, active: boolean) => boolean;
  requestReward: (ruleId: string, earnedTotal: number) => RequestRewardResult;
  decide: (redemptionId: string, approve: boolean) => boolean;
  /**
   * Entra nel profilo bambino (PIN richiesto se impostato) o torna al
   * genitore con id=null (sempre consentito). Ritorna false se PIN errato
   * o bambino inesistente.
   */
  setActiveChild: (id: string | null, pin?: string) => boolean;
  exportFamilyJson: () => string | null;
  importFamilyJson: (text: string) => boolean;
  deleteFamily: () => boolean;
}

const FamilyContext = createContext<FamilyCtx | null>(null);

function newId(prefix: string): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") return `${prefix}:${c.randomUUID()}`;
  return `${prefix}:${Date.now().toString(36)}:${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * A quale bambino attribuire i progressi di questo dispositivo?
 * Oggi esiste UN solo Progress per dispositivo/account (p.profileId dice
 * di chi è, null = titolare). Finché non c'è un Progress per bambino:
 * - se profileId punta a un bambino, i progressi sono suoi;
 * - se profileId è null, sono del primo bambino creato (il caso comune:
 *   un figlio che già usava l'app, poi il genitore crea la famiglia);
 * - gli altri bambini risultano a 0 su questo dispositivo, invece di
 *   condividere lo stesso saldo (che permetterebbe di spendere due
 *   volte gli stessi XP).
 */
export function earnedTotalForChild(
  childId: string,
  children: ChildProfile[],
  profileId: string | null,
  totalXp: number,
): number {
  if (profileId) return profileId === childId ? totalXp : 0;
  return children[0]?.id === childId ? totalXp : 0;
}

export function FamilyProvider({ children }: { children: React.ReactNode }) {
  const [family, setFamily] = useState<FamilyState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [role, setRole] = useState<FamilyRole>("parent");
  const [activeChildId, setActiveChildId] = useState<string | null>(null);
  const familyRef = useRef<FamilyState | null>(null);
  familyRef.current = family;
  const roleRef = useRef(role);
  roleRef.current = role;
  const activeChildRef = useRef(activeChildId);
  activeChildRef.current = activeChildId;

  // Lettura iniziale: sanitizeFamily in lettura, mai fidarsi del JSON.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(FAMILY_STORAGE_KEY);
      if (raw) setFamily(sanitizeFamily(JSON.parse(raw)));
      const sessionRaw = localStorage.getItem(SESSION_KEY);
      if (sessionRaw) {
        const s = JSON.parse(sessionRaw) as { role?: unknown; activeChildId?: unknown };
        if (s.role === "child" && typeof s.activeChildId === "string") {
          setRole("child");
          setActiveChildId(s.activeChildId);
        }
      }
    } catch { /* dati locali illeggibili: si riparte senza famiglia */ }
    setLoaded(true);
  }, []);

  // Persistenza + coerenza: se il bambino attivo sparisce (import/delete
  // da un'altra scheda), si torna al genitore.
  useEffect(() => {
    if (!loaded) return;
    try {
      if (family) localStorage.setItem(FAMILY_STORAGE_KEY, JSON.stringify(family));
      else localStorage.removeItem(FAMILY_STORAGE_KEY);
      localStorage.setItem(SESSION_KEY, JSON.stringify({ role, activeChildId }));
    } catch { /* storage pieno/non disponibile: lo stato resta in memoria */ }
    if (role === "child" && (!family || !family.children.some((c) => c.id === activeChildId))) {
      setRole("parent");
      setActiveChildId(null);
    }
  }, [family, role, activeChildId, loaded]);

  // Altre schede dello stesso dispositivo: ricarica sanitizzata.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== FAMILY_STORAGE_KEY) return;
      try {
        setFamily(e.newValue ? sanitizeFamily(JSON.parse(e.newValue)) : null);
      } catch { /* ignora payload illeggibile da altra scheda */ }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const isParent = useCallback(() => roleRef.current === "parent", []);

  const createFamily = useCallback((name: string): boolean => {
    if (!isParent() || familyRef.current) return false;
    const base = emptyFamily(name);
    setFamily({
      ...base,
      inviteCode: makeInviteCode(Math.random),
      // Identificativo locale finché /api/family non assegna gli account.
      parents: ["local-parent"],
    });
    return true;
  }, [isParent]);

  const joinFamily = useCallback((code: string): boolean => {
    if (!isParent() || familyRef.current) return false;
    if (!isValidInviteCode(code)) return false;
    // Locale: registra codice + genitore ospite. Bambini/regole/saldi
    // NON arrivano da soli: li porta la sync server (/api/family) o un
    // import JSON dall'altro dispositivo. La UI lo dice esplicitamente.
    setFamily({
      ...emptyFamily(),
      inviteCode: normalizeInviteCode(code),
      parents: ["guest-parent"],
    });
    return true;
  }, [isParent]);

  const addChild = useCallback(
    (nickname: string, avatar: string, grade: number, pin: string): string | null => {
      const fam = familyRef.current;
      if (!isParent() || !fam) return null;
      const cleanName = nickname.trim().slice(0, 40);
      if (!cleanName) return null;
      const child: ChildProfile = {
        id: newId("child"),
        nickname: cleanName,
        avatar: avatar.trim().slice(0, 8) || "🙂",
        grade: Math.min(13, Math.max(1, Math.round(grade) || 5)),
        pinHash: pin ? hashPin(pin) : "",
      };
      setFamily({ ...fam, children: [...fam.children, child] });
      return child.id;
    },
    [isParent],
  );

  const addRule = useCallback((input: NewRuleInput): boolean => {
    const fam = familyRef.current;
    if (!isParent() || !fam) return false;
    const title = input.title.trim().slice(0, 120);
    const xpCost = Math.round(input.xpCost);
    if (!title || !Number.isFinite(xpCost) || xpCost <= 0) return false;
    if (!fam.children.some((c) => c.id === input.childId)) return false;
    const rule: RewardRule = {
      id: newId("rule"),
      childId: input.childId,
      kind: input.kind,
      title,
      xpCost,
      active: true,
    };
    setFamily({ ...fam, rules: [...fam.rules, rule] });
    return true;
  }, [isParent]);

  const setRuleActive = useCallback((ruleId: string, active: boolean): boolean => {
    const fam = familyRef.current;
    if (!isParent() || !fam) return false;
    if (!fam.rules.some((r) => r.id === ruleId)) return false;
    setFamily({
      ...fam,
      rules: fam.rules.map((r) => (r.id === ruleId ? { ...r, active } : r)),
    });
    return true;
  }, [isParent]);

  const requestReward = useCallback(
    (ruleId: string, earnedTotal: number): RequestRewardResult => {
      const fam = familyRef.current;
      if (!fam) return { ok: false, error: "no-family" };
      // Solo il bambino attivo chiede, e solo regole sue: un genitore in
      // vista genitore non può "chiedere a nome" del bambino da qui.
      if (roleRef.current !== "child" || !activeChildRef.current) {
        return { ok: false, error: "not-child" };
      }
      const rule = fam.rules.find((r) => r.id === ruleId);
      if (!rule || rule.childId !== activeChildRef.current) {
        return { ok: false, error: "rule-not-found" };
      }
      const result = requestRedemption(
        fam, ruleId, earnedTotal, new Date().toISOString(),
      );
      if (result.error) return { ok: false, error: result.error };
      setFamily(result.state);
      return { ok: true };
    },
    [],
  );

  const decide = useCallback((redemptionId: string, approve: boolean): boolean => {
    const fam = familyRef.current;
    if (!isParent() || !fam) return false;
    const next = decideRedemption(fam, redemptionId, approve);
    if (next === fam) return false;
    setFamily(next);
    return true;
  }, [isParent]);

  const setActiveChild = useCallback((id: string | null, pin?: string): boolean => {
    if (id === null) {
      setRole("parent");
      setActiveChildId(null);
      return true;
    }
    const fam = familyRef.current;
    const child = fam?.children.find((c) => c.id === id);
    if (!child) return false;
    if (roleRef.current === "child" && activeChildRef.current === id) return true;
    if (child.pinHash && !verifyPin(pin ?? "", child.pinHash)) return false;
    setRole("child");
    setActiveChildId(id);
    return true;
  }, []);

  const exportFamilyJson = useCallback((): string | null => {
    if (!isParent() || !familyRef.current) return null;
    return JSON.stringify(
      { app: "mathe-teacher", kind: "family", version: 1, family: familyRef.current },
      null, 2,
    );
  }, [isParent]);

  const importFamilyJson = useCallback((text: string): boolean => {
    if (!isParent()) return false;
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { return false; }
    const raw = (parsed as { family?: unknown } | null)?.family ?? parsed;
    const imported = sanitizeFamily(raw);
    // Un file senza codice invito e senza bambini non è una famiglia:
    // meglio rifiutare che azzerare/merged-spazzatura.
    if (!imported.inviteCode && imported.children.length === 0) return false;
    const current = familyRef.current;
    setFamily(current ? mergeFamily(current, imported) : imported);
    return true;
  }, [isParent]);

  const deleteFamily = useCallback((): boolean => {
    if (!isParent() || !familyRef.current) return false;
    setFamily(null);
    setRole("parent");
    setActiveChildId(null);
    return true;
  }, [isParent]);

  const value = useMemo<FamilyCtx>(() => ({
    family,
    loaded,
    role,
    activeChildId,
    activeChild: family?.children.find((c) => c.id === activeChildId) ?? null,
    createFamily, joinFamily, addChild, addRule, setRuleActive,
    requestReward, decide, setActiveChild,
    exportFamilyJson, importFamilyJson, deleteFamily,
  }), [
    family, loaded, role, activeChildId, createFamily, joinFamily, addChild,
    addRule, setRuleActive, requestReward, decide, setActiveChild,
    exportFamilyJson, importFamilyJson, deleteFamily,
  ]);

  return <FamilyContext.Provider value={value}>{children}</FamilyContext.Provider>;
}

export function useFamily(): FamilyCtx {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error("useFamily fuori da FamilyProvider");
  return ctx;
}
