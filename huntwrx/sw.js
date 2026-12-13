// HuntWrx offline support: keeps the app, its libraries and map tiles you've viewed on the phone.
const APP = 'huntwrx-app-v1';
const TILES = 'huntwrx-tiles-v1';
const MAX_TILES = 3000;
const CORE = [
  './', './index.html', './manifest.json', './apple-touch-icon.png', './icon-512.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://cdn.jsdelivr.net/npm/suncalc@1.9.0/suncalc.js'
];
const LIB_HOSTS = ['unpkg.com', 'cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
const TILE_HOSTS = ['server.arcgisonline.com', 'tile.opentopomap.org', 'basemap.nationalmap.gov'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('huntwrx-') && k !== APP && k !== TILES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

let trimming = false;
async function trimTiles(){
  if (trimming) return; trimming = true;
  try {
    const c = await caches.open(TILES), keys = await c.keys();
    if (keys.length > MAX_TILES) for (const k of keys.slice(0, keys.length - MAX_TILES)) await c.delete(k);
  } finally { trimming = false; }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // the app page: newest from the network, saved copy when there's no signal
  if (url.origin === location.origin && (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html'))){
    e.respondWith(fetch(req).then(res => {
      if (res.ok){ const copy = res.clone(); caches.open(APP).then(c => c.put('./index.html', copy)); }
      return res;
    }).catch(() => caches.match('./index.html').then(r => r || caches.match('./'))));
    return;
  }

  // map tiles: saved copy first, otherwise download and keep
  if (TILE_HOSTS.some(h => url.hostname.endsWith(h))){
    e.respondWith(caches.open(TILES).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque'){ c.put(req, res.clone()); if (Math.random() < 0.02) trimTiles(); }
      return res;
    }))));
    return;
  }

  // libraries, fonts, icons: saved copy first
  if (LIB_HOSTS.includes(url.hostname) || (url.origin === location.origin && !url.pathname.includes('/lib/'))){
    e.respondWith(caches.match(req, {ignoreSearch: url.origin === location.origin}).then(hit => hit || fetch(req).then(res => {
      if (res.ok){ const copy = res.clone(); caches.open(APP).then(c => c.put(req, copy)); }
      return res;
    })));
  }
  // everything else (weather, account) goes straight to the network
});
