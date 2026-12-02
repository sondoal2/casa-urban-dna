/* The atlas keeps its own files (28.11.2026, "the site should open at once").
   - the page: from the network, from the cache when offline;
   - versioned files (…?v=, …?h=) and map tiles: from the cache at once, fetched only the first time (a new version = a new URL);
   - unversioned files: from the cache at once, refreshed in the background for the next visit;
   - the film streams in ranges and is never cached; the dev save endpoint is never touched.
   After one visit with internet the whole atlas opens instantly and works offline (crit without wifi). */
const V = 'casa-atlas-v2';   /* sw 02.12.2026 · v2: a browser that kept the atlas from before the fabric-families grid was removed (atlas.js v28) drops that cache */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
const KEEP = /(^|\.)(jsdelivr\.net|arcgisonline\.com|arcgis\.com|googleapis\.com|gstatic\.com|eox\.at)$/;
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  if (u.pathname.endsWith('.mp4') || u.pathname.includes('/__save/')) return;
  const same = u.origin === self.location.origin;
  if (!same && !KEEP.test(u.hostname)) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r, {ignoreSearch: true})));
    return;
  }
  const fixed = !same || /[?&](v|h)=/.test(u.search);
  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r);
    /* 02.12.2026: the network is asked only on a miss, or to refresh an unversioned file in the background
       (before, every cached file and tile was downloaded again on every visit, which could choke a slow connection) */
    const net = () => fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()).catch(() => {}); return res; });
    if (hit) { if (!fixed) net().catch(() => {}); return hit; }
    return net();
  }));
});
