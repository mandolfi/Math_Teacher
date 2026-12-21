import { NextResponse } from "next/server";
import { authConfigured } from "@/lib/auth/server";
import { dbConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Tells the client whether account + progress sync are actually configured
 * on this deployment (env vars present). Booleans only — never values.
 * Lets the login page show a clean "not configured yet" state locally /
 * before Neon provisioning, while the rest of the app works as guest.
 */
export async function GET() {
  return NextResponse.json(
    { configured: authConfigured && dbConfigured },
    { headers: { "cache-control": "no-store" } },
  );
}
