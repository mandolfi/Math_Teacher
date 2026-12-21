"use client";

// Registra il service worker PWA solo in produzione (in dev interferirebbe
// con HMR). Il SW (public/sw.js) non tocca mai /api/* né pagine account.
import { useEffect } from "react";

export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // PWA è un miglioramento progressivo: se fallisce, il sito resta uguale.
    });
  }, []);
  return null;
}
