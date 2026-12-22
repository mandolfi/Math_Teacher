import { auth } from "./lib/auth/server";

/**
 * Neon Auth middleware: finalizes OAuth callbacks by redeeming the
 * `neon_auth_session_verifier` query parameter Google sign-in returns
 * with, turning it into session cookies. Without this file the Google
 * flow lands back on /konto still signed out.
 *
 * Mathe Teacher is a free demo: every page stays public, so all routes
 * are listed as public and nothing is protected. The middleware only
 * handles the session-verifier exchange.
 */
export default auth.middleware({
  loginUrl: "/login",
  publicRoutes: [
    "/",
    "/kurs",
    "/lektion",
    "/labor",
    "/uebungen",
    "/wiederholen",
    "/schulaufgabe",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
    "/konto",
    "/fach",
    "/familie",
    "/grundschule",
    "/privacy",
    "/terms",
    // Own API routes enforce the session themselves; the middleware
    // must not redirect them to /login for signed-out visitors.
    "/api/auth-config",
    "/api/progress",
    "/api/account",
    "/api/family",
    "/sitemap.xml",
    "/robots.txt",
    "/manifest.webmanifest",
  ],
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
