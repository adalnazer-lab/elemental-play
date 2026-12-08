// Elemental: juega sin conexión y siempre con la versión más nueva (red primero, copia guardada si no hay internet)
const CACHE = 'elemental-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const key = u.origin + u.pathname;
  if (u.pathname.includes('/a/')) { // mapas: copia guardada al instante y se actualiza por detrás
    e.respondWith(caches.open(CACHE).then(c => c.match(key).then(m => { const f = fetch(r).then(res => { if (res.ok) c.put(key, res.clone()); return res; }).catch(() => m || Response.error()); return m || f; }))); return; }
  e.respondWith(fetch(r, { cache: 'no-store' }).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(key, cp)); } return res; })
    .catch(() => caches.open(CACHE).then(c => c.match(key)).then(m => m || Response.error())));
});
