// Bloodflame launcher 0.5: giao diện kiểu cửa hàng game (Khám phá, Thư viện, Bạn bè, Hồ sơ, trang từng game), tài khoản Bloodflame (đợt 1),
// lưu mây (đợt 2), bạn bè và lời mời (đợt 3), cấp, quà và nhiệm vụ ngày, thành tích, kho trang trí, bảng hạng chấm ở máy chủ (đợt 4),
// vận hành (đợt 5): nhật ký lỗi, báo bản mới, thông báo đẩy, bảo trì từng game, trang quản trị.
// Game chạy trong khung (iframe) từ địa chỉ của chính nó. Tài khoản ở ngăn bf của dự án tbm-lop-hoc (sổ L-06): gọi public.bf_* bằng khoá công khai,
// Google và mã email đi qua hàm máy chủ bf-dang-nhap. Máy chỉ giữ khoá phiên của mình; máy chủ chỉ giữ dấu băm.
{
  const BAN = 'launcher 0.32 · 29/12/2026';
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
  const khungHop = (k) => (typeof k === 'string' && /^khung_[a-z0-9_]{1,40}$/.test(k) ? k : '');
  const avCls = (n) => (n && khungHop(n.khung) ? ' k-' + n.khung : '');
  const avTag = (n) => '<span class="av' + avCls(n) + '">' + avHtml(n) + '</span>';
  const soVn = (n) => Number(n || 0).toLocaleString('vi-VN');
  // Ngọn lửa người chơi (L-34): sáu tước, mỗi tước mười cấp. Máy chủ tính cấp (bf.lua_tinh), ở đây chỉ có tên, màu, hình.
  // lua: [rộng, cao, số khung, độ phóng] của dải khung img/lua/lua<k>.png; hq: có hào quang
  const TUOC = [
    { ten: 'Tàn Tro', mau: '#b4aea4', lua: [32, 45, 10, 4] }, { ten: 'Lam Hoả', mau: '#4fa3ff', lua: [60, 125, 15, 2] },
    { ten: 'Kim Hoả', mau: '#e8c547', lua: [60, 125, 15, 2], hq: true }, { ten: 'Tử Hoả', mau: '#b46cff', lua: [70, 89, 15, 2] },
    { ten: 'Huyết Hoả', mau: '#ee4150', lua: [70, 89, 15, 3], hq: true }, { ten: 'Bloodflame', mau: '#f18b0b', lua: [70, 89, 15, 3], hq: true }];
  const tuocCua = (l) => TUOC[Math.max(0, Math.min(5, Number(l && l.tuoc) || 0))];
  const hinhTuoc = (k) => 'img/lua/hh' + (Math.max(0, Math.min(5, Number(k) || 0)) + 1) + '.png';
  const luaDong = (k, z) => { const [w, h, n, zz] = TUOC[k].lua; return '<span class="lua n' + n + '" style="--w:' + w + ';--h:' + h + ';--z:' + (z || zz) + ';background-image:url(img/lua/lua' + (k + 1) + '.png)" aria-hidden="true"></span>'; };
  const moiLua = (co, toi) => '<span class="moi-lua" role="img" aria-label="' + co + ' trên ' + toi + ' mồi lửa">' + Array.from({ length: toi }, (_, i) => '<span class="lua n10' + (i < co ? '' : ' tat') + '" style="--w:32;--h:45;background-image:url(img/lua/moi.png)"></span>').join('') + '</span>';
  const luaHuy = (l, to) => '<span class="lua-huy' + (to ? ' to' : '') + '" style="--t:' + tuocCua(l).mau + '" title="' + tuocCua(l).ten + ' · cấp ' + Number(l.cap) + '"><img src="' + hinhTuoc(l.tuoc) + '" alt="' + tuocCua(l).ten + '"><b>' + Number(l.cap) + '</b></span>';
  const luaVach = (l) => '<span class="lua-vach"><i style="width:' + (l.dung ? 100 : Math.round(100 * l.kn / l.can)) + '%"></i></span>';
  const luaSo = (l) => (l.dung ? 'Giữ lại ' + soVn(l.du) + ' / ' + soVn(l.du_toi) : soVn(l.kn) + ' / ' + soVn(l.can));
  // Đợt 2 (L-34): đường thưởng mười cấp, cửa Thử Lửa, việc tuần. Máy chủ xét và cho (may_chu/0015, 0016); ở đây chỉ có chữ và hình.
  const HL = (x) => 'img/lua/' + x + '.png', DANH_HIEU = ['Kẻ Nhóm Lửa', 'Người Canh Lửa', 'Thợ Đúc Lửa', 'Kẻ Gọi Lửa', 'Người Giữ Máu', 'Chủ Ngọn Lửa'], HIEU = ['chao', 'giu', 'hay', 'cuoi', 'cuu', 'dot'];
  const soDuoi = (ma, loai) => { const m = typeof ma === 'string' && ma.startsWith(loai + '_') && /^[1-6]$/.exec(ma.slice(loai.length + 1)); return m ? Number(m[0]) : 0; };
  const danhHieu = (n) => { const k = soDuoi(n && n.danh_hieu, 'danh_hieu'); return k ? '<span class="dh" style="--t:' + TUOC[k - 1].mau + '">' + DANH_HIEU[k - 1] + '</span>' : ''; };
  const nenThe = (n) => { const k = soDuoi(n && n.nen, 'nen'); return k ? HL('nen_' + k) : ''; };
  const huyNho = (n) => (n && n.lua && Number.isInteger(n.lua.cap) ? '<span class="lua-huy nho" style="--t:' + tuocCua(n.lua).mau + '" title="' + tuocCua(n.lua).ten + ' · cấp ' + n.lua.cap + '"><img src="' + hinhTuoc(n.lua.tuoc) + '" alt="' + tuocCua(n.lua).ten + '"><b>' + n.lua.cap + '</b></span>' : '');
  // [tên, loại đồ trong kho hoặc '', hình]
  const thuongCua = (k) => [['Khung tước', 'khung_tuoc', ''], ['Lệnh Bài', '', 'ht_i2_lenh'], ['Danh hiệu', 'danh_hieu', 'ht_i2_uy'], ['Lệnh Bài', '', 'ht_i2_lenh'], ['Nền thẻ mời', 'nen', 'nen_' + (k + 1)], ['Lệnh Bài', '', 'ht_i2_lenh'], ['Ra hiệu', 'hieu', 'hieu_' + HIEU[k]], ['Lệnh Bài', '', 'ht_i2_lenh'], ['2 Lệnh Bài', '', 'ht_i2_lenh']].concat(k < 5 ? [['Thử Lửa', '', 'ht_ng_trum']] : []);
  const VIEC = { de: ['Đè 30 toán giặc', HL('ht_i2_riu')], sach: ['Thắng 5 trận, Thành không mất máu', 'img/av/tlvq_khien_dong.png'], chung: ['Chơi chung 2 chuyến', 'img/av/tlvq_ken_doi.png'] };
  const KEN = 'img/av/tlvq_ken_doi.png', DUONG = [['chien', 'Chiến'], ['tam', 'Tầm'], ['hoi', 'Hội']];
  const CUA = [
    { chien: ['Hạ trùm ải 1', HL('ht_trum_1')], tam: ['Dùng đủ 6 kiểu phé', HL('ht_nl_lung')], hoi: ['Chơi chung, qua ải 1', KEN] },
    { chien: ['Hạ trùm ải 2', HL('ht_trum_2')], tam: ['Có 3 Gia Huy', HL('ht_i2_riu')], hoi: ['Cùng bạn hạ trùm ải 2', KEN] },
    { chien: ['Khải Hoàn một chuyến', HL('ht_trum_3')], tam: ['Mở 8 trong 12 ô Biên Niên', HL('ht_nl_lung')], hoi: ['Khải Hoàn cùng bạn', KEN] },
    { chien: ['Khải Hoàn từ độ Thường, Lời Nguyền 4', HL('ht_ng_trum')], tam: ['3 Gia Huy, mỗi cái một lần Khải Hoàn', HL('ht_i2_hacky')], hoi: ['Khải Hoàn cùng 3 người khác nhau', KEN] },
    { chien: ['Khải Hoàn từ độ Thường, Lời Nguyền 8', HL('ht_i2_huyet')], tam: ['Mở đủ 12 ô Biên Niên', HL('ht_nl_lung')], hoi: ['Dẫn 3 người mới lên Lam Hoả', KEN] }];
  const TEN_THIEU = { pair: 'Đôi', triple: 'Sám', seq: 'Sảnh', flush: 'Thùng', dseq: 'Đôi Thông', quad: 'Tứ Quý', xe: 'Xe Phá Thành', may: 'Máy Bắn Đá', thap: 'Tháp Huyết Tiễn', tuong: 'Khổng Tướng', tuky: 'Tứ Kỵ', hai: 'Bóng Lưỡi Hái', gai: 'Cây Gai Cổ', thach: 'Cự Thạch Pha Lê', phuong: 'Phượng Huyết', trum1: 'trùm ải 1', trum2: 'trùm ải 2', trum3: 'trùm ải 3' };
  const noiGan = (g) => (g.thang ? 'Khải Hoàn' : g.trum >= 3 || g.ai >= 3 ? 'tới hết ải 3' : 'dừng ở ải ' + (Number(g.ai) + 1));
  function thieuGi(k, d, c) {   // nói rõ đang ở đâu, còn thiếu cái gì
    const x = c[d]; if (x.xong) return 'Đã đủ';
    if (d === 'chien') return k < 3 ? (c.gan ? 'Lần gần nhất: ' + noiGan(c.gan) : 'Chưa có chuyến nào') : x.de ? 'Lời Nguyền ' + x.de + ' thắng ở độ Dễ không tính' + (x.co ? '. Từ độ Thường: ' + x.co : '') : x.co ? 'Cao nhất đã thắng: ' + x.co : 'Chưa thắng chuyến nào có Lời Nguyền từ độ Thường';
    if (d === 'hoi') return k < 3 ? (c.gan_chung ? 'Lần gần nhất chơi chung: ' + noiGan(c.gan_chung) : 'Chưa chơi chung lần nào') : k === 3 ? 'Đang có ' + x.co + ' người' : 'Đang dẫn được ' + x.co + ' người';
    const thieu = (x.thieu || []).map((m) => TEN_THIEU[m]).filter(Boolean);
    return 'Đang có ' + x.co + (thieu.length && thieu.length <= 6 ? '. Còn thiếu: ' + thieu.join(', ') : '');
  }
  const vach = (a, b) => '<span class="tien-do"><i style="width:' + Math.round(100 * Math.max(0, Math.min(1, b ? a / b : 0))) + '%"></i></span>';
  let baoHen = 0;
  const bao = (chu) => { const b = $('bao'); b.textContent = chu; b.hidden = false; clearTimeout(baoHen); baoHen = setTimeout(() => { b.hidden = true; }, 2600); };

  // ----- Máy chủ tài khoản -----
  const LOI = {
    sai_ma: 'Mã không đúng.', dong: 'Bạn thử nhiều quá, đợi ít phút rồi thử lại.', het_ma: 'Mã đã hết hạn hoặc nhập sai quá nhiều lần, gửi mã mới nhé.',
    sai_email: 'Email chưa đúng.', chua_bat: 'Cách này chưa mở.', sai_google: 'Google chưa xác nhận được, thử lại nhé.', gui_loi: 'Chưa gửi được thư, thử lại sau.',
    khong_quyen: 'Tài khoản này không có quyền quản trị.', may_chu: 'Máy chủ đang lỗi, thử lại sau.', da_nhan: 'Đã nhận rồi.', chua_xong: 'Nhiệm vụ chưa xong.', chua_co: 'Bạn chưa có món này.', ten_trong: 'Tên không được để trống.', het_phien: 'Phiên đăng nhập đã hết, mở lại Bloodflame nhé.', mang: 'Không kết nối được, kiểm tra mạng rồi thử lại.', xac: 'Gõ đúng chữ XOA để xác nhận.',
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
  async function cham(a) {   // nộp nhật ký ván cho hàm chấm điểm trên máy chủ
    let r;
    try { r = await fetch(KN.url + '/functions/v1/bf-cham', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a), cache: 'no-store' }); } catch (e) { return { loi: 'mang' }; }
    try { return await r.json(); } catch (e) { return { loi: 'may_chu' }; }
  }
  // ----- Nhật ký lỗi (đợt 5): lỗi của launcher và của game (bộ nối chuyển lên), không gắn tài khoản; mỗi lần mở gửi tối đa 10 lỗi khác nhau -----
  const LOI_DA = new Set(); let loiDem = 0;
  function ghiLoi(nguon, chu, cho, ban) {
    chu = String(chu || '').slice(0, 300);
    if (!chu || /^Script error\.?$/.test(chu) || loiDem >= 10 || LOI_DA.has(nguon + '|' + chu)) return;
    LOI_DA.add(nguon + '|' + chu); loiDem++;
    rpc('bf_loi_ghi', { p_nguon: nguon, p_ban: String(ban || BAN).slice(0, 40), p_chu: chu, p_cho: String(cho || '').slice(0, 600), p_may: navigator.userAgent.slice(0, 120) });
  }
  window.addEventListener('error', (e) => ghiLoi('launcher', e.message, (e.filename || '').replace(location.origin, '') + ':' + e.lineno + ':' + e.colno + (e.error && e.error.stack ? '\n' + e.error.stack : '')));
  window.addEventListener('unhandledrejection', (e) => { const r = e.reason; ghiLoi('launcher', r && r.message ? r.message : String(r), r && r.stack ? r.stack : ''); });
  // ----- Thông báo đẩy (đợt 5): bật theo từng máy; hàm bf-day mã hoá và gửi. Làm việc có thể sinh thông báo thì "gõ cửa" để hàm gửi ngay -----
  const DAY = { ho_tro: 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, dk: null, loai: null, khoa: null, loi: '' };
  const ub64u = (x) => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (x.length % 4)) % 4)), (c) => c.charCodeAt(0));
  async function goiDay(a) {
    try { const r = await fetch(KN.url + '/functions/v1/bf-day', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(a), cache: 'no-store' }); return await r.json(); } catch (e) { return { loi: 'mang' }; }
  }
  const goCua = () => { goiDay({ op: 'xa' }); };
  const swSan = () => Promise.race([navigator.serviceWorker.ready, new Promise((x) => setTimeout(() => x(null), 4000))]);
  async function dayDoc() {   // đăng ký của máy này; máy có đăng ký mà tài khoản đang mở chưa có (vừa đổi tài khoản) thì gắn sang tài khoản này
    if (!DAY.ho_tro || !TK.phien || !TK.nguoi) return;
    try {
      const reg = await swSan(); const sub = reg && await reg.pushManager.getSubscription(); DAY.dk = sub || null; DAY.loai = null;
      if (sub) {
        const r = await rpc('bf_day_toi', { p_phien: TK.phien, p_endpoint: sub.endpoint });
        if (r.co) DAY.loai = r.loai;
        else if (Notification.permission === 'granted') { const j = sub.toJSON(), r2 = await rpc('bf_day_dk', { p_phien: TK.phien, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_loai: null }); DAY.loai = r2.loai || null; }
      }
    } catch (e) { /* trình duyệt không cho đọc: coi như chưa bật */ }
    if (tuyen().t === 'cai-dat') veLaiNeu('cai-dat');
  }
  async function batDay(nut) {
    if (!DAY.ho_tro || !TK.phien) return;
    DAY.loi = ''; nut.disabled = true;
    try {
      const q = await Notification.requestPermission();   // phải gọi ngay khi bấm (iPhone đòi vậy)
      if (q !== 'granted') { DAY.loi = q === 'denied' ? 'Bạn đã chặn thông báo. Mở cài đặt của máy, cho phép Bloodflame gửi thông báo rồi thử lại.' : 'Bạn chưa cho phép thông báo.'; return; }
      if (!DAY.khoa) { const k = await goiDay({ op: 'khoa' }); if (!k.khoa) throw new Error('khoa'); DAY.khoa = k.khoa; }
      const reg = await swSan(); if (!reg) throw new Error('sw');
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ub64u(DAY.khoa) });
      const j = sub.toJSON(), r = await rpc('bf_day_dk', { p_phien: TK.phien, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_loai: null });
      if (r.loi) { DAY.loi = r.loi === 'sai' ? 'Dịch vụ thông báo của trình duyệt này chưa được hỗ trợ.' : loiChu(r.loi); return; }
      DAY.dk = sub; DAY.loai = r.loai; bao('Đã bật thông báo trên máy này');
    } catch (e) { DAY.loi = 'Chưa bật được thông báo trên trình duyệt này.'; }
    finally { nut.disabled = false; veTrang(); }
  }
  async function tatDay() {
    const sub = DAY.dk; DAY.dk = null; DAY.loai = null;
    if (sub) { rpc('bf_day_huy', { p_phien: TK.phien, p_endpoint: sub.endpoint }); try { await sub.unsubscribe(); } catch (e) { /* bỏ qua */ } }
    bao('Đã tắt thông báo trên máy này'); veTrang();
  }
  async function doiLoaiDay(k) {
    if (!DAY.dk || !DAY.loai) return;
    const moi = { ...DAY.loai, [k]: !DAY.loai[k] };
    const r = await rpc('bf_day_loai', { p_phien: TK.phien, p_endpoint: DAY.dk.endpoint, p_loai: moi });
    if (r.loi) return bao(loiChu(r.loi));
    DAY.loai = r.loai; veTrang();
  }
  // ----- Bảo trì từng game (đợt 5): quản trị bật tắt, mọi máy đọc lúc mở và mỗi 5 phút -----
  const CH = { tat: {} };
  const baoTri = (id) => Object.prototype.hasOwnProperty.call(CH.tat, id);
  async function chNap() {
    const r = await rpc('bf_cau_hinh', {}); if (!r || !r.tat) return;
    const doi = JSON.stringify(r.tat) !== JSON.stringify(CH.tat); CH.tat = r.tat; if (doi) veLaiNeu('kham-pha', 'game', 'thu-vien', 'quan-tri');
  }
  setInterval(chNap, 300000);
  // ----- Báo có bản mới (đợt 5): lệnh đăng ghi ban.json; khác bản đang chạy thì mời tải lại -----
  let banBo = false;
  async function banKiem() {
    if (banBo) return;
    try { const r = await fetch('ban.json', { cache: 'no-store' }); if (!r.ok) return; const d = await r.json(); if (d && d.ban && d.ban !== BAN) $('banMoi').hidden = false; } catch (e) { /* không mạng thì thôi */ }
  }
  setInterval(banKiem, 600000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { chNap(); banKiem(); } });
  const khoaMoi = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function datNguoi(n) { const doi = !TK.nguoi || TK.nguoi.ma !== n.ma; TK.nguoi = n; luu.ghi(NGUOI, n); veTk(); veTrang(); if (dangMo) chao(dangMo.khung, dangMo.g); if (doi || XH.kenh !== n.kenh) xhKhoiDong(); }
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
    $('tkAv').innerHTML = avHtml(n); $('tkAv').className = 'av' + avCls(n);
    $('tkTen').textContent = n ? n.ten : (TK.tt === 'ngoai_tuyen' ? 'Ngoại tuyến' : 'Đang vào…');
    const phu = $('tkPhu');
    phu.textContent = n ? (n.khach ? 'chưa giữ' : 'ID ' + n.ma) : '';
    $('tkLua').innerHTML = n && TT.lua ? luaHuy(TT.lua) : '';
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
  // ----- Xã hội (đợt 3): bạn bè, đang online, lời mời, hộp thư. Báo tức thời qua kênh Realtime riêng; kênh hỏng thì hỏi theo nhịp -----
  const XH = { ban: [], thu: [], chua_doc: 0, cho_nhan: 0, ws: null, kenh: null, daBao: new Set(), moiDang: null, hen: 0, kqTim: '' };
  const thamSach = (t) => {   // tham số lời mời đi vào địa chỉ game: chỉ khoá chữ thường, giá trị ngắn
    const o = {}; if (!t || typeof t !== 'object' || Array.isArray(t)) return o;
    for (const k of Object.keys(t).slice(0, 5)) { const v = t[k]; if (/^[a-z0-9_]{1,16}$/.test(k) && (typeof v === 'string' || typeof v === 'number') && String(v).length <= 64) o[k] = String(v); }
    return o;
  };
  const dangChoi = () => (dangMo && !$('choi').hidden ? dangMo.g.id : null);
  async function xhNhip() {
    if (!TK.phien || !TK.nguoi || document.hidden) return;
    const r = await rpc('bf_nhip', { p_phien: TK.phien, p_choi: dangChoi() });
    if (r.loi) return;
    const doiThu = r.chua_doc !== XH.chua_doc, doiBan = r.cho_nhan !== XH.cho_nhan;
    XH.chua_doc = r.chua_doc; XH.cho_nhan = r.cho_nhan; veSoXh();
    if (doiThu && r.chua_doc) xhThu();
    if (tuyen().t === 'ban-be') xhBan();
  }
  async function xhThu() {
    if (!TK.phien) return;
    const r = await rpc('bf_hop_thu', { p_phien: TK.phien }); if (!r.ds) return;
    r.ds = r.ds.filter((t) => !(t.loai === 'he_thong' && t.noi_dung && t.noi_dung.cap));   // thư "Lên cấp" của hệ cấp cũ (bản 0.18 còn dùng): bỏ
    XH.thu = r.ds; XH.chua_doc = r.ds.filter((t) => !t.doc).length; veSoXh();
    const moi = r.ds.find((t) => t.loai === 'moi_choi' && !t.doc && !XH.daBao.has(t.id) && (!t.het || Date.parse(t.het) > Date.now()));
    if (moi) { XH.daBao.add(moi.id); hienMoi(moi); }
    const kCuoi = 'bf_tb_cuoi_' + ((TK.nguoi && TK.nguoi.ma) || ''), cuoi = luu.doc(kCuoi, 0);
    const moiHt = r.ds.filter((t) => t.loai === 'he_thong' && t.id > cuoi && Date.parse(t.tao) > Date.now() - (cuoi ? 600000 : 120000)).sort((a, b) => a.id - b.id);   // cùng một lần có thể ra nhiều thư cùng giờ: xếp theo số thư
    if (r.ds.length) luu.ghi(kCuoi, Math.max(cuoi, ...r.ds.map((t) => t.id)));
    if (moiHt.length) { moiHt.slice(-4).forEach((t, i) => tbHien(t, i)); tkMoi(); ttMoi(); }
    if (r.ds.some((t) => (t.loai === 'ket_ban' || t.loai === 'nhan_ban') && !t.doc) && tuyen().t === 'ban-be') xhBan();
    if (!$('nganTin').hidden) veNgan();
  }
  async function xhBan() {
    if (!TK.phien) return;
    const r = await rpc('bf_ban_be', { p_phien: TK.phien }); if (!r.ds) return;
    const doi = JSON.stringify(r.ds) !== JSON.stringify(XH.ban);
    XH.ban = r.ds; XH.cho_nhan = r.ds.filter((x) => x.trang === 'cho_toi_nhan').length; veSoXh();
    if (doi && tuyen().t === 'ban-be' && !(document.activeElement && document.activeElement.id === 'oTimBan')) { const o = $('oTimBan'), v = o ? o.value : ''; veTrang(); if ($('oTimBan')) $('oTimBan').value = v; }
  }
  function veSoXh() {
    document.querySelectorAll('.so-tab').forEach((b) => { b.textContent = XH.cho_nhan; b.hidden = !XH.cho_nhan; });
    veChamTin();
  }
  function xhKenh() {   // nghe tiếng gọi trên kênh riêng của tài khoản
    const kenh = TK.nguoi && TK.nguoi.kenh;
    if (kenh === XH.kenh && XH.ws && XH.ws.readyState <= 1) return;
    if (XH.ws) { try { XH.ws.onclose = null; XH.ws.close(); } catch (e) { /* bỏ qua */ } XH.ws = null; }
    XH.kenh = kenh; if (!kenh || typeof WebSocket !== 'function') return;
    const chu = 'realtime:bf:' + kenh; let so = 0, nhip = 0;
    const ws = XH.ws = new WebSocket(KN.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(KN.key) + '&vsn=1.0.0');
    const gui = (topic, event, payload) => { if (ws.readyState === 1) ws.send(JSON.stringify({ topic, event, payload, ref: String(++so), join_ref: '1' })); };
    ws.onopen = () => { gui(chu, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } }); nhip = setInterval(() => gui('phoenix', 'heartbeat', {}), 25000); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (q) { return; } if (m.topic === chu && m.event === 'broadcast') { xhThu(); xhBan(); } };
    ws.onclose = () => { clearInterval(nhip); if (XH.ws === ws) { XH.ws = null; clearTimeout(XH.hen); XH.hen = setTimeout(xhKenh, 5000); } };
  }
  function xhKhoiDong() { XH.daBao = new Set(); XH.thu = []; XH.ban = []; XH.kqTim = ''; xhKenh(); ttKhoiDong(); xhNhip(); xhThu(); xhBan(); dayDoc(); }
  setInterval(xhNhip, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { xhNhip(); xhKenh(); } });

  // ----- Kho và tiến trình (đợt 4): cấp, quà ngày, nhiệm vụ ngày, thành tích, kho đồ, bảng hạng. Máy chủ tính hết; máy chỉ hiện và bấm nhận -----
  const TT = { lua: null, tuan: null, cua: null, luaTab: 'lua', luaXem: null, luaMoi: null, ds: null, kho: null, bang: {}, ban: {}, hsTab: 'tong', dang: {} };
  const dangGo = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && $('trang').contains(a)); };   // đang gõ dở thì không vẽ lại trang
  const veLaiNeu = (...ts) => { if (ts.includes(tuyen().t) && !dangGo()) veTrang(); };
  async function ttGoi(ten, ham, kiem) {   // gọi một phần; trả dữ liệu nếu hợp lệ
    if (!TK.phien || !TK.nguoi) return null;
    if (TT.dang[ten]) return null;   // đang gọi dở
    TT.dang[ten] = true; const r = await ham(); TT.dang[ten] = false;
    return r && !r.loi && kiem(r) ? r : null;
  }
  // Lửa: máy chủ là gốc, máy giữ bản sao theo tài khoản để mở nhanh và khi mất mạng
  const khoaLua = () => 'bf_lua_' + ((TK.nguoi && TK.nguoi.ma) || 'may');
  const luaHop = (l) => !!(l && Number.isInteger(l.cap) && Number.isInteger(l.tuoc) && l.can > 0);
  const taiHinh = new Set();   // tải trước hình của tước đang có (và mồi, bia đá): vào Hồ sơ là thấy lửa ngay, mạng chậm cũng không trống khung
  function taiLua(k) {
    for (const h of [hinhTuoc(k), HL('ht_k_t' + (k + 1)), 'img/lua/moi.png', 'img/lua/lua' + (k + 1) + '.png', 'img/lua/nut_da.png'].concat(TUOC[k].hq ? ['img/lua/ht_aura_t' + (k + 1) + '.png'] : [])) if (!taiHinh.has(h)) { taiHinh.add(h); new Image().src = h; }
  }
  function datLua(l, im, tuan) {   // im: màn kết của game đã báo lên cấp, không nổi thêm thông báo
    if (!luaHop(l)) return;
    const cu = TT.lua, doi = JSON.stringify(l) !== JSON.stringify(cu) || (tuan && JSON.stringify(tuan) !== JSON.stringify(TT.tuan)); TT.lua = l; if (Array.isArray(tuan)) TT.tuan = tuan; luu.ghi(khoaLua(), l); taiLua(l.tuoc);
    if (cu && (l.cap !== cu.cap || l.cua_mo !== cu.cua_mo || l.tong !== cu.tong)) { TT.cua = null; if (l.cap !== cu.cap) TT.kho = null; }
    if (cu && l.cap > cu.cap && !im) tbHien({ noi_dung: { lua: l } });
    if (doi) { veTk(); veLaiNeu('kham-pha', 'ho-so'); }
  }
  // Thưởng vừa được: so cấp đã xem ở Hồ sơ lần trước với cấp bây giờ
  function thuongMoi(l) {
    const k = khoaLua() + '_xem', da = Number(luu.doc(k, 0)) || 0; if (!da) { luu.ghi(k, l.cap); return []; }
    const ds = []; for (let c = Math.max(da + 1, l.cap - 3); c <= Math.min(l.cap, 60); c++) { const t = Math.floor((c - 1) / 10), i = (c - 1) % 10; if (thuongCua(t)[i] && !(i === 9)) ds.push([t, i]); }
    luu.ghi(k, l.cap); return ds;
  }
  async function ttCua() { const r = await ttGoi('cua', () => rpc('bf_lua_cua', { p_phien: TK.phien }), (x) => luaHop(x.lua)); if (!r) return; TT.cua = r.cua || { het: true }; datLua(r.lua, true); TT.cua = r.cua || { het: true }; veLaiNeu('ho-so'); }
  async function quaCua(d, nut) {
    if (nut) nut.disabled = true; const r = await rpc('bf_lua_cua', { p_phien: TK.phien, p_duong: d });
    if (!r.ok) { if (nut) nut.disabled = false; if (r.cua) { TT.cua = r.cua; veLaiNeu('ho-so'); } return bao(r.loi === 'chua_du' ? 'Chưa đủ để qua cửa' : r.loi === 'chua_toi' ? 'Chưa tới cấp cửa' : loiChu(r.loi)); }
    taiLua(r.lua.tuoc); TT.luaTab = 'lua'; TT.luaXem = null; datLua(r.lua, true); TT.cua = r.cua || { het: true }; leTuoc(r.lua);
  }
  function leTuoc(l) {   // đổi tước: cả màn tối, huy hiệu mới, lửa đổi màu, một nút để đi tiếp
    const k = l.tuoc, T = TUOC[k], cu = $('leTuoc'); if (cu) cu.remove();
    const el = document.createElement('div'); el.id = 'leTuoc'; el.className = 'le-tuoc'; el.style.setProperty('--t', T.mau); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Lên ' + T.ten);
    el.innerHTML = '<div class="le-lua">' + luaDong(k) + '</div><img class="le-hh" src="' + hinhTuoc(k) + '" alt=""><h2>' + T.ten + '</h2><p class="le-cap">Cấp ' + Number(l.cap) + '</p><div class="le-qua">' + oThuong(k, 0, l) + '</div><button class="nut" type="button" id="leGiu">Giữ lửa</button>';
    document.body.appendChild(el); luu.ghi(khoaLua() + '_xem', l.cap); TT.luaMoi = null;
    const dong = () => { el.remove(); document.removeEventListener('keydown', phim); veTrang(); }, phim = (e) => { if (e.key === 'Escape') dong(); }; document.addEventListener('keydown', phim);
    el.querySelector('#leGiu').addEventListener('click', dong); el.querySelector('#leGiu').focus();
  }
  async function deoLua(ma) {   // đeo khung tước, danh hiệu, nền thẻ mời; đang đeo thì bỏ
    const n = TK.nguoi, cho = soDuoi(ma, 'danh_hieu') ? 'danh_hieu' : soDuoi(ma, 'nen') ? 'nen' : soDuoi(ma, 'khung_tuoc') ? 'khung' : ''; if (!cho || !n) return;
    const bo = n[cho] === ma, r = cho === 'khung' ? await rpc('bf_khung_dung', { p_phien: TK.phien, p_vat: bo ? null : ma }) : await rpc('bf_mac', { p_phien: TK.phien, p_cho: cho, p_vat: bo ? null : ma });
    if (r.loi) return bao(loiChu(r.loi)); bao(bo ? 'Đã bỏ' : 'Đã đeo'); datNguoi(r.nguoi);
  }
  async function ttLua() { const ma = TK.nguoi && TK.nguoi.ma, r = await ttGoi('lua', () => rpc('bf_lua', { p_phien: TK.phien }), (x) => luaHop(x.lua)); if (r && TK.nguoi && TK.nguoi.ma === ma) datLua(r.lua, false, r.tuan); }
  // Vào mỗi ngày: điểm danh ngầm để giữ chuỗi ngày của thành tích "Lửa bền". Không cho điểm lửa; mồi lửa do máy chủ tự thêm.
  async function diemDanh() {
    const k = 'bf_diem_danh_' + TK.nguoi.ma, nay = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
    if (!TK.phien || luu.doc(k, '') === nay) return;
    const r = await rpc('bf_qua_nhan', { p_phien: TK.phien }); if (!r.loi || r.loi === 'da_nhan') luu.ghi(k, nay);
  }
  async function ttDs() {
    const r = await ttGoi('ds', () => rpc('bf_thanh_tich', { p_phien: TK.phien }), (x) => Array.isArray(x.ds)); if (!r) return;
    const doi = JSON.stringify(r.ds) !== JSON.stringify(TT.ds); TT.ds = r.ds; if (doi) veLaiNeu('ho-so', 'game', 'thu-vien');
  }
  async function ttKho() {
    const r = await ttGoi('kho', () => rpc('bf_kho', { p_phien: TK.phien }), (x) => Array.isArray(x.ds)); if (!r) return;
    const doi = JSON.stringify(r) !== JSON.stringify(TT.kho); TT.kho = r; if (doi) veLaiNeu('ho-so');
  }
  const khoaBang = (ma) => ma + '|' + (TT.ban[ma] ? 1 : 0);
  async function ttBang(ma) {
    const k = khoaBang(ma), ban = !!TT.ban[ma];
    const r = await ttGoi('b' + k, () => rpc('bf_bang_xem', { p_phien: TK.phien, p_bang: ma, p_ban: ban }), (x) => Array.isArray(x.ds)); if (!r) return;
    const doi = JSON.stringify(r) !== JSON.stringify(TT.bang[k]); TT.bang[k] = r; if (doi) veLaiNeu('game');
  }
  const bangCuaTrang = () => { const tu = tuyen(), g = tu.t === 'game' && gameTheoId(tu.id); return (g && g.bang) || []; };
  function ttCan() {   // trang đang mở cần phần nào thì nạp phần đó lần đầu
    const t = tuyen().t;
    if ((t === 'kham-pha' || t === 'ho-so') && !TT.lua) ttLua();
    if ((t === 'ho-so' || t === 'game' || t === 'thu-vien') && !TT.ds) ttDs();
    if (t === 'ho-so' && !TT.kho) ttKho();
    if (t === 'ho-so' && TT.hsTab === 'tong' && TT.luaTab === 'cua' && TT.lua && TT.lua.tuoc < 5 && !TT.cua) ttCua();
    for (const b of bangCuaTrang()) if (!TT.bang[khoaBang(b.ma)]) ttBang(b.ma);
  }
  function ttMoi() { ttLua(); ttDs(); ttKho(); for (const b of bangCuaTrang()) ttBang(b.ma); }   // có thư hệ thống mới: cấp, thành tích, đồ có thể đã đổi
  function ttKhoiDong() { const l = luu.doc(khoaLua(), null); TT.lua = luaHop(l) ? l : null; if (TT.lua) taiLua(l.tuoc); TT.ds = TT.kho = TT.tuan = TT.cua = TT.luaXem = null; TT.luaTab = 'lua'; TT.bang = {}; veTk(); ttLua(); diemDanh(); }
  async function tkMoi() { if (!TK.phien) return; const r = await rpc('bf_toi', { p_phien: TK.phien }); if (r.nguoi) datNguoi(r.nguoi); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && TK.nguoi) { ttLua(); diemDanh(); } });   // qua 0 giờ thì có thêm mồi lửa
  async function deoKhung(ma) {
    const r = await rpc('bf_khung_dung', { p_phien: TK.phien, p_vat: ma || null });
    if (r.loi) return bao(loiChu(r.loi));
    bao(ma ? 'Đã đeo khung' : 'Đã bỏ khung'); datNguoi(r.nguoi);
  }
  // Thông báo nổi kiểu Steam: lên cấp, đạt thành tích, nhận đồ. Nổi cả trên màn chơi, tự tắt sau 4,5 giây
  let tbCho = [];   // khung ảnh đại diện nhận lúc đang chơi: chờ rời game mới nổi (chỉ dùng ở launcher, mà ô nổi nằm đúng chỗ các nút ở màn kết của game)
  function tbXa() { const ds = tbCho; tbCho = []; ds.slice(-3).forEach((t, i) => tbHien(t, i)); }
  function tbHien(t, thu) {
    if (dangMo && !$('choi').hidden && ((t.noi_dung || {}).lua || khungHop((t.noi_dung || {}).vat))) { tbCho.push(t); return; }   // lên cấp thì màn kết của game đã bày rồi
    const nd = t.noi_dung || {}, el = document.createElement('div'); let dau, tieu, ten;
    if (nd.lua) { dau = '<img class="tb-lua" src="' + hinhTuoc(nd.lua.tuoc) + '" alt="">'; tieu = 'Lên cấp'; ten = tuocCua(nd.lua).ten + ' · ' + nd.lua.cap; const th = thuongCua(nd.lua.tuoc)[nd.lua.bac - 1]; if (th) ten += ' · ' + th[0]; }
    else if (nd.tt) { dau = '<span class="tb-ic">' + ic('cup') + '</span>'; tieu = 'Đạt thành tích'; ten = String(nd.chu || '').replace(/^Đạt thành tích: /, ''); }
    else if (nd.vat) { const k = khungHop(nd.vat); dau = k ? '<span class="av k-' + k + '">' + avHtml(TK.nguoi) + '</span>' : '<span class="tb-ic">' + ic('qua') + '</span>'; tieu = 'Nhận đồ mới'; ten = String(nd.chu || '').replace(/^Bạn nhận được /, ''); }
    else { dau = '<span class="tb-ic">' + ic('chuong') + '</span>'; tieu = 'Bloodflame'; ten = String(nd.chu || ''); }
    el.className = 'tb'; el.innerHTML = dau + '<span><small>' + esc(tieu) + '</small><b>' + esc(ten) + '</b></span>';
    $('tbNoi').appendChild(el);
    while ($('tbNoi').children.length > 4) $('tbNoi').firstChild.remove();
    setTimeout(() => { el.classList.add('di'); setTimeout(() => el.remove(), 400); }, 4500 + 700 * (thu || 0));
  }
  const dongTt = (x) => '<li' + (x.xong ? ' class="xong"' : '') + '><span class="tt-ic">' + (x.xong ? ic('cup') : Math.floor(100 * Math.min(1, x.tien / x.can)) + '%') + '</span><span class="tt-nd"><b>' + esc(x.ten) + '</b><small>' + esc(x.mo_ta) + '</small>'
    + (x.xong ? '<small class="xong-ngay">Đạt ' + ngay(x.xong) + '</small>' : x.can > 1 ? vach(x.tien, x.can) + '<small>' + Math.min(x.tien, x.can) + '/' + x.can + '</small>' : '')
    + '</span><span class="tt-thuong">+' + x.kn + ' lửa' + (x.vat_ten ? '<br>' + esc(x.vat_ten) : '') + '</span></li>';

  // Lời mời vào game hiện ngay, nổi trên cả màn chơi
  function hienMoi(t) {
    const g = gameTheoId(t.noi_dung && t.noi_dung.game), tham = thamSach(t.noi_dung && t.noi_dung.tham);
    if (!g || !t.tu) return;
    XH.moiDang = t;
    $('moiAv').innerHTML = avHtml(t.tu); $('moiAv').className = 'av' + avCls(t.tu);
    const nen = nenThe(t.tu); $('moiNoi').classList.toggle('co-nen', !!nen); $('moiNoi').style.backgroundImage = nen ? 'linear-gradient(90deg, rgba(10, 8, 10, .82) 30%, rgba(10, 8, 10, .25) 78%), url(' + nen + ')' : ''; $('moiLua').innerHTML = huyNho(t.tu) + danhHieu(t.tu);
    $('moiChu').textContent = t.tu.ten + ' mời bạn chơi ' + g.ten;
    const nb = nhanBan(tham); $('moiPhu').textContent = (nb ? nb[0].toUpperCase() + nb.slice(1) + ' · ' : '') + 'ID ' + t.tu.ma;
    $('moiNoi').hidden = false;
  }
  function vaoMoi(t) {
    if (!t) return; const g = gameTheoId(t.noi_dung.game); if (!g) return;
    rpc('bf_thu_doc', { p_phien: TK.phien, p_id: t.id }); t.doc = new Date().toISOString(); XH.chua_doc = Math.max(0, XH.chua_doc - 1); veSoXh();
    $('moiNoi').hidden = true; $('nganTin').hidden = true;
    const tham = Object.entries(thamSach(t.noi_dung.tham));
    moGame(g.id, tham.length ? tham : null);
  }
  $('moiVao').addEventListener('click', () => vaoMoi(XH.moiDang));
  $('moiSau').addEventListener('click', () => { $('moiNoi').hidden = true; });

  // Chọn bạn để mời (game gọi BF.moi_ban). Trả về số bạn đã mời.
  const nhanBan = (th) => th.phong ? 'phòng ' + th.phong : th.chung ? 'bàn ' + th.chung : '';   // TLVQ gọi là bàn (?chung=ABCD)
  function chonBan(g, tham) {
    return new Promise((xong) => {
      const ds = XH.ban.filter((x) => x.trang === 'ban').sort((a, b) => (b.online - a.online));
      $('cbPhu').textContent = g.ten + (nhanBan(tham) ? ' · ' + nhanBan(tham) : '');
      $('cbDs').innerHTML = ds.length ? ds.map((x) => '<label><input type="checkbox" value="' + esc(x.ma) + '"><span class="av-o' + (x.online ? ' on' : '') + '">' + avTag(x) + '</span><span><b>' + esc(x.ten) + '</b><small class="mo">' + (x.choi ? 'Đang chơi ' + esc((gameTheoId(x.choi) || {}).ten || x.choi) : x.online ? 'Online' : 'Không online') + '</small></span></label>').join('')
        : '<p class="mo2">Chưa có bạn nào. Vào Bloodflame › Bạn bè để kết bạn bằng ID.</p>';
      $('cbLoi').textContent = ''; $('cbGui').hidden = !ds.length; $('chonBan').hidden = false;
      const dong = (kq) => { $('chonBan').hidden = true; $('cbGui').onclick = null; $('cbThoi').onclick = null; xong(kq); };
      $('cbThoi').onclick = () => dong({ huy: true });
      $('cbGui').onclick = async () => {
        const chon = [...$('cbDs').querySelectorAll('input:checked')].map((i) => i.value);
        if (!chon.length) { $('cbLoi').textContent = 'Chọn ít nhất một bạn.'; return; }
        $('cbGui').disabled = true; let n = 0, loi = '';
        for (const ma of chon) { const r = await rpc('bf_moi', { p_phien: TK.phien, p_ma_ban: ma, p_game: g.id, p_tham: tham }); if (r.ok) n++; else loi = r.loi; }
        if (n) goCua();
        $('cbGui').disabled = false;
        if (!n) { $('cbLoi').textContent = loiChu(loi); return; }
        bao('Đã mời ' + n + ' bạn'); dong({ da_moi: n });
      };
    });
  }
  const khoaTin = (t) => t.game + '|' + t.ngay + '|' + t.chu;
  function veChamTin() { const doc = new Set(luu.doc(DOC, [])); $('chamTin').hidden = !(XH.chua_doc > 0 || (DS.tin || []).some((t) => !doc.has(khoaTin(t)))); }

  // ----- Các trang -----
  const TRANG = ['kham-pha', 'thu-vien', 'long-tieng', 'ban-be', 'ho-so', 'cai-dat', 'quan-tri'];
  function tuyen() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('g-') && gameTheoId(h.slice(2))) return { t: 'game', id: h.slice(2) };
    if (TRANG.includes(h)) return { t: h };
    const lt = /^lt-([a-z0-9-]{2,24})(?:\/([a-z-]+))?$/.exec(h); if (lt) return LT && LT.co(lt[1]) ? { t: 'lt', id: lt[1], neo: lt[2] } : { t: 'long-tieng' };   // trang một bản lồng tiếng
    if (h && gameTheoId(h)) return { t: 'choi', id: h };
    return { t: 'kham-pha' };
  }
  const theGame = (g) => '<button class="the' + (g.sap ? ' sap' : '') + '" type="button" data-l="trang" data-id="' + esc(g.id) + '"><img class="bia" src="' + esc(g.bia) + '" alt="" loading="lazy">'
    + '<span class="dong-ten"><img class="icg" src="' + esc(g.icon) + '" alt=""><span><b>' + esc(g.ten) + '</b><small>' + esc(g.loai) + '</small></span><span class="gia">' + (g.sap ? 'Sắp có' : 'Miễn phí') + '</span></span></button>';
  const dongTin = (t, moi) => { const g = gameTheoId(t.game) || (LT && LT.nguonTin(t.game)); return '<li' + (moi ? ' class="moi"' : '') + '>' + (g ? '<img src="' + esc(g.icon) + '" alt="">' : '') + '<span><small>' + esc(g ? g.ten : 'Bloodflame') + ' · ' + esc(t.ngay) + '</small>' + esc(t.chu) + '</span></li>'; };
  const nutChoi = (g, to) => (g.sap || (baoTri(g.id) && !(dangMo && dangMo.g.id === g.id)) ? '<button class="nut' + (to ? ' to' : '') + '" type="button" disabled>' + (g.sap ? 'Sắp có' : 'Đang bảo trì') + '</button>'
    : '<button class="nut' + (to ? ' to' : '') + '" type="button" data-l="choi" data-id="' + esc(g.id) + '">' + ic('choi') + (dangMo && dangMo.g.id === g.id ? 'Quay lại' : 'Chơi') + '</button>');

  // Thẻ lửa ở Khám phá: huy hiệu, thanh điểm, mồi đang có. Chạm vào thì mở bệ lửa ở Hồ sơ.
  function pLua() {
    const l = TT.lua; if (!l || !TK.nguoi) return '';
    return '<a class="o the-lua" id="theLua" href="#ho-so" style="--t:' + tuocCua(l).mau + '">' + luaHuy(l, true)
      + '<span class="tl-giua"><b>' + tuocCua(l).ten + '</b>' + luaVach(l) + '<small>' + luaSo(l) + '</small></span>'
      + '<span class="tl-moi">' + moiLua(l.moi, l.moi_toi) + '<small>' + (l.moi ? '×2 chuyến tới' : 'mai thêm 1') + '</small></span></a>' + (l.dung ? '<a class="nut cua-nhac' + (l.cua_mo ? ' mo-roi' : '') + '" href="#ho-so" data-l="lua-cua">' + (l.cua_mo ? 'Cửa Thử Lửa đã mở' : 'Tới cửa Thử Lửa') + '</a>' : '') + pTuan(true);
  }
  function pTuan(gon) {   // ba việc tuần, mỗi việc 150 điểm lửa, tự cộng khi xong; sang thứ Hai làm lại
    const ds = (TT.tuan || []).filter((x) => VIEC[x.ma]); if (!ds.length) return '';
    if (gon) return '<a class="viec gon" href="#ho-so" data-l="lua-ve" aria-label="Việc tuần này">' + ds.map((x) => '<span title="' + VIEC[x.ma][0] + '"><img src="' + VIEC[x.ma][1] + '" alt="' + VIEC[x.ma][0] + '"><b>' + (x.xong ? ic('dung') : x.co + '/' + x.can) + '</b></span>').join('') + '</a>';
    return '<ul class="viec">' + ds.map((x) => '<li' + (x.xong ? ' class="xong"' : '') + '><img src="' + VIEC[x.ma][1] + '" alt=""><span class="v-nd"><b>' + VIEC[x.ma][0] + '</b>' + vach(x.co, x.can) + '</span><span class="v-so">' + (x.xong ? ic('dung') : x.co + '/' + x.can) + '<small>+' + x.kn + '</small></span></li>').join('') + '</ul>';
  }
  // Một ô thưởng: khung của tước, hình, tên. Đồ đeo được và đã có thì chạm để đeo.
  function oThuong(k, i, l) {
    const [ten, loai, hinh] = thuongCua(k)[i], cap = k * 10 + i + 1, co = i === 9 ? l.tuoc > k : l.cap >= cap, toi = i === 9 ? l.tuoc === k && l.dung : l.cap + 1 === cap, n = TK.nguoi || {}, ma = loai && loai !== 'hieu' ? loai + '_' + (k + 1) : '';
    const dang = ma && (loai === 'khung_tuoc' ? n.khung : n[loai]) === ma, h = loai === 'khung_tuoc' ? '<span class="av k-khung_tuoc_' + (k + 1) + '">' + avHtml(n) + '</span>' : '<img' + (loai === 'nen' ? ' class="nen"' : '') + ' src="' + HL(hinh) + '" alt="">' + (i === 8 ? '<em>2</em>' : '');
    const trong = '<span class="k' + (loai === 'khung_tuoc' ? ' tran' : '') + '">' + h + '</span><b>' + (loai === 'danh_hieu' ? DANH_HIEU[k] : ten) + '</b><small>' + (dang ? ic('dung') + 'Đang đeo' : ma && co ? 'Chạm để đeo' : 'Cấp ' + cap) + '</small>', lop = 'thuong' + (co ? ' co' : ' chua') + (toi ? ' toi' : '') + (dang ? ' dang' : '');
    return ma && co ? '<button type="button" class="' + lop + '" data-l="deo-lua" data-id="' + ma + '" aria-pressed="' + !!dang + '" style="--k:url(' + HL('ht_k_t' + (k + 1)) + ')">' + trong + '</button>' : '<div class="' + lop + '" style="--k:url(' + HL('ht_k_t' + (k + 1)) + ')">' + trong + '</div>';
  }
  const daySau = (l, chon) => '<ol class="sau-tuoc">' + TUOC.map((x, i) => { const n = '<img src="' + hinhTuoc(i) + '" alt=""><small>' + x.ten + '</small>', lop = (i < l.tuoc ? 'qua' : i === l.tuoc ? 'nay' : 'chua') + (chon === i ? ' chon' : ''); return '<li class="' + lop + '" style="--t:' + x.mau + '">' + (chon == null ? n : '<button type="button" data-l="lua-xem" data-id="' + i + '" aria-pressed="' + (chon === i) + '">' + n + '</button>') + '</li>'; }).join('') + '</ol>';
  function pThuong(l) {
    const k = TT.luaXem == null ? l.tuoc : TT.luaXem;
    return '<div class="th-dau" style="--t:' + TUOC[k].mau + '"><h2>' + TUOC[k].ten + '</h2><span class="mo">cấp ' + (k * 10 + 1) + (k < 5 ? ' đến ' + (k * 10 + 10) : ' trở lên') + '</span></div>' + daySau(l, k)
      + '<div class="luoi-thuong" style="--t:' + TUOC[k].mau + '">' + thuongCua(k).map((_, i) => oThuong(k, i, l)).join('') + '</div>';
  }
  function pCua(l) {
    const k = l.tuoc, c = TT.cua;
    if (k >= 5) return '<div class="cua-het"><div class="be">' + luaDong(5) + '</div><p>Đã qua cả năm cửa.</p></div>';
    const sau = TUOC[k + 1], dau = '<div class="cua-dau"><img src="' + hinhTuoc(k + 1) + '" alt=""><div><h2>Cửa Thử Lửa ' + (k + 1) + '</h2><p class="mo2">' + (l.dung ? 'Đủ một trong ba đường là lên <b style="color:' + sau.mau + '">' + sau.ten + '</b>.' : 'Mở ở cấp ' + (k * 10 + 10) + ', lên <b style="color:' + sau.mau + '">' + sau.ten + '</b>. Việc làm trước vẫn tính.') + '</p></div></div>';
    if (!c || c.cua !== k + 1) return dau + '<p class="mo">Đang xem lại các chuyến của bạn…</p>';
    return dau + '<div class="cua-ds">' + DUONG.map(([d, ten]) => { const [viec, hinh] = CUA[k][d], x = c[d], duoc = l.dung && x.xong;
      const nd = '<img src="' + hinh + '" alt=""><span class="c-nd"><b>' + ten + '</b><span>' + viec + '</span>' + (x.can > 1 && !x.xong ? vach(x.co, x.can) : '') + '<small>' + (x.xong ? ic('dung') : '') + esc(thieuGi(k, d, c)) + '</small></span>';
      return duoc ? '<button type="button" class="cua duoc" data-l="qua-cua" data-id="' + d + '">' + nd + '<span class="nut nho">Qua cửa</span></button>' : '<div class="cua' + (x.xong ? ' du' : '') + '">' + nd + '</div>'; }).join('') + '</div>';
  }
  // Bệ lửa ở Hồ sơ
  function pBe() {
    const l = TT.lua; if (!l) return '<section class="o be-o"><p class="mo">Đang nhóm lửa…</p></section>';
    const T = tuocCua(l), k = l.tuoc, sau = TUOC[k + 1], tab = TT.luaTab;
    const dauTab = '<div class="chon-hai lua-tab" role="tablist">' + [['lua', 'Lửa'], ['thuong', 'Thưởng'], ['cua', 'Thử Lửa']].map(([m, t]) => '<button type="button" role="tab" data-l="lua-tab" data-id="' + m + '"' + (tab === m ? ' class="dang" aria-selected="true"' : ' aria-selected="false"') + '>' + t + (m === 'cua' && l.dung ? '<i class="cham"></i>' : '') + '</button>').join('') + '</div>';
    const khoi = (nd) => '<section class="o khoi-lua" id="beLua" style="--t:' + T.mau + '">' + dauTab + nd + '</section>';
    if (tab === 'thuong') return khoi(pThuong(l));
    if (tab === 'cua') return khoi(pCua(l));
    if (!TT.luaMoi) { const m = thuongMoi(l); if (m.length) { TT.luaMoi = m; setTimeout(() => { TT.luaMoi = null; }, 6000); } }
    const chu = l.dung ? '<button class="nut cua-nut' + (l.cua_mo ? ' mo-roi' : '') + '" type="button" data-l="lua-tab" data-id="cua">Cửa Thử Lửa' + (sau ? ' lên ' + sau.ten : '') + (l.cua_mo ? ' đã mở' : '') + '</button><p class="be-chu">Qua cửa mới lên tước. Điểm kiếm thêm được giữ lại, tối đa ' + soVn(l.du_toi) + '.</p>'
      : '<p class="be-chu">Mỗi chuyến Tiến Lên Vương Quyền cho lửa điểm bằng <b>Uy Danh × 5</b>, thua cũng có.</p>';
    return khoi('<div class="be-o"><div class="be">' + (T.hq ? '<img class="hq" src="img/lua/ht_aura_t' + (k + 1) + '.png" alt="">' : '') + luaDong(k)
      + '<div class="bia" aria-label="Cấp ' + l.cap + '">' + l.cap + '</div></div>'
      + '<div class="be-phai"><h2>' + T.ten + '</h2><div class="muoi" aria-hidden="true">' + Array.from({ length: 10 }, (_, i) => '<i' + (i < Math.min(10, l.bac) ? ' class="x"' : '') + '></i>').join('') + '</div>'
      + luaVach(l) + '<div class="be-dong"><span>' + luaSo(l) + '</span>' + moiLua(l.moi, l.moi_toi) + '</div>'
      + (TT.luaMoi ? '<div class="qua-moi" aria-label="Vừa nhận">' + TT.luaMoi.map(([t, i]) => oThuong(t, i, l)).join('') + '</div>' : '') + chu
      + '<p class="be-chu">Mỗi ngày thêm 1 mồi lửa, giữ tối đa ' + l.moi_toi + '. Có mồi thì chuyến đó <b>gấp đôi điểm</b>; thắng ít nhất một trận mới tốn mồi.</p>'
      + daySau(l, null) + '</div></div>' + (TT.tuan ? '<div class="tuan-dau"><h3>Tuần này</h3><span class="mo">thứ Hai làm lại</span></div>' + pTuan(false) : ''));
  }
  const AN_GIU = 'bf_an_giu';
  function pNhacGiu() {   // khách đã chơi từ 10 phút: nhắc giữ tài khoản (đổi máy, xoá trình duyệt không mất tiến trình); ẩn 3 ngày khi bấm ×
    const n = TK.nguoi; if (!n || !n.khach || TK.tt !== 'ok' || (luu.doc(AN_GIU, 0) || 0) > Date.now()) return '';
    const t = tv(), phut = Object.keys(t).reduce((s, id) => s + (t[id].phut || 0), 0); if (phut < 10) return '';
    return '<div class="nhac-hom nhac-giu" id="nhacGiu"><span class="tb-ic">' + ic('khoa') + '</span><button class="nhac-chu" type="button" data-l="' + (TK.cau.email ? 'email' : 'tao-ma') + '"><b>Bạn đang chơi bằng tài khoản khách</b><small>Giữ tài khoản để đổi máy, xoá trình duyệt vẫn còn tiến trình</small></button>'
      + '<button class="nut nho" type="button" data-l="' + (TK.cau.email ? 'email' : 'tao-ma') + '">' + (TK.cau.email ? 'Giữ bằng email' : 'Giữ tài khoản') + '</button><button class="nut-x" type="button" data-l="an-giu" aria-label="Ẩn nhắc">×</button></div>';
  }
  function pKhamPha() {
    const gan = luu.doc(GAN, null), nb = (gan && DS.game.find((g) => g.id === gan.id)) || DS.game.find((g) => g.noi_bat) || DS.game[0];
    return pNhacGiu() + '<div class="bia-to"><a href="#g-' + esc(nb.id) + '" tabindex="-1" aria-hidden="true"><img class="bia-anh" src="' + esc(nb.bia) + '" alt=""></a>'
      + '<div class="nd"><div><small>' + (gan && gan.id === nb.id ? 'Chơi gần nhất' : 'Nổi bật') + '</small><h1>' + esc(nb.ten) + '</h1><p>' + esc(nb.cau) + '</p><div class="nhan">' + (nb.the || []).slice(0, 4).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div>'
      + '<div class="nut-dong">' + nutChoi(nb, true) + '<a class="nut phu to" href="#g-' + esc(nb.id) + '">Xem trang game</a></div></div></div>'
      + pLua()
      + '<section class="khoi"><div class="khoi-dau"><h2>Game của Bloodflame</h2><span class="mo">' + DS.game.length + ' game · miễn phí</span></div><div class="hang">' + DS.game.map(theGame).join('') + '</div></section>'
      + (LT ? LT.khoiNha() : '')
      + '<section class="khoi"><h2>Sắp ra mắt</h2><div class="hang">' + (DS.cho_len || []).map(theGame).join('') + (DS.sap_co || []).map((s) => '<div class="the trong"><span><b>' + esc(s.ten) + '</b><small>' + esc(s.cau) + '</small></span></div>').join('') + '</div></section>'
      + '<section class="khoi"><h2>Tin mới</h2><ul class="tin">' + (DS.tin || []).slice(0, 6).map((t) => dongTin(t)).join('') + '</ul></section>';
  }
  function pGame(id) {
    const g = gameTheoId(id), co = !!tv()[id], mong = luu.doc(MONG, []).includes(id), anh = g.anh && g.anh.length ? g.anh : [g.bia], phim = g.phim || [], tr = phim[0];
    const tinG = (DS.tin || []).filter((t) => t.game === id), ttG = ttCuaGame(id);
    const mua = '<div class="o tg-mua"><b>' + (g.sap ? 'Sắp lên Bloodflame' : 'Miễn phí') + '</b>' + nutChoi(g, true) + (baoTri(id) ? '<p class="bao-tri">' + esc(CH.tat[id] || 'Game đang bảo trì, quay lại sau ít phút nhé.') + '</p>' : '')
      + (g.sap ? '<button class="nut phu" type="button" data-l="mong" data-id="' + esc(id) + '">' + (mong ? ic('dung') + 'Sẽ báo khi có' : 'Báo tôi khi lên') + '</button>'
        : (co ? '<span class="nut da">' + ic('dung') + 'Trong thư viện</span>' : '<button class="nut phu" type="button" data-l="them-tv" data-id="' + esc(id) + '">' + ic('them') + 'Thêm vào thư viện</button>')) + '</div>';
    const bang = '<table class="bang"><tr><td>Thể loại</td><td>' + esc(g.loai) + '</td></tr><tr><td>Số người</td><td>' + esc(g.nguoi) + '</td></tr><tr><td>Nhà làm game</td><td>' + esc(g.nha || 'Tý Bặm') + '</td></tr><tr><td>Cập nhật</td><td>' + esc(g.cap_nhat || '—') + (g.ban ? ' · bản ' + esc(g.ban) : '') + '</td></tr>' + (g.nang ? '<tr><td>Tải lần đầu</td><td>' + esc(g.nang) + '</td></tr>' : '') + '</table>';
    return '<a class="ve-lai" href="#kham-pha">' + ic('ve') + 'Khám phá</a><div class="tg-dau"><h1>' + esc(g.ten) + '</h1></div>'
      + '<div class="tg"><div class="tg-anh">' + (tr ? '<video class="chinh" id="phimChinh" controls playsinline preload="none" poster="' + esc(tr.bia) + '" src="' + esc(tr.tep) + '" aria-label="' + esc(tr.ten + ' ' + g.ten) + '"></video>' : '')
      + '<img class="chinh" id="anhChinh"' + (tr ? ' hidden' : '') + ' src="' + esc(anh[0]) + '" alt="Ảnh trong game ' + esc(g.ten) + '">'
      + (tr || anh.length > 1 ? '<div class="nho">' + phim.map((f, i) => '<button type="button" data-l="phim" data-src="' + esc(f.tep) + '" data-bia="' + esc(f.bia) + '" data-ten="' + esc(f.ten) + '"' + (i ? '' : ' class="dang"') + ' aria-label="Xem phim: ' + esc(f.ten) + '"><img src="' + esc(f.bia) + '" alt=""><span class="phim-ic">' + ic('choi') + '</span><span class="phim-ten">' + esc(f.ten) + '</span></button>').join('') + anh.map((a, i) => '<button type="button" data-l="anh" data-src="' + esc(a) + '"' + (i || tr ? '' : ' class="dang"') + ' aria-label="Ảnh ' + (i + 1) + '"><img src="' + esc(a) + '" alt="" loading="lazy"></button>').join('') + '</div>' : '') + '</div>'
      + '<div class="tg-ben"><img class="bia-nho" src="' + esc(g.bia) + '" alt=""><p class="mo2">' + esc(g.cau) + '</p>' + mua + bang
      + '<div class="nhan">' + (g.the || []).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div></div>'
      + '<div class="tg-than"><h3>Giới thiệu</h3><p>' + esc(g.mo_ta || g.cau) + '</p>' + (tinG.length ? '<h3 style="margin-top:18px">Tin cập nhật</h3><ul class="tin">' + tinG.map((t) => dongTin(t)).join('') + '</ul>' : '') + '</div>'
      + ((g.bang || []).length || ttG.length ? '<div class="luoi2 tg-tt">' + (g.bang || []).map(pBang).join('')
        + (ttG.length ? '<div class="o"><div class="khoi-dau"><h3>Thành tích</h3><span class="mo">' + ttG.filter((x) => x.xong).length + '/' + ttG.length + '</span></div><ul class="ds-tt">' + ttG.map(dongTt).join('') + '</ul></div>' : '') + '</div>' : '');
  }
  function pBang(b) {
    const ban = !!TT.ban[b.ma], r = TT.bang[khoaBang(b.ma)], top = r ? r.ds.slice(0, 10) : [];
    const chon = '<div class="chon-hai nho">' + [['0', 'Tất cả'], ['1', 'Bạn bè']].map(([v, t]) => '<button type="button" data-l="bang-loai" data-id="' + esc(b.ma) + '" data-ban="' + v + '"' + ((v === '1') === ban ? ' class="dang"' : '') + '>' + t + '</button>').join('') + '</div>';
    let than;
    if (!TK.nguoi) than = '<p class="mo2">Vào tài khoản để xem bảng hạng.</p>';
    else if (!r) than = '<p class="mo">Đang tải…</p>';
    else if (!top.length) than = '<p class="mo2">' + (ban ? 'Bạn và bạn bè chưa ai có điểm tuần này.' : 'Tuần này chưa ai có điểm. Vào chơi để đứng đầu!') + '</p>';
    else than = '<ol class="ds-hang">' + top.map((x) => '<li' + (x.toi ? ' class="toi"' : '') + '><span class="hg">' + Number(x.hang) + '</span>' + avTag(x) + '<span class="tn"><b>' + esc(x.ten) + (x.toi ? ' (bạn)' : '') + '</b></span><b class="d">' + Number(x.diem) + '</b></li>').join('') + '</ol>';
    const toi = r && TK.nguoi ? (r.toi ? (top.some((x) => x.toi) ? '' : '<p class="mo2">Bạn: hạng ' + Number(r.toi.hang) + ' · ' + Number(r.toi.diem) + ' ' + esc(r.don_vi) + '</p>') : '<p class="mo">Bạn chưa có điểm tuần này.</p>') : '';
    const ky = r ? (r.chu_ky === 'tuan' ? 'Bảng ' + esc(String(r.ky).replace(/^(\d{4})-T0?(\d+)$/, 'tuần $2/$1')) + ' · làm mới mỗi thứ Hai' : 'Mọi thời gian') + ' · tính bằng ' + esc(r.don_vi) : '';
    return '<div class="o bang-hang" data-bang="' + esc(b.ma) + '"><div class="khoi-dau"><h3>' + ic('cup') + esc((r && r.ten) || b.ten) + '</h3>' + chon + '</div><p class="mo">' + ky + '</p>' + than + toi + '<p class="mo">Máy chủ chấm lại từng ván trước khi ghi điểm.</p></div>';
  }
  const ttCuaGame = (id) => (TT.ds || []).filter((x) => x.game === id);
  function pThuVien() {
    const t = tv(), ds = Object.keys(t).map(gameTheoId).filter((g) => g && !g.sap).sort((a, b) => (t[b.id].gan || t[b.id].them) - (t[a.id].gan || t[a.id].them));
    if (!ds.length) return '<h2>Thư viện</h2><div class="o trong-rong"><h3>Thư viện còn trống</h3><p>Game bạn chơi hoặc thêm sẽ nằm ở đây.</p><a class="nut" href="#kham-pha">Vào Khám phá</a></div>';
    if (!tvChon || !t[tvChon]) tvChon = ds[0].id;
    const g = gameTheoId(tvChon), o = t[tvChon];
    return '<div class="khoi-dau"><h2>Thư viện</h2><span class="mo">' + ds.length + ' game</span></div><div class="tv"><div class="tv-ds">'
      + ds.map((x) => '<button type="button" data-l="tv-chon" data-id="' + esc(x.id) + '"' + (x.id === tvChon ? ' class="dang"' : '') + '><img src="' + esc(x.icon) + '" alt=""><span><b>' + esc(x.ten) + '</b><small>' + (t[x.id].gan ? 'Chơi ' + ngay(t[x.id].gan) + ' · ' + gioChoi(t[x.id].phut) : 'Chưa chơi') + '</small></span><span class="nut nho choi-nhanh" data-l="choi" data-id="' + esc(x.id) + '">' + ic('choi') + 'Chơi</span></button>').join('')
      + '</div><div class="tv-ct"><img class="bia" src="' + esc(g.bia) + '" alt=""><div class="hang-choi">' + nutChoi(g, true)
      + '<div class="so-lieu"><div><small>Đã chơi</small><b>' + gioChoi(o.phut) + '</b></div><div><small>Chơi gần nhất</small><b>' + ngay(o.gan) + '</b></div><div><small>Có trong thư viện từ</small><b>' + ngay(o.them) + '</b></div>' + (ttCuaGame(g.id).length ? '<div><small>Thành tích</small><b>' + ttCuaGame(g.id).filter((x) => x.xong).length + '/' + ttCuaGame(g.id).length + '</b></div>' : '') + '</div></div>'
      + '<p><a class="mo2" href="#g-' + esc(g.id) + '" data-l="trang" data-id="' + esc(g.id) + '">Xem trang game ›</a></p></div></div>';
  }
  function pBanBe() {
    const n = TK.nguoi, ds = XH.ban, ban = ds.filter((x) => x.trang === 'ban'), cho = ds.filter((x) => x.trang === 'cho_toi_nhan'), gui = ds.filter((x) => x.trang === 'da_gui');
    const on = ban.filter((x) => x.online).length;
    const dong = (x, nut, phu) => '<div class="dong"><span class="av-o' + (x.online ? ' on' : '') + '">' + avTag(x) + '</span><span class="ban-ten"><b>' + esc(x.ten) + '</b>' + (huyNho(x) || danhHieu(x) ? '<span class="ban-lua">' + huyNho(x) + danhHieu(x) + '</span>' : '') + phu + '</span>' + nut + '</div>';
    const trangThai = (x) => x.choi ? '<small class="dang-choi">Đang chơi ' + esc((gameTheoId(x.choi) || {}).ten || x.choi) + '</small>' : '<small>' + (x.online ? 'Online' : 'Không online') + ' · ID ' + esc(x.ma) + '</small>';
    return '<h2>Bạn bè</h2><div class="luoi2"><div class="o"><div class="the-id"><div><small class="mo">ID của bạn</small><br><code>' + esc(n ? n.ma : '····-····') + '</code></div><button class="nut phu nho" type="button" data-l="chep-id">' + ic('chep') + 'Sao chép</button></div>'
      + '<p class="mo2">Bạn bè tìm bạn bằng ID này.</p><button class="nut phu" type="button" data-l="moi-ban">Gửi link Bloodflame cho bạn</button></div>'
      + '<div class="o"><h3>Thêm bạn</h3><p class="mo2">Gõ ID của bạn bè (8 số).</p><div class="tim-ban"><input id="oTimBan" inputmode="numeric" autocomplete="off" placeholder="ví dụ 4821-3709" maxlength="9" aria-label="ID bạn bè"><button class="nut" type="button" data-l="tim-ban">Tìm</button></div><div class="kq-tim" id="kqTim">' + XH.kqTim + '</div></div></div>'
      + (cho.length ? '<div class="o" style="margin-top:14px"><h3>Lời mời kết bạn (' + cho.length + ')</h3><div class="ds-ban">' + cho.map((x) => dong(x, '<button class="nut nho" type="button" data-l="kb-nhan" data-ma="' + esc(x.ma) + '">Nhận</button><button class="nut nho phu" type="button" data-l="kb-bo" data-ma="' + esc(x.ma) + '">Bỏ</button>', '<small>ID ' + esc(x.ma) + '</small>')).join('') + '</div></div>' : '')
      + '<div class="o" style="margin-top:14px"><div class="khoi-dau"><h3>Bạn bè</h3><span class="mo">' + on + ' online · ' + ban.length + ' bạn</span></div>'
      + (ban.length ? '<div class="ds-ban">' + ban.map((x) => dong(x, '<button class="nut nho" type="button" data-l="ru-choi" data-ma="' + esc(x.ma) + '">Rủ chơi</button><button class="nut-chu" type="button" data-l="kb-huy" data-ma="' + esc(x.ma) + '" aria-label="Huỷ kết bạn với ' + esc(x.ten) + '">Huỷ</button>', trangThai(x))).join('') + '</div>'
        : '<p class="mo2">Chưa có bạn nào. Gửi ID của bạn cho bạn bè, hoặc gõ ID của họ ở ô Thêm bạn.</p>') + '</div>'
      + (gui.length ? '<div class="o" style="margin-top:14px"><h3>Đã gửi lời mời (' + gui.length + ')</h3><div class="ds-ban">' + gui.map((x) => dong(x, '<button class="nut nho phu" type="button" data-l="kb-huy" data-ma="' + esc(x.ma) + '">Rút lại</button>', '<small>ID ' + esc(x.ma) + ' · chờ nhận lời</small>')).join('') + '</div></div>' : '');
  }
  function pHoSo() {
    const n = TK.nguoi;
    if (!n) return '<h2>Hồ sơ</h2><div class="o"><p>' + (TK.tt === 'ngoai_tuyen' ? 'Đang ngoại tuyến. Có mạng lại là hồ sơ hiện ra.' : TK.tt === 'loi' ? 'Chưa vào được tài khoản. Mở lại Bloodflame sau ít phút nhé.' : 'Đang vào tài khoản…') + '</p></div>';
    const t = tv(), ids = Object.keys(t), phut = ids.reduce((s, id) => s + (t[id].phut || 0), 0), gan = ids.map((id) => [id, t[id].gan || 0]).sort((a, b) => b[1] - a[1])[0];
    const cach = (n.lien_ket || []).map((l) => '<div class="dong"><span>' + (l.loai === 'ma' ? 'Mã đăng nhập · ' + esc(l.goi_y) : l.loai === 'google' ? 'Google · ' + esc(l.goi_y) : 'Email · ' + esc(l.goi_y)) + '</span>' + (l.loai === 'ma' ? '<button class="nut-chu" type="button" data-l="tao-ma">Đổi mã</button>' : '') + '</div>').join('');
    const emCo = TK.cau.email && !coCach('email');   // 13/12: mã gửi qua mail là cách chính (Founder chọn), mã đăng nhập là cách dự phòng
    const them = (emCo ? '<button class="nut" type="button" data-l="email">' + ic('thu') + 'Giữ bằng email</button>' : '')
      + (!coCach('ma') ? '<button class="nut' + (emCo ? ' phu' : '') + '" type="button" data-l="tao-ma">Tạo mã đăng nhập</button>' : '')
      + (TK.cau.google && !coCach('google') ? '<div class="gbtn" id="gNut"></div>' : '')
      + (!TK.cau.google || !TK.cau.email ? '<p class="mo">' + (!TK.cau.google && !TK.cau.email ? 'Google và email' : TK.cau.google ? 'Email' : 'Google') + ': sắp mở.</p>' : '');
    const nhom = [['tong', 'Tổng quan'], ['thanh-tich', 'Thành tích'], ['trang-tri', 'Trang trí']];
    const than = TT.hsTab === 'thanh-tich' ? hsThanhTich() : TT.hsTab === 'trang-tri' ? hsTrangTri(n) : null;
    const dau = '<div class="hs-dau"><button class="av' + avCls(n) + '" type="button" data-l="chon-anh" aria-label="Đổi ảnh đại diện">' + avHtml(n) + '</button><div>'
      + '<div class="hs-ten" id="hsTen"><h1>' + esc(n.ten) + '</h1><button class="nut-chu" type="button" data-l="sua-ten">' + ic('but') + 'Đổi tên</button></div>' + (danhHieu(n) ? '<div class="hs-dh">' + danhHieu(n) + '</div>' : '')
      + '<div class="hs-id">ID <code>' + esc(n.ma) + '</code><button class="nut-chu" type="button" data-l="chep-id">' + ic('chep') + 'Sao chép</button>'
      + (n.khach ? '<span class="huy khach">Khách trên máy này</span>' : '<span class="huy giu">' + ic('dung') + 'Đã giữ tài khoản</span>') + '</div>'
      + '<p class="mo">Tham gia ' + ngay(n.tao) + (TK.tt === 'ngoai_tuyen' ? ' · đang ngoại tuyến' : '') + '</p></div></div>'
      + '<div class="chon-hai hs-tab" role="tablist">' + nhom.map(([k, t]) => '<button type="button" role="tab" data-l="hs-tab" data-id="' + k + '"' + (TT.hsTab === k ? ' class="dang" aria-selected="true"' : ' aria-selected="false"') + '>' + t + '</button>').join('') + '</div>';
    if (than !== null) return dau + than;
    const ds = TT.ds || [], xong = ds.filter((x) => x.xong).sort((a, b) => Date.parse(b.xong) - Date.parse(a.xong));
    return dau + pBe() + '<div class="luoi2">'
      + (n.khach ? '<div class="o"><h3>Giữ tài khoản</h3><p class="mo2">Tài khoản khách chỉ nằm trên máy này. Giữ lại để đổi máy, cài lại hay xoá trình duyệt vẫn còn nguyên.</p><div class="cach">' + them + '</div></div>'
        : '<div class="o"><h3>Cách đăng nhập</h3><p class="mo2">Dùng một trong các cách dưới để vào tài khoản trên máy khác.</p><div class="cach">' + cach + them + '</div></div>')
      + '<div class="o"><h3>Hoạt động</h3><div class="so-lieu"><div><small>Game trong thư viện</small><b>' + ids.length + '</b></div><div><small>Tổng giờ chơi</small><b>' + gioChoi(phut) + '</b></div><div><small>Chơi gần nhất</small><b>' + (gan && gan[1] ? esc((gameTheoId(gan[0]) || {}).ten || '') : '—') + '</b></div>' + (ds.length ? '<div><small>Thành tích</small><b>' + xong.length + '/' + ds.length + '</b></div>' : '') + '</div>'
      + (n.khach ? '<p class="mo" style="margin-top:14px">Đã có tài khoản Bloodflame? <button class="nut-chu" type="button" data-l="dang-nhap">Đăng nhập</button></p>' : '') + '</div>'
      + '<div class="o"><div class="khoi-dau"><h3>Thành tích gần đây</h3><button class="nut-chu" type="button" data-l="hs-tab" data-id="thanh-tich">Xem tất cả ›</button></div>'
      + (xong.length ? '<ul class="ds-tt">' + xong.slice(0, 3).map(dongTt).join('') + '</ul>' : '<p class="mo2">Chưa có thành tích nào. Giữ tài khoản, kết bạn, chơi game để mở thành tích đầu tiên.</p>') + '</div></div>';
  }
  function hsThanhTich() {
    if (!TT.ds) return '<p class="mo">Đang tải…</p>';
    const nhom = {}; for (const x of TT.ds) (nhom[x.game || ''] = nhom[x.game || ''] || []).push(x);
    return Object.keys(nhom).map((gid) => {
      const g = gid && gameTheoId(gid), ds = nhom[gid];
      return '<section class="o khoi-tt"><div class="khoi-dau"><h3>' + (gid ? (g ? '<img class="icg" src="' + esc(g.icon) + '" alt="">' + esc(g.ten) : esc(gid)) : 'Bloodflame') + '</h3><span class="mo">' + ds.filter((x) => x.xong).length + '/' + ds.length + '</span></div><ul class="ds-tt">' + ds.map(dongTt).join('') + '</ul></section>';
    }).join('') || '<p class="mo2">Chưa có thành tích nào.</p>';
  }
  function nhomLua(n, ds, loai, tieu, phu, hinh) {   // đồ của ngọn lửa: danh hiệu, nền thẻ mời, ra hiệu
    const vs = ds.filter((v) => v.loai === loai); if (!vs.length) return '';
    return '<section class="o khoi-tt"><div class="khoi-dau"><h3>' + tieu + '</h3><span class="mo">' + vs.filter((v) => v.co).length + '/' + vs.length + ' đã có</span></div><p class="mo2">' + phu + '</p><div class="luoi-tt' + (loai === 'nen' ? ' rong' : '') + '">'
      + vs.map((v, i) => { const dang = n[loai] === v.ma, nd = hinh(v, i + 1) + (loai === 'danh_hieu' ? '' : '<b>' + esc(v.ten) + '</b>') + '<small>' + (dang ? ic('dung') + 'Đang đeo' : v.co ? (loai === 'hieu' ? 'Đã có' : 'Chạm để đeo') : ic('khoa') + esc(v.mo_ta)) + '</small>', lop = 'o-tt' + (dang ? ' dang' : '') + (v.co ? '' : ' khoa');
        return loai !== 'hieu' && v.co ? '<button type="button" class="' + lop + '" data-l="deo-lua" data-id="' + esc(v.ma) + '" aria-pressed="' + dang + '">' + nd + '</button>' : '<div class="' + lop + '">' + nd + '</div>'; }).join('') + '</div></section>';
  }
  function hsTrangTri(n) {
    if (!TT.kho) return '<p class="mo">Đang tải…</p>';
    const ds = TT.kho.ds, khung = ds.filter((v) => v.loai === 'khung' || v.loai === 'khung_tuoc'), dangDung = Object.values(TT.kho.dang_dung || {});
    const oKhung = (v) => {
      const co = v ? v.co : true, ma = v ? v.ma : '', dang = (n.khung || '') === ma;
      return '<button type="button" class="o-tt' + (dang ? ' dang' : '') + (co ? '' : ' khoa') + '" data-l="khung" data-id="' + esc(ma) + '"' + (co ? '' : ' aria-disabled="true"') + ' aria-pressed="' + dang + '">'
        + '<span class="av' + (v ? ' k-' + khungHop(v.ma) : '') + '">' + avHtml(n) + '</span><b>' + esc(v ? v.ten : 'Không khung') + '</b><small>' + (dang ? ic('dung') + 'Đang đeo' : co ? 'Chạm để đeo' : ic('khoa') + esc(v.mo_ta)) + '</small></button>';
    };
    const theoGame = {}; for (const v of ds.filter((x) => x.loai === 'game')) (theoGame[v.game] = theoGame[v.game] || []).push(v);
    return '<section class="o khoi-tt"><div class="khoi-dau"><h3>Khung ảnh đại diện</h3><span class="mo">' + khung.filter((v) => v.co).length + '/' + khung.length + ' đã có</span></div>'
      + '<p class="mo2">Bạn bè, lời mời và bảng hạng đều thấy khung bạn đeo. Lên cấp và mở thành tích để có thêm khung.</p><div class="luoi-tt">' + oKhung(null) + khung.map(oKhung).join('') + '</div></section>'
      + nhomLua(n, ds, 'danh_hieu', 'Danh hiệu', 'Hiện dưới tên bạn, ở danh sách bạn bè và trong lời mời.', (v, k) => '<span class="dh to" style="--t:' + TUOC[k - 1].mau + '">' + DANH_HIEU[k - 1] + '</span>')
      + nhomLua(n, ds, 'nen', 'Nền thẻ mời', 'Bạn bè thấy nền này khi bạn mời họ vào ván.', (v, k) => '<span class="nen-xem" style="background-image:url(' + HL('nen_' + k) + ')"></span>')
      + nhomLua(n, ds, 'hieu', 'Ra hiệu', 'Dùng trong bàn chơi chung của Tiến Lên Vương Quyền.', (v, k) => '<img class="hieu-xem" src="' + HL('hieu_' + HIEU[k - 1]) + '" alt="">')
      + Object.keys(theoGame).map((gid) => {
        const g = gameTheoId(gid);
        return '<section class="o khoi-tt"><div class="khoi-dau"><h3>Đồ trong ' + esc(g ? g.ten : gid) + '</h3><span class="mo">' + theoGame[gid].filter((v) => v.co).length + '/' + theoGame[gid].length + ' đã có</span></div><p class="mo2">Lắp ngay trong game.</p><div class="luoi-tt">'
          + theoGame[gid].map((v) => '<div class="o-tt' + (v.co ? '' : ' khoa') + (dangDung.includes(v.ma) ? ' dang' : '') + '"><span class="tb-ic">' + ic('qua') + '</span><b>' + esc(v.ten) + '</b><small>' + (dangDung.includes(v.ma) ? ic('dung') + 'Đang dùng' : v.co ? 'Đã có' : ic('khoa') + esc(v.mo_ta)) + '</small></div>').join('') + '</div></section>';
      }).join('');
  }
  function pCaiDat() {
    const n = TK.nguoi, daCai = laApp();
    const dong = (tieu, phu, nut) => '<div class="cd-dong"><div><b>' + tieu + '</b><small>' + phu + '</small></div>' + nut + '</div>';
    return '<h2>Cài đặt</h2><section class="cd-nhom"><h3>Tài khoản</h3>'
      + dong('Đăng nhập tài khoản khác', 'Bằng mã đăng nhập' + (TK.cau.email ? ', email' : '') + (TK.cau.google ? ', Google' : ''), '<button class="nut phu nho" type="button" data-l="dang-nhap">Đăng nhập</button>')
      + (n ? dong('Đăng xuất khỏi máy này', n.khach ? 'Tài khoản khách chưa giữ sẽ mất hẳn' : 'Vào lại bằng cách đăng nhập đã giữ', '<button class="nut phu nho" type="button" data-l="thoat">Đăng xuất</button>')
        + dong('Xoá tài khoản', 'Xoá hẳn hồ sơ và mọi cách đăng nhập. Không lấy lại được.', '<button class="nut nguy nho" type="button" data-l="xoa">Xoá tài khoản</button>') : '')
      + (n && n.quan_tri ? dong('Quản trị Bloodflame', n.quan_tri === 'chu' ? 'Số liệu người chơi, lỗi, gửi tin, bật tắt game' : 'Vai thử: chỉ tác động lên chính bạn và game thử', '<a class="nut phu nho" href="#quan-tri">Mở</a>') : '')
      + '</section><section class="cd-nhom" id="cdDay"><h3>Thông báo</h3>' + cdDay(dong)
      + '</section><section class="cd-nhom"><h3>Ứng dụng</h3>'
      + dong('Cài lên màn hình chính', daCai ? 'Đang chạy như app' : 'Mở Bloodflame từ một biểu tượng, toàn màn hình', daCai ? '<span class="huy giu">' + ic('dung') + 'Đã cài</span>' : '<button class="nut phu nho" type="button" data-l="cai">Cài</button>')
      + dong('Phiên bản', esc(BAN), '')
      + ((DS.noi_bo || []).length ? '</section><section class="cd-nhom"><h3>Thử nền (nội bộ)</h3>' + DS.noi_bo.map((g) => dong(esc(g.ten), esc(g.cau), '<a class="nut phu nho" href="#' + esc(g.id) + '">Mở</a>')).join('') : '')
      + '</section><section class="cd-nhom"><h3>Quyền riêng tư</h3>'
      + dong('Chính sách quyền riêng tư', 'Bloodflame lưu gì, để làm gì, giữ bao lâu', '<a class="nut phu nho" href="quyen-rieng-tu.html">Đọc</a>') + '</section>';
  }
  function cdDay(dong) {
    if (!DAY.ho_tro) return laIos && !laApp() ? dong('Nhận thông báo trên iPhone', 'Cài Bloodflame lên màn hình chính, mở từ biểu tượng đó rồi bật thông báo ở đây.', '<button class="nut phu nho" type="button" data-l="cai">Cài</button>')
      : dong('Nhận thông báo', 'Trình duyệt này chưa nhận được thông báo của Bloodflame.', '');
    if (!TK.nguoi) return dong('Nhận thông báo', 'Vào tài khoản trước để bật thông báo.', '');
    const loi = DAY.loi ? '<p class="loi">' + esc(DAY.loi) + '</p>' : '';
    if (Notification.permission === 'denied') return dong('Nhận thông báo', 'Bạn đã chặn thông báo. Mở cài đặt của máy, cho phép Bloodflame gửi thông báo.', '') + loi;
    if (!DAY.dk || !DAY.loai) return dong('Nhận thông báo', 'Lời mời vào game, lời mời kết bạn, nhắc mồi lửa hằng ngày, tin từ Bloodflame. Chỉ báo khi bạn không mở Bloodflame.', '<button class="nut nho" type="button" data-l="bat-day">Bật</button>') + loi;
    const loai = [['moi', 'Lời mời vào game', 'Bạn bè mời bạn vào bàn'], ['ban', 'Lời mời kết bạn', 'Có người muốn kết bạn'], ['qua', 'Nhắc mồi lửa hằng ngày', 'Mỗi ngày có thêm một mồi, chuyến sau được gấp đôi điểm lửa'], ['tin', 'Tin từ Bloodflame', 'Game mới, sự kiện, bảo trì']];
    return loai.map(([k, t, p]) => dong(t, p, '<button class="cong-tac" type="button" role="switch" aria-checked="' + !!DAY.loai[k] + '" aria-label="' + t + '" data-l="day-loai" data-id="' + k + '"><i></i></button>')).join('')
      + dong('Tắt thông báo trên máy này', 'Máy khác của bạn vẫn nhận nếu đã bật.', '<button class="nut phu nho" type="button" data-l="tat-day">Tắt</button>') + loi;
  }
  // ----- Trang quản trị (đợt 5): số liệu ẩn danh, lỗi, gửi tin, bật tắt game, thông báo đẩy. Máy chủ kiểm quyền ở từng hàm -----
  const QT = { so: null, loi: null, dang: false };
  async function qtNap() {
    if (!TK.phien || !TK.nguoi || !TK.nguoi.quan_tri || QT.dang) return;
    QT.dang = true;
    const [a, b] = await Promise.all([rpc('bf_qt_so', { p_phien: TK.phien }), rpc('bf_qt_loi', { p_phien: TK.phien })]);
    QT.dang = false; if (!a.loi) QT.so = a; if (b.ds) QT.loi = b.ds; chNap(); veLaiNeu('quan-tri');
  }
  const ngayNgan = (d) => { const x = String(d).split('-'); return x.length === 3 ? Number(x[2]) + '/' + Number(x[1]) : esc(d); };
  const phanTram = (a, b) => (b ? Math.round((100 * a) / b) + '%' : '—');
  function pQuanTri() {
    const n = TK.nguoi;
    if (!n || !n.quan_tri) return '<h2>Quản trị</h2><div class="o"><p class="mo2">Trang này chỉ dành cho quản trị Bloodflame.</p></div>';
    const s = QT.so, chu = n.quan_tri === 'chu';
    const o = (t, so, phu) => '<div class="o so-o"><small>' + t + '</small><b>' + so + '</b>' + (phu ? '<small>' + phu + '</small>' : '') + '</div>';
    const dau = '<div class="khoi-dau"><h2>Quản trị</h2>' + (chu && LT && (DS.long_tieng || []).length ? '<a href="#lt-nhom" style="margin-left:auto">Sổ lỗi lồng tiếng</a>' : '') + '<button class="nut phu nho" type="button" data-l="qt-moi">Làm mới</button></div>'
      + (chu ? '' : '<p class="huy khach">Vai thử: gửi tin, bật tắt chỉ tác động lên chính bạn và game Thử Móng</p>');
    if (!s) return dau + '<p class="mo">Đang tải…</p>';
    const so = '<div class="luoi-so">' + o('Người chơi', s.tong, s.giu + ' đã giữ tài khoản') + o('Vào hôm nay', s.vao_hom_nay, s.moi_hom_nay + ' người mới') + o('Vào trong 7 ngày', s.vao_7) + o('Vào trong 30 ngày', s.vao_30) + o('Bật thông báo', s.day, 'người') + o('Lỗi 7 ngày', s.loi_7, 'lần') + '</div>';
    const cong = (x, n) => { const t = new Date(x + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    const chuaGhi = (x) => !s.tu || x < s.tu;   // trước ngày bắt đầu ghi hoạt động: không có số liệu, không phải 0
    const quayLai = (r, so, n) => (!r.moi || so === null ? '—' : chuaGhi(cong(r.ngay, n)) ? 'chưa ghi' : so + ' · ' + phanTram(so, r.moi));
    const bang14 = '<div class="o khoi-tt"><h3>14 ngày gần nhất</h3><div class="cuon-ngang"><table class="bang-so"><thead><tr><th>Ngày</th><th>Mới</th><th>Vào</th><th>Hôm sau</th><th>Sau 7 ngày</th></tr></thead><tbody>'
      + (s.ngay || []).map((r) => '<tr><td>' + ngayNgan(r.ngay) + '</td><td>' + r.moi + '</td><td>' + (chuaGhi(r.ngay) ? 'chưa ghi' : r.vao) + '</td><td>' + quayLai(r, r.d1, 1) + '</td><td>' + quayLai(r, r.d7, 7) + '</td></tr>').join('')
      + '</tbody></table></div><p class="mo">Mới: tài khoản tạo trong ngày. Vào: số người mở Bloodflame. Hôm sau, Sau 7 ngày: trong số người mới của ngày đó, bao nhiêu người quay lại vào ngày kế tiếp và đúng 7 ngày sau.'
      + (s.tu ? ' Số liệu hoạt động bắt đầu ghi từ ' + ngayNgan(s.tu) + '.' : '') + ' Chỉ có số đếm, không xem được từng người.</p></div>';
    const gm = '<div class="o khoi-tt"><h3>Theo game · 7 ngày</h3>' + ((s.game || []).length ? '<div class="cuon-ngang"><table class="bang-so"><thead><tr><th>Game</th><th>Người chơi</th><th>Phút chơi</th><th>Phút mỗi người</th></tr></thead><tbody>'
      + s.game.map((g) => '<tr><td>' + esc(g.ten) + '</td><td>' + g.nguoi + '</td><td>' + Math.round(Number(g.phut)) + '</td><td>' + (g.nguoi ? Math.round(Number(g.phut) / g.nguoi) : '—') + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="mo2">Chưa ai chơi game nào trong 7 ngày.</p>') + '</div>';
    const tin = '<div class="o khoi-tt"><h3>Gửi tin cho mọi người</h3><p class="mo2">Tin vào hộp thư của ' + (chu ? 'mọi tài khoản (' + s.tong + ' người)' : 'chính bạn') + '. Ai đã bật thông báo loại "Tin từ Bloodflame" nhận thêm thông báo đẩy.</p>'
      + '<input class="o-nhap" id="qtTieu" maxlength="80" placeholder="Tiêu đề, ví dụ: Game mới đã lên" aria-label="Tiêu đề tin"><textarea class="o-nhap" id="qtChu" maxlength="300" rows="3" placeholder="Nội dung (tối đa 300 chữ)" aria-label="Nội dung tin"></textarea>'
      + '<label class="hop-chon"><input type="checkbox" id="qtDay" checked> Gửi cả thông báo đẩy</label><button class="nut" type="button" data-l="qt-tin">Gửi tin</button></div>';
    const games = [...DS.game, ...(DS.cho_len || []), ...(DS.noi_bo || [])];
    const gt = '<div class="o khoi-tt"><h3>Bật tắt game</h3><p class="mo2">Tắt để bảo trì: người chơi thấy nút "Đang bảo trì" và lời nhắn bên dưới, ai đang chơi thì chơi tiếp.</p><div class="ds-ban">'
      + games.map((g) => { const tat = baoTri(g.id), duoc = chu || g.id === 'thu-mong';
        return '<div class="dong"><img class="icg" src="' + esc(g.icon) + '" alt=""><span><b>' + esc(g.ten) + '</b><small>' + (tat ? 'Đang bảo trì' + (CH.tat[g.id] ? ': ' + esc(CH.tat[g.id]) : '') : 'Đang mở') + '</small></span>'
          + (duoc ? (tat ? '<button class="nut nho" type="button" data-l="qt-game" data-id="' + esc(g.id) + '" data-tat="0">Mở lại</button>' : '<button class="nut nho phu" type="button" data-l="qt-game" data-id="' + esc(g.id) + '" data-tat="1">Bảo trì</button>') : '<small class="mo">vai thử</small>') + '</div>'; }).join('')
      + '</div></div>';
    const day = '<div class="o khoi-tt"><h3>Thông báo đẩy</h3><p class="mo2">' + s.day + ' người đã bật trên ít nhất một máy.</p><div class="hang-nut"><button class="nut phu" type="button" data-l="qt-day" data-id="thu">Gửi thử cho máy của tôi</button><button class="nut phu" type="button" data-l="qt-day" data-id="nhac_qua">Gửi nhắc quà hôm nay</button></div>'
      + '<p class="mo">Nhắc mồi lửa tự động mỗi tối cần bật bộ hẹn giờ của máy chủ (pg_cron). Chưa bật thì gửi tay bằng nút trên.</p></div>';
    const loi = '<div class="o khoi-tt"><div class="khoi-dau"><h3>Lỗi 7 ngày</h3><span class="mo">' + (QT.loi || []).length + ' loại</span></div>' + ((QT.loi || []).length ? (QT.loi || []).map((l) => '<details class="loi-dong"><summary><b>' + esc(l.chu) + '</b><small>' + esc(l.nguon) + (l.ban ? ' · ' + esc(l.ban) : '') + ' · ' + l.dem + ' lần · lần cuối ' + esc(ngay(l.cuoi)) + '</small></summary>' + (l.cho ? '<pre>' + esc(l.cho) + '</pre>' : '') + (l.may ? '<small class="mo">' + esc(l.may) + '</small>' : '') + '</details>').join('') : '<p class="mo2">Chưa có lỗi nào trong 7 ngày.</p>') + '</div>';
    return dau + so + '<div class="luoi2">' + bang14 + gm + '</div><div class="luoi2">' + tin + gt + '</div><div class="luoi2">' + day + loi + '</div>';
  }
  async function qtTin(nut) {
    const tieu = ($('qtTieu').value || '').trim(), chu = ($('qtChu').value || '').trim(), day = $('qtDay').checked;
    if (!tieu || !chu) return bao('Gõ tiêu đề và nội dung trước.');
    const ai = TK.nguoi.quan_tri === 'chu' ? (QT.so ? QT.so.tong + ' người' : 'mọi người') : 'chính bạn (vai thử)';
    QT.tinCho = { tieu, chu, day };
    hop('<h3 id="hopTieuDe">Gửi tin tới ' + esc(ai) + '?</h3><p><b>' + esc(tieu) + '</b><br>' + esc(chu) + '</p><p class="mo2">' + (day ? 'Gửi cả thông báo đẩy tới máy đã bật.' : 'Chỉ vào hộp thư.') + ' Tin đã gửi không thu hồi được.</p><button class="nut" type="button" data-h="qt-tin">Gửi</button><button class="nut phu" type="button" data-h="dong">Thôi</button>');
  }
  async function qtTinGui(nut) {
    const t = QT.tinCho; if (!t) return dongHop();
    dangLam(nut, true); const r = await rpc('bf_qt_tin', { p_phien: TK.phien, p_tieu: t.tieu, p_chu: t.chu, p_day: t.day }); dangLam(nut, false);
    if (r.loi) return bao(loiChu(r.loi === 'sai' ? 'sai' : r.loi));
    QT.tinCho = null; dongHop(); goCua(); xhThu();
    bao('Đã gửi ' + r.thu + ' thư' + (r.day ? ', ' + r.day + ' thông báo đẩy' : '')); veTrang();
  }
  async function qtGame(id, tat) {
    const r = await rpc('bf_qt_game', { p_phien: TK.phien, p_game: id, p_tat: tat, p_chu: tat ? 'Game đang bảo trì, quay lại sau ít phút nhé.' : '' });
    if (r.loi) return bao(loiChu(r.loi));
    CH.tat = r.tat || {}; bao(tat ? 'Đã tắt để bảo trì' : 'Đã mở lại'); veTrang();
  }
  async function qtDay(viec) {
    const r = await rpc('bf_qt_day', { p_phien: TK.phien, p_viec: viec });
    if (r.loi) return bao(loiChu(r.loi));
    goCua();
    if (viec === 'thu') bao(r.xep ? 'Đã gửi thử tới ' + r.so_may + ' máy của bạn' : 'Bạn chưa bật thông báo trên máy nào (Cài đặt › Thông báo)');
    else bao('Đã xếp ' + r.xep + ' lời nhắc quà');
  }
  // Mục Lồng tiếng nằm riêng ở long-tieng.js
  const LT = window.LongTieng ? window.LongTieng({ $, esc, ic, avTag, huyNho, danhHieu, bao, hop, dongHop, chep, rpc, TK, ngay, soVn, loiChu, nutGoogle, coCach: (l) => coCach(l), ds: () => DS.long_tieng }) : null;
  function veTrang() {
    const tu = tuyen();
    if (tu.t === 'choi') return;
    const tab = tu.t === 'game' ? 'kham-pha' : tu.t === 'lt' ? 'long-tieng' : tu.t === 'quan-tri' ? 'cai-dat' : tu.t;
    document.querySelectorAll('[data-tab]').forEach((a) => a.classList.toggle('dang', a.dataset.tab === tab));
    const ltDay = LT && (tu.t === 'lt' || tu.t === 'long-tieng');
    document.title = ltDay ? LT.tieuDe(tu) : 'Bloodflame';
    if (ltDay) LT.ve(tu);
    const html = ltDay ? null : tu.t === 'game' ? pGame(tu.id) : tu.t === 'thu-vien' ? pThuVien() : tu.t === 'ban-be' ? pBanBe() : tu.t === 'ho-so' ? pHoSo() : tu.t === 'cai-dat' ? pCaiDat() : tu.t === 'quan-tri' ? pQuanTri() : pKhamPha();
    const phim = $('phimChinh');   // trang vẽ lại khi có tin từ máy chủ: giữ đúng phim đang xem, không phát lại từ đầu
    if (phim && tu.t === 'game' && (document.fullscreenElement === phim || phim.webkitDisplayingFullscreen)) return phim.addEventListener('pause', veTrang, { once: true });   // đang xem toàn màn hình: để yên, dừng xem thì vẽ lại
    const dangXem = phim && (phim.currentTime > 0 || !phim.paused) && phim.getAttribute('src'), dangChay = dangXem && !phim.paused;   // vừa bấm, phim còn đang tải (giây 0) cũng tính là đang xem
    const chonAnh = document.querySelector('.tg-anh .nho button.dang[data-l="anh"]'), anhDang = chonAnh && chonAnh.dataset.src;
    if (!ltDay) $('trang').innerHTML = html;
    const phimMoi = dangXem && $('phimChinh'), nutPhim = phimMoi && [...document.querySelectorAll('.tg-anh [data-l="phim"]')].find((x) => x.dataset.src === dangXem);
    if (nutPhim) { phimMoi.replaceWith(phim); nutPhim.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('dang', x === nutPhim)); if (dangChay) phim.play().catch(() => {}); }
    const nutAnh = anhDang && [...document.querySelectorAll('.tg-anh .nho [data-l="anh"]')].find((x) => x.dataset.src === anhDang);
    if (nutAnh && !nutAnh.classList.contains('dang')) nutAnh.click();   // đang xem ảnh nào thì vẽ lại vẫn ảnh đó
    $('dangMo').hidden = !dangMo;
    if (dangMo) { $('dmTen').textContent = dangMo.g.ten; $('dmIcon').src = dangMo.g.icon; }
    if ($('gNut')) nutGoogle($('gNut'));
    veChamTin(); ttCan();
  }

  // ----- Chơi game -----
  function moGame(id, them) {
    const g = gameTheoId(id); if (!g) return;
    if ($('phimChinh')) $('phimChinh').pause();
    if (baoTri(id) && !(dangMo && dangMo.g.id === id)) { bao(CH.tat[id] || 'Game đang bảo trì, quay lại sau ít phút nhé.'); if (tuyen().t === 'choi') history.replaceState(null, '', location.pathname + location.search + '#g-' + id); veTrang(); return; }
    luu.ghi(GAN, { id, at: Date.now() }); tvThem(id, true);
    if (!dangMo || dangMo.g.id !== id || them) {
      dongGame(true);
      const u = new URL(g.url, location.href); if (them) for (const [k, v] of them) if (/^[a-z0-9_]{1,16}$/.test(k) && String(v).length <= 64) u.searchParams.set(k, String(v));
      u.searchParams.set('tu', 'launcher');
      u.searchParams.set('bf_sdk', new URL('sdk/bf-1.js', location.href).href);   // chỗ bộ nối của chính launcher này (bản thử /thu/<tên>/ có bộ nối mới hơn bản chính)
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
    $('app').hidden = true; $('choi').hidden = false; $('tbNoi').textContent = ''; dongMenu(); apXoay(); setTimeout(xhNhip, 0);
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    try { dangMo.khung.focus(); } catch (e) { /* không sao */ }
  }
  function dongGame(imLang) {
    if (dangMo) { dangMo.khung.remove(); dangMo = null; }
    $('cho').hidden = true; apXoay();
    if (!imLang) veSanh();
  }
  function veSanh() {
    $('choi').hidden = true; $('app').hidden = false; dongMenu(); apXoay(); setTimeout(xhNhip, 0);
    if (tuyen().t === 'choi') history.replaceState(null, '', location.pathname + location.search + '#kham-pha');
    veTrang(); window.scrollTo(0, 0); tbXa();
  }
  function theoDiaChi() {
    const tu = tuyen();
    if (tu.t === 'choi') { if (!gameTheoId(tu.id)) return; if (!dangMo || dangMo.g.id !== tu.id || $('choi').hidden) moGame(tu.id); return; }
    if (!$('choi').hidden) { $('choi').hidden = true; $('app').hidden = false; dongMenu(); apXoay(); tbXa(); }
    $('timKq').hidden = true; veTrang(); window.scrollTo(0, 0);
    if (LT && tu.t === 'lt' && tu.neo) LT.toi(tu.neo);
    if (tu.t === 'ban-be') xhBan();   // vào trang Bạn bè thì lấy trạng thái mới nhất
    if (tu.t === 'quan-tri') qtNap();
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
    else if (d.bf === 'huong') { dangMo.xoay = +d.xoay === 90; apXoay(); }
    else if (d.bf === 'hoi_nguoi') chao(f, g);
    else if (d.bf === 'loi') ghiLoi(g.id, d.chu, d.cho, g.ban || '');
    else if (d.bf === 'hoi' && Number.isInteger(d.id)) xuLyHoi(d, g).then((kq) => { try { f.contentWindow.postMessage({ bf: 'dap', id: d.id, kq }, goc(g.url)); } catch (er) { /* game đã đóng */ } });
  });
  // Lệnh của bộ nối bf.js. Mã game lấy theo khung đang mở, không theo lời game, nên game chỉ đọc ghi được ngăn của chính nó.
  const luaChoGame = (l) => ({ tuoc: l.tuoc, ten: tuocCua(l).ten, mau: tuocCua(l).mau, hinh: new URL(hinhTuoc(l.tuoc), location.href).href, cap: l.cap, kn: l.kn, can: l.can, dung: l.dung, du: l.du, du_toi: l.du_toi, cua_mo: !!l.cua_mo, tuoc_sau: l.tuoc < 5 ? TUOC[l.tuoc + 1].ten : null, lenh: Number(l.lenh) || 0 });
  // Thưởng của các cấp vừa lên, để màn kết của game bày ra (tối đa ba món gần nhất)
  const quaChoGame = (cu, l) => { const ds = []; for (let c = Math.max(cu.cap + 1, l.cap - 2); c <= l.cap; c++) { const t = Math.floor((c - 1) / 10), i = (c - 1) % 10, x = (thuongCua(t) || [])[i]; if (x && i !== 9) ds.push({ ten: x[1] === 'danh_hieu' ? DANH_HIEU[t] : x[0], hinh: new URL(HL(x[2] || 'kh_t' + (t + 1)), location.href).href, cap: c }); } return ds; };
  async function xuLyHoi(d, g) {
    if (d.lenh === 'nguoi') return { nguoi: nguoiChoGame() };
    if (d.lenh === 've_sanh') { veSanh(); return { ok: true }; }
    if (!TK.phien || !TK.nguoi) return { loi: TK.tt === 'ngoai_tuyen' ? 'mang' : 'chua_tai_khoan' };
    const khe = typeof d.khe === 'string' && /^[a-z0-9_-]{1,24}$/.test(d.khe) ? d.khe : 'chinh';
    if (d.lenh === 'luu_doc') return rpc('bf_luu_doc', { p_phien: TK.phien, p_game: g.id, p_khe: khe });
    if (d.lenh === 'luu_ds') return rpc('bf_luu_ds', { p_phien: TK.phien, p_game: g.id });
    if (d.lenh === 'moi_ban') { if (!XH.ban.length) await xhBan(); return chonBan(g, thamSach(d.tham)); }
    const cuaGame = (ma) => typeof ma === 'string' && ma.length <= 48 && ma.startsWith(g.id + ':') && /^[a-z0-9_:-]+$/.test(ma);
    if (d.lenh === 'lua_chuyen') {   // game báo một chuyến đã xong: máy chủ tính điểm lửa, trả về trước và sau để game vẽ dải lửa ở màn kết
      if (typeof d.ma !== 'string' || !/^[a-z0-9:_-]{1,48}$/.test(d.ma) || !Number.isInteger(d.uy) || d.uy < 0) return { loi: 'sai' };
      const r = await rpc('bf_lua_chuyen', { p_phien: TK.phien, p_game: g.id, p_ma: d.ma, p_uy: Math.min(d.uy, 1000000), p_tt: d.tt && typeof d.tt === 'object' && !Array.isArray(d.tt) ? d.tt : {} });
      if (!luaHop(r.lua)) return r.loi ? r : { loi: 'sai' };
      datLua(r.lua, true, r.tuan);
      return { viec: Array.isArray(r.viec) ? r.viec.filter((v) => VIEC[v.ma]).map((v) => ({ ma: v.ma, ten: VIEC[v.ma][0], hinh: new URL(VIEC[v.ma][1], location.href).href, kn: Number(v.kn) || 0 })) : [], uy: r.uy, kn: r.kn, moi: r.moi, trung: r.trung, qua: r.truoc ? quaChoGame(r.truoc, r.lua) : [], truoc: r.truoc ? luaChoGame(r.truoc) : null, sau: luaChoGame(r.lua), hinh_moi: new URL('img/lua/moi.png', location.href).href };
    }
    if (d.lenh === 'lua_xem') { const r = await rpc('bf_lua', { p_phien: TK.phien }); if (!luaHop(r.lua)) return r.loi ? r : { loi: 'sai' }; datLua(r.lua, true, r.tuan); return luaChoGame(r.lua); }   // game cần số Lệnh Bài đã được cho
    if (d.lenh === 'tt_bao') {
      if (!cuaGame(d.ma) || typeof d.tien !== 'number' || !isFinite(d.tien)) return { loi: 'sai' };
      return rpc('bf_tt_bao', { p_phien: TK.phien, p_game: g.id, p_ma: d.ma, p_tien: Math.max(0, Math.min(1000000, Math.floor(d.tien))) });
    }
    if (d.lenh === 'tt_ds') { const r = await rpc('bf_thanh_tich', { p_phien: TK.phien, p_game: g.id }); return r.ds ? { ds: r.ds.map((x) => ({ ma: x.ma, ten: x.ten, mo_ta: x.mo_ta, can: x.can, tien: x.tien, xong: x.xong, kn: x.kn, vat_ten: x.vat_ten })) } : r; }
    if (d.lenh === 'kho_ds') {
      const r = await rpc('bf_kho', { p_phien: TK.phien, p_game: g.id }); if (!r.ds) return r;
      const dd = {}; for (const k of Object.keys(r.dang_dung || {})) dd[k.slice(k.indexOf('/') + 1)] = r.dang_dung[k];
      return { ds: r.ds.map((v) => ({ ma: v.ma, loai: v.loai, ten: v.ten, mo_ta: v.mo_ta, hiem: v.hiem, co: v.co })), dang_dung: dd };
    }
    if (d.lenh === 'kho_dung') {
      if (typeof d.cho !== 'string' || !/^[a-z0-9_]{1,24}$/.test(d.cho) || (d.vat !== null && !cuaGame(d.vat))) return { loi: 'sai' };
      const r = await rpc('bf_dung', { p_phien: TK.phien, p_game: g.id, p_cho: d.cho, p_vat: d.vat }); if (r.ok) TT.kho = null; return r;
    }
    if (d.lenh === 'diem_nop') {
      if (!cuaGame(d.bang)) return { loi: 'sai' };
      let chuoi; try { chuoi = JSON.stringify(d.nhat_ky); } catch (e) { return { loi: 'sai' }; }
      if (!chuoi || chuoi.length > 20000) return { loi: 'qua_lon' };
      const r = await cham({ op: 'nop', game: g.id, bang: d.bang, phien: TK.phien, nhat_ky: d.nhat_ky });
      for (const k of Object.keys(TT.bang)) if (k.startsWith(d.bang + '|')) delete TT.bang[k];
      return r;
    }
    if (d.lenh === 'diem_bang') {
      if (!cuaGame(d.bang)) return { loi: 'sai' };
      const r = await rpc('bf_bang_xem', { p_phien: TK.phien, p_bang: d.bang, p_ban: d.ban === true }); if (!r.ds) return r;
      return { ten: r.ten, don_vi: r.don_vi, ky: r.ky, toi: r.toi, ds: r.ds.map((x) => ({ id: x.ma, ten: x.ten, anh: x.anh ? new URL(anhAv(x.anh), location.href).href : '', khung: x.khung, cap: x.cap, hang: x.hang, diem: x.diem, toi: x.toi })) };
    }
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
    tay.addEventListener('pointerdown', (e) => { bat = { x: e.clientX, y: e.clientY, top: tay.offsetTop }; keo = false; tay.setPointerCapture(e.pointerId); });
    tay.addEventListener('pointermove', (e) => {
      if (!bat) return; const dy = gameXoay() ? bat.x - e.clientX : e.clientY - bat.y;   // lớp xoay 90°: "xuống" của lớp là sang trái trên máy
      if (Math.abs(dy) > 6) { keo = true; tay.classList.add('keo'); dongMenu(); }
      if (keo) { const h = $('choiLop').clientHeight; const t = Math.max(8, Math.min(h - 44, bat.top + dy)); tay.style.top = (100 * t / h) + '%'; }
    });
    tay.addEventListener('pointerup', () => { if (keo) luu.ghi('bf_tay', parseFloat(tay.style.top)); else moMenu(); bat = null; keo = false; tay.classList.remove('keo'); });
    tay.addEventListener('pointercancel', () => { bat = null; keo = false; tay.classList.remove('keo'); });
  }
  function moMenu() { const m = $('tayMenu'); if (!m.hidden) return dongMenu(); m.style.top = Math.min($('tay').offsetTop, $('choiLop').clientHeight - 160) + 'px'; m.hidden = false; }
  // Hướng màn: game báo đang tự xoay (máy cầm dọc, game chơi ngang) thì lớp của launcher trên game xoay theo; về sảnh thì sảnh đứng như thường
  const gameXoay = () => document.documentElement.classList.contains('game-xoay');
  function apXoay() { const x = !!(dangMo && dangMo.xoay && !$('choi').hidden); if (x !== gameXoay()) { document.documentElement.classList.toggle('game-xoay', x); dongMenu(); } }
  const doKhung = () => { const r = document.documentElement.style; r.setProperty('--lw', innerWidth + 'px'); r.setProperty('--lh', innerHeight + 'px'); };
  addEventListener('resize', doKhung); doKhung();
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
    const k = kieu || (TK.cau.email ? 'email' : 'ma'), khach = TK.nguoi && TK.nguoi.khach;
    const tabs = !TK.cau.email ? '' : '<div class="chon-hai"><button type="button" data-h="dn-email"' + (k === 'email' ? ' class="dang"' : '') + '>Email</button><button type="button" data-h="dn-ma"' + (k === 'ma' ? ' class="dang"' : '') + '>Mã đăng nhập</button></div>';
    const canh = khach ? '<p class="mo">Tài khoản khách đang dùng trên máy này sẽ được thay bằng tài khoản bạn đăng nhập.</p>' : '';
    const than = k === 'email' ? '<p class="mo">Nhập email, Bloodflame gửi mã 6 số để vào tài khoản. Không cần mật khẩu.</p><input class="o-nhap" id="dnEmail" type="email" inputmode="email" autocomplete="email" placeholder="email của bạn" value="' + esc(emailDang) + '"><button class="nut" type="button" data-h="email-gui">Gửi mã</button>'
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
  let emailHen = 0;
  async function emailGui(nut, lienKet, lai) {
    const e = lai ? emailDang : ($('dnEmail').value || '').trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return ($('dnLoi').textContent = 'Email chưa đúng.');
    dangLam(nut, true); const r = await dn('email_gui', { email: e }); dangLam(nut, false);
    if (!r.ok) return ($('dnLoi').textContent = loiChu(r.loi));
    emailDang = e;
    hop('<h3 id="hopTieuDe">Nhập mã trong thư</h3><p>Bloodflame vừa gửi mã 6 số tới <b>' + esc(e) + '</b>. Mã dùng được 10 phút. Không thấy thư thì xem thư mục Spam hoặc Quảng cáo.</p><input class="o-nhap" id="dnMaEmail" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 số"><button class="nut" type="button" data-h="email-xac">' + (lienKet ? 'Giữ tài khoản bằng email này' : 'Đăng nhập') + '</button>'
      + '<div class="hang-nut"><button class="nut-chu" type="button" data-h="email-lai" id="emLai" disabled>Gửi lại mã</button><button class="nut-chu" type="button" data-h="email-doi">Đổi email</button></div><p class="loi" id="dnLoi"></p>');
    if (lai) $('dnLoi').textContent = 'Đã gửi mã mới.';
    clearTimeout(emailHen); emailHen = setTimeout(() => { const b = $('emLai'); if (b) b.disabled = false; }, 30000);
    try { $('dnMaEmail').focus(); } catch (e2) { /* */ }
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
    const tai = $('ltGNut');   // đang đứng ở hộp đăng nhập của mục Lồng tiếng
    await doiPhien(moi, r.nguoi); dongHop(); bao(r.dang_nhap ? 'Đã vào tài khoản ' + r.nguoi.ten : 'Đã giữ tài khoản bằng Google');
    if (tai && LT) LT.sauGoogle();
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

  // ----- Kết bạn, rủ chơi -----
  async function timBan() {
    const o = $('oTimBan'), ma = (o.value || '').replace(/\D/g, '');
    const dat = (h) => { XH.kqTim = h; const k = $('kqTim'); if (k) k.innerHTML = h; };
    if (ma.length !== 8) { dat('<p class="loi">ID gồm 8 số.</p>'); return; }
    dat('<p class="mo">Đang tìm…</p>');
    const r = await rpc('bf_tim', { p_phien: TK.phien, p_ma: ma });
    if (!r.nguoi) { dat('<p class="loi">' + esc(r.loi === 'khong_thay' ? 'Không có ai mang ID này.' : loiChu(r.loi)) + '</p>'); return; }
    const x = r.nguoi, q = r.quan_he;
    const nut = q === 'chinh_minh' ? '<span class="mo">Đây là bạn</span>' : q === 'ban' ? '<span class="huy giu">' + ic('dung') + 'Đã là bạn</span>'
      : q === 'da_gui' ? '<span class="mo">Đã gửi lời mời</span>' : q === 'cho_toi_nhan' ? '<button class="nut nho" type="button" data-l="kb-nhan" data-ma="' + esc(x.ma) + '">Nhận lời</button>'
      : '<button class="nut nho" type="button" data-l="kb-gui" data-ma="' + esc(x.ma) + '">' + ic('them') + 'Kết bạn</button>';
    dat('<div class="ds-ban"><div class="dong">' + avTag(x) + '<span><b>' + esc(x.ten) + '</b><small>ID ' + esc(x.ma) + '</small></span>' + nut + '</div></div>');
  }
  async function kbGui(ma) {
    const r = await rpc('bf_kb_gui', { p_phien: TK.phien, p_ma: ma });
    if (r.loi) return bao(loiChu(r.loi));
    goCua();
    bao(r.quan_he === 'ban' ? 'Hai bạn đã là bạn bè' : 'Đã gửi lời mời kết bạn'); await xhBan(); if ($('oTimBan') && $('oTimBan').value) timBan();
  }
  async function kbTra(ma, nhan) {
    const r = await rpc('bf_kb_tra', { p_phien: TK.phien, p_ma: ma, p_nhan: nhan });
    if (r.loi && r.loi !== 'khong_co_loi_moi') return bao(loiChu(r.loi));
    bao(nhan ? 'Đã thành bạn bè' : 'Đã bỏ lời mời'); await xhBan(); xhThu();
  }
  async function kbHuy(ma) {
    const x = XH.ban.find((y) => y.ma === ma);
    if (x && x.trang === 'ban' && !confirmHuy) { confirmHuy = ma; return hop('<h3 id="hopTieuDe">Huỷ kết bạn với ' + esc(x.ten) + '?</h3><p>Hai bạn sẽ không thấy nhau online và không mời nhau vào game được nữa.</p><button class="nut" type="button" data-h="kb-huy">Huỷ kết bạn</button><button class="nut phu" type="button" data-h="dong">Thôi</button>'); }
    confirmHuy = null; dongHop();
    const r = await rpc('bf_kb_huy', { p_phien: TK.phien, p_ma: ma }); if (r.loi) return bao(loiChu(r.loi));
    bao(x && x.trang === 'ban' ? 'Đã huỷ kết bạn' : 'Đã rút lời mời'); xhBan();
  }
  let confirmHuy = null;
  async function ruChoi(ma) {
    const x = XH.ban.find((y) => y.ma === ma); if (!x) return;
    const ds = DS.game.filter((g) => !g.sap);
    if (ds.length > 1 && !ruGame) return hop('<h3 id="hopTieuDe">Rủ ' + esc(x.ten) + ' chơi game nào?</h3>' + ds.map((g) => '<button class="nut phu" type="button" data-h="ru-game" data-id="' + esc(g.id) + '" data-ma="' + esc(ma) + '">' + esc(g.ten) + '</button>').join(''));
    const g = gameTheoId(ruGame) || ds[0]; ruGame = null; dongHop();
    const r = await rpc('bf_moi', { p_phien: TK.phien, p_ma_ban: ma, p_game: g.id, p_tham: {} }); if (r.ok) goCua();
    bao(r.ok ? 'Đã rủ ' + x.ten + ' chơi ' + g.ten : loiChu(r.loi));
  }
  let ruGame = null;

  // Ngăn thông báo: lời mời, bạn bè, tin cập nhật
  function veNgan() {
    const doc = new Set(luu.doc(DOC, [])), cho = new Set(XH.ban.filter((x) => x.trang === 'cho_toi_nhan').map((x) => x.ma));
    $('dsThu').innerHTML = XH.thu.map((t) => {
      const tu = t.tu || { ten: 'Bloodflame', ma: '' }, moi = !t.doc ? ' class="moi"' : '';
      const dau = '<span class="av" style="width:32px;height:32px;font-size:15px">' + avHtml(tu) + '</span><span><small>' + esc(ngay(t.tao)) + '</small>';
      if (t.loai === 'ket_ban') return '<li' + moi + '>' + dau + '<b>' + esc(tu.ten) + '</b> (ID ' + esc(tu.ma) + ') muốn kết bạn' + (cho.has(tu.ma) ? '<span class="hanh"><button class="nut nho" type="button" data-l="kb-nhan" data-ma="' + esc(tu.ma) + '">Nhận</button><button class="nut nho phu" type="button" data-l="kb-bo" data-ma="' + esc(tu.ma) + '">Bỏ</button></span>' : '') + '</span></li>';
      if (t.loai === 'nhan_ban') return '<li' + moi + '>' + dau + '<b>' + esc(tu.ten) + '</b> đã nhận lời kết bạn</span></li>';
      if (t.loai === 'moi_choi') { const g = gameTheoId(t.noi_dung.game), th = thamSach(t.noi_dung.tham); return '<li' + moi + '>' + dau + '<b>' + esc(tu.ten) + '</b> mời bạn chơi ' + esc(g ? g.ten : t.noi_dung.game) + (nhanBan(th) ? ' · ' + esc(nhanBan(th)) : '') + (g ? '<span class="hanh"><button class="nut nho" type="button" data-l="moi-vao" data-id="' + esc(t.id) + '">Vào ngay</button></span>' : '') + '</span></li>'; }
      if (t.loai === 'he_thong') { const nd = t.noi_dung || {}; return '<li' + moi + '><span class="tb-ic nho">' + ic(nd.tt ? 'cup' : nd.vat ? 'qua' : 'chuong') + '</span><span><small>' + esc(ngay(t.tao)) + '</small>' + esc(nd.chu || '') + '</span></li>'; }
      return '<li' + moi + '>' + dau + esc((t.noi_dung && t.noi_dung.chu) || '') + '</span></li>';
    }).join('') || '<li class="mo">Chưa có thư nào.</li>';
    $('dsTin').innerHTML = (DS.tin || []).map((t) => dongTin(t, !doc.has(khoaTin(t)))).join('') || '<li>Chưa có tin.</li>';
  }
  $('nganTin').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    if (b.dataset.l === 'moi-vao') vaoMoi(XH.thu.find((t) => String(t.id) === b.dataset.id));
    else if (b.dataset.l === 'kb-nhan' || b.dataset.l === 'kb-bo') kbTra(b.dataset.ma, b.dataset.l === 'kb-nhan').then(veNgan);
  });

  // ----- Bấm trong trang và trong hộp thoại -----
  $('trang').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    const l = b.dataset.l, id = b.dataset.id;
    if (l === 'choi') { e.preventDefault(); e.stopPropagation(); moGame(id); }
    else if (l === 'trang') { if (e.target.closest('[data-l="choi"]')) return; e.preventDefault(); location.hash = '#g-' + id; }
    else if (l === 'anh' || l === 'phim') {   // trang game: đổi giữa các phim và ảnh
      const v = $('phimChinh'), i = $('anhChinh'), p = l === 'phim';
      if (!p) i.src = b.dataset.src;
      if (p && v.getAttribute('src') !== b.dataset.src) { v.poster = b.dataset.bia; v.src = b.dataset.src; v.setAttribute('aria-label', b.dataset.ten + ' ' + (gameTheoId(tuyen().id) || {}).ten); }
      if (v) { v.hidden = !p; i.hidden = p; if (p) v.play().catch(() => {}); else v.pause(); }
      b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('dang', x === b)); }
    else if (l === 'them-tv') { tvThem(id, false); bao('Đã thêm vào thư viện'); veTrang(); }
    else if (l === 'mong') { const m = new Set(luu.doc(MONG, [])); m.has(id) ? m.delete(id) : m.add(id); luu.ghi(MONG, [...m]); bao(m.has(id) ? 'Bloodflame sẽ báo khi game lên' : 'Đã bỏ báo'); veTrang(); }
    else if (l === 'tv-chon') { tvChon = id; veTrang(); }
    else if (l === 'chep-id') chep(TK.nguoi ? TK.nguoi.ma : '', 'Đã chép ID');
    else if (l === 'sua-ten') suaTen();
    else if (l === 'luu-ten') luuTen();
    else if (l === 'huy-ten') veTrang();
    else if (l === 'chon-anh') hopAnh();
    else if (l === 'tao-ma') { confirmHop = false; taoMa(); }
    else if (l === 'dang-nhap') { emailLienKet = false; hopDangNhap(); }
    else if (l === 'email') { hopDangNhap('email'); emailLienKet = true; }
    else if (l === 'an-giu') { luu.ghi(AN_GIU, Date.now() + 3 * 864e5); veTrang(); }
    else if (l === 'thoat') hopThoat();
    else if (l === 'xoa') hopXoa();
    else if (l === 'cai') caiApp();
    else if (l === 'moi-ban') moiBan();
    else if (l === 'tim-ban') timBan();
    else if (l === 'kb-gui') kbGui(b.dataset.ma);
    else if (l === 'kb-nhan' || l === 'kb-bo') kbTra(b.dataset.ma, l === 'kb-nhan');
    else if (l === 'kb-huy') kbHuy(b.dataset.ma);
    else if (l === 'ru-choi') ruChoi(b.dataset.ma);
    else if (l === 'hs-tab') { TT.hsTab = id; veTrang(); }
    else if (l === 'lua-tab') { TT.luaTab = id; TT.luaXem = null; if (id === 'cua') TT.cua = null; veTrang(); }
    else if (l === 'lua-ve') { TT.hsTab = 'tong'; TT.luaTab = 'lua'; }
    else if (l === 'lua-cua') { TT.hsTab = 'tong'; TT.luaTab = 'cua'; TT.cua = null; }
    else if (l === 'lua-xem') { TT.luaXem = Number(id); veTrang(); }
    else if (l === 'qua-cua') quaCua(id, b);
    else if (l === 'deo-lua') deoLua(id);
    else if (l === 'khung') { if (b.getAttribute('aria-disabled') !== 'true') deoKhung(id || null); }
    else if (l === 'bang-loai') { TT.ban[id] = b.dataset.ban === '1'; veTrang(); }
    else if (l === 'bat-day') batDay(b);
    else if (l === 'tat-day') tatDay();
    else if (l === 'day-loai') doiLoaiDay(id);
    else if (l === 'qt-moi') { QT.so = null; veTrang(); qtNap(); }
    else if (l === 'qt-tin') qtTin(b);
    else if (l === 'qt-game') qtGame(id, b.dataset.tat === '1');
    else if (l === 'qt-day') qtDay(id);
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
    else if (h === 'email-lai') emailGui(b, emailLienKet, true);
    else if (h === 'email-doi') hopDangNhap('email');
    else if (h === 'anh') datAnh(b.dataset.ma);
    else if (h === 'thoat') thoat();
    else if (h === 'xoa') xoa(b);
    else if (h === 'kb-huy') kbHuy(confirmHuy);
    else if (h === 'ru-game') { ruGame = b.dataset.id; ruChoi(b.dataset.ma); }
    else if (h === 'qt-tin') qtTinGui(b);
  });
  $('hopNd').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const map = { dnMa: 'ma-vao', dnEmail: 'email-gui', dnMaEmail: 'email-xac', oXoa: 'xoa' }, h = map[e.target.id];
    if (h) { e.preventDefault(); const b = $('hopNd').querySelector('[data-h="' + h + '"]'); if (b) b.click(); }
  });
  $('dmVe').addEventListener('click', () => dangMo && moGame(dangMo.g.id));
  $('dmDong').addEventListener('click', () => dongGame());

  // ----- Thông báo, tìm kiếm -----
  $('nutChuong').addEventListener('click', async () => {
    veNgan(); $('nganTin').hidden = false; $('nganDong').focus();
    luu.ghi(DOC, (DS.tin || []).map(khoaTin));
    if (XH.chua_doc && TK.phien) { await rpc('bf_thu_doc', { p_phien: TK.phien }); XH.thu.forEach((t) => { if (!t.doc && t.loai !== 'moi_choi') t.doc = 1; }); XH.chua_doc = XH.thu.filter((t) => !t.doc).length; }
    veChamTin();
  });
  $('nganDong').addEventListener('click', () => { $('nganTin').hidden = true; });
  $('tim').addEventListener('input', () => {
    const q = boDau($('tim').value.trim()), kq = $('timKq');
    if (!q) { kq.hidden = true; return; }
    const ds = tatCa().filter((g) => boDau(g.ten + ' ' + g.loai + ' ' + (g.the || []).join(' ')).includes(q));
    const lt = LT ? LT.timKq(q, boDau) : '';
    kq.innerHTML = ds.length || lt ? ds.map((g) => '<a href="#g-' + esc(g.id) + '"><img src="' + esc(g.icon) + '" alt=""><span><b>' + esc(g.ten) + '</b><br><small class="mo">' + (g.sap ? 'Sắp có' : 'Miễn phí') + '</small></span></a>').join('') + lt : '<p class="mo">Không thấy game nào.</p>';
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
  // Lấy thẳng tệp mới từ mạng rồi mới tải lại: GitHub Pages cho trình duyệt giữ tệp cũ 10 phút, chỉ tải lại suông thì vẫn ra bản cũ
  $('banTai').addEventListener('click', async () => {
    const b = $('banTai'); if (b.disabled) return; b.disabled = true; b.textContent = 'Đang tải…';
    const tep = [location.href.split('#')[0], 'games.json'].concat([...document.querySelectorAll('script[src], link[rel="stylesheet"]')].map((x) => x.src || x.href).filter((x) => x.startsWith(location.origin + '/')));
    await Promise.race([Promise.allSettled(tep.map((x) => fetch(x, { cache: 'reload' }).then((r) => r.arrayBuffer()))), new Promise((x) => setTimeout(x, 8000))]);
    location.reload();
  });
  $('banSau').addEventListener('click', () => { banBo = true; $('banMoi').hidden = true; });
  luu.xoa('bf_khach');   // khách tạm của bản 0.1, giờ đã có tài khoản thật trên máy chủ
  veTk(); veTrang();
  napDanhSach().then(() => {
    const q = new URLSearchParams(location.search), mo = q.get('mo');
    if (mo && gameTheoId(mo)) { q.delete('mo'); history.replaceState(null, '', location.pathname + '#kham-pha'); moGame(mo, [...q.entries()]); }
    else theoDiaChi();
    tkKhoiDong(); chNap(); setTimeout(banKiem, 5000);
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { /* không có cũng chạy */ });
  window.__BF = { xh: () => ({ ban: XH.ban, thu: XH.thu, chua_doc: XH.chua_doc, cho_nhan: XH.cho_nhan, ws: !!(XH.ws && XH.ws.readyState === 1) }), moGame, veSanh, dongGame, ds: () => DS, dangMo: () => dangMo && dangMo.g.id, tt: () => ({ lua: TT.lua, ds: TT.ds, kho: TT.kho, bang: TT.bang }), tk: () => ({ phien: TK.phien, nguoi: TK.nguoi, cau: TK.cau, tt: TK.tt }), ch: () => CH.tat, qt: () => ({ so: QT.so, loi: QT.loi }), day: () => ({ ho_tro: DAY.ho_tro, co: !!DAY.dk, loai: DAY.loai, loi: DAY.loi }), banKiem, BAN };
}
