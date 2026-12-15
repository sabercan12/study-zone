/* Study Zone PWA mirror - offline cache */
const CACHE = 'studyzone-v20';
const ASSETS = [
  './',
  'index.html',
  'main.js',
  'main.css',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'assets/2L3TNOC4.woff2',
  'assets/4NRWVRSN.jpg',
  'assets/4UBGHLVB.ttf',
  'assets/5GPAW2ZF.ttf',
  'assets/6HBTCF3E.woff2',
  'assets/7UAGB34N.woff2',
  'assets/DCUCO6EG.woff2',
  'assets/E34RMFMI.woff2',
  'assets/EDUFJISK.woff2',
  'assets/ESVYJHOG.woff2',
  'assets/F5FH5L76.ttf',
  'assets/GWBPHQBQ.woff2',
  'assets/HGLXKHDS.jpg',
  'assets/KZYIEKM3.woff2',
  'assets/OCXPRZSE.ttf',
  'assets/PQNVRRKH.otf',
  'assets/RK4X2PXO.woff2',
  'assets/TJS74L7U.ttf',
  'assets/WM77GZQE.ttf',
  'assets/YJC34LE6.ttf',
  'assets/ZITNQAWX.woff2',,
  'prayer/assets/ReadexPro-arabic-DiwT_uOQ.woff2',
  'prayer/assets/ReadexPro-latin--ekFhJJC.woff2',
  'prayer/assets/index-BHzAWVNM.js',
  'prayer/assets/index-DY9vHPc5.css',
  'prayer/',
  'prayer/index.html',
  'prayer/quran.json'
];
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(ASSETS.map(u => fetch(new Request(u, { cache: 'reload' }))
        .then(r => (r && r.ok ? cache.put(u, r) : null))
        .catch(() => null))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  if (event.request.mode === 'navigate') {
    // صفحة الصلاة ليها شِل لوحدها، والباقي بيروح لشِل التطبيق.
    event.respondWith((async () => {
      const isPrayer = /\/prayer\/(index\.html)?$/.test(url.pathname);
      const key = isPrayer ? 'prayer/index.html' : 'index.html';
      const hit = await caches.match(key, { ignoreSearch: true });
      return hit || fetch(event.request);
    })());
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(hit => hit || fetch(event.request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
      }
      return response;
    }))
  );
});
