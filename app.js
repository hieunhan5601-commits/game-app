// Bloodflame launcher: một sảnh cho mọi game. Game chạy trong khung (iframe) từ địa chỉ của chính nó,
// nên mỗi game vẫn tự đăng bản như cũ; launcher chỉ giữ danh sách, tài khoản, và đường về sảnh.
{
  const BAN = 'launcher 0.1 · 12/12/2026';
  const $ = (id) => document.getElementById(id);
  const luu = {
    doc(k, md) { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : md; } catch (e) { return md; } },
    ghi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* trình duyệt chặn lưu thì thôi */ } },
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DU_PHONG = { game: [
    { id: 'tlvq', ten: 'Tiến Lên Vương Quyền', cau: 'Đánh bài dàn binh, giữ Thành qua ba ải', loai: 'Thẻ bài · chiến thuật', nguoi: '1–4 người', url: 'https://tlvq.bloodflame.app/', bia: 'img/tlvq_bia.webp', icon: 'img/tlvq_icon.png', noi_bat: true },
    { id: 'bfsl', ten: 'Bloodflame Super League', cau: 'Bóng phủi Sài Gòn', loai: 'Bóng đá · xây đội', nguoi: '1–4 người', url: 'https://bfsl.bloodflame.app/choi/', bia: 'img/bfsl_bia.webp', icon: 'img/bfsl_icon.png' },
  ], sap_co: [], tin: [] };

  let DS = DU_PHONG;           // danh sách game, tin
  let dangMo = null;           // { g, khung } game đang sống trong khung
  const GAN = 'bf_choi_gan';   // game mở gần nhất, để đưa lên bìa
  const KHACH = 'bf_khach';    // tài khoản khách trên máy này (chờ máy chủ tài khoản Bloodflame)

  const khach = (() => {
    let k = luu.doc(KHACH, null);
    if (!k || !k.id) {
      const so = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => (b % 10)).join('') + '-' + Array.from(crypto.getRandomValues(new Uint8Array(2)), (b) => (b % 10)).join('');
      k = { id: so, ten: 'Khách', tao: Date.now() }; luu.ghi(KHACH, k);
    }
    return k;
  })();
  const gameTheoId = (id) => DS.game.find((g) => g.id === id) || (DS.cho_len || []).find((g) => g.id === id);
  const goc = (url) => { try { return new URL(url, location.href).origin; } catch (e) { return ''; } };

  function veTaiKhoan() {
    $('tkTen').textContent = khach.ten; $('tkId').textContent = 'ID tạm ' + khach.id; $('tkAv').textContent = (khach.ten || 'K').trim().charAt(0).toUpperCase();
  }

  function veSanh() {
    const gan = luu.doc(GAN, null), nb = (gan && gameTheoId(gan.id)) || DS.game.find((g) => g.noi_bat) || DS.game[0];
    $('hero').innerHTML = '<img class="bia" src="' + esc(nb.bia) + '" alt="">'
      + '<div class="nd"><div><h1>' + esc(nb.ten) + '</h1><p>' + esc(nb.cau) + '</p><div class="nhan"><span>' + esc(nb.loai) + '</span><span>' + esc(nb.nguoi) + '</span>'
      + (gan && gan.id === nb.id ? '<span>Chơi gần nhất</span>' : '') + '</div></div>'
      + '<button class="nut" type="button" data-choi="' + esc(nb.id) + '">' + (dangMo && dangMo.g.id === nb.id ? 'Quay lại' : 'Chơi') + '</button></div>';
    $('luoi').innerHTML = DS.game.map((g) => '<button class="the" type="button" data-choi="' + esc(g.id) + '"><img class="bia" src="' + esc(g.bia) + '" alt="" loading="lazy">'
      + '<span class="dong-ten"><img class="ic" src="' + esc(g.icon) + '" alt=""><span><b>' + esc(g.ten) + '</b><small>' + esc(g.loai) + ' · ' + esc(g.nguoi) + '</small></span></span></button>').join('')
      + (DS.sap_co || []).map((s) => '<div class="the sap">' + (s.icon ? '<img class="ic" src="' + esc(s.icon) + '" alt="">' : '') + '<span><b>' + esc(s.ten) + '</b><small>' + esc(s.cau) + '</small></span></div>').join('');
    $('tin').innerHTML = (DS.tin || []).map((t) => { const g = gameTheoId(t.game); return '<li>' + (g ? '<img src="' + esc(g.icon) + '" alt="">' : '') + '<span><small>' + esc(g ? g.ten : '') + ' · ' + esc(t.ngay) + '</small>' + esc(t.chu) + '</span></li>'; }).join('');
    $('dangMo').hidden = !dangMo;
    if (dangMo) { $('dmTen').textContent = dangMo.g.ten; $('dmIcon').src = dangMo.g.icon; }
    $('banLc').textContent = BAN;
  }

  // ----- Chơi game -----
  function moGame(id, them) {
    const g = gameTheoId(id); if (!g) return veSanhLai();
    luu.ghi(GAN, { id, at: Date.now() });
    if (!dangMo || dangMo.g.id !== id || them) {
      dongGame(true);
      const u = new URL(g.url); if (them) for (const [k, v] of them) u.searchParams.set(k, v);
      u.searchParams.set('tu', 'launcher');   // game biết mình chạy trong launcher (đếm nguồn, ẩn nút cài riêng)
      const f = document.createElement('iframe');
      f.src = u.href; f.title = g.ten;
      f.allow = 'autoplay; fullscreen; clipboard-write; web-share; screen-wake-lock';
      $('choIcon').src = g.icon; $('choTen').textContent = g.ten; $('choChu').textContent = 'Đang mở game… ' + (g.nang ? '(' + g.nang + ')' : '');
      $('cho').hidden = false;
      const het = setTimeout(() => { $('choChu').textContent = 'Mạng đang chậm, game vẫn đang tải. Lần sau mở sẽ nhanh hơn.'; }, 15000);
      f.addEventListener('load', () => { clearTimeout(het); setTimeout(() => { $('cho').hidden = true; }, 350); chao(f, g); });
      $('khungGame').appendChild(f);
      dangMo = { g, khung: f };
    }
    dangMo.khung.hidden = false;
    $('sanh').hidden = true; $('choi').hidden = false; dongMenu();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    try { dangMo.khung.focus(); } catch (e) { /* không sao */ }
  }
  function dongGame(imLang) {
    if (dangMo) { dangMo.khung.remove(); dangMo = null; }
    $('cho').hidden = true;
    if (!imLang) veSanhLai();
  }
  function veSanhLai() {
    $('choi').hidden = true; $('sanh').hidden = false; dongMenu();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    veSanh(); window.scrollTo(0, 0);
  }
  function theoDiaChi() {
    const id = location.hash.slice(1);
    if (id && gameTheoId(id)) { if (!dangMo || dangMo.g.id !== id || $('choi').hidden) moGame(id); }
    else if (!$('choi').hidden) { $('choi').hidden = true; $('sanh').hidden = false; dongMenu(); veSanh(); }
  }

  // Cầu nối với game (postMessage). Game nào muốn thì dùng; game chưa biết gì về launcher vẫn chạy bình thường.
  function chao(f, g) {
    try { f.contentWindow.postMessage({ bf: 'chao', v: 1, nguoi: { id: khach.id, ten: khach.ten, khach: true } }, goc(g.url)); } catch (e) { /* game khác nguồn chưa sẵn sàng */ }
  }
  window.addEventListener('message', (e) => {
    if (!dangMo || e.source !== dangMo.khung.contentWindow || e.origin !== goc(dangMo.g.url)) return;
    const d = e.data || {};
    if (d.bf === 've_sanh') veSanhLai();
    else if (d.bf === 'hoi_nguoi') chao(dangMo.khung, dangMo.g);
  });

  // Tay cầm: chạm mở menu, kéo dọc để dời chỗ (tránh che nút của game)
  {
    const tay = $('tay'); let bat = null, keo = false;
    const viTri = luu.doc('bf_tay', 42); tay.style.top = viTri + '%';
    tay.addEventListener('pointerdown', (e) => { bat = { y: e.clientY, top: tay.offsetTop }; keo = false; tay.setPointerCapture(e.pointerId); });
    tay.addEventListener('pointermove', (e) => {
      if (!bat) return; const dy = e.clientY - bat.y;
      if (Math.abs(dy) > 6) { keo = true; tay.classList.add('keo'); dongMenu(); }
      if (keo) { const h = $('choi').clientHeight; const t = Math.max(8, Math.min(h - 44, bat.top + dy)); tay.style.top = (100 * t / h) + '%'; }
    });
    tay.addEventListener('pointerup', () => {
      if (keo) luu.ghi('bf_tay', parseFloat(tay.style.top)); else moMenu();
      bat = null; keo = false; tay.classList.remove('keo');
    });
    tay.addEventListener('pointercancel', () => { bat = null; keo = false; tay.classList.remove('keo'); });
  }
  function moMenu() { const m = $('tayMenu'); if (!m.hidden) return dongMenu(); m.style.top = Math.min($('tay').offsetTop, $('choi').clientHeight - 160) + 'px'; m.hidden = false; }
  function dongMenu() { $('tayMenu').hidden = true; }
  $('tayMenu').addEventListener('click', (e) => {
    const l = e.target.closest('button') && e.target.closest('button').dataset.l;
    if (l === 'sanh') veSanhLai();
    else if (l === 'tai' && dangMo) { const id = dangMo.g.id; dongGame(true); moGame(id); }
    else if (l === 'dong') dongGame();
  });

  // ----- Hộp thoại -----
  function hop(html) { $('hopNd').innerHTML = html; $('lop').hidden = false; const n = $('hopNd').querySelector('button'); (n || $('hopDong')).focus(); }
  function dongHop() { $('lop').hidden = true; }
  $('hopDong').addEventListener('click', dongHop);
  $('lop').addEventListener('click', (e) => { if (e.target === $('lop')) dongHop(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('lop').hidden) dongHop(); else dongMenu(); } });

  $('chipTk').addEventListener('click', () => hop('<h3 id="hopTieuDe">Tài khoản Bloodflame</h3>'
    + '<p>Bạn đang là <b>khách</b> trên máy này (ID tạm ' + esc(khach.id) + ').</p>'
    + '<p>Sắp có: một tài khoản Bloodflame dùng chung mọi game, đăng nhập bằng Google hoặc mã gửi qua email. Đổi máy vẫn giữ tiến trình, bạn bè, đồ trang trí.</p>'
    + '<p>Hiện giờ tiến trình của từng game vẫn lưu trên máy này như cũ.</p>'));

  // ----- Cài lên màn hình chính -----
  const laApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const laIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let hoiCai = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); hoiCai = e; $('nutCai').hidden = laApp(); });
  window.addEventListener('appinstalled', () => { $('nutCai').hidden = true; });
  if (!laApp() && laIos) $('nutCai').hidden = false;
  $('nutCai').addEventListener('click', async () => {
    if (hoiCai) { hoiCai.prompt(); try { await hoiCai.userChoice; } catch (e) { /* bỏ qua */ } hoiCai = null; return; }
    hop('<h3 id="hopTieuDe">Cài Bloodflame lên màn hình chính</h3>'
      + '<p>Cài một lần, sau này mọi game của Bloodflame đều mở từ biểu tượng này, toàn màn hình như app.</p>'
      + (laIos ? '<ol><li>Mở trang này bằng <b>Safari</b> (không mở trong Zalo hay Messenger).</li><li>Chạm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên).</li><li>Chọn <b>Thêm vào MH chính</b>, rồi <b>Thêm</b>.</li></ol>'
        : '<ol><li>Mở menu ⋮ của trình duyệt.</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li></ol>')
      + '<button class="nut" type="button" id="hopOk">Đã hiểu</button>');
    const ok = $('hopOk'); if (ok) ok.addEventListener('click', dongHop);
  });

  // ----- Bấm thẻ game -----
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-choi]'); if (b) moGame(b.dataset.choi); });
  $('dmVe').addEventListener('click', () => dangMo && moGame(dangMo.g.id));
  $('dmDong').addEventListener('click', () => dongGame());
  window.addEventListener('popstate', theoDiaChi);
  window.addEventListener('hashchange', theoDiaChi);

  // ----- Khởi động -----
  async function napDanhSach() {
    try { const r = await fetch('games.json', { cache: 'no-cache' }); if (r.ok) { const d = await r.json(); if (d && Array.isArray(d.game) && d.game.length) DS = d; } } catch (e) { /* không mạng: dùng bản dự phòng hoặc bản service worker giữ */ }
  }
  veTaiKhoan(); veSanh();
  napDanhSach().then(() => {
    veSanh();
    // Link mở thẳng game: ?mo=tlvq&chung=ABCD → mở TLVQ kèm ?chung=ABCD (link mời chơi chung đi qua launcher)
    const q = new URLSearchParams(location.search), mo = q.get('mo');
    if (mo && gameTheoId(mo)) { q.delete('mo'); history.replaceState(null, '', location.pathname); moGame(mo, [...q.entries()]); }
    else theoDiaChi();
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { /* không có cũng chạy */ });
  window.__BF = { moGame, veSanhLai, dongGame, ds: () => DS, dangMo: () => dangMo && dangMo.g.id, khach };
}
