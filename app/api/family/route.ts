import { NextResponse } from "next/server";
import { authConfigured, getSessionUser } from "@/lib/auth/server";
import { dbConfigured, sql } from "@/lib/db";
import {
  FamilyError,
  addChild,
  addRule,
  createFamily,
  decideRedemption,
  deleteFamily,
  ensureFamilySchema,
  getFamilyForUser,
  joinFamily,
  normalizeInviteCode,
  requestRedemption,
} from "@/lib/server/family-db";

export const dynamic = "force-dynamic";

/**
 * Family platform API (parents + child profiles + XP reward rules).
 * Persistence, types and privacy notes: lib/server/family-db.ts.
 *
 * GET  -> { family: FamilyState | null }
 *         The signed-in parent's family with children/rules/redemptions
 *         (doubles as the data export; PIN hashes are never included),
 *         or { family: null } when the user is in no family yet.
 *
 * POST -> JSON body { action, ... }, one of:
 *   { action: "create", name? | familyName? }          -> 201 { family }
 *   { action: "join", inviteCode }                     -> 200 { family }
 *   { action: "add-child", nickname, avatar?, grade, pin? }
 *                                                      -> 201 { family, child }
 *   { action: "add-rule", childId, kind, title, xpCost, active? }
 *         kind: "daily" | "weekly" | "goal" | "allowance" (lib/family.ts)
 *                                                      -> 201 { family, rule }
 *   { action: "request-redemption", childId, ruleId }  -> 201 { family, redemption }
 *   { action: "decide-redemption", redemptionId, decision: "approved"|"rejected" }
 *                                                      -> 200 { family, redemption }
 *   { action: "delete-family" }  (owner only)          -> 200 { family: null, deleted: true }
 *
 * Every mutation returns the fresh full family state so the client can
 * resync from the response alone. A familyId in the body is never trusted:
 * the family is always derived from the session user's membership, and all
 * queries are filtered by it.
 *
 * Errors are stable codes, never details:
 *   503 { error: "unconfigured" }  auth/db env missing (local build etc.)
 *   401 unauthorized · 400 invalid_request · 403 not_in_family / owner_only /
 *   rule_not_for_child · 404 invite_not_found / child_not_found /
 *   rule_not_found / redemption_not_found · 409 already_in_family /
 *   already_pending / not_pending / rule_inactive / limit_reached ·
 *   413 payload_too_large · 500 internal_error
 */

const MAX_BODY_BYTES = 16 * 1024;

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

function ok(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

// ---------------------------------------------------------------------------
// Strict input validation. Each helper returns the cleaned value or null;
// `undefined` (absent) is distinguished from present-but-invalid where the
// field is optional.
// ---------------------------------------------------------------------------

type Body = Record<string, unknown>;

/** Trimmed string within [min, max] chars, else null. */
function str(v: unknown, min: number, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= min && t.length <= max ? t : null;
}

/** Integer within [min, max] (rejects floats, strings, NaN), else null. */
function int(v: unknown, min: number, max: number): number | null {
  return typeof v === "number" && Number.isInteger(v) && v >= min && v <= max
    ? v
    : null;
}

/** First present alias wins (canonical camelCase, snake_case tolerated). */
function pick(body: Body, ...keys: string[]): unknown {
  for (const k of keys) if (body[k] !== undefined) return body[k];
  return undefined;
}

/** Ids we issue are UUIDs; accept any bounded non-empty string as lookup key. */
function id(v: unknown): string | null {
  return str(v, 1, 64);
}

const REWARD_KINDS = ["daily", "weekly", "goal", "allowance"] as const;
type RewardKind = (typeof REWARD_KINDS)[number];
const PIN_RE = /^[0-9]{4,8}$/;

export async function GET() {
  if (!authConfigured || !dbConfigured || !sql) return fail(503, "unconfigured");
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");
  try {
    await ensureFamilySchema(sql);
    return ok({ family: await getFamilyForUser(sql, user.id) });
  } catch (err) {
    if (err instanceof FamilyError) return fail(err.status, err.code);
    return fail(500, "internal_error");
  }
}

export async function POST(request: Request) {
  if (!authConfigured || !dbConfigured || !sql) return fail(503, "unconfigured");
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return fail(413, "payload_too_large");

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return fail(400, "invalid_request");
  }
  if (raw.length > MAX_BODY_BYTES) return fail(413, "payload_too_large");

  let parsed: unknown;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    return fail(400, "invalid_request");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return fail(400, "invalid_request");
  }
  const body = parsed as Body;
  const action = body.action;
  if (typeof action !== "string") return fail(400, "invalid_request");

  try {
    await ensureFamilySchema(sql);

    switch (action) {
      case "create": {
        const rawName = pick(body, "name", "familyName");
        const name = rawName === undefined ? "Familie" : str(rawName, 1, 80);
        if (name === null) return fail(400, "invalid_request");
        return ok({ family: await createFamily(sql, user.id, name) }, 201);
      }

      case "join": {
        const inviteCode = str(pick(body, "inviteCode", "invite_code"), 4, 32);
        if (inviteCode === null || normalizeInviteCode(inviteCode).length !== 6) {
          return fail(400, "invalid_request");
        }
        return ok({ family: await joinFamily(sql, user.id, inviteCode) });
      }

      case "add-child": {
        const nickname = str(body.nickname, 1, 40);
        const grade = int(body.grade, 1, 13);
        const avatar =
          body.avatar === undefined || body.avatar === null
            ? null
            : str(body.avatar, 1, 64);
        const pin =
          body.pin === undefined || body.pin === null ? null : str(body.pin, 4, 8);
        if (
          nickname === null ||
          grade === null ||
          (body.avatar !== undefined && body.avatar !== null && avatar === null) ||
          (body.pin !== undefined && body.pin !== null &&
            (pin === null || !PIN_RE.test(pin)))
        ) {
          return fail(400, "invalid_request");
        }
        const { family, child } = await addChild(sql, user.id, {
          nickname,
          avatar,
          grade,
          pin,
        });
        return ok({ family, child }, 201);
      }

      case "add-rule": {
        const childId = id(pick(body, "childId", "child_id"));
        const kind = REWARD_KINDS.includes(body.kind as RewardKind)
          ? (body.kind as RewardKind)
          : null;
        const title = str(body.title, 1, 120);
        const xpCost = int(pick(body, "xpCost", "xp_cost"), 1, 100_000);
        const active = body.active === undefined ? true : body.active;
        if (
          childId === null ||
          kind === null ||
          title === null ||
          xpCost === null ||
          typeof active !== "boolean"
        ) {
          return fail(400, "invalid_request");
        }
        const { family, rule } = await addRule(sql, user.id, {
          childId,
          kind,
          title,
          xpCost,
          active,
        });
        return ok({ family, rule }, 201);
      }

      case "request-redemption": {
        const childId = id(pick(body, "childId", "child_id"));
        const ruleId = id(pick(body, "ruleId", "rule_id"));
        if (childId === null || ruleId === null) {
          return fail(400, "invalid_request");
        }
        const { family, redemption } = await requestRedemption(
          sql,
          user.id,
          childId,
          ruleId,
        );
        return ok({ family, redemption }, 201);
      }

      case "decide-redemption": {
        const redemptionId = id(pick(body, "redemptionId", "redemption_id"));
        // `decision` is canonical; `status` tolerated as an alias.
        const decision = pick(body, "decision", "status");
        if (
          redemptionId === null ||
          (decision !== "approved" && decision !== "rejected")
        ) {
          return fail(400, "invalid_request");
        }
        const { family, redemption } = await decideRedemption(
          sql,
          user.id,
          redemptionId,
          decision,
        );
        return ok({ family, redemption });
      }

      case "delete-family": {
        await deleteFamily(sql, user.id);
        return ok({ family: null, deleted: true });
      }

      default:
        return fail(400, "invalid_request");
    }
  } catch (err) {
    if (err instanceof FamilyError) return fail(err.status, err.code);
    return fail(500, "internal_error");
  }
}
