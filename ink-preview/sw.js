// Cache the PILGRIM installation independently of other GitHub Pages apps.
const CACHE_NAME = "pilgrim-ink-preview-shell-v11";
const SCOPE = new URL(self.registration.scope);
const APP_SHELL = [
  new URL("./", SCOPE).href,
  new URL("./manifest.webmanifest", SCOPE).href,
  new URL("./icons/icon-192.png?v=pilgrim-1", SCOPE).href,
  new URL("./icons/icon-512.webp?v=pilgrim-1", SCOPE).href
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
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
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
