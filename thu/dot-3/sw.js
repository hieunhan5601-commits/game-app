// Service worker của launcher: giữ khung sảnh để mở được cả khi mạng yếu.
// Chỉ giữ tệp của launcher. Mỗi game tự lo bộ đệm của nó. Không bao giờ giữ câu trả lời của máy chủ tài khoản (khác nguồn, bỏ qua bên dưới).
const BO = 'bf-launcher-3';
const AV = ['tlvq_khien_dong', 'tlvq_co_mau', 'tlvq_hu_vang', 'tlvq_vay_rong', 'tlvq_minh_chu', 'tlvq_tien_phong', 'tlvq_thanh_dong', 'tlvq_ke_vai', 'tlvq_heo_vang', 'tlvq_trong_tran', 'tlvq_ken_doi', 'tlvq_bien_thuy'].map((x) => 'img/av/' + x + '.png')
  .concat(['bfsl_pg01', 'bfsl_pg02', 'bfsl_pg05', 'bfsl_pg09', 'bfsl_pm01', 'bfsl_pm03'].map((x) => 'img/av/' + x + '.webp'));
const VO = ['./', 'index.html', 'app.css', 'app.js', 'games.json', 'ket_noi.json', 'manifest.webmanifest', 'quyen-rieng-tu.html',
  'img/logo.png', 'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png',
  'img/tlvq_bia.webp', 'img/tlvq_icon.png', 'img/tlvq_anh1.webp', 'img/tlvq_anh2.webp',
  'img/bfsl_bia.webp', 'img/bfsl_icon.png', 'img/bfsl_anh1.webp', 'img/bfsl_anh2.webp',
  'sdk/bf-1.js', 'g/thu-mong/', 'img/thu_mong_bia.webp'].concat(AV);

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
