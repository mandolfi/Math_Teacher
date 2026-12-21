import { NextResponse } from "next/server";
import { authConfigured, getSessionUser } from "@/lib/auth/server";
import { dbConfigured, ensureSchema, sql } from "@/lib/db";
import { buildAccountExport, isDeleteConfirmed } from "@/lib/account-export";

export const dynamic = "force-dynamic";

/**
 * Self-service account data for the signed-in user.
 *
 * GET    -> downloadable JSON with everything stored about the user
 *           (account, nickname/email, full progress state).
 * DELETE -> deletes the app data row (profile + progress) after an
 *           explicit typed confirmation. The Neon Auth user itself is
 *           deleted by the client via the auth SDK right after this call;
 *           if that is not enabled server-side, the UI says so honestly.
 *
 * 503 not configured (env missing), 401 signed out, 400 bad confirmation.
 * Error bodies are stable codes; no secrets in responses or logs.
 */

function fail(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

interface ProfileRow {
  progress: unknown;
  created_at: string | Date | null;
  updated_at: string | Date | null;
}

const toIso = (v: string | Date | null): string | null =>
  v instanceof Date ? v.toISOString() : v;

export async function GET() {
  if (!authConfigured || !dbConfigured || !sql) return fail(503, "not_configured");
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");
  try {
    await ensureSchema(sql);
    const rows = (await sql`
      SELECT progress, created_at, updated_at
      FROM mathe_teacher_profiles WHERE user_id = ${user.id}
    `) as ProfileRow[];
    const row = rows[0];
    const data = buildAccountExport(
      {
        user,
        progress: row?.progress ?? {},
        createdAt: toIso(row?.created_at ?? null),
        updatedAt: toIso(row?.updated_at ?? null),
      },
      new Date(),
    );
    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": 'attachment; filename="mathe-teacher-my-data.json"',
        "cache-control": "no-store",
      },
    });
  } catch {
    return fail(500, "internal_error");
  }
}

export async function DELETE(request: Request) {
  if (!authConfigured || !dbConfigured || !sql) return fail(503, "not_configured");
  const user = await getSessionUser();
  if (!user) return fail(401, "unauthorized");

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "invalid_request");
  }
  const confirmation =
    body && typeof body === "object"
      ? (body as Record<string, unknown>).confirmation
      : null;
  if (!isDeleteConfirmed(confirmation)) {
    return fail(400, "confirmation_required");
  }

  try {
    await ensureSchema(sql);
    await sql`DELETE FROM mathe_teacher_profiles WHERE user_id = ${user.id}`;
    return NextResponse.json({ deleted: true });
  } catch {
    return fail(500, "internal_error");
  }
}
