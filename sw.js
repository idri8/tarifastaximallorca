const scope = self.registration.scope;
const prefix = `taxi-mallorca:${scope}:`;
const version = `${prefix}v3`;
const url = (path) => new URL(path, scope).href;
const home = url('./index.html');
const installer = url('./instalar.html');
const files = [home, installer, ...[
  'manifest-icon-v3.webmanifest', 'manifest.webmanifest', 'offline.js', 'apple-touch-icon.png',
  'icon-180.png', 'icon-192.png', 'icon-512.png',
  'icon-mallorca-180.png', 'icon-mallorca-192.png', 'icon-mallorca-512.png', 'icon-mallorca-maskable-512.png',
].map(url)];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(files.map((asset) => new Request(asset, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== version).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const target = new URL(req.url);
  const path = target.origin + target.pathname;
  const navigation = req.mode === 'navigate';
  const navigateHome = navigation && (path === scope || path === home);
  const asset = navigateHome ? home : navigation && path === installer ? installer : req.url;
  if (!files.includes(asset)) return;
  event.respondWith((async () => {
    if (navigateHome) {
      // An online installation should read the current icon declarations, not an old app shell.
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2200);
      try {
        const current = await fetch(req, { cache: 'no-cache', signal: controller.signal });
        if (current.ok) return current;
      } catch {
        // The complete precached app remains available without a connection.
      } finally {
        clearTimeout(timer);
      }
    }
    const cache = await caches.open(version);
    return (await cache.match(asset)) || fetch(req);
  })());
});
