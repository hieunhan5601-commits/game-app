// Service worker của launcher: giữ khung sảnh để mở được cả khi mạng yếu.
// Chỉ giữ tệp của launcher. Mỗi game tự lo bộ đệm của nó. Không bao giờ giữ câu trả lời của máy chủ tài khoản (khác nguồn, bỏ qua bên dưới).
const BO = 'bf-launcher-29';
const AV = ['tlvq_khien_dong', 'tlvq_co_mau', 'tlvq_hu_vang', 'tlvq_vay_rong', 'tlvq_minh_chu', 'tlvq_tien_phong', 'tlvq_thanh_dong', 'tlvq_ke_vai', 'tlvq_heo_vang', 'tlvq_trong_tran', 'tlvq_ken_doi', 'tlvq_bien_thuy'].map((x) => 'img/av/' + x + '.png')
  .concat(['bfsl_pg01', 'bfsl_pg02', 'bfsl_pg05', 'bfsl_pg09', 'bfsl_pm01', 'bfsl_pm03'].map((x) => 'img/av/' + x + '.webp'));
const LUA = ['hh1', 'hh2', 'hh3', 'hh4', 'hh5', 'hh6', 'lua1', 'lua2', 'lua3', 'lua4', 'lua5', 'lua6', 'moi', 'nut_da', 'ht_aura_t3', 'ht_aura_t5', 'ht_aura_t6', 'ht_k_t1', 'ht_k_t2', 'ht_k_t3', 'ht_k_t4', 'ht_k_t5', 'ht_k_t6', 'kh_t1', 'kh_t2', 'kh_t3', 'kh_t4', 'kh_t5', 'kh_t6', 'ht_trum_1', 'ht_trum_2', 'ht_trum_3', 'ht_nl_lung', 'ht_i2_riu', 'ht_i2_hacky', 'ht_i2_huyet', 'ht_i2_lenh', 'ht_i2_uy', 'ht_ng_trum', 'nen_1', 'nen_2', 'nen_3', 'nen_4', 'nen_5', 'nen_6', 'hieu_chao', 'hieu_giu', 'hieu_hay', 'hieu_cuoi', 'hieu_cuu', 'hieu_dot'].map((x) => 'img/lua/' + x + '.png');
const VO = ['./', 'index.html', 'app.css', 'app.js', 'long-tieng.css', 'long-tieng.js', 'games.json', 'ket_noi.json', 'manifest.webmanifest', 'quyen-rieng-tu.html',
  'img/logo.png', 'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png', 'img/app-192.png', 'img/app-512.png',
  'img/tlvq_bia.webp', 'img/tlvq_icon.png', 'img/tlvq_anh1.webp', 'img/tlvq_anh2.webp',
  'img/bfsl_bia.webp', 'img/bfsl_icon.png', 'img/bfsl_anh1.webp', 'img/bfsl_anh2.webp',
  'sdk/bf-1.js', 'g/thu-mong/', 'img/thu_mong_bia.webp'].concat(AV, LUA);

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(BO).then((c) => c.addAll(VO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== BO).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Thông báo đẩy (đợt 5): hàm bf-day gửi { tieu, chu, url, loai } đã mã hoá; chạm vào thì mở hoặc đưa Bloodflame lên trước
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { tieu: 'Bloodflame', chu: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.tieu || 'Bloodflame', { body: d.chu || '', icon: 'img/icon-192.png', badge: 'img/icon-192.png', tag: 'bf-' + (d.loai || 'tin'), lang: 'vi', data: { url: d.url || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ds) => {
    for (const c of ds) if (c.url.startsWith(self.registration.scope)) { return c.focus().then((w) => (w && 'navigate' in w ? w.navigate(url) : w)).catch(() => null); }
    return self.clients.openWindow(url);
  }));
});
// Có mạng thì lấy bản mới nhất (game mới, tin mới hiện ngay), cất lại; mất mạng thì dùng bản đã cất.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || u.pathname.endsWith('.mp4')) return;   // phim: để trình duyệt tự tải từng đoạn, không cất
  e.respondWith(fetch(e.request).then((r) => {
    if (r.status === 200) { const ban = r.clone(); caches.open(BO).then((c) => c.put(e.request, ban)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
