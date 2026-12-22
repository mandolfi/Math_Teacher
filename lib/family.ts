// Piattaforma famiglia — dominio puro (fase 5).
//
// Modello: i genitori definiscono regole premio (RewardRule) per un
// bambino; il bambino chiede il riscatto (Redemption pending), un
// genitore approva o rifiuta. Solo l'approvazione scala XP.
//
// Due saldi distinti, mai confusi:
// - XP totali / livello: guadagnati per sempre (progressXp + ledger),
//   NON calano mai spendendo — il livello non si perde comprando premi.
// - Saldo spendibile: earnedTotalXp - riscatti approvati. È la "moneta"
//   dell'economia familiare.
//
// Semantica delle regole (xpCost ha un doppio ruolo dichiarato):
// - daily/weekly: xpCost è la soglia da guadagnare nel periodo
//   (es. 15 XP oggi per mantenere 45 min di Switch) E l'importo che
//   viene scalato dal saldo spendibile all'approvazione. Quindi una
//   regola giornaliera da 15 XP consuma i 15 XP guadagnati quel giorno:
//   quei XP non restano anche disponibili per un premio goal. È una
//   conversione, non un doppio uso degli stessi XP. Se un genitore
//   vuole un privilegio "gratuito" al raggiungimento della soglia,
//   questo modello non lo rappresenta: serve una regola separata.
// - goal/allowance: xpCost è il prezzo in saldo spendibile accumulato.
//
// Tutto qui è puro e sincrono: niente storage, rete o Date.now().
// Timestamp e rng arrivano dal chiamante, così i test sono deterministici.
import { xpInRange, xpOnDay, type XpEvent } from "./xp-ledger.ts";

export interface ChildProfile {
  id: string;
  nickname: string;
  /** emoji o breve stringa mostrata come avatar */
  avatar: string;
  grade: number;
  /** hash del PIN (vedi hashPin), mai il PIN in chiaro */
  pinHash: string;
}

export type RewardKind = "daily" | "weekly" | "goal" | "allowance";

export interface RewardRule {
  id: string;
  childId: string;
  kind: RewardKind;
  title: string;
  xpCost: number;
  active: boolean;
}

export type RedemptionStatus = "pending" | "approved" | "rejected";

export interface Redemption {
  id: string;
  ruleId: string;
  childId: string;
  /** ISO timestamp della richiesta */
  ts: string;
  status: RedemptionStatus;
  /** snapshot del costo al momento della richiesta */
  xpCost: number;
  /** snapshot del titolo: la regola può cambiare/ sparire dopo */
  title: string;
}

export interface FamilyState {
  familyName: string;
  inviteCode: string;
  /** identificativi genitori (email/id account), max atteso 2 */
  parents: string[];
  children: ChildProfile[];
  rules: RewardRule[];
  redemptions: Redemption[];
}

export const MAX_CHILDREN = 20;
export const MAX_RULES = 100;
export const MAX_REDEMPTIONS = 500;
export const MAX_PARENTS = 10;

export function emptyFamily(name?: string): FamilyState {
  return {
    familyName: (name ?? "").trim().slice(0, 80),
    inviteCode: "",
    parents: [],
    children: [],
    rules: [],
    redemptions: [],
  };
}

// --- Codice invito -------------------------------------------------------
// 6 caratteri leggibili a voce / dettabili: niente 0/O, 1/I (e niente
// minuscole). 32 simboli => 32^6 ≈ 1 miliardo di combinazioni: è un
// codice di invito familiare, non un segreto crittografico; il server
// deve comunque limitarne i tentativi.
const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeInviteCode(rng: () => number): string {
  let out = "";
  for (let i = 0; i < 6; i++) {
    const r = rng();
    const idx = Number.isFinite(r)
      ? Math.min(INVITE_ALPHABET.length - 1, Math.max(0, Math.floor(r * INVITE_ALPHABET.length)))
      : 0;
    out += INVITE_ALPHABET[idx];
  }
  return out;
}

/** Accetta spazi ai bordi e minuscole (normalizza), poi valida stretto. */
export function isValidInviteCode(s: unknown): boolean {
  if (typeof s !== "string") return false;
  const norm = s.trim().toUpperCase();
  return norm.length === 6 && [...norm].every((c) => INVITE_ALPHABET.includes(c));
}

export function normalizeInviteCode(s: string): string {
  return s.trim().toUpperCase();
}

// --- PIN bambino ---------------------------------------------------------
// Hash sincrono NON crittografico (FNV-1a a 64 bit simulato con due
// lane da 32 bit + mixing finale). Scopo: non salvare il PIN in chiaro
// in localStorage e impedire a un fratello di aprire il profilo altrui
// con un'occhiata ai dati. NON è protezione da un attaccante: un PIN
// di 4 cifre si brute-forza in millisecondi qualunque hash si usi.
// Non usarlo mai come credenziale account/server.
export function hashPin(pin: string): string {
  const input = `mathe-teacher:child-pin:v1:${pin}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193 ^ 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
    h2 ^= h2 >>> 13;
  }
  h1 ^= h1 >>> 16;
  h2 ^= h2 >>> 16;
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return `pin1:${hex(h1)}${hex(h2)}`;
}

export function verifyPin(pin: string, hash: string): boolean {
  if (typeof pin !== "string" || typeof hash !== "string" || !hash) return false;
  const computed = hashPin(pin);
  if (computed.length !== hash.length) return false;
  let diff = 0;
  for (let i = 0; i < computed.length; i++) {
    diff |= computed.charCodeAt(i) ^ hash.charCodeAt(i);
  }
  return diff === 0;
}

// --- Saldo spendibile ----------------------------------------------------

/** XP già spesi: solo riscatti APPROVATI del bambino. */
export function spentXp(state: FamilyState, childId: string): number {
  return state.redemptions
    .filter((r) => r.childId === childId && r.status === "approved")
    .reduce((s, r) => s + r.xpCost, 0);
}

/**
 * Saldo spendibile = XP totali guadagnati - XP spesi in premi approvati.
 * earnedTotalXp viene da progressXp/ledger del bambino (fuori da qui).
 * Mai negativo: se i dati sono incoerenti (es. merge di due dispositivi
 * che hanno approvato entrambi), il saldo si ferma a 0, non va in debito.
 */
export function spendableBalance(
  earnedTotalXp: number,
  state: FamilyState,
  childId: string,
): number {
  const earned = Number.isFinite(earnedTotalXp) ? Math.max(0, earnedTotalXp) : 0;
  return Math.max(0, earned - spentXp(state, childId));
}

/** XP "prenotati" da richieste pending: non spesi, ma non ri-spendibili. */
export function pendingXp(state: FamilyState, childId: string): number {
  return state.redemptions
    .filter((r) => r.childId === childId && r.status === "pending")
    .reduce((s, r) => s + r.xpCost, 0);
}

// --- Progresso regola ----------------------------------------------------

export interface RuleProgress {
  earned: number;
  needed: number;
  done: boolean;
  /** 0..100, cappato */
  pct: number;
}

/** Giorno YYYY-MM-DD spostato di `delta` giorni (aritmetica UTC, niente DST). */
export function shiftDay(day: string, delta: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return day;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + delta));
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/**
 * Quanto è vicino il bambino a poter riscattare la regola.
 * - daily: XP guadagnati oggi (ledger, opening escluso via xpOnDay)
 * - weekly: XP negli ultimi 7 giorni inclusi (today-6 .. today)
 * - goal/allowance: saldo spendibile attuale (`balance`)
 * Nota: per daily/weekly `earned` è il ritmo del periodo, ma il riscatto
 * richiede ANCHE saldo spendibile sufficiente (vedi requestRedemption).
 */
export function ruleProgress(
  rule: RewardRule,
  events: XpEvent[],
  balance: number,
  today: string,
): RuleProgress {
  const needed = Math.max(0, rule.xpCost);
  let earned: number;
  switch (rule.kind) {
    case "daily":
      earned = xpOnDay(events, today);
      break;
    case "weekly":
      earned = xpInRange(events, shiftDay(today, -6), today);
      break;
    case "goal":
    case "allowance":
      earned = Math.max(0, balance);
      break;
  }
  return {
    earned,
    needed,
    done: earned >= needed,
    pct: needed > 0 ? Math.min(100, Math.round((earned / needed) * 100)) : 100,
  };
}

// --- Riscatti ------------------------------------------------------------

export type RedemptionError =
  | "rule-not-found"
  | "rule-inactive"
  | "insufficient-balance"
  | "already-pending";

export interface RedemptionRequestResult {
  state: FamilyState;
  error?: RedemptionError;
  redemption?: Redemption;
}

/**
 * Crea una richiesta pending. NON scala XP: lo scalare avviene solo
 * all'approvazione (decideRedemption), così un rifiuto non costa nulla.
 *
 * Validazioni:
 * - regola esistente e attiva;
 * - niente doppia pending sulla stessa regola (un premio alla volta);
 * - saldo disponibile sufficiente per TUTTI i tipi di regola, incluse
 *   daily/weekly (il costo si scala comunque dal saldo: vedi header).
 *   "Disponibile" = saldo spendibile - pending già in attesa del
 *   bambino: due richieste diverse non possono prenotare gli stessi XP
 *   e poi essere approvate entrambe andando sotto zero.
 *
 * In caso di errore ritorna lo stato originale (stessa reference).
 */
export function requestRedemption(
  state: FamilyState,
  ruleId: string,
  earnedTotalXp: number,
  ts: string,
): RedemptionRequestResult {
  const rule = state.rules.find((r) => r.id === ruleId);
  if (!rule) return { state, error: "rule-not-found" };
  if (!rule.active) return { state, error: "rule-inactive" };
  const duplicate = state.redemptions.some(
    (r) => r.ruleId === ruleId && r.status === "pending",
  );
  if (duplicate) return { state, error: "already-pending" };
  const available =
    spendableBalance(earnedTotalXp, state, rule.childId) -
    pendingXp(state, rule.childId);
  if (available < rule.xpCost) return { state, error: "insufficient-balance" };

  // Id deterministico ma unico anche per richieste ripetute allo stesso ts.
  let id = `red:${ruleId}:${ts}`;
  let n = 2;
  while (state.redemptions.some((r) => r.id === id)) {
    id = `red:${ruleId}:${ts}:${n}`;
    n += 1;
  }
  const redemption: Redemption = {
    id,
    ruleId,
    childId: rule.childId,
    ts,
    status: "pending",
    xpCost: rule.xpCost,
    title: rule.title,
  };
  return {
    state: { ...state, redemptions: [...state.redemptions, redemption] },
    redemption,
  };
}

/**
 * Decisione genitore: solo pending -> approved/rejected.
 * Idempotente: decidere un riscatto già deciso (o inesistente) ritorna
 * lo stato invariato (stessa reference) — un doppio tap o un retry di
 * rete non possono scalare due volte.
 */
export function decideRedemption(
  state: FamilyState,
  redemptionId: string,
  approve: boolean,
): FamilyState {
  const target = state.redemptions.find((r) => r.id === redemptionId);
  if (!target || target.status !== "pending") return state;
  return {
    ...state,
    redemptions: state.redemptions.map((r) =>
      r.id === redemptionId
        ? { ...r, status: approve ? ("approved" as const) : ("rejected" as const) }
        : r,
    ),
  };
}

// --- Sanitizzazione (localStorage / API) ---------------------------------
// Mai throw: input spazzatura => FamilyState valida (al limite vuota).
// Limiti di dimensione su ogni collezione e stringa: un payload enorme
// o malevolo non deve gonfiare storage né UI.

const REWARD_KINDS: RewardKind[] = ["daily", "weekly", "goal", "allowance"];
const STATUSES: RedemptionStatus[] = ["pending", "approved", "rejected"];

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function str(v: unknown, max: number, fallback = ""): string {
  return typeof v === "string" ? v.trim().slice(0, max) : fallback;
}
function num(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  return Math.min(max, Math.max(min, Math.round(num(v, fallback))));
}

function sanitizeChild(raw: unknown): ChildProfile | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 80);
  if (!id) return null;
  return {
    id,
    nickname: str(raw.nickname, 40, "Kind"),
    avatar: str(raw.avatar, 8, "🙂") || "🙂",
    grade: clampInt(raw.grade, 1, 13, 5),
    pinHash: str(raw.pinHash, 128),
  };
}

function sanitizeRule(raw: unknown): RewardRule | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 80);
  const childId = str(raw.childId, 80);
  if (!id || !childId) return null;
  if (!REWARD_KINDS.includes(raw.kind as RewardKind)) return null;
  const xpCost = clampInt(raw.xpCost, 0, 1_000_000, 0);
  if (xpCost <= 0) return null; // una regola a costo 0 è un errore dati
  return {
    id,
    childId,
    kind: raw.kind as RewardKind,
    title: str(raw.title, 120, "Belohnung"),
    xpCost,
    active: raw.active !== false,
  };
}

function sanitizeRedemption(raw: unknown): Redemption | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 160);
  const ruleId = str(raw.ruleId, 80);
  const childId = str(raw.childId, 80);
  if (!id || !ruleId || !childId) return null;
  if (!STATUSES.includes(raw.status as RedemptionStatus)) return null;
  return {
    id,
    ruleId,
    childId,
    ts: str(raw.ts, 40),
    status: raw.status as RedemptionStatus,
    xpCost: clampInt(raw.xpCost, 0, 1_000_000, 0),
    title: str(raw.title, 120),
  };
}

function dedupeById<T extends { id: string }>(items: T[], max: number): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
    if (out.length >= max) break;
  }
  return out;
}

export function sanitizeFamily(raw: unknown): FamilyState {
  if (!isRecord(raw)) return emptyFamily();
  const parentsRaw = Array.isArray(raw.parents) ? raw.parents : [];
  const parents = [...new Set(
    parentsRaw.map((p) => str(p, 120)).filter(Boolean),
  )].slice(0, MAX_PARENTS);
  const childrenRaw = Array.isArray(raw.children) ? raw.children : [];
  const rulesRaw = Array.isArray(raw.rules) ? raw.rules : [];
  const redemptionsRaw = Array.isArray(raw.redemptions) ? raw.redemptions : [];
  const invite = typeof raw.inviteCode === "string"
    ? normalizeInviteCode(raw.inviteCode)
    : "";
  return {
    familyName: str(raw.familyName, 80),
    inviteCode: isValidInviteCode(invite) ? invite : "",
    parents,
    children: dedupeById(
      childrenRaw.map(sanitizeChild).filter((c): c is ChildProfile => c !== null),
      MAX_CHILDREN,
    ),
    rules: dedupeById(
      rulesRaw.map(sanitizeRule).filter((r): r is RewardRule => r !== null),
      MAX_RULES,
    ),
    // Oltre il limite tieni gli ultimi (i più recenti in coda).
    redemptions: dedupeById(
      redemptionsRaw
        .map(sanitizeRedemption)
        .filter((r): r is Redemption => r !== null),
      Number.MAX_SAFE_INTEGER,
    ).slice(-MAX_REDEMPTIONS),
  };
}

// --- Merge (sync multi-dispositivo) --------------------------------------
// Unione per id, idempotente: merge(a,a) = a, merge(merge(a,b),b) =
// merge(a,b). In conflitto su children/rules vince `b` (trattato come
// versione più recente, es. quella arrivata dal server). Sui riscatti
// vince lo stato "più deciso": approved > rejected > pending — una
// decisione non deve mai regredire a pending per un sync in ritardo,
// e un approved (XP già scalati) non deve sparire.

const STATUS_RANK: Record<RedemptionStatus, number> = {
  pending: 0,
  rejected: 1,
  approved: 2,
};

function mergeById<T extends { id: string }>(
  a: T[],
  b: T[],
  pick: (x: T, y: T) => T,
  max: number,
): T[] {
  const map = new Map<string, T>();
  const order: string[] = [];
  for (const item of [...a, ...b]) {
    const prev = map.get(item.id);
    if (!prev) {
      map.set(item.id, item);
      order.push(item.id);
    } else {
      map.set(item.id, pick(prev, item));
    }
  }
  return order.slice(0, max).map((id) => map.get(id) as T);
}

export function mergeFamily(a: FamilyState, b: FamilyState): FamilyState {
  return {
    familyName: a.familyName || b.familyName,
    inviteCode: a.inviteCode || b.inviteCode,
    parents: [...new Set([...a.parents, ...b.parents])].slice(0, MAX_PARENTS),
    children: mergeById(a.children, b.children, (_x, y) => y, MAX_CHILDREN),
    rules: mergeById(a.rules, b.rules, (_x, y) => y, MAX_RULES),
    redemptions: mergeById(
      a.redemptions,
      b.redemptions,
      (x, y) => (STATUS_RANK[y.status] >= STATUS_RANK[x.status] ? y : x),
      MAX_REDEMPTIONS,
    ),
  };
}
