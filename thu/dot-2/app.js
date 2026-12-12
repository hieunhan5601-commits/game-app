// Bloodflame launcher 0.2: giao diện kiểu cửa hàng game (Khám phá, Thư viện, Bạn bè, Hồ sơ, trang từng game) và tài khoản Bloodflame (đợt 1).
// Game chạy trong khung (iframe) từ địa chỉ của chính nó. Tài khoản ở ngăn bf của dự án tbm-lop-hoc (sổ L-06): gọi public.bf_* bằng khoá công khai,
// Google và mã email đi qua hàm máy chủ bf-dang-nhap. Máy chỉ giữ khoá phiên của mình; máy chủ chỉ giữ dấu băm.
{
  const BAN = 'launcher 0.3 · 12/12/2026';
  const $ = (id) => document.getElementById(id);
  const luu = {
    doc(k, md) { try { const s = localStorage.getItem(k); return s ? JSON.parse(s) : md; } catch (e) { return md; } },
    ghi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* trình duyệt chặn lưu thì thôi */ } },
    xoa(k) { try { localStorage.removeItem(k); } catch (e) { /* bỏ qua */ } },
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const boDau = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const ic = (ten) => '<svg class="ic"><use href="#i-' + ten + '"/></svg>';
  const DU_PHONG = { game: [{ id: 'tlvq', ten: 'Tiến Lên Vương Quyền', cau: 'Đánh bài dàn binh, giữ Thành qua ba ải', loai: 'Thẻ bài · chiến thuật', nguoi: '1–4 người', url: 'https://tlvq.bloodflame.app/', bia: 'img/tlvq_bia.webp', icon: 'img/tlvq_icon.png', noi_bat: true, the: [], anh: ['img/tlvq_bia.webp'] }], cho_len: [], sap_co: [], tin: [], anh_dai_dien: [] };
  const KN_DU_PHONG = { url: 'https://zotxsgmxepnetdywfdzr.supabase.co', key: 'sb_publishable_GLtiX4kkzMj0_L1r1H6Llg_TcRZezRP' };
  const PHIEN = 'bf_phien_v1', NGUOI = 'bf_nguoi_v1', GAN = 'bf_choi_gan', DOC = 'bf_tin_doc', MONG = 'bf_mong';

  let DS = DU_PHONG, KN = KN_DU_PHONG, dangMo = null, tvChon = null;
  const TK = { phien: null, nguoi: null, cau: { google: null, email: false }, tt: 'dang' };

  const tatCa = () => [...DS.game, ...(DS.cho_len || []), ...(DS.noi_bo || [])];   // noi_bo: game thử, không hiện ở sảnh, mở bằng #mã
  const gameTheoId = (id) => tatCa().find((g) => g.id === id);
  const goc = (url) => { try { return new URL(url, location.href).origin; } catch (e) { return ''; } };
  const ngay = (ts) => { if (!ts) return '—'; const d = new Date(ts), h = new Date(); const ky = (x) => x.getFullYear() * 400 + x.getMonth() * 32 + x.getDate(); const c = ky(h) - ky(d); return c === 0 ? 'hôm nay' : c === 1 ? 'hôm qua' : d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
  const gioChoi = (p) => { p = Math.round(p || 0); return p < 1 ? 'chưa tới 1 phút' : p < 60 ? p + ' phút' : Math.floor(p / 60) + ' giờ' + (p % 60 ? ' ' + (p % 60) + ' phút' : ''); };
  const anhAv = (ma) => (ma ? 'img/av/' + ma + (ma.startsWith('bfsl_') ? '.webp' : '.png') : '');
  const avHtml = (n) => (n && n.anh ? '<img' + (n.anh.startsWith('bfsl_') ? ' class="min"' : '') + ' src="' + esc(anhAv(n.anh)) + '" alt="">' : esc(((n && n.ten) || '?').trim().charAt(0).toUpperCase()));
  let baoHen = 0;
  const bao = (chu) => { const b = $('bao'); b.textContent = chu; b.hidden = false; clearTimeout(baoHen); baoHen = setTimeout(() => { b.hidden = true; }, 2600); };

  // ----- Máy chủ tài khoản -----
  const LOI = {
    sai_ma: 'Mã không đúng.', dong: 'Bạn thử nhiều quá, đợi ít phút rồi thử lại.', het_ma: 'Mã đã hết hạn hoặc nhập sai quá nhiều lần, gửi mã mới nhé.',
    sai_email: 'Email chưa đúng.', chua_bat: 'Cách này chưa mở.', sai_google: 'Google chưa xác nhận được, thử lại nhé.', gui_loi: 'Chưa gửi được thư, thử lại sau.',
    may_chu: 'Máy chủ đang lỗi, thử lại sau.', ten_trong: 'Tên không được để trống.', het_phien: 'Phiên đăng nhập đã hết, mở lại Bloodflame nhé.', mang: 'Không kết nối được, kiểm tra mạng rồi thử lại.', xac: 'Gõ đúng chữ XOA để xác nhận.',
  };
  const loiChu = (k) => LOI[k] || 'Có lỗi, thử lại nhé.';
  async function rpc(ten, a) {
    let r;
    try { r = await fetch(KN.url + '/rest/v1/rpc/' + ten, { method: 'POST', headers: { apikey: KN.key, 'content-type': 'application/json' }, body: JSON.stringify(a), cache: 'no-store' }); } catch (e) { return { loi: 'mang' }; }
    if (!r.ok) return { loi: 'may_chu' };
    return r.json();
  }
  async function dn(op, a) {
    let r;
    try { r = await fetch(KN.url + '/functions/v1/bf-dang-nhap', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op, ...a }), cache: 'no-store' }); } catch (e) { return { loi: 'mang' }; }
    try { return await r.json(); } catch (e) { return { loi: 'may_chu' }; }
  }
  const khoaMoi = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function datNguoi(n) { TK.nguoi = n; luu.ghi(NGUOI, n); veTk(); veTrang(); if (dangMo) chao(dangMo.khung, dangMo.g); }
  async function tkKhoiDong() {
    TK.phien = luu.doc(PHIEN, null);
    const cu = luu.doc(NGUOI, null); if (cu) { TK.nguoi = cu; veTk(); }
    let r = null;
    if (TK.phien) { r = await rpc('bf_toi', { p_phien: TK.phien }); if (r.loi === 'het_phien') TK.phien = null; }
    if (!TK.phien) { TK.phien = khoaMoi(); luu.ghi(PHIEN, TK.phien); r = await rpc('bf_khach', { p_phien: TK.phien }); }   // ghi khoá trước: hụt câu trả lời thì lần sau gửi lại đúng khoá này
    if (r && r.nguoi) { TK.tt = 'ok'; datNguoi(r.nguoi); tvDongBo(); } else { TK.tt = r && r.loi === 'mang' ? 'ngoai_tuyen' : 'loi'; veTk(); veTrang(); }
    const c = await dn('cau_hinh', {});
    if (c && !c.loi) { TK.cau = { google: c.google || null, email: !!c.email }; veTrang(); }
  }
  async function doiPhien(moi, n) {
    const cu = TK.phien; TK.phien = moi; luu.ghi(PHIEN, moi);
    if (cu && cu !== moi) rpc('bf_thoat', { p_phien: cu });
    TK.tt = 'ok'; datNguoi(n); tvDongBo();
  }
  const coCach = (loai) => !!(TK.nguoi && (TK.nguoi.lien_ket || []).some((l) => l.loai === loai));

  function veTk() {
    const n = TK.nguoi;
    $('tkAv').innerHTML = avHtml(n);
    $('tkTen').textContent = n ? n.ten : (TK.tt === 'ngoai_tuyen' ? 'Ngoại tuyến' : 'Đang vào…');
    const phu = $('tkPhu');
    phu.textContent = n ? (n.khach ? 'Khách · chưa giữ' : 'ID ' + n.ma) : '';
    phu.className = n && n.khach ? 'khach' : '';
  }

  // ----- Thư viện, giờ chơi: máy chủ là gốc (bf.thu_vien), máy giữ bản sao để mở nhanh và để chạy khi mất mạng -----
  const khoaTv = () => 'bf_tv_' + ((TK.nguoi && TK.nguoi.ma) || 'may');
  const khoaCho = () => 'bf_tv_cho_' + ((TK.nguoi && TK.nguoi.ma) || 'may');   // phút chơi chưa gửi được lên máy chủ
  const tv = () => { const t = luu.doc(khoaTv(), {}), c = luu.doc(khoaCho(), {}); for (const id in c) if (t[id]) t[id] = { ...t[id], phut: (t[id].phut || 0) + c[id] }; return t; };
  const tvGhi = (t) => luu.ghi(khoaTv(), t);
  function tvThem(id, choi) {
    const t = luu.doc(khoaTv(), {}); const o = t[id] || { them: Date.now(), phut: 0 }; if (choi) o.gan = Date.now(); t[id] = o; tvGhi(t);
    if (TK.phien && TK.nguoi) rpc('bf_tv_ghi', { p_phien: TK.phien, p_game: id, p_phut: 0, p_choi: !!choi });
  }
  async function tvDongBo() {   // lấy thư viện trên máy chủ; game máy này có mà máy chủ chưa có thì gửi lên
    if (!TK.phien || !TK.nguoi) return;
    const r = await rpc('bf_tv_ds', { p_phien: TK.phien }); if (!r.ds) return;
    const cu = luu.doc(khoaTv(), {}), moi = {};
    for (const x of r.ds) moi[x.game] = { them: Date.parse(x.them), gan: x.gan ? Date.parse(x.gan) : 0, phut: Number(x.phut) || 0 };
    for (const id in cu) if (!moi[id]) { moi[id] = cu[id]; rpc('bf_tv_ghi', { p_phien: TK.phien, p_game: id, p_phut: Math.min(5, cu[id].phut || 0), p_choi: !!cu[id].gan }); }
    tvGhi(moi); veTrang();
  }
  async function guiPhut() {   // gửi dồn phút chơi, mỗi game mỗi lần tối đa 5 phút
    if (!TK.phien || !TK.nguoi) return;
    const c = luu.doc(khoaCho(), {});
    for (const id of Object.keys(c)) {
      const p = Math.min(5, c[id]); if (p < 0.5) continue;
      const r = await rpc('bf_tv_ghi', { p_phien: TK.phien, p_game: id, p_phut: p, p_choi: true }); if (!r.ok) return;
      const c2 = luu.doc(khoaCho(), {}); c2[id] = Math.max(0, (c2[id] || 0) - p); if (c2[id] < 0.05) delete c2[id]; luu.ghi(khoaCho(), c2);
      const t = luu.doc(khoaTv(), {}); if (t[id]) { t[id].phut = (t[id].phut || 0) + p; t[id].gan = Date.now(); tvGhi(t); }
    }
  }
  setInterval(() => {   // cộng giờ chơi khi game đang hiện và máy đang mở
    if (!dangMo || $('choi').hidden || document.hidden) return;
    const c = luu.doc(khoaCho(), {}); c[dangMo.g.id] = (c[dangMo.g.id] || 0) + 0.5; luu.ghi(khoaCho(), c);
  }, 30000);
  setInterval(guiPhut, 120000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) guiPhut(); });
  window.addEventListener('online', () => { guiPhut(); if (TK.tt !== 'ok') tkKhoiDong(); });
  const khoaTin = (t) => t.game + '|' + t.ngay + '|' + t.chu;
  function veChamTin() { const doc = new Set(luu.doc(DOC, [])); $('chamTin').hidden = !(DS.tin || []).some((t) => !doc.has(khoaTin(t))); }

  // ----- Các trang -----
  const TRANG = ['kham-pha', 'thu-vien', 'ban-be', 'ho-so', 'cai-dat'];
  function tuyen() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('g-') && gameTheoId(h.slice(2))) return { t: 'game', id: h.slice(2) };
    if (TRANG.includes(h)) return { t: h };
    if (h && gameTheoId(h)) return { t: 'choi', id: h };
    return { t: 'kham-pha' };
  }
  const theGame = (g) => '<button class="the' + (g.sap ? ' sap' : '') + '" type="button" data-l="trang" data-id="' + esc(g.id) + '"><img class="bia" src="' + esc(g.bia) + '" alt="" loading="lazy">'
    + '<span class="dong-ten"><img class="icg" src="' + esc(g.icon) + '" alt=""><span><b>' + esc(g.ten) + '</b><small>' + esc(g.loai) + '</small></span><span class="gia">' + (g.sap ? 'Sắp có' : 'Miễn phí') + '</span></span></button>';
  const dongTin = (t, moi) => { const g = gameTheoId(t.game); return '<li' + (moi ? ' class="moi"' : '') + '>' + (g ? '<img src="' + esc(g.icon) + '" alt="">' : '') + '<span><small>' + esc(g ? g.ten : 'Bloodflame') + ' · ' + esc(t.ngay) + '</small>' + esc(t.chu) + '</span></li>'; };
  const nutChoi = (g, to) => (g.sap ? '<button class="nut' + (to ? ' to' : '') + '" type="button" disabled>Sắp có</button>'
    : '<button class="nut' + (to ? ' to' : '') + '" type="button" data-l="choi" data-id="' + esc(g.id) + '">' + ic('choi') + (dangMo && dangMo.g.id === g.id ? 'Quay lại' : 'Chơi') + '</button>');

  function pKhamPha() {
    const gan = luu.doc(GAN, null), nb = (gan && DS.game.find((g) => g.id === gan.id)) || DS.game.find((g) => g.noi_bat) || DS.game[0];
    return '<div class="bia-to"><a href="#g-' + esc(nb.id) + '" tabindex="-1" aria-hidden="true"><img class="bia-anh" src="' + esc(nb.bia) + '" alt=""></a>'
      + '<div class="nd"><div><small>' + (gan && gan.id === nb.id ? 'Chơi gần nhất' : 'Nổi bật') + '</small><h1>' + esc(nb.ten) + '</h1><p>' + esc(nb.cau) + '</p><div class="nhan">' + (nb.the || []).slice(0, 4).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div>'
      + '<div class="nut-dong">' + nutChoi(nb, true) + '<a class="nut phu to" href="#g-' + esc(nb.id) + '">Xem trang game</a></div></div></div>'
      + '<section class="khoi"><div class="khoi-dau"><h2>Game của Bloodflame</h2><span class="mo">' + DS.game.length + ' game · miễn phí</span></div><div class="hang">' + DS.game.map(theGame).join('') + '</div></section>'
      + '<section class="khoi"><h2>Sắp ra mắt</h2><div class="hang">' + (DS.cho_len || []).map(theGame).join('') + (DS.sap_co || []).map((s) => '<div class="the trong"><span><b>' + esc(s.ten) + '</b><small>' + esc(s.cau) + '</small></span></div>').join('') + '</div></section>'
      + '<section class="khoi"><h2>Tin mới</h2><ul class="tin">' + (DS.tin || []).slice(0, 6).map((t) => dongTin(t)).join('') + '</ul></section>';
  }
  function pGame(id) {
    const g = gameTheoId(id), co = !!tv()[id], mong = luu.doc(MONG, []).includes(id), anh = g.anh && g.anh.length ? g.anh : [g.bia];
    const tinG = (DS.tin || []).filter((t) => t.game === id);
    const mua = '<div class="o tg-mua"><b>' + (g.sap ? 'Sắp lên Bloodflame' : 'Miễn phí') + '</b>' + nutChoi(g, true)
      + (g.sap ? '<button class="nut phu" type="button" data-l="mong" data-id="' + esc(id) + '">' + (mong ? ic('dung') + 'Sẽ báo khi có' : 'Báo tôi khi lên') + '</button>'
        : (co ? '<span class="nut da">' + ic('dung') + 'Trong thư viện</span>' : '<button class="nut phu" type="button" data-l="them-tv" data-id="' + esc(id) + '">' + ic('them') + 'Thêm vào thư viện</button>')) + '</div>';
    const bang = '<table class="bang"><tr><td>Thể loại</td><td>' + esc(g.loai) + '</td></tr><tr><td>Số người</td><td>' + esc(g.nguoi) + '</td></tr><tr><td>Nhà làm game</td><td>' + esc(g.nha || 'Bloodflame') + '</td></tr><tr><td>Cập nhật</td><td>' + esc(g.cap_nhat || '—') + (g.ban ? ' · bản ' + esc(g.ban) : '') + '</td></tr>' + (g.nang ? '<tr><td>Tải lần đầu</td><td>' + esc(g.nang) + '</td></tr>' : '') + '</table>';
    return '<a class="ve-lai" href="#kham-pha">' + ic('ve') + 'Khám phá</a><div class="tg-dau"><h1>' + esc(g.ten) + '</h1></div>'
      + '<div class="tg"><div class="tg-anh"><img class="chinh" id="anhChinh" src="' + esc(anh[0]) + '" alt="Ảnh trong game ' + esc(g.ten) + '">'
      + (anh.length > 1 ? '<div class="nho">' + anh.map((a, i) => '<button type="button" data-l="anh" data-src="' + esc(a) + '"' + (i ? '' : ' class="dang"') + ' aria-label="Ảnh ' + (i + 1) + '"><img src="' + esc(a) + '" alt="" loading="lazy"></button>').join('') + '</div>' : '') + '</div>'
      + '<div class="tg-ben"><img class="bia-nho" src="' + esc(g.bia) + '" alt=""><p class="mo2">' + esc(g.cau) + '</p>' + mua + bang
      + '<div class="nhan">' + (g.the || []).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div></div>'
      + '<div class="tg-than"><h3>Giới thiệu</h3><p>' + esc(g.mo_ta || g.cau) + '</p>' + (tinG.length ? '<h3 style="margin-top:18px">Tin cập nhật</h3><ul class="tin">' + tinG.map((t) => dongTin(t)).join('') + '</ul>' : '') + '</div>';
  }
  function pThuVien() {
    const t = tv(), ds = Object.keys(t).map(gameTheoId).filter((g) => g && !g.sap).sort((a, b) => (t[b.id].gan || t[b.id].them) - (t[a.id].gan || t[a.id].them));
    if (!ds.length) return '<h2>Thư viện</h2><div class="o trong-rong"><h3>Thư viện còn trống</h3><p>Game bạn chơi hoặc thêm sẽ nằm ở đây.</p><a class="nut" href="#kham-pha">Vào Khám phá</a></div>';
    if (!tvChon || !t[tvChon]) tvChon = ds[0].id;
    const g = gameTheoId(tvChon), o = t[tvChon];
    return '<div class="khoi-dau"><h2>Thư viện</h2><span class="mo">' + ds.length + ' game</span></div><div class="tv"><div class="tv-ds">'
      + ds.map((x) => '<button type="button" data-l="tv-chon" data-id="' + esc(x.id) + '"' + (x.id === tvChon ? ' class="dang"' : '') + '><img src="' + esc(x.icon) + '" alt=""><span><b>' + esc(x.ten) + '</b><small>' + (t[x.id].gan ? 'Chơi ' + ngay(t[x.id].gan) + ' · ' + gioChoi(t[x.id].phut) : 'Chưa chơi') + '</small></span><span class="nut nho choi-nhanh" data-l="choi" data-id="' + esc(x.id) + '">' + ic('choi') + 'Chơi</span></button>').join('')
      + '</div><div class="tv-ct"><img class="bia" src="' + esc(g.bia) + '" alt=""><div class="hang-choi">' + nutChoi(g, true)
      + '<div class="so-lieu"><div><small>Đã chơi</small><b>' + gioChoi(o.phut) + '</b></div><div><small>Chơi gần nhất</small><b>' + ngay(o.gan) + '</b></div><div><small>Có trong thư viện từ</small><b>' + ngay(o.them) + '</b></div></div></div>'
      + '<p><a class="mo2" href="#g-' + esc(g.id) + '" data-l="trang" data-id="' + esc(g.id) + '">Xem trang game ›</a></p></div></div>';
  }
  function pBanBe() {
    const n = TK.nguoi;
    return '<h2>Bạn bè</h2><div class="o the-id"><div><small class="mo">ID của bạn</small><br><code>' + esc(n ? n.ma : '····-····') + '</code></div><button class="nut phu" type="button" data-l="chep-id">' + ic('chep') + 'Sao chép ID</button><p class="mo2" style="flex-basis:100%">Bạn bè tìm bạn bằng ID này.</p></div>'
      + '<div class="luoi2"><div class="o"><h3>Sắp có</h3><ul><li>Kết bạn bằng ID</li><li>Thấy bạn đang online và chơi game gì</li><li>Mời vào bàn chơi chung bằng một chạm</li></ul><p class="mo">Phần này làm ở đợt 3 của Bloodflame.</p></div>'
      + '<div class="o"><h3>Rủ bạn chơi ngay</h3><p class="mo2">Gửi link Bloodflame cho bạn bè. Bạn mở link là chơi được, không phải tải gì.</p><button class="nut" type="button" data-l="moi-ban">Gửi link cho bạn</button></div></div>';
  }
  function pHoSo() {
    const n = TK.nguoi;
    if (!n) return '<h2>Hồ sơ</h2><div class="o"><p>' + (TK.tt === 'ngoai_tuyen' ? 'Đang ngoại tuyến. Có mạng lại là hồ sơ hiện ra.' : TK.tt === 'loi' ? 'Chưa vào được tài khoản. Mở lại Bloodflame sau ít phút nhé.' : 'Đang vào tài khoản…') + '</p></div>';
    const t = tv(), ids = Object.keys(t), phut = ids.reduce((s, id) => s + (t[id].phut || 0), 0), gan = ids.map((id) => [id, t[id].gan || 0]).sort((a, b) => b[1] - a[1])[0];
    const cach = (n.lien_ket || []).map((l) => '<div class="dong"><span>' + (l.loai === 'ma' ? 'Mã đăng nhập · ' + esc(l.goi_y) : l.loai === 'google' ? 'Google · ' + esc(l.goi_y) : 'Email · ' + esc(l.goi_y)) + '</span>' + (l.loai === 'ma' ? '<button class="nut-chu" type="button" data-l="tao-ma">Đổi mã</button>' : '') + '</div>').join('');
    const them = (!coCach('ma') ? '<button class="nut" type="button" data-l="tao-ma">Tạo mã đăng nhập</button>' : '')
      + (TK.cau.google && !coCach('google') ? '<div class="gbtn" id="gNut"></div>' : '')
      + (TK.cau.email && !coCach('email') ? '<button class="nut phu" type="button" data-l="email">Nhận mã qua email</button>' : '')
      + (!TK.cau.google || !TK.cau.email ? '<p class="mo">' + [!TK.cau.google && 'Google', !TK.cau.email && 'email'].filter(Boolean).join(' và ') + ': sắp mở.</p>' : '');
    return '<div class="hs-dau"><button class="av" type="button" data-l="chon-anh" aria-label="Đổi ảnh đại diện">' + avHtml(n) + '</button><div>'
      + '<div class="hs-ten" id="hsTen"><h1>' + esc(n.ten) + '</h1><button class="nut-chu" type="button" data-l="sua-ten">' + ic('but') + 'Đổi tên</button></div>'
      + '<div class="hs-id">ID <code>' + esc(n.ma) + '</code><button class="nut-chu" type="button" data-l="chep-id">' + ic('chep') + 'Sao chép</button>'
      + (n.khach ? '<span class="huy khach">Khách trên máy này</span>' : '<span class="huy giu">' + ic('dung') + 'Đã giữ tài khoản</span>') + '</div>'
      + '<p class="mo">Tham gia ' + ngay(n.tao) + (TK.tt === 'ngoai_tuyen' ? ' · đang ngoại tuyến' : '') + '</p></div></div>'
      + '<div class="luoi2">'
      + (n.khach ? '<div class="o"><h3>Giữ tài khoản</h3><p class="mo2">Tài khoản khách chỉ nằm trên máy này. Giữ lại để đổi máy, cài lại hay xoá trình duyệt vẫn còn nguyên.</p><div class="cach">' + them + '</div></div>'
        : '<div class="o"><h3>Cách đăng nhập</h3><p class="mo2">Dùng một trong các cách dưới để vào tài khoản trên máy khác.</p><div class="cach">' + cach + them + '</div></div>')
      + '<div class="o"><h3>Hoạt động</h3><div class="so-lieu"><div><small>Game trong thư viện</small><b>' + ids.length + '</b></div><div><small>Tổng giờ chơi</small><b>' + gioChoi(phut) + '</b></div><div><small>Chơi gần nhất</small><b>' + (gan && gan[1] ? esc((gameTheoId(gan[0]) || {}).ten || '') : '—') + '</b></div></div>'
      + (n.khach ? '<p class="mo" style="margin-top:14px">Đã có tài khoản Bloodflame? <button class="nut-chu" type="button" data-l="dang-nhap">Đăng nhập</button></p>' : '') + '</div></div>';
  }
  function pCaiDat() {
    const n = TK.nguoi, daCai = laApp();
    const dong = (tieu, phu, nut) => '<div class="cd-dong"><div><b>' + tieu + '</b><small>' + phu + '</small></div>' + nut + '</div>';
    return '<h2>Cài đặt</h2><section class="cd-nhom"><h3>Tài khoản</h3>'
      + dong('Đăng nhập tài khoản khác', 'Bằng mã đăng nhập' + (TK.cau.email ? ', email' : '') + (TK.cau.google ? ', Google' : ''), '<button class="nut phu nho" type="button" data-l="dang-nhap">Đăng nhập</button>')
      + (n ? dong('Đăng xuất khỏi máy này', n.khach ? 'Tài khoản khách chưa giữ sẽ mất hẳn' : 'Vào lại bằng cách đăng nhập đã giữ', '<button class="nut phu nho" type="button" data-l="thoat">Đăng xuất</button>')
        + dong('Xoá tài khoản', 'Xoá hẳn hồ sơ và mọi cách đăng nhập. Không lấy lại được.', '<button class="nut nguy nho" type="button" data-l="xoa">Xoá tài khoản</button>') : '')
      + '</section><section class="cd-nhom"><h3>Ứng dụng</h3>'
      + dong('Cài lên màn hình chính', daCai ? 'Đang chạy như app' : 'Mở Bloodflame từ một biểu tượng, toàn màn hình', daCai ? '<span class="huy giu">' + ic('dung') + 'Đã cài</span>' : '<button class="nut phu nho" type="button" data-l="cai">Cài</button>')
      + dong('Phiên bản', esc(BAN), '')
      + ((DS.noi_bo || []).length ? '</section><section class="cd-nhom"><h3>Thử nền (nội bộ)</h3>' + DS.noi_bo.map((g) => dong(esc(g.ten), esc(g.cau), '<a class="nut phu nho" href="#' + esc(g.id) + '">Mở</a>')).join('') : '')
      + '</section><section class="cd-nhom"><h3>Quyền riêng tư</h3>'
      + dong('Chính sách quyền riêng tư', 'Bloodflame lưu gì, để làm gì, giữ bao lâu', '<a class="nut phu nho" href="quyen-rieng-tu.html">Đọc</a>') + '</section>';
  }
  function veTrang() {
    const tu = tuyen();
    if (tu.t === 'choi') return;
    const tab = tu.t === 'game' ? 'kham-pha' : tu.t;
    document.querySelectorAll('[data-tab]').forEach((a) => a.classList.toggle('dang', a.dataset.tab === tab));
    const html = tu.t === 'game' ? pGame(tu.id) : tu.t === 'thu-vien' ? pThuVien() : tu.t === 'ban-be' ? pBanBe() : tu.t === 'ho-so' ? pHoSo() : tu.t === 'cai-dat' ? pCaiDat() : pKhamPha();
    $('trang').innerHTML = html;
    $('dangMo').hidden = !dangMo;
    if (dangMo) { $('dmTen').textContent = dangMo.g.ten; $('dmIcon').src = dangMo.g.icon; }
    if ($('gNut')) nutGoogle($('gNut'));
    veChamTin();
  }

  // ----- Chơi game -----
  function moGame(id, them) {
    const g = gameTheoId(id); if (!g) return;
    luu.ghi(GAN, { id, at: Date.now() }); tvThem(id, true);
    if (!dangMo || dangMo.g.id !== id || them) {
      dongGame(true);
      const u = new URL(g.url, location.href); if (them) for (const [k, v] of them) u.searchParams.set(k, v);
      u.searchParams.set('tu', 'launcher');
      const f = document.createElement('iframe');
      f.src = u.href; f.title = g.ten;
      f.allow = 'autoplay; fullscreen; clipboard-write; web-share; screen-wake-lock';
      $('choIcon').src = g.icon; $('choTen').textContent = g.ten; $('choChu').textContent = 'Đang mở game…' + (g.nang ? ' Lần đầu tải ' + g.nang + '.' : '');
      $('cho').hidden = false;
      const het = setTimeout(() => { $('choChu').textContent = 'Mạng đang chậm, game vẫn đang tải. Lần sau mở sẽ nhanh hơn.'; }, 15000);
      f.addEventListener('load', () => { clearTimeout(het); setTimeout(() => { $('cho').hidden = true; }, 350); chao(f, g); });
      $('khungGame').appendChild(f);
      dangMo = { g, khung: f };
    }
    dangMo.khung.hidden = false;
    $('app').hidden = true; $('choi').hidden = false; dongMenu();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    try { dangMo.khung.focus(); } catch (e) { /* không sao */ }
  }
  function dongGame(imLang) {
    if (dangMo) { dangMo.khung.remove(); dangMo = null; }
    $('cho').hidden = true;
    if (!imLang) veSanh();
  }
  function veSanh() {
    $('choi').hidden = true; $('app').hidden = false; dongMenu();
    if (tuyen().t === 'choi') history.replaceState(null, '', location.pathname + location.search + '#kham-pha');
    veTrang(); window.scrollTo(0, 0);
  }
  function theoDiaChi() {
    const tu = tuyen();
    if (tu.t === 'choi') { if (!gameTheoId(tu.id)) return; if (!dangMo || dangMo.g.id !== tu.id || $('choi').hidden) moGame(tu.id); return; }
    if (!$('choi').hidden) { $('choi').hidden = true; $('app').hidden = false; dongMenu(); }
    $('timKq').hidden = true; veTrang(); window.scrollTo(0, 0);
  }

  // Cầu nối với game (postMessage, phiên 1). Game nào chưa biết gì về launcher vẫn chạy bình thường.
  const nguoiChoGame = () => { const n = TK.nguoi; return n ? { id: n.ma, ten: n.ten, anh: n.anh ? new URL(anhAv(n.anh), location.href).href : '', khach: !!n.khach } : null; };
  function chao(f, g) {
    try { f.contentWindow.postMessage({ bf: 'chao', v: 1, nguoi: nguoiChoGame(), mang: TK.tt !== 'ngoai_tuyen' }, goc(g.url)); } catch (e) { /* game chưa sẵn sàng */ }
  }
  window.addEventListener('message', (e) => {
    if (!dangMo || e.source !== dangMo.khung.contentWindow || e.origin !== goc(dangMo.g.url)) return;
    const d = e.data || {}, f = dangMo.khung, g = dangMo.g;
    if (d.bf === 've_sanh') veSanh();
    else if (d.bf === 'hoi_nguoi') chao(f, g);
    else if (d.bf === 'hoi' && Number.isInteger(d.id)) xuLyHoi(d, g).then((kq) => { try { f.contentWindow.postMessage({ bf: 'dap', id: d.id, kq }, goc(g.url)); } catch (er) { /* game đã đóng */ } });
  });
  // Lệnh của bộ nối bf.js. Mã game lấy theo khung đang mở, không theo lời game, nên game chỉ đọc ghi được ngăn của chính nó.
  async function xuLyHoi(d, g) {
    if (d.lenh === 'nguoi') return { nguoi: nguoiChoGame() };
    if (d.lenh === 've_sanh') { veSanh(); return { ok: true }; }
    if (!TK.phien || !TK.nguoi) return { loi: TK.tt === 'ngoai_tuyen' ? 'mang' : 'chua_tai_khoan' };
    const khe = typeof d.khe === 'string' && /^[a-z0-9_-]{1,24}$/.test(d.khe) ? d.khe : 'chinh';
    if (d.lenh === 'luu_doc') return rpc('bf_luu_doc', { p_phien: TK.phien, p_game: g.id, p_khe: khe });
    if (d.lenh === 'luu_ds') return rpc('bf_luu_ds', { p_phien: TK.phien, p_game: g.id });
    if (d.lenh === 'luu_ghi') {
      if (typeof d.du_lieu !== 'string') return { loi: 'sai' };
      if (new TextEncoder().encode(d.du_lieu).length > 262144) return { loi: 'qua_lon' };
      return rpc('bf_luu_ghi', { p_phien: TK.phien, p_game: g.id, p_khe: khe, p_du_lieu: d.du_lieu, p_ban_cu: Number.isInteger(d.ban_cu) ? d.ban_cu : 0, p_ep: d.ep === true });
    }
    return { loi: 'sai' };
  }

  // Tay cầm: chạm mở menu, kéo dọc để dời chỗ (tránh che nút của game)
  {
    const tay = $('tay'); let bat = null, keo = false;
    tay.style.top = luu.doc('bf_tay', 42) + '%';
    tay.addEventListener('pointerdown', (e) => { bat = { y: e.clientY, top: tay.offsetTop }; keo = false; tay.setPointerCapture(e.pointerId); });
    tay.addEventListener('pointermove', (e) => {
      if (!bat) return; const dy = e.clientY - bat.y;
      if (Math.abs(dy) > 6) { keo = true; tay.classList.add('keo'); dongMenu(); }
      if (keo) { const h = $('choi').clientHeight; const t = Math.max(8, Math.min(h - 44, bat.top + dy)); tay.style.top = (100 * t / h) + '%'; }
    });
    tay.addEventListener('pointerup', () => { if (keo) luu.ghi('bf_tay', parseFloat(tay.style.top)); else moMenu(); bat = null; keo = false; tay.classList.remove('keo'); });
    tay.addEventListener('pointercancel', () => { bat = null; keo = false; tay.classList.remove('keo'); });
  }
  function moMenu() { const m = $('tayMenu'); if (!m.hidden) return dongMenu(); m.style.top = Math.min($('tay').offsetTop, $('choi').clientHeight - 160) + 'px'; m.hidden = false; }
  function dongMenu() { $('tayMenu').hidden = true; }
  $('tayMenu').addEventListener('click', (e) => {
    const b = e.target.closest('button'), l = b && b.dataset.l;
    if (l === 'sanh') veSanh();
    else if (l === 'tai' && dangMo) { const id = dangMo.g.id; dongGame(true); moGame(id); }
    else if (l === 'dong') dongGame();
  });

  // ----- Hộp thoại -----
  function hop(html) { $('hopNd').innerHTML = html; $('lop').hidden = false; const n = $('hopNd').querySelector('input, button'); (n || $('hopDong')).focus(); }
  function dongHop() { $('lop').hidden = true; $('hopNd').innerHTML = ''; }
  $('hopDong').addEventListener('click', dongHop);
  $('lop').addEventListener('click', (e) => { if (e.target === $('lop')) dongHop(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('lop').hidden) dongHop(); else if (!$('nganTin').hidden) $('nganTin').hidden = true; else dongMenu(); } });
  const dangLam = (nut, co) => { if (!nut) return; nut.disabled = co; if (co) { nut.dataset.chu = nut.textContent; nut.textContent = 'Đang xử lý…'; } else if (nut.dataset.chu) nut.textContent = nut.dataset.chu; };

  async function taoMa() {
    if (coCach('ma') && !confirmHop) { confirmHop = true; return hop('<h3 id="hopTieuDe">Đổi mã đăng nhập?</h3><p>Mã cũ sẽ hết dùng ngay. Máy nào đang đăng nhập thì vẫn giữ nguyên.</p><button class="nut" type="button" data-h="tao-ma">Tạo mã mới</button><button class="nut phu" type="button" data-h="dong">Thôi</button>'); }
    confirmHop = false;
    const r = await rpc('bf_ma_tao', { p_phien: TK.phien });
    if (!r.ma) return hop('<h3 id="hopTieuDe">Chưa tạo được mã</h3><p>' + esc(loiChu(r.loi)) + '</p><button class="nut" type="button" data-h="dong">Đóng</button>');
    TK.nguoi = r.nguoi; luu.ghi(NGUOI, r.nguoi); veTk(); veTrang();
    hop('<h3 id="hopTieuDe">Mã đăng nhập của bạn</h3><div class="ma-to" id="maTo">' + esc(r.ma) + '</div>'
      + '<p>Ghi lại hoặc chụp màn hình mã này. Sang máy khác, vào <b>Cài đặt › Đăng nhập tài khoản khác</b> và gõ mã là vào đúng tài khoản.</p>'
      + '<p><b>Mã chỉ hiện một lần.</b> Ai có mã là vào được tài khoản, đừng gửi cho người lạ.</p><button class="nut" type="button" data-h="chep-ma">' + ic('chep') + 'Sao chép mã</button><button class="nut phu" type="button" data-h="dong">Đã ghi lại</button>');
  }
  let confirmHop = false;
  function hopDangNhap(kieu) {
    const k = kieu || 'ma', khach = TK.nguoi && TK.nguoi.khach;
    const tabs = !TK.cau.email ? '' : '<div class="chon-hai"><button type="button" data-h="dn-ma"' + (k === 'ma' ? ' class="dang"' : '') + '>Mã đăng nhập</button>' + (TK.cau.email ? '<button type="button" data-h="dn-email"' + (k === 'email' ? ' class="dang"' : '') + '>Email</button>' : '') + '</div>';
    const canh = khach ? '<p class="mo">Tài khoản khách đang dùng trên máy này sẽ được thay bằng tài khoản bạn đăng nhập.</p>' : '';
    const than = k === 'email' ? '<input class="o-nhap" id="dnEmail" type="email" inputmode="email" autocomplete="email" placeholder="email của bạn"><button class="nut" type="button" data-h="email-gui">Gửi mã</button>'
      : '<input class="o-nhap" id="dnMa" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" maxlength="20"><button class="nut" type="button" data-h="ma-vao">Đăng nhập</button>';
    hop('<h3 id="hopTieuDe">Đăng nhập Bloodflame</h3>' + canh + (TK.cau.google ? '<div class="gbtn" id="gNutHop" style="margin-top:10px"></div><p class="mo" style="text-align:center">hoặc</p>' : '') + tabs + than + '<p class="loi" id="dnLoi"></p>');
    if (TK.cau.google) nutGoogle($('gNutHop'));
  }
  async function maVao(nut) {
    const ma = ($('dnMa').value || '').trim(); if (!ma) return ($('dnLoi').textContent = 'Gõ mã đăng nhập của bạn.');
    dangLam(nut, true); const moi = khoaMoi(); const r = await rpc('bf_ma_vao', { p_ma: ma, p_phien: moi }); dangLam(nut, false);
    if (!r.nguoi) return ($('dnLoi').textContent = loiChu(r.loi));
    await doiPhien(moi, r.nguoi); dongHop(); bao('Đã vào tài khoản ' + r.nguoi.ten);
  }
  let emailDang = '';
  async function emailGui(nut, lienKet) {
    const e = ($('dnEmail').value || '').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return ($('dnLoi').textContent = 'Email chưa đúng.');
    dangLam(nut, true); const r = await dn('email_gui', { email: e }); dangLam(nut, false);
    if (!r.ok) return ($('dnLoi').textContent = loiChu(r.loi));
    emailDang = e;
    hop('<h3 id="hopTieuDe">Nhập mã trong thư</h3><p>Bloodflame vừa gửi mã 6 số tới <b>' + esc(e) + '</b>. Không thấy thì xem thư mục Spam.</p><input class="o-nhap" id="dnMaEmail" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 số"><button class="nut" type="button" data-h="email-xac">' + (lienKet ? 'Giữ tài khoản bằng email này' : 'Đăng nhập') + '</button><p class="loi" id="dnLoi"></p>');
  }
  async function emailXac(nut) {
    const ma = ($('dnMaEmail').value || '').replace(/\D/g, ''); if (ma.length !== 6) return ($('dnLoi').textContent = 'Mã gồm 6 số.');
    dangLam(nut, true); const moi = khoaMoi(); const r = await dn('email_xac', { email: emailDang, ma, phien: TK.phien, phien_moi: moi }); dangLam(nut, false);
    if (!r.nguoi) return ($('dnLoi').textContent = loiChu(r.loi));
    await doiPhien(moi, r.nguoi); dongHop(); bao(r.dang_nhap ? 'Đã vào tài khoản ' + r.nguoi.ten : 'Đã giữ tài khoản bằng email');
  }
  // Google: nạp thư viện đăng nhập của Google khi cần (chỉ khi máy chủ đã bật).
  let gNap = null;
  function napGoogle() {
    if (gNap) return gNap;
    gNap = new Promise((ok, hong) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = hong; document.head.appendChild(s); })
      .then(() => window.google.accounts.id.initialize({ client_id: TK.cau.google, callback: (r) => googleXong(r.credential), ux_mode: 'popup' }));
    return gNap;
  }
  function nutGoogle(el) {
    if (!el || !TK.cau.google) return;
    napGoogle().then(() => window.google.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(360, el.clientWidth || 320) }))
      .catch(() => { el.innerHTML = '<p class="mo">Chưa mở được nút Google. Nếu bạn đang mở trong Zalo hay Messenger, hãy mở bằng Safari hoặc Chrome.</p>'; });
  }
  async function googleXong(the) {
    const moi = khoaMoi(); const r = await dn('google', { the, phien: TK.phien, phien_moi: moi });
    if (!r.nguoi) return bao(loiChu(r.loi));
    await doiPhien(moi, r.nguoi); dongHop(); bao(r.dang_nhap ? 'Đã vào tài khoản ' + r.nguoi.ten : 'Đã giữ tài khoản bằng Google');
  }
  function hopAnh() {
    const ds = DS.anh_dai_dien || [], cu = TK.nguoi && TK.nguoi.anh;
    hop('<h3 id="hopTieuDe">Chọn ảnh đại diện</h3><div class="luoi-av"><button type="button" data-h="anh" data-ma=""' + (cu ? '' : ' class="dang"') + ' aria-label="Chữ cái đầu"><span class="av" style="width:100%;height:100%;font-size:26px">' + esc(((TK.nguoi && TK.nguoi.ten) || '?').charAt(0).toUpperCase()) + '</span></button>'
      + ds.map((m) => '<button type="button" data-h="anh" data-ma="' + esc(m) + '"' + (m === cu ? ' class="dang"' : '') + '><img' + (m.startsWith('bfsl_') ? ' class="min"' : '') + ' src="' + esc(anhAv(m)) + '" alt=""></button>').join('') + '</div><p class="loi" id="dnLoi"></p>');
  }
  async function datAnh(ma) {
    const r = await rpc('bf_sua', { p_phien: TK.phien, p_anh: ma });
    if (!r.nguoi) return ($('dnLoi').textContent = loiChu(r.loi));
    dongHop(); datNguoi(r.nguoi);
  }
  function suaTen() {
    const n = TK.nguoi; if (!n) return;
    $('hsTen').innerHTML = '<input id="oTen" maxlength="16" value="' + esc(n.ten) + '" aria-label="Tên mới"><button class="nut nho" type="button" data-l="luu-ten">Lưu</button><button class="nut phu nho" type="button" data-l="huy-ten">Thôi</button>';
    const o = $('oTen'); o.focus(); o.select();
    o.addEventListener('keydown', (e) => { if (e.key === 'Enter') luuTen(); });
  }
  async function luuTen() {
    const r = await rpc('bf_sua', { p_phien: TK.phien, p_ten: ($('oTen').value || '').trim() });
    if (!r.nguoi) return bao(loiChu(r.loi));
    datNguoi(r.nguoi); bao('Đã đổi tên');
  }
  function hopThoat() {
    const khach = TK.nguoi && TK.nguoi.khach;
    hop('<h3 id="hopTieuDe">Đăng xuất?</h3><p>' + (khach ? 'Tài khoản khách này chưa được giữ. Đăng xuất là <b>mất hẳn</b> tài khoản và thư viện của nó.' : 'Máy này sẽ ra khỏi tài khoản. Vào lại bằng mã đăng nhập, Google hoặc email đã giữ.') + '</p><button class="nut" type="button" data-h="thoat">Đăng xuất</button><button class="nut phu" type="button" data-h="dong">Thôi</button>');
  }
  async function thoat() {
    await rpc('bf_thoat', { p_phien: TK.phien });
    luu.xoa(PHIEN); luu.xoa(NGUOI); TK.phien = null; TK.nguoi = null; dongHop(); veTk(); await tkKhoiDong(); bao('Đã đăng xuất');
  }
  function hopXoa() {
    hop('<h3 id="hopTieuDe">Xoá tài khoản?</h3><p>Hồ sơ, tên, ảnh, mọi cách đăng nhập của tài khoản <b>' + esc(TK.nguoi.ten) + '</b> (ID ' + esc(TK.nguoi.ma) + ') bị xoá hẳn trên máy chủ, không lấy lại được.</p><p>Gõ <b>XOA</b> để xác nhận.</p><input class="o-nhap" id="oXoa" autocapitalize="characters" autocomplete="off" placeholder="XOA"><button class="nut" type="button" data-h="xoa" style="background:#8e1424">Xoá hẳn tài khoản</button><button class="nut phu" type="button" data-h="dong">Thôi</button><p class="loi" id="dnLoi"></p>');
  }
  async function xoa(nut) {
    const x = ($('oXoa').value || '').trim().toUpperCase(); if (x !== 'XOA') return ($('dnLoi').textContent = loiChu('xac'));
    dangLam(nut, true); const r = await rpc('bf_xoa', { p_phien: TK.phien, p_xac: x }); dangLam(nut, false);
    if (!r.ok) return ($('dnLoi').textContent = loiChu(r.loi));
    luu.xoa(khoaTv()); luu.xoa(PHIEN); luu.xoa(NGUOI); TK.phien = null; TK.nguoi = null; dongHop(); veTk(); location.hash = '#kham-pha'; await tkKhoiDong(); bao('Đã xoá tài khoản');
  }
  async function chep(chu, bao1) { try { await navigator.clipboard.writeText(chu); bao(bao1); } catch (e) { bao('Chưa sao chép được, bạn chép tay giúp nhé'); } }
  async function moiBan() {
    const url = location.origin + location.pathname, chu = 'Vào chơi game Bloodflame cùng mình! ' + url;
    if (navigator.share) { try { await navigator.share({ title: 'Bloodflame', text: 'Vào chơi game Bloodflame cùng mình!', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    chep(chu, 'Đã chép link mời');
  }

  // ----- Bấm trong trang và trong hộp thoại -----
  $('trang').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    const l = b.dataset.l, id = b.dataset.id;
    if (l === 'choi') { e.preventDefault(); e.stopPropagation(); moGame(id); }
    else if (l === 'trang') { if (e.target.closest('[data-l="choi"]')) return; e.preventDefault(); location.hash = '#g-' + id; }
    else if (l === 'anh') { $('anhChinh').src = b.dataset.src; b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('dang', x === b)); }
    else if (l === 'them-tv') { tvThem(id, false); bao('Đã thêm vào thư viện'); veTrang(); }
    else if (l === 'mong') { const m = new Set(luu.doc(MONG, [])); m.has(id) ? m.delete(id) : m.add(id); luu.ghi(MONG, [...m]); bao(m.has(id) ? 'Bloodflame sẽ báo khi game lên' : 'Đã bỏ báo'); veTrang(); }
    else if (l === 'tv-chon') { tvChon = id; veTrang(); }
    else if (l === 'chep-id') chep(TK.nguoi ? TK.nguoi.ma : '', 'Đã chép ID');
    else if (l === 'sua-ten') suaTen();
    else if (l === 'luu-ten') luuTen();
    else if (l === 'huy-ten') veTrang();
    else if (l === 'chon-anh') hopAnh();
    else if (l === 'tao-ma') { confirmHop = false; taoMa(); }
    else if (l === 'dang-nhap') hopDangNhap('ma');
    else if (l === 'email') { hopDangNhap('email'); emailLienKet = true; }
    else if (l === 'thoat') hopThoat();
    else if (l === 'xoa') hopXoa();
    else if (l === 'cai') caiApp();
    else if (l === 'moi-ban') moiBan();
  });
  let emailLienKet = false;
  $('hopNd').addEventListener('click', (e) => {
    const b = e.target.closest('[data-h]'); if (!b) return;
    const h = b.dataset.h;
    if (h === 'dong') dongHop();
    else if (h === 'tao-ma') taoMa();
    else if (h === 'chep-ma') chep($('maTo').textContent, 'Đã chép mã');
    else if (h === 'dn-ma') { emailLienKet = false; hopDangNhap('ma'); }
    else if (h === 'dn-email') hopDangNhap('email');
    else if (h === 'ma-vao') maVao(b);
    else if (h === 'email-gui') emailGui(b, emailLienKet);
    else if (h === 'email-xac') emailXac(b);
    else if (h === 'anh') datAnh(b.dataset.ma);
    else if (h === 'thoat') thoat();
    else if (h === 'xoa') xoa(b);
  });
  $('hopNd').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const map = { dnMa: 'ma-vao', dnEmail: 'email-gui', dnMaEmail: 'email-xac', oXoa: 'xoa' }, h = map[e.target.id];
    if (h) { e.preventDefault(); const b = $('hopNd').querySelector('[data-h="' + h + '"]'); if (b) b.click(); }
  });
  $('dmVe').addEventListener('click', () => dangMo && moGame(dangMo.g.id));
  $('dmDong').addEventListener('click', () => dongGame());

  // ----- Thông báo, tìm kiếm -----
  $('nutChuong').addEventListener('click', () => {
    const doc = new Set(luu.doc(DOC, []));
    $('dsTin').innerHTML = (DS.tin || []).map((t) => dongTin(t, !doc.has(khoaTin(t)))).join('') || '<li>Chưa có thông báo.</li>';
    luu.ghi(DOC, (DS.tin || []).map(khoaTin)); $('nganTin').hidden = false; veChamTin(); $('nganDong').focus();
  });
  $('nganDong').addEventListener('click', () => { $('nganTin').hidden = true; });
  $('tim').addEventListener('input', () => {
    const q = boDau($('tim').value.trim()), kq = $('timKq');
    if (!q) { kq.hidden = true; return; }
    const ds = tatCa().filter((g) => boDau(g.ten + ' ' + g.loai + ' ' + (g.the || []).join(' ')).includes(q));
    kq.innerHTML = ds.length ? ds.map((g) => '<a href="#g-' + esc(g.id) + '"><img src="' + esc(g.icon) + '" alt=""><span><b>' + esc(g.ten) + '</b><br><small class="mo">' + (g.sap ? 'Sắp có' : 'Miễn phí') + '</small></span></a>').join('') : '<p class="mo">Không thấy game nào.</p>';
    kq.hidden = false;
  });
  $('tim').addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('tim').value = ''; $('timKq').hidden = true; } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.tim, .tim-kq')) $('timKq').hidden = true; });

  // ----- Cài lên màn hình chính -----
  const laApp = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
  const laIos = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let hoiCai = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); hoiCai = e; });
  window.addEventListener('appinstalled', () => { bao('Đã cài Bloodflame'); veTrang(); });
  async function caiApp() {
    if (hoiCai) { hoiCai.prompt(); try { await hoiCai.userChoice; } catch (e) { /* bỏ qua */ } hoiCai = null; return; }
    hop('<h3 id="hopTieuDe">Cài Bloodflame lên màn hình chính</h3><p>Cài một lần, sau này mọi game của Bloodflame đều mở từ biểu tượng này, toàn màn hình như app.</p>'
      + (laIos ? '<ol><li>Mở trang này bằng <b>Safari</b> (không mở trong Zalo hay Messenger).</li><li>Chạm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên).</li><li>Chọn <b>Thêm vào MH chính</b>, rồi <b>Thêm</b>.</li></ol>'
        : '<ol><li>Mở menu ⋮ của trình duyệt.</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li></ol>')
      + '<button class="nut" type="button" data-h="dong">Đã hiểu</button>');
  }

  // ----- Khởi động -----
  window.addEventListener('popstate', theoDiaChi);
  window.addEventListener('hashchange', theoDiaChi);
  async function napDanhSach() {
    try { const r = await fetch('games.json', { cache: 'no-cache' }); if (r.ok) { const d = await r.json(); if (d && Array.isArray(d.game) && d.game.length) DS = d; } } catch (e) { /* không mạng: dùng bản dự phòng hoặc bản service worker giữ */ }
    try { const r = await fetch('ket_noi.json', { cache: 'no-cache' }); if (r.ok) { const k = await r.json(); if (k && k.url && k.key) KN = k; } } catch (e) { /* dùng bản dự phòng */ }
  }
  luu.xoa('bf_khach');   // khách tạm của bản 0.1, giờ đã có tài khoản thật trên máy chủ
  veTk(); veTrang();
  napDanhSach().then(() => {
    const q = new URLSearchParams(location.search), mo = q.get('mo');
    if (mo && gameTheoId(mo)) { q.delete('mo'); history.replaceState(null, '', location.pathname + '#kham-pha'); moGame(mo, [...q.entries()]); }
    else theoDiaChi();
    tkKhoiDong();
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { /* không có cũng chạy */ });
  window.__BF = { moGame, veSanh, dongGame, ds: () => DS, dangMo: () => dangMo && dangMo.g.id, tk: () => ({ phien: TK.phien, nguoi: TK.nguoi, cau: TK.cau, tt: TK.tt }), BAN };
}
