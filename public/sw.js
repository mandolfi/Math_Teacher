/* Mathe Teacher service worker — prudente per design:
 * - MAI /api/* (progressi, auth, account): sempre rete, mai cache.
 * - MAI pagine account/login: sempre rete.
 * - Navigazioni: network-first (HTML fresco dopo ogni deploy),
 *   cache solo come fallback offline delle pagine già visitate.
 * - Asset statici con hash (/_next/static/*) e icone/OG: cache-first.
 * Nessun dato personale viene salvato dal service worker. */
const VERSION = "mathe-teacher-v1";
const STATIC_CACHE = `${VERSION}-static`;
const PAGES_CACHE = `${VERSION}-pages`;
const PRIVATE_PREFIXES = ["/api/", "/konto", "/login", "/signup", "/forgot-password", "/reset-password"];

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (PRIVATE_PREFIXES.some((p) => url.pathname === p || url.pathname.startsWith(p))) return;

  const isStatic = url.pathname.startsWith("/_next/static/")
    || /\.(?:svg|png|ico|woff2?)$/.test(url.pathname);
  if (isStatic) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      }),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(PAGES_CACHE);
          return (await cache.match(request)) || (await cache.match("/")) || Response.error();
        }),
    );
  }
  // Tutto il resto (RSC, manifest, ecc.): rete, nessuna cache.
});
