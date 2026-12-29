// Cache the PILGRIM installation independently of other GitHub Pages apps.
const CACHE_NAME = "pilgrim-ink-preview-shell-v31";
// Change this media version only when the artwork or font changes.
const MEDIA_CACHE_NAME = "pilgrim-ink-preview-media-v1";
const SCOPE = new URL(self.registration.scope);
const APP_SHELL = [
  new URL("./", SCOPE).href,
  new URL("./assets/index-pilgrim-v14.js", SCOPE).href,
  new URL("./assets/mockApi-pilgrim-v9.js", SCOPE).href,
  new URL("./assets/index-CmYZ5zVt.css", SCOPE).href,
  new URL("./assets/pilgrim-v10.css", SCOPE).href,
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
const MEDIA_WARMUP = [
  "art/scene-grid-v1.webp",
  "art/ink-camp.webp", "art/ink-cavern-v2.webp", "art/ink-stairway.webp",
  "art/ink-temple.webp", "art/ink-nav-ferry.webp", "art/ink-nav-stairs.webp",
  "art/ink-nav-dove.webp", "art/ink-nav-bell.webp", "art/ink-nav-settings.webp",
  "art/settings-camp-v3.webp", "art/peak.webp", "art/traveler-ink.webp", "fonts/CorpSrcWinSong-slim.woff2"
].map(path => new URL(path, SCOPE).href);
const FONT_URL = new URL("./fonts/CorpSrcWinSong-slim.woff2", SCOPE);
const ART_PATH = new URL("./art/", SCOPE).pathname;
const ICON_PATH = new URL("./icons/", SCOPE).pathname;
const STATIC_DESTINATIONS = new Set(["document", "script", "style", "image", "font", "manifest"]);

self.addEventListener("install", (event) => {
  event.waitUntil(Promise.all([
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(APP_SHELL.map(url => new Request(url, { cache: "reload" })))
    ),
    // Preload the main illustrations once. A missing optional image must not
    // block installation, and later code-only releases reuse this media cache.
    caches.open(MEDIA_CACHE_NAME).then(cache =>
      Promise.allSettled(MEDIA_WARMUP.map(async url => {
        const request = new Request(url);
        if (await cache.match(request)) return;
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response);
      }))
    ).catch(() => {})
  ]).then(() => self.skipWaiting()));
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
    const isFont = request.destination === "font" && url.pathname === FONT_URL.pathname;
    const isImage = request.destination === "image" &&
      (url.pathname.startsWith(ART_PATH) || url.pathname.startsWith(ICON_PATH));
    if ((isFont || isImage) && !url.search) {
      try {
        const media = await caches.open(MEDIA_CACHE_NAME);
        const saved = await media.match(request);
        if (saved) return saved;
        // No server request on cache hits. Only the first access downloads it.
        const response = await fetch(request);
        if (response.ok) await media.put(request, response.clone()).catch(() => {});
        return response;
      } catch (error) {
        // If local storage is unavailable, preserve the ordinary network path.
        const saved = await cache.match(request).catch(() => undefined);
        if (saved) return saved;
        return fetch(request);
      }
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
