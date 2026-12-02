/* Guarda el sitio en el dispositivo para que abra sin conexión. */
const CACHE = 'pollstools-fd46d7f701';
const ASSETS = [
  "./",
  "404.html",
  "LICENSE-OpenSesame.txt",
  "LICENSE-libs.txt",
  "OFL-EBGaramond-cyrillic.txt",
  "OFL-EBGaramond.txt",
  "OFL.txt",
  "app.js",
  "argon2.js",
  "ascii-dedo.js",
  "colors.js",
  "eb-garamond-cyrillic-400-italic.woff2",
  "eb-garamond-cyrillic-400-normal.woff2",
  "eb-garamond-cyrillic-500-normal.woff2",
  "eb-garamond-latin-400-italic.woff2",
  "eb-garamond-latin-400-normal.woff2",
  "eb-garamond-latin-500-normal.woff2",
  "extras.css",
  "extras.js",
  "favicon.ico",
  "fichas.css",
  "fichas.js",
  "i18n.js",
  "ibm-plex-mono-latin-500-normal.woff2",
  "ibm-plex-mono-latin-ext-500-normal.woff2",
  "ibm-plex-sans-latin-400-normal.woff2",
  "ibm-plex-sans-latin-500-normal.woff2",
  "ibm-plex-sans-latin-600-normal.woff2",
  "ibm-plex-sans-latin-ext-400-normal.woff2",
  "ibm-plex-sans-latin-ext-500-normal.woff2",
  "ibm-plex-sans-latin-ext-600-normal.woff2",
  "icon-192.png",
  "icon-512.png",
  "icon.png",
  "imishtools.html",
  "imishtools.js",
  "index.html",
  "jacaranda.html",
  "lang.js",
  "manifest.webmanifest",
  "mas-proyectos.html",
  "og.png",
  "opensesame.html",
  "proyectos-github.html",
  "qrcode.js",
  "sesame.js",
  "sobre-mi.html"
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('pollstools-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

/* Primero muestra lo guardado y, en segundo plano, lo actualiza desde la red.
   Lo que viene de otros sitios (GitHub) no se guarda. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || (req.mode === 'navigate' ? c.match('./') : Response.error());
  }));
});
