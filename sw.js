// Giữ toàn bộ app trong máy để mở được khi mất mạng.
// Nhạc của người dùng nằm trong IndexedDB, không đi qua đây.
const V = 'ngan-4';
const FILES = ['./', 'app.js', 'art.js', 'tags.js', 'samples.js', 'drive.js', 'poster.js', 'style.css', 'fonts.css', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  ...['400', '600'].flatMap(w => ['latin', 'latin-ext', 'vietnamese'].map(s => `fonts/BeVietnamPro-${w}-${s}.woff2`)),
  ...['trang-qua-deo', 'pho-den', 'song-dem', 'mua-tren-tre', 'duoi-mat-troi', 'sen-khuya'].map(n => `nhac/${n}.mp3`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ngan-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Bản mới nằm ở app/ và tự lo phần offline của nó.
  if (e.request.url.startsWith(self.registration.scope + 'app/')) return;
  e.respondWith(caches.open(V).then(async c => (await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })) || fetch(e.request)));
});
