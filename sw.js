// Service worker của launcher: giữ khung sảnh để mở được cả khi mạng yếu.
// Chỉ giữ tệp của launcher. Mỗi game tự lo bộ đệm của nó (TLVQ, BFSL đều có service worker riêng ở địa chỉ riêng).
const BO = 'bf-launcher-1';
const VO = ['./', 'index.html', 'app.css', 'app.js', 'games.json', 'manifest.webmanifest',
  'img/logo.png', 'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png',
  'img/tlvq_bia.webp', 'img/tlvq_icon.png', 'img/bfsl_bia.webp', 'img/bfsl_icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(BO).then((c) => c.addAll(VO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== BO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Có mạng thì lấy bản mới nhất (game mới, tin mới hiện ngay), cất lại; mất mạng thì dùng bản đã cất.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const ban = r.clone(); caches.open(BO).then((c) => c.put(e.request, ban)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
