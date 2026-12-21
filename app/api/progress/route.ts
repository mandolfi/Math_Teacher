import { NextResponse } from "next/server";
import { authConfigured, getSessionUser, type SessionUser } from "@/lib/auth/server";
import { dbConfigured, ensureSchema, sql, type Sql } from "@/lib/db";
import { mergeProgress, parseProgress, sanitizeProgress } from "@/lib/progress-merge";
import type { Progress } from "@/lib/progress-types";

export const dynamic = "force-dynamic";

/**
 * Progress sync for the signed-in user (one row in mathe_teacher_profiles).
 *
 * GET  -> { user, progress }  (creates the profile row if absent)
 * POST -> same shape, after merging the posted progress into the stored
 *         state with mergeProgress (union/max, never loses completed work),
 *         so first-login migration of local progress and multi-device sync
 *         are both safe. Body: { progress, reset? } — with `reset: true`
 *         the posted progress REPLACES the stored one (explicit user reset
 *         in the app; without it a reset would resurrect from the server).
 *
 * 503 { error: "not_configured" } when auth/db env vars are missing
 * (local build / before Neon provisioning): the client then stays in
 * guest mode with local progress. 401 signed out, 400 invalid input.
 * Error bodies are stable codes, never details.
 */

const MAX_BODY_BYTES = 256 * 1024;

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

interface ProfileRow {
  progress: unknown;
}

function toResponse(user: SessionUser, progress: Progress) {
  return NextResponse.json(
    {
      user: { id: user.id, name: user.name, email: user.email },
      progress,
    },
    { headers: { "cache-control": "no-store" } },
  );
}

/** Fetch the profile row, creating it (empty progress) on first sight. */
async function loadOrCreateProfile(db: Sql, user: SessionUser): Promise<ProfileRow> {
  const rows = (await db`
    INSERT INTO mathe_teacher_profiles (user_id, email, name)
    VALUES (${user.id}, ${user.email}, ${user.name})
    ON CONFLICT (user_id) DO UPDATE SET
      email = COALESCE(EXCLUDED.email, mathe_teacher_profiles.email),
      name  = COALESCE(EXCLUDED.name, mathe_teacher_profiles.name)
    RETURNING progress
  `) as ProfileRow[];
  return rows[0];
}

export async function GET() {
  if (!authConfigured || !dbConfigured || !sql) return fail(503, "not_configured");
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");
  try {
    await ensureSchema(sql);
    const row = await loadOrCreateProfile(sql, user);
    return toResponse(user, sanitizeProgress(row.progress));
  } catch {
    return fail(500, "internal_error");
  }
}

export async function POST(request: Request) {
  if (!authConfigured || !dbConfigured || !sql) return fail(503, "not_configured");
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
    parsed = raw ? JSON.parse(raw) : {};
  } catch {
    return fail(400, "invalid_request");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return fail(400, "invalid_request");
  }
  const body = parsed as Record<string, unknown>;
  const incoming = parseProgress(body.progress);
  if (!incoming) return fail(400, "invalid_request");
  const reset = body.reset === true;

  try {
    await ensureSchema(sql);
    const row = await loadOrCreateProfile(sql, user);
    const stored = sanitizeProgress(row.progress);
    // incoming first: its language (current device) wins the merge.
    const next = reset ? incoming : mergeProgress(incoming, stored);

    const rows = (await sql`
      UPDATE mathe_teacher_profiles SET
        email = COALESCE(${user.email}, email),
        name = COALESCE(${user.name}, name),
        lang = ${next.lang},
        progress = ${JSON.stringify(next)}::jsonb,
        updated_at = now()
      WHERE user_id = ${user.id}
      RETURNING progress
    `) as ProfileRow[];

    return toResponse(user, sanitizeProgress(rows[0]?.progress ?? next));
  } catch {
    return fail(500, "internal_error");
  }
}
