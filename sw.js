// sw.js вЂ” Service Worker РґР»СЏ Р°РґР°РїС‚РёРІРЅРѕР№ PWA В«РџРѕРґСЂСѓС‡РЅС‹Р№ РџРўРћВ»
const CACHE_NAME = 'podruchny-pto-pwa-v1.5.1';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icons/mascot-180.png',
  './icons/mascot-192.png',
  './icons/mascot-512.png',
  './icons/mascot.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // API-Р·Р°РїСЂРѕСЃС‹ Рє Google Apps Script РЅРёРєРѕРіРґР° РЅРµ РєСЌС€РёСЂСѓРµРј РІ SW (РїР°СЃРїРѕСЂС‚Р° Р»РµР¶Р°С‚ РІ IndexedDB)
  if (url.origin !== self.location.origin) {
    return;
  }

  // Р”Р»СЏ HTML/JS/CSS: Network-first СЃ РјРіРЅРѕРІРµРЅРЅС‹Рј С„РѕР»Р±СЌРєРѕРј РЅР° РєСЌС€ (С‡С‚РѕР±С‹ РѕР±РЅРѕРІР»РµРЅРёСЏ РїСЂРёС…РѕРґРёР»Рё СЃСЂР°Р·Сѓ)
  event.respondWith(
    fetch(req)
      .then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return resp;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
