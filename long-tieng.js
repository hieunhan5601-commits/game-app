'use strict';
/* Launcher · mục Lồng tiếng: danh sách (#long-tieng), trang từng bản (#lt-<mã>, #lt-<mã>/mo-ta|luu-y|cach-cai|danh-gia|ung-ho, từng cách cài: #lt-<mã>/cai-mtp...), sổ lỗi của nhóm (#lt-nhom, chỉ tài khoản chủ), bảng vote game muốn lồng tiếng (#lt-vote, nằm trong trang danh sách).
   Nạp trước app.js. app.js gọi window.LongTieng({...}) một lần để đưa đồ dùng chung vào, rồi gọi ve() mỗi lần vẽ trang.
   Nội dung từng bản nằm ở games.json khoá long_tieng; ảnh, clip, gói tải nằm ở địa chỉ riêng (khoá goc, thường là long-tieng/<mã>/ ngay trong launcher).
   Đánh giá đi qua các hàm public.bf_dg_*, sổ lỗi qua bf_lt_* (may_chu/danh_gia.sql), vote qua bf_lt_vote* (may_chu/vote_game.sql). */
window.LongTieng = (h) => {
  const { $, esc, ic, avTag, huyNho, danhHieu, bao, hop, dongHop, TK, ngay, soVn } = h;
  const goi = (ten, a) => (window.LT_THU ? window.LT_THU(ten, a, TK) : h.rpc(ten, a));   // LT_THU: máy chủ giả của bản xem thử, bản thật không có
  const ds = () => h.ds() || [], theoId = (id) => ds().find((x) => x.id === id);
  const net = (d) => '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  const TAY = 'M7.5 10.5V20H4v-9.5zM7.5 10.5l4-7c1.7 0 2.6 1.1 2.3 2.700l-.7 3.300h5.700a1.9 1.9 0 0 1 1.9 2.300l-1.5 6.700A1.9 1.9 0 0 1 17.3 20H7.5';
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
    + [['tai', net('M12 4v11M7 10.500l5 5 5-5M4 20h16')], ['ung-ho', net('M12 20C6 16 3.500 12.700 3.500 9.300A4.300 4.300 0 0 1 12 7.600a4.300 4.300 0 0 1 8.500 1.700C20.500 12.700 18 16 12 20z')], ['thich', net(TAY)], ['che', '<g transform="rotate(180 12 12)">' + net(TAY) + '</g>'], ['tra', net('M9 6L4 11l5 5M4 11h10a6 6 0 0 1 6 6v2')],
      ['loi', net('M8 9a4 4 0 0 1 8 0M7 10h10v5a5 5 0 0 1-10 0zM12 10v10M3 13h4M17 13h4M4.5 7.500L7 10M19.5 7.500L17 10M5 19l2.5-2M19 19l-2.5-2')], ['co', net('M5 21V4h13l-3 4.5 3 4.500H5')], ['may', net('M7 5h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zM8 5v14M16 5v14')], ['pc', net('M3 4h18v12H3zM9 20h6M12 16v4')],
      ['khien', net('M12 3l8 3v6c0 4.500-3.300 7.700-8 9-4.700-1.300-8-4.500-8-9V6zM8.500 12l2.500 2.500 4.500-5')], ['cam', net('M6 6l12 12M18 6L6 18')], ['chia', net('M12 15V4M8 7.500L12 3.500l4 4M5 12v7a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-7')], ['so', net('M6 3h12v18H6zM9.500 8h5M9.500 12h5M9.500 16h3')], ['loa', net('M4 9.500v5h4l5 4v-13l-5 4zM16.500 9a4.200 4.200 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11')]]
      .map(([k, v]) => '<symbol id="i-' + k + '" viewBox="0 0 24 24">' + v + '</symbol>').join('') + '</defs></svg>');
  const LOAI = { doc_sai: 'Đọc sai chữ', sai_vai: 'Giọng không hợp vai', ngat_nghi: 'Ngắt nghỉ sai', to_nho: 'To hoặc nhỏ quá', re_choi: 'Rè, chói', thieu_tieng: 'Thiếu tiếng', khong_cai: 'Không cài được', khac: 'Chuyện khác' };
  const TT = { dang_xem: 'Đang xem', dang_sua: 'Đang sửa', da_sua: 'Đã sửa', khong_sua: 'Giữ nguyên' };
  const MAY = { switch: 'Switch', pc: 'PC' };
  const loiChu = (k) => ({ dg_sai: 'Viết ít nhất 5 chữ rồi gửi lại nhé.', dg_ban: 'Lỗi này báo ở chính bản đó. Ghi số bản mới hơn nhé.', chua_mo: 'Bản này chưa mở tải, quay lại sau nhé.', vote_ten: 'Ghi tên game từ 2 tới 60 chữ, không kèm link nhé.', vote_an: 'Game này hiện không nhận vote.', vote_sai: 'Game này không còn trong bảng nữa.', het_phieu: 'Bạn đã dùng hết 3 phiếu. Bỏ bớt một phiếu rồi vote lại nhé.', may_chu: 'Chưa kết nối được phần đánh giá, thử lại sau.' }[k] || h.loiChu(k));
  const laWin = /Windows/.test(navigator.userAgent);
  let S = null, cachMay = 'switch', cachKieu = '';   // cachKieu: cách nối máy đang xem, rỗng là cách đầu tiên

  const tep = (g, p) => esc(!p || /^https?:/.test(p) ? p || '' : g.goc + p);
  const muc = (id, tieu, than, phu) => '<section class="khoi lt-muc" id="lt-' + id + '"><div class="khoi-dau"><h2>' + tieu + '</h2>' + (phu ? '<span class="mo">' + phu + '</span>' : '') + '</div>' + than + '</section>';

  // ----- Chỗ khác trong launcher: khối ở trang chủ, ô tìm, tin mới -----
  const khoiNha = () => (ds().length ? '<section class="khoi"><div class="khoi-dau"><h2>Lồng tiếng game</h2><a href="#long-tieng">Xem hết</a></div>' + ds().slice(0, 2).map((g) => '<a class="lt-nha" href="#lt-' + esc(g.id) + '"><img src="' + tep(g, g.bia) + '" alt="' + esc(g.ten) + ', lồng tiếng Việt" loading="lazy"><span class="lt-nha-chu"><b>' + esc(g.ten) + '</b><span>' + esc(g.cau) + '</span><span class="lt-nha-nut"><span class="nut">' + ic('choi') + 'Xem và tải</span><em>Miễn phí</em></span></span></a>').join('') + '</section>' : '');
  const timKq = (q, boDau) => ds().filter((g) => boDau([g.ten, 'lồng tiếng việt', g.tim || ''].concat(g.the || []).join(' ')).includes(q)).map((g) => '<a href="#lt-' + esc(g.id) + '"><img class="lt-anh" src="' + tep(g, g.bieu) + '" alt=""><span><b>' + esc(g.ten) + '</b><br><small class="mo">Lồng tiếng Việt · Miễn phí</small></span></a>').join('');
  const nguonTin = (id) => { const g = /^lt-/.test(id || '') && theoId(id.slice(3)); return g ? { ten: g.ten + ' · lồng tiếng', icon: g.goc + g.bieu } : null; };

  // Ảnh của mục này tải hỏng giữa chừng (mạng điện thoại chập chờn) thì tự tải lại hai lần, cách nhau một chút
  document.addEventListener('error', (e) => {
    const a = e.target, s = a && a.tagName === 'IMG' && a.getAttribute('src'), lan = s ? Number(a.dataset.lan || 0) : 2;
    if (lan > 1 || !ds().some((g) => s.startsWith(g.goc))) return;
    a.dataset.lan = lan + 1; setTimeout(() => { if (a.isConnected) a.src = s.split('?')[0] + '?lan=' + (lan + 1); }, 800 + lan * 2200);
  }, true);

  // ----- Danh sách -----
  function pDs() {
    const d = ds(), g = d[0];
    if (!h.ds()) return '<h2>Lồng tiếng game</h2><p class="mo">Đang tải…</p>';   // danh sách chưa về, đừng nói là chưa có bản nào
    if (!g) return '<h2>Lồng tiếng game</h2><div class="o trong-rong"><h3>Chưa có bản nào</h3><p>Bản lồng tiếng đầu tiên sẽ nằm ở đây.</p></div>';
    return '<h2>Lồng tiếng game</h2>' + daiUngHo(g) + '<div class="bia-to lt-bia"><a href="#lt-' + esc(g.id) + '" tabindex="-1" aria-hidden="true"><img class="bia-anh" src="' + tep(g, g.bia_rong || g.bia) + '" alt=""></a><div class="nd"><div><small>Lồng tiếng Việt</small><h1>' + esc(g.ten) + '</h1><p>' + esc(g.cau) + '</p><div class="nhan">' + (g.the || []).slice(0, 5).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div>'
      + '<div class="nut-dong"><a class="nut to" href="#lt-' + esc(g.id) + '">' + ic('choi') + 'Xem và tải</a></div></div></div>'
      + '<section class="khoi"><div class="khoi-dau"><h2>Xem thử</h2><span class="mo">' + g.phim.length + ' clip</span></div><div class="hang">' + g.phim.map((f, i) => '<button class="the lt-clip" type="button" data-l="lt-xem" data-id="' + esc(g.id) + '" data-so="' + i + '"><span class="lt-khung"><img class="bia" src="' + tep(g, f.bia) + '" alt="" loading="lazy"><span class="phim-ic">' + ic('choi') + '</span></span><span class="dong-ten"><span><b>' + esc(f.ten) + '</b><small>' + esc(f.loai) + '</small></span><span class="gia">' + esc(f.dai || '') + '</span></span></button>').join('') + '</div></section>'
      + pVote()
      + (d.length > 1 ? '<section class="khoi"><h2>Tất cả bản lồng tiếng</h2><div class="hang">' + d.map((x) => '<a class="the" href="#lt-' + esc(x.id) + '"><img class="bia" src="' + tep(x, x.bia) + '" alt="" loading="lazy"><span class="dong-ten"><span><b>' + esc(x.ten) + '</b><small>' + esc(x.may) + '</small></span><span class="gia">Miễn phí</span></span></a>').join('') + '</div></section>' : '');
  }

  // ----- Vote game muốn lồng tiếng: ai cũng xem được, vote và đề xuất cần tài khoản đã gắn Google (máy chủ kiểm). Mỗi người 3 phiếu. -----
  const V = { d: null, tk: null, lan: 0, loi: false, cuon: false, o: '' };   // d: bảng máy chủ trả về; lan: số thứ tự, để câu trả lời cũ về muộn không đè bảng mới
  const pVote = () => muc('vote', 'Vote game muốn lồng tiếng', '<p class="mo2 lt-v-loi">Tý Bặm xem bảng này để chọn game làm tiếp. Mỗi người có 3 phiếu, đổi ý lúc nào cũng được.</p><div id="ltVoteDs"></div>'
    + '<div class="o lt-v-them"><label for="ltVoteTen">Chưa thấy game bạn muốn?</label><div><input class="o-nhap" id="ltVoteTen" maxlength="60" autocomplete="off" placeholder="Tên game"><button class="nut" type="button" data-l="lt-vote-them">Đề xuất</button></div></div>', '<span id="ltVoteCon"></span>');
  function veVote() {
    const o = $('ltVoteDs'); if (!o) return; const d = V.d;
    if (!d) { o.innerHTML = V.loi ? '<div class="o trong-rong"><p>Chưa tải được bảng vote.</p><button class="nut phu" type="button" data-l="lt-vote-nap">Thử lại</button></div>' : '<p class="mo">Đang tải…</p>'; return; }
    const mo = d.ds.filter((x) => x.tt === 'mo'), cho = d.ds.filter((x) => x.tt === 'cho'), dinh = Math.max(1, ...mo.map((x) => x.n));
    $('ltVoteCon').textContent = 'Bạn còn ' + d.con + ' phiếu';
    o.innerHTML = (mo.length ? '<ol class="lt-v">' + mo.map((x, i) => '<li class="o' + (x.toi ? ' toi' : '') + '"><i>' + (i + 1) + '</i><div><b>' + esc(x.ten) + '</b><span class="lt-v-vach"><span style="width:' + Math.round(100 * x.n / dinh) + '%"></span></span></div><em>' + soVn(x.n) + ' vote</em><button class="nut ' + (x.toi ? 'da' : 'phu') + '" type="button" data-l="lt-vote-bam" data-id="' + x.id + '" aria-pressed="' + !!x.toi + '" aria-label="' + (x.toi ? 'Bỏ vote ' : 'Vote ') + esc(x.ten) + '">' + (x.toi ? 'Đã vote' : 'Vote') + '</button>' + (d.qt ? '<button class="nut-chu lt-v-an" type="button" data-l="lt-vote-an" data-id="' + x.id + '">Ẩn khỏi bảng</button>' : '') + '</li>').join('') + '</ol>'
      : '<div class="o trong-rong"><h3>Bảng đang trống</h3><p>Ghi tên game bạn muốn nghe tiếng Việt ở ô bên dưới.</p></div>')
      + (cho.length ? '<h3 class="lt-v-cho">' + (d.qt ? 'Chờ bạn duyệt' : 'Chờ Tý Bặm duyệt') + '</h3><ul class="lt-v">' + cho.map((x) => '<li class="o cho">' + (d.qt ? '<input class="o-nhap" id="ltVoteSua' + x.id + '" maxlength="60" value="' + esc(x.ten) + '" aria-label="Tên game đề xuất"><em>' + soVn(x.n) + ' vote</em><button class="nut" type="button" data-l="lt-vote-duyet" data-id="' + x.id + '">Duyệt</button><button class="nut phu" type="button" data-l="lt-vote-an" data-id="' + x.id + '">Bỏ</button>'
        : '<div><b>' + esc(x.ten) + '</b><small>Duyệt xong là hiện cho mọi người vote</small></div><button class="nut phu" type="button" data-l="lt-vote-rut" data-id="' + x.id + '">Rút lại</button>') + '</li>').join('') + '</ul>' : '');
  }
  const cuonVote = () => { if (V.cuon) requestAnimationFrame(() => toi('vote', true)); };
  async function napVote() {
    const lan = ++V.lan, tk = TK.phien; V.loi = false; const r = await goi('bf_lt_vote_xem', { p_phien: tk || '' }); if (lan !== V.lan) return;
    if (!r || r.loi) V.loi = !V.d; else V.d = r; V.tk = tk; veVote(); cuonVote(); V.cuon = false;
  }
  function voteBam(b, l, id) {
    if (l === 'lt-vote-nap') return napVote();
    const xong = (chu) => (r) => { V.lan++; V.d = r; V.tk = TK.phien; veVote(); if (chu) bao(typeof chu === 'function' ? chu(r) : chu); }, x = V.d && V.d.ds.find((y) => String(y.id) === id), so = Number(id);
    if (l === 'lt-vote-them') {
      const ten = $('ltVoteTen').value.trim(); if (ten.length < 2) { bao(loiChu('vote_ten')); $('ltVoteTen').focus(); return; }
      return lam(b, 'bf_lt_vote_them', { p_ten: ten }, xong((r) => { if ($('ltVoteTen')) $('ltVoteTen').value = ''; return { mo: 'Đã thêm vào bảng', co_san: 'Game này có sẵn trong bảng, đã vote giúp bạn' }[r.kq] || 'Đã gửi, chờ Tý Bặm duyệt'; }));
    }
    if (!x) return;
    if (l === 'lt-vote-bam') return lam(b, 'bf_lt_vote', { p_id: so, p_co: !x.toi }, xong(x.toi ? 'Đã bỏ vote' : 'Đã vote ' + x.ten));
    if (l === 'lt-vote-rut') return lam(b, 'bf_lt_vote', { p_id: so, p_co: false }, xong('Đã rút lại'));
    if (l === 'lt-vote-duyet') return lam(b, 'bf_lt_vote_qt', { p_id: so, p_tt: 'mo', p_ten: $('ltVoteSua' + id).value.trim() }, xong('Đã đưa lên bảng'));
    if (l === 'lt-vote-an') {
      hop('<h3 id="hopTieuDe">' + (x.tt === 'cho' ? 'Bỏ đề xuất này?' : 'Ẩn khỏi bảng?') + '</h3><p><b>' + esc(x.ten) + '</b> sẽ không hiện nữa, ai đã vote thì nhận lại phiếu. Muốn đưa lại, bạn ghi đúng tên đó vào ô đề xuất.</p><button class="nut nguy" type="button" id="ltVoteAn">' + (x.tt === 'cho' ? 'Bỏ' : 'Ẩn') + '</button><button class="nut phu" type="button" data-h="dong">Thôi</button>');
      $('ltVoteAn').onclick = (e) => lam(e.currentTarget, 'bf_lt_vote_qt', { p_id: so, p_tt: 'an' }, (r) => { dongHop(); xong('Đã ẩn')(r); });
    }
  }

  // ----- Trang một bản -----
  const chuPhim = (f) => '<b>' + esc(f.ten) + '</b><span>' + esc(f.loai) + '</span>' + (f.quay ? '<small>Quay thẳng trên máy Switch' + (f.cu ? '. ' + esc(f.cu) : ' đang chơi bản này.') + '</small>' : f.dung ? '<small>Dựng từ hình trong game, tiếng lấy đúng từ bản cài.</small>' : '');
  /* máy tính đã có ảnh bìa ở cột phải nên khung clip dùng một cảnh khác; điện thoại không có cột đó thì để ảnh bìa */
  const poster = (f) => (f.poster && window.matchMedia('(min-width: 1024px)').matches ? f.poster : f.bia);
  /* Ô tải: tải cần tài khoản đã gắn Google. Máy chủ (bf_lt_tai) kiểm lại rồi mới đưa địa chỉ, ở đây chỉ là chữ và nút. */
  function pMua(g) {
    const mo = !!(g.tai && g.tai.google);   // chưa có tệp tải thì nói thẳng là sắp mở
    return '<b>Miễn phí</b>' + (mo ? '<button class="nut to" type="button" data-l="lt-tai">' + ic('tai') + (laWin ? 'Tải bộ cài' : 'Gửi link sang máy tính') + '</button>' : '<button class="nut to" type="button" disabled>Sắp mở tải</button>')
      + (mo && !h.coCach('google') ? '<p class="lt-nho lt-can">' + ic('khien') + (laWin ? 'Đăng nhập Google một lần là tải được.' : 'Trên máy tính, đăng nhập Google là tải được.') + '</p>' : '')
      + '<p class="mo lt-nho">' + (!mo ? 'Bản này đang được kiểm lần cuối. Có tin mới, chuông ở góc trên sẽ báo.' : laWin ? 'Chạy trên Windows, tự tải thêm ' + esc(g.nang) + '.' : 'Bộ cài chạy trên máy tính Windows.') + '</p><button class="nut phu" type="button" data-l="lt-toi" data-id="cach-cai">Cách cài</button>';
  }
  function pTrang(g) {
    const f = g.phim[S.phim] || g.phim[0];
    const mua = '<div class="o tg-mua" id="ltMua">' + pMua(g) + '</div>';
    return '<div id="ltTrang" data-id="' + esc(g.id) + '"><a class="ve-lai" href="#long-tieng">' + ic('ve') + 'Lồng tiếng game</a><div class="tg-dau lt-dau"><h1>' + esc(g.ten) + '</h1><button class="nut phu nho" type="button" data-l="lt-chia">' + ic('chia') + 'Chia sẻ</button></div>' + daiUngHo(g)
      + '<div class="tg"><div class="tg-anh"><video class="chinh" id="phimChinh" controls playsinline preload="none" poster="' + tep(g, poster(f)) + '" src="' + tep(g, f.tep) + '" aria-label="' + esc(f.ten) + '"></video>'
      + '<div class="lt-ten-phim" id="ltTenPhim">' + chuPhim(f) + '</div>'
      + '<div class="nho">' + g.phim.map((x, i) => '<button type="button" data-l="lt-phim" data-so="' + i + '"' + (i === S.phim ? ' class="dang"' : '') + ' aria-label="Xem clip: ' + esc(x.ten) + '"><img src="' + tep(g, x.bia) + '" alt=""><span class="phim-ic">' + ic('choi') + '</span><span class="phim-ten">' + esc(x.ten) + '</span></button>').join('') + '</div></div>'
      + '<div class="tg-ben"><img class="bia-nho" src="' + tep(g, g.bia) + '" alt=""><p class="mo2">' + esc(g.cau) + '</p><div id="ltTomTat"></div>' + mua
      + '<table class="bang"><tr><td>Lời thoại</td><td>' + esc(g.cau_thoai) + '</td></tr><tr><td>Chơi trên</td><td>' + esc(g.may) + '</td></tr><tr><td>Bản game cần có</td><td>' + esc(g.ban_game) + '</td></tr><tr><td>Bản lồng tiếng</td><td>' + esc(g.ban) + ' · ' + esc(g.cap_nhat) + '</td></tr></table>'
      + '<div class="nhan">' + (g.the || []).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div></div>'
      + (g.mo_ta ? muc('mo-ta', 'Mô tả', pMoTa(g)) : '')
      + muc('co-gi', 'Tiếng Việt ở khắp game', '<div class="lt-canh">' + (g.canh || []).map((c) => '<figure><img src="' + tep(g, c.anh) + '" alt="" loading="lazy"><figcaption><b>' + esc(c.ten) + '</b><span>' + esc(c.cau) + '</span></figcaption></figure>').join('') + '</div>')
      + muc('luu-y', 'Lưu ý trước khi cài', pLuuY(g))
      + muc('cach-cai', 'Cách cài', '<div id="ltCach">' + pCach(g) + '</div>')
      + muc('danh-gia', 'Đánh giá', '<div class="lt-dg"><div><div id="ltViet"></div><div id="ltLoc"></div><div id="ltDs"></div></div><aside class="o" id="ltTong"></aside></div>')
      + (g.dieu_kien ? muc('mien-phi', 'Miễn phí, không bán lại', pDieuKien(g)) : '') + muc('ung-ho', 'Ủng hộ Tý Bặm', pUngHo(g)) + muc('ghi-cong', 'Người thực hiện', pGhiCong(g)) + '<a class="o lt-moi-vote" href="#lt-vote"><span><b>Muốn game nào được lồng tiếng tiếp?</b><small>Vote hoặc đề xuất game của bạn</small></span><span class="nut phu">Vote game</span></a><p class="mo lt-nho">' + esc(g.phap_ly) + '</p></div>';
  }

  // Hình minh hoạ các bước cài: vẽ bằng code, chỗ nào có ảnh thật thì dùng ảnh thật
  const nenHinh = (nd) => '<svg viewBox="0 0 320 190" role="img" aria-hidden="true"><rect width="320" height="190" fill="#1d1417"/>' + nd + '</svg>';
  const song = (x, y, k) => [.35, .75, 1, .6, .3].map((c, i) => '<rect x="' + (x + i * 9 * k) + '" y="' + (y - 17 * c * k) + '" width="' + 4.5 * k + '" height="' + 34 * c * k + '" rx="' + 2.2 * k + '" fill="#e3141f"/>').join('');
  const mayS = (x, y, k) => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><rect width="268" height="122" rx="22" fill="#30252a"/><path d="M22 0h16v122H22a22 22 0 0 1-22-22V22a22 22 0 0 1 22-22z" fill="#46363c"/><path d="M246 0h-16v122h16a22 22 0 0 0 22-22V22a22 22 0 0 0-22-22z" fill="#e3141f"/><circle cx="19" cy="32" r="8" fill="#0a0709"/><circle cx="249" cy="78" r="8" fill="#0a0709"/><rect x="42" y="8" width="184" height="106" rx="4" fill="#0a0709"/></g>';
  const thuMuc = (x, y, ten, mau) => '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 8a6 6 0 0 1 6-6h16l6 7h22a6 6 0 0 1 6 6v27a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" fill="' + mau + '"/><path d="M0 18h56" stroke="#0a0709" stroke-opacity=".25" stroke-width="2"/><text x="' + (x < 20 ? 0 : 68) + '" y="' + (x < 20 ? 66 : 32) + '" font-family="Be Vietnam Pro,system-ui,sans-serif" font-size="15" font-weight="600" fill="#f3ece4">' + ten + '</text></g>';
  const muiTen = (x) => '<path d="M' + x + ' 92h26m-10-10l11 10-11 10" fill="none" stroke="#f2c14e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
  const manHinh = (g, anh) => '<rect x="62" y="22" width="196" height="118" rx="9" fill="#0a0709" stroke="#46363c" stroke-width="3"/><path d="M146 141h28l5 22h-38z" fill="#30252a"/><rect x="118" y="162" width="84" height="7" rx="3.5" fill="#46363c"/>' + (anh ? '<image href="' + anh + '" x="69" y="29" width="182" height="104" preserveAspectRatio="xMidYMid slice"/>' : '');
  const nhanGiong = (x) => '<g transform="translate(' + x + ' 104)"><rect width="126" height="24" rx="12" fill="#f3ece4"/>' + song(12, 12, .42) + '<text x="38" y="16.5" font-family="Be Vietnam Pro,system-ui,sans-serif" font-size="11" font-weight="600" fill="#0a0709">Voice: English</text></g>';
  const HINH = {
    the: () => nenHinh('<rect x="52" y="24" width="168" height="108" rx="9" fill="#0a0709" stroke="#46363c" stroke-width="3"/>' + song(114, 78, 1.2) + '<path d="M36 138h200l11 17a6 6 0 0 1-5 9H30a6 6 0 0 1-5-9z" fill="#30252a" stroke="#46363c" stroke-width="2"/><path d="M256 146h-13m5-6l-6 6 6 6" fill="none" stroke="#f2c14e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M262 128l9-9h27a4 4 0 0 1 4 4v46a4 4 0 0 1-4 4h-32a4 4 0 0 1-4-4z" fill="#e3141f"/><path d="M274 126v9M281 126v9M288 126v9M295 126v9" stroke="#f2c14e" stroke-width="3"/><text x="282" y="160" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-size="16" font-weight="800" fill="#fff">SD</text>'),
    tat: () => nenHinh(manHinh() + '<rect x="86" y="46" width="148" height="72" rx="6" fill="#201719" stroke="#46363c" stroke-width="2"/><path d="M86 62h148" stroke="#46363c" stroke-width="2"/><rect x="212" y="46" width="22" height="16" rx="3" fill="#e3141f"/><path d="M219.5 50.500l7 7m0-7l-7 7" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M236 70l0 24 6-6 5 10 5-2.5-5-10h9z" fill="#f3ece4" stroke="#0a0709" stroke-width="1.5"/><text x="98" y="58" font-family="Be Vietnam Pro,system-ui,sans-serif" font-size="9" fill="#b8aca2">Trình giả lập</text>'),
    // Các hình cho cách cài khác: Hekate, cáp USB, thư mục tạm, nút Chọn thư mục khác, chép sang máy chơi, thư mục mod
    hekate: () => nenHinh(mayS(26, 34, 1) + ['Tools', 'USB Tools', 'SD Card'].map((t, i) => '<rect x="100" y="' + (48 + i * 33) + '" width="120" height="26" rx="7" fill="' + (i === 2 ? '#e3141f' : '#30252a') + '"/><text x="160" y="' + (66 + i * 33) + '" text-anchor="middle" font-family="Be Vietnam Pro,system-ui,sans-serif" font-size="13" font-weight="600" fill="#fff">' + t + '</text>').join('')),
    cap: () => nenHinh(mayS(14, 62, .42) + '<path d="M126 88c24 0 10 44 34 44" fill="none" stroke="#f2c14e" stroke-width="4" stroke-linecap="round"/><rect x="172" y="42" width="122" height="80" rx="7" fill="#0a0709" stroke="#46363c" stroke-width="3"/><path d="M164 126h138l7 13a4 4 0 0 1-4 6H161a4 4 0 0 1-4-6z" fill="#30252a" stroke="#46363c" stroke-width="2"/><rect x="184" y="62" width="98" height="38" rx="7" fill="#e3141f"/><text x="233" y="86" text-anchor="middle" font-family="Be Vietnam Pro,system-ui,sans-serif" font-size="13" font-weight="700" fill="#fff">Ổ thẻ nhớ</text>'),
    tam: () => nenHinh(thuMuc(44, 34, 'Thư mục tạm', '#f2c14e') + '<path d="M66 92v34a6 6 0 0 0 6 6h30" fill="none" stroke="#6d5a60" stroke-width="3" stroke-linecap="round"/>' + thuMuc(114, 104, 'atmosphere', '#e3141f')),
    trong: () => nenHinh(thuMuc(78, 66, 'Thư mục trống', '#f2c14e')),
    khac: (g) => '<svg viewBox="452 76 388 230" role="img" aria-label="Nút Chọn thư mục khác trong bộ cài"><image href="' + tep(g, g.anh_cai) + '" width="1130" height="588"/><rect x="606" y="117" width="213" height="55" rx="15" fill="none" stroke="#f2c14e" stroke-width="5"/><path d="M700 236l0-46m-15 15l15-16 15 16" fill="none" stroke="#f2c14e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chep: () => nenHinh(thuMuc(16, 66, 'atmosphere', '#e3141f') + muiTen(150) + mayS(188, 64, .42)),
    mang: () => nenHinh(thuMuc(16, 66, 'LongTiengViet', '#e3141f') + muiTen(150) + mayS(188, 40, .42) + '<rect x="200" y="112" width="88" height="46" rx="8" fill="#0a0709" stroke="#6d5a60" stroke-width="4"/>' + song(228, 135, .7)),
    mod: () => nenHinh(manHinh() + '<rect x="76" y="38" width="52" height="74" rx="5" fill="#30252a"/>' + song(86, 75, .75) + '<rect x="122" y="58" width="124" height="66" rx="6" fill="#30252a" stroke="#6d5a60" stroke-width="1.5"/><rect x="127" y="83" width="114" height="18" rx="4" fill="#e3141f"/><g font-family="Be Vietnam Pro,system-ui,sans-serif" font-size="10.500" fill="#fff"><text x="134" y="75" fill="#b8aca2">Mở game</text><text x="134" y="96" font-weight="600">Mở thư mục mod</text><text x="134" y="116" fill="#b8aca2">Thông tin</text></g>'),
    cai: (g) => '<img src="' + tep(g, g.anh_cai) + '" alt="Cửa sổ bộ cài với nút Cài lồng tiếng" loading="lazy">',
    sw: (g) => nenHinh('<rect x="26" y="34" width="268" height="122" rx="22" fill="#30252a"/><path d="M48 34h16v122H48a22 22 0 0 1-22-22V56a22 22 0 0 1 22-22z" fill="#46363c"/><path d="M272 34h-16v122h16a22 22 0 0 0 22-22V56a22 22 0 0 0-22-22z" fill="#e3141f"/><circle cx="45" cy="66" r="8" fill="#0a0709"/><circle cx="275" cy="112" r="8" fill="#0a0709"/><circle cx="275" cy="60" r="3.2" fill="#0a0709"/><circle cx="275" cy="76" r="3.2" fill="#0a0709"/><circle cx="267" cy="68" r="3.2" fill="#0a0709"/><circle cx="283" cy="68" r="3.2" fill="#0a0709"/><path d="M45 100v18M36 109h18" stroke="#0a0709" stroke-width="5"/><rect x="68" y="42" width="184" height="106" rx="4" fill="#0a0709"/><image href="' + tep(g, g.anh_choi) + '" x="72" y="46" width="176" height="98" preserveAspectRatio="xMidYMid slice"/>' + nhanGiong(97)),
    pc: (g) => nenHinh(manHinh(g, tep(g, g.anh_choi)) + nhanGiong(97)),
  };
  /* Các cách cài. Mỗi cách một link riêng để gửi cho người hỏi: #lt-<mã>/cai-<id>, ví dụ #lt-fe3h/cai-mtp */
  const CHUA_THU = 'Tý Bặm chưa thử cách này trên máy thật. Bạn làm được hay vướng chỗ nào thì ghi ở mục Đánh giá nhé.';
  const CACH = {
    switch: [
      { id: 'rut-the', ten: 'Rút thẻ nhớ', buoc: [['the', 'Gắn thẻ nhớ vào máy tính', 'Tắt máy Switch, rút thẻ nhớ ra rồi gắn vào máy tính.'], ['cai', 'Bấm Cài lồng tiếng', 'Bộ cài tự tìm thẻ, tự tải, kiểm tra từng tệp rồi mới chép.'], ['sw', 'Gắn thẻ lại và chơi', 'Vào phần cài đặt của game, chọn giọng nói English.']] },
      { id: 'hekate', ten: 'Cắm cáp, qua Hekate', buoc: [['hekate', 'Mở thẻ nhớ bằng Hekate', 'Khởi động vào Hekate, bấm Tools, USB Tools, rồi SD Card.'], ['cap', 'Cắm cáp, bấm Cài lồng tiếng', 'Nối Switch với máy tính. Thẻ hiện thành một ổ đĩa và bộ cài tự tìm thấy.'], ['sw', 'Ngắt thẻ rồi chơi', 'Trên Windows, bấm chuột phải vào ổ thẻ, chọn Eject rồi mới rút cáp. Mở game, chọn giọng nói English.']],
        y: () => 'Không phải rút thẻ, hợp với máy đã có Hekate.' },
      { id: 'mtp', ten: 'Cắm cáp, qua MTP', buoc: [['tam', 'Tạo thư mục tạm', 'Trên máy tính, tạo một thư mục. Bên trong tạo thêm một thư mục trống, đặt tên là atmosphere.'], ['khac', 'Cài vào thư mục tạm', 'Mở bộ cài, bấm Chọn thư mục khác, chọn thư mục tạm rồi bấm Cài lồng tiếng.'], ['chep', 'Chép sang Switch', 'Mở MTP trên Switch, chép cả thư mục atmosphere vào thẻ SD. Máy hỏi thì chọn gộp. Xong mở game, chọn giọng nói English.']],
        y: () => 'Đừng xoá thư mục atmosphere đang có trên thẻ, chỉ chép gộp vào. ' + CHUA_THU },
    ],
    pc: [
      { id: 'tu-tim', ten: 'Bộ cài tự tìm', buoc: [['tat', 'Tắt trình giả lập', 'Để bộ cài chép tệp không bị vướng.'], ['cai', 'Bấm Cài lồng tiếng', 'Bộ cài tự tìm trình giả lập, tự tải, kiểm tra từng tệp rồi mới chép.'], ['pc', 'Mở game và chơi', 'Vào phần cài đặt của game, chọn giọng nói English.']] },
      { id: 'cho-khac', ten: 'Giả lập để chỗ khác', buoc: [['mod', 'Mở thư mục mod của game', 'Trong trình giả lập, bấm chuột phải vào game rồi chọn mục mở thư mục mod. Nhớ đường dẫn, xong tắt giả lập.'], ['khac', 'Bấm Chọn thư mục khác', 'Trong bộ cài, chọn đúng thư mục mod đó rồi bấm Cài lồng tiếng.'], ['pc', 'Mở game và chơi', 'Vào phần cài đặt của game, chọn giọng nói English.']],
        y: () => 'Dành cho bản giả lập chạy không cần cài, hoặc khi bộ cài không tự tìm thấy.' },
      { id: 'dien-thoai', ten: 'Điện thoại, Steam Deck', buoc: [['trong', 'Tạo thư mục trống', 'Làm trên một máy tính Windows, để ở đâu cũng được.'], ['khac', 'Cài vào thư mục đó', 'Mở bộ cài, bấm Chọn thư mục khác, chọn thư mục trống rồi bấm Cài lồng tiếng.'], ['mang', 'Chép sang máy chơi', 'Chép thư mục LongTiengViet vào thư mục mod của game trong trình giả lập. Mở game, chọn giọng nói English.']],
        y: (g) => (g.ma_game ? 'Thư mục mod của game thường mang tên ' + g.ma_game + '. ' : '') + CHUA_THU },
    ],
  };
  const cachDang = () => CACH[cachMay].find((c) => c.id === cachKieu) || CACH[cachMay][0];
  function chonCach(id) { const m = Object.keys(CACH).find((k) => CACH[k].some((c) => c.id === id)); if (!m) return false; if (id !== cachDang().id) { cachMay = m; cachKieu = id; if ($('ltCach')) veCach(); } return true; }
  function veCach(l) { const o = $('ltCach'); o.innerHTML = pCach(theoId(S.id)); const n = l && o.querySelector('[data-l="' + l + '"].dang'); if (n) n.focus({ preventScroll: true }); }   // bấm bằng bàn phím thì không bị mất chỗ đứng
  function pCach(g) {
    const c = cachDang(), nang = esc(g.nang), noi = '<code>atmosphere/contents/' + esc(g.ma_game || '') + '/romfs</code>';
    return '<div class="chon-hai lt-may" role="tablist">' + [['switch', 'may', 'Máy Switch'], ['pc', 'pc', 'Giả lập']].map(([k, i, t]) => '<button type="button" role="tab" data-l="lt-may" data-id="' + k + '" aria-selected="' + (k === cachMay) + '"' + (k === cachMay ? ' class="dang"' : '') + '>' + ic(i) + t + '</button>').join('') + '</div>'
      + '<div class="lt-hang lt-cach" role="group" aria-label="Chọn cách cài">' + CACH[cachMay].map((x) => '<button type="button" class="lt-chip' + (x === c ? ' dang' : '') + '" data-l="lt-cach" data-id="' + x.id + '" aria-pressed="' + (x === c) + '">' + x.ten + '</button>').join('') + '</div>'
      + '<ol class="lt-buoc">' + c.buoc.map(([k, t, n], i) => '<li class="o"><div class="lt-hinh">' + HINH[k](g) + '</div><div class="lt-buoc-chu"><i>' + (i + 1) + '</i><div><b>' + t + '</b><p>' + n + '</p></div></div></li>').join('') + '</ol>'
      + (c.y ? '<p class="lt-dk-nhan lt-cach-y">' + ic('co') + '<span>' + esc(c.y(g)) + '</span></p>' : '')
      + '<h3 class="lt-hoi-dau">Gặp trục trặc?</h3><div class="lt-hoi">' + [
        ['Bộ cài không thấy thẻ nhớ', 'Ngoài cùng của thẻ phải có thư mục atmosphere. Gắn lại thẻ rồi bấm Tìm lại. Nếu bạn cắm qua MTP thì Windows không coi thẻ là ổ đĩa, hãy chọn cách qua MTP ở trên.'],
        ['Windows không cho mở bộ cài', 'Bộ cài chưa có chữ ký số nên Windows hỏi lại. Bấm More info rồi Run anyway.' + (g.tai && g.tai.sha256 ? ' Muốn chắc là đúng tệp gốc, so mã SHA-256: <code>' + esc(g.tai.sha256) + '</code>' : '')],
        ['Đang tải thì bị ngắt', 'Phần đã tải vẫn còn. Bấm Cài lồng tiếng lần nữa là tải tiếp.'],
        ['Báo không đủ chỗ', 'Cần trống khoảng ' + nang + ' ở nơi cài và ' + nang + ' ở ổ chứa bộ cài. Dời bộ cài sang ổ rộng hơn rồi mở lại.'],
        ['Game vẫn nói tiếng Anh', 'Xem lại game đã lên bản ' + esc(g.ban_game) + ' và đang chọn giọng English, không phải Japanese. Tắt hẳn game rồi mở lại. Nếu tự chép tay, xem lại đã chép đúng chỗ chưa.'],
        ['Có bản lồng tiếng mới', 'Mở lại bộ cài, bấm Cập nhật. Không cần gỡ bản cũ, không cần tải lại bộ cài.'],
        ['Muốn gỡ ra', 'Mở lại bộ cài, bấm Gỡ ra. Tệp cũ về đúng chỗ, phần lưu game không bị đụng tới. Cài qua MTP thì vào ' + noi + ' trên thẻ, xoá thư mục Resource_EN ở ba chỗ: <code>nx/sound</code>, <code>patch2/nx/sound</code>, <code>patch4/nx/sound</code>.'],
        ['Không có máy tính Windows', 'Bộ cài chỉ chạy trên Windows. Bạn mượn máy một lần là đủ, cài xong không cần máy tính nữa.'],
        ['Cài xong có xoá được tệp tải về không', 'Được. Thư mục tai_ve nằm cạnh bộ cài chỉ để lần sau cài lại khỏi tải. Xoá đi thì game vẫn có tiếng Việt.'],
        ['Muốn giữ tiếng thở, tiếng kêu gốc', 'Đánh dấu ô Giữ cả tiếng thở, tiếng kêu gốc rồi chỉ tới thư mục RomFS trích từ game của bạn. Không làm bước này thì những chỗ đó im lặng.']].map(([a, b]) => '<details class="o"><summary>' + a + '</summary><p>' + b + '</p></details>').join('') + '</div>';
  }
  const cot = (l, t, i, d) => '<div class="' + l + '"><b>' + t + '</b><ul>' + d.map((x) => '<li>' + ic(i) + '<span>' + esc(x) + '</span></li>').join('') + '</ul></div>';
  const pMoTa = (g) => '<div class="o lt-dk"><p class="lt-mo-ta">' + esc(g.mo_ta) + '</p>' + (g.moi ? '<p class="lt-dk-nhan">' + ic('loa') + '<span>' + esc(g.moi) + '</span></p>' : '') + '<div class="lt-dk-hai">' + cot('duoc', 'Đã lồng tiếng', 'dung', g.da_long || []) + cot('dung', 'Chưa lồng tiếng', 'cam', g.chua_long || []) + '</div></div>';
  const pLuuY = (g) => '<div class="lt-luu">' + [
    ['so', 'Game bản ' + g.ban_game, 'Ngoài màn hình chính của Switch, chọn game rồi bấm nút + để xem số bản. Bản lồng tiếng làm cho đúng bản này.'],
    ['may', 'Máy chạy được mod', 'Switch có thư mục atmosphere trên thẻ nhớ, hoặc trình giả lập. Máy Switch nguyên gốc không cài được.'],
    ['tai', 'Trống khoảng ' + g.nang, 'Cần chừng đó ở nơi cài, và chừng đó nữa ở ổ chứa bộ cài.'],
    ['cam', 'Tắt hẳn game', 'Tắt game hoặc trình giả lập trước khi cài, để tệp không chép dở.'],
    ['loa', 'Chỉ thay tiếng nói', 'Chữ tiếng Việt nằm ở bản Việt hoá riêng. Hai bản dùng chung được, cài cái nào trước cũng được.'],
    ['khien', 'Phần lưu game còn nguyên', 'Bộ cài không đụng tới phần lưu. Tệp cũ được cất lại để trả về khi bạn gỡ.'],
  ].map(([i, t, c]) => '<div class="o">' + ic(i) + '<div><b>' + esc(t) + '</b><p>' + esc(c) + '</p></div></div>').join('') + '</div>';
  /* Điều kiện dùng: hai cột được / đừng, kèm nút báo nơi bán lại (bf_lt_bao_ban) */
  function pDieuKien(g) {
    return '<div class="o lt-dk"><div class="lt-dk-dau">' + ic('khien') + '<div><h3>Bạn không phải trả tiền cho bản này</h3><p class="mo2">Ai thu tiền của bạn thì người đó không phải Tý Bặm. Bạn đòi lại tiền rồi báo giúp ở đây nhé.</p></div><button class="nut phu" type="button" data-l="lt-ban">' + ic('co') + 'Báo nơi bán lại</button></div>'
      + (g.dieu_kien.nhan ? '<p class="lt-dk-nhan">' + ic('loa') + '<span>' + esc(g.dieu_kien.nhan) + '</span></p>' : '')
      + '<div class="lt-dk-hai">' + cot('duoc', 'Cứ thoải mái', 'dung', g.dieu_kien.duoc) + cot('dung', 'Xin đừng', 'cam', g.dieu_kien.dung) + '</div></div>';
  }
  function hopBan() {
    hop('<h3 id="hopTieuDe">Báo nơi bán lại</h3><p>Tý Bặm xem từng tin. Tên bạn không hiện ra ngoài.</p><div class="lt-ban"><label>Link hoặc tên chỗ bán<input id="ltBanNoi" maxlength="300" placeholder="dán link bài bán, gian hàng, nhóm"></label><label>Bạn thấy gì<textarea id="ltBanChu" rows="3" maxlength="1000" placeholder="giá bao nhiêu, bán kèm gì"></textarea></label><p class="loi" id="ltBanLoi"></p></div><button class="nut" type="button" id="ltBanGui">Gửi cho Tý Bặm</button><button class="nut phu" type="button" data-h="dong">Thôi</button>');
    $('ltBanGui').onclick = (x) => { const noi = $('ltBanNoi').value.trim(), chu = $('ltBanChu').value.trim(); if (noi.length < 4) { $('ltBanLoi').textContent = 'Cho Tý Bặm xin link hoặc tên chỗ bán nhé'; $('ltBanNoi').focus(); return; } lam(x.currentTarget, 'bf_lt_bao_ban', { p_game: S.id, p_noi: noi, p_chu: chu }, () => { dongHop(); bao('Đã gửi, cảm ơn bạn'); }); };
  }
  /* Dải ủng hộ: nằm trên cùng mục Lồng tiếng và trang từng bản, ai vào cũng thấy trước nút tải. Không chặn gì, không đổi gì lấy tiền góp. */
  const daiUngHo = (g) => { const u = g.ung_ho || {}; return u.qr ? '<button class="o lt-dai" type="button" data-l="lt-qr" data-ma="' + esc(g.id) + '"><img src="' + tep(g, u.qr) + '" alt=""><span><b>Thấy hay thì mời Tý&nbsp;Bặm ly&nbsp;nước</b><small>Bản lồng tiếng miễn phí cho mọi người. Tiền góp để làm tiếp game mới.</small></span><span class="nut">' + ic('ung-ho') + 'Ủng hộ</span></button>' : ''; };
  function hopQr(g, tai) {
    const u = g.ung_ho || {};
    hop('<h3 id="hopTieuDe">' + (tai ? 'Đang tải bộ cài' : 'Ủng hộ Tý Bặm') + '</h3><p>' + (tai ? 'Trong lúc chờ, mời Tý Bặm ly nước nhé?' : 'Mở MoMo hoặc app ngân hàng, quét mã.') + '</p>' + (u.qr ? '<img class="lt-qr lt-qr-hop" src="' + tep(g, u.qr) + '" alt="Mã QR MoMo của Tý Bặm">' : '')
      + '<p class="mo2">Góp hay không, bạn vẫn nhận cùng một bản đầy đủ.</p><p class="mo lt-dt">Đang xem trên điện thoại? Giữ vào mã để lưu ảnh, rồi chọn ảnh đó trong phần quét mã.</p>' + (tai ? '<p class="mo2">Chưa thấy tệp tải về? <a class="lt-a" href="' + esc(tai) + '">Bấm vào đây</a></p><button class="nut" type="button" id="ltQrCai">Xem cách cài</button>' : '') + '<button class="nut phu" type="button" data-h="dong">Đóng</button>');
    if (tai) $('ltQrCai').onclick = () => { dongHop(); toi('cach-cai'); };
  }
  function pUngHo(g) {
    const u = g.ung_ho || {};
    return '<div class="o lt-uh"' + (u.anh ? ' style="--anh:url(' + tep(g, u.anh) + ')"' : '') + '>' + (u.qr ? '<img class="lt-qr" src="' + tep(g, u.qr) + '" alt="Mã QR MoMo của Tý Bặm" loading="lazy">' : '') + '<div><h3>Thấy hay thì mời Tý Bặm ly nước</h3><p>Mở MoMo hoặc app ngân hàng, quét mã. Góp hay không, bạn vẫn nhận cùng một bản đầy đủ.</p><p class="mo2">Tiền góp dùng cho điện chạy máy, chỗ chứa tệp và các game tiếp theo. Tý Bặm chỉ nhận qua mã ở trang này.</p><p class="mo lt-dt">Đang xem trên điện thoại? Giữ vào mã để lưu ảnh, rồi chọn ảnh đó trong phần quét mã.</p></div></div>';
  }
  const pGhiCong = (g) => '<div class="lt-cong">' + (g.ghi_cong || []).map((x) => { const nd = '<span class="lt-cong-anh">' + (x.anh ? '<img src="' + tep(g, x.anh) + '" alt="">' : esc((x.ten || '?').charAt(0))) + '</span><span><small>' + esc(x.vai) + '</small><b>' + esc(x.ten) + '</b>' + (x.cau ? '<span class="mo2">' + esc(x.cau) + '</span>' : '') + '</span>'; return x.lien ? '<a class="o" href="' + esc(x.lien) + '" target="_blank" rel="noopener">' + nd + '</a>' : '<div class="o">' + nd + '</div>'; }).join('') + '</div>' + (g.giong ? '<p class="lt-giong">' + esc(g.giong) + '</p>' : '');

  // ----- Đánh giá -----
  const xepLoai = (t) => { const p = t.n ? Math.round(100 * t.nen / t.n) : 0; return t.n < 10 ? [t.n ? 'Mới có ' + t.n + ' đánh giá' : 'Chưa có đánh giá', 'vua', p] : [p >= 90 ? 'Rất tốt' : p >= 75 ? 'Tốt' : p >= 55 ? 'Khá' : p >= 40 ? 'Trái chiều' : 'Chưa ổn', p >= 75 ? 'tot' : p >= 40 ? 'vua' : 'te', p]; };
  function veTong() {
    const t = S.tong, tt = $('ltTomTat'), o = $('ltTong'); if (!tt || !o) return;
    o.hidden = !!S.loi && !t;
    if (!t) { tt.innerHTML = ''; o.innerHTML = '<p class="mo">Đang tải…</p>'; return; }
    const [chu, lop, p] = xepLoai(t), v = 2 * Math.PI * 52;
    tt.innerHTML = '<button class="lt-tt-nut ' + lop + '" type="button" data-l="lt-toi" data-id="danh-gia">' + ic('thich') + '<b>' + chu + '</b><span>' + (t.n >= 10 ? p + '% nên thử · ' + soVn(t.n) + ' đánh giá' : t.n ? '' : 'Viết cái đầu tiên') + '</span></button>';
    o.innerHTML = (t.n ? '<svg class="lt-vong ' + lop + '" viewBox="0 0 120 120" role="img" aria-label="' + p + '% nên thử"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="' + (v * p / 100).toFixed(1) + ' ' + v.toFixed(1) + '" transform="rotate(-90 60 60)"/><text x="60" y="66">' + p + '%</text><text class="n" x="60" y="84">nên thử</text></svg><b class="lt-xl ' + lop + '">' + chu + '</b>' : '<b class="lt-xl">Chưa có đánh giá</b><p class="mo2">Bạn chơi rồi thì viết cái đầu tiên nhé.</p>')
      + '<ul class="lt-dem"><li>' + ic('thich') + 'Nên thử<b>' + soVn(t.nen) + '</b></li><li>' + ic('che') + 'Chưa ổn<b>' + soVn(t.n - t.nen) + '</b></li><li>' + ic('loi') + 'Có báo lỗi<b>' + soVn(t.loi) + '</b></li><li>' + ic('dung') + 'Lỗi đã sửa<b>' + soVn(t.da_sua) + '</b></li></ul>';
  }
  function veViet() {
    const o = $('ltViet'), v = S.viet; if (!o) return;
    if (S.loi && !S.dangViet && !S.tong) { o.innerHTML = ''; return; }   // chưa nối được thì khỏi mời viết
    if (S.toi && !S.sua) { o.innerHTML = '<h3>Đánh giá của bạn</h3>' + the(S.toi, true); return; }
    const nut = (co, i, t) => '<button type="button" class="lt-chon ' + (co ? 'nen' : 'chua') + (v.nen === co ? ' dang' : '') + '" data-l="lt-nen" data-id="' + (co ? 1 : 0) + '" aria-pressed="' + (v.nen === co) + '">' + ic(i) + t + '</button>';
    const chip = (l, k, t, d) => '<button type="button" class="lt-chip' + (d ? ' dang' : '') + '" data-l="' + l + '" data-id="' + k + '" aria-pressed="' + !!d + '">' + t + '</button>';
    o.innerHTML = '<div class="o lt-viet"><div class="lt-viet-dau">' + (TK.nguoi ? avTag(TK.nguoi) : '') + '<b>' + (S.sua ? 'Sửa đánh giá của bạn' : 'Bạn thấy bản này thế nào?') + '</b><div class="lt-hai">' + nut(true, 'thich', 'Nên thử') + nut(false, 'che', 'Chưa ổn') + '</div></div>'
      + (v.nen === null ? '' : '<textarea id="ltChu" maxlength="2000" rows="4" placeholder="Vai nào nghe hay, chỗ nào chưa ổn?" aria-label="Nội dung đánh giá">' + esc(v.chu) + '</textarea>'
        + '<div class="lt-hang"><span>Bạn chơi trên</span>' + Object.keys(MAY).map((k) => chip('lt-tren', k, MAY[k], v.may === k)).join('') + '</div>'
        + '<div class="lt-hang"><span>Có lỗi cần sửa?</span>' + Object.keys(LOAI).map((k) => chip('lt-loi', k, LOAI[k], v.loai === k)).join('') + '</div>'
        + (v.loai ? '<div class="lt-hai-o"><label>Nhân vật<input id="ltAi" maxlength="40" value="' + esc(v.ai) + '" placeholder="ví dụ Hilda"></label><label>Ở đoạn nào<input id="ltCho" maxlength="80" value="' + esc(v.cho) + '" placeholder="ví dụ chương 3, trước trận"></label></div>' : '')
        + '<p class="loi" id="ltVietLoi"></p><div class="lt-gui"><button class="nut" type="button" data-l="lt-gui">' + (S.sua ? 'Lưu lại' : 'Đăng đánh giá') + '</button><button class="nut phu" type="button" data-l="lt-thoi">Thôi</button></div>') + '</div>';
  }
  function veLoc() {
    const o = $('ltLoc'); if (!o) return; const t = S.tong; if (!t || !t.n) { o.innerHTML = ''; return; }
    o.innerHTML = (S.qt ? '<a class="nut phu lt-vao-so" href="#lt-nhom">' + ic('so') + 'Mở sổ lỗi</a>' : '') + '<div class="lt-loc"><div class="lt-hang">' + [['tat_ca', 'Tất cả', t.n], ['nen', 'Nên thử', t.nen], ['chua', 'Chưa ổn', t.n - t.nen], ['loi', 'Có báo lỗi', t.loi]].map(([k, c, n]) => '<button type="button" class="lt-chip' + (S.loc === k ? ' dang' : '') + '" data-l="lt-loc" data-id="' + k + '" aria-pressed="' + (S.loc === k) + '">' + c + ' ' + soVn(n) + '</button>').join('') + '</div>'
      + '<label class="lt-xep">Xếp theo <select id="ltXep"><option value="hay"' + (S.xep === 'hay' ? ' selected' : '') + '>Hữu ích nhất</option><option value="moi"' + (S.xep === 'moi' ? ' selected' : '') + '>Mới nhất</option></select></label></div>';
  }
  function the(d, minh) {
    const n = d.nguoi || {}, l = d.loi;
    return '<article class="o lt-the' + (d.an ? ' an' : '') + '" data-dg="' + d.id + '"><div class="lt-nguoi">' + avTag(n) + '<div><b>' + esc(n.ten) + '</b><span>' + huyNho(n) + danhHieu(n) + '</span></div></div><div class="lt-nd">'
      + '<div class="lt-phan ' + (d.nen ? 'nen' : 'chua') + '"><i>' + ic(d.nen ? 'thich' : 'che') + '</i><div><b>' + (d.nen ? 'Nên thử' : 'Chưa ổn') + '</b><small>' + esc(MAY[d.may] || '') + (d.ban ? ' · bản ' + esc(d.ban) : '') + ' · ' + (d.sua ? 'sửa ' + ngay(d.sua) : ngay(d.tao)) + '</small></div></div>'
      + '<p class="lt-chu' + (d.chu.length > 420 ? ' gon' : '') + '">' + esc(d.chu) + '</p>' + (d.chu.length > 420 ? '<button class="nut-chu" type="button" data-l="lt-het">Đọc tiếp</button>' : '')
      + (l ? '<div class="lt-bl">' + ic('loi') + '<span><b>' + esc(LOAI[l.loai] || 'Lỗi') + '</b>' + ([l.ai, l.cho].some(Boolean) ? '<small>' + esc([l.ai, l.cho].filter(Boolean).join(' · ')) + '</small>' : '') + '</span><em class="' + esc(l.tt || '') + '">' + esc((TT[l.tt] || '') + (l.tt === 'da_sua' && l.tt_ban ? ' ở bản ' + l.tt_ban : '')) + '</em></div>' : '')
      + '<div class="lt-viec">' + (minh || d.toi ? '<button class="nut-chu" type="button" data-l="lt-sua">' + ic('but') + 'Sửa</button><button class="nut-chu" type="button" data-l="lt-xoa">Xoá</button><span class="mo">' + (d.hh ? soVn(d.hh) + ' người thấy hữu ích' : '') + '</span>'
        : '<button class="nut-chu' + (d.toi_hh ? ' dang' : '') + '" type="button" data-l="lt-hh" data-id="' + d.id + '" aria-pressed="' + !!d.toi_hh + '">' + ic('thich') + 'Hữu ích' + (d.hh ? ' ' + soVn(d.hh) : '') + '</button><button class="nut-chu" type="button" data-l="lt-tl" data-id="' + d.id + '">' + ic('tra') + 'Trả lời</button><button class="nut-chu" type="button" data-l="lt-bao" data-id="' + d.id + '" aria-label="Báo đánh giá này không phù hợp">' + ic('co') + 'Báo xấu</button>') + '</div>'
      + (S.qt && !minh ? '<div class="lt-hang lt-qt"><span>Quản lý' + (d.bao ? ' · ' + d.bao + ' lượt báo xấu' : '') + '</span>' + (l ? Object.keys(TT).map((k) => '<button type="button" class="lt-chip' + (l.tt === k ? ' dang' : '') + '" data-l="lt-qt" data-id="' + d.id + '" data-tt="' + k + '">' + TT[k] + '</button>').join('') : '') + '<button type="button" class="lt-chip" data-l="lt-an" data-id="' + d.id + '" data-an="' + (d.an ? 0 : 1) + '">' + (d.an ? 'Hiện lại' : 'Ẩn đi') + '</button></div>' : '')
      + ((d.tl || []).length ? '<ul class="lt-tl">' + d.tl.map((t) => '<li' + (t.nhom ? ' class="nhom"' : '') + '>' + avTag(t.nguoi) + '<div><b>' + esc(t.nguoi.ten) + '</b>' + (t.nhom ? '<span class="huy">Người lồng tiếng</span>' : '') + '<small>' + ngay(t.tao) + '</small><p>' + esc(t.chu) + '</p>' + (t.toi || S.qt ? '<button class="nut-chu" type="button" data-l="lt-tl-xoa" data-id="' + t.id + '">Xoá</button>' : '') + '</div></li>').join('') + '</ul>' : '')
      + (S.tl === d.id && !minh ? '<div class="lt-tl-viet"><textarea id="ltTl" rows="2" maxlength="1000" placeholder="Trả lời ' + esc(n.ten) + '" aria-label="Nội dung trả lời">' + esc(S.tlChu) + '</textarea><button class="nut nho" type="button" data-l="lt-tl-gui" data-id="' + d.id + '">Gửi</button></div>' : '') + '</div></article>';
  }
  function veDs() {
    const o = $('ltDs'); if (!o) return;
    if (S.loi) { o.innerHTML = '<div class="o trong-rong"><p>' + esc(loiChu(S.loi)) + '</p><button class="nut phu" type="button" data-l="lt-nap">Thử lại</button></div>'; return; }
    if (!S.ds) { o.innerHTML = '<p class="mo">Đang tải…</p>'; return; }
    const d = S.ds.filter((x) => !x.toi);
    o.innerHTML = (window.LT_THU ? '<p class="lt-thu">Bản xem thử: các đánh giá dưới đây là ví dụ để duyệt giao diện, không phải của người chơi thật.</p>' : '') + (d.length ? d.map((x) => the(x)).join('') : S.tong.n && !(S.toi && S.tong.n === 1) ? '<p class="mo">Không có đánh giá nào trong mục này.</p>' : '') + (S.con ? '<button class="nut phu lt-them" type="button" data-l="lt-them">Xem thêm</button>' : '');
  }
  const veDg = () => { veTong(); veViet(); veLoc(); veDs(); };
  async function nap(them) {
    const s = S, bo = them && s.ds ? s.ds.length : 0, luot = s.luot = (s.luot || 0) + 1;
    const r = await goi('bf_dg_xem', { p_phien: TK.phien || '', p_game: s.id, p_xep: s.xep, p_loc: s.loc, p_bo: bo });
    if (S !== s || s.luot !== luot) return;   // đã sang trang khác hoặc đã bấm lọc khác
    if (!r || r.loi) { s.loi = (r && r.loi) || 'may_chu'; veTong(); veViet(); veDs(); return; }
    Object.assign(s, { loi: null, tong: r.tong, con: r.con, toi: r.toi, qt: !!r.qt, tk: TK.phien, ds: them ? s.ds.concat(r.ds.filter((x) => !s.ds.some((y) => y.id === x.id))) : r.ds });
    veTong(); veLoc(); veDs(); if (!s.dangViet) veViet();
    if (s.neo) { toi(s.neo, true); setTimeout(() => { if (S === s && s.neo) toi(s.neo, true); s.neo = null; }, 700); }   // đánh giá và ảnh vừa hiện ra đẩy trang dài thêm, kéo lại đúng mục đang tới
  }
  const trong = () => ({ nen: null, chu: '', may: 'switch', loai: '', ai: '', cho: '' });
  async function lam(nut, ten, a, xong) {
    if (!TK.phien && !window.LT_THU) { bao('Đang vào tài khoản, thử lại sau vài giây nhé'); return; }
    if (nut) nut.disabled = true; const r = await goi(ten, { p_phien: TK.phien || '', ...a }); if (nut) nut.disabled = false;
    if (r && r.loi === 'can_google') { hopGoogle(ten === 'bf_lt_tai' ? 'tai' : 'vote', () => lam(null, ten, a, xong)); return; }
    if (!r || r.loi) { const c = loiChu((r && r.loi) || 'may_chu'), o = ten === 'bf_dg_ghi' && $('ltVietLoi'); if (o) o.textContent = c; else bao(c); return; }
    if (xong) xong(r);
  }
  const tim = (id) => (S.ds || []).find((x) => String(x.id) === String(id));
  const toi = (neo, lai) => { const o = $('lt-' + (neo.startsWith('cai-') && (lai || chonCach(neo.slice(4))) ? 'cach-cai' : neo)); if (!o) return; if (S && !S.ds && !lai) S.neo = neo; o.scrollIntoView({ block: 'start', behavior: lai || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  ['wheel', 'touchmove', 'keydown'].forEach((k) => addEventListener(k, () => { V.cuon = false; if (S) S.neo = null; }, { passive: true }));   // người xem tự cuộn thì thôi kéo
  function xemPhim(so, chay) {
    const g = theoId(S.id), f = g.phim[so], v = $('phimChinh'); if (!f || !v) return;
    S.phim = so; const p = poster(f); v.poster = /^https?:/.test(p) ? p : g.goc + p; v.src = /^https?:/.test(f.tep) ? f.tep : g.goc + f.tep; v.setAttribute('aria-label', f.ten);
    $('ltTenPhim').innerHTML = chuPhim(f);
    document.querySelectorAll('#ltTrang .nho button').forEach((x, i) => x.classList.toggle('dang', i === so)); if (chay) v.play().catch(() => {});
  }
  /* Link chia sẻ là một trang tĩnh nhỏ (long-tieng/<mã>/) để Facebook, Zalo hiện được ảnh bìa, mở ra thì tự vào đúng trang này. */
  async function chiaSe(g, chu) {
    const url = new URL('long-tieng/' + g.id + '/', location.origin + location.pathname).href;
    if (navigator.share && !laWin) { try { await navigator.share({ title: g.ten + ' · lồng tiếng Việt', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    h.chep(url, chu || 'Đã chép link, dán gửi cho bạn bè nhé');
  }
  /* Việc cần tài khoản đã gắn Google (tải, vote): chưa có thì mở hộp đăng nhập, xong thì làm tiếp đúng việc đó.
     app.js gọi sauGoogle() khi đăng nhập xong mà khung nút ltGNut đang mở. */
  let dangCho = null;
  const trongApp = /FBAN|FBAV|FB_IAB|Instagram|Zalo|Line\//i.test(navigator.userAgent);   // Google không cho đăng nhập trong trình duyệt nhúng của mấy app này
  function hopGoogle(viec, xong) {
    dangCho = xong; const co = TK.cau.google;
    hop('<h3 id="hopTieuDe">Đăng nhập Google để ' + (viec === 'tai' ? 'tải' : 'vote') + '</h3><p>' + (viec === 'tai' ? 'Chọn tài khoản Google của bạn là bộ cài tự tải về.' : 'Mỗi tài khoản Google có 3 phiếu, để bảng vote không bị bấm ảo.') + ' Miễn phí, chỉ cần làm một lần.</p>'
      + (trongApp ? '<p class="loi">Bạn đang mở trong một ứng dụng khác. Bấm nút ba chấm, chọn mở bằng Chrome hoặc Safari rồi đăng nhập nhé.</p>' : co ? '<div class="gbtn lt-g" id="ltGNut"><p class="mo">Đang mở nút Google…</p></div>' : '<p class="loi">Chưa kết nối được Google. Kiểm tra mạng rồi tải lại trang nhé.</p><button class="nut" type="button" id="ltGLai">Tải lại trang</button>')
      + '<p class="mo lt-nho">Trang chỉ lưu mã số tài khoản Google và email đã che bớt, không đăng gì lên Google của bạn. <a class="lt-a" href="quyen-rieng-tu.html" target="_blank" rel="noopener">Quyền riêng tư</a></p><button class="nut phu" type="button" data-h="dong">Để sau</button>');
    if ($('ltGNut')) h.nutGoogle($('ltGNut')); else if ($('ltGLai')) $('ltGLai').onclick = () => location.reload();
  }
  function taiBo() {
    const g = S && theoId(S.id); if (!g || !g.tai || !g.tai.google) return;
    if (!laWin) return chiaSe(g, 'Đã chép link, mở trên máy tính để tải');
    if (!h.coCach('google')) return hopGoogle('tai', taiBo);
    lam(document.querySelector('#ltMua [data-l="lt-tai"]'), 'bf_lt_tai', { p_game: g.id }, (r) => { if (/^https:/.test(r.url || '')) location.href = r.url; hopQr(g, r.url || '#'); });
  }

  // ----- Sổ lỗi của nhóm (#lt-nhom): gom mọi báo lỗi về một chỗ, đổi trạng thái, trả lời, chép ra để đi sửa -----
  let W = null;
  const MUC = [['dang_xem', 'Mới báo'], ['dang_sua', 'Đang sửa'], ['da_sua', 'Đã sửa'], ['khong_sua', 'Giữ nguyên'], ['xau', 'Bị báo xấu'], ['ban', 'Nơi bán lại']];
  const laNhom = () => !!(TK.nguoi && TK.nguoi.quan_tri === 'chu');
  /* Lỗi chỉ được ghi là đã sửa ở bản mới hơn bản lúc báo: bản đang đăng mới hơn thì lấy nó, không thì gợi ý số kế tiếp */
  const banSua = (g, d) => (d.some((x) => x && x.ban === g.ban) ? g.ban.replace(/\d+$/, (n) => Number(n) + 1) : g.ban);
  const noiLoi = (l) => [l.ai, l.cho].filter(Boolean).join(' · ');
  const dongSo = (d) => {
    const n = d.nguoi || {}, l = d.loi;
    return '<article class="o lt-so-dong' + (d.an ? ' an' : '') + '"><div class="lt-so-dau">' + (l ? '<b>' + esc(LOAI[l.loai] || 'Lỗi') + '</b><span>' + esc(noiLoi(l) || 'không ghi chỗ nào') + '</span>' : '<b>' + (d.nen ? 'Nên thử' : 'Chưa ổn') + '</b>') + (W.muc === 'xau' ? '<em>' + (d.an ? 'Đang ẩn' : d.bao + ' lượt báo xấu') + '</em>' : l && l.tt === 'da_sua' && l.tt_ban ? '<em class="da_sua">bản ' + esc(l.tt_ban) + '</em>' : '') + '</div>'
      + '<p class="lt-chu">' + esc(d.chu) + '</p><small class="mo">' + esc(n.ten) + ' · ' + esc(MAY[d.may] || '') + (d.ban ? ' · bản ' + esc(d.ban) : '') + ' · ' + ngay(d.sua || d.tao) + (d.hh ? ' · ' + soVn(d.hh) + ' người thấy hữu ích' : '') + '</small>'
      + (d.tl || []).filter((t) => t.nhom).map((t) => '<p class="lt-so-tl"><b>Đã trả lời</b> ' + esc(t.chu) + '</p>').join('')
      + '<div class="lt-hang">' + (W.muc === 'xau' ? '<button class="lt-chip" type="button" data-l="lt-so-an" data-id="' + d.id + '" data-an="' + (d.an ? 0 : 1) + '">' + (d.an ? 'Hiện lại' : 'Ẩn đi') + '</button>' + (d.an ? '' : '<button class="lt-chip" type="button" data-l="lt-so-an" data-id="' + d.id + '" data-an="0">Không sao, bỏ qua</button>')
        : Object.keys(TT).map((k) => '<button class="lt-chip' + (l && l.tt === k ? ' dang' : '') + '" type="button" data-l="lt-so-tt" data-id="' + d.id + '" data-tt="' + k + '" aria-pressed="' + !!(l && l.tt === k) + '">' + (k === 'dang_xem' ? 'Mới báo' : TT[k]) + '</button>').join('') + '<button class="nut-chu" type="button" data-l="lt-so-tl" data-id="' + d.id + '">' + ic('tra') + 'Trả lời</button>') + '</div>'
      + (W.tl === d.id ? '<div class="lt-tl-viet"><textarea id="ltSoTl" rows="2" maxlength="1000" placeholder="Trả lời ' + esc(n.ten) + ', ai xem trang cũng đọc được" aria-label="Nội dung trả lời">' + esc(W.tlChu || '') + '</textarea><button class="nut nho" type="button" data-l="lt-so-tl-gui" data-id="' + d.id + '">Gửi</button></div>' : '') + '</article>';
  };
  /* Link do người lạ gửi: chỉ hiện chữ và cho chép, không bấm mở được */
  const dongBan = (x) => '<article class="o lt-so-dong' + (x.xong ? ' an' : '') + '"><div class="lt-so-dau"><b class="lt-so-noi">' + esc(x.noi) + '</b><em' + (x.xong ? ' class="da_sua">Xong' : '>Chưa xử lý') + '</em></div>' + (x.chu ? '<p class="lt-chu">' + esc(x.chu) + '</p>' : '') + '<small class="mo">' + ngay(x.tao) + '</small>'
    + '<div class="lt-hang"><button class="lt-chip" type="button" data-l="lt-so-chep-noi" data-id="' + x.id + '">Chép link</button><button class="lt-chip" type="button" data-l="lt-so-xong" data-id="' + x.id + '" data-xong="' + (x.xong ? 0 : 1) + '">' + (x.xong ? 'Mở lại' : 'Đánh dấu xong') + '</button></div></article>';
  function veSo() {
    const o = $('ltSo'); if (!o) return; const g = theoId(W.id), dem = W.dem || {};
    const chip = (l, id, chu, n, dang) => '<button type="button" class="lt-chip' + (dang ? ' dang' : '') + '" data-l="' + l + '" data-id="' + esc(id) + '" aria-pressed="' + !!dang + '">' + esc(chu) + (n === undefined ? '' : ' ' + soVn(n)) + '</button>';
    const loi = !['xau', 'ban'].includes(W.muc), loc = loi && W.ds ? Object.keys(W.loai || {}).sort((a, b) => W.loai[b] - W.loai[a]) : [];
    o.innerHTML = (ds().length > 1 ? '<label class="lt-xep">Bản <select id="ltSoGame">' + ds().map((x) => '<option value="' + esc(x.id) + '"' + (x.id === W.id ? ' selected' : '') + '>' + esc(x.ten) + '</option>').join('') + '</select></label>' : '')
      + '<div class="lt-so-muc" role="tablist">' + MUC.map(([k, t]) => '<button type="button" role="tab" aria-selected="' + (k === W.muc) + '"' + (k === W.muc ? ' class="dang"' : '') + ' data-l="lt-so-muc" data-id="' + k + '"><b>' + (dem[k] === undefined ? '–' : soVn(dem[k])) + '</b><span>' + t + '</span></button>').join('') + '</div>'
      + (loi && (loc.length > 1 || W.loai1) ? '<div class="lt-hang"><span>Loại lỗi</span>' + loc.map((k) => chip('lt-so-loai', k, LOAI[k] || k, W.loai[k], W.loai1 === k)).join('') + '</div>' : '')
      + (loi && ((W.ai || []).length > 1 || W.ai1) ? '<div class="lt-hang"><span>Nhân vật</span>' + (W.ai || []).map((x) => chip('lt-so-ai', x.ai, x.ai, x.n, W.ai1 === x.ai)).join('') + '</div>' : '')
      + (W.muc === 'dang_sua' && W.ds && W.ds.length ? '<div class="o lt-ra"><div><b>Bản mới đã đăng?</b><p class="mo2">Ghi mọi lỗi đang sửa thành đã sửa. Người báo nhận thư trong hộp thư.</p></div><label>Số bản<input id="ltSoBan" maxlength="20" inputmode="decimal" value="' + esc(W.ban) + '"></label><button class="nut" type="button" data-l="lt-so-ra">Ghi đã sửa</button></div>' : '')
      + (W.loi ? '<div class="o trong-rong"><p>' + esc(loiChu(W.loi)) + '</p><button class="nut phu" type="button" data-l="lt-so-nap">Thử lại</button></div>'
        : !W.ds ? '<p class="mo">Đang tải…</p>'
        : !W.ds.length ? '<div class="o trong-rong"><p>' + (W.muc === 'dang_xem' ? 'Không còn lỗi nào mới.' : 'Mục này đang trống.') + '</p></div>'
        : (loi ? '<div class="lt-so-chep"><button class="nut-chu" type="button" data-l="lt-so-chep">' + ic('so') + 'Chép danh sách để đi sửa</button></div>' : '') + W.ds.map(W.muc === 'ban' ? dongBan : dongSo).join('') + (W.con ? '<button class="nut phu lt-them" type="button" data-l="lt-so-them">Xem thêm</button>' : ''));
    if (g && W.tl && $('ltSoTl') && W.focus) { $('ltSoTl').focus(); W.focus = false; }
  }
  async function napSo(them) {
    const w = W, luot = w.luot = (w.luot || 0) + 1;
    const r = await goi('bf_lt_so', { p_phien: TK.phien || '', p_game: w.id, p_muc: w.muc, p_loai: w.loai1 || null, p_ai: w.ai1 || null, p_bo: them && w.ds ? w.ds.length : 0 });
    if (W !== w || w.luot !== luot) return;
    if (!r || r.loi) { w.loi = (r && r.loi) || 'may_chu'; return veSo(); }
    Object.assign(w, { loi: null, dem: r.dem, loai: r.loai, ai: r.ai, con: r.con, tk: TK.phien, ds: them ? w.ds.concat(r.ds.filter((x) => !w.ds.some((y) => y.id === x.id))) : r.ds });
    if (w.muc === 'dang_sua' && !w.banTay) w.ban = banSua(theoId(w.id), w.ds);
    veSo();
  }
  const doiMuc = (x) => { Object.assign(W, { ds: null, tl: null, tlChu: '', loai1: '', ai1: '', con: false }, x); veSo(); napSo(); };
  /* Chữ thuần, mỗi lỗi một dòng: dán vào tin nhắn hay bảng tính đều được */
  const dsChu = () => W.ds.map((d, i) => (i + 1) + '. [' + ((d.loi && LOAI[d.loi.loai]) || 'Lỗi') + '] ' + (noiLoi(d.loi || {}) || 'không ghi chỗ nào') + ' (' + (MAY[d.may] || '') + ', bản ' + d.ban + '): ' + d.chu.replace(/\s+/g, ' ')).join('\n');
  function soBam(b, l, id) {
    if (!W) return; const d = (W.ds || []).find((x) => String(x.id) === String(id)), xong = (chu) => () => { bao(chu); napSo(); };
    if (l === 'muc') doiMuc({ muc: id });
    else if (l === 'loai') { W.loai1 = W.loai1 === id ? '' : id; napSo(); }
    else if (l === 'ai') { W.ai1 = W.ai1 === id ? '' : id; napSo(); }
    else if (l === 'nap') { W.loi = null; veSo(); napSo(); }
    else if (l === 'them') napSo(true);
    else if (l === 'tt') { if (d.loi && d.loi.tt === b.dataset.tt) return; const ban = banSua(theoId(W.id), [d]); lam(b, 'bf_dg_qt', { p_id: d.id, p_tt: b.dataset.tt, p_tt_ban: ban }, xong(b.dataset.tt === 'da_sua' ? 'Đã ghi: sửa ở bản ' + ban : 'Đã chuyển sang ' + (b.dataset.tt === 'dang_xem' ? 'Mới báo' : TT[b.dataset.tt]))); }
    else if (l === 'tl') { W.tl = W.tl === d.id ? null : d.id; W.tlChu = ''; W.focus = true; veSo(); }
    else if (l === 'tl-gui') { if ((W.tlChu || '').trim().length < 2) return; lam(b, 'bf_dg_tl', { p_id: d.id, p_chu: W.tlChu.trim() }, () => { W.tl = null; W.tlChu = ''; bao('Đã trả lời'); napSo(); }); }
    else if (l === 'an') lam(b, 'bf_dg_qt', { p_id: d.id, p_an: b.dataset.an === '1' }, xong(b.dataset.an === '1' ? 'Đã ẩn khỏi trang' : 'Đã xong'));
    else if (l === 'chep-noi') h.chep(d.noi, 'Đã chép');
    else if (l === 'xong') lam(b, 'bf_lt_ban_xong', { p_id: d.id, p_xong: b.dataset.xong === '1' }, xong(b.dataset.xong === '1' ? 'Đã đánh dấu xong' : 'Đã mở lại'));
    else if (l === 'chep') {
      hop('<h3 id="hopTieuDe">Danh sách để đi sửa</h3><p>' + W.ds.length + ' lỗi đang hiện' + (W.con ? ', bấm Xem thêm ở cuối trang để lấy tiếp' : '') + '.</p><div class="lt-ban"><textarea id="ltSoDs" rows="9" readonly aria-label="Danh sách lỗi">' + esc(dsChu()) + '</textarea></div><button class="nut" type="button" id="ltSoChep">Chép</button><button class="nut phu" type="button" data-h="dong">Đóng</button>');
      $('ltSoChep').onclick = () => { h.chep($('ltSoDs').value, 'Đã chép danh sách'); };
    } else if (l === 'ra') {
      const ban = $('ltSoBan').value.trim(), n = (W.dem || {}).dang_sua || W.ds.length;
      if (!/^\d[\d.]*$/.test(ban)) { bao('Số bản ghi kiểu 1.0.1 nhé'); $('ltSoBan').focus(); return; }
      hop('<h3 id="hopTieuDe">Ghi ' + soVn(n) + ' lỗi là đã sửa ở bản ' + esc(ban) + '?</h3><p>Mỗi người báo nhận một thư mời cài bản mới. Thư đã gửi không thu lại được.</p><button class="nut" type="button" id="ltSoRa">Ghi đã sửa</button><button class="nut phu" type="button" data-h="dong">Thôi</button>');
      $('ltSoRa').onclick = (x) => lam(x.currentTarget, 'bf_lt_ra_ban', { p_game: W.id, p_ban: ban }, (r) => { dongHop(); bao('Đã ghi ' + soVn(r.n) + ' lỗi' + (r.con ? ', còn ' + soVn(r.con) + ' lỗi báo ở chính bản ' + ban : '')); napSo(); });
    }
  }
  function moSo() {
    if (!laNhom()) { W = null; $('trang').innerHTML = '<a class="ve-lai" href="#long-tieng">' + ic('ve') + 'Lồng tiếng game</a><h2>Sổ lỗi</h2><div class="o"><p class="mo2">Trang này chỉ dành cho Tý Bặm.</p></div>'; return; }
    if (W && $('ltSo')) { if (W.tk !== TK.phien) napSo(); return; }
    const g = ds()[0]; W = { id: g.id, muc: 'dang_xem', ban: g.ban, tk: TK.phien };
    $('trang').innerHTML = '<a class="ve-lai" href="#lt-' + esc(g.id) + '">' + ic('ve') + 'Trang bản lồng tiếng</a><h2>Sổ lỗi</h2>' + (window.LT_THU ? '<p class="lt-thu">Bản xem thử: các dòng dưới đây là ví dụ.</p>' : '') + '<div id="ltSo"></div>';
    veSo(); napSo();
  }

  $('trang').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l^="lt-"]'); if (!b) return; const l = b.dataset.l, id = b.dataset.id;
    if (l === 'lt-qr') return hopQr(theoId(b.dataset.ma));
    if (l === 'lt-xem') { xem = Number(b.dataset.so); location.hash = '#lt-' + id; return; }
    if (l.startsWith('lt-so-')) return soBam(b, l.slice(6), id);
    if (l.startsWith('lt-vote')) return voteBam(b, l, id);
    if (!S) return; const v = S.viet;
    if (l === 'lt-phim') xemPhim(Number(b.dataset.so), true);
    else if (l === 'lt-toi') toi(id);
    else if (l === 'lt-tai') taiBo();
    else if (l === 'lt-chia') chiaSe(theoId(S.id));
    else if (l === 'lt-ban') hopBan();
    else if (l === 'lt-may') { cachMay = id; cachKieu = ''; veCach(l); }
    else if (l === 'lt-cach') { cachKieu = id; veCach(l); }
    else if (l === 'lt-nen') { const moi = v.nen === null; v.nen = id === '1'; S.dangViet = true; veViet(); if (moi) $('ltChu').focus(); }
    else if (l === 'lt-tren') { v.may = id; veViet(); }
    else if (l === 'lt-loi') { v.loai = v.loai === id ? '' : id; veViet(); }
    else if (l === 'lt-thoi') { S.viet = trong(); S.sua = S.dangViet = false; veViet(); }
    else if (l === 'lt-gui') { if (v.chu.trim().length < 5) { $('ltVietLoi').textContent = loiChu('dg_sai'); return; } lam(b, 'bf_dg_ghi', { p_game: S.id, p_nen: v.nen, p_chu: v.chu.trim(), p_may: v.may, p_ban: theoId(S.id).ban, p_loi: v.loai ? { loai: v.loai, ai: v.ai, cho: v.cho } : null }, () => { bao(S.sua ? 'Đã lưu' : 'Đã đăng, cảm ơn bạn'); S.viet = trong(); S.sua = S.dangViet = false; nap(); }); }
    else if (l === 'lt-sua') { const d = S.toi, x = d.loi || {}; S.viet = { nen: d.nen, chu: d.chu, may: d.may, loai: x.loai || '', ai: x.ai || '', cho: x.cho || '' }; S.sua = S.dangViet = true; veViet(); toi('danh-gia'); }
    else if (l === 'lt-xoa') { hop('<h3 id="hopTieuDe">Xoá đánh giá của bạn?</h3><p>Lượt hữu ích và các trả lời bên dưới cũng mất theo.</p><button class="nut nguy" type="button" id="ltXoaThat">Xoá</button><button class="nut phu" type="button" data-h="dong">Thôi</button>'); $('ltXoaThat').onclick = (x) => lam(x.currentTarget, 'bf_dg_xoa', { p_game: S.id }, () => { dongHop(); bao('Đã xoá'); nap(); }); }
    else if (l === 'lt-hh') { const d = tim(id), co = !d.toi_hh; lam(b, 'bf_dg_hh', { p_id: d.id, p_co: co }, (r) => { d.toi_hh = co; d.hh = r.hh; veDs(); }); }
    else if (l === 'lt-tl') { S.tl = String(S.tl) === id ? null : tim(id).id; S.tlChu = ''; veDs(); if ($('ltTl')) $('ltTl').focus(); }
    else if (l === 'lt-tl-gui') { if ((S.tlChu || '').trim().length < 2) return; lam(b, 'bf_dg_tl', { p_id: tim(id).id, p_chu: S.tlChu.trim() }, () => { S.tl = null; S.tlChu = ''; bao('Đã trả lời'); nap(); }); }
    else if (l === 'lt-tl-xoa') lam(b, 'bf_dg_tl_xoa', { p_id: Number(id) }, () => nap());
    else if (l === 'lt-bao') lam(b, 'bf_dg_bao', { p_id: Number(id) }, () => bao('Đã báo cho Tý Bặm'));
    else if (l === 'lt-qt') lam(b, 'bf_dg_qt', { p_id: Number(id), p_tt: b.dataset.tt, p_tt_ban: banSua(theoId(S.id), [tim(id)]) }, () => nap());
    else if (l === 'lt-an') lam(b, 'bf_dg_qt', { p_id: Number(id), p_an: b.dataset.an === '1' }, () => nap());
    else if (l === 'lt-het') { b.previousElementSibling.classList.remove('gon'); b.remove(); }
    else if (l === 'lt-loc') { S.loc = id; veLoc(); nap(); }
    else if (l === 'lt-them') nap(true);
    else if (l === 'lt-nap') { S.loi = null; veDs(); nap(); }
  });
  $('trang').addEventListener('input', (e) => { if (W) { if (e.target.id === 'ltSoTl') W.tlChu = e.target.value; else if (e.target.id === 'ltSoBan') { W.ban = e.target.value; W.banTay = true; } } if (!S) return; const k = { ltChu: 'chu', ltAi: 'ai', ltCho: 'cho' }[e.target.id]; if (k) S.viet[k] = e.target.value; else if (e.target.id === 'ltTl') S.tlChu = e.target.value; });
  $('trang').addEventListener('change', (e) => { if (W && e.target.id === 'ltSoGame') { const g = theoId(e.target.value); doiMuc({ id: g.id, ban: g.ban, banTay: false }); } if (S && e.target.id === 'ltXep') { S.xep = e.target.value; nap(); } });
  $('trang').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'ltVoteTen') { e.preventDefault(); document.querySelector('[data-l="lt-vote-them"]').click(); } });
  let xem = null;

  return {
    co: (id) => id === 'nhom' || id === 'vote' || !!theoId(id), khoiNha,
    tieuDe: (tu) => { const g = tu.t === 'lt' && theoId(tu.id); return (g ? g.ten + ' · ' : '') + 'Lồng tiếng game'; },   // chữ trên thẻ trình duyệt
    timKq, nguonTin,
    // Vẽ trang. Đang đứng đúng trang rồi thì để yên (không mất chữ đang gõ, clip đang xem), chỉ tải lại đánh giá khi đổi tài khoản.
    ve(tu) {
      if (tu.id === 'nhom') { S = null; return moSo(); }
      W = null;
      if (tu.t === 'long-tieng' || tu.id === 'vote') {   // đang đứng ở danh sách rồi thì để yên, chỉ nạp lại bảng vote khi đổi tài khoản
        const moi = !$('ltVoteDs'); S = null; if (moi) $('trang').innerHTML = pDs();
        if (tu.id === 'vote' && (moi || V.o !== 'vote')) V.cuon = true; V.o = tu.id || ''; if (!$('ltVoteDs')) return;
        if (moi) veVote(); setTimeout(cuonVote, 0); if (!V.d || V.tk !== TK.phien || moi) napVote(); else setTimeout(() => { V.cuon = false; }, 50); return;
      }
      if (S && S.id === tu.id && $('ltTrang')) { $('ltMua').innerHTML = pMua(theoId(tu.id)); if (S.tk !== TK.phien) nap(); return; }
      S = { id: tu.id, phim: xem || 0, xep: 'hay', loc: 'tat_ca', viet: trong(), tk: TK.phien }; const chay = xem !== null; xem = null;
      $('trang').innerHTML = pTrang(theoId(tu.id)); veDg(); nap(); if (chay) $('phimChinh').play().catch(() => {});
    },
    toi, sauGoogle: () => { const f = dangCho; dangCho = null; if (f) f(); },
  };
};
