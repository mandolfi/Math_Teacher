import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import type { Sql } from "@/lib/db";
import type { RewardKind } from "@/lib/family";

/**
 * Family platform — server-side persistence (Neon Postgres, HTTP driver).
 *
 * The wire shape mirrors the client model in `lib/family.ts`
 * (`FamilyState` there): same field names (`familyName`, `inviteCode`,
 * `parents: string[]`, child `avatar`/`grade`, rule `kind` enum,
 * redemption `ts`), so the client can pass a response straight through
 * `sanitizeFamily`. Extra server-only fields (`id`, `role`, `ownerId`,
 * `hasPin`, `decidedAt`, `name`/`createdAt` aliases) are additive and are
 * dropped by that sanitizer. Two deliberate divergences:
 * - `pinHash` is always "" on the wire (plus `hasPin`): the stored hash
 *   never leaves the server. It is scrypt, not `hashPin` from
 *   lib/family.ts — that FNV hash is documented there as local-only and
 *   "never a server credential".
 * - Rules always name a child (the model requires `childId`); the DB
 *   column stays nullable per schema, the API does not accept null.
 *
 * Privacy (minors): a child profile stores ONLY nickname, avatar, grade and
 * an optional PIN hash. No child email, no birthdate, no real name required.
 * The PIN hash is never returned by the API (only `hasPin`), not even in the
 * GET export: a 4–8 digit PIN hash would be trivially brute-forceable offline.
 *
 * Nothing here touches env at import time: callers pass the `sql` handle from
 * `lib/db.ts` (null when unconfigured) and answer 503 before calling in.
 * Schema creation is idempotent and cached per server instance, same pattern
 * as `ensureSchema` in `lib/db.ts`; a failure clears the cache for retry.
 */

// ---------------------------------------------------------------------------
// Contract types (mirror these in a future lib/family.ts)
// ---------------------------------------------------------------------------

export type ParentRole = "owner" | "parent";
export type RedemptionStatus = "pending" | "approved" | "rejected";
export type { RewardKind };

export interface ChildProfile {
  id: string;
  nickname: string;
  /** Emoji or short avatar string (model default "🙂"). */
  avatar: string;
  /** School grade (Klasse), 1–13. */
  grade: number;
  /** Always "" on the wire: the stored PIN hash never leaves the server. */
  pinHash: "";
  /** Whether a child PIN is set. */
  hasPin: boolean;
}

export interface RewardRule {
  id: string;
  childId: string;
  kind: RewardKind;
  title: string;
  xpCost: number;
  active: boolean;
}

export interface Redemption {
  id: string;
  ruleId: string;
  childId: string;
  /** ISO timestamp of the request (model field name). */
  ts: string;
  /** Alias of `ts`. */
  createdAt: string;
  decidedAt: string | null;
  status: RedemptionStatus;
  /** Snapshot of the rule title/cost at request time (rules may change). */
  title: string;
  xpCost: number;
}

export interface FamilyState {
  id: string;
  familyName: string;
  /** Alias of `familyName`. */
  name: string;
  /** 6 chars, e.g. "K7QX4M" — share with the other parent to join. */
  inviteCode: string;
  createdAt: string | null;
  /** Role of the requesting user in this family. */
  role: ParentRole;
  /** user_id of the family owner (creator), if present. */
  ownerId: string | null;
  /** Parent user_ids (model shape; roles via `role`/`ownerId`). */
  parents: string[];
  children: ChildProfile[];
  rules: RewardRule[];
  /** Chronological (oldest first), capped at the latest
   *  MAX_REDEMPTIONS_RETURNED. */
  redemptions: Redemption[];
}

/** Typed error the route maps to an HTTP status + stable error code. */
export class FamilyError extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code);
    this.name = "FamilyError";
  }
}

export const MAX_CHILDREN_PER_FAMILY = 20;
export const MAX_RULES_PER_FAMILY = 100;
export const MAX_REDEMPTIONS_RETURNED = 500;

// ---------------------------------------------------------------------------
// Child PIN hashing (synchronous, documented)
// ---------------------------------------------------------------------------

/**
 * Hash a child PIN for storage: scrypt (N=16384, r=8, p=1, 32-byte key) with
 * a fresh 16-byte random salt, encoded as
 * `scrypt$16384$8$1$<salt base64>$<hash base64>`.
 *
 * Synchronous on purpose (small, bounded cost; keeps the route simple).
 * A PIN is low-entropy by design — the hash protects against casual reading
 * of the DB, NOT against offline brute force, which is why the hash is never
 * returned by the API. Any future PIN-verification endpoint MUST rate-limit
 * attempts per child profile.
 */
export function hashChildPin(pin: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(pin, salt, 32, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${hash.toString("base64")}`;
}

/** Constant-time check of a PIN against a stored `hashChildPin` value. */
export function verifyChildPin(pin: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  try {
    const expected = Buffer.from(hashB64, "base64");
    const actual = scryptSync(pin, Buffer.from(saltB64, "base64"), expected.length, {
      N: Number(n),
      r: Number(r),
      p: Number(p),
    });
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Invite codes
// ---------------------------------------------------------------------------

// Same alphabet/length as lib/family.ts (isValidInviteCode): 6 chars, no
// 0/O/1/I, readable aloud. ~30 bits — an invite code, not a secret; the
// join endpoint should be rate-limited at the edge (not done here).
const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeInviteCode(): string {
  const bytes = randomBytes(6);
  let raw = "";
  for (const b of bytes) raw += INVITE_ALPHABET[b % INVITE_ALPHABET.length];
  return raw;
}

/** Canonical form for comparison: uppercase, alphanumerics only. */
export function normalizeInviteCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

// ---------------------------------------------------------------------------
// Schema (idempotent)
// ---------------------------------------------------------------------------

let schemaReady: Promise<void> | null = null;

/**
 * Create the family tables if absent. Safe to call on every request (cached
 * promise per instance). All child/rule/redemption rows cascade-delete with
 * the family, so `delete-family` is a single DELETE with no orphans.
 */
export function ensureFamilySchema(db: Sql): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await db`
        CREATE TABLE IF NOT EXISTS mt_families (
          id          text PRIMARY KEY,
          name        text NOT NULL,
          invite_code text NOT NULL UNIQUE,
          created_at  timestamptz NOT NULL DEFAULT now()
        )
      `;
      await db`
        CREATE TABLE IF NOT EXISTS mt_family_parents (
          family_id text NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
          user_id   text NOT NULL,
          role      text NOT NULL DEFAULT 'parent',
          PRIMARY KEY (family_id, user_id)
        )
      `;
      await db`
        CREATE TABLE IF NOT EXISTS mt_child_profiles (
          id        text PRIMARY KEY,
          family_id text NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
          nickname  text NOT NULL,
          avatar    text,
          grade     int NOT NULL,
          pin_hash  text
        )
      `;
      await db`
        CREATE TABLE IF NOT EXISTS mt_reward_rules (
          id        text PRIMARY KEY,
          family_id text NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
          child_id  text REFERENCES mt_child_profiles(id) ON DELETE CASCADE,
          kind      text NOT NULL,
          title     text NOT NULL,
          xp_cost   int NOT NULL,
          active    boolean NOT NULL DEFAULT true
        )
      `;
      await db`
        CREATE TABLE IF NOT EXISTS mt_redemptions (
          id         text PRIMARY KEY,
          family_id  text NOT NULL REFERENCES mt_families(id) ON DELETE CASCADE,
          child_id   text NOT NULL REFERENCES mt_child_profiles(id) ON DELETE CASCADE,
          rule_id    text REFERENCES mt_reward_rules(id) ON DELETE SET NULL,
          title      text NOT NULL,
          xp_cost    int NOT NULL,
          status     text NOT NULL DEFAULT 'pending',
          created_at timestamptz NOT NULL DEFAULT now(),
          decided_at timestamptz
        )
      `;
      await db`CREATE INDEX IF NOT EXISTS mt_family_parents_user_idx ON mt_family_parents (user_id)`;
      await db`CREATE INDEX IF NOT EXISTS mt_child_profiles_family_idx ON mt_child_profiles (family_id)`;
      await db`CREATE INDEX IF NOT EXISTS mt_reward_rules_family_idx ON mt_reward_rules (family_id)`;
      await db`CREATE INDEX IF NOT EXISTS mt_redemptions_family_idx ON mt_redemptions (family_id, created_at DESC)`;
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

// ---------------------------------------------------------------------------
// Row mapping
// ---------------------------------------------------------------------------

const toIso = (v: string | Date | null | undefined): string | null =>
  v instanceof Date ? v.toISOString() : (v ?? null);

interface Membership {
  familyId: string;
  role: ParentRole;
}

/**
 * The family the user belongs to as a parent, or null. A user belongs to at
 * most one family (enforced in create/join); if data ever held more, the
 * first row wins deterministically by family id.
 */
export async function getMembership(db: Sql, userId: string): Promise<Membership | null> {
  const rows = (await db`
    SELECT family_id, role FROM mt_family_parents
    WHERE user_id = ${userId}
    ORDER BY family_id
    LIMIT 1
  `) as { family_id: string; role: string }[];
  const row = rows[0];
  if (!row) return null;
  return { familyId: row.family_id, role: row.role === "owner" ? "owner" : "parent" };
}

function requireMembership(m: Membership | null): Membership {
  if (!m) throw new FamilyError(403, "not_in_family");
  return m;
}

/**
 * Full family state for a member (this doubles as the data export: it is
 * everything stored about the family, minus PIN hashes — see header).
 * Every query is filtered by the member's family_id, so no other family's
 * data can leak. Returns null if the family row vanished concurrently.
 */
export async function loadFamilyState(
  db: Sql,
  membership: Membership,
): Promise<FamilyState | null> {
  const famRows = (await db`
    SELECT id, name, invite_code, created_at FROM mt_families WHERE id = ${membership.familyId}
  `) as { id: string; name: string; invite_code: string; created_at: string | Date }[];
  const fam = famRows[0];
  if (!fam) return null;

  const parentRows = (await db`
    SELECT user_id, role FROM mt_family_parents
    WHERE family_id = ${membership.familyId}
    ORDER BY role DESC, user_id
  `) as { user_id: string; role: string }[];

  const childRows = (await db`
    SELECT id, nickname, avatar, grade, (pin_hash IS NOT NULL) AS has_pin
    FROM mt_child_profiles
    WHERE family_id = ${membership.familyId}
    ORDER BY nickname, id
  `) as {
    id: string;
    nickname: string;
    avatar: string | null;
    grade: number;
    has_pin: boolean;
  }[];

  const ruleRows = (await db`
    SELECT id, child_id, kind, title, xp_cost, active
    FROM mt_reward_rules
    WHERE family_id = ${membership.familyId}
    ORDER BY title, id
  `) as {
    id: string;
    child_id: string | null;
    kind: string;
    title: string;
    xp_cost: number;
    active: boolean;
  }[];

  const redemptionRows = (await db`
    SELECT id, child_id, rule_id, title, xp_cost, status, created_at, decided_at
    FROM mt_redemptions
    WHERE family_id = ${membership.familyId}
    ORDER BY created_at DESC, id DESC
    LIMIT ${MAX_REDEMPTIONS_RETURNED}
  `) as {
    id: string;
    child_id: string;
    rule_id: string | null;
    title: string;
    xp_cost: number;
    status: string;
    created_at: string | Date;
    decided_at: string | Date | null;
  }[];

  return {
    id: fam.id,
    familyName: fam.name,
    name: fam.name,
    inviteCode: fam.invite_code,
    createdAt: toIso(fam.created_at),
    role: membership.role,
    ownerId: parentRows.find((p) => p.role === "owner")?.user_id ?? null,
    parents: parentRows.map((p) => p.user_id),
    children: childRows.map((c) => ({
      id: c.id,
      nickname: c.nickname,
      avatar: c.avatar ?? "🙂",
      grade: Number(c.grade),
      pinHash: "",
      hasPin: Boolean(c.has_pin),
    })),
    rules: ruleRows.map((r) => ({
      id: r.id,
      childId: r.child_id ?? "",
      kind: r.kind as RewardKind,
      title: r.title,
      xpCost: Number(r.xp_cost),
      active: Boolean(r.active),
    })),
    // Queried newest-first for the LIMIT; returned chronological, as the
    // client model expects (its sanitizer keeps the tail).
    redemptions: redemptionRows.reverse().map((r) => {
      const ts = toIso(r.created_at) ?? "";
      return {
        id: r.id,
        ruleId: r.rule_id ?? "",
        childId: r.child_id,
        ts,
        createdAt: ts,
        decidedAt: toIso(r.decided_at),
        status:
          r.status === "approved" || r.status === "rejected"
            ? r.status
            : "pending",
        title: r.title,
        xpCost: Number(r.xp_cost),
      };
    }),
  };
}

/** GET helper: the user's family state, or null when they have none. */
export async function getFamilyForUser(
  db: Sql,
  userId: string,
): Promise<FamilyState | null> {
  const membership = await getMembership(db, userId);
  if (!membership) return null;
  return loadFamilyState(db, membership);
}

// ---------------------------------------------------------------------------
// Mutations. Each returns the fresh FamilyState so the client can resync
// from the response alone. Input shape/length validation lives in the route;
// membership/ownership/consistency checks live here, next to the queries.
// ---------------------------------------------------------------------------

/** Create a family; the creator becomes its owner. 409 if already in one. */
export async function createFamily(
  db: Sql,
  userId: string,
  name: string,
): Promise<FamilyState> {
  if (await getMembership(db, userId)) throw new FamilyError(409, "already_in_family");

  // Invite-code collisions are rare (~30 bits) but the UNIQUE
  // constraint is the arbiter: retry with a fresh code a few times.
  for (let attempt = 0; attempt < 5; attempt++) {
    const familyId = randomUUID();
    try {
      await db`
        WITH fam AS (
          INSERT INTO mt_families (id, name, invite_code)
          VALUES (${familyId}, ${name}, ${makeInviteCode()})
          RETURNING id
        )
        INSERT INTO mt_family_parents (family_id, user_id, role)
        SELECT id, ${userId}, 'owner' FROM fam
      `;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (/unique|duplicate/i.test(msg) && attempt < 4) continue;
      throw err;
    }
    const state = await loadFamilyState(db, { familyId, role: "owner" });
    if (!state) throw new FamilyError(500, "internal_error");
    return state;
  }
  throw new FamilyError(500, "internal_error");
}

/**
 * Join a family by invite code as role "parent". Joining the family you are
 * already in is idempotent (returns its state); being in a different family
 * is a 409. Unknown code is a 404 (no hint whether it ever existed).
 */
export async function joinFamily(
  db: Sql,
  userId: string,
  inviteCode: string,
): Promise<FamilyState> {
  const canonical = normalizeInviteCode(inviteCode);
  const famRows = (await db`
    SELECT id FROM mt_families
    WHERE replace(invite_code, '-', '') = ${canonical}
    LIMIT 1
  `) as { id: string }[];
  const familyId = famRows[0]?.id;
  if (!familyId) throw new FamilyError(404, "invite_not_found");

  const existing = await getMembership(db, userId);
  if (existing) {
    if (existing.familyId !== familyId) throw new FamilyError(409, "already_in_family");
    const state = await loadFamilyState(db, existing);
    if (!state) throw new FamilyError(500, "internal_error");
    return state;
  }

  await db`
    INSERT INTO mt_family_parents (family_id, user_id, role)
    VALUES (${familyId}, ${userId}, 'parent')
    ON CONFLICT (family_id, user_id) DO NOTHING
  `;
  const state = await loadFamilyState(db, { familyId, role: "parent" });
  if (!state) throw new FamilyError(500, "internal_error");
  return state;
}

export interface AddChildInput {
  nickname: string;
  avatar: string | null;
  grade: number;
  /** Plain PIN (validated by the route); stored only as a scrypt hash. */
  pin: string | null;
}

/** Add a child profile. Parents only (owner or parent). */
export async function addChild(
  db: Sql,
  userId: string,
  input: AddChildInput,
): Promise<{ family: FamilyState; child: ChildProfile }> {
  const membership = requireMembership(await getMembership(db, userId));
  const countRows = (await db`
    SELECT count(*)::int AS n FROM mt_child_profiles WHERE family_id = ${membership.familyId}
  `) as { n: number }[];
  if (Number(countRows[0]?.n ?? 0) >= MAX_CHILDREN_PER_FAMILY) {
    throw new FamilyError(409, "limit_reached");
  }

  const child: ChildProfile = {
    id: randomUUID(),
    nickname: input.nickname,
    avatar: input.avatar ?? "🙂",
    grade: input.grade,
    pinHash: "",
    hasPin: input.pin !== null,
  };
  await db`
    INSERT INTO mt_child_profiles (id, family_id, nickname, avatar, grade, pin_hash)
    VALUES (
      ${child.id}, ${membership.familyId}, ${child.nickname}, ${child.avatar},
      ${child.grade}, ${input.pin === null ? null : hashChildPin(input.pin)}
    )
  `;
  const family = await loadFamilyState(db, membership);
  if (!family) throw new FamilyError(500, "internal_error");
  return { family, child };
}

export interface AddRuleInput {
  childId: string;
  kind: RewardKind;
  title: string;
  xpCost: number;
  active: boolean;
}

/** Add a reward rule for one child. Parents only; child must be in this family. */
export async function addRule(
  db: Sql,
  userId: string,
  input: AddRuleInput,
): Promise<{ family: FamilyState; rule: RewardRule }> {
  const membership = requireMembership(await getMembership(db, userId));
  const countRows = (await db`
    SELECT count(*)::int AS n FROM mt_reward_rules WHERE family_id = ${membership.familyId}
  `) as { n: number }[];
  if (Number(countRows[0]?.n ?? 0) >= MAX_RULES_PER_FAMILY) {
    throw new FamilyError(409, "limit_reached");
  }

  const rule: RewardRule = { id: randomUUID(), ...input };
  // The INSERT ... SELECT makes the child-belongs-to-family check atomic:
  // no row inserted when childId names another family's (or no) child.
  const inserted = (await db`
    INSERT INTO mt_reward_rules (id, family_id, child_id, kind, title, xp_cost, active)
    SELECT ${rule.id}, ${membership.familyId}, ${rule.childId},
           ${rule.kind}, ${rule.title}, ${rule.xpCost}, ${rule.active}
    WHERE EXISTS (
            SELECT 1 FROM mt_child_profiles
            WHERE id = ${rule.childId} AND family_id = ${membership.familyId}
          )
    RETURNING id
  `) as { id: string }[];
  if (!inserted[0]) throw new FamilyError(404, "child_not_found");

  const family = await loadFamilyState(db, membership);
  if (!family) throw new FamilyError(500, "internal_error");
  return { family, rule };
}

/**
 * Request a redemption of a rule for a child (status "pending"; a parent
 * then approves/rejects). The requesting session is a parent acting for the
 * child — children have no accounts. The rule must be active, belong to this
 * family, and belong to this child; the child
 * must belong to this family. Title/cost are snapshotted from the rule.
 *
 * NOTE: the server does not check the child's XP balance — XP lives in the
 * progress state, not per child profile, so balance enforcement is the
 * client's/parents' job at request and decision time.
 */
export async function requestRedemption(
  db: Sql,
  userId: string,
  childId: string,
  ruleId: string,
): Promise<{ family: FamilyState; redemption: Redemption }> {
  const membership = requireMembership(await getMembership(db, userId));

  const dupRows = (await db`
    SELECT id FROM mt_redemptions
    WHERE family_id = ${membership.familyId}
      AND child_id = ${childId} AND rule_id = ${ruleId} AND status = 'pending'
    LIMIT 1
  `) as { id: string }[];
  if (dupRows[0]) throw new FamilyError(409, "already_pending");

  const redemptionId = randomUUID();
  const inserted = (await db`
    INSERT INTO mt_redemptions (id, family_id, child_id, rule_id, title, xp_cost, status)
    SELECT ${redemptionId}, ${membership.familyId}, c.id, r.id, r.title, r.xp_cost, 'pending'
    FROM mt_child_profiles c
    JOIN mt_reward_rules r
      ON r.id = ${ruleId}
     AND r.family_id = ${membership.familyId}
     AND r.active = true
     AND r.child_id = c.id
    WHERE c.id = ${childId} AND c.family_id = ${membership.familyId}
    RETURNING id, child_id, rule_id, title, xp_cost, status, created_at, decided_at
  `) as {
    id: string;
    child_id: string;
    rule_id: string | null;
    title: string;
    xp_cost: number;
    status: string;
    created_at: string | Date;
    decided_at: string | Date | null;
  }[];
  const row = inserted[0];
  if (!row) {
    // Diagnose without leaking other families: only this family's rows count.
    const childRows = (await db`
      SELECT id FROM mt_child_profiles
      WHERE id = ${childId} AND family_id = ${membership.familyId}
    `) as { id: string }[];
    if (!childRows[0]) throw new FamilyError(404, "child_not_found");
    const ruleRows = (await db`
      SELECT id, child_id, active FROM mt_reward_rules
      WHERE id = ${ruleId} AND family_id = ${membership.familyId}
    `) as { id: string; child_id: string | null; active: boolean }[];
    const rule = ruleRows[0];
    if (!rule) throw new FamilyError(404, "rule_not_found");
    if (!rule.active) throw new FamilyError(409, "rule_inactive");
    throw new FamilyError(403, "rule_not_for_child");
  }

  const family = await loadFamilyState(db, membership);
  if (!family) throw new FamilyError(500, "internal_error");
  return {
    family,
    redemption: {
      id: row.id,
      ruleId: row.rule_id ?? ruleId,
      childId: row.child_id,
      ts: toIso(row.created_at) ?? "",
      createdAt: toIso(row.created_at) ?? "",
      decidedAt: toIso(row.decided_at),
      status: "pending",
      title: row.title,
      xpCost: Number(row.xp_cost),
    },
  };
}

/**
 * Approve/reject a pending redemption. Parents only; only a still-pending
 * redemption of this family can be decided (atomic UPDATE ... WHERE
 * status='pending', so a double-decide race loses cleanly with 409).
 */
export async function decideRedemption(
  db: Sql,
  userId: string,
  redemptionId: string,
  decision: "approved" | "rejected",
): Promise<{ family: FamilyState; redemption: Redemption }> {
  const membership = requireMembership(await getMembership(db, userId));

  const updated = (await db`
    UPDATE mt_redemptions
    SET status = ${decision}, decided_at = now()
    WHERE id = ${redemptionId}
      AND family_id = ${membership.familyId}
      AND status = 'pending'
    RETURNING id, child_id, rule_id, title, xp_cost, status, created_at, decided_at
  `) as {
    id: string;
    child_id: string;
    rule_id: string | null;
    title: string;
    xp_cost: number;
    status: string;
    created_at: string | Date;
    decided_at: string | Date | null;
  }[];
  const row = updated[0];
  if (!row) {
    const existing = (await db`
      SELECT id FROM mt_redemptions
      WHERE id = ${redemptionId} AND family_id = ${membership.familyId}
    `) as { id: string }[];
    if (!existing[0]) throw new FamilyError(404, "redemption_not_found");
    throw new FamilyError(409, "not_pending");
  }

  const family = await loadFamilyState(db, membership);
  if (!family) throw new FamilyError(500, "internal_error");
  return {
    family,
    redemption: {
      id: row.id,
      ruleId: row.rule_id ?? "",
      childId: row.child_id,
      ts: toIso(row.created_at) ?? "",
      createdAt: toIso(row.created_at) ?? "",
      decidedAt: toIso(row.decided_at),
      status: decision,
      title: row.title,
      xpCost: Number(row.xp_cost),
    },
  };
}

/**
 * Delete the whole family (parents, children, rules, redemptions — FK
 * ON DELETE CASCADE). Owner only: a joined parent cannot wipe the family's
 * data for everyone. This is the erasure path for the minors' data above.
 */
export async function deleteFamily(db: Sql, userId: string): Promise<void> {
  const membership = requireMembership(await getMembership(db, userId));
  if (membership.role !== "owner") throw new FamilyError(403, "owner_only");
  await db`DELETE FROM mt_families WHERE id = ${membership.familyId}`;
}
