const CACHE_VERSION = "musi-jurnal-pwa-v2";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGE_CACHE = `${CACHE_VERSION}-pages`;

const CORE_SHELL_ASSETS = [
  "/",
  "/bookmark",
  "/offline",
  "/manifest.json",
  "/favicon.svg",
  "/logo-icon.svg",
  "/logo-text.svg",
  "/icons/pwa-favicon-192.png",
  "/icons/pwa-favicon-512.png",
  "/mascot/happy-waving.svg",
  "/mascot/bored-coffee-break.svg",
  "/mascot/curious-reader.svg",
  "/mascot/determined-book-carrier.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then(async (cache) => {
      await Promise.allSettled(
        CORE_SHELL_ASSETS.map(async (asset) => {
          try {
            const response = await fetch(asset, { cache: "no-cache" });
            if (response.ok) {
              await cache.put(asset, response);
            }
          } catch {
            // Biarkan instalasi tetap sukses meski satu aset belum tersedia
          }
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter(
            (key) => key.startsWith("musi-jurnal-") && key !== STATIC_CACHE && key !== PAGE_CACHE
          )
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("message", (event) => {
  const payload = event.data;
  if (!payload || payload.type !== "CACHE_ARTICLE_URL" || !payload.url) {
    return;
  }

  event.waitUntil(
    (async () => {
      try {
        const pageCache = await caches.open(PAGE_CACHE);
        const pageRes = await fetch(payload.url, { credentials: "same-origin" });
        if (pageRes.ok) {
          await pageCache.put(payload.url, pageRes.clone());
        }
        if (payload.imageUrl && String(payload.imageUrl).startsWith("/")) {
          const staticCache = await caches.open(STATIC_CACHE);
          const imgRes = await fetch(payload.imageUrl);
          if (imgRes.ok) {
            await staticCache.put(payload.imageUrl, imgRes.clone());
          }
        }
      } catch {
        // Offline saat menyimpan bookmark; data teks tetap aman di localStorage
      }
    })()
  );
});

function shouldBypassRequest(request, url) {
  if (request.method !== "GET") return true;
  if (url.origin !== self.location.origin) return true;
  if (url.pathname.startsWith("/admin")) return true;
  if (url.pathname.startsWith("/api/")) return true;
  if (url.pathname.startsWith("/_next/webpack-hmr")) return true;
  return false;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (shouldBypassRequest(request, url)) {
    return;
  }

  // Permintaan navigasi halaman: Network-first, fallback cache -> /offline
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const networkResponse = await fetch(request);
          if (networkResponse && networkResponse.ok) {
            const pageCache = await caches.open(PAGE_CACHE);
            pageCache.put(request, networkResponse.clone());
          }
          return networkResponse;
        } catch {
          const cachedPage = await caches.match(request);
          if (cachedPage) return cachedPage;

          const cachedOffline = await caches.match("/offline");
          if (cachedOffline) return cachedOffline;

          return new Response(
            "Anda sedang offline. Silakan buka halaman Artikel Tersimpan (/bookmark).",
            {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            }
          );
        }
      })()
    );
    return;
  }

  // Aset statis lokal (_next/static, mascot SVG, icons, images): Stale-while-revalidate
  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/mascot/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/images/") ||
    /\.(?:svg|png|jpg|jpeg|webp|woff2|css|js)$/i.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.ok) {
              cache.put(request, res.clone());
            }
            return res;
          })
          .catch(() => null);

        return cached || (await networkPromise) || Response.error();
      })()
    );
  }
});

// ── Web Push Notification & Interaksi Klik ────────────────────────────────────
self.addEventListener("push", (event) => {
  let data = {
    type: "article",
    title: "Musi Jurnal — Warta Terkini Masisir",
    body: "Terdapat kabar atau artikel terbaru di portal Musi Jurnal.",
    url: "/",
    tag: "musi-notification",
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      data = { ...data, ...parsed };
    } catch {
      data.body = event.data.text();
    }
  }

  const isPrayer = data.type === "prayer";
  const options = {
    body: data.body,
    icon: data.icon || "/icons/pwa-favicon-192.png",
    badge: "/icons/pwa-favicon-192.png",
    data: {
      url: data.url || "/",
      type: data.type || "article",
    },
    tag: data.tag || (isPrayer ? `musi-prayer-${data.prayerKey || Date.now()}` : `musi-article-${Date.now()}`),
    renotify: true,
    vibrate: isPrayer ? [200, 100, 200] : [100, 50, 100],
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || "/";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) {
          client.focus();
          if ("navigate" in client) {
            return client.navigate(targetUrl);
          }
          return;
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
