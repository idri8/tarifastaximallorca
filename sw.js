const scope = self.registration.scope;
const prefix = `taxi-mallorca:${scope}:`;
const version = `${prefix}v2`;
const url = (path) => new URL(path, scope).href;
const home = url('./index.html');
const files = [home, ...['manifest.webmanifest', 'offline.js', 'icon-mallorca-180.png', 'icon-mallorca-192.png', 'icon-mallorca-512.png', 'icon-mallorca-maskable-512.png'].map(url)];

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
  const navigateHome = req.mode === 'navigate' && (target.origin + target.pathname === scope || target.origin + target.pathname === home);
  const asset = navigateHome ? home : req.url;
  if (!files.includes(asset)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return (await cache.match(asset)) || fetch(req);
  })());
});
