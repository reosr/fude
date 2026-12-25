// Service worker Fude.
// - Aset statis (hash di nama file) disimpan: cache-first, aman karena tidak pernah berubah.
// - Halaman: network-first. Bila offline, tampil /offline.html.
// - Halaman offline dan logo Fude disimpan bersama agar keduanya tersedia tanpa internet.
// - Audio, API, dan permintaan lintas-domain tidak disentuh sama sekali.
// Naikkan VERSION bila ingin membuang cache lama.
const VERSION = "v12";
const STATIC_CACHE = `fude-static-${VERSION}`;
const SHELL_CACHE = `fude-shell-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const OFFLINE_LOGO_URL = "/logo.webp";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll([OFFLINE_URL, OFFLINE_LOGO_URL]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== SHELL_CACHE)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  );
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/audio/")) return;

  // Logo offline diambil dari shell cache yang sudah diisi saat instalasi.
  if (url.pathname === OFFLINE_LOGO_URL) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
    return;
  }

  // Pindah halaman
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() =>
        caches.open(SHELL_CACHE).then((cache) => cache.match(OFFLINE_URL))
      )
    );
    return;
  }

  // Aset statis
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
    );
  }
});
