import { auth } from "@/lib/auth/server";

/**
 * Proxies every /api/auth/* request from the browser client to Neon Auth.
 * When the env vars are missing (local build) the handler still exists, but
 * upstream calls fail cleanly instead of crashing the build. The login page
 * checks /api/auth-config first and shows a clean "not configured" state
 * instead of letting the user run into those failures.
 */
export const { GET, POST, PUT, PATCH, DELETE } = auth.handler();
