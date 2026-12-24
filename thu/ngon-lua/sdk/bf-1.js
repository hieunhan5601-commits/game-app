/* Bộ nối Bloodflame, phiên 1 (launcher đợt 2, 12/12/2026; tài liệu: docs/BO_NOI.md của kho bloodflame-launcher).
 * Game nhúng một dòng:  <script src="https://game.bloodflame.app/sdk/bf-1.js"></script>
 * Rồi dùng window.BF:
 *   await BF.san()                     → { trong_launcher, nguoi }   nguoi: { id, ten, anh, khach } hoặc null
 *   await BF.luu.doc('chinh')          → { du_lieu, ban, thay, nguon } hoặc null   (du_lieu là chuỗi, game tự JSON.parse)
 *   await BF.luu.ghi(chuoi, { khe })   → { ok, ban, cho } hoặc { loi: 'xung_dot', may_chu: {...}, may: {...} }
 *   BF.luu.giu_may_chu('chinh')        → bỏ bản máy này, nhận bản trên máy chủ (sau xung_dot)
 *   BF.luu.giu_may('chinh')            → ghi đè bản máy này lên máy chủ (sau xung_dot)
 *   BF.khi('nguoi' | 'xung_dot' | 'trang_thai', hàm)
 *   BF.ve_sanh()                       → về sảnh Bloodflame (chỉ khi đang trong launcher)
 *   await BF.moi_ban({ phong: 'ABCD' }) → launcher mở danh sách bạn bè để mời; bạn nhận lời là mở game này kèm ?phong=ABCD
 *                                        → { da_moi } hoặc { huy } hoặc { loi }. Tham số: tối đa 5 khoá chữ thường, giá trị ≤ 64 ký tự
 * Đợt 4 (kho và tiến trình). Mã thành tích, bảng hạng, đồ của game luôn bắt đầu bằng "<mã game>:" (ví dụ thu-mong:lua_100):
 *   BF.thanh_tich.bao('thu-mong:lua_100', 57) → báo tiến độ (chỉ tăng, không lùi); bộ nối gộp, gửi mức cao nhất mỗi 1,5 giây
 *   await BF.thanh_tich.ds()           → [{ ma, ten, mo_ta, can, tien, xong, kn, vat_ten }]
 *   await BF.kho.ds()                  → { ds: [{ ma, ten, mo_ta, hiem, co }], dang_dung: { <chỗ>: <mã đồ> } }
 *   await BF.kho.dung('lua', 'thu-mong:lua_xanh') → lắp đồ đã có vào một chỗ của game; null để bỏ
 *   await BF.diem.nop('thu-mong:10s', nhat_ky)    → máy chủ chấm lại nhật ký ván rồi ghi → { diem, tot_nhat, hang, ky } hoặc { loi }
 *   await BF.diem.bang('thu-mong:10s', { ban })   → { ten, don_vi, ky, ds: [{ id, ten, anh, khung, cap, hang, diem, toi }], toi }
 *   Game không gửi con số điểm: gửi nhật ký ván (mỗi bảng có hàm chấm riêng ở máy chủ, xem docs/BO_NOI.md mục 7).
 * Lửa người chơi (L-34, 24/12):
 *   await BF.lua.chuyen({ ma, uy, tt }) → báo một chuyến đã xong; ma: mã riêng của chuyến (chữ thường, số, : _ -), gửi lại không tính hai lần;
 *                                        uy: Uy Danh của chuyến; tt: { ai, buoc, trum, thang, ng, dt, k, vb, tran, chung, gh, phe }
 *                                        → { uy, kn, moi, trung, truoc, sau } (truoc, sau: { ten, mau, hinh, cap, kn, can, dung, du, du_toi }) hoặc { loi }
 *                                        Mất mạng: bộ nối giữ lại trên máy, có mạng tự gửi, trả { cho: true }
 * Đợt 5: lỗi JavaScript của game (error, unhandledrejection) tự chuyển lên nhật ký lỗi của launcher khi chạy trong launcher.
 * Ngoài launcher (mở thẳng địa chỉ game): mọi hàm vẫn chạy, chỉ lưu trên máy này. Mất mạng: lưu trên máy, có mạng lại tự gửi lên.
 * 13/12: bản sao trên máy tách theo tài khoản (bf_luu1_<ID>_<khe>): hai người dùng chung một máy không thấy bản lưu của nhau.
 *   Đổi tài khoản trong lúc game đang mở: bộ nối phát 'nguoi', game nên tải lại để đọc bản lưu của tài khoản mới.
 * Không bao giờ thấy khoá đăng nhập: launcher giữ khoá và tự gọi máy chủ thay game, chỉ cho game đọc ghi ngăn của chính nó. */
(function () {
  'use strict';
  if (window.BF) return;
  var LAUNCHER = ['https://game.bloodflame.app', 'http://localhost:4371', 'http://127.0.0.1:4371', 'http://localhost:4372', 'http://127.0.0.1:4372'];
  var trongKhung = window.parent !== window;
  var nguonLc = null, nguoi = null, mangLc = true, so = 0;
  var cho = {}, nghe = {};
  var trangThai = trongKhung ? 'dang_noi' : 'ngoai_launcher';

  function phat(ten, d) { (nghe[ten] || []).forEach(function (f) { try { f(d); } catch (e) { /* lỗi của game, bỏ qua */ } }); }
  function datTrangThai(t) { if (t !== trangThai) { trangThai = t; phat('trang_thai', t); } }
  function doc(k) { try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function ghi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var tienTo = function () { return 'bf_luu1_' + (nguoi && nguoi.id ? nguoi.id + '_' : ''); };
  var guong = function (khe) { return tienTo() + khe; };   // bản sao trên máy, riêng từng tài khoản: { du_lieu, ban (bản máy chủ đã xác nhận), thay, cho (chưa gửi được) }
  function khe_(k) { return typeof k === 'string' && /^[a-z0-9_-]{1,24}$/.test(k) ? k : 'chinh'; }

  var giai = null, daSan = false;
  var sanSang = new Promise(function (ok) {
    if (!trongKhung) { daSan = true; ok(); return; }
    giai = ok;
    try { window.parent.postMessage({ bf: 'hoi_nguoi' }, '*'); } catch (e) { /* bỏ qua */ }
    setTimeout(function () { if (giai) { giai = null; daSan = true; datTrangThai('ngoai_launcher'); ok(); } }, 2500);
  });
  window.addEventListener('message', function (e) {
    if (!trongKhung || e.source !== window.parent || LAUNCHER.indexOf(e.origin) < 0) return;
    var d = e.data || {};
    if (d.bf === 'chao') {
      var dau = !nguonLc; nguonLc = e.origin; var cu = nguoi && nguoi.id; nguoi = d.nguoi || null; mangLc = d.mang !== false;
      datTrangThai(mangLc ? 'trong_launcher' : 'mat_mang');
      if (giai) { var g = giai; giai = null; daSan = true; g(); }
      if (!dau && (nguoi && nguoi.id) !== cu) phat('nguoi', nguoi);
      guiCho();
    } else if (d.bf === 'dap' && cho[d.id]) { var c = cho[d.id]; delete cho[d.id]; c(d.kq || { loi: 'sai' }); }
  });
  function hoi(lenh, a, ms) {
    return sanSang.then(function () {
      if (!nguonLc) return { loi: 'ngoai_launcher' };
      return new Promise(function (ok) {
        var id = ++so; cho[id] = ok;
        var m = { bf: 'hoi', v: 1, id: id, lenh: lenh }; for (var k in a) m[k] = a[k];
        window.parent.postMessage(m, nguonLc);
        setTimeout(function () { if (cho[id]) { delete cho[id]; ok({ loi: 'mang' }); } }, ms || 20000);
      });
    });
  }

  function luuDoc(k) {
    var khe = khe_(k), g = null;
    return sanSang.then(function () { g = doc(guong(khe)); return hoi('luu_doc', { khe: khe }); }).then(function (r) {
      if (r.co) {
        if (g && g.cho && g.ban === r.ban) { guiCho(); return { du_lieu: g.du_lieu, ban: g.ban, thay: g.thay, nguon: 'may', cho: true }; }   // máy này có bản mới hơn chưa gửi
        if (g && g.cho && g.ban !== r.ban) { var xd = { khe: khe, may_chu: { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay }, may: { du_lieu: g.du_lieu, thay: g.thay } }; phat('xung_dot', xd); return { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay, nguon: 'may_chu', xung_dot: xd }; }
        ghi(guong(khe), { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay, cho: false });
        datTrangThai('trong_launcher');
        return { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay, nguon: 'may_chu' };
      }
      if (r.co === false) { if (g && g.cho) guiCho(); return g ? { du_lieu: g.du_lieu, ban: g.ban || 0, thay: g.thay, nguon: 'may', cho: !!g.cho } : null; }
      if (r.loi === 'mang') datTrangThai('mat_mang');
      return g ? { du_lieu: g.du_lieu, ban: g.ban || 0, thay: g.thay, nguon: 'may', cho: !!g.cho } : null;
    });
  }
  function luuGhi(chuoi, tuy) {
    if (!daSan) return sanSang.then(function () { return luuGhi(chuoi, tuy); });   // chưa biết tài khoản: chờ launcher chào (tối đa 2,5 giây)
    tuy = tuy || {}; var khe = khe_(tuy.khe);
    if (typeof chuoi !== 'string') return Promise.resolve({ loi: 'sai', chu: 'BF.luu.ghi nhận chuỗi; dùng JSON.stringify' });
    var g = doc(guong(khe)) || { ban: 0 };
    var moi = { du_lieu: chuoi, ban: g.ban || 0, thay: new Date().toISOString(), cho: true };
    if (!ghi(guong(khe), moi)) return Promise.resolve({ loi: 'may_day' });
    return hoi('luu_ghi', { khe: khe, du_lieu: chuoi, ban_cu: moi.ban, ep: tuy.ep === true }).then(function (r) {
      if (!r.loi && r.ban) { var g2 = doc(guong(khe)); if (g2 && g2.du_lieu === chuoi) ghi(guong(khe), { du_lieu: chuoi, ban: r.ban, thay: r.thay, cho: false }); datTrangThai('trong_launcher'); return { ok: true, ban: r.ban }; }
      if (r.loi === 'xung_dot' && r.du_lieu === chuoi) { ghi(guong(khe), { du_lieu: chuoi, ban: r.ban, thay: r.thay, cho: false }); datTrangThai('trong_launcher'); return { ok: true, ban: r.ban }; }
      if (r.loi === 'xung_dot') { var xd = { khe: khe, may_chu: { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay }, may: { du_lieu: chuoi, thay: moi.thay } }; phat('xung_dot', xd); return { loi: 'xung_dot', may_chu: xd.may_chu, may: xd.may }; }
      if (r.loi === 'ngoai_launcher') return { ok: true, chi_tren_may: true };
      if (r.loi === 'mang' || r.loi === 'may_chu') { datTrangThai('mat_mang'); henGui(); return { ok: true, cho: true }; }
      return { loi: r.loi || 'sai' };
    });
  }
  // Lửa người chơi: chuyến chưa gửi được nằm trong hàng chờ của tài khoản, tối đa 20 chuyến
  var luaKhoa = function () { return 'bf_lua_cho_' + nguoi.id; };
  function luaDs() { var d = doc(luaKhoa()); return Array.isArray(d) ? d : []; }
  function luaGui(x) {
    var khoa = luaKhoa();
    return hoi('lua_chuyen', { ma: x.ma, uy: x.uy, tt: x.tt }).then(function (r) {
      if (['mang', 'may_chu', 'dong', 'chua_tai_khoan', 'het_phien'].indexOf(r.loi) >= 0) { henGui(); return { cho: true, loi: r.loi }; }
      var d = doc(khoa); ghi(khoa, (Array.isArray(d) ? d : []).filter(function (y) { return y.ma !== x.ma; }));
      return r;
    });
  }
  function luaChuyen(x) {
    return sanSang.then(function () {
      if (!nguonLc) return { loi: 'ngoai_launcher' };
      if (!nguoi || !nguoi.id) return { loi: 'chua_tai_khoan' };
      if (!x || typeof x.ma !== 'string' || !(x.uy >= 0)) return { loi: 'sai' };
      var c = { ma: x.ma, uy: Math.floor(x.uy), tt: x.tt || {} };
      ghi(luaKhoa(), luaDs().filter(function (y) { return y.ma !== c.ma; }).concat([c]).slice(-20));
      return luaGui(c);
    });
  }
  var hen = null, dangGui = {};
  function henGui() { if (!hen) hen = setTimeout(function () { hen = null; guiCho(); }, 30000); }
  function guiCho() {   // gửi các bản lưu còn chờ (mất mạng lúc ghi); máy khác đã ghi trước thì báo xung_dot cho game chọn
    if (!nguonLc || !nguoi || !nguoi.id) return;
    luaDs().reduce(function (truoc, x) { return truoc.then(function () { return luaGui(x); }); }, Promise.resolve());
    var tt = tienTo(), ds = [];
    for (var i = 0; i < localStorage.length; i++) { var k0 = localStorage.key(i); if (k0 && k0.indexOf(tt) === 0 && khe_(k0.slice(tt.length)) === k0.slice(tt.length)) ds.push(k0); }
    for (var j = 0; j < ds.length; j++) {
      var k = ds[j];
      (function (khe, g) {
        if (!g || !g.cho || g.xung || dangGui[khe]) return;
        dangGui[khe] = true;
        hoi('luu_ghi', { khe: khe, du_lieu: g.du_lieu, ban_cu: g.ban || 0 }).then(function (r) {
          dangGui[khe] = false;
          if (r.loi === 'xung_dot' && r.du_lieu === g.du_lieu) r = { ban: r.ban, thay: r.thay };
          if (!r.loi && r.ban) { var g2 = doc(guong(khe)); if (g2 && g2.du_lieu === g.du_lieu) ghi(guong(khe), { du_lieu: g.du_lieu, ban: r.ban, thay: r.thay, cho: false }); datTrangThai('trong_launcher'); phat('da_gui', { khe: khe, ban: r.ban }); }
          else if (r.loi === 'xung_dot') { g.xung = true; ghi(guong(khe), g); phat('xung_dot', { khe: khe, may_chu: { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay }, may: { du_lieu: g.du_lieu, thay: g.thay } }); }
          else if (r.loi === 'mang' || r.loi === 'may_chu') { datTrangThai('mat_mang'); henGui(); }
        });
      })(k.slice(tt.length), doc(k));
    }
  }
  window.addEventListener('online', guiCho);

  // Lỗi của game: trong launcher thì chuyển lên để vào nhật ký lỗi chung (không gắn tài khoản), mỗi lần mở tối đa 10 lỗi
  var loiDa = 0;
  function baoLoi(chu, cho) {
    if (!nguonLc || !chu || loiDa >= 10 || /^Script error\.?$/.test(String(chu))) return;
    loiDa++;
    try { window.parent.postMessage({ bf: 'loi', chu: String(chu).slice(0, 300), cho: String(cho || '').slice(0, 600) }, nguonLc); } catch (e) { /* bỏ qua */ }
  }
  if (trongKhung) {
    window.addEventListener('error', function (e) { baoLoi(e.message, (e.filename || '') + ':' + e.lineno + ':' + e.colno + (e.error && e.error.stack ? '\n' + e.error.stack : '')); });
    window.addEventListener('unhandledrejection', function (e) { var r = e.reason; baoLoi(r && r.message ? r.message : String(r), r && r.stack ? r.stack : ''); });
  }

  // Thành tích: gộp các lần báo trong 1,5 giây, mỗi thành tích chỉ gửi mức cao nhất (máy chủ cũng chỉ nhận mức tăng)
  var ttCho = {}, ttDoi = [], ttHen = null;
  function ttBao(ma, tien) {
    if (typeof ma !== 'string' || typeof tien !== 'number' || !isFinite(tien)) return Promise.resolve({ loi: 'sai' });
    ttCho[ma] = Math.max(ttCho[ma] || 0, Math.max(0, Math.floor(tien)));
    return new Promise(function (ok) { ttDoi.push([ma, ok]); if (!ttHen) ttHen = setTimeout(ttGui, 1500); });
  }
  function ttGui() {
    ttHen = null; var ds = ttCho, doi = ttDoi; ttCho = {}; ttDoi = [];
    Promise.all(Object.keys(ds).map(function (ma) { return hoi('tt_bao', { ma: ma, tien: ds[ma] }).then(function (r) { return [ma, r]; }); }))
      .then(function (kq) { var o = {}; kq.forEach(function (x) { o[x[0]] = x[1]; }); doi.forEach(function (x) { x[1](o[x[0]] || { loi: 'sai' }); }); });
  }

  window.BF = {
    phien: 1,
    san: function () { return sanSang.then(function () { return { trong_launcher: !!nguonLc, nguoi: nguoi }; }); },
    nguoi: function () { return nguoi; },
    trang_thai: function () { return trangThai; },
    khi: function (ten, f) { (nghe[ten] = nghe[ten] || []).push(f); },
    ve_sanh: function () { if (nguonLc) window.parent.postMessage({ bf: 've_sanh' }, nguonLc); },
    moi_ban: function (tham) { return hoi('moi_ban', { tham: tham || {} }, 600000); },
    thanh_tich: {
      bao: ttBao,
      ds: function () { return hoi('tt_ds', {}).then(function (r) { return r.ds || []; }); },
    },
    kho: {
      ds: function () { return hoi('kho_ds', {}); },
      dung: function (cho_, vat) { return hoi('kho_dung', { cho: cho_, vat: vat == null ? null : vat }); },
    },
    diem: {
      nop: function (bang, nhat_ky) { return hoi('diem_nop', { bang: bang, nhat_ky: nhat_ky }, 30000); },
      bang: function (bang, tuy) { return hoi('diem_bang', { bang: bang, ban: !!(tuy && tuy.ban) }); },
    },
    lua: { chuyen: luaChuyen, xem: function () { return hoi('lua_xem', {}); } },
    luu: {
      doc: luuDoc,
      ghi: luuGhi,
      ds: function () { return hoi('luu_ds', {}).then(function (r) { return r.ds || []; }); },
      giu_may_chu: function (k) {   // nhận bản trên máy chủ, bỏ bản máy này
        var khe = khe_(k);
        return hoi('luu_doc', { khe: khe }).then(function (r) { if (r.co) { ghi(guong(khe), { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay, cho: false }); return { du_lieu: r.du_lieu, ban: r.ban, thay: r.thay, nguon: 'may_chu' }; } return null; });
      },
      giu_may: function (k) {   // ghi đè bản máy này lên máy chủ
        return sanSang.then(function () { var khe = khe_(k), g = doc(guong(khe)); if (!g) return null; return luuGhi(g.du_lieu, { khe: khe, ep: true }); });
      },
    },
  };
})();
