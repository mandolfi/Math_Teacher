"use client";

import { createAuthClient } from "@neon/auth/next";

/**
 * Browser auth client. With no URL argument it calls `/api/auth` on the
 * current origin, which is proxied to Neon Auth by
 * `app/api/auth/[...path]/route.ts`. Same pattern as AI Teacher.
 */
export const authClient = createAuthClient();
