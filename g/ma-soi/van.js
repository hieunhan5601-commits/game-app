// Màn chơi, dùng chung cho hai kiểu:
//  · chơi với máy: một người thật, máy đóng các ghế còn lại, luật chạy ngay trong trang (biến s giữ cả ván);
//  · phòng nhiều điện thoại (phong.js): luật chạy ở máy chủ, trang này chỉ nhận góc nhìn của đúng ghế mình.
// Phần vẽ chỉ đọc V (góc nhìn ghế mình), D (góc nhìn người dẫn), X (phần cả làng biết), nên hai kiểu dùng chung một màn.
{
const { taoVan, apDung, apDungDan, toiHan, bienNien, mocKe } = M_van, { gocNhin, gocNhinChung, gocNhinDan } = M_goc_nhin, { VAI_DE, laChonDuoc, choCua, soiToiDa, soiDacBiet, goiYBo, xepBo, doiLa, doiSoi, uocDem } = M_bo_bai, { loiDan } = M_dan, { KHO } = M_kho, { soTay, soGhi, tinhHinh, tenGoi } = M_so_tay;
const { VAI, THANG_KHI, MOI_VAI } = M_vai, { NHIP_DEM, banBacGoiY } = M_cau_hinh;
const $ = (q, g = document) => g.querySelector(q), moi = (a) => a[Math.floor(Math.random() * a.length)];
const TEN_CHOI = ['Bạn', 'An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khoa', 'Lan', 'Minh', 'Nga', 'Oanh', 'Phúc', 'Quân', 'Sơn', 'Thảo', 'Tú', 'Uyên', 'Vinh', 'Yến', 'Đạt'];
let TEN = TEN_CHOI; // người dẫn không ngồi ghế nào, nên lúc đó ghế 0 cũng là máy
let s = null, V = null, D = null, X = null, BN = null, phong = null; // phong: phòng nhiều máy đang nối (phong.js), null là chơi với máy
const laDan = () => !!D, toi = () => (V ? V.ghe : 0);
/** Ván chơi với máy vừa đổi: tính lại góc nhìn. Phòng thật thì phong.js đặt thẳng V, D, X từ máy chủ. */
function nhinLai() {
  if (!s) { V = D = X = BN = null; return; }
  D = s.nguoiDan !== null ? gocNhinDan(s) : null; V = D ? null : gocNhin(s, 0); X = D ? D.chung : V; BN = bienNien(s);
}
const anh = (v) => `img/vai_${v === 'dan' ? 'dan_lang' : v}.webp`;

/* ---------- hình ký hiệu ---------- */
const NET = {
  xem: '<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  che: '<path d="M12 3l8 3v6c0 5-3.5 7.8-8 9-4.500-1.200-8-4-8-9V6z"/>',
  can: '<path d="M4 6c2 1.500 14 1.500 16 0-.5 5-1.500 9-3.500 12L14 10h-4L7.500 18C5.500 15 4.500 11 4 6z"/>',
  cuu: '<path d="M9 3h6M10 3v5l-4 7a4 4 0 0 0 3.500 6h5A4 4 0 0 0 18 15l-4-7V3"/><path d="M12 12v5M9.500 14.500h5"/>',
  doc: '<path d="M9 3h6M10 3v5l-4 7a4 4 0 0 0 3.500 6h5A4 4 0 0 0 18 15l-4-7V3"/><path d="M10 13l4 4M14 13l-4 4"/>',
  duyen: '<path d="M12 20s-8-5-8-11a4.300 4.300 0 0 1 8-2.200A4.300 4.300 0 0 1 20 9c0 6-8 11-8 11z"/>',
  than_tuong: '<path d="M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 16.900 6.400 20l1.300-6.200L3 9.500l6.300-.7z"/>',
  ngui: '<circle cx="7" cy="10" r="1.800"/><circle cx="12" cy="7" r="1.800"/><circle cx="17" cy="10" r="1.800"/><path d="M12 12c-3 0-5 3-5 5s2 2.500 5 2.500 5-.5 5-2.500-2-5-5-5z"/>',
  he: '<path d="M2 12s4-5 10-5 10 5 10 5M4 16l2-2.500M12 18v-3M20 16l-2-2.500"/>',
  nguyen: '<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
  me: '<path d="M4 20L18 6M15 4l5 5M9 13l1 1M12 10l1 1"/>',
  doi: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  to: '<path d="M12 3c1 3 4 4 4 7.500a4 4 0 0 1-8 0C8 8 10.500 7 12 3zM10.500 15l.7 6h1.600l.7-6"/>',
  xu: '<path d="M6 3h12M12 3v7"/><circle cx="12" cy="15" r="5"/>',
  bau: '<path d="M4 18h16M4 15l-1-8 5 3.500L12 5l4 5.500L21 7l-1 8z"/>',
  ban: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  nghi: '<path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300"/><path d="M12 18.500v.1"/>',
  giu: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.500"/>',
  tieng: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  tat: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
  dung: '<path d="M8.500 5v14M15.500 5v14"/>', chay: '<path d="M7 4.500v15l12-7.500z"/>',
  qua: '<path d="M5 5v14l9-7zM18 5v14"/>',
};
Object.assign(NET, {
  can_soi: NET.can, truyen: NET.bau, can_them: NET.can, do: NET.xem,
  chon_phe: '<path d="M12 21V11M12 11L5 4M12 11l7-7M5 9V4h5M14 4h5v5"/>', muon: '<path d="M8 4h9v12H8zM5 8v12h9"/>', goi_hon: '<path d="M12 3c-4 0-6 3-6 7v10l2.500-2 1.800 2 1.700-2 1.700 2 1.800-2L18 20V10c0-4-2-7-6-7zM9.500 10v.1M14.500 10v.1"/>',
  bit: '<path d="M4 6h16v10h-9l-5 4v-4H4zM9 9l6 5M15 9l-6 5"/>', phan: '<path d="M5 20h9M7 11l6-6M10 14l6-6M9 7l5 5M13.500 11.500L20 18"/>', cam: '<path d="M4 6h16v10h-9l-5 4v-4H4zM8 11h8"/>',
});
const net = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${NET[k]}</svg>`;
const TEN_LA = { xem: 'Soi', che: 'Che', can: 'Cắn', cuu: 'Bình cứu', doc: 'Bình độc', duyen: 'Duyên', than_tuong: 'Thần tượng', ngui: 'Ngửi', he: 'Hé mắt', nguyen: 'Nguyền', can_soi: 'Cắn Sói', me: 'Sáo', doi: 'Đổi lá', to: 'Phiếu', xu: 'Treo', bau: 'Bầu', truyen: 'Trao chức', ban: 'Bắn', nghi: 'Nghi', can_them: 'Cắn thêm', chon_phe: 'Chọn phe', muon: 'Mượn', do: 'Dò', goi_hon: 'Gọi hồn', bit: 'Bùa', phan: 'Phán' };
const LA_GIUA = ['he', 'doi', 'chon_phe', 'phan']; // những lá đặt vào giữa bàn, không đặt lên người
const BAO_LAM = { xem: 'Kéo lá Soi lên một người.', che: 'Kéo lá Che lên một người.', can: 'Kéo lá Cắn lên một người. Cả bầy phải chọn cùng người.', duyen: 'Kéo hai lá Duyên lên hai người.', than_tuong: 'Kéo lá lên người bạn chọn.', ngui: 'Kéo lá Ngửi lên người ngồi giữa.', he: 'Dám hé mắt thì kéo lá vào giữa.', nguyen: 'Kéo lá Nguyền lên người đó, hoặc thôi.', can_soi: 'Kéo lá lên một con Sói, hoặc thôi.', me: 'Kéo hai lá Sáo lên hai người.', doi: 'Kéo lá lên lá dư bạn muốn lấy.', to: 'Nghi ai thì kéo phiếu lên người đó.', xu: 'Treo thì kéo lên người đó. Tha thì kéo vào giữa.', bau: 'Kéo lá Bầu lên một người.', truyen: 'Kéo lá lên người nhận chức.', ban: 'Kéo lá Bắn lên một người.', can_them: 'Kéo lá lên một người nữa, hoặc thôi.', chon_phe: 'Kéo lá vào bên bạn chọn.', muon: 'Kéo lá Mượn lên một người. Người đó chết thì bạn nhận lá của họ.', do: 'Kéo lá Dò lên người bạn nghi là Tiên tri.', goi_hon: 'Kéo lá Gọi hồn lên một người đã chết.', bit: 'Kéo lá Bùa lên người mai phải im, hoặc thôi.', phan: 'Muốn mai xử hai lượt thì kéo lá vào giữa, hoặc thôi.' };

/* ---------- màn chủ phòng: cấp, số người, số Sói, lá vai, luật nhà ---------- */
const CAI0 = { vaiTro: 'choi', cap: 'de', so: 6, soi: null, la: null, phut: null, nhip: 'vua', lo: false }; // soi, la, phut null = theo gợi ý
let cai = { ...CAI0 };
try { const cu = JSON.parse(localStorage.getItem('msoi_cai') ?? 'null'); if (cu) for (const k in CAI0) if (typeof cu[k] === typeof CAI0[k] || cu[k] === null || CAI0[k] === null) cai[k] = cu[k]; } catch { /* máy không cho nhớ thì thôi */ }
const chonCua = (c) => (c.la === null ? goiYBo(c.cap, Math.min(20, Math.max(6, c.so))) : { cap: c.cap, so: c.so, soi: c.soi, la: c.la.filter((v) => laChonDuoc(c.cap).includes(v)) });
const phutCua = (c) => c.phut ?? banBacGoiY(c.so);
const phutChu = (g) => { const n = Math.max(1, Math.round(g / 30)); return n === 1 ? 'nửa phút' : `${Math.floor(n / 2)} phút${n % 2 ? ' rưỡi' : ''}`; };
const NGU = ['tho_san', 'gia_lang', 'thang_ngoc', 'the_mang', 'dat_gau', 'hiep_si', 'mau_soi', 'bi_nguyen', 'mang_benh']; // đêm không ai gọi riêng
const DOI_PHE = ['con_hoang', 'cho_soi', 'song_trung', 'ke_trom'];
const NHOM_LA = [['Phe Dân, có việc ban đêm', (v) => VAI[v].phe === 'dan' && !DOI_PHE.includes(v) && !NGU.includes(v)], ['Phe Dân, đêm không ai gọi', (v) => NGU.includes(v)], ['Có thể đổi phe hoặc đổi lá', (v) => DOI_PHE.includes(v)], ['Phe Sói', (v) => VAI[v].soi && v !== 'soi_trang' || VAI[v].phe === 'soi'], ['Thắng một mình', (v) => ['soi_trang', 'thoi_sao', 'chan_doi'].includes(v)]];
/** Màn xếp bộ bài. c: cài đặt đang có · doi(c mới): nhận bản mới · khoa: chỉ xem · cung: số người đã cố định (phòng thật). */
function veBoBai(o, c, doi, { khoa = false, cung = false } = {}) {
  const b = chonCua(c), k = xepBo(b, c.lo), nut = (l, v, t, on) => `<button type="button" data-l="${l}" data-v="${v}" aria-pressed="${!!on}" ${khoa ? 'disabled' : ''}>${t}</button>`;
  const the = (v) => { const on = b.la.includes(v), n = choCua(v); return `<li><button type="button" class="lb ${on ? 'on' : ''}" data-l="la" data-v="${v}" aria-pressed="${on}" ${khoa ? 'disabled' : ''}><img src="${anh(v)}" alt="" loading="lazy"><b>${VAI[v].ten}${n > 1 ? ` ×${n}` : ''}</b></button><button type="button" class="hoi" data-l="hoi" data-v="${v}" aria-label="${VAI[v].ten} làm gì">?</button></li>`; };
  const ds = laChonDuoc(c.cap), co = (n) => ds.filter(n).filter((v) => !khoa || b.la.includes(v)), dem = k.bo ? uocDem(k.bo, NHIP_DEM[c.nhip]) : null, thuong = b.soi - soiDacBiet(b);
  const mo = o.querySelector('.bb-la')?.scrollLeft;
  o.innerHTML = `<div class="bb-cap" role="group" aria-label="Cấp">${[['de', 'Dễ', 'Bàn mới chơi. 11 lá vai, chiêu nào cũng một câu là hiểu.'], ['kho', 'Khó', `Đủ ${laChonDuoc('kho').length} lá. Có người đổi phe, có người thắng một mình.`]].map(([v, t, m]) => `<button type="button" data-l="cap" data-v="${v}" aria-pressed="${c.cap === v}" ${khoa ? 'disabled' : ''}><b>${t}</b><span>${m}</span></button>`).join('')}</div>
   <div class="bb-so">${cung ? '' : `<div><span>Số người</span>${tangGiam('so', b.so, 6, 20, khoa)}</div>`}<div><span>Số Sói</span>${tangGiam('soi', b.soi, Math.max(1, soiDacBiet(b)), soiToiDa(b), khoa)}</div>${c.la !== null && !khoa ? '<button type="button" class="bb-lai" data-l="lai">Theo gợi ý</button>' : ''}</div>
   <div class="bb-tom ${k.loi ? 'loi' : ''}" role="status">${k.loi ? `<strong>${k.loi}</strong>` : `<ul>${[['soi', thuong], ...b.la.map((v) => [v, choCua(v)]), ['dan', k.dan]].filter(([, n]) => n > 0).map(([v, n]) => `<li><img src="${anh(v)}" alt="${VAI[v].ten}" title="${VAI[v].ten}">${n > 1 ? `<u>${n}</u>` : ''}</li>`).join('')}</ul><p>${b.so} lá · đêm đầu chừng ${phutChu(dem.dau)}${Math.abs(dem.dau - dem.sau) > 14 ? `, các đêm sau ${phutChu(dem.sau)}` : ''}</p>`}${k.nhac.map((x) => `<p class="nhac">${x}</p>`).join('')}</div>
   ${NHOM_LA.map(([t, f]) => { const x = co(f); return x.length ? `<h3>${t}</h3><ul class="bb-la">${x.map(the).join('')}</ul>` : ''; }).join('')}
   <p class="bb-nho">Chỗ còn lại là Dân làng. Máy trộn rồi chia ngẫu nhiên, chủ phòng cũng không biết ai cầm lá gì.</p>
   <h3>Luật nhà</h3><div class="bb-luat"><div><span>Bàn bạc ngày đầu</span><div class="chon">${[120, 180, 300, 420].map((v) => nut('phut', v, v / 60 + ' phút', phutCua(c) === v)).join('')}</div></div>
   <div class="${c.vaiTro === 'dan' ? 'an' : ''}"><span>Nhịp gọi vai ban đêm</span><div class="chon">${[['nhanh', 'Nhanh'], ['vua', 'Vừa'], ['cham', 'Chậm']].map(([v, t]) => nut('nhip', v, t, c.nhip === v)).join('')}</div></div>
   <div><span>Người chết</span><div class="chon">${[[false, 'Giấu vai'], [true, 'Lật vai ngay']].map(([v, t]) => nut('lo', v, t, c.lo === v)).join('')}</div></div></div>`;
  void mo;
  o.onclick = (e) => {
    const t = e.target.closest('[data-l]'); if (!t) return; const { l, v } = t.dataset;
    if (l === 'hoi') { moLa(v); return; } if (khoa) return;
    const moi = { ...c };
    if (l === 'cap') Object.assign(moi, { cap: v, soi: null, la: null });
    else if (l === 'lai') Object.assign(moi, { soi: null, la: null });
    else if (l === 'so') { moi.so = +v; if (moi.la !== null) moi.soi = Math.min(moi.soi, soiToiDa({ ...b, so: moi.so })); }
    else if (l === 'soi') { const x = doiSoi(b, +v); moi.soi = x.soi; moi.la = x.la; }
    else if (l === 'la') { const x = doiLa(b, v); moi.soi = x.soi; moi.la = x.la; }
    else moi[l] = l === 'phut' ? +v : l === 'lo' ? v === 'true' : v;
    doi(moi);
  };
  return k;
}
const tangGiam = (l, v, nho, lon, khoa) => (khoa ? `<b class="tg">${v}</b>` : `<div class="tg"><button type="button" data-l="${l}" data-v="${v - 1}" ${v <= nho ? 'disabled' : ''} aria-label="Bớt">−</button><b>${v}</b><button type="button" data-l="${l}" data-v="${v + 1}" ${v >= lon ? 'disabled' : ''} aria-label="Thêm">+</button></div>`);
function moLa(v) { // đọc kỹ một lá trước khi cho vào bộ
  const o = $('#doc'), i = VAI[v];
  o.innerHTML = `<div><img src="${anh(v)}" alt=""><h3>${i.ten}</h3><p>${i.chieu}</p><p>${i.khiGoi}</p><p class="tk">${THANG_KHI[i.phe]}</p><button type="button" class="nutto">Đóng</button></div>`;
  o.hidden = false; $('button', o).focus();
}
$('#doc').onclick = (e) => { if (e.target.id === 'doc' || e.target.closest('button')) $('#doc').hidden = true; };
const giuCai = () => { try { localStorage.setItem('msoi_cai', JSON.stringify(cai)); } catch { /* không nhớ được cũng chơi được */ } };
function veMo() {
  const d = cai.vaiTro === 'dan', o = $('#vaitro'); $('#mo').classList.toggle('modan', d);
  o.innerHTML = [['choi', 'Ngồi chơi, máy dẫn'], ['dan', 'Làm người dẫn']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${cai.vaiTro === v}">${t}</button>`).join('');
  o.onclick = (e) => { const b = e.target.closest('button'); if (b) { cai.vaiTro = b.dataset.v; giuCai(); veMo(); } };
  const k = veBoBai($('#bobai'), cai, (c) => { cai = c; giuCai(); veMo(); }); boHong = !!k.loi; veNutMo();
}
let boHong = false;

/* ---------- đồng hồ, trạng thái ---------- */
let moc = 0, luc = 0, dang = false, nhipDong = 0; // luc = giờ của ván (ms)
let hen = [], luot = [], noiToi = 0, pha0 = '', keo = null, chonLa = null, xemLa = false, tamDung = false, xongXem = 0;
let vua = { ma: '', chu: '', ten: [] }, noiDay = [], tam = [], nhacCuoi = '';
const gio = () => luc;
const khoaPha = () => [X.pha, X.dem, X.ngay, X.goi, X.dangNoi, X.batDau].join('|');
function chayDongHo() { const n = performance.now(); if (phong) { if (dang) luc = phong.gio(n); } else if (dang) luc += Math.min(n - moc, 400); moc = n; }

/* ---------- tiếng ---------- */
const loa = new Audio(); loa.preload = 'auto';
let hangNoi = [], dangNoi = null, henNoi = 0, amThanh = null, tatTieng = false;
// Cả kho tiếng nằm trong một tệp, tải một lần rồi cắt ra từng câu.
let khoTieng = null, taiGiong = 0; const daCat = {};
function veNutMo() { // người dẫn thật tự đọc nên không phải chờ tải giọng
  const n = $('#batdau'), cho = taiGiong < 100 && cai.vaiTro !== 'dan'; n.disabled = cho || boHong; n.textContent = cho ? `Đang tải giọng đọc ${taiGiong}%` : cai.vaiTro === 'dan' ? 'Bắt đầu dẫn' : 'Bắt đầu ván'; veNutPhong?.();
}
let veNutPhong = null; veMo();
const duongTieng = (ma) => (khoTieng ? (daCat[ma] ??= URL.createObjectURL(new Blob([khoTieng.slice(GIONG[ma][1], GIONG[ma][1] + GIONG[ma][2])], { type: 'audio/mpeg' }))) : `giong/${ma}.mp3`);
let dangTai = false;
async function taiTieng() { // phòng nhiều máy: chỉ máy phát lời dẫn mới phải tải
  if (dangTai) return; dangTai = true;
  const tong = Object.values(GIONG).reduce((a, g) => a + g[2], 0);
  try {
    const doc = (await fetch('giong.mp3')).body.getReader(), ds = []; let da = 0;
    for (;;) { const { done, value } = await doc.read(); if (done) break; ds.push(value); da += value.length; taiGiong = Math.min(99, Math.round(da / tong * 100)); veNutMo(); }
    if (da === tong) khoTieng = await new Blob(ds).arrayBuffer();
  } catch { /* mở từ ổ đĩa: đọc từng tệp trong giong/ */ }
  taiGiong = 100; veNutMo();
}
if (!KN) taiTieng();
const laLoa = () => !phong || phong.laLoa(); // phòng thật: chỉ một máy phát tiếng, các máy khác im hẳn
function noi(cau) { hangNoi.push(...cau); if (!dangNoi) noiTiep(); }
function noiTiep() {
  clearTimeout(henNoi); dangNoi = hangNoi.shift() ?? null;
  if (!dangNoi) { vePhuDe(); return; }
  const ma = dangNoi; vua.ma = ma; vua.chu = KHO[ma];
  loa.onended = () => { if (dangNoi === ma) henNoi = setTimeout(noiTiep, 350); };
  const hong = () => { if (dangNoi === ma) { clearTimeout(henNoi); henNoi = setTimeout(noiTiep, GIONG[ma][0] + 350); } }; // không phát được thì vẫn hiện chữ đủ giờ
  if (!laLoa()) hong(); else { loa.src = duongTieng(ma); loa.onerror = hong; loa.play().catch((e) => { if (e.name === 'AbortError') return; hong(); if (e.name === 'NotAllowedError') phong?.canCham(); }); }
  veLoi();
}
function imNoi() { clearTimeout(henNoi); hangNoi = []; dangNoi = null; loa.onended = null; loa.pause(); }

function moAm() {
  if (amThanh) { amThanh.c.resume(); return; }
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)(), tong = c.createGain(); tong.gain.value = 0; tong.connect(c.destination);
    const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0); let q = 0;
    for (let i = 0; i < d.length; i++) { q = q * .97 + (Math.random() * 2 - 1) * .03; d[i] = q * 6; }
    const gioThoi = c.createBufferSource(); gioThoi.buffer = b; gioThoi.loop = true;
    const loc = c.createBiquadFilter(); loc.type = 'bandpass'; loc.frequency.value = 320; loc.Q.value = .8;
    const gGio = c.createGain(); gGio.gain.value = 0; gioThoi.connect(loc).connect(gGio).connect(tong); gioThoi.start();
    const song = c.createOscillator(), bien = c.createGain(); song.frequency.value = .09; bien.gain.value = 160; song.connect(bien).connect(loc.frequency); song.start();
    const tram = c.createOscillator(), gTram = c.createGain(); tram.type = 'sine'; tram.frequency.value = 46; gTram.gain.value = 0; tram.connect(gTram).connect(tong); tram.start();
    amThanh = { c, tong, gGio, gTram };
  } catch { amThanh = null; }
}
function tieng(tan, dai, to, kieu = 'sine', cham = 0) {
  if (!amThanh || !dang || !laLoa()) return;
  const { c, tong } = amThanh, t = c.currentTime + cham, o = c.createOscillator(), g = c.createGain();
  o.type = kieu; o.frequency.setValueAtTime(tan, t); o.frequency.exponentialRampToValueAtTime(tan * .6, t + dai);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dai);
  o.connect(g).connect(tong); o.start(t); o.stop(t + dai + .05);
}
const mo = (n) => { for (let i = 0; i < n; i++) tieng(620, .16, .3, 'triangle', i * .42); };
function doiNen(dem, ron) {
  if (!amThanh) return; const t = amThanh.c.currentTime;
  amThanh.tong.gain.setTargetAtTime(tatTieng || !dang || !laLoa() ? 0 : 1, t, .2);
  amThanh.gGio.gain.setTargetAtTime(dem ? [.05, .11, .2][ron - 1] : .012, t, 1.5);
  amThanh.gTram.gain.setTargetAtTime(dem ? [0, .035, .08][ron - 1] : 0, t, 2);
}
function tiengDem(dem, ron) { // dế thưa dần, tim đập rõ dần
  if (!dem || !dang) return;
  if (ron === 1 && nhipDong % 9 === 0 && Math.random() < .7) for (let i = 0; i < 4; i++) tieng(4300, .05, .012, 'sine', i * .07);
  if (ron === 2 && nhipDong % 26 === 0) tieng(4100, .05, .007);
  if (ron === 3 && nhipDong % 11 === 0) { tieng(58, .22, .5); tieng(50, .26, .36, 'sine', .27); }
}

/* ---------- vào ván ---------- */
$('#batdau').onclick = () => batDau();
function batDau() {
  const k = xepBo(chonCua(cai), cai.lo); if (!k.bo) return;
  const n = k.bo.length, [hat, hatChia] = crypto.getRandomValues(new Int32Array(2)); // máy trộn bài bằng nguồn ngẫu nhiên của điện thoại
  luc = 1e6; const dan = cai.vaiTro === 'dan', ten = dan ? ['Giang', ...TEN_CHOI.slice(1)] : TEN_CHOI;
  s = taoVan({ nguoi: ten.slice(0, n).map((x) => ({ ten: x })), chuPhong: 0, nguoiDan: dan ? 'Bạn' : undefined, boVai: k.bo, luatNha: { nguoiChetLoVai: cai.lo },
    thoiGian: { banBacDau: phutCua({ ...cai, so: n }), nhipDem: NHIP_DEM[cai.nhip] } }, hat, luc, hatChia);
  nhinLai(); tam = X.ban.map(() => Array(n).fill(0)); moAm(); vaoVan();
}
/** Mở màn chơi cho ván mới, từ V, D, X đang có. */
function vaoVan() {
  imNoi(); TEN = X.ban.map((g) => g.ten); noiDay = []; pha0 = ''; tamDung = false; xemLa = false; chonLa = null; hen = []; luot = []; nhacCuoi = ''; daHet = null; chonNguoi = new Set();
  vua = { ma: '', chu: '', ten: [] }; loa.muted = tatTieng;
  for (const q of ['#mo', '#nha', '#sanh']) if ($(q)) $(q).hidden = true;
  $('#van').hidden = laDan(); $('#dan').hidden = !laDan(); if (laDan()) moDan(); $('.het').hidden = true; $('.xem').hidden = true; document.body.style.overflow = 'hidden';
  dang = true; moc = performance.now(); scrollTo(0, 0); vaoPha();
}
function dongVan() { dang = false; imNoi(); doiNen(false, 1); s = null; nhinLai(); tamDung = false; $('.xem').hidden = true; $('#van').hidden = true; $('#dan').hidden = true; document.body.style.overflow = ''; }
function thoat() { if (phong) { phong.thoatVan(); return; } dongVan(); $('#mo').hidden = false; }

/** Ván vừa đổi: sang khúc khác thì vào khúc mới; vẫn khúc cũ mà giờ đổi (vai làm xong sớm) thì xếp lại lời dẫn còn chưa nói. */
function nhanVan(moi) {
  const cu = X.khoa; s = moi; nhinLai(); sauDoi(cu);
}
function sauDoi(khoaCu) {
  if (khoaPha() !== pha0) { vaoPha(); return; }
  if (khoaCu !== X.khoa && !laDan()) luot = luotCua(chungCua()).filter((l) => l.luc > noiToi);
  ve();
}
/** Có người dẫn thật thì điện thoại chỉ hiện câu mở đầu mỗi bước, không chạy trước người dẫn. */
const luotCua = (c) => loiDan(c).filter((l) => c.nguoiDan === null || l.luc <= c.batDau);
/** Phần cả làng được biết. Người dẫn máy chỉ đọc từ đây, không đọc chuyện riêng của ghế nào. */
const chungCua = () => (laDan() || X.pha === 'ket_thuc' ? X : { ...X, nhatKy: X.nhatKy.filter((e) => e.cho === 'ca_lang') });
/** Lệnh của chính mình. Phòng thật: vẽ ngay như đã nhận, máy chủ trả về góc nhìn thật sau vài phần mười giây. */
function lamToi(lenh) {
  if (!phong) return lam(0, lenh);
  if (lenh.loai === 'dat') { const t = V.tay.find((x) => x.la === lenh.la && x.o === (lenh.o ?? 0)); if (!t) return false; t.muc = lenh.muc; }
  if (lenh.loai === 'nghi') { V.nghi = [...V.nghi.filter((x) => x.dem !== V.dem), { dem: V.dem, muc: lenh.muc }]; }
  if (lenh.loai === 'xin_bo_phieu') V.xinBoPhieuToi = lenh.bat;
  phong.gui(lenh); return true;
}
function lam(ghe, lenh) {
  const kq = apDung(s, ghe, lenh, gio());
  if (kq.ok) nhanVan(kq.s);
  return kq.ok;
}
function buoc() {
  if (!X) return;
  chayDongHo(); if (!dang) return; nhipDong++;
  while (hen.length && hen[0].luc <= luc && hen[0].pha === pha0) { const h = hen.shift(); h.lam(); if (!X) return; }
  if (s) { const t = toiHan(s, luc); if (t.batDau !== s.batDau || t.pha !== s.pha || t.khoa !== s.khoa) nhanVan(t); }
  while (luot.length && luot[0].luc <= luc) { const l = luot.shift(); noiToi = l.luc; if (luc < l.den) noi(l.cau); }
  const ron = gocRon(); tiengDem(laDem(), ron); veGio();
}
setInterval(buoc, 100);
document.addEventListener('visibilitychange', () => { if (document.hidden && s && dang && !laDan() && s.pha !== 'ket_thuc') dungLai(true); });
const laDem = () => ['nham_mat', 'goi'].includes(X.pha);
let ronGiu = 1; const gocRon = () => ronGiu;

function vaoPha() {
  pha0 = khoaPha(); hen = []; chonLa = null; huyKeo(); if (!['chia_bai'].includes(X.pha)) xemLa = false;
  const c = chungCua(); ronGiu = c.doRon; luot = laDan() ? [] : luotCua(c); noiToi = 0; vua = { ma: '', chu: '', ten: [] };
  if (hangNoi.length > 2 || (X.pha === 'chia_bai' && dangNoi && dangNoi !== 'chia_bai')) imNoi(); // bỏ qua phần giới thiệu thì thôi đọc luôn
  if (X.pha === 'ban_bac') noiDay = [];
  if (laDan()) { henMay(); doiNen(laDem(), ronGiu); vaoBuocDan(); return; } // người dẫn thật tự nói, máy không gõ mõ thay
  if (X.pha === 'nham_mat') mo(3); else if (X.pha === 'goi') mo(1); else if (X.pha === 'lat_phieu' || X.pha === 'lat_phieu_lai') tieng(150, .5, .5, 'triangle');
  henMay(); doiNen(laDem(), ronGiu); if (!tamDung) $('.xem').hidden = true; ve(); veChung(c);
}
/** Nút "Tới khúc sau": cho máy làm nốt việc của khúc này rồi nhảy tới hết giờ. */
function nhay() {
  if (!s || s.pha === 'ket_thuc' || tamDung) return; // phòng thật không có nút này
  imNoi(); const p = pha0;
  if (s.pha === 'gioi_thieu') { lam(0, { loai: 'bo_qua_gioi_thieu' }); return; }
  while (hen.length && pha0 === p) { const h = hen.shift(); luc = Math.max(luc, Math.min(h.luc, (s.pha === 'goi' ? s.khoa : s.hetGio) - 1)); h.lam(); }
  if (pha0 !== p) return;
  for (let i = 0; i < 4 && pha0 === p; i++) { luc = Math.max(luc, mocKe(s)); nhanVan(toiHan(s, luc)); } // vai không còn ai dùng thì máy tự xong trước giờ
}

/* ---------- máy đóng các ghế còn lại: chỉ đọc gocNhin của ghế mình và lời đã nói ra ---------- */
const sau = (giay, lamGi) => { hen.push({ luc: luc + giay * 1000, pha: pha0, lam: lamGi }); hen.sort((a, b) => a.luc - b.luc); };
const soi2 = (a, b) => a + Math.random() * (b - a);
const songMay = () => s.ghe.filter((g) => g.song && (g.so || laDan())).map((g) => g.so), imMieng = (g) => X.camNoi === g;
function henMay() {
  if (!s) return; const p = s.pha, dai = (s.hetGio - luc) / 1000, may = songMay(); // phòng thật không có máy đóng ghế
  if (p === 'chia_bai') may.forEach((g) => sau(soi2(4, 14), () => lam(g, { loai: 'da_xem_vai' })));
  else if (p === 'goi' && ['tin_doi', 'tin_dem'].includes(gocNhinChung(s).goi)) may.forEach((g) => sau(soi2(5, 10), () => lam(g, { loai: 'xong_goi' })));
  else if (p === 'goi') may.forEach((g) => { const c = gocNhinChung(s), nhac = c.nhac ? (c.nhac - luc) / 1000 : 0; sau(nhac && Math.random() < .15 ? nhac + soi2(1, 3) : laDan() && Math.random() < .12 ? soi2(17, 24) : soi2(6.5, 12), () => mayDem(g)); }); // thỉnh thoảng có người chần chừ, người dẫn phải gọi nhắc
  else if (p === 'ban_bac') {
    let t = 7; const ds = may.slice().sort(() => Math.random() - .5);
    for (const g of [...ds, ...ds.slice(0, Math.ceil(ds.length / 2))].filter((x) => !imMieng(x))) { if (t > dai - 14) break; sau(t, () => mayNoi(g)); t += soi2(4, 7); }
    if (laDan()) for (const g of ds) if (Math.random() < .7) sau(soi2(t, dai + 10), () => lam(g, { loai: 'xin_bo_phieu', bat: true }));
  } else if (p === 'bieu_quyet' || p === 'bieu_quyet_lai' || p === 'bau_truong') may.forEach((g) => sau(soi2(4, dai - 4), () => mayPhieu(g)));
  else if (p === 'bien_ho') { const g = gocNhinChung(s).dangNoi; if (g || laDan()) { sau(6, () => bienHo(g)); sau(soi2(15, 19), () => lam(g, { loai: 'xong_bien_ho' })); } }
  else if (['tho_san', 'truyen_chuc', 'chon_phieu'].includes(p) && (s.viec[0].ai || laDan())) sau(soi2(7, 9), () => mayPhieu(s.viec[0].ai));
}
const xepNghi = (g, ds) => ds.slice().sort((a, b) => tam[g][b] - tam[g][a]);
function mayDem(g) {
  const v = gocNhin(s, g), khac = v.ban.filter((c) => c.song && c.so !== g).map((c) => c.so);
  if (!v.tay.length) { if (v.mat === 'nham' && s.pha === 'goi' && Math.random() < .5) lam(g, { loai: 'nghi', muc: xepNghi(g, khac)[0] }); return; }
  for (const t of v.tay) {
    if (laDan() && t.muc !== null) continue; // người dẫn lùi lại hay chọn thay thì giữ lá đã đặt
    let muc = moi(t.duocChon);
    if (t.la === 'can') { const ban = v.bay ? Object.values(v.bay.la).flat().filter((x) => typeof x === 'number') : []; if (ban.length) muc = ban[0]; }
    else if (t.la === 'doc') { const n = xepNghi(g, t.duocChon)[0]; muc = v.dem > 1 && tam[g][n] > 2 ? n : null; }
    else if (t.la === 'cuu') muc = Math.random() < .6 ? muc : null;
    else if (t.la === 'nguyen') muc = Math.random() < .4 ? muc : 'khong';
    else if (t.la === 'he') muc = Math.random() < .3 ? 0 : null;
    else if (t.la === 'can_them') muc = Math.random() < .75 ? muc : 'khong';
    else if (t.la === 'bit') muc = Math.random() < .7 ? muc : 'khong';
    else if (t.la === 'phan') muc = v.dem > 1 && Math.random() < .4 ? 1 : 'khong';
    else if (t.la === 'do') muc = moi(t.duocChon.filter((x) => !v.nhatKy.some((e) => e.loai === 'do' && e.muc === x))) ?? muc;
    else if (t.la === 'can_soi') muc = Math.random() < .5 ? muc : 'khong';
    else if (t.la === 'xem') muc = xepNghi(g, t.duocChon.filter((x) => !v.nhatKy.some((e) => e.loai === 'soi' && e.muc === x)))[0] ?? muc;
    else if (t.la === 'duyen' && t.o === 1) { const da = gocNhin(s, g).tay[0]?.muc; muc = moi(t.duocChon.filter((x) => x !== da)); }
    if (muc !== null && muc !== undefined) lam(g, { loai: 'dat', la: t.la, muc, o: t.o });
  }
  if (v.goi !== 'soi') lam(g, { loai: 'xong_goi' });
}
/** Bạn cầm lá Sói mà vừa chọn: các Sói máy thấy lá đó thì chọn theo, như bầy gật đầu với nhau. */
function bayTheo(muc) {
  if (s.pha === 'goi' && gocNhin(s, 0).goi === 'soi') songMay().filter((g) => gocNhin(s, g).bay).forEach((g) => sau(soi2(1, 2.5), () => { const t = gocNhin(s, g).tay.find((x) => x.la === 'can' && x.muc !== muc); if (t && !gocNhin(s, g).tay.some((x) => x.muc === muc)) lam(g, { loai: 'dat', la: 'can', muc, o: t.o }); }));
}
const ten = (x) => (x === 0 && !laDan() ? 'bạn' : TEN[x]);
function ke(g, chu, muc, nang) { // một câu nói ra giữa bàn: ai cũng nghe, ai cũng tự cân
  noiDay.push({ ai: g, chu }); if (noiDay.length > 3) noiDay.shift();
  if (muc !== null) for (let i = 0; i < tam.length; i++) if (i !== muc) { const v = gocNhin(s, i); if (v.toi.laSoi && v.ban[muc]?.soi) continue; tam[i][muc] += nang * soi2(.5, 1.1); }
  ve();
}
let khaiTri = {};
function mayNoi(g) {
  if (s.pha !== 'ban_bac' || !s.ghe[g].song) return;
  if (s.ngay === 1 && !noiDay.length) khaiTri = {};
  const v = gocNhin(s, g), khac = v.ban.filter((c) => c.song && c.so !== g).map((c) => c.so), toiSoi = v.toi.laSoi;
  const bietSoi = v.nhatKy.filter((e) => e.loai === 'soi' && e.laSoi && v.ban[e.muc].song).pop();
  if (v.toi.vai === 'tien_tri' && bietSoi) return ke(g, `Tôi là Tiên tri. Tôi soi ${ten(bietSoi.muc)} rồi, là Sói.`, bietSoi.muc, 6);
  const nguoi = khac.filter((x) => !(toiSoi && v.ban[x].soi)), muc = Math.random() < .35 ? xepNghi(g, nguoi)[0] : moi(nguoi.length > 2 && Math.random() < .7 ? nguoi.filter((x) => x) : nguoi);
  if (toiSoi && tam[g][g] > 4 && !khaiTri[g]) { khaiTri[g] = 1; return ke(g, `Vu oan. Tôi mới là Tiên tri, ${ten(muc)} là Sói.`, muc, 4); }
  const cau = moi([`Tôi nghi ${ten(muc)}.`, `Sao nãy giờ ${ten(muc)} im vậy?`, `${TEN[muc]} vừa nói gì mà tôi thấy không xuôi.`, `Hỏi ${ten(muc)} thử, đêm qua nghi ai?`, `Tôi thấy ${ten(muc)} cứ né câu hỏi.`]);
  ke(g, cau, muc, .9);
}
function bienHo(g) {
  const v = gocNhin(s, g), khac = v.ban.filter((c) => c.song && c.so !== g && !(v.toi.laSoi && c.soi)).map((c) => c.so);
  const cau = v.toi.laSoi ? [`Tôi là Bảo vệ. Treo tôi thì đêm nay không ai che cho làng.`, `Tôi là dân thường. Coi lại ${ten(moi(khac))} đi.`]
    : v.toi.vai === 'tho_san' ? ['Tôi là Thợ săn. Treo tôi thì tôi còn một phát súng.'] : v.toi.vai === 'dan' ? ['Tôi là dân thường, đêm nào cũng nhắm mắt.', `Treo tôi là mất một phiếu. Coi lại ${ten(moi(khac))} đi.`]
    : [`Tôi có chiêu, nói ra là đêm nay Sói cắn tôi.`, `Tôi không phải Sói. Coi lại ${ten(moi(khac))} đi.`];
  noiDay.push({ ai: g, chu: imMieng(g) ? '(ra hiệu bằng tay)' : moi(cau) }); if (noiDay.length > 3) noiDay.shift();
  for (const h of tam) h[g] *= soi2(.4, 1.05); ve();
}
function mayPhieu(g) {
  if (s.pha === 'chon_phieu') { const v = gocNhin(s, g); lam(g, { loai: 'cho_phieu', ds: v.ban.filter((c) => c.song).map((c) => c.so) }); return; }
  const t = gocNhin(s, g).tay[0]; if (!t) return;
  const v = gocNhin(s, g), nghi = xepNghi(g, t.duocChon.filter((x) => !(v.toi.laSoi && v.ban[x].soi)))[0];
  let muc = nghi ?? 'khong';
  if (t.la === 'xu') muc = nghi !== undefined && tam[g][nghi] + soi2(-.6, .9) > 1 ? nghi : 'khong';
  if (t.la === 'bau' || t.la === 'truyen') muc = moi(t.duocChon);
  lam(g, { loai: 'dat', la: t.la, muc, o: 0 });
}

/* ---------- vẽ ---------- */
const may = $('#may'), vong = $('.vong'), tay = $('.tay');
const CANH = { dem: ['phim_1.jpg', '4% 40%', '255%'], ngay: ['canh_1.jpg', '50% 50%', 'cover'], ban: ['canh_2.jpg', '55% 50%', 'cover'], ngoc: ['canh_3.jpg', '50% 50%', 'cover'], gau: ['canh_4.jpg', '62% 50%', 'cover'] };
// tệp hình: img/phim_1.jpg img/canh_1.jpg img/canh_2.jpg img/canh_3.jpg img/canh_4.jpg img/phim_2.jpg img/phim_3.jpg img/phim_4.jpg
for (const c of document.querySelectorAll('.canh')) {
  const lon = c.closest('#chung');
  c.innerHTML = Object.entries(CANH).map(([k, [t, vt, co]]) => `<i data-c="${k}" class="troi" style="background-image:url(img/${t});background-position:${vt};background-size:${lon ? co : 'cover'}"></i>`).join('') + '<div class="suong"></div><canvas></canvas><div class="toi"></div>';
}
const dungCanh = () => {
  if (laDem()) return 'dem'; const e = X.nhatKy.filter((x) => x.cho === 'ca_lang').pop();
  if (['tho_san', 'bao_ban'].includes(X.pha)) return 'ban'; if (X.pha === 'xu' && e?.kieu === 'ngoc') return 'ngoc'; if (X.pha === 'bao_tin' && e?.gau) return 'gau';
  return X.pha === 'gioi_thieu' || X.pha === 'chia_bai' ? 'dem' : 'ngay';
};
const KE = ['gioi_thieu', 'nham_mat', 'mo_mat', 'bao_tin', 'bao_ban', 'bao_chuc', 'xu', 'xu_them', 'ket_thuc'];
const TEN_PHA = { gioi_thieu: 'Giới thiệu bộ bài', chia_bai: 'Chia bài', mo_mat: 'Trời sáng', bao_tin: 'Tin sáng', bau_truong: 'Bầu Trưởng làng', bao_chuc: 'Trưởng làng', tho_san: 'Phát súng cuối', bao_ban: 'Phát súng cuối', truyen_chuc: 'Trao chức', chon_phieu: 'Chọn người bỏ phiếu', ban_bac: 'Bàn bạc', bieu_quyet: 'Bỏ phiếu', lat_phieu: 'Lật phiếu', bien_ho: 'Biện hộ', bieu_quyet_lai: 'Treo hay tha', lat_phieu_lai: 'Lật phiếu', xu: 'Phán quyết', xu_them: 'Xử thêm một lượt', ket_thuc: 'Hết ván' };
const tenPha = () => (laDem() ? `Đêm ${X.dem}` : TEN_PHA[X.pha]);

function choNgoi(n, W, H, d, le = 14) { // ngồi quanh khung bàn, ghế mình ở cạnh dưới, đi theo chiều kim đồng hồ
  const hang = n <= 8 ? 3 : n <= 12 ? 4 : n <= 16 ? 5 : 6, ben = hang - 2, con = n - 2 * ben, duoi = Math.ceil(con / 2), tren = con - duoi;
  const x0 = d / 2 + le, y0 = d / 2 + 4, y1 = H - d / 2 - 24, cong = n > 12 ? 6 : 14, giuaX = W / 2;
  const x = (i, k) => (k === 1 ? giuaX : x0 + (W - 2 * x0) * i / (k - 1)), lech = (i, k) => (k < 3 ? 0 : cong * (1 - Math.abs(i / (k - 1) * 2 - 1)));
  const vongQuanh = [];
  for (let i = duoi - 1; i >= 0; i--) vongQuanh.push([x(i, duoi), y1 - cong + lech(i, duoi)]);
  for (let i = ben; i >= 1; i--) vongQuanh.push([x0, y0 + cong + (y1 - y0 - 2 * cong) * i / (hang - 1)]);
  for (let i = 0; i < tren; i++) vongQuanh.push([x(i, tren), y0 + cong - lech(i, tren)]);
  for (let i = 1; i <= ben; i++) vongQuanh.push([W - x0, y0 + cong + (y1 - y0 - 2 * cong) * i / (hang - 1)]);
  const toi = Math.floor(duoi / 2); // ghế mình: giữa cạnh dưới
  return Array.from({ length: n }, (_, k) => vongQuanh[(k + (duoi - 1 - toi)) % n]);
}
// Bàn đông trên màn nhỏ thì tên dài đè nhau: rút còn hai chữ cuối, rồi chữ cái đầu + tên gọi, rồi tên gọi. Hai người trùng tên gọi thì giữ bản dài hơn.
const doChu = document.createElement('canvas').getContext('2d');
function tenGon(ban, cho, W, co = 13) {
  doChu.font = `600 ${co}px ${getComputedStyle(document.body).fontFamily}`;
  const ghe = ban.map((g) => cho[g.so]), dung = new Set(), ra = {};
  const rong = ghe.map(([x, y], i) => Math.floor(Math.min(2 * Math.min(x, W - x) - 2, ...ghe.filter(([a, b], j) => j !== i && Math.abs(b - y) < 30).map(([a]) => Math.abs(a - x) - 5))));
  const vua = (t, i) => doChu.measureText(t).width <= rong[i], ds = ban.map((g, i) => { const c = g.ten.trim().split(/\s+/), n = c.length; return [...new Set([g.ten, c.slice(-2).join(' '), n > 1 ? c[n - 2][0] + '. ' + c[n - 1] : '', c[n - 1]])].filter((t) => t && vua(t, i)); });
  const dem = {}; ds.forEach((l) => l.forEach((t) => (dem[t] = (dem[t] ?? 0) + 1)));
  ban.forEach((g, i) => { const t = ds[i].find((x) => dem[x] === 1) ?? g.ten; ra[g.so] = [t, Math.min(rong[i], Math.ceil(doChu.measureText(t).width) + 2)]; });
  return ra;
}
let cho = [];
function ve() {
  if (!X || keo) return; if (laDan()) { veDan(); return; }
  const v = V, n = v.ban.length, W = vong.clientWidth, H = vong.clientHeight, d = Math.min(n > 16 ? 42 : n > 12 ? 46 : n > 8 ? 56 : 60, Math.floor(H / (n <= 8 ? 3 : n <= 12 ? 4 : n <= 16 ? 5 : 6)) - 20);
  const dem = laDem(), ke = KE.includes(X.pha), nham = v.mat === 'nham' && X.pha === 'goi', thuc = X.pha === 'goi' && v.mat === 'mo';
  may.className = [dem || ['gioi_thieu', 'chia_bai'].includes(X.pha) ? 'r' + ronGiu : 'ngay', ke ? 'ke' : '', X.pha === 'goi' ? 'goi' : '', nham || (['chet', 'xem'].includes(v.mat) && X.pha === 'goi') ? 'may-nham' : '', ['gioi_thieu', 'nham_mat', 'mo_mat', 'ket_thuc'].includes(X.pha) ? 'antay' : '', KE.includes(X.pha) && !['gioi_thieu', 'nham_mat', 'mo_mat', 'ket_thuc'].includes(X.pha) ? 'cotay' : '', khep() ? 'khep' : ''].join(' ');
  for (const c of document.querySelectorAll('.canh')) {
    for (const i of c.querySelectorAll('i')) i.classList.toggle('on', i.dataset.c === dungCanh());
    c.style.setProperty('--suong', dem ? [.25, .7, 1][ronGiu - 1] : X.troi === 'suong' ? .7 : 0);
    c.style.setProperty('--toi', dem ? [.35, .6, .85][ronGiu - 1] : ['gioi_thieu', 'chia_bai'].includes(X.pha) ? .5 : ke ? .4 : .15);
  }
  $('.tren .pha').textContent = tenPha();
  const cho0 = choNgoi(n, W, H, d); cho = v.ban.map((g) => cho0[(g.so - toi() + n) % n]); vong.style.setProperty('--d', d + 'px'); vong.classList.toggle('chat', d < 34);
  const la = chonLa !== null ? layLa(v, chonLa) : null, day = {}, u = {}, soDuoc = {};
  for (const t of v.tay) if (typeof t.muc === 'number' && !LA_GIUA.includes(t.la)) (day[t.muc] ??= []).push(t.la);
  if (nham) { const x = v.nghi.find((e) => e.dem === X.dem); if (x) (day[x.muc] ??= []).push('nghi'); }
  if (v.bay) for (const ds of Object.values(v.bay.la)) for (const x of ds) if (typeof x === 'number') u[x] = (u[x] ?? 0) + 1;
  const lat = X.pha.startsWith('lat_phieu') ? v.nhatKy.filter((e) => e.loai === 'lat_phieu').pop() : null;
  if (lat) Object.assign(u, lat.dem);
  const cungBiet = new Set(); // những người mình được thấy lúc này
  if (thuc) { const l = { soi: 'bay', soi_chua: 'bay', phan_boi: 'bay', chi_em: 'chi_em', anh_em: 'chi_em' }[v.goi], e = v.nhatKy.filter((x) => x.loai === l).pop(); if (e) (e.ghe ?? e.hai).forEach((x) => cungBiet.add(x)); }
  if (v.mat === 'he' && v.tay[0]?.muc === 0) v.nhatKy.filter((x) => x.loai === 'bong' && x.dem === X.dem).forEach((e) => e.hai.forEach((x) => cungBiet.add(x)));
  const gon = tenGon(v.ban, cho, W);
  vong.innerHTML = (lat ? vePhieu(lat) : '') + v.ban.map((g) => {
    const lop = ['ng', g.song ? '' : 'chet', g.so === toi() ? 'toi' : '', v.biCao.includes(g.so) ? 'cao' : '', cungBiet.has(g.so) ? 'bay' : '', la && la.duocChon.includes(g.so) && !LA_GIUA.includes(la.la) ? 'duoc' : '', v.dangNoi === g.so ? 'noi' : '', chonNguoi.has(g.so) && X.pha === 'chon_phieu' ? 'nham' : ''].join(' ');
    const phu = cungBiet.has(g.so) && g.so !== toi() && ['soi', 'soi_chua', 'phan_boi'].includes(v.goi) ? 'Sói' : !g.song && g.vai && g.so !== toi() ? VAI[g.vai].ten : v.camNoi === g.so && g.song && !dem ? 'Phải im' : g.matPhieu ? 'Hết phiếu' : g.truongLang ? 'Trưởng làng' : '';
    return `<button type="button" class="${lop}" data-so="${g.so}" style="left:${cho[g.so][0]}px;top:${cho[g.so][1]}px" aria-label="${g.ten}${g.song ? '' : ', đã chết'}"><i>${g.ten[0]}</i>${u[g.so] ? `<u>${u[g.so]}</u>` : ''}${v.camNoi === g.so && g.song && !dem ? `<b class="the">${net('cam')}</b>` : ''}${(day[g.so] ?? []).map((l) => `<b class="the">${net(l)}</b>`).join('')}<span style="width:${gon[g.so][1]}px;margin-left:calc((var(--d) - ${gon[g.so][1]}px)/2)">${gon[g.so][0]}</span>${phu ? `<small>${phu}</small>` : ''}</button>`;
  }).join('') + `<div class="giua" style="width:${Math.max(120, W - 2 * d - 52)}px">${veGiua(v, la, lat, thuc)}</div>`;
  veTay(v, nham); vePhuDe(v); veLoi(); veHet();
}
const khep = () => (X.pha === 'nham_mat' && luc > X.hetGio - 1900) || (X.pha === 'mo_mat' && luc < X.batDau + 900);
function vePhieu(e) {
  return '<svg class="phieu">' + Object.entries(e.phieu).filter(([, m]) => typeof m === 'number').map(([a, m], i) => {
    const [x, y] = cho[a], [p, q] = cho[m], k = Math.hypot(p - x, q - y) || 1, g = 30 / k;
    return `<path pathLength="1" style="animation-delay:${i * 60}ms" d="M${x + (p - x) * g} ${y + (q - y) * g}L${p - (p - x) * g} ${q - (q - y) * g}"/>`;
  }).join('') + '</svg>';
}
const oTron = (muc, chu, la, them = '') => `<button type="button" class="o ${la ? 'duoc' : ''} ${them}" data-muc="${muc}">${chu}</button>`;
function veGiua(v, la, lat, thuc) {
  const t = v.tay[0], cuoi = (l) => v.nhatKy.filter((e) => e.loai === l && e.dem === X.dem).pop();
  if (X.pha === 'chia_bai' && v.mat === 'xem') return '<strong>Mọi người đang đọc lá của mình</strong>';
  if (X.pha === 'chia_bai') return `<strong>Giữ ngón tay lên lá của bạn</strong><span>Buông ra là lá úp lại.</span>`;
  if (X.pha === 'goi') {
    if (v.mat === 'he') { const da = t?.muc === 0, e = cuoi('bong'); return oTron(0, da ? 'Đang hé' : 'Hé mắt', la, da ? 'nham' : '') + (e ? `<span>Một trong hai người này là Sói.</span>` : ''); }
    const gia = oTron('trong', '', false); // vòng để không, cho mọi máy ban đêm cùng một khung
    if (!thuc) return gia;
    if (v.goi === 'ke_trom' && v.laDu) return `<div class="hai">${v.laDu.map((x, i) => oTron(i, VAI[x].ten, la, t?.muc === i ? 'nham' : '')).join('')}</div>` + (t?.choKhong ? oTron('khong', 'Thôi', la, t.muc === 'khong' ? 'nham' : '') : '<span>Bàn chưa có Sói, bạn phải lấy lá Sói.</span>');
    if (v.goi === 'cho_soi' && t) return `<div class="hai">${oTron(0, 'Ở với làng', la, t.muc === 0 ? 'nham' : '')}${oTron(1, 'Theo bầy', la, t.muc === 1 ? 'nham' : '')}</div>`;
    if (v.goi === 'tham_phan' && t) return `<div class="hai">${oTron(1, 'Xử hai lượt', la, t.muc === 1 ? 'nham' : '')}${oTron('khong', 'Thôi', la, t.muc === 'khong' ? 'nham' : '')}</div>`;
    if (v.goi === 'ta_nu') { const e = cuoi('do'); if (e) return `<strong>${TEN[e.muc]} ${e.dung ? 'chính là Tiên tri' : 'không phải Tiên tri'}</strong>`; }
    if (v.goi === 'thay_dong') { const e = cuoi('hon'); if (e) return `<strong>${TEN[e.muc]} cầm lá ${VAI[e.vai].ten}</strong>${e.laSoi && !VAI[e.vai].soi ? '<span>Lúc chết đã hoá Sói.</span>' : ''}`; if (!t) return '<strong>Chưa có ai để hỏi</strong><span>Mỗi người đã chết chỉ hỏi được một lần.</span>'; }
    if (['tien_tri', 'tap_su'].includes(v.goi)) { const e = cuoi('soi'); if (e) return `<strong>${TEN[e.muc]} ${e.laSoi ? 'là Sói' : 'không phải Sói'}</strong>`; }
    if (v.goi === 'cao') { const e = cuoi('ngui'); if (e) return `<strong>${e.coSoi ? 'Có Sói trong ba người' : 'Không có Sói, bạn mất mũi'}</strong><span>${e.ba.map((x) => TEN[x]).join(', ')}</span>`; }
    if (v.tin) return '<strong>Cả làng cùng giữ lá để đọc</strong>';
    if (v.goi === 'anh_em') return '<strong>Ba anh em nhận mặt nhau</strong>';
    if (v.goi === 'chi_em') return '<strong>Hai chị em nhận mặt nhau</strong>';
    if (v.goi === 'phan_boi') return '<strong>Đây là bầy Sói</strong>';
    if (v.toi.matChieu) return '<strong>Bạn đã mất chiêu</strong>';
    const nan = v.nanNhan ? `<strong>${v.nanNhan.length ? 'Sói vừa cắn ' + v.nanNhan.map((x) => ten(x)).join(', ') : 'Đêm nay Sói không cắn ai'}</strong>` : '';
    if (v.bay?.om) return '<strong>Đêm nay cả bầy ốm</strong><span>Cắn phải người mang bệnh, không ai đi nổi.</span>';
    if (!t && v.goi === 'tap_su') return X.troi === 'suong' && X.luatNha.troiDoiLuat ? '<strong>Sương dày, không soi được</strong>' : '<strong>Tiên tri vẫn còn</strong><span>Bạn chưa phải làm gì.</span>';
    if (!t && v.goi === 'soi_chua') return '<strong>Đêm nay không cắn thêm được</strong>';
    if (!t) return nan || '<strong>Bạn không còn gì để dùng</strong>';
    if (t.choKhong) return nan + oTron('khong', t.la === 'can' ? 'Nhịn' : 'Thôi', la, t.muc === 'khong' ? 'nham' : '');
    return nan + `<button type="button" class="o xong ${X.xongLuc === null ? '' : 'nham'}" data-l="xonggoi">${X.xongLuc !== null || v.tay.some((x) => x.muc !== null) ? 'Xong' : 'Bỏ qua'}</button>`;
  }
  if (X.pha === 'ban_bac' || X.pha === 'bien_ho') return `<ul class="noi2">${noiDay.map((x) => `<li><b>${TEN[x.ai]}</b> ${x.chu}</li>`).join('')}</ul>`;
  if (['bieu_quyet', 'bieu_quyet_lai', 'bau_truong', 'tho_san'].includes(X.pha) && t?.choKhong) return oTron('khong', { xu: 'Tha', to: 'Bỏ trống', ban: 'Không bắn' }[t.la] ?? 'Thôi', la, t.muc === 'khong' ? 'nham' : '');
  if (['tho_san', 'truyen_chuc', 'chon_phieu'].includes(X.pha) && v.viecCua !== toi()) return `<strong>${TEN[v.viecCua]} đang chọn</strong>`;
  if (lat && lat.luot === 2) return `<strong>${lat.tha} phiếu tha</strong>`;
  return '';
}
const layLa = (v, i) => (i === 'nghi' ? { la: 'nghi', o: 0, duocChon: v.ban.filter((c) => c.song && c.so !== toi()).map((c) => c.so), choKhong: false } : v.tay[i]);
let chonNguoi = new Set();
function veTay(v, nham) {
  if (v.mat === 'xem') { tay.innerHTML = `<p class="imlang chixem">${phong?.loiXem() ?? ''}</p>`; return; }
  const nutLa = (l, i, dat) => `<button type="button" class="la ${dat ? 'dat' : ''} ${chonLa === i ? 'chonla' : ''}" data-i="${i}">${net(l)}${TEN_LA[l]}</button>`;
  let phai = '';
  if (v.mat === 'chet') phai = '<p class="imlang">Bạn đã chết. Im lặng nghe tới hết ván.</p>';
  else if (nham) phai = nutLa('nghi', 'nghi', v.nghi.some((e) => e.dem === X.dem));
  else if (X.pha === 'ban_bac') phai = `<button type="button" class="nutto ${v.xinBoPhieuToi ? 'phu' : ''}" data-l="xin">${v.xinBoPhieuToi ? `Chờ thêm ${Math.max(1, v.xinBoPhieu.can - v.xinBoPhieu.so)} người` : 'Bỏ phiếu luôn'}</button>`;
  else if (X.pha === 'bien_ho' && v.dangNoi === toi()) phai = '<button type="button" class="nutto" data-l="xong">Tôi nói xong rồi</button>';
  else if (X.pha === 'chon_phieu' && v.viecCua === toi()) phai = '<button type="button" class="nutto" data-l="cho">Cho những người này bỏ phiếu</button>';
  else phai = v.tay.map((t, i) => nutLa(t.la, i, t.muc !== null)).join('');
  tay.innerHTML = `<button type="button" class="la vai" data-i="vai" aria-label="Giữ để xem lá của bạn">${net('giu')}<small>Giữ để xem</small></button><div class="phai">${phai}</div>`;
}
const TROI = { quang: 'Trời quang', tuyet: 'Tuyết rơi', mua: 'Mưa', suong: 'Sương mù', trang: 'Trăng tròn' };
function vePhuDe(v = V) {
  if (!X || laDan()) return; let chu = dangNoi && hienChu(dangNoi) ? KHO[dangNoi] : '';
  if (!chu) {
    const t = v.tay[0];
    if (v.tin) chu = 'Giữ lá của bạn xem có tin gì không.';
    else if (v.mat === 'chet') chu = X.pha === 'goi' ? 'Đêm vẫn trôi. Bạn chỉ còn nghe.' : '';
    else if (X.pha === 'goi' && v.mat === 'nham') chu = luc < X.batDau + 5000 ? '' : 'Bạn đang nhắm mắt. Nghi ai thì kéo lá Nghi, chỉ mình bạn biết.';
    else if (t && t.muc === null) chu = BAO_LAM[t.la]; else if (t) chu = X.pha === 'goi' ? (X.xongLuc !== null ? 'Xong. Còn vài giây để đổi ý.' : t.la === 'can' ? (Object.keys(v.bay?.la ?? {}).length > 1 || v.nhatKy.some((e) => e.loai === 'bay' && e.ghe.length > 1) ? 'Chờ cả bầy chọn cùng người.' : 'Đổi ý thì kéo lại.') : v.tay.some((x) => x.muc === null) ? BAO_LAM[v.tay.find((x) => x.muc === null).la] : 'Đổi ý thì kéo lại.') : 'Phiếu đã úp. Đổi ý thì kéo lại.';
    else if (X.pha === 'ban_bac') chu = v.camNoi === null ? 'Cả bàn nói chuyện thật với nhau, máy chỉ canh giờ.' : v.camNoi === toi() ? 'Bạn bị bùa bịt miệng. Hôm nay không được nói, vẫn được bỏ phiếu.' : `${TEN[v.camNoi]} bị bùa bịt miệng, hôm nay không được nói.`;
    else if (X.pha === 'bien_ho') chu = v.dangNoi === toi() ? (v.camNoi === toi() ? 'Bạn đang bị bịt miệng, chỉ được ra hiệu bằng tay.' : 'Cả làng đang nghe bạn nói.') : `${TEN[v.dangNoi]} ${v.camNoi === v.dangNoi ? 'bị bịt miệng, chỉ được ra hiệu.' : 'đang nói với cả làng.'}`;
    if (t?.thaLaXong && t.muc !== null) chu = '';
  }
  $('.phude').textContent = chu;
}
const hienChu = (ma) => !ma.startsWith('ng_');
function veLoi() {
  if (!X || laDan()) return; const o = $('.ke2'), ma = dangNoi;
  if (ma?.startsWith('ng_')) { const g = X.ban.find((x) => 'ng_' + x.nghe === ma); if (g && !vua.ten.includes(g.so)) vua.ten.push(g.so); }
  else if (ma) vua.loi = KHO[ma];
  if (ma?.startsWith('gt_')) vua.bai = ma.slice(3); else if (ma) vua.bai = null;
  const html = (vua.bai ? `<img class="bai" src="${anh(vua.bai)}" alt="${VAI[vua.bai].ten}">` : '') + (vua.ten.length ? `<div class="tenchet">${vua.ten.map((x) => `<div>${X.ban[x].ten}<small>${KHO['ng_' + X.ban[x].nghe].replace('.', '')}</small></div>`).join('')}</div>` : '') + `<div class="loi">${KE.includes(X.pha) ? vua.loi ?? '' : ''}</div>`;
  if (o.dataset.h !== html) { o.dataset.h = html; o.innerHTML = html; }
  const ch = $('#chung .chutren'); const c2 = (vua.ten.length ? vua.ten.map((x) => X.ban[x].ten).join(', ') + '. ' : '') + (ma && hienChu(ma) ? KHO[ma] : KE.includes(X.pha) ? vua.loi ?? '' : '');
  if (ch.textContent !== c2) ch.textContent = c2; vePhuDe();
}
function veGio() {
  if (laDan()) { veGioDan(); return; }
  const g = Math.max(0, Math.ceil((X.hetGio - luc) / 1000)), o = $('.tren .gio');
  const hien = !['ket_thuc', 'gioi_thieu', 'nham_mat', 'mo_mat', 'bao_tin', 'xu', 'xu_them', 'bao_ban', 'bao_chuc', 'lat_phieu', 'lat_phieu_lai'].includes(X.pha);
  const chu = hien ? `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}` : '';
  if (o.textContent !== chu) { o.textContent = chu; o.classList.toggle('gap', hien && !laDem() && g <= 10); if (hien && !laDem() && g <= 5 && g > 0 && chu !== nhacCuoi) tieng(880, .07, .12, 'triangle'); nhacCuoi = chu; if (X.pha === 'goi' && luc >= X.khoa - 200 && luc < X.khoa + 1200) ve(); }
  may.classList.toggle('khep', khep()); if (X.pha === 'ket_thuc') veHet();
}
const VISAO = {
  gioi_thieu: 'Người dẫn đọc từng lá có trong bộ, để ai chưa chơi bao giờ cũng biết đêm nay có những ai.', chia_bai: 'Mỗi người đọc lá của mình. Đủ cả bàn xem xong thì trời tối, không phải chờ hết giờ.',
  nham_mat: 'Cả bàn nhắm mắt, nghe người dẫn gọi tới vai mình thì mở. Lỡ có người hé mắt thì các máy cũng tối như nhau.', goi: 'Làm xong là gọi người kế, chần chừ thì nhắc một lần. Người cầm lá chết rồi vẫn gọi, máy tự xong sau một lúc ngẫu nhiên, nên nghe không đoán ra ai còn ai mất.',
  mo_mat: 'Gọi dậy trước, ngưng một nhịp, rồi mới báo tin.', bao_tin: 'Chỉ nói ai chết. Không nói chết vì cắn hay vì độc, cũng không nói có ai được cứu.', ban_bac: 'Người dẫn chỉ canh giờ và nhắc. Quá nửa bàn muốn bỏ phiếu thì khỏi chờ.',
  bieu_quyet: 'Lượt đầu chọn người phải ra giữa làng. Phiếu úp, lật cùng lúc.', lat_phieu: 'Ai chỉ ai hiện hết ra, đây là manh mối cả làng cùng có.', bien_ho: 'Người bị gọi ra được nói cho mình trước khi làng quyết lại.', bieu_quyet_lai: 'Lượt sau chỉ còn hai ngả: treo hay tha. Ngang phiếu thì tha.',
  lat_phieu_lai: 'Lật lần cuối.', xu: 'Báo kết quả, không nói vai người bị treo nếu chủ phòng chọn giấu.', tho_san: 'Thợ săn vừa chết được bắn một phát trước mặt cả làng.', bao_ban: 'Báo phát súng trúng ai.', xu_them: 'Đêm qua Thẩm phán ra dấu. Cả làng chỉ biết trong làng có Thẩm phán, không biết là ai.', ket_thuc: 'Lật hết lá, kể lại từng đêm. Lúc này cả làng mới biết chuyện gì đã xảy ra.',
};
function veChung(c) {
  $('#chung h2').textContent = tenPha() + (laDem() && c.troi ? ` · ${TROI[c.troi]}` : ''); $('#chung .visao').textContent = (c.goi === 'tin_doi' || c.goi === 'tin_dem' ? 'Người được chọn không biết mình được chọn, nên cả làng cùng mở mắt đọc máy. Ai có tin, ai không, nhìn ngoài như nhau.' : VISAO[X.pha]) ?? '';
  $('#chung .den').innerHTML = c.ban.map((g) => `<li class="${g.song ? '' : 'chet'}">${g.ten}</li>`).join('');
}

/* ---------- xem lá của mình ---------- */
function chuTin(tin) { // tin riêng lúc cả làng cùng đọc: ai cũng có một tấm chữ như nhau
  if (!tin.length) return '<h3>Không có tin cho bạn</h3><p>Cứ giữ lá tới khi người dẫn bảo úp, để không ai biết bạn không có tin.</p>';
  return tin.map((x) => x.loai === 'doi' ? `<h3>Bạn và ${TEN[x.ai]} là một đôi</h3><p>Một người chết thì người kia chết theo.${V.toi.cungDoi?.khacPhe ? ' Hai người khác phe, chỉ thắng khi cả làng còn lại hai người.' : ''}</p>`
    : x.loai === 'hoa_soi' ? '<h3>Bạn đã hoá Sói</h3><p>Từ đêm mai bạn dậy cùng bầy. Chiêu cũ vẫn dùng được.</p>'
    : `<h3>Bạn đã nghe tiếng sáo</h3><p>${x.ai.length ? `Cùng nghe: ${x.ai.map((g) => TEN[g]).join(', ')}.` : 'Đêm nay chỉ mình bạn nghe.'}</p>`).join('');
}
function moXem(bat) {
  if (!V || V.mat === 'xem') return; const o = $('.xem'); xemLa = bat; const v = V;
  if (!bat) { o.hidden = true; if (luc - xongXem > 700) { if (v.pha === 'chia_bai') lamToi({ loai: 'da_xem_vai' }); else if (v.pha === 'goi' && v.tin) lamToi({ loai: 'xong_goi' }); } return; }
  xongXem = luc; if (v.tin) { o.innerHTML = chuTin(v.tin); o.hidden = false; return; }
  const t = v.toi, i = VAI[t.vai], tin = [];
  for (const e of v.nhatKy) {
    if (e.loai === 'soi') tin.push(`Đêm ${e.dem}: ${TEN[e.muc]} ${e.laSoi ? 'là Sói' : 'không phải Sói'}`);
    if (e.loai === 'ngui') tin.push(`Đêm ${e.dem}: ${e.ba.map((x) => TEN[x]).join(', ')} ${e.coSoi ? 'có Sói' : 'không có Sói'}`);
    if (e.loai === 'bong') tin.push(`Đêm ${e.dem}: ${e.hai.map((x) => TEN[x]).join(' hoặc ')} là Sói`);
    if (e.loai === 'do') tin.push(`Đêm ${e.dem}: ${TEN[e.muc]} ${e.dung ? 'là Tiên tri' : 'không phải Tiên tri'}`);
    if (e.loai === 'hon') tin.push(`Đêm ${e.dem}: ${TEN[e.muc]} cầm lá ${VAI[e.vai].ten}`);
    if (e.loai === 'hoa_soi') tin.push(e.vi === 'tu_chon' ? 'Bạn đã theo bầy Sói' : 'Bạn đã hoá Sói');
    if (e.loai === 'doi_la') tin.push(e.tu === 'song_trung' ? `Người bạn chọn đã chết. Từ giờ bạn là ${VAI[e.den].ten}` : `Bạn đã lấy lá ${VAI[e.den].ten}`);
    if (e.loai === 'chi_em') tin.push(`Người nhà của bạn: ${e.hai.filter((x) => x !== toi()).map((x) => TEN[x]).join(', ')}`);
  }
  const bay = v.nhatKy.filter((e) => e.loai === 'bay').pop(); if (bay) tin.push(`Bầy Sói: ${bay.ghe.map((x) => TEN[x]).join(', ')}`);
  if (t.cungDoi) tin.push(`Bạn thành đôi với ${TEN[t.cungDoi.nguoi]}${t.cungDoi.khacPhe ? '. Hai người khác phe, chỉ thắng khi còn lại hai người' : ''}`);
  if (v.nghi.length) tin.push('Sổ nghi: ' + v.nghi.slice(-4).map((x) => `đêm ${x.dem} ${TEN[x.muc]}`).join(', '));
  o.innerHTML = `<img src="${anh(t.vai)}" alt=""><h3>${i.ten}</h3><p>${i.chieu}</p><p>${i.khiGoi}</p><p class="tk">${THANG_KHI[t.phe]}</p>${tin.length ? `<ul>${tin.slice(-6).map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}`;
  o.hidden = false;
}

/* ---------- hết ván: lật lá, kể lại ---------- */
let daHet = null;
const LOI_THANG = { dan: 'Phe Dân thắng', soi: 'Phe Sói thắng', soi_trang: 'Sói trắng thắng', thoi_sao: 'Kẻ thổi sáo thắng', tinh_nhan: 'Cặp tình nhân thắng', hoa: 'Ván hoà', chan_doi: 'Kẻ chán đời thắng' };
function keLai(b) {
  const T = (x) => (x === toi() && !laDan() ? 'Bạn' : TEN[x]), so = (x) => typeof x === 'number', ra = [];
  const viChet = (g) => ({ can: 'bị Sói cắn', doc: 'trúng độc', treo: 'bị treo', ban: 'trúng đạn', tinh: 'chết theo người yêu', benh: 'chết vì kiếm gỉ', the: 'chết thay' })[b.ghe[g].chet?.vi] ?? 'chết';
  const doi = {}; let luc0 = 'd1'; // ai đổi lá lúc nào: Kẻ trộm lấy lá dư, Kẻ song trùng nhận lá người chết
  for (const e of b.nhatKy) { if (e.loai === 'vao_dem') luc0 = 'd' + e.dem; if (e.loai === 'lat_phieu') luc0 = 'n' + e.ngay; if (e.loai === 'doi_la') (doi[luc0] ??= []).push(e.tu === 'ke_trom' ? `${T(e.cho[0])} là Kẻ trộm, lấy lá ${VAI[e.den].ten}.` : `${T(e.cho[0])} là Kẻ song trùng, nhận lá ${VAI[e.den].ten}.`); }
  b.demGhi.forEach((d) => {
    const c = []; let hinh = '';
    if (d.duyen?.filter(so).length === 2) c.push(`Thần tình yêu ghép đôi ${T(d.duyen[0])} với ${T(d.duyen[1])}.`);
    if (so(d.thanTuong)) c.push(`Đứa con hoang chọn ${T(d.thanTuong)} làm thần tượng.`);
    if (so(d.chonPhe)) c.push(`Chó lai sói chọn ${d.chonPhe ? 'theo bầy Sói' : 'ở với làng'}.`);
    if (so(d.muon)) c.push(`Kẻ song trùng chọn ${T(d.muon)}.`);
    if (d.xem) { c.push(`${T(d.xem.ai)} soi ${T(d.xem.muc)}: ${d.xem.laSoi ? 'là Sói' : 'không phải Sói'}.`); hinh = 'phim_3.jpg'; }
    if (d.xem2) { c.push(`Tiên tri tập sự soi ${T(d.xem2.muc)}: ${d.xem2.laSoi ? 'là Sói' : 'không phải Sói'}.`); hinh = 'phim_3.jpg'; }
    if (d.hon) c.push(`Thầy đồng gọi hồn ${T(d.hon.muc)}: ${VAI[d.hon.vai].ten}.`);
    if (d.ngui) c.push(`Cáo ngửi quanh ${T(d.ngui.muc)}: ${d.ngui.coSoi ? 'có Sói' : 'không có Sói'}.`);
    if (d.do) c.push(`Tà nữ dò ${T(d.do.muc)}: ${d.do.dung ? 'đúng là Tiên tri' : 'không phải Tiên tri'}.`);
    if (so(d.bit)) c.push(`Thầy bùa bịt miệng ${T(d.bit)}.`);
    if (so(d.che)) c.push(`Bảo vệ đứng trước nhà ${T(d.che)}.`);
    if (d.he === 0) c.push(`Cô bé hé mắt${d.biBat ? ' và bị bắt gặp' : ''}.`);
    if (d.biCan.length) { c.push(`Bầy Sói cắn ${d.biCan.map(T).join(', ')}.`); hinh = 'phim_1.jpg'; } else c.push(d.soCan === 0 ? 'Bầy Sói nằm ốm, không cắn được ai.' : 'Bầy Sói không chọn được cùng một người, đành nhịn đói.');
    if (so(d.canThem)) c.push(`Sói chúa cắn thêm ${T(d.canThem)}.`);
    if (d.biCan.concat(so(d.canThem) ? [d.canThem] : []).some((x) => x === d.che && !d.chet.includes(x))) { c.push('Bảo vệ che trúng, không ai mất mạng vì Sói.'); hinh = 'phim_2.jpg'; }
    if (d.hoaSoi !== null) c.push(`${T(d.hoaSoi)} bị nguyền, hoá thành Sói.`);
    if (d.hoaCan !== null) c.push(`${T(d.hoaCan)} mang lời nguyền, bị cắn nên hoá Sói.`);
    if (d.nguyenHut !== null) c.push(`Sói nguyền trúng ${T(d.nguyenHut)}, nhưng Già làng còn mạng nên không hoá.`);
    if (so(d.cuu)) c.push(`Phù thuỷ cứu ${T(d.cuu)}.`); if (so(d.doc)) c.push(`Phù thuỷ đổ độc cho ${T(d.doc)}.`);
    if (so(d.canSoi)) c.push(`Sói trắng cắn ${T(d.canSoi)}.`); if (d.me?.filter(so).length) c.push(`Kẻ thổi sáo mê ${d.me.filter(so).map(T).join(', ')}.`);
    if (d.phan === 1) c.push('Thẩm phán ra dấu, mai làng xử hai lượt.');
    c.push(d.chet.length ? `Sáng ra: ${d.chet.map((x) => `${T(x)} ${viChet(x)}`).join(', ')}.` : 'Sáng ra không ai chết.');
c.push(...(doi['d' + d.so] ?? []));
    ra.push([`Đêm ${d.so}`, c, hinh]);
    for (const n of b.ngayGhi.filter((q) => q.so === d.so)) {
      if (!n.xu && !n.biCao.length) continue;
      const e = [`Bị gọi ra: ${n.biCao.length ? n.biCao.map(T).join(', ') : 'không ai'}.`]; let h2 = '';
      if (n.xu?.kieu === 'treo') { const g = b.ghe[n.xu.muc]; e.push(`Làng treo ${T(g.so)}, ${VAI[g.vai].ten}.`); if (VAI[g.vai].soi || g.hoaSoi) h2 = 'phim_4.jpg'; }
      if (n.xu?.kieu === 'tha') e.push('Làng tha.'); if (n.xu?.kieu === 'ngoc') { e.push(`${T(n.xu.muc)} lật lá Thằng ngốc, được tha.`); h2 = 'canh_3.jpg'; } if (n.xu?.kieu === 'the_mang') e.push('Ngang phiếu, Kẻ thế mạng chết thay.');
      if (n.lan === (b.ngayGhi.filter((q) => q.so === n.so).length)) for (const x of b.nhatKy.filter((q) => q.loai === 'tho_san_ban' && q.luc > 0 && b.ghe[q.ai].chet?.so === n.so && b.ghe[q.ai].chet.luc === 'ngay')) { e.push(x.muc === null ? 'Thợ săn không bắn ai.' : `Thợ săn bắn ${T(x.muc)}.`); h2 = 'canh_2.jpg'; }
      if (n.lan === 1) e.push(...(doi['n' + n.so] ?? []));
      ra.push([`Ngày ${n.so}${n.lan === 2 ? ', lượt xử thêm' : ''}`, e, h2]);
    }
  });
  return ra;
}
function veHet() {
  const o = $('.het'); if (X.pha !== 'ket_thuc') { daHet = null; o.hidden = true; return; }
  if (daHet || !BN || luc < X.batDau + 8500) return; daHet = 1;
  const b = BN, thang = new Set(b.thangGhe); let truoc = '';
  o.innerHTML = `<h2>${LOI_THANG[b.thang]}</h2>${toi() < 0 ? '' : `<p>${thang.has(toi()) ? 'Bạn thắng ván này.' : 'Bạn thua ván này.'}</p>`}<ul class="lat">${b.ghe.map((g) => `<li class="${thang.has(g.so) ? '' : 'thua'}"><img src="${anh(g.vai)}" alt=""><b>${g.ten}</b><br>${VAI[g.vai].ten}${g.hoaSoi ? ', hoá Sói' : ''}</li>`).join('')}</ul>` +
    keLai(b).map(([t, c, h]) => { const cu = h && h !== truoc; if (h) truoc = h; return `<h3>${t}</h3>${cu ? `<img class="phim" src="img/${h}" alt="">` : ''}<ul>${c.map((x) => `<li>${x}</li>`).join('')}</ul>`; }).join('') + (phong ? phong.nutHet() : '<button type="button" class="nutto" data-l="lai">Chơi ván nữa</button>');
  o.hidden = false; o.scrollTop = 0;
}

/* ---------- kéo lá, chạm lá ---------- */
function dat(la, muc) {
  if (la === 'nghi') return lamToi({ loai: 'nghi', muc });
  const t = V.tay[la]; if (!t) return false;
  const dem = laDem(), ok = lamToi({ loai: 'dat', la: t.la, muc, o: t.o });
  if (ok && !dem) tieng(240, .12, .25, 'triangle'); // ban đêm thả lá không có tiếng, kẻo người ngồi cạnh nghe
  if (ok && t.la === 'can' && s) bayTheo(muc); return ok;
}
function tamGan(x, y) {
  let gan = null, xa = 46;
  for (const e of vong.querySelectorAll('.ng i,.o')) { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) - (e.classList.contains('o') ? 18 : 0); if (d < xa) { xa = d; gan = e.closest('.ng,.o'); } }
  return gan;
}
const mucCua = (e) => (e.dataset.muc !== undefined ? (e.dataset.muc === 'khong' ? 'khong' : +e.dataset.muc) : +e.dataset.so);
function duocDat(t, e) {
  if (!t || !e) return false; const m = mucCua(e), o = e.classList.contains('o');
  return m === 'khong' ? t.choKhong : LA_GIUA.includes(t.la) ? o && t.duocChon.includes(m) : !o && t.duocChon.includes(m);
}
function huyKeo() { if (!keo) return; keo.bong.remove(); keo = null; may.classList.remove('dangkeo'); }
may.addEventListener('pointerdown', (e) => {
  if (!V || tamDung) return; const l = e.target.closest('.la'); if (!l) return; e.preventDefault();
  if (l.dataset.i === 'vai') { moXem(true); const bo = () => { removeEventListener('pointerup', bo); removeEventListener('pointercancel', bo); moXem(false); }; addEventListener('pointerup', bo); addEventListener('pointercancel', bo); return; }
  const i = l.dataset.i === 'nghi' ? 'nghi' : +l.dataset.i, t = layLa(V, i); if (!t || !(t.duocChon.length || t.choKhong)) return;
  const bong = document.createElement('div'); bong.className = 'la keo'; bong.innerHTML = net(t.la); bong.style.opacity = 0; document.body.append(bong);
  keo = { i, t, bong, x: e.clientX, y: e.clientY, xa: 0, dich: null, id: e.pointerId };
});
addEventListener('pointermove', (e) => {
  if (!keo || e.pointerId !== keo.id) return;
  keo.xa = Math.max(keo.xa, Math.hypot(e.clientX - keo.x, e.clientY - keo.y)); if (keo.xa < 8) return;
  may.classList.add('dangkeo'); keo.bong.style.opacity = ''; keo.bong.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  const g = tamGan(e.clientX, e.clientY - 40), dich = duocDat(keo.t, g) ? g : null;
  if (dich !== keo.dich) { keo.dich?.classList.remove('nham'); dich?.classList.add('nham'); keo.dich = dich; }
});
const tha = (e) => {
  if (!keo || e.pointerId !== keo.id) return; const k = keo; huyKeo(); k.dich?.classList.remove('nham');
  if (e.type === 'pointerup' && k.xa < 8) { chonLa = chonLa === k.i ? null : k.i; ve(); return; }
  if (e.type === 'pointerup' && k.dich) dat(k.i, mucCua(k.dich)); ve();
};
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
may.addEventListener('contextmenu', (e) => e.preventDefault());
may.addEventListener('keydown', (e) => { // bàn phím: Enter trên lá = chọn, Enter trên người = đặt
  if (e.key !== 'Enter' && e.key !== ' ') return; const l = e.target.closest('.la'); if (!l || !V) return; e.preventDefault();
  if (l.dataset.i === 'vai') { moXem(!xemLa); return; } const i = l.dataset.i === 'nghi' ? 'nghi' : +l.dataset.i; chonLa = chonLa === i ? null : i; ve();
});
vong.addEventListener('click', (e) => {
  const g = e.target.closest('.ng,.o'); if (!g || !V) return;
  if (X.pha === 'chon_phieu' && g.dataset.so && V.viecCua === toi()) { const x = +g.dataset.so; if (!V.ban[x].song) return; chonNguoi.has(x) ? chonNguoi.delete(x) : chonNguoi.add(x); ve(); return; }
  if (chonLa === null && g.dataset.muc === 'khong' && X.pha === 'goi') { const t = V.tay.findIndex((x) => x.choKhong && x.muc !== 'khong'); if (t >= 0) { dat(t, 'khong'); ve(); } return; } // chạm thẳng vào Thôi
  if (chonLa === null) return; const t = layLa(V, chonLa); if (duocDat(t, g)) { const i = chonLa; chonLa = null; dat(i, mucCua(g)); ve(); }
});
may.addEventListener('click', (e) => {
  const l = e.target.closest('[data-l]')?.dataset.l; if (!l) return;
  if (l === 'xin') { const bat = !V.xinBoPhieuToi; lamToi({ loai: 'xin_bo_phieu', bat }); if (phong) ve(); if (bat && s?.pha === 'ban_bac') songMay().forEach((g) => sau(soi2(1, 5), () => lam(g, { loai: 'xin_bo_phieu', bat: true }))); }
  if (l === 'xong') lamToi( { loai: 'xong_bien_ho' });
  if (l === 'xonggoi') lamToi( { loai: 'xong_goi' });
  if (l === 'cho') { lamToi( { loai: 'cho_phieu', ds: [...chonNguoi] }); chonNguoi = new Set(); }
  if (l.startsWith('p_')) { phong?.bam(l); return; }
  if (l === 'lai') thoat(); if (l === 'tiep') { moAm(); dungLai(false); } if (l === 'thoat') { tamDung = false; $('.xem').hidden = true; thoat(); }
});
function dungLai(bat) {
  if (!X) return; tamDung = bat; dang = !bat; moc = performance.now(); const o = $('.xem');
  if (bat) { huyKeo(); loa.pause(); o.innerHTML = '<h3>Tạm dừng</h3><button type="button" class="nutto" data-l="tiep">Chơi tiếp</button><button type="button" class="nutto phu" data-l="thoat">Bỏ ván này</button>'; } else if (dangNoi) loa.play().catch(() => {});
  o.hidden = !bat; doiNen(laDem(), ronGiu); $('#dung').innerHTML = net(bat ? 'chay' : 'dung');
}
$('#tieng').innerHTML = net('tieng'); $('#dung').innerHTML = net('dung'); $('#qua').innerHTML = net('qua');
$('#tieng').onclick = () => { tatTieng = !tatTieng; loa.muted = tatTieng; $('#tieng').innerHTML = net(tatTieng ? 'tat' : 'tieng'); $('#tieng').setAttribute('aria-label', tatTieng ? 'Bật tiếng' : 'Tắt tiếng'); doiNen(X && laDem(), ronGiu); };
$('#dung').onclick = () => { if (!X || X.pha === 'ket_thuc') return; if (phong) phong.menu(); else dungLai(!tamDung); };
$('#qua').onclick = nhay;
new ResizeObserver(() => { if (X && !laDan()) ve(); }).observe(vong);

/* ---------- màn của người dẫn thật ---------- */
// Chữ và việc cần làm lấy từ dan_chuyen/so_tay.ts. Ở đây chỉ vẽ, che phần kín lúc cả làng mở mắt, và gửi lệnh của người dẫn.
const dan = $('#dan'), dBan = $('.d-vong', dan), dTrang = $('.d-trang', dan);
let theDan = 'dan', giuMat = false, thay = null, bamLuc = 0, veCu = {}, dangHoi = false;
Object.assign(NET, {
  doc2: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', lam2: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', gap: '<path d="M12 4l9 16H3zM12 10v4.500M12 17.300v.1"/>', kin: '<path d="M4 4l16 16M9.500 6A10 10 0 0 1 12 5.500c6 0 10 6.500 10 6.500a17 17 0 0 1-3 3.600M6.500 7.800A17 17 0 0 0 2 12s4 6.500 10 6.500a9.500 9.500 0 0 0 4.500-1.200"/>',
  nho: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/>', lui: '<path d="M9 6l-5 5 5 5M4 11h10a5.500 5.500 0 0 1 0 11h-2"/>', dongho: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 2.500h5"/>', tat2: '<path d="M6 6l12 12M18 6L6 18"/>', nguoi: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.7-4 3.700-6 7.500-6s6.800 2 7.500 6"/>',
  t_dan: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', t_ban: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>', t_so: '<path d="M6 3.500h12v17H6zM9 8h6M9 12h6M9 16h4"/>', t_la: '<rect x="4" y="5" width="10" height="15" rx="1.500"/><path d="M9 5l1-1.800 9.500 2.600-3.300 12.400-2.200-.6"/>',
});
const NGAN = { hiep_si: 'Hiệp sĩ', dat_gau: 'Dắt gấu', the_mang: 'Thế mạng', tinh_yeu: 'Tình yêu', thoi_sao: 'Thổi sáo', con_hoang: 'Con hoang', phan_boi: 'Phản bội', mau_soi: 'Máu Sói', bi_nguyen: 'Lời nguyền', mang_benh: 'Mang bệnh', tap_su: 'Tập sự', tham_phan: 'Phán', song_trung: 'Song trùng', chan_doi: 'Chán đời', cho_soi: 'Chó lai' };
const NGAN2 = { thang_ngoc: 'Ngốc', soi_nguyen: 'Nguyền', soi_trang: 'Trắng', con_hoang: 'Hoang', phan_boi: 'Phản', thoi_sao: 'Sáo', the_mang: 'Thế', dan_lang: 'Dân', dan: 'Dân', mau_soi: 'Máu', bi_nguyen: 'Lời', mang_benh: 'Bệnh', song_trung: 'Song', chan_doi: 'Chán', thay_dong: 'Đồng', thay_bua: 'Bùa', anh_em: 'Anh em', soi_chua: 'Chúa', cho_soi: 'Chó' }; // bàn chật
const tenNgan = (v, chat) => (chat && NGAN2[v]) || (NGAN[v] ?? VAI[v].ten);
const phut = (g) => `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}`;
const dat1 = (o, html) => { if (o.__h !== html) { o.__h = html; o.innerHTML = html; return true; } return false; };

function lenhDan(l) { if (phong) { phong.guiDan(l); return { ok: true }; } const kq = apDungDan(s, l, gio()); if (kq.ok) nhanVan(kq.s); return kq; }
function moDan() { theDan = 'dan'; giuMat = false; thay = null; dangHoi = false; $('.d-hoi', dan).hidden = true; for (const o of [dBan, dTrang]) o.__h = null; }
function vaoBuocDan() { thay = null; if (X.batDau !== veCu.buoc && theDan !== 'ban') theDan = 'dan'; veCu.buoc = X.batDau; veDan(); dTrang.scrollTop = 0; }

function veDan() {
  if (!laDan()) return;
  const v = D, t = soTay(v, luc), kin = t.cheKin && !giuMat, dem = laDem(), rong = matchMedia('(min-width:860px)').matches;
  if (rong && theDan === 'ban') theDan = 'dan';
  dan.className = (dem || ['gioi_thieu', 'chia_bai'].includes(X.pha) ? 'r' + ronGiu : 'ngay') + (kin ? ' kin' : '') + ` the-${theDan}`;
  $('.d-ten', dan).textContent = t.ten;
  $('.d-mat', dan).hidden = !t.cheKin || X.pha === 'gioi_thieu'; $('.d-mat', dan).setAttribute('aria-pressed', giuMat);
  $('.d-them', dan).hidden = !['bau_truong', 'tho_san', 'truyen_chuc', 'chon_phieu', 'ban_bac', 'bieu_quyet', 'bien_ho', 'bieu_quyet_lai'].includes(X.pha);
  const nut = $('.d-tiep', dan); $('span', nut).textContent = t.nut; nut.classList.toggle('cho', !t.san);
  $('.d-lui', dan).hidden = !v.luiDuoc;
  for (const b of dan.querySelectorAll('.d-the button')) b.setAttribute('aria-selected', b.dataset.t === theDan);
  if (rong || theDan === 'ban') veBanDan(v, t, kin); else dat1(dBan, ''); // thẻ Bàn đang khuất thì không giữ vai trong trang
  if (theDan !== 'ban') dat1(dTrang, thay ? veThay(v) : theDan === 'dan' ? veSoTay(v, t, kin) : theDan === 'so' ? veSo(v, kin) : veLaDan(v, kin));
  veGioDan(t);
}
let tick = 0;
function veGioDan(t) { // chạy 10 lần một giây: chỉ đồng hồ và vạch chờ; mỗi giây vẽ lại sổ tay một lần
  if (!t && Math.floor(luc / 1000) !== tick) { tick = Math.floor(luc / 1000); veDan(); return; }
  const o = $('.d-gio', dan), hien = !['ket_thuc', 'gioi_thieu', 'nham_mat', 'mo_mat', 'bao_tin', 'xu', 'xu_them', 'bao_ban', 'bao_chuc', 'lat_phieu', 'lat_phieu_lai'].includes(X.pha), con = Math.ceil((X.hetGio - luc) / 1000);
  o.textContent = !hien ? '' : con >= 0 ? phut(con) : `quá ${phut(-con)}`; o.classList.toggle('gap', hien && con <= 10 && !laDem()); o.classList.toggle('qua', hien && con < 0);
  const nut = $('.d-tiep', dan), den = t?.sanLuc ?? veCu.san; if (t) veCu.san = t.sanLuc;
  nut.style.setProperty('--p', den ? Math.min(1, Math.max(0, (luc - X.batDau) / (den - X.batDau))) : 0);
}

const daysBuoc = ['bao_tin', 'ban_bac', 'bieu_quyet', 'bien_ho', 'bieu_quyet_lai'];
function veBuoc(v) { // đang ở đâu trong đêm hay trong ngày
  const c = v.chung; let ds, i;
  if (c.pha === 'goi') { ds = v.lich.map(tenGoi); i = v.viTri; }
  else if (['gioi_thieu', 'chia_bai', 'nham_mat', 'ket_thuc'].includes(c.pha)) return '';
  else { const o = { mo_mat: 'bao_tin', lat_phieu: 'bieu_quyet', lat_phieu_lai: 'bieu_quyet_lai', xu: 'bieu_quyet_lai', xu_them: 'bieu_quyet', bau_truong: 'ban_bac', bao_chuc: 'ban_bac' }[c.pha] ?? c.pha; i = daysBuoc.indexOf(o); if (i < 0) return ''; ds = ['Tin sáng', 'Bàn bạc', 'Bỏ phiếu', 'Biện hộ', 'Phiếu lại']; }
  return `<ol class="d-buoc">${ds.map((x, k) => `<li class="${k < i ? 'xong' : k === i ? 'day' : ''}"${k === i ? ' aria-current="step"' : ''}>${x}</li>`).join('')}</ol>`;
}
const NHAN = { ngay: 'Đọc', xong: 'Xong thì đọc', tre: 'Chần chừ thì đọc' };
function veSoTay(v, t, kin) {
  const c = v.chung, h = [veBuoc(v)];
  const cau = t.doc.map((d) => {
    if (d.khi === 'lan_luot') return `<li class="vai"><img src="${anh(d.vai)}" alt=""><p>${d.chu}</p></li>`;
    const toi = d.luc !== null && luc >= d.luc, nhan = d.khi === 'gio' ? (toi ? 'Tới giờ, đọc' : `Lúc còn ${phut(Math.round((c.hetGio - d.luc) / 1000))}`) : X.pha === 'mo_mat' && d.khi === 'xong' ? 'Ngưng một nhịp rồi đọc' : NHAN[d.khi];
    const tre = d.khi === 'tre' && toi && !t.san, sang = d.khi === 'ngay' || tre || (d.khi === 'gio' && toi && luc < d.luc + 12000) || (d.khi === 'xong' && (t.san || X.pha === 'mo_mat'));
    return `<li class="${sang ? 'sang' : ''}${tre ? ' tre' : ''}${d.khi === 'ngay' ? ' chinh' : ''}"><small>${nhan}</small><p>${d.chu}</p></li>`;
  });
  if (cau.length) h.push(`<div class="d-doc${t.vai ? ' cohinh' : ''}">${t.vai ? `<img src="${anh(t.vai)}" alt="Lá ${VAI[t.vai].ten}">` : ''}<ul>${cau.join('')}</ul></div>`);
  if (t.lam.length) h.push(`<ul class="d-lam">${t.lam.map((x) => `<li>${net('lam2')}<p>${x}</p></li>`).join('')}</ul>`);
  const hang = t.hang.filter((x) => x.viec.length || x.ketQua);
  if (hang.length && !kin) h.push(`<ul class="d-hang">${hang.map((x) => `<li><b>${v.ghe[x.ai].ten}</b><div>${x.viec.map((y) => {
    const moi = v.ghe[x.ai].tay.find((q) => q.la === y.la && q.o === y.o), khoa = !moi.duocChon.length && !moi.choKhong;
    return `<button type="button" class="${y.muc === null ? 'trong' : ''}" ${khoa ? 'disabled' : `data-thay="${x.ai},${y.la},${y.o}"`}>${net(y.la)}<span>${y.chu}</span></button>`; }).join('')}${x.ketQua ? `<em>${x.ketQua}</em>` : ''}</div></li>`).join('')}</ul>`);
  const nhac = t.nhac.filter((x) => !kin || !x.kin), che = t.nhac.length - nhac.length + (kin ? hang.length : 0);
  if (nhac.length || che) h.push(`<ul class="d-nhac">${nhac.map((x) => `<li class="${x.gap ? 'gap' : ''}">${net(x.gap ? 'gap' : x.kin ? 'kin' : 'nho')}<p>${x.chu}</p></li>`).join('')}${che ? `<li class="che">${net('kin')}<p>Có ${che} điều chỉ bạn được biết. Giữ nút con mắt để xem.</p></li>` : ''}</ul>`);
  if (X.pha === 'ket_thuc') h.push(veSo(v, false, true));
  if (['ban_bac', 'bien_ho'].includes(X.pha) && noiDay.length) h.push(`<div class="d-noi"><small>Cả bàn đang nói (máy đóng)</small>${noiDay.map((x) => `<p><b>${TEN[x.ai]}</b> ${x.chu}</p>`).join('')}</div>`);
  return h.join('');
}
function veThay(v) { // người chơi chỉ tay, người dẫn đặt lá giúp
  const l = v.ghe[thay.ai].tay.find((x) => x.la === thay.la && x.o === thay.o); if (!l) { thay = null; return veSoTay(v, soTay(v, luc), false); }
  const nut = (m, chu, chon) => `<button type="button" data-chon="${m}" class="${chon ? 'chon' : ''}">${chu}</button>`;
  const ds = l.la === 'doi' ? l.duocChon.map((m) => nut(m, VAI[v.laDu[m]].ten, l.muc === m)) : l.la === 'he' ? [nut(0, 'Hé mắt', l.muc === 0)] : l.la === 'chon_phe' ? [nut(0, 'Ở với làng', l.muc === 0), nut(1, 'Theo bầy', l.muc === 1)] : l.la === 'phan' ? [nut(1, 'Xử hai lượt', l.muc === 1)] : l.duocChon.map((m) => nut(m, v.ghe[m].ten, l.muc === m));
  return `<div class="d-chonthay"><h3>Chọn thay ${v.ghe[thay.ai].ten}</h3><p>${TEN_LA[l.la]}: người chơi chỉ ai thì bấm tên người đó.${l.thaLaXong ? ' Bấm là chốt, không đổi được.' : ''}</p><div>${ds.join('')}${l.choKhong ? nut('khong', 'Thôi', l.muc === 'khong') : ''}</div><button type="button" class="nutto phu" data-huy>Quay lại</button></div>`;
}
function veSo(v, kin, xuoi = false) { // đang chơi thì chuyện mới nằm trên, hết ván thì kể từ đêm 1
  const so = xuoi ? soGhi(v) : soGhi(v).slice().reverse();
  if (!so.length) return '<p class="d-rong">Chưa có đêm nào. Sổ tự ghi khi ván chạy.</p>';
  return (kin ? `<p class="d-che">${net('kin')} Đang che những dòng chỉ bạn được biết.</p>` : '') + so.map((c) => { const d = c.dong.filter((x) => !kin || !x.kin); return `<section class="d-chuong"><h3>${c.ten}</h3>${d.length ? `<ul>${d.map((x) => `<li class="${x.kin ? 'rieng' : ''}">${x.chu}</li>`).join('')}</ul>` : '<p class="d-rong">Chưa có gì ghi được.</p>'}</section>`; }).join('');
}
function veLaDan(v, kin) {
  return `<ul class="d-la">${[...new Set(v.chung.boVai)].map((x) => { const ai = v.ghe.filter((g) => g.vai === x), k = v.chung.boVai.filter((y) => y === x).length;
    return `<li><img src="${anh(x)}" alt=""><div><h3>${VAI[x].ten}${k > 1 ? ` ×${k}` : ''}</h3>${kin ? '' : `<p class="ai">${ai.length ? ai.map((g) => (g.song ? g.ten : `<s>${g.ten}</s>`)).join(', ') : 'Không ai cầm'}</p>`}<p>${VAI[x].chieu}</p><p class="mo">${THANG_KHI[VAI[x].phe]}</p></div></li>`; }).join('')}</ul>`;
}

function veBanDan(v, t, kin) {
  const n = v.ghe.length, W = dBan.clientWidth, H = dBan.clientHeight; if (!W || !H) return;
  const hang = n <= 8 ? 3 : n <= 12 ? 4 : n <= 16 ? 5 : 6, d = Math.max(34, Math.min(W > 560 ? 84 : 60, n > 16 && W < 560 ? 42 : 99, Math.floor(H / hang) - 36));
  const cho2 = choNgoi(n, W, H - 8, d, W < 380 ? 17 : 20), c = v.chung, lat = X.pha.startsWith('lat_phieu') ? v.nhatKy.filter((e) => e.loai === 'lat_phieu').pop() : null;
  const ten = [], u = lat ? lat.dem : {};
  const muiTen = (a, b, lop, i = 0) => { if (a === b) return; const [x, y] = cho2[a], [p, q] = cho2[b], k = Math.hypot(p - x, q - y) || 1, g = (d / 2 + 5) / k; ten.push(`<path pathLength="1" class="${lop}" style="animation-delay:${i * 50}ms" d="M${x + (p - x) * g} ${y + (q - y) * g}L${p - (p - x) * g} ${q - (q - y) * g}"/><circle class="${lop}" cx="${p - (p - x) * g}" cy="${q - (q - y) * g}" r="4"/>`); };
  if (lat) Object.entries(lat.phieu).forEach(([a, m], i) => typeof m === 'number' && muiTen(+a, m, 'phieu', i));
  else if (!kin) for (const g of v.ghe) for (const l of g.tay) if (typeof l.muc === 'number' && !LA_GIUA.includes(l.la)) muiTen(g.so, l.muc, ['can', 'can_soi', 'doc', 'ban', 'to', 'xu', 'nguyen', 'can_them'].includes(l.la) ? 'phieu' : 'lanh');
  const th = tinhHinh(v), gon = tenGon(v.ghe, cho2, W, W > 560 ? 15 : 13);
  dat1(dBan, `<svg class="phieu d-ten2">${ten.join('')}</svg>` + v.ghe.map((g) => {
    const lop = ['ng', g.song ? '' : 'chet', c.biCao.includes(g.so) ? 'cao' : '', !kin && g.thuc && !t.cheKin ? 'bay' : '', !kin && g.laSoi ? 'soi' : ''].join(' ');
    const dau = [g.truongLang ? 'bau' : '', ...(kin ? [] : [g.doi ? 'duyen' : '', g.me ? 'me' : '', g.hoaSoi ? 'can' : '']), c.camNoi === g.so ? 'cam' : ''].filter(Boolean);
    return `<div class="${lop}" style="left:${cho2[g.so][0]}px;top:${cho2[g.so][1]}px"><i>${kin ? g.ten[0] : `<img class="vaiimg" src="${anh(g.vai)}" alt="">`}</i>${u[g.so] ? `<u>${u[g.so]}</u>` : ''}${dau.map((x) => `<b class="the">${net(x)}</b>`).join('')}<span style="width:${gon[g.so][1]}px;margin-left:calc((var(--d) - ${gon[g.so][1]}px)/2)">${gon[g.so][0]}</span>${kin ? (g.matPhieu ? '<small>Hết phiếu</small>' : '') : `<small>${tenNgan(g.vai, n > 16 && W < 380)}</small>`}</div>`;
  }).join('') + `<div class="giua d-giua" style="width:${Math.max(110, W - 2 * d - 60)}px"><p><strong>${th.con}</strong> người còn sống</p>${kin ? '' : `<p><strong>${th.soi}</strong> theo phe Sói</p>${th.chu ? `<p class="chu">${th.chu}</p>` : ''}`}</div>`);
  dBan.style.setProperty('--d', d + 'px'); dBan.classList.toggle('chat', n > 16 && W < 380);
}

/* ---------- bấm ---------- */
$('.d-tiep', dan).onclick = () => {
  if (!X || performance.now() - bamLuc < 450) return; bamLuc = performance.now(); moAm();
  if (X.pha === 'ket_thuc') { thoat(); return; }
  lenhDan({ loai: 'tiep', tu: X.batDau });
};
$('.d-lui', dan).onclick = () => lenhDan({ loai: 'lui' });
$('.d-them', dan).onclick = () => lenhDan({ loai: 'them_gio', giay: 30 });
$('.d-the', dan).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; theDan = b.dataset.t; thay = null; veDan(); dTrang.scrollTop = 0; };
const mat = $('.d-mat', dan), giu = (b) => { giuMat = b; if (laDan()) veDan(); };
mat.addEventListener('pointerdown', (e) => { e.preventDefault(); mat.setPointerCapture?.(e.pointerId); giu(true); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) mat.addEventListener(k, () => giuMat && giu(false));
mat.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) giu(!giuMat); } });
mat.addEventListener('contextmenu', (e) => e.preventDefault());
dTrang.addEventListener('click', (e) => {
  const a = e.target.closest('[data-thay]'), b = e.target.closest('[data-chon]');
  if (a) { const [ai, la, o] = a.dataset.thay.split(','); thay = { ai: +ai, la, o: +o }; veDan(); dTrang.scrollTop = 0; }
  else if (b) { const muc = b.dataset.chon === 'khong' ? 'khong' : +b.dataset.chon, { ai, la, o } = thay; thay = null; lenhDan({ loai: 'lam_thay', ghe: ai, lenh: { loai: 'dat', la, muc, o } }); veDan(); }
  else if (e.target.closest('[data-huy]')) { thay = null; veDan(); }
});
$('.d-thoat', dan).onclick = () => { $('.d-hoi', dan).hidden = false; if (!phong) { dang = false; doiNen(false, 1); } $('.d-hoi button', dan).focus(); };
$('.d-hoi', dan).onclick = (e) => { const l = e.target.closest('[data-l]')?.dataset.l; if (!l) return; $('.d-hoi', dan).hidden = true; if (l === 'bo') thoat(); else { dang = true; moc = performance.now(); doiNen(laDem(), ronGiu); } };
for (const [k, i] of [['.d-lui', 'lui'], ['.d-thoat', 'tat2'], ['.d-mat', 'xem']]) $(k, dan).innerHTML = net(i);
for (const b of dan.querySelectorAll('.d-the button')) b.innerHTML = net('t_' + b.dataset.t) + `<span>${b.textContent}</span>`;
new ResizeObserver(() => { if (laDan()) { dBan.__h = null; veDan(); } }).observe(dan);


if (KN) {
/* ---------- phòng nhiều điện thoại ---------- */
// Luật chạy ở máy chủ (may_chu/). Máy này chỉ giữ khoá riêng, gửi lệnh của mình và vẽ đúng màn máy chủ trả về (kiểu Man trong may_chu/phong.ts).
// Nối: gửi lệnh bằng POST, nghe báo qua kênh riêng. Mất kênh thì vài giây tự hỏi lại một lần, nên không máy nào kẹt.
const nha = $('#nha'), sanh = $('#sanh'), menuP = $('#menup');
const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* máy không cho nhớ */ } return null; };
const khoaMay = () => { let k = nho('msoi_khoa'); if (!/^[0-9a-f]{32}$/.test(k ?? '')) { k = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''); nho('msoi_khoa', k); } return k; };
const KHOA = khoaMay(), LINK = (ma) => (KN.link ?? location.origin + location.pathname) + '?phong=' + ma;
const LOI = {
  khong_co_phong: 'Không có phòng này. Xem lại mã bốn chữ.', phong_day: 'Phòng đã đủ người.', thieu_ten: 'Bạn gõ tên trước đã.', mo_nhieu: 'Mạng này vừa mở nhiều phòng quá, chờ một lát rồi thử lại.',
  khong_trong_phong: 'Bạn không còn trong phòng này.', thieu_nguoi: 'Cần ít nhất 6 người cầm lá.', du_nguoi: 'Tối đa 20 người cầm lá.', dang_choi: 'Ván đang chơi, chờ hết ván.', mang: 'Mất mạng, đang nối lại…', may_chu: 'Máy chủ trục trặc, thử lại nhé.', dong_qua: 'Nhiều người bấm cùng lúc quá, bấm lại nhé.', chi_chu_phong: 'Việc này của chủ phòng.',
};
const P = { ma: null, kenh: null, ban: 0, man: null, mau: [], ws: null, song: 0, hang: Promise.resolve(), cho: 0, giu: null, xemSanh: 0, chon: null, hoiLuc: 0, dangHoi: false, giuMan: null, bf: null, daMo: false };
let baoHen = 0;
function baoNho(chu) { const o = $('#baonho'); o.textContent = chu; o.hidden = !chu; clearTimeout(baoHen); if (chu) baoHen = setTimeout(() => { o.hidden = true; }, 3600); }

/* --- đường nối --- */
async function goi(d, lan = 3) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(KN.ham, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ khoa: KHOA, ma: P.ma, ...d }), signal: AbortSignal.timeout(9000) });
      const j = await r.json(); if (r.status >= 500 && i < lan) throw new Error('5xx'); return j;
    } catch { if (i >= lan) return { loi: 'mang' }; await new Promise((x) => setTimeout(x, 400 * 2 ** i)); }
  }
}
function noiKenh() {
  if (!P.kenh || (P.ws && P.ws.readyState < 2)) return;
  const w = new WebSocket(KN.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(KN.key) + '&vsn=1.0.0'), kenh = P.kenh; P.ws = w; let so = 1, nhip = 0;
  const gui = (o) => { if (w.readyState === 1) w.send(JSON.stringify({ ...o, ref: String(so++) })); };
  w.onopen = () => { gui({ topic: 'realtime:' + kenh, event: 'phx_join', payload: { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } }, join_ref: '1' }); nhip = setInterval(() => gui({ topic: 'phoenix', event: 'heartbeat', payload: {} }), 25000); };
  w.onmessage = (e) => {
    let m; try { m = JSON.parse(e.data); } catch { return; }
    if (m.event === 'phx_reply' && m.payload?.status === 'ok' && m.topic !== 'phoenix') { P.song = 1; hoi(); } // vừa nghe được kênh: hỏi lại một lần kẻo lỡ tin lúc đang nối
    if (m.event === 'broadcast' && m.payload?.event === 'man') nhan(m.payload.payload, true);
  };
  w.onclose = () => { clearInterval(nhip); if (P.ws !== w) return; P.ws = null; P.song = 0; if (P.kenh === kenh) setTimeout(noiKenh, 1500 + Math.random() * 2500); };
}
async function hoi() { if (!P.ma || P.dangHoi) return; P.dangHoi = true; P.hoiLuc = performance.now(); const r = await goi({ op: 'xem' }, 1); P.dangHoi = false; nhan(r, false); }
/** Lệnh gửi lần lượt để bấm nhanh hai lần không tới ngược thứ tự. Trong lúc chờ, tin của người khác để đó, kẻo màn nháy về lựa chọn cũ. */
function guiLenh(l) {
  P.cho++;
  const xong = P.hang.then(() => goi({ op: 'lenh', l })).then((r) => {
    P.cho--; const giu = P.giu; if (!P.cho) P.giu = null;
    if (r.loi) { if (LOI[r.loi]) baoNho(LOI[r.loi]); else if (r.chu) baoNho(r.chu); if (!P.cho && giu) nhan(giu, true); hoi(); }
    else if (P.cho) P.giu = !giu || r.ban > giu.ban ? r : giu; else nhan(giu && giu.ban > r.ban ? giu : r, false);
    return r;
  });
  P.hang = xong.catch(() => {}); return xong;
}
function nhan(m, tuKenh) {
  if (!P.ma || !m) return;
  if (m.loi) { if (m.loi === 'khong_trong_phong' || m.loi === 'khong_co_phong') roiPhong(m.loi === 'khong_co_phong' ? 'Phòng đã đóng.' : LOI[m.loi]); return; }
  if (m.ma !== P.ma || m.ban < P.ban) return;
  P.mau.push(m.dung ? -Infinity : m.gio + m.lech - performance.now()); if (P.mau.length > 12) P.mau.shift();
  if (P.cho) { if (!P.giu || m.ban > P.giu.ban) P.giu = m; return; }
  if (m.ban === P.ban && tuKenh) return;
  P.ban = m.ban; const cu = P.man; P.man = m; veMan(cu, m);
}
/** Giờ của ván. Tin tới trễ bao nhiêu thì giờ ghi trong tin cũ đi bấy nhiêu, nên mẫu lớn nhất là mẫu đúng nhất. */
const gioThat = (n) => n + Math.max(...P.mau);
setInterval(async () => {
  const m = P.man; if (!P.ma || !m || document.hidden) return; const n = performance.now(), chay = m.v || m.d || m.x, dangVan = chay && !m.dung && X && X.pha !== 'ket_thuc';
  if (dangVan && X.nguoiDan === null && m.loa === m.toi) { // máy đọc lời dẫn cũng là máy canh giờ: hỏi máy chủ mỗi giây "tới lúc đi tiếp chưa"
    if (P.dangHoi) return;
    try { const r = await (await fetch(KN.url + '/rest/v1/rpc/ms_nhip', { method: 'POST', headers: { apikey: KN.key, 'content-type': 'application/json' }, body: JSON.stringify({ p_ma: P.ma }), signal: AbortSignal.timeout(4000) })).json(); if (r && (r.toi || r.ban > P.ban)) hoi(); } catch { /* nhịp sau hỏi lại */ }
    return;
  }
  const tre = dangVan && X.nguoiDan === null && luc > X.hetGio + 1500, nghi = tre ? 2500 : P.song ? 15000 : 4000;
  if (n - P.hoiLuc > nghi * (.85 + Math.random() * .3)) hoi();
}, 900);
document.addEventListener('visibilitychange', () => { if (document.hidden || !P.ma) return; P.mau = P.mau.slice(-1); if (P.ws && P.ws.readyState > 1) P.ws = null; noiKenh(); hoi().then(() => { if (P.mau.length > 1) P.mau.shift(); }); giuSang(); });
async function giuSang() { try { if (P.ma && !document.hidden && (!P.giuMan || P.giuMan.released)) P.giuMan = await navigator.wakeLock?.request('screen'); } catch { /* máy không cho thì thôi */ } }

/* --- từ màn máy chủ trả về sang màn chơi --- */
const xemV = (x) => ({ ...x, ghe: -1, toi: { vai: null, song: true, daXemVai: true, matChieu: false, cungDoi: null }, mat: 'xem', tay: [], laDu: null, bay: null, nanNhan: null, tin: null, nghi: [], xinBoPhieuToi: false });
document.body.classList.add('copho');
const CUA = { // những gì màn chơi (van.js, dan.js) hỏi tới phòng
  gio: (n) => (P.man.dung ? P.man.gio : gioThat(n) - P.man.lech), laLoa: () => !!P.man && P.man.loa === P.man.toi && !D && X?.nguoiDan === null,
  canCham: () => { $('#chamtieng').hidden = false; }, gui: (l) => guiLenh({ op: 'choi', lenh: l }), guiDan: (l) => guiLenh({ op: 'dan_lenh', lenh: l }),
  thoatVan: () => { if (X?.pha === 'ket_thuc') veSanh1(); else if (P.man.chu === P.man.toi || D) guiLenh({ op: 'bo_van' }); }, nutHet: () => '<button type="button" class="nutto" data-l="p_sanh">Về phòng chờ</button>', menu: () => moMenu(), bam: (l) => { if (l === 'p_sanh') veSanh1(); },
  loiXem: () => (P.man.tv.find((x) => x.id === P.man.toi)?.man ? 'Màn chung. Ai nhìn cũng được, không có gì kín ở đây.' : 'Bạn vào giữa ván nên ván này chỉ xem. Ván sau bạn có lá.'),
  quaGioiThieu: () => guiLenh({ op: 'choi', lenh: { loai: 'bo_qua_gioi_thieu' } }),
};
function veSanh1() { P.xemSanh = P.man.soVan; if (X) dongVan(); hienSanh(); }
function veMan(cu, m) {
  phong = CUA; const van = m.v || m.d || m.x;
  if (m.loa === m.toi && !m.dan) taiTieng();
  if (!van || (P.xemSanh === m.soVan && m.soVan > 0 && (m.v ?? m.x ?? m.d?.chung).pha === 'ket_thuc')) { if (X) dongVan(); hienSanh(); return; }
  const moi = !X || !cu || cu.soVan !== m.soVan || !!cu.d !== !!m.d || !!cu.v !== !!m.v, khoaCu = X?.khoa;
  D = m.d; V = D ? null : m.v ?? xemV(m.x); X = D ? D.chung : V; BN = m.bn; luc = CUA.gio(performance.now());
  sanh.hidden = true; nha.hidden = true; $('#may').classList.add('trongphong');
  if (moi) { document.body.classList.add('phong'); menuP.hidden = true; vaoVan(); } else sauDoi(khoaCu);
  $('#qua').hidden = !(X.pha === 'gioi_thieu' && m.chu === m.toi && m.v && !m.dan); $('#tieng').hidden = !CUA.laLoa();
  if (m.dung) { dang = false; loa.pause(); doiNen(false, 1); moMenu(); }
  else if (!dang) { dang = true; moc = performance.now(); if (dangNoi && laLoa()) loa.play().catch(() => {}); doiNen(laDem(), ronGiu); menuP.hidden = true; }
}

/* --- trang đầu --- */
const thamPhong = (new URLSearchParams(location.search).get('phong') ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
function hienNha(chu = '') {
  phong = null; document.body.classList.remove('phong'); for (const q of ['#mo', '#sanh', '#van', '#dan', '#menup', '#chamtieng']) $(q).hidden = true;
  document.body.style.overflow = ''; nha.hidden = false; const moi = thamPhong.length === 4 && !P.daRoi;
  nha.innerHTML = `<header><h1>Ma Sói</h1><p>${moi ? `Bạn được mời vào phòng <b>${thamPhong}</b>.` : 'Mỗi người một điện thoại, ngồi quanh một bàn. Máy chia lá, gọi từng vai dậy trong đêm, canh giờ và đếm phiếu.'}</p></header>
   ${chu ? `<p class="n-loi" role="alert">${chu}</p>` : ''}
   <label class="n-o"><span>Tên bạn</span><input id="n-ten" maxlength="24" autocomplete="nickname" enterkeyhint="done" value="${(nho('msoi_ten') ?? '').replace(/[<>&"]/g, '')}"></label>
   <form id="n-vao"><label class="n-o ${moi ? 'an' : ''}"><span>Mã phòng</span><input id="n-ma" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="go" value="${moi ? thamPhong : ''}"></label><button class="nutto" type="submit">Vào phòng</button></form>
   <button type="button" class="nutto ${moi ? 'phu' : ''}" data-n="mo">Mở phòng mới</button>
   <div class="n-duoi"><button type="button" data-n="man">Dùng máy này làm màn chung</button><button type="button" data-n="thu">Chơi thử một mình với máy</button></div>
   <p class="nho">Cần 6 tới 20 người cầm lá. Bản chơi thử: hình trên lá là phác hoạ, nét thật chờ người làm art.</p>`;
}
nha.addEventListener('submit', (e) => { e.preventDefault(); vao(false); });
nha.addEventListener('input', (e) => { if (e.target.id === 'n-ma') { const t = e.target, v = t.value.toUpperCase().replace(/[^A-Z]/g, ''); if (v !== t.value) t.value = v; } });
nha.addEventListener('click', (e) => {
  const l = e.target.closest('[data-n]')?.dataset.n; if (!l) return; moTieng();
  if (l === 'thu') { nha.hidden = true; $('#mo').hidden = false; taiTieng(); scrollTo(0, 0); } if (l === 'mo') moPhong(); if (l === 'man') vao(true);
});
let dangVao = false;
async function xin(d) {
  if (dangVao) return; dangVao = true; nha.classList.add('cho'); moTieng(); const r = await goi(d, 1); dangVao = false; nha.classList.remove('cho');
  if (r.loi) { const chu = LOI[r.loi] ?? 'Chưa vào được, thử lại nhé.'; const o = $('.n-loi', nha) ?? Object.assign(document.createElement('p'), { className: 'n-loi' }); o.setAttribute('role', 'alert'); o.textContent = r.loi === 'mang' ? 'Không nối được mạng, thử lại nhé.' : chu; if (!o.isConnected) $('header', nha).after(o); return; }
  vaoRoi(r);
}
function vaoRoi(r) { Object.assign(P, { ma: r.ma, kenh: r.kenh, ban: 0, man: null, mau: [], xemSanh: 0, chon: null, cho: 0, giu: null, hang: Promise.resolve(), daRoi: false }); nho('msoi_phong', r.ma); P.hoiLuc = performance.now(); noiKenh(); giuSang(); nhan(r, false); scrollTo(0, 0); }
const tenMinh = () => { const t = $('#n-ten').value.trim(); if (t) nho('msoi_ten', t); return t; };
function moPhong() { const ten = tenMinh(); if (!ten) { $('#n-ten').focus(); baoNho(LOI.thieu_ten); return; } xin({ op: 'mo', ten }); }
function vao(man) {
  const ma = $('#n-ma').value.trim(), ten = man ? 'Màn chung' : tenMinh(); if (!ten) { $('#n-ten').focus(); baoNho(LOI.thieu_ten); return; }
  if (ma.length !== 4) { $('#n-ma').focus(); baoNho('Gõ mã phòng bốn chữ.'); return; } xin({ op: 'vao', ma, ten, man });
}
function roiPhong(chu) { const w = P.ws; Object.assign(P, { ma: null, kenh: null, ws: null, man: null, song: 0, daRoi: true }); w?.close(); nho('msoi_phong', null); P.giuMan?.release?.().catch(() => {}); P.giuMan = null; if (X) dongVan(); hienNha(chu); }

/* --- phòng chờ --- */
let bvCu = '', dsCu = '', boLoi = null;
const soCam = (m) => m.tv.filter((x) => !x.man && x.id !== m.dan).length;
function hienSanh() {
  const m = P.man; if (!m) return; document.body.classList.add('phong'); $('#van').hidden = true; $('#dan').hidden = true; nha.hidden = true; $('#mo').hidden = true; $('#chamtieng').hidden = true; menuP.hidden = true; document.body.style.overflow = '';
  if (sanh.hidden || !sanh.firstChild) {
    sanh.innerHTML = `<header><div><small>Mã phòng</small><strong class="s-ma"></strong></div><button type="button" class="s-qr" data-s="qr" aria-label="Phóng to mã QR"></button></header>
     <p class="s-moi">Quét mã này, hoặc mở <b class="s-link"></b> rồi gõ mã phòng.</p><div class="s-nut"><button type="button" data-s="chia">Gửi link mời</button><button type="button" data-s="ban" hidden>Mời bạn Bloodflame</button></div>
     <h2 class="s-dem"></h2><p class="s-goi"></p><ol class="s-ds"></ol><p class="s-loa"></p>
     <h2>Bộ bài của ván</h2><p class="s-ai"></p><div class="bb" id="bbphong"></div><div class="s-day"><button type="button" class="nutto" data-s="bat"></button></div><button type="button" class="s-roi" data-s="roi">Rời phòng</button>`;
    sanh.hidden = false; bvCu = dsCu = ''; P.chon = null; scrollTo(0, 0);
    $('.s-ma', sanh).textContent = m.ma; $('.s-qr', sanh).innerHTML = M_qr.qrSvg(LINK(m.ma)); $('.s-link', sanh).textContent = LINK(m.ma).replace(/^https?:\/\//, '').replace(/\/\?.*$/, ''); $('[data-s=ban]', sanh).hidden = !P.bf?.trong_launcher;
  }
  const chu = m.chu === m.toi, n = soCam(m), ten = (id) => m.tv.find((x) => x.id === id)?.ten ?? '', coLoa = m.loa === m.toi;
  const ds = JSON.stringify([m.tv, m.chu, m.dan, m.loa, P.chon, chu]);
  if (ds !== dsCu) {
    dsCu = ds; if (P.chon && !m.tv.some((x) => x.id === P.chon)) P.chon = null; const chon = m.tv.find((x) => x.id === P.chon), nguoi = m.tv.filter((x) => !x.man);
    $('.s-dem', sanh).textContent = `${n} người cầm lá`; $('.s-goi', sanh).textContent = chu ? (chon ? `Chạm vào một người khác để đưa ${chon.ten} tới chỗ đó.` : 'Xếp theo đúng chỗ ngồi thật, đi vòng theo chiều kim đồng hồ. Chạm một người để đổi chỗ.') : 'Chủ phòng xếp danh sách này theo đúng chỗ ngồi thật.';
    $('.s-ds', sanh).innerHTML = m.tv.map((x) => {
      const nhan = [x.id === m.toi ? 'bạn' : '', x.id === m.chu ? 'chủ phòng' : '', x.id === m.dan ? 'người dẫn' : '', x.man ? 'chỉ xem' : ''].filter(Boolean).join(' · ');
      return `<li class="${x.id === P.chon ? 'chon' : ''} ${x.man || x.id === m.dan ? 'ngoai' : ''}"><button type="button" data-ai="${x.id}" ${chu ? '' : 'disabled'}><i>${x.man || x.id === m.dan ? '' : nguoi.filter((y) => y.id !== m.dan).indexOf(x) + 1}</i><b>${x.ten}</b><small>${nhan}</small></button>${chon?.id === x.id ? `<div>${x.man ? '' : `<button type="button" data-s="dan">${m.dan === x.id ? 'Cho cầm lá lại' : 'Cho làm người dẫn'}</button>`}${x.id === m.toi ? '' : '<button type="button" data-s="duoi">Mời ra khỏi phòng</button>'}</div>` : ''}</li>`;
    }).join('');
    $('.s-loa', sanh).innerHTML = m.dan ? `<b>${ten(m.dan)}</b> dẫn chuyện, các máy đều im.` : `Lời dẫn phát ở <b>${coLoa ? 'máy này' : 'máy của ' + ten(m.loa)}</b>, các máy khác im.${coLoa ? ' Vặn loa to cho cả bàn nghe.' : ' <button type="button" data-s="loa">Phát ở máy này</button>'}`;
  }
  const cai1 = { ...m.cai, vaiTro: m.dan ? 'dan' : 'choi', so: Math.min(20, Math.max(6, n)) }, bv = JSON.stringify([cai1, chu]);
  if (bv !== bvCu) { bvCu = bv; const k = veBoBai($('#bbphong'), cai1, (c) => { const { cap, soi, la, phut, nhip, lo } = c; P.man.cai = { cap, soi, la, phut, nhip, lo }; hienSanh(); guiLenh({ op: 'cai', cai: P.man.cai }); }, { khoa: !chu, cung: true }); boLoi = k.loi; }
  $('.s-ai', sanh).textContent = n < 6 ? `Bộ bài dưới đây tính cho 6 người, phòng mới có ${n}.` : chu ? `Bộ bài cho ${n} người.` : `${ten(m.chu)} đang chọn bộ bài cho ${n} người.`;
  const b = $('[data-s=bat]', sanh); b.disabled = !chu || n < 6 || n > 20 || !!boLoi; b.textContent = n < 6 ? `Chờ thêm ${6 - n} người` : n > 20 ? `Thừa ${n - 20} người` : boLoi && chu ? 'Bộ bài chưa hợp' : chu ? `Chia bài cho ${n} người` : `Chờ ${ten(m.chu)} chia bài`;
}
sanh.addEventListener('click', (e) => {
  moTieng(); const m = P.man, ai = e.target.closest('[data-ai]')?.dataset.ai, l = e.target.closest('[data-s]')?.dataset.s; if (!m) return;
  if (ai) { if (!P.chon || P.chon === ai) P.chon = P.chon === ai ? null : ai; else { const ds = m.tv.map((x) => x.id), tu = ds.indexOf(P.chon), toi1 = ds.indexOf(ai); ds.splice(toi1, 0, ...ds.splice(tu, 1)); m.tv = ds.map((id) => m.tv.find((x) => x.id === id)); P.chon = null; guiLenh({ op: 'xep', ds }); } hienSanh(); return; }
  if (l === 'qr') { menuP.innerHTML = `<div class="to"><strong>${m.ma}</strong>${M_qr.qrSvg(LINK(m.ma))}<button type="button" class="nutto" data-p="dong">Đóng</button></div>`; menuP.hidden = false; }
  if (l === 'chia') { const url = LINK(m.ma); if (navigator.share) navigator.share({ title: 'Ma Sói', text: `Vào phòng Ma Sói ${m.ma}`, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => baoNho('Đã chép link mời.'), () => baoNho(url)); }
  if (l === 'ban') BF.moi_ban({ phong: m.ma }).then((r) => { if (r?.da_moi) baoNho('Đã gửi lời mời.'); }).catch(() => {});
  if (l === 'dan') { guiLenh({ op: 'dan', id: m.dan === P.chon ? null : P.chon }); P.chon = null; } if (l === 'duoi') { guiLenh({ op: 'duoi', id: P.chon }); P.chon = null; }
  if (l === 'loa') guiLenh({ op: 'loa' });
  if (l === 'bat') { e.target.disabled = true; guiLenh({ op: 'bat_dau' }).then(() => { bvCu = ''; if (!X) hienSanh(); }); }
  if (l === 'roi') { menuP.innerHTML = '<div><h3>Rời phòng?</h3><button type="button" class="nutto" data-p="roi">Rời phòng</button><button type="button" class="nutto phu" data-p="dong">Ở lại</button></div>'; menuP.hidden = false; }
});

/* --- bảng giữa ván: tạm dừng, đổi loa, đổi chủ phòng --- */
function moMenu() {
  const m = P.man, chu = m.chu === m.toi, ten = (id) => m.tv.find((x) => x.id === id)?.ten ?? '', dieu = chu || !!m.d;
  menuP.innerHTML = `<div><h3>${m.dung ? 'Cả bàn đang tạm dừng' : `Phòng ${m.ma}`}</h3>${m.dung ? (dieu ? '<button type="button" class="nutto" data-p="chay">Chơi tiếp</button>' : `<p>Chờ ${ten(m.chu)} cho chơi tiếp.</p>`) : '<button type="button" class="nutto" data-p="dong">Quay lại ván</button>'}
   ${!m.dung && chu && !m.dan ? '<button type="button" class="nutto phu" data-p="dung">Tạm dừng cả bàn</button>' : ''}${m.dan ? '' : m.loa === m.toi ? '<p>Lời dẫn đang phát ở máy này.</p>' : `<p>Lời dẫn đang phát ở máy của ${ten(m.loa)}.</p><button type="button" class="nutto phu" data-p="loa">Phát ở máy này</button>`}
   ${!chu && m.v ? `<button type="button" class="nutto phu" data-p="chu">Nhận làm chủ phòng thay ${ten(m.chu)}</button>` : ''}${dieu ? '<button type="button" class="nutto phu" data-p="bo">Bỏ ván này</button>' : ''}</div>`;
  menuP.hidden = false;
}
menuP.addEventListener('click', (e) => {
  moTieng(); const l = e.target.closest('[data-p]')?.dataset.p; if (!l) return;
  if (l === 'dong') menuP.hidden = true; if (l === 'dung' || l === 'chay') guiLenh({ op: 'dung', bat: l === 'dung' }); if (l === 'loa') { menuP.hidden = true; guiLenh({ op: 'loa' }); } if (l === 'chu') { menuP.hidden = true; guiLenh({ op: 'chu' }); }
  if (l === 'bo') { menuP.innerHTML = '<div><h3>Bỏ ván đang chơi?</h3><p>Cả phòng về phòng chờ, ván này không tính.</p><button type="button" class="nutto" data-p="bothat">Bỏ ván</button><button type="button" class="nutto phu" data-p="dong">Chơi tiếp</button></div>'; }
  if (l === 'bothat') { menuP.hidden = true; guiLenh({ op: 'bo_van' }); } if (l === 'roi') { menuP.hidden = true; if (P.man?.v && X && X.pha !== 'ket_thuc') return; guiLenh({ op: 'ra' }).then(() => roiPhong('')); }
});

/* --- tiếng: điện thoại chỉ cho phát sau một lần chạm --- */
function moTieng() {
  moAm(); if (P.daMo || dangNoi) return; P.daMo = true; // phát một đoạn im lặng ngay trong cú chạm, để sau này thẻ tiếng được tự phát
  const b = new Uint8Array(44 + 800); const dv = new DataView(b.buffer); const chu = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
  chu(0, 'RIFF'); dv.setUint32(4, 836, true); chu(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); chu(36, 'data'); dv.setUint32(40, 800, true); b.fill(128, 44);
  loa.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); loa.play().catch(() => { P.daMo = false; });
}
$('#chamtieng').onclick = () => { $('#chamtieng').hidden = true; P.daMo = true; moAm(); if (dangNoi) { loa.src = duongTieng(dangNoi); loa.play().catch(() => {}); } else { P.daMo = false; moTieng(); } doiNen(X && laDem(), ronGiu); };
$('#qua').onclick = () => (phong ? CUA.quaGioiThieu() : nhay());
$('#vesanh').onclick = () => hienNha();

/* --- mở trang: đang ở phòng nào thì vào lại phòng đó --- */
(async () => {
  P.bf = window.BF ? await BF.san().catch(() => null) : null; if (!nho('msoi_ten') && P.bf?.nguoi && !P.bf.nguoi.khach && P.bf.nguoi.ten) nho('msoi_ten', String(P.bf.nguoi.ten).slice(0, 24));
  const cu = nho('msoi_phong'), ma = thamPhong.length === 4 ? thamPhong : cu;
  if (ma) { P.ma = ma; const r = await goi({ op: 'xem' }, 1); if (!r.loi) { vaoRoi(r); return; } P.ma = null; if (r.loi !== 'mang' && ma === cu) nho('msoi_phong', null); }
  hienNha();
})();

}

/* ---------- mưa, tuyết ---------- */
const hat = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]);
const it = matchMedia('(prefers-reduced-motion:reduce)').matches;
function troi() {
  requestAnimationFrame(troi); if (!X || !dang || it) return;
  const k = laDem() ? X.troi : null;
  for (const c of document.querySelectorAll('.canh canvas')) {
    const W = c.clientWidth, H = c.clientHeight; if (!W) continue; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d'); g.clearRect(0, 0, W, H); if (k !== 'mua' && k !== 'tuyet') continue;
    g.strokeStyle = '#a9bdd655'; g.fillStyle = '#ffffff99'; g.beginPath();
    for (const p of hat) { p[1] += k === 'mua' ? .022 + p[2] * .012 : .0012 + p[2] * .002; if (p[1] > 1) { p[1] = -.05; p[0] = Math.random(); } const x = p[0] * W, y = p[1] * H; if (k === 'mua') { g.moveTo(x, y); g.lineTo(x - 3, y + 16); } else { g.moveTo(x, y); g.arc(x, y, 1 + p[2] * 1.6, 0, 7); } }
    k === 'mua' ? g.stroke() : g.fill();
  }
}
troi();
// Cửa cho bài kiểm trang.
// Trang được thay bản mới giữa ván: giữ ván đang chơi, mở lại ở trạng thái tạm dừng.
self.claude?.hot?.snapshot(() => (s && s.pha !== 'ket_thuc' ? { s, luc, tam, noiDay } : {}));
self.claude?.hot?.ready?.((d) => { if (!d?.s?.ghe || d.s.nguoiDan === undefined) return; /* ván của bản cũ thì bỏ, chơi ván mới */ ({ s, luc, tam, noiDay } = d); nhinLai(); $('#mo').hidden = true; if (laDan()) { TEN = X.ban.map((g) => g.ten); $('#dan').hidden = false; moDan(); } else { TEN = X.ban.map((g) => g.ten); $('#van').hidden = false; } document.body.style.overflow = 'hidden'; dang = true; moc = performance.now(); vaoPha(); imNoi(); if (!laDan()) dungLai(true); });
window.__van = { kho: () => !!khoTieng, gio: () => luc, tang: (ms) => { luc += ms; }, xem: () => V, pha: () => X?.pha, goi: () => X?.goi, noi: () => dangNoi, nhay, may: () => s, dan: () => D, lenhDan, nhip: buoc, cai: () => cai, dat: (c) => { cai = { ...cai, ...c }; veMo(); }, phong: () => phong };
}
