// Cache the PILGRIM installation independently of other GitHub Pages apps.
const CACHE_NAME = "pilgrim-ink-preview-shell-v22";
const SCOPE = new URL(self.registration.scope);
const APP_SHELL = [
  new URL("./", SCOPE).href,
  new URL("./assets/viewport-v3.js", SCOPE).href,
  new URL("./assets/update-v1.js", SCOPE).href,
  new URL("./manifest.webmanifest", SCOPE).href,
  new URL("./manifest-ferry-v1.webmanifest", SCOPE).href,
  new URL("./icons/pilgrim-ferry-180.png", SCOPE).href,
  new URL("./icons/pilgrim-ferry-192.png", SCOPE).href,
  new URL("./icons/pilgrim-ferry-32.png", SCOPE).href,
  new URL("./icons/pilgrim-ferry-512.png", SCOPE).href,
  new URL("./icons/pilgrim-ferry-maskable-512.png", SCOPE).href
];
const STATIC_DESTINATIONS = new Set(["document", "script", "style", "image", "font", "manifest"]);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache =>
    cache.addAll(APP_SHELL.map(url => new Request(url, { cache: "reload" })))
  ).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== SCOPE.origin ||
      !url.pathname.startsWith(SCOPE.pathname) ||
      !STATIC_DESTINATIONS.has(request.destination)) return;
  if (url.searchParams.has("pilgrim-check")) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    // The same chosen font is shared across these releases; avoid re-downloading it
    // on every PWA launch. Future font changes should use a new file name.
    if (request.destination === "font" &&
        url.pathname === new URL("./fonts/CorpSrcWinSong-slim.woff2", SCOPE).pathname &&
        !url.search) {
      const saved = await cache.match(request) || await caches.match(request);
      if (saved) return saved;
    }
    try {
      const response = await fetch(request, { cache: "no-cache" });
      if (response.ok) await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;
      if (request.mode === "navigate") {
        const shell = await cache.match(APP_SHELL[0]);
        if (shell) return shell;
      }
      throw error;
    }
  })());
});
