// Màn chơi, dùng chung cho hai kiểu:
//  · chơi với máy: một người thật, máy đóng các ghế còn lại, luật chạy ngay trong trang (biến s giữ cả ván);
//  · phòng nhiều điện thoại (phong.js): luật chạy ở máy chủ, trang này chỉ nhận góc nhìn của đúng ghế mình.
// Phần vẽ chỉ đọc V (góc nhìn ghế mình), D (góc nhìn người dẫn), X (phần cả làng biết), nên hai kiểu dùng chung một màn.
{
const { taoVan, apDung, apDungDan, toiHan, bienNien, mocKe, haiNha, doiVong } = M_van, { gocNhin, gocNhinChung, gocNhinDan } = M_goc_nhin, { VAI_DE, laChonDuoc, choCua, soiToiDa, soiDacBiet, goiYBo, xepBo, doiLa, doiSoi, uocDem, KIEU, kieuCua, LA_QUEN, LAN_NHIEU_NHAT } = M_bo_bai, { loiDan } = M_dan, { KHO } = M_kho, { soTay, soGhi, tinhHinh, tenGoi } = M_so_tay;
const { VAI, THANG_KHI, MOI_VAI } = M_vai, { NGHE, LA_CANH, HINH_NU, NHIP_DEM, banBacGoiY, GOI_THEO_VAI, GIOI_THIEU_TIEP } = M_cau_hinh;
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
const tenHinh = (v) => (v === 'dan' ? 'dan_lang' : v), anh = (v) => `img/be_${tenHinh(v)}.webp`;
/** Một lá vai cỡ lớn, tên khắc trên tấm gỗ. */
const laLon = (v) => { const t = VAI[v].ten; return `<span class="lato" style="background-image:url(img/la_${tenHinh(v)}.webp)"><b class="${t.length > 13 ? 'hai_dong' : t.length > 11 ? 'hoi_dai' : ''}">${t}</b></span>`; };
/** Nhân vật của ghế này: phòng thật thì mỗi người tự chọn, chơi một mình thì theo thứ tự. */
const HINH_CHOI = [17, 8, 11, 6, 5, 2, 7, 14, 13, 12, 16, 19, 20, 3, 10, 9, 18, 15, 4, 1]; // chơi với máy: mặt hợp với tên trong TEN_CHOI
const hinhGhe = (g) => (phong ? phong.hinh(g) : HINH_CHOI[g % 20]), matHinh = (n) => `background-image:url(img/mat${n}.webp)`, matGhe = (g) => `<span class="mat" style="${matHinh(hinhGhe(g))}"></span>`;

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
  dung: '<path d="M8.500 5v14M15.500 5v14"/>', menu: '<path d="M5 7h14M5 12h14M5 17h14"/>', so: '<path d="M5 4.500h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10M9 8.500h5"/>', chay: '<path d="M7 4.500v15l12-7.500z"/>',
  qua: '<path d="M5 5v14l9-7zM18 5v14"/>',
};
Object.assign(NET, {
  phai: '<path d="M4.500 12.500l5 5L19.500 7"/>', soi_dau: '<path d="M5 3l3.500 4h7L19 3l1 8-3.500 6L12 21l-4.500-4L4 11zM9 11.500l1.500 1M15 11.500l-1.500 1M10.500 17h3"/>',
  tivi: '<path d="M3 5h18v12H3zM8 21h8M12 17v4"/>', moi: '<path d="M12 15V4M8 7.5L12 3.500l4 4M5 12v8h14v-8"/>', to_man: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', ra: '<path d="M10 4H4v16h6M14 8l4 4-4 4M18 12H9"/>', loa_nho: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6"/>', nguoi_may: '<path d="M6 9h12v9H6zM12 9V5M9.500 13v.1M14.500 13v.1M3 12v3M21 12v3"/>', cap: '<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>', song: '<path d="M5 17H3V5h18v12h-2M8 20l4-5 4 5z"/>',
  can_soi: NET.can, truyen: NET.bau, can_them: NET.can, do: NET.xem,
  chon_phe: '<path d="M12 21V11M12 11L5 4M12 11l7-7M5 9V4h5M14 4h5v5"/>', muon: '<path d="M8 4h9v12H8zM5 8v12h9"/>', goi_hon: '<path d="M12 3c-4 0-6 3-6 7v10l2.500-2 1.800 2 1.700-2 1.700 2 1.800-2L18 20V10c0-4-2-7-6-7zM9.500 10v.1M14.500 10v.1"/>',
  bit: '<path d="M4 6h16v10h-9l-5 4v-4H4zM9 9l6 5M15 9l-6 5"/>', phan: '<path d="M5 20h9M7 11l6-6M10 14l6-6M9 7l5 5M13.500 11.500L20 18"/>', cam: '<path d="M4 6h16v10h-9l-5 4v-4H4zM8 11h8"/>',
});
const net = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${NET[k]}</svg>`;
const TEN_LA = { xem: 'Soi', che: 'Che', can: 'Cắn', cuu: 'Bình cứu', doc: 'Bình độc', duyen: 'Duyên', than_tuong: 'Thần tượng', ngui: 'Ngửi', he: 'Hé mắt', nguyen: 'Nguyền', can_soi: 'Cắn Sói', me: 'Sáo', doi: 'Đổi lá', to: 'Phiếu', xu: 'Treo', bau: 'Bầu', truyen: 'Trao chức', ban: 'Bắn', nghi: 'Nghi', can_them: 'Cắn thêm', chon_phe: 'Chọn phe', muon: 'Mượn', do: 'Dò', goi_hon: 'Gọi hồn', bit: 'Bùa', phan: 'Phán' };
const LA_GIUA = ['he', 'doi', 'chon_phe', 'phan']; // những lá đặt vào giữa bàn, không đặt lên người
const BAO_LAM = { xem: 'Chạm vào người bạn muốn soi.', che: 'Chạm vào người bạn muốn che.', can: 'Chạm vào người bạn muốn cắn. Nhiều Sói chọn ai thì cắn người đó.', duyen: 'Chạm vào hai người bạn muốn ghép đôi.', than_tuong: 'Chạm vào người bạn chọn làm thần tượng.', ngui: 'Chạm vào một người. Cáo ngửi luôn hai nhà sát bên.', he: 'Dám hé mắt thì chạm vào giữa.', nguyen: 'Muốn người đó hoá Sói thì bấm Nguyền.', can_soi: 'Chạm vào con Sói bạn muốn cắn, hoặc thôi.', me: 'Chạm vào hai người bạn muốn mê.', doi: 'Chạm vào lá bạn muốn lấy.', to: 'Nghi ai thì chạm vào người đó.', xu: 'Chạm lá Treo hoặc lá Tha.', bau: 'Chạm vào người bạn muốn bầu.', truyen: 'Chạm vào người nhận chức.', ban: 'Chạm vào người bạn muốn bắn.', cuu: 'Chạm vào người bị cắn để cứu, vào người khác để đầu độc.', doc: 'Chạm vào người bạn muốn đầu độc, hoặc để dành.', can_them: 'Chạm vào người bạn muốn cắn thêm, hoặc thôi.', chon_phe: 'Ở với làng hay theo bầy Sói?', muon: 'Chạm vào người bạn muốn mượn lá.', do: 'Chạm vào người bạn nghi là Tiên tri.', goi_hon: 'Chạm vào người đã chết bạn muốn hỏi.', bit: 'Chạm vào người bạn muốn bịt miệng, hoặc thôi.', phan: 'Mai bắt làng xử hai lượt không?', nghi: 'Chạm vào người bạn nghi.' };
/* Chữ to giữa bàn: trước khi chọn thì hỏi, chọn rồi thì nói rõ mình vừa làm gì với ai. */
const HOI = { xem: 'Soi ai?', che: 'Che ai?', can: 'Cắn ai?', duyen: 'Ghép đôi ai với ai?', than_tuong: 'Ai là thần tượng?', ngui: 'Ngửi ai?', can_soi: 'Cắn con nào?', me: 'Mê hai người nào?', to: 'Nghi ai?', bau: 'Bầu ai?', truyen: 'Trao chức cho ai?', ban: 'Bắn ai?', cuu: 'Cứu không?', doc: 'Đầu độc ai không?', can_them: 'Cắn thêm ai?', muon: 'Mượn lá của ai?', do: 'Dò ai?', goi_hon: 'Hỏi ai?', bit: 'Bịt miệng ai?' };
const LAM_GI = { xem: 'Soi', che: 'Che', can: 'Cắn', ngui: 'Ngửi', cuu: 'Cứu', doc: 'Đầu độc', do: 'Dò', goi_hon: 'Hỏi', ban: 'Bắn', truyen: 'Trao chức' };
const DA_CHON = { che: 'Đêm nay bạn che', duyen: 'Bạn ghép đôi', than_tuong: 'Thần tượng của bạn', can_soi: 'Bạn cắn', me: 'Bạn mê', to: 'Phiếu của bạn', bau: 'Bạn bầu', cuu: 'Bạn cứu', doc: 'Bạn đầu độc', can_them: 'Bạn cắn thêm', muon: 'Bạn mượn lá của', bit: 'Mai phải im', nguyen: 'Bạn nguyền', xem: 'Đang soi', ngui: 'Đang ngửi', do: 'Đang dò', goi_hon: 'Đang hỏi', ban: 'Bạn bắn', truyen: 'Bạn trao chức cho' };

/* ---------- màn chủ phòng: cấp, số người, số Sói, lá vai, luật nhà ---------- */
const CAI0 = { vaiTro: 'choi', cap: 'de', so: 6, soi: null, la: null, phut: null, nhip: 'vua', lo: false, kieu: 'can_bang', lan: 0, gap: [] }; // soi, la, phut null = theo gợi ý
let cai = { ...CAI0 };
try { const cu = JSON.parse(localStorage.getItem('msoi_cai') ?? 'null'); if (cu) for (const k in CAI0) if (typeof cu[k] === typeof CAI0[k] || cu[k] === null || CAI0[k] === null) cai[k] = cu[k]; } catch { /* máy không cho nhớ thì thôi */ }
const chonCua = (c) => (c.la === null ? goiYBo(c.cap, Math.min(20, Math.max(6, c.so)), { kieu: c.kieu, lan: c.lan, gap: c.gap, lat: c.lo }) : { cap: c.cap, so: c.so, soi: c.soi, la: c.la.filter((v) => laChonDuoc(c.cap).includes(v)) });
const phutCua = (c) => c.phut ?? banBacGoiY(c.so);
const phutChu = (g) => { const n = Math.max(1, Math.round(g / 30)); return n === 1 ? 'nửa phút' : `${Math.floor(n / 2)} phút${n % 2 ? ' rưỡi' : ''}`; };
const NGU = ['tho_san', 'gia_lang', 'thang_ngoc', 'the_mang', 'dat_gau', 'hiep_si', 'mau_soi', 'bi_nguyen', 'mang_benh']; // đêm không ai gọi riêng
const DOI_PHE = ['con_hoang', 'cho_soi', 'song_trung', 'ke_trom'];
const NHOM_LA = [['Phe Dân, có việc ban đêm', (v) => VAI[v].phe === 'dan' && !DOI_PHE.includes(v) && !NGU.includes(v)], ['Phe Dân, đêm không ai gọi', (v) => NGU.includes(v)], ['Có thể đổi phe hoặc đổi lá', (v) => DOI_PHE.includes(v)], ['Phe Sói', (v) => VAI[v].soi && v !== 'soi_trang' || VAI[v].phe === 'soi'], ['Thắng một mình', (v) => ['soi_trang', 'thoi_sao', 'chan_doi'].includes(v)]];
/* Những lá máy này đã chơi, để ghi chữ Mới và để kiểu Lá chưa chơi biết đường mà chọn. */
const gapMay = () => { try { const d = JSON.parse(localStorage.getItem('msoi_gap') ?? '[]'); return Array.isArray(d) ? d : []; } catch { return []; } };
const ghiGap = (bo) => { const cu = gapMay(), moi = MOI_VAI.filter((v) => cu.includes(v) || bo.includes(v)); if (moi.length > cu.length) try { localStorage.setItem('msoi_gap', JSON.stringify(moi)); } catch { /* máy không cho nhớ thì thôi */ } };
const daGap = () => { const may = gapMay(), p = phong?.daNghe() ?? [], ds = MOI_VAI.filter((v) => may.includes(v) || p.includes(v)); return ds.length ? ds : LA_QUEN; };
/** Cả bộ bài bày ra: mỗi lá một hình và tên, chạm vào để đọc. ds: [[vai, số lá]]. */
const khayLa = (ds, moi = null) => `<ul class="khayla">${ds.filter(([, n]) => n > 0).map(([v, n]) => `<li><button type="button" data-l="xem" data-v="${v}"><img src="${anh(v)}" alt="" loading="lazy">${n > 1 ? `<u>${n}</u>` : ''}${moi && !moi.includes(v) ? '<i>Mới</i>' : ''}<b>${VAI[v].ten}</b></button></li>`).join('')}</ul>`;
const demBo = (bo) => { const co = [...new Set(bo)]; return ['soi', ...co.filter((v) => v !== 'soi' && v !== 'dan'), 'dan'].map((v) => [v, bo.filter((x) => x === v).length]); };
let moTuChon = false, moLuat = false; // hai phần gấp lại cho phòng chờ gọn
/** Màn xếp bộ bài. c: cài đặt đang có · doi(c mới): nhận bản mới · khoa: chỉ xem · cung: số người đã cố định (phòng thật) · truoc: bộ của ván vừa rồi. */
function veBoBai(o, c, doi, { khoa = false, cung = false, truoc = null } = {}) {
  const b = chonCua(c), k = xepBo(b, c.lo), nut = (l, v, t, on) => `<button type="button" data-l="${l}" data-v="${v}" aria-pressed="${!!on}">${t}</button>`;
  const the = (v) => { const on = b.la.includes(v), n = choCua(v); return `<li><button type="button" class="lb ${on ? 'on' : ''}" data-l="la" data-v="${v}" aria-pressed="${on}"><img src="${anh(v)}" alt="" loading="lazy"><b>${VAI[v].ten}${n > 1 ? ` ×${n}` : ''}</b></button><button type="button" class="hoi" data-l="hoi" data-v="${v}" aria-label="${VAI[v].ten} làm gì">?</button></li>`; };
  const ds = laChonDuoc(c.cap), dem = k.bo ? uocDem(k.bo, NHIP_DEM[c.nhip]) : null, thuong = b.soi - soiDacBiet(b), tuChon = c.la !== null, gap = daGap(), kieu = kieuCua(c.cap).includes(c.kieu) ? c.kieu : 'can_bang';
  const soMoi = b.la.filter((v) => !gap.includes(v)).length, y = (lan) => goiYBo(c.cap, b.so, { kieu, lan, gap: c.gap, lat: c.lo }), sau = (c.lan + 1) % LAN_NHIEU_NHAT;
  const conBoKhac = !khoa && !tuChon && [b.soi, ...b.la].join() !== ((x) => [x.soi, ...x.la].join())(y(sau)), giong = truoc && k.bo && [...truoc].sort().join() === [...k.bo].sort().join();
  const luat = `bàn bạc ${phutCua(c) / 60} phút${c.vaiTro === 'dan' ? '' : `, gọi vai ${{ nhanh: 'nhanh', vua: 'vừa', cham: 'chậm' }[c.nhip]}`}, người chết ${c.lo ? 'lật vai ngay' : 'giấu vai'}`;
  const gapLai = (l, mo, t, phu) => `<button type="button" class="bb-gap" data-l="${l}" aria-expanded="${mo}"><b>${t}</b><span>${phu}</span></button>`;
  o.innerHTML = (khoa ? `<p class="bb-ta"><b>Cấp ${c.cap === 'de' ? 'Dễ' : 'Khó'}, ${tuChon ? 'bộ tự chọn' : `kiểu ${KIEU[kieu].ten}`}.</b> ${tuChon ? '' : KIEU[kieu].ta}</p>` : `<div class="bb-cap" role="group" aria-label="Cấp">${[['de', 'Dễ', 'Bàn mới chơi. 11 lá vai, chiêu nào cũng một câu là hiểu.'], ['kho', 'Khó', `Đủ ${laChonDuoc('kho').length} lá. Có người đổi phe, có người thắng một mình.`]].map(([v, t, m]) => `<button type="button" data-l="cap" data-v="${v}" aria-pressed="${c.cap === v}"><b>${t}</b><span>${m}</span></button>`).join('')}</div>
   ${cung ? '' : `<div class="bb-so"><div><span>Số người</span>${tangGiam('so', b.so, 6, 20)}</div></div>`}
   <h3>Kiểu ván</h3><div class="chon bb-kieu" role="group" aria-label="Kiểu ván">${kieuCua(c.cap).map((x) => nut('kieu', x, KIEU[x].ten, !tuChon && x === kieu)).join('')}</div>
   <p class="bb-ta">${tuChon ? 'Bộ này bạn tự chọn. Bấm một kiểu ván để máy xếp lại.' : KIEU[kieu].ta}</p>`)
   + `<div class="bb-tom ${k.loi ? 'loi' : ''}">${k.loi ? `<strong role="status">${k.loi}</strong>` : ''}${khayLa([['soi', thuong], ...b.la.map((v) => [v, choCua(v)]), ['dan', k.dan ?? 0]], gap)}
    ${dem ? `<p>${b.so} lá, ${b.soi} Sói${soMoi ? `, ${soMoi} lá mới` : ''}. Đêm đầu chừng ${phutChu(dem.dau)}${Math.abs(dem.dau - dem.sau) > 14 ? `, các đêm sau ${phutChu(dem.sau)}` : ''}.</p>` : ''}${[...(giong ? ['Giống hệt bộ ván vừa rồi.'] : []), ...k.nhac].map((x) => `<p class="nhac">${x}</p>`).join('')}
    ${khoa ? '' : `<div class="bb-doi"><div><span>Số Sói</span>${tangGiam('soi', b.soi, Math.max(1, soiDacBiet(b)), soiToiDa(b))}</div>${tuChon ? '<button type="button" class="nutto phu" data-l="lai">Theo gợi ý</button>' : conBoKhac ? '<button type="button" class="nutto phu" data-l="khac">Đổi bộ khác</button>' : ''}</div>`}</div>
   <p class="bb-nho">Máy trộn rồi chia ngẫu nhiên, chủ phòng cũng không biết ai cầm lá gì.</p>`
   + (khoa ? `<p class="bb-nho">Luật nhà: ${luat}.</p>` : `${gapLai('mo_tu', moTuChon, 'Tự chọn từng lá', 'Chạm lá nào thì thêm hoặc bỏ lá đó.')}
   ${moTuChon ? NHOM_LA.map(([t, f]) => { const x = ds.filter(f); return x.length ? `<h3>${t}</h3><ul class="bb-la">${x.map(the).join('')}</ul>` : ''; }).join('') : ''}
   ${gapLai('mo_luat', moLuat, 'Luật nhà', luat[0].toUpperCase() + luat.slice(1) + '.')}
   ${moLuat ? `<div class="bb-luat"><div><span>Bàn bạc ngày đầu</span><div class="chon">${[120, 180, 300, 420].map((v) => nut('phut', v, v / 60 + ' phút', phutCua(c) === v)).join('')}</div></div>
   <div class="${c.vaiTro === 'dan' ? 'an' : ''}"><span>Nhịp gọi vai ban đêm</span><div class="chon">${[['nhanh', 'Nhanh'], ['vua', 'Vừa'], ['cham', 'Chậm']].map(([v, t]) => nut('nhip', v, t, c.nhip === v)).join('')}</div></div>
   <div><span>Người chết</span><div class="chon">${[[false, 'Giấu vai'], [true, 'Lật vai ngay']].map(([v, t]) => nut('lo', v, t, c.lo === v)).join('')}</div></div></div>` : ''}`);
  o.onclick = (e) => {
    const t = e.target.closest('[data-l]'); if (!t) return; const { l, v } = t.dataset;
    if (l === 'hoi' || l === 'xem') { moLa(v); return; } if (khoa) return;
    if (l === 'mo_tu' || l === 'mo_luat') { if (l === 'mo_tu') moTuChon = !moTuChon; else moLuat = !moLuat; veBoBai(o, c, doi, { khoa, cung, truoc }); return; }
    const moi = { ...c }, theoY = { soi: null, la: null, lan: 0 };
    if (l === 'cap') Object.assign(moi, theoY, { cap: v });
    else if (l === 'kieu') Object.assign(moi, theoY, { kieu: v, gap: v === 'la_moi' ? daGap() : c.gap });
    else if (l === 'khac') moi.lan = sau;
    else if (l === 'lai') Object.assign(moi, theoY, { lan: c.lan });
    else if (l === 'so') { moi.so = +v; if (moi.la !== null) moi.soi = Math.min(moi.soi, soiToiDa({ ...b, so: moi.so })); }
    else if (l === 'soi') { const x = doiSoi(b, +v); moi.soi = x.soi; moi.la = x.la; }
    else if (l === 'la') { const x = doiLa(b, v); moi.soi = x.soi; moi.la = x.la; }
    else moi[l] = l === 'phut' ? +v : l === 'lo' ? v === 'true' : v;
    doi(moi);
  };
  return k;
}
const tangGiam = (l, v, nho, lon) => `<div class="tg"><button type="button" data-l="${l}" data-v="${v - 1}" ${v <= nho ? 'disabled' : ''} aria-label="Bớt">−</button><b>${v}</b><button type="button" data-l="${l}" data-v="${v + 1}" ${v >= lon ? 'disabled' : ''} aria-label="Thêm">+</button></div>`;
function moLa(v) { // đọc kỹ một lá trước khi cho vào bộ
  const o = $('#doc'), i = VAI[v];
  o.innerHTML = `<div>${laLon(v)}<p>${i.chieu}</p><p>${i.khiGoi}</p><p class="tk">${THANG_KHI[i.phe]}</p><button type="button" class="nutto">Đóng</button></div>`;
  o.hidden = false; $('button', o).focus();
}
$('#doc').onclick = (e) => { if (e.target.id === 'doc' || e.target.closest('button')) $('#doc').hidden = true; };
const giuCai = () => { try { localStorage.setItem('msoi_cai', JSON.stringify(cai)); } catch { /* không nhớ được cũng chơi được */ } };
function veMo() {
  const d = cai.vaiTro === 'dan', o = $('#vaitro'); $('#mo').classList.toggle('modan', d);
  o.innerHTML = [['choi', 'Ngồi chơi, máy dẫn'], ['dan', 'Làm người dẫn']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${cai.vaiTro === v}">${t}</button>`).join('');
  o.onclick = (e) => { const b = e.target.closest('button'); if (b) { cai.vaiTro = b.dataset.v; giuCai(); veMo(); } };
  if (cai.kieu === 'la_moi' && cai.la === null) cai.gap = daGap();
  const k = veBoBai($('#bobai'), cai, (c) => { cai = c; giuCai(); veMo(); }); boHong = !!k.loi; veNutMo();
}
let boHong = false;

/* ---------- đồng hồ, trạng thái ---------- */
let moc = 0, luc = 0, dang = false, nhipDong = 0; // luc = giờ của ván (ms)
let choXac = null; // chạm vào một người mà việc đó không rút lại được, hoặc có hai lá dùng được: hỏi lại giữa bàn
let hen = [], luot = [], noiToi = 0, pha0 = '', keo = null, chonLa = null, xemLa = false, tamDung = false, xongXem = 0;
let vua = { ma: '', chu: '', ten: [] }, noiDay = [], tam = [], nhacCuoi = '';
const gio = () => luc;
const khoaPha = () => [X.pha, X.dem, X.ngay, X.goi, X.dangNoi, X.batDau].join('|');
function chayDongHo() { const n = performance.now(); if (phong) { if (dang) luc = phong.gio(n); } else if (dang) luc += Math.min(n - moc, 400); moc = n; }

/* ---------- tiếng ---------- */
const loa = new Audio(); loa.preload = 'auto'; const NGHI = () => (X?.pha === 'ket_thuc' ? 90 : 350); // kể lại thì các đoạn ghép sát nhau thành một câu
let manLon = null; // màn hình lớn và tiếng làng (man_lon.js)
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
  loa.onended = () => { if (dangNoi === ma) { clearTimeout(henNoi); henNoi = setTimeout(noiTiep, NGHI()); } };
  // Loa Bluetooth rớt hay máy có cuộc gọi thì tiếng đứng yên mà không báo lỗi: quá giờ mà không nhích thì bỏ câu đó, kẻo cả ván kẹt ở một câu
  const canhLoa = (cu) => { if (dangNoi !== ma) return; const nay = loa.currentTime; if (!dang || nay > cu + .05) henNoi = setTimeout(canhLoa, 1200, nay); else noiTiep(); };
  const hong = () => { if (dangNoi === ma) { clearTimeout(henNoi); henNoi = setTimeout(noiTiep, GIONG[ma][0] + NGHI()); } }; // không phát được thì vẫn hiện chữ đủ giờ
  if (!laLoa()) hong(); else { loa.src = duongTieng(ma); loa.onerror = hong; henNoi = setTimeout(canhLoa, GIONG[ma][0] + 1500, loa.currentTime); manLon?.nhuong(GIONG[ma][0] / 1000); loa.play().catch((e) => { if (e.name === 'AbortError') return; hong(); if (e.name === 'NotAllowedError') phong?.canCham(); }); }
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
const mo = (n) => { if (!manLon?.coTieng()) for (let i = 0; i < n; i++) tieng(620, .16, .3, 'triangle', i * .42); };
function doiNen(dem, ron) {
  if (!amThanh) return; const t = amThanh.c.currentTime;
  const lang = manLon?.coTieng(); manLon?.im(tatTieng || !dang || !laLoa()); // đã có tiếng làng thật thì gió máy tự tạo tắt hẳn
  amThanh.tong.gain.setTargetAtTime(tatTieng || !dang || !laLoa() ? 0 : 1, t, .2); if (lang) { amThanh.gGio.gain.setTargetAtTime(0, t, .5); amThanh.gTram.gain.setTargetAtTime(0, t, .5); return; }
  amThanh.gGio.gain.setTargetAtTime(dem ? [.05, .11, .2][ron - 1] : .012, t, 1.5);
  amThanh.gTram.gain.setTargetAtTime(dem ? [0, .035, .08][ron - 1] : 0, t, 2);
}
function tiengDem(dem, ron) { // dế thưa dần, tim đập rõ dần
  if (!dem || !dang || manLon?.coTieng()) return;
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
  s = taoVan({ nguoi: ten.slice(0, n).map((x, i) => ({ ten: x, nghe: NGHE[HINH_CHOI[i] - 1].ma })), chuPhong: 0, nguoiDan: dan ? 'Bạn' : undefined, boVai: k.bo, luatNha: { nguoiChetLoVai: cai.lo },
    thoiGian: { banBacDau: phutCua({ ...cai, so: n }), nhipDem: NHIP_DEM[cai.nhip] } }, hat, luc, hatChia);
  nhinLai(); tam = X.ban.map(() => Array(n).fill(0)); moAm(); vaoVan();
}
/** Mở màn chơi cho ván mới, từ V, D, X đang có. */
function vaoVan() {
  if (keoGhe) { keoGhe.bong?.remove(); keoGhe.khe?.remove(); keoGhe = null; }
  imNoi(); TEN = X.ban.map((g) => g.ten); noiDay = []; pha0 = ''; tamDung = false; xemLa = false; chonLa = null; hen = []; luot = []; nhacCuoi = ''; daHet = null; thoiKe = false; chonNguoi = new Set();
  vua = { ma: '', chu: '', ten: [] }; loa.muted = tatTieng; $('.lopy').textContent = '';
  for (const q of ['#mo', '#nha', '#sanh']) if ($(q)) $(q).hidden = true;
  $('#dung').innerHTML = net(phong ? 'menu' : 'dung'); $('#dung').setAttribute('aria-label', phong ? 'Bảng của phòng' : 'Tạm dừng'); theSo = 'la';
  $('#van').hidden = laDan(); $('#dan').hidden = !laDan(); if (laDan()) moDan(); $('.het').hidden = true; $('.xem').hidden = true; document.body.style.overflow = 'hidden';
  dang = true; moc = performance.now(); scrollTo(0, 0); vaoPha();
}
function dongVan() { dang = false; imNoi(); doiNen(false, 1); s = null; nhinLai(); tamDung = false; $('.xem').hidden = true; $('#van').hidden = true; $('#dan').hidden = true; document.body.style.overflow = ''; }
function thoat() { if (phong) { phong.thoatVan(); return; } dongVan(); $('#mo').hidden = false; }

/** Ván vừa đổi: sang khúc khác thì vào khúc mới; vẫn khúc cũ mà giờ đổi (vai làm xong sớm) thì xếp lại lời dẫn còn chưa nói. */
function nhanVan(moi) {
  const cu = X.khoa; s = moi; nhinLai(); sauDoi(cu);
}
let khucTu = 0, khucDai = 0; // khúc đang chạy bắt đầu lúc nào (giờ máy), dài bao nhiêu
function sauDoi(khoaCu) {
  if (khoaPha() !== pha0) { vaoPha(); return; }
  khucDai = X.hetGio - X.batDau;
  if (khoaCu !== X.khoa && !laDan()) luot = luotCua(chungCua()).filter((l) => l.luc > noiToi);
  ve();
}
/** Có người dẫn thật thì điện thoại chỉ hiện câu mở đầu mỗi bước, không chạy trước người dẫn. */
const luotCua = (c) => loiDan(c).filter((l) => c.nguoiDan === null || l.luc <= c.batDau).concat(c.pha === 'ket_thuc' && c.nguoiDan === null && !thoiKe ? bangKe().map((k) => ({ luc: c.batDau + k.t * 1000, den: c.batDau + (k.t + k.dai) * 1000, cau: k.tieng.filter((m) => GIONG[m]) })) : []);
/** Giờ của lời kể cuối ván, tính từ độ dài giọng thu sẵn: máy phát tiếng, màn lớn và mọi điện thoại đều ra cùng một bảng giờ nên hình khớp tiếng. */
let keCu = null, thoiKe = false;
function bangKe() {
  if (!BN || X?.pha !== 'ket_thuc') return []; const kh = [X.maVan, X.batDau].join(); if (keCu?.kh === kh) return keCu.ds;
  const giay = (ds) => ds.reduce((a, m) => a + (GIONG[m]?.[0] ?? 1500) + 90, 0) / 1000; let t = Math.max(3.4 + BN.ghe.length * .22, giay(loiDan(X)[0]?.cau ?? []) + .7);
  const ds = M_ke_lai.keLai(BN, (x) => (x === toi() && !laDan() && toi() >= 0 ? 'bạn' : TEN[x])).map((c, i, a) => { c.chu = c.chu[0].toUpperCase() + c.chu.slice(1); const dai = Math.max(2.5, giay(c.tieng) + (a[i + 1] && a[i + 1].ten !== c.ten ? .95 : .5)), r = { ...c, t, dai }; t += dai; return r; });
  keCu = { kh, ds }; return ds;
}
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
  pha0 = khoaPha(); hen = []; chonLa = null; choXac = null; moSo = false; huyKeo(); if (X.pha === 'chia_bai') ghiGap(X.boVai); if (!['chia_bai'].includes(X.pha)) xemLa = false;
  const c = chungCua(); ronGiu = c.doRon; luot = laDan() ? [] : luotCua(c); noiToi = 0; vua = { ma: '', chu: '', ten: [] };
  if (hangNoi.length > 2 || performance.now() - khucTu < khucDai - 1500) imNoi(); // khúc trước dừng sớm (bấm tua, bỏ phiếu xong hết) thì thôi đọc câu cũ, để lời khớp hình
  khucTu = performance.now(); khucDai = X.hetGio - X.batDau;
  if (X.pha === 'ban_bac') noiDay = []; keCu = null;
  if (laDan()) { henMay(); doiNen(laDem(), ronGiu); vaoBuocDan(); return; } // người dẫn thật tự nói, máy không gõ mõ thay
  if (X.pha === 'nham_mat') mo(3); else if (X.pha === 'goi') mo(1); else if ((X.pha === 'lat_phieu' || X.pha === 'lat_phieu_lai') && !manLon?.coTieng()) tieng(150, .5, .5, 'triangle');
  henMay(); doiNen(laDem(), ronGiu); if (!tamDung) $('.xem').hidden = true; ve();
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
$('.canh').innerHTML = '<i data-c="dem" style="background-image:url(img/dt_nen_dem.webp)"></i><i data-c="ngay" style="background-image:url(img/dt_nen_ngay.webp)"></i><div class="suong"></div><canvas></canvas><div class="toi"></div>';
const dungCanh = () => (laDem() || X.pha === 'gioi_thieu' || X.pha === 'chia_bai' ? 'dem' : 'ngay');
const KE = ['gioi_thieu', 'nham_mat', 'mo_mat', 'bao_tin', 'bao_ban', 'bao_chuc', 'xu', 'xu_them', 'ket_thuc'];
const TEN_PHA = { gioi_thieu: 'Giới thiệu bộ bài', chia_bai: 'Chia bài', mo_mat: 'Trời sáng', bao_tin: 'Tin sáng', bau_truong: 'Bầu Trưởng làng', bao_chuc: 'Trưởng làng', tho_san: 'Phát súng cuối', bao_ban: 'Phát súng cuối', truyen_chuc: 'Trao chức', chon_phieu: 'Ai bỏ phiếu', ban_bac: 'Bàn bạc', bieu_quyet: 'Bỏ phiếu', lat_phieu: 'Lật phiếu', bien_ho: 'Biện hộ', bieu_quyet_lai: 'Treo hay tha', lat_phieu_lai: 'Lật phiếu', xu: 'Phán quyết', xu_them: 'Xử thêm một lượt', ket_thuc: 'Hết ván' };
const tenPha = () => (laDem() ? `Đêm ${X.dem}` : TEN_PHA[X.pha]);

/**
 * Vòng ngồi quanh sân, theo chiều kim đồng hồ, ghế mình ở giữa cạnh dưới. Thử mọi cách chia người cho bốn cạnh rồi lấy cách
 * cho chân dung to nhất, nên bàn 20 người vẫn rộng. chan: chỗ cho bảng tên dưới chân dung. giua: bề ngang chừa cho giữa sân.
 */
function choNgoi(n, W, H, { chan = 22, toiDa = 78, giua = 126 } = {}) {
  let tot = null;
  for (let ben = 0; 2 * ben <= Math.max(0, n - 2); ben++) {
    const con = n - 2 * ben, duoi = Math.ceil(con / 2), tren = con - duoi, m = Math.max(tren, duoi); if (!tren && n > 1) continue;
    const d = Math.floor(Math.min(toiDa, W / m - 11, H / (ben + 2) - chan - 8, ben ? (W - giua) / 2 - 14 : toiDa));
    const diem = d + (duoi % 2 ? 3 : 0) + (tren === duoi ? 1 : 0) - Math.abs(2 * ben / n - H / (W + H)) * 6;
    if (!tot || diem > tot.diem) tot = { diem, d, ben, duoi, tren };
  }
  const { ben, duoi, tren } = tot, d = Math.max(26, tot.d), x0 = d / 2 + 9, y0 = d / 2 + 7, y1 = H - chan - d / 2 - 3, hang = (i) => y0 + (y1 - y0) * i / (ben + 1), ra = [];
  const x = (i, k) => Math.max(x0, Math.min(W - x0, W * (i + .5) / k)), vao = (i) => 13 * (2 * i / (ben + 1) - 1) ** 2 * (d > 44 ? 1 : .5); // hai đầu cạnh bên hơi khum vào cho ra dáng vòng tròn
  for (let i = duoi - 1; i >= 0; i--) ra.push([x(i, duoi), y1]);
  for (let i = ben; i >= 1; i--) ra.push([x0 + vao(i), hang(i)]);
  for (let i = 0; i < tren; i++) ra.push([x(i, tren), y0]);
  for (let i = 1; i <= ben; i++) ra.push([W - x0 - vao(i), hang(i)]);
  const toi = Math.floor(duoi / 2);
  return { d, cho: Array.from({ length: n }, (_, k) => ra[(k + (duoi - 1 - toi)) % n]) };
}
// Bàn đông trên màn nhỏ thì tên dài đè nhau nên phải gọi ngắn lại. Hai người trùng tên gọi thì giữ bản dài hơn.
/** Các cách gọi ngắn dần. Tên thật thì giữ tên gọi ở cuối (Nguyễn Văn An còn Văn An, V. An, An); biệt danh kiểu "Lee xinh đẹp" thì giữ chữ đầu. */
function rutTen(ten) {
  const c = ten.trim().split(/\s+/), n = c.length, thuong = (x) => x[0] !== x[0].toUpperCase(); if (n < 2) return [ten.trim()];
  if (!thuong(c[0]) && c.slice(1).some(thuong)) return Array.from({ length: n }, (_, i) => c.slice(0, n - i).join(' '));
  return [...new Set([c.join(' '), c.slice(-2).join(' '), c[n - 2][0] + '. ' + c[n - 1], c[n - 1]])];
}
const doChu = document.createElement('canvas').getContext('2d');
function tenGon(ban, cho, W, co = 13) {
  doChu.font = `700 ${co}px ${getComputedStyle(document.body).fontFamily}`;
  const ghe = ban.map((g) => cho[g.so]), dung = new Set(), ra = {};
  const rong = ghe.map(([x, y], i) => Math.floor(-13 + Math.min(2 * Math.min(x, W - x) - 2, ...ghe.filter(([a, b], j) => j !== i && Math.abs(b - y) < 30).map(([a]) => Math.abs(a - x) - 3))));
  const vua = (t, i) => doChu.measureText(t).width <= rong[i], ds = ban.map((g, i) => rutTen(g.ten).filter((t) => vua(t, i)));
  const dem = {}; ds.forEach((l) => l.forEach((t) => (dem[t] = (dem[t] ?? 0) + 1)));
  ban.forEach((g, i) => { const goi = rutTen(g.ten).at(-1), t = ds[i].find((x) => dem[x] === 1) ?? (ds[i].length ? ds[i][0] : goi), w = doChu.measureText(t).width;
    ra[g.so] = w <= rong[i] ? [t, 13 + Math.min(rong[i], Math.ceil(w) + 2)] : [`<em style="font-size:${Math.max(9.5, co * rong[i] / w).toFixed(1)}px">${t}</em>`, 13 + rong[i]]; }); // không bản nào vừa thì chữ nhỏ lại, không cắt cụt
  return ra;
}
let cho = [];
/* Chỗ ngồi theo mắt mình: mỗi người tự kéo mặt người khác tới đúng chỗ họ đang ngồi thật, lúc nào trong ván cũng được. Chỉ đổi trên máy này.
   Ván có lá tính theo người ngồi sát bên (Cáo, Người dắt gấu, Hiệp sĩ) thì khác: cả bàn dùng chung một vòng, chủ phòng sửa là máy nào cũng đổi và luật xét theo đúng vòng đó. */
let xepNha = null, keoGhe = null, keoGheXong = -1e9; const khoaGhe = (g) => (phong ? phong.khoaGhe(g) : String(g)), docXep = () => (phong ? phong.xep() : xepNha);
const coCanh = () => X.boVai.some((v) => LA_CANH.includes(v)), keBen = (so) => haiNha(X.vong, (x) => X.ban[x].song, so);
/** Xếp `goc` theo danh sách đã nhớ; ai chưa có trong danh sách thì đứng ngay sau người đứng trước mình ở vòng chung. */
function gopVong(goc, nho1) { const ds = nho1.filter((k) => goc.includes(k)); goc.forEach((g, i) => { if (!ds.includes(g)) ds.splice(i ? ds.indexOf(goc[i - 1]) + 1 : 0, 0, g); }); return ds; }
function vongRieng() { // các ghế theo chiều kim đồng hồ, ghế mình đứng đầu
  const t = Math.max(0, toi()), xoay = (ds) => { const d = ds.indexOf(t); return [...ds.slice(d), ...ds.slice(0, d)]; }, goc = xoay(X.vong), nho1 = coCanh() ? null : docXep(); if (!nho1?.length) return goc;
  const ma = new Map(goc.map((g) => [khoaGhe(g), g])); return xoay(gopVong([...ma.keys()], nho1).map((k) => ma.get(k)));
}
function giuXep(ds) { if (coCanh()) { if (phong) phong.xepChung(ds.map(khoaGhe)); else { s = doiVong(s, ds) ?? s; nhinLai(); } return; } const k = ds.map(khoaGhe); if (phong) phong.giuXep(k); else xepNha = k; }
/** Ván dùng chung một vòng ngồi thì ai được kéo, lúc nào kéo được. */
function choKeo() {
  if (!coCanh()) return true; const nhac = (t) => { if (typeof baoNho === 'function') baoNho(t); return false; };
  if (phong && !phong.duocXep()) return nhac('Ván này cả bàn dùng chung một vòng ngồi. Sai chỗ thì nhờ chủ phòng kéo lại.'); if (['nham_mat', 'goi', 'mo_mat'].includes(X.pha)) return nhac('Chờ trời sáng rồi sửa chỗ ngồi.'); return true;
}
const nutNguoi = (g, gon, lop, trong) => `<button type="button" class="ng ${lop}" data-so="${g.so}" style="left:${cho[g.so][0]}px;top:${cho[g.so][1]}px" aria-label="${g.ten}${g.song ? '' : ', đã chết'}"><i style="${matHinh(hinhGhe(g.so))}"></i>${trong}<span style="width:${gon[g.so][1]}px;margin-left:calc((var(--d) - ${gon[g.so][1]}px)/2)">${gon[g.so][0]}</span>`;
function ve() {
  if (!X || keo || keoGhe) return; if (laDan()) { veDan(); return; }
  const v = V, n = v.ban.length, W = vong.clientWidth, H = vong.clientHeight; if (!W || !H) { veLoi(); return; } // máy này đang chiếu màn lớn
  const { d, cho: cho0 } = choNgoi(n, W, H, { toiDa: Math.max(78, Math.min(116, Math.min(W, H) * .15)), chan: W > 600 ? 28 : 22 });
  const dem = laDem(), ke = KE.includes(X.pha), nham = v.mat === 'nham' && X.pha === 'goi', thuc = X.pha === 'goi' && v.mat === 'mo';
  may.className = ['r' + ronGiu, dungCanh() === 'ngay' ? 'sang' : '', ke ? 'ke' : '', X.pha === 'goi' ? 'goi' : '', nham || (['chet', 'xem'].includes(v.mat) && X.pha === 'goi') ? 'may-nham' : '', ['gioi_thieu', 'nham_mat', 'mo_mat', 'ket_thuc'].includes(X.pha) ? 'antay' : '', KE.includes(X.pha) && !['gioi_thieu', 'nham_mat', 'mo_mat', 'ket_thuc'].includes(X.pha) ? 'cotay' : '', khep() ? 'khep' : '', phong ? 'trongphong' : '', d < 58 ? 'dong' : ''].join(' ');
  const c = $('.canh'); for (const i of c.querySelectorAll('i')) i.classList.toggle('on', i.dataset.c === dungCanh());
  c.style.setProperty('--suong', dem ? [.25, .7, 1][ronGiu - 1] : X.troi === 'suong' ? .7 : [0, .25, .5][ronGiu - 1]);
  c.style.setProperty('--toi', dem ? [.25, .5, .75][ronGiu - 1] : ['gioi_thieu', 'chia_bai'].includes(X.pha) ? .35 : ke ? .4 : [.1, .25, .4][ronGiu - 1]);
  $('.tren .pha').textContent = tenPha(); $('.tren .gioi').style.backgroundImage = `url(img/dt_${dungCanh() === 'dem' ? 'trang' : 'mat_troi'}.webp)`;
  { const vr = vongRieng(); cho = []; vr.forEach((g, k) => { cho[g] = cho0[k]; }); } may.style.setProperty('--d', d + 'px');
  const la = chonLa !== null ? layLa(v, chonLa) : null, day = {}, u = {}, dau = dauNguoi(v);
  const lamViec = thuc || CO_TAY.has(X.pha), cham = new Set(la ? (LA_GIUA.includes(la.la) ? [] : la.duocChon) : lamViec && !v.tin && X.pha !== 'bieu_quyet_lai' ? v.tay.filter((t) => !LA_GIUA.includes(t.la) && !(t.thaLaXong && t.muc !== null)).flatMap((t) => t.duocChon) : []); // ai chạm được thì sáng, còn lại mờ đi
  vong.classList.toggle('loc', cham.size > 0); vong.classList.toggle('dangxu', X.pha === 'bieu_quyet_lai');
  for (const t of v.tay) if (typeof t.muc === 'number' && !LA_GIUA.includes(t.la)) (day[t.muc] ??= []).push(t.la);
  if (nham) { const x = v.nghi.find((e) => e.dem === X.dem); if (x) (day[x.muc] ??= []).push('nghi'); }
  if (v.bay) for (const ds of Object.values(v.bay.la)) for (const x of ds) if (typeof x === 'number') u[x] = (u[x] ?? 0) + 1;
  const ngui = v.tay.find((x) => x.la === 'ngui'), ke2 = new Set(ngui && typeof ngui.muc === 'number' ? keBen(ngui.muc) : []);
  const lat = X.pha.startsWith('lat_phieu') ? v.nhatKy.filter((e) => e.loai === 'lat_phieu').pop() : null;
  if (lat) Object.assign(u, lat.dem);
  const cungBiet = new Set(); // những người mình được thấy lúc này
  if (thuc) { const l = { soi: 'bay', soi_chua: 'bay', phan_boi: 'bay', chi_em: 'chi_em', anh_em: 'chi_em' }[v.goi], e = v.nhatKy.filter((x) => x.loai === l).pop(); if (e) (e.ghe ?? e.hai).forEach((x) => cungBiet.add(x)); }
  if (v.mat === 'he' && v.tay[0]?.muc === 0) v.nhatKy.filter((x) => x.loai === 'bong' && x.dem === X.dem).forEach((e) => e.hai.forEach((x) => cungBiet.add(x)));
  const co = d >= 92 ? 17 : d >= 58 ? 13.5 : 12.5, gon = tenGon(v.ban, cho, W, co); may.style.setProperty('--co', co + 'px');
  vong.innerHTML = (lat ? vePhieu(lat) : '') + v.ban.map((g) => {
    const lop = [g.song ? '' : 'chet', g.so === toi() ? 'toi' : '', v.biCao.includes(g.so) ? 'cao' : '', cungBiet.has(g.so) ? 'bay' : '', ke2.has(g.so) ? 'kem' : '', cham.has(g.so) ? 'duoc' : '', dau[g.so]?.[1] ?? '', choXac?.m === g.so ? 'nham' : '', v.dangNoi === g.so ? 'noi' : '', chonNguoi.has(g.so) && X.pha === 'chon_phieu' ? 'nham' : '', cho[g.so][0] < 62 ? 'mept' : cho[g.so][0] > W - 62 ? 'mepp' : ''].join(' ');
    const phu = dau[g.so] ? dau[g.so][0] : cungBiet.has(g.so) && g.so !== toi() && ['soi', 'soi_chua', 'phan_boi'].includes(v.goi) ? 'Sói' : !g.song && g.vai && g.so !== toi() ? VAI[g.vai].ten : v.camNoi === g.so && g.song && !dem ? 'Phải im' : g.matPhieu ? 'Hết phiếu' : g.truongLang ? 'Trưởng làng' : '';
    return nutNguoi(g, gon, lop, `${u[g.so] ? `<u>${u[g.so]}</u>` : ''}${v.camNoi === g.so && g.song && !dem ? `<b class="cam">${net('cam')}</b>` : ''}${(day[g.so] ?? []).map((l) => `<b class="the">${net(l)}</b>`).join('')}`) + `${phu ? `<small>${phu}</small>` : ''}</button>`;
  }).join('') + `<div class="giua" style="width:${Math.max(118, W - 2 * d - 46)}px">${veGiua(v, la, lat, thuc)}</div>`;
  veTay(v, nham); vePhuDe(v); veKetQua(v); veSoLang(); veLoi(); veHet();
}
const CO_TAY = new Set(['bieu_quyet', 'bau_truong', 'tho_san', 'truyen_chuc']);
/** Điều mình biết về từng người, chỉ hiện lúc chính mình được gọi dậy: [chữ, màu]. */
function dauNguoi(v) {
  const d = {}; if (X.pha !== 'goi' || v.mat !== 'mo' || v.tin) return d; const so = v.soTay ?? { nho: [], daMe: [] }, g = v.goi;
  for (const e of v.nhatKy) {
    if (e.loai === 'soi' && ['tien_tri', 'tap_su'].includes(g)) d[e.muc] = e.laSoi ? ['Sói', 'dau_do'] : ['Không phải', 'dau_xanh'];
    if (e.loai === 'do' && g === 'ta_nu') d[e.muc] = e.dung ? ['Tiên tri', 'dau_do'] : ['Không phải', 'dau_xanh'];
    if (e.loai === 'hon' && g === 'thay_dong') d[e.muc] = [VAI[e.vai].ten, 'dau_vang'];
  }
  for (const x of so.nho) if ((x.loai === 'che' && g === 'bao_ve') || (x.loai === 'bit' && g === 'thay_bua')) d[x.muc] = [x.loai === 'che' ? 'Đêm qua' : 'Hôm qua', 'dau_mo'];
  if (g === 'thoi_sao') for (const x of so.daMe) d[x] = ['Đã mê', 'dau_vang'];
  for (const x of v.nanNhan ?? []) d[x] = ['Bị cắn', 'dau_do'];
  return d;
}
/* Kết quả riêng của mình đêm nay: một tấm to giữa màn, có mặt người, có chữ, có màu, nằm đó tới hết lượt. */
const bangKQ = (mau, nguoi, hinh, chu, phu, la = '') => `<div class="kq ${mau}"><div class="kq-mat n${nguoi.length + (la ? 1 : 0)}">${nguoi.map((g) => `<figure>${matGhe(g)}<figcaption>${TEN[g]}</figcaption></figure>`).join('')}${la}</div><b class="kq-chu">${net(hinh)}<span>${chu}</span></b>${phu ? `<p>${phu}</p>` : ''}</div>`;
function ketQua(v) {
  if (X.pha !== 'goi' || v.tin) return ''; const cuoi = (l) => v.nhatKy.filter((e) => e.loai === l && e.dem === X.dem).pop(), nho = 'Muốn xem lại thì giữ lá của bạn.';
  if (v.mat === 'he') { const e = v.tay[0]?.muc === 0 && cuoi('bong'); return e ? bangKQ('vang', e.hai, 'soi_dau', 'Một trong hai là Sói', 'Nhớ hai mặt này, đừng để lộ mình đang nhìn.') : ''; }
  if (v.mat !== 'mo') return ''; let e;
  switch (v.goi) {
    case 'tien_tri': case 'tap_su': e = cuoi('soi'); return e ? (e.laSoi ? bangKQ('do', [e.muc], 'soi_dau', 'Là Sói', nho) : bangKQ('xanh', [e.muc], 'phai', 'Không phải Sói', nho)) : '';
    case 'ta_nu': e = cuoi('do'); return e ? (e.dung ? bangKQ('do', [e.muc], 'xem', 'Là Tiên tri', nho) : bangKQ('xanh', [e.muc], 'phai', 'Không phải Tiên tri', nho)) : '';
    case 'cao': e = cuoi('ngui'); return e ? (e.coSoi ? bangKQ('do', e.ba, 'soi_dau', 'Có Sói trong ba người', nho) : bangKQ('xanh', e.ba, 'phai', 'Không có Sói', 'Cáo mất mũi, từ đêm mai không ngửi được nữa.')) : '';
    case 'thay_dong': e = cuoi('hon'); return e ? bangKQ('vang', [e.muc], 'goi_hon', `Cầm lá ${VAI[e.vai].ten}`, e.laSoi && !VAI[e.vai].soi ? 'Lúc chết người này đã hoá Sói.' : nho, laLon(e.vai)) : '';
    case 'phan_boi': e = v.nhatKy.filter((x) => x.loai === 'bay').pop(); return e ? bangKQ('do', e.ghe, 'soi_dau', 'Đây là bầy Sói', 'Họ không biết bạn theo phe họ.') : '';
    case 'chi_em': case 'anh_em': e = v.nhatKy.filter((x) => x.loai === 'chi_em').pop(); return e ? bangKQ('xanh', e.hai.filter((x) => x !== toi()), 'phai', v.goi === 'chi_em' ? 'Chị em của bạn' : 'Anh em của bạn', 'Chắc chắn cùng phe với bạn.') : '';
  }
  return '';
}
function veKetQua(v) { const o = $('.bangkq'), h = ketQua(v); if (o.dataset.h !== h) { o.dataset.h = h; o.innerHTML = h; } }
/* ---------- sổ làng: tra lại những gì cả làng đã biết. Chỉ đọc sự kiện công khai, không lấy gì từ góc nhìn riêng của ghế này. ---------- */
const CO_SO = new Set(['chia_bai', 'bau_truong', 'ban_bac', 'bieu_quyet', 'bien_ho', 'bieu_quyet_lai', 'tho_san', 'truyen_chuc', 'chon_phieu']);
let moSo = false, theSo = 'la';
/** Ai chết lúc nào: [{ luc, ai: [{ g, vi, vai }] }], mới nhất đứng đầu. Lý do chỉ ghi điều người dẫn đã nói ra. */
function soChet() {
  const ra = []; let ngay = 1; const them = (luc1, ds, vi, vai) => { if (ds.length) ra.unshift({ luc: luc1, ngay, ai: ds.map((g) => ({ g, vi: vi(g), vai: vai?.[g] })) }); };
  for (const e of X.nhatKy) { if (e.cho !== 'ca_lang') continue;
    if (e.loai === 'sang') { ngay = e.dem; if (e.chet.length) them(`Sáng ngày ${ngay}`, e.chet, () => 'chết trong đêm', e.vai); else ra.unshift({ luc: `Sáng ngày ${ngay}`, ai: [] }); }
    if (e.loai === 'xu') { ngay = e.ngay; them(`Ngày ${ngay}`, e.chet, (g) => (g !== e.muc ? 'chết theo' : e.kieu === 'the_mang' ? 'chết thay' : 'bị treo'), e.vai); }
    if (e.loai === 'tho_san_ban') them(`Ngày ${ngay}`, e.chet, (g) => (g === e.muc ? 'bị bắn' : 'chết theo'), e.vai);
  }
  return ra;
}
/** Từng lần bỏ phiếu: ai bỏ cho ai, mới nhất đứng đầu. */
function soPhieu() {
  return X.nhatKy.filter((e) => e.cho === 'ca_lang' && e.loai === 'lat_phieu').map((e) => {
    const ph = Object.entries(e.phieu), cua = (m) => ph.filter(([, x]) => x === m).map(([a]) => +a), nham1 = [...new Set(ph.map(([, m]) => m).filter((m) => typeof m === 'number'))].sort((a, b) => (e.dem[b] ?? 0) - (e.dem[a] ?? 0));
    const nguoi = nham1.map((g) => ({ g, so: e.dem[g] ?? 0, ai: cua(g) })), khong = ph.filter(([, m]) => typeof m !== 'number').map(([a]) => +a);
    return { luc: `Ngày ${e.ngay}, ${e.luot === 1 ? 'bỏ phiếu' : 'treo hay tha'}`, luot: e.luot, nguoi, khong, tha: e.tha };
  }).reverse();
}
const tenDs = (ds) => ds.map((g) => TEN[g]).join(', ');
function veSoLang() {
  const co = CO_SO.has(X.pha), o = $('.solang'), n = $('#so'); if (!co) moSo = false; n.hidden = !co; o.hidden = !moSo; n.setAttribute('aria-expanded', moSo); if (!moSo) return;
  const the = [['la', 'Bộ lá'], ['chet', 'Người chết'], ['phieu', 'Phiếu']], hang = (g, chu, phu) => `<li>${matGhe(g)}<span><b>${TEN[g]}</b>${chu ? `<em>${chu}</em>` : ''}${phu ? `<small>${phu}</small>` : ''}</span></li>`; let h;
  if (theSo === 'la') h = `<p>${X.boVai.length} lá của ván này. Chạm vào lá để đọc.</p>${khayLa(demBo(X.boVai))}`;
  else if (theSo === 'chet') h = soChet().map((x) => `<h4>${x.luc}</h4>${x.ai.length ? `<ul class="hangso">${x.ai.map((a) => hang(a.g, a.vi, a.vai ? VAI[a.vai].ten : '')).join('')}</ul>` : '<p>Không ai chết.</p>'}`).join('') || '<p>Chưa có ai chết.</p>';
  else h = soPhieu().map((x) => `<h4>${x.luc}</h4><ul class="hangso">${x.nguoi.map((a) => hang(a.g, `${a.so} phiếu${x.luot === 2 ? ' treo' : ''}`, tenDs(a.ai))).join('')}${x.khong.length ? `<li class="trong"><span><b>${x.luot === 2 ? `Tha ${x.tha}` : 'Bỏ trống'}</b><small>${tenDs(x.khong)}</small></span></li>` : ''}</ul>`).join('') || '<p>Chưa có lần bỏ phiếu nào.</p>';
  h = `<div class="chon" role="group" aria-label="Sổ làng">${the.map(([k, t]) => `<button type="button" data-l="theso" data-v="${k}" aria-pressed="${theSo === k}">${t}</button>`).join('')}</div><div class="trangso" tabindex="0">${h}</div><button type="button" class="nutto" data-l="so">Đóng sổ</button>`;
  if (o.dataset.h !== h) { o.dataset.h = h; const cu = $('.trangso', o)?.scrollTop ?? 0, the1 = o.dataset.the; o.innerHTML = h; o.dataset.the = theSo; if (the1 === theSo) $('.trangso', o).scrollTop = cu; }
}
const khep = () => (X.pha === 'nham_mat' && luc > X.hetGio - 1900) || (X.pha === 'mo_mat' && luc < X.batDau + 900);
function vePhieu(e) {
  return '<svg class="phieu">' + Object.entries(e.phieu).filter(([, m]) => typeof m === 'number').map(([a, m], i) => {
    const [x, y] = cho[a], [p, q] = cho[m], k = Math.hypot(p - x, q - y) || 1, g = (+may.style.getPropertyValue('--d').replace('px', '') * .56) / k;
    return `<path pathLength="1" style="animation-delay:${i * 60}ms" d="M${x + (p - x) * g} ${y + (q - y) * g}L${p - (p - x) * g} ${q - (q - y) * g}"/>`;
  }).join('') + '</svg>';
}
const oTron = (muc, chu, la, them = '') => `<button type="button" class="o ${la ? 'duoc' : ''} ${them}" data-muc="${muc}">${chu}</button>`;
/** Gần đủ người mở lá thì nói thẳng còn chờ ai, kẻo cả bàn ngồi đợi mà không biết nhắc ai. */
const conMo = () => { const ds = X.chuaMo ?? []; return X.pha === 'chia_bai' && ds.length && ds.length <= 4 && ds.length < X.ban.length ? `Còn chờ ${ds.map((g) => X.ban[g].ten).join(', ')} mở lá.` : ''; };
const nutDat = (i, m, chu, phu = '') => `<button type="button" class="nutto ${phu}" data-l="dat" data-i="${i}" data-m="${m}">${chu}</button>`;
const anhNho = (ds) => `<div class="anhnho">${ds.map((g) => `<figure>${matGhe(g)}<figcaption>${TEN[g]}</figcaption></figure>`).join('')}</div>`;
/** Mình đã chọn gì: gom theo lá, có mặt người và câu nói rõ việc. */
function daChon(v) {
  const theo = {}; for (const t of v.tay) if (typeof t.muc === 'number' && !LA_GIUA.includes(t.la)) (theo[t.la] ??= []).push(t.muc);
  return Object.entries(theo).map(([l, ds]) => `<strong class="viec">${DA_CHON[l] ?? ''}</strong>${anhNho(ds)}`).join('');
}
/** Bầy Sói: con nào chọn ai, đã cùng một người chưa. */
function veBay(v) {
  const e = v.nhatKy.filter((x) => x.loai === 'bay').pop(), bay = (e?.ghe ?? [toi()]).filter((g) => v.ban[g].song), ten1 = (g) => (g === toi() ? 'Bạn' : TEN[g]);
  const muc = (g) => (v.bay.la[g] ?? []).filter((x) => x !== null), so = v.tay.length, chu = (g) => (muc(g).length ? muc(g).map((x) => (x === 'khong' ? 'nhịn' : TEN[x])).join(', ') : '…');
  const xong = bay.every((g) => muc(g).length >= so), cung = xong && bay.every((g) => muc(g).slice().sort().join() === muc(bay[0]).slice().sort().join());
  if (cung) { const ds = muc(bay[0]).filter((x) => x !== 'khong'); return ds.length ? `<strong class="viec">${bay.length > 1 ? 'Cả bầy cắn' : 'Bạn cắn'}</strong>${anhNho(ds)}` : `<strong class="viec">${bay.length > 1 ? 'Cả bầy nhịn đêm nay' : 'Đêm nay bạn nhịn'}</strong>`; }
  if (!bay.some((g) => muc(g).length)) return `<strong class="viec">${so > 1 ? 'Đêm nay cắn hai người' : 'Cắn ai?'}</strong>`;
  const dem = {}; bay.forEach((g) => muc(g).forEach((x) => (dem[x] = (dem[x] ?? 0) + 1))); const dau = Object.entries(dem).sort((a, b) => b[1] - a[1])[0]?.[0], dong = so > 1 ? 'Theo số đông' : dau === 'khong' ? 'Số đông chọn nhịn' : `Số đông cắn ${TEN[dau]}`;
  return `<strong class="viec">${xong ? (X.xongLuc !== null ? dong : 'Đang ngang nhau') : bay.length > 1 ? 'Bầy đang chọn' : 'Chọn thêm một người'}</strong><ul class="bay-chon">${bay.map((g) => `<li><b>${ten1(g)}</b><span>${chu(g)}</span></li>`).join('')}</ul>`;
}
const soNguoi = (v) => (v.daBo ? `<span class="dabo">${v.daBo.so} trên ${v.daBo.can} người đã chọn</span>` : '');
function veGiua(v, la, lat, thuc) {
  const t = v.tay[0], cuoi = (l) => v.nhatKy.filter((e) => e.loai === l && e.dem === X.dem).pop();
  if (X.pha === 'chia_bai' && v.mat === 'xem') return `<strong>Mọi người đang đọc lá của mình</strong><span>${conMo()}</span>`;
  if (X.pha === 'chia_bai') return v.toi.daXemVai ? `<strong>Kéo mặt từng người tới đúng chỗ họ ngồi</strong><span>${conMo() || 'Chỉ đổi trên máy bạn, lúc nào kéo cũng được.'}</span>` : '<strong>Giữ ngón tay lên lá của bạn</strong><span>Buông ra là lá úp lại.</span>';
  if (choXac) { // hỏi lại trước khi làm việc không rút lại được
    if (choXac.m === 'khong') return `<div class="xac"><strong class="viec">Không bắn ai?</strong>${choXac.ds.map(([i]) => nutDat(i, 'khong', 'Không bắn')).join('')}</div>`;
    return `<div class="xac">${anhNho([choXac.m])}${choXac.ds.map(([i, l]) => nutDat(i, choXac.m, LAM_GI[l] ?? TEN_LA[l])).join('')}</div>`;
  }
  if (X.pha === 'goi') {
    if (v.mat === 'he') { const da = t?.muc === 0; return cuoi('bong') && da ? '' : oTron(0, da ? 'Đang hé' : 'Hé mắt', la, da ? 'nham' : ''); }
    const gia = oTron('trong', '', false); // vòng để không, cho mọi máy ban đêm cùng một khung
    if (!thuc) return gia;
    if (ketQua(v)) return ''; // kết quả nằm ở tấm to đè lên trên
    if (v.goi === 'ke_trom' && v.laDu) return `<div class="hai labai">${v.laDu.map((x, i) => `<button type="button" class="o ${t?.muc === i ? 'nham' : ''}" data-muc="${i}">${laLon(x)}</button>`).join('')}</div>` + (t?.choKhong ? oTron('khong', 'Giữ lá cũ', la, 'nho1 ' + (t.muc === 'khong' ? 'nham' : '')) : '<span>Bàn chưa có Sói, bạn phải lấy lá Sói.</span>');
    if (v.goi === 'cho_soi' && t) return `<div class="hai">${oTron(0, 'Ở với làng', la, t.muc === 0 ? 'nham' : '')}${oTron(1, 'Theo bầy', la, t.muc === 1 ? 'nham' : '')}</div>`;
    if (v.goi === 'tham_phan' && t) return `<div class="hai">${oTron(1, 'Xử hai lượt', la, t.muc === 1 ? 'nham' : '')}${oTron('khong', 'Thôi', la, t.muc === 'khong' ? 'nham' : '')}</div>`;
    if (v.goi === 'thay_dong' && !t) return '<strong>Chưa có ai để hỏi</strong><span>Mỗi người đã chết chỉ hỏi được một lần.</span>';
    if (v.tin) return '<strong>Cả làng cùng giữ lá để đọc</strong>';
    if (v.toi.matChieu) return '<strong>Bạn đã mất chiêu</strong>';
    if (v.bay?.om) return '<strong>Đêm nay cả bầy ốm</strong><span>Cắn phải người mang bệnh, không ai đi nổi.</span>';
    if (!t && v.goi === 'tap_su') return X.troi === 'suong' && X.luatNha.troiDoiLuat ? '<strong>Sương dày, không soi được</strong>' : '<strong>Tiên tri vẫn còn</strong><span>Bạn chưa phải làm gì.</span>';
    if (!t && v.goi === 'soi_chua') return '<strong>Đêm nay không cắn thêm được</strong>';
    const chon = v.bay ? '' : daChon(v), nan = v.nanNhan && !chon ? (v.nanNhan.length ? `<strong class="viec">Sói vừa cắn</strong>${anhNho(v.nanNhan)}` : '<strong class="viec">Đêm nay Sói không cắn ai</strong>') : '';
    if (!t) return nan || '<strong>Bạn không còn gì để dùng</strong>';
    if (v.goi === 'soi_nguyen') return t.muc === null ? `${nan}<div class="doi">${v.nanNhan.map((x) => nutDat(0, x, v.nanNhan.length > 1 ? `Nguyền ${TEN[x]}` : 'Nguyền')).join('')}${nutDat(0, 'khong', 'Thôi', 'phu')}</div>` : (chon || '<strong class="viec">Bạn để dành lời nguyền</strong>') + `<div class="doi">${t.muc === 'khong' ? v.nanNhan.map((x) => nutDat(0, x, 'Nguyền')).join('') : nutDat(0, 'khong', 'Thôi', 'phu')}</div>`;
    const hoi = v.bay && v.goi === 'soi' ? veBay(v) : chon || nan || `<strong class="viec">${t.muc === 'khong' ? 'Đêm nay bạn thôi' : HOI[t.la] ?? ''}</strong>`, da = v.tay.some((x) => x.muc !== null), het = v.tay.every((x) => x.muc !== null);
    if (t.choKhong) return hoi + oTron('khong', t.la === 'can' ? 'Nhịn' : 'Thôi', la, 'nho1 ' + (t.muc === 'khong' ? 'nham' : ''));
    if (t.thaLaXong && da) return hoi; // vừa thả lá, kết quả đang về
    return hoi + (het || X.xongLuc !== null ? '' : `<button type="button" class="o nho1 xong" data-l="xonggoi">${da ? 'Xong' : 'Bỏ qua'}</button>`);
  }
  if (X.pha === 'ban_bac' || X.pha === 'bien_ho') return `<ul class="noi2">${noiDay.map((x) => `<li>${matGhe(x.ai)}<span><b>${TEN[x.ai]}</b> ${x.chu}</span></li>`).join('')}</ul><button type="button" class="nutto phu nutso" data-l="so">${net('so')}Sổ làng</button>`;
  if (X.pha === 'bieu_quyet_lai') { // mặt người bị xử thật to, hai lá Treo và Tha nằm ở khay
    const minh = v.biCao.includes(toi());
    return `<div class="toa n${v.biCao.length}">${v.biCao.map((g) => `<figure>${matGhe(g)}<figcaption>${TEN[g]}</figcaption></figure>`).join('')}</div><span>${minh ? 'Cả làng đang quyết định về bạn.' : v.toi.song ? 'Không bấm thì tính là tha.' : ''}</span>${soNguoi(v)}`;
  }
  if (['tho_san', 'truyen_chuc', 'chon_phieu'].includes(X.pha) && v.viecCua !== toi()) return `<strong>${TEN[v.viecCua]} đang chọn</strong>`;
  if (X.pha === 'chon_phieu') return `<strong class="viec">Mai ai được bỏ phiếu?</strong><span>${chonNguoi.size ? `Đã chọn ${chonNguoi.size} người` : 'Chạm vào từng người.'}</span>`;
  if (CO_TAY.has(X.pha)) { const chon = daChon(v); return (t ? chon || `<strong class="viec">${t.muc === 'khong' ? 'Bạn bỏ trống' : HOI[t.la] ?? ''}</strong>` : '') + soNguoi(v) + (t?.choKhong ? oTron('khong', { to: 'Bỏ trống', ban: 'Không bắn' }[t.la] ?? 'Thôi', la, 'nho1 ' + (t.muc === 'khong' ? 'nham' : '')) : ''); }
  if (lat && lat.luot === 2) { const [b] = Object.values(lat.dem), n = Object.keys(lat.dem).length; return n > 1 ? `<strong class="viec">Tha ${lat.tha}</strong>` : `<div class="haiso"><div><b>${b ?? 0}</b>Treo</div><div><b>${lat.tha}</b>Tha</div></div>`; }
  return '';
}
/* Tỏ ý trước cả làng: bấm là cả bàn thấy, kéo lên ai là chỉ vào người đó. Ban đêm không có. */
const Y4 = [['nghi', 'Nghi'], ['hoi', 'Hỏi'], ['soc', 'Sốc'], ['noi', 'Xin nói']], dungY = new Set(['bao_tin', 'bao_chuc', 'bao_ban', 'ban_bac', 'lat_phieu', 'bien_ho', 'lat_phieu_lai', 'xu', 'tho_san']);
const hinhLa = (l) => (laDem() ? 'be_dem' : l === 'xu' ? 'be_treo' : 'be_phieu');
function hienY(y) { // {g, l, d, chu}
  if (y.chu) { noiDay.push({ ai: y.g, chu: y.chu }); if (noiDay.length > 3) noiDay.shift(); if (X && ['ban_bac', 'bien_ho'].includes(X.pha)) ve(); }
  manLon?.toY(y); if (!X || laDan() || !cho[y.g] || !vong.clientWidth) return;
  const [x, t] = cho[y.g], b = document.createElement('div'); b.className = 'bongy'; b.style.cssText = `left:${x}px;top:${t}px;background-image:url(img/dt_d_${y.l}.webp)`; $('.lopy').append(b);
  const den = y.d !== null && y.d !== undefined ? cho[y.d] : null, dx = den ? den[0] - x : 0, dy = den ? den[1] - t : -34;
  b.animate(den ? [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'translateY(-20px) scale(1.15)', opacity: 1, offset: .18 }, { transform: 'translateY(-20px)', opacity: 1, offset: .34 }, { transform: `translate(${dx}px,${dy}px) scale(1.2)`, opacity: 1, offset: .62 }, { transform: `translate(${dx}px,${dy}px)`, opacity: 1, offset: .86 }, { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: 0 }] : [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'translateY(-34px) scale(1.25)', opacity: 1, offset: .2 }, { transform: 'translateY(-30px)', opacity: 1, offset: .75 }, { transform: 'translateY(-56px)', opacity: 0 }], { duration: den ? 1900 : 1700, easing: 'ease-out' }).onfinish = () => b.remove();
}
const layLa = (v, i) => (String(i).startsWith('y_') ? { la: i.slice(2), y: true, o: 0, duocChon: v.ban.filter((c) => c.song && c.so !== toi()).map((c) => c.so), choKhong: false } : layLa1(v, i));
const layLa1 = (v, i) => (i === 'nghi' ? { la: 'nghi', o: 0, duocChon: v.ban.filter((c) => c.song && c.so !== toi()).map((c) => c.so), choKhong: false } : v.tay[i]);
let chonNguoi = new Set();
function veTay(v, nham) {
  if (v.mat === 'xem') { tay.innerHTML = `<p class="imlang chixem">${phong?.loiXem() ?? ''}</p>`; return; }
  const nutLa = (l, i, dat) => `<button type="button" class="la ${dat ? 'dat' : ''} ${chonLa === i ? 'chonla' : ''}" data-i="${i}" style="background-image:url(img/${hinhLa(l)}.webp)"><span>${TEN_LA[l]}</span></button>`;
  const y4 = !v.toi.song || !dungY.has(X.pha) ? '' : Y4.map(([k, t]) => `<button type="button" class="la yy" data-i="y_${k}" style="background-image:url(img/dt_d_${k}.webp)" aria-label="${t}"></button>`).join('');
  let phai = '';
  const conViec = v.tay.length || (X.pha === 'chon_phieu' && v.viecCua === toi()); // Thợ săn, Trưởng làng, Kẻ thế mạng chết rồi vẫn còn một việc
  if (v.mat === 'chet' && !conViec) phai = '<p class="imlang">Bạn đã chết. Im lặng tới hết ván.</p>';
  else if (nham) phai = nutLa('nghi', 'nghi', v.nghi.some((e) => e.dem === X.dem));
  else if (X.pha === 'ban_bac') phai = `<div class="dauy">${y4}<button type="button" class="nutto ${v.xinBoPhieuToi ? 'phu' : ''}" data-l="xin">${v.xinBoPhieuToi ? `Chờ thêm ${Math.max(1, v.xinBoPhieu.can - v.xinBoPhieu.so)} người` : 'Bỏ phiếu luôn'}</button></div>`;
  else if (X.pha === 'bien_ho' && v.dangNoi === toi()) phai = '<button type="button" class="nutto" data-l="xong">Tôi nói xong rồi</button>';
  else if (X.pha === 'chon_phieu' && v.viecCua === toi()) phai = '<button type="button" class="nutto" data-l="cho">Cho những người này bỏ phiếu</button>';
  else if (X.pha === 'bieu_quyet_lai' && v.tay.length) phai = laXu(v);
  else if (v.tay.length) phai = v.tay.map((t, i) => nutLa(t.la, i, t.muc !== null)).join('');
  else if (y4) phai = `<div class="dauy">${y4}</div>`;
  tay.innerHTML = `<button type="button" class="la vai" data-i="vai" aria-label="Giữ để xem lá của bạn"><span>Giữ để xem</span></button><div class="phai">${phai}</div>`;
}
/** Treo hay tha: hai lá nằm sẵn, chạm lá nào là chọn lá đó. Nhiều người bị xử thì mỗi người một lá Treo có mặt họ. */
function laXu(v) {
  const t = v.tay[0], nut = (m, hinh, chu, mat = '') => `<button type="button" class="la xu ${t.muc === m ? 'chonla' : t.muc !== null ? 'dat' : ''}" data-l="dat" data-i="0" data-m="${m}" aria-pressed="${t.muc === m}" style="background-image:url(img/${hinh}.webp)">${mat}<span>${chu}</span></button>`;
  return t.duocChon.map((g) => nut(g, 'be_treo', 'Treo', v.biCao.length > 1 ? `<i>${matGhe(g)}</i>` : '')).join('') + nut('khong', 'be_tha', 'Tha');
}
const TROI = { quang: 'Trời quang', tuyet: 'Tuyết rơi', mua: 'Mưa', suong: 'Sương mù', trang: 'Trăng tròn' };
function vePhuDe(v = V) {
  if (!X || laDan()) return; let chu = dangNoi && hienChu(dangNoi) ? KHO[dangNoi] : '';
  if (!chu) {
    const t = v.tay[0];
    if (v.tin) chu = 'Giữ lá của bạn xem có tin gì không.';
    else if (v.mat === 'chet' && !t) chu = X.pha === 'goi' ? 'Đêm vẫn trôi. Bạn chỉ còn nghe.' : '';
    else if (X.pha === 'goi' && v.mat === 'nham') chu = luc < X.batDau + 5000 ? '' : 'Bạn đang nhắm mắt. Nghi ai thì chạm vào người đó, chỉ mình bạn biết.';
    else if (X.pha === 'bieu_quyet_lai') { const ai = v.biCao.map((g) => TEN[g]).join(' hay '); chu = !t ? '' : t.muc === null ? `Treo hay tha ${ai}?` : `Bạn chọn ${t.muc === 'khong' ? 'Tha' : v.biCao.length > 1 ? `Treo ${TEN[t.muc]}` : 'Treo'}. Đổi ý thì chạm lá kia.`; }
    else if (t && t.muc === null) chu = v.tay.length > 1 && t.la === 'cuu' ? BAO_LAM.cuu : t.la === 'cuu' ? 'Chạm vào người bị cắn để cứu, hoặc để dành.' : BAO_LAM[t.la];
    else if (v.mat === 'he' && t) chu = 'Bạn đang hé mắt.';
    else if (t) { const con = v.tay.find((x) => x.muc === null); chu = X.pha !== 'goi' ? 'Phiếu đã úp. Đổi ý thì chạm người khác.' : X.xongLuc !== null ? 'Xong. Còn vài giây để đổi ý.' : t.la === 'can' && v.nhatKy.some((e) => e.loai === 'bay' && e.ghe.filter((g) => v.ban[g].song).length > 1) ? 'Nhiều Sói chọn ai thì cắn người đó. Ngang nhau thì nhịn.' : con ? (con.la === t.la ? 'Chọn thêm một người nữa.' : BAO_LAM[con.la]) : 'Đổi ý thì chạm người khác.'; }
    else if (X.pha === 'ban_bac') chu = v.camNoi === null ? 'Cả bàn nói chuyện thật với nhau, máy chỉ canh giờ.' : v.camNoi === toi() ? 'Bạn bị bùa bịt miệng. Hôm nay không được nói, vẫn được bỏ phiếu.' : `${TEN[v.camNoi]} bị bùa bịt miệng, hôm nay không được nói.`;
    else if (X.pha === 'bien_ho') chu = v.dangNoi === toi() ? (v.camNoi === toi() ? 'Bạn đang bị bịt miệng, chỉ được ra hiệu bằng tay.' : 'Cả làng đang nghe bạn nói.') : `${TEN[v.dangNoi]} ${v.camNoi === v.dangNoi ? 'bị bịt miệng, chỉ được ra hiệu.' : 'đang nói với cả làng.'}`;
    if (t?.thaLaXong && t.muc !== null) chu = '';
  }
  const o = $('.phude'); if (o.dataset.h !== chu) { o.dataset.h = chu; o.innerHTML = chu ? `<span>${chu}</span>` : ''; }
}
const hienChu = (ma) => !ma.startsWith('ng_');
function veLoi() {
  if (!X || laDan()) return; const o = $('.ke2'), ma = dangNoi;
  if (ma?.startsWith('ng_')) { const g = X.ban.find((x) => 'ng_' + x.nghe === ma); if (g && !vua.ten.includes(g.so)) vua.ten.push(g.so); }
  else if (ma) vua.loi = KHO[ma];
  if (ma?.startsWith('gt_')) vua.bai = ma.slice(3); else if (ma) vua.bai = null;
  const e = KE.includes(X.pha) ? X.nhatKy.filter((x) => x.loai === { xu: 'xu', bao_tin: 'sang' }[X.pha]).pop() : null;
  const lo = vua.bai ?? (X.pha === 'xu' && e?.kieu === 'ngoc' ? 'thang_ngoc' : X.pha === 'xu' && e?.kieu === 'the_mang' && !vua.ten.length ? 'the_mang' : X.pha === 'xu_them' ? 'tham_phan' : ma === 'gau_gam' ? 'dat_gau' : null);
  const html = lo ? laLon(lo) + (vua.bai ? `<div class="loi">${vua.loi ?? ''}</div>` : `<div class="loi">${vua.loi ?? ''}</div>`) : (vua.ten.length ? `<div class="tenchet ${['bao_tin', 'bao_ban', 'xu'].includes(X.pha) ? 'tang' : ''}">${vua.ten.map((x) => `<div>${matGhe(x)}<span>${X.ban[x].ten}</span><small>${KHO['ng_' + X.ban[x].nghe].replace('.', '')}</small></div>`).join('')}</div>` : '') + `<div class="loi">${KE.includes(X.pha) ? vua.loi ?? '' : ''}</div>`;
  if (o.dataset.h !== html) { o.dataset.h = html; o.innerHTML = html; }
  vePhuDe();
}
function veGio() {
  if (laDan()) { veGioDan(); return; }
  const g = Math.max(0, Math.ceil((X.hetGio - luc) / 1000)), o = $('.tren .gio');
  const hien = !['ket_thuc', 'gioi_thieu', 'nham_mat', 'mo_mat', 'bao_tin', 'xu', 'xu_them', 'bao_ban', 'bao_chuc', 'lat_phieu', 'lat_phieu_lai'].includes(X.pha);
  const chu = hien ? `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}` : '';
  if (o.textContent !== chu) { o.textContent = chu; o.classList.toggle('gap', hien && !laDem() && g <= 10); if (hien && !laDem() && g <= 5 && g > 0 && chu !== nhacCuoi) tieng(880, .07, .12, 'triangle'); nhacCuoi = chu; if (X.pha === 'goi' && luc >= X.khoa - 200 && luc < X.khoa + 1200) ve(); }
  may.classList.toggle('khep', khep()); if (X.pha === 'ket_thuc') veHet();
}
/* ---------- xem lá của mình ---------- */
function chuTin(tin) { // tin riêng lúc cả làng cùng đọc: ai cũng có một tấm chữ như nhau
  if (!tin.length) return '<h3>Không có tin cho bạn</h3><p>Cứ giữ lá tới khi người dẫn bảo úp, để không ai biết bạn không có tin.</p>';
  return tin.map((x) => x.loai === 'doi' ? `${matGhe(x.ai)}<h3>Bạn và ${TEN[x.ai]} là một đôi</h3><p>Một người chết thì người kia chết theo.${V.toi.cungDoi?.khacPhe ? ' Hai người khác phe, chỉ thắng khi cả làng còn lại hai người.' : ''}</p>`
    : x.loai === 'hoa_soi' ? '<h3>Bạn đã hoá Sói</h3><p>Từ đêm mai bạn dậy cùng bầy. Chiêu cũ vẫn dùng được.</p>'
    : `<h3>Bạn đã nghe tiếng sáo</h3><p>${x.ai.length ? `Cùng nghe: ${x.ai.map((g) => TEN[g]).join(', ')}.` : 'Đêm nay chỉ mình bạn nghe.'}</p>`).join('');
}
/** Sổ của mình: ai là gì, mình đã chọn ai. Chỉ hiện khi giữ lá, buông ra là mất. */
function soCuaToi(v) {
  const ra = [], them = (ai, chu, mau, dem = '') => ra.push({ ai: [ai].flat(), chu, mau, dem }), t = v.toi;
  for (const e of v.nhatKy) {
    const d = `Đêm ${e.dem}`;
    if (e.loai === 'soi') e.laSoi ? them(e.muc, 'Là Sói', 'do', d) : them(e.muc, 'Không phải Sói', 'xanh', d);
    if (e.loai === 'ngui') e.coSoi ? them(e.ba, 'Có Sói trong ba người', 'do', d) : them(e.ba, 'Không có Sói', 'xanh', d);
    if (e.loai === 'bong') them(e.hai, 'Một trong hai là Sói', 'vang', d);
    if (e.loai === 'do') e.dung ? them(e.muc, 'Là Tiên tri', 'do', d) : them(e.muc, 'Không phải Tiên tri', 'xanh', d);
    if (e.loai === 'hon') them(e.muc, `Lá ${VAI[e.vai].ten}`, 'vang', d);
    if (e.loai === 'chi_em') them(e.hai.filter((x) => x !== toi()), 'Cùng phe với bạn', 'xanh');
  }
  const bay = v.nhatKy.filter((e) => e.loai === 'bay').pop(), khac = bay?.ghe.filter((x) => x !== toi()) ?? []; if (khac.length) them(khac, 'Bầy Sói', 'do');
  for (const x of v.soTay?.nho ?? []) them(x.muc, { than_tuong: 'Thần tượng của bạn', muon: 'Bạn mượn lá người này', che: 'Bạn che đêm trước', bit: 'Bạn bịt miệng' }[x.loai], 'vang');
  if (v.soTay?.daMe.length) them(v.soTay.daMe, 'Đã mê tiếng sáo', 'vang');
  if (t.vai === 'dat_gau' && t.song) them(keBen(toi()), 'Ngồi sát bên bạn', 'vang');
  if (t.cungDoi) them(t.cungDoi.nguoi, 'Thành đôi với bạn', 'do');
  const n = v.nghi.at(-1); if (n) them(n.muc, 'Bạn nghi', 'vang', `Đêm ${n.dem}`);
  return ra.slice(-8);
}
function moXem(bat) {
  if (!V || V.mat === 'xem') return; const o = $('.xem'); xemLa = bat; const v = V;
  if (!bat) { o.hidden = true; if (luc - xongXem > 700) { if (v.pha === 'chia_bai') lamToi({ loai: 'da_xem_vai' }); else if (v.pha === 'goi' && v.tin) lamToi({ loai: 'xong_goi' }); } return; }
  xongXem = luc; o.classList.remove('coso'); if (v.tin) { o.innerHTML = chuTin(v.tin); o.hidden = false; return; }
  const t = v.toi, i = VAI[t.vai], tin = [], so = soCuaToi(v);
  for (const e of v.nhatKy) {
    if (e.loai === 'hoa_soi') tin.push(e.vi === 'tu_chon' ? 'Bạn đã theo bầy Sói' : 'Bạn đã hoá Sói');
    if (e.loai === 'doi_la') tin.push(e.tu === 'song_trung' ? `Người bạn chọn đã chết. Từ giờ bạn là ${VAI[e.den].ten}` : `Bạn đã lấy lá ${VAI[e.den].ten}`);
  }
  const b = v.soTay?.binh, c = v.soTay?.conChieu;
  if (b) tin.push(`Bình cứu ${b.cuu ? 'còn' : 'đã dùng'}, bình độc ${b.doc ? 'còn' : 'đã dùng'}`);
  if (typeof c === 'boolean') tin.push({ soi_nguyen: ['Lời nguyền đã dùng', 'Lời nguyền còn nguyên'], cao: ['Cáo đã mất mũi', 'Mũi Cáo còn thính'], tham_phan: ['Đã dùng quyền xử hai lượt', 'Quyền xử hai lượt còn nguyên'] }[t.vai]?.[+c] ?? '');
  if (t.cungDoi?.khacPhe) tin.push('Hai người khác phe, chỉ thắng khi còn lại hai người');
  o.innerHTML = `${laLon(t.vai)}${so.length ? `<ul class="so ${so.length > 4 ? 'nhieu' : ''}">${so.map((x) => `<li class="${x.ai.length > 1 ? 'rong' : ''}"><i>${x.ai.map(matGhe).join('')}</i><span><b>${x.ai.map((g) => TEN[g]).join(', ')}</b><em class="${x.mau}">${x.chu}</em>${x.dem ? `<small>${x.dem}</small>` : ''}</span></li>`).join('')}</ul>` : ''}<p>${i.chieu}</p>${so.length > 4 ? '' : `<p>${i.khiGoi}</p>`}<p class="tk">${THANG_KHI[t.phe]}</p>${tin.filter(Boolean).length ? `<ul class="tin">${tin.filter(Boolean).slice(-4).map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}`;
  o.classList.toggle('coso', so.length > 0);
  o.hidden = false;
}

/* ---------- hết ván: lật lá, kể lại ---------- */
let daHet = null;
const LOI_THANG = { dan: 'Phe Dân thắng', soi: 'Phe Sói thắng', soi_trang: 'Sói trắng thắng', thoi_sao: 'Kẻ thổi sáo thắng', tinh_nhan: 'Cặp tình nhân thắng', hoa: 'Ván hoà', chan_doi: 'Kẻ chán đời thắng' };
function veHet() {
  const o = $('.het'); if (X.pha !== 'ket_thuc') { daHet = null; o.hidden = true; return; }
  if (!BN || luc < X.batDau + 6500) return; const ds = bangKe();
  if (!daHet) {
    daHet = 1; const b = BN, thang = new Set(b.thangGhe); let ten1 = '', truoc = ''; const kheTen = (c) => (c.ten === ten1 ? '' : `${ten1 ? '</ul>' : ''}<h3>${(ten1 = c.ten)}</h3><ul>`);
    o.innerHTML = `<h2>${LOI_THANG[b.thang]}</h2>${toi() < 0 ? '' : `<p>${thang.has(toi()) ? 'Bạn thắng ván này.' : 'Bạn thua ván này.'}</p>`}<ul class="lat">${b.ghe.map((g) => `<li class="${thang.has(g.so) ? '' : 'thua'}"><span class="lakem">${laLon(g.vai)}${matGhe(g.so)}</span><b>${g.ten}</b>${g.hoaSoi ? '<br>hoá Sói' : ''}</li>`).join('')}</ul><div class="ke">` +
      ds.map((c, i) => { const h = c.v ? 'be_' + tenHinh(c.v) : '', cu = h === truoc; truoc = h || truoc; return `${kheTen(c)}<li data-k="${i}">${h && !cu ? `<img src="img/${h}.webp" alt="" loading="lazy">` : '<i></i>'}<span>${c.chu}</span></li>`; }).join('') + `</ul></div><div class="hetnut">${X.nguoiDan === null && laLoa() && ds.length ? '<button type="button" class="nutto phu" data-l="thoike">Thôi kể</button>' : ''}${phong ? phong.nutHet() : '<button type="button" class="nutto" data-l="lai">Chơi ván nữa</button>'}</div>`;
    o.hidden = false; o.scrollTop = 0; keoHet = -1; tuCuon = true;
  }
  const g = (luc - X.batDau) / 1000, i = thoiKe || X.nguoiDan !== null ? -1 : ds.findIndex((c) => g >= c.t && g < c.t + c.dai); if (i === keoHet) return; keoHet = i; // đang kể tới dòng nào thì dòng đó sáng, trang tự trôi theo cho tới khi có người chạm
  o.querySelector('li.dang')?.classList.remove('dang'); if (i < 0) return; const l = o.querySelector(`[data-k="${i}"]`); l?.classList.add('dang'); if (l && tuCuon) o.scrollTo({ top: l.offsetTop - o.clientHeight * .42, behavior: 'smooth' });
}
let keoHet = -1, tuCuon = true; for (const k of ['pointerdown', 'wheel']) $('.het').addEventListener(k, () => { tuCuon = false; }, { passive: true });

/* ---------- kéo lá, chạm lá ---------- */
let yLuc = 0;
function guiY(l, d) { // cả bàn cùng thấy; bấm dồn thì bỏ bớt
  if (performance.now() - yLuc < 1250) return false; yLuc = performance.now(); hienY({ g: toi(), l, d, chu: null }); phong?.y(l, d); return true;
}
function dat(la, muc) {
  choXac = null;
  if (String(la).startsWith('y_')) return guiY(la.slice(2), muc);
  if (la === 'nghi') return lamToi({ loai: 'nghi', muc });
  const t = V.tay[la]; if (!t) return false;
  const dem = laDem(), ok = lamToi({ loai: 'dat', la: t.la, muc, o: t.o });
  if (ok && !dem) tieng(240, .12, .25, 'triangle'); // ban đêm thả lá không có tiếng, kẻo người ngồi cạnh nghe
  if (ok && t.la === 'can' && s) bayTheo(muc); return ok;
}
function tamGan(x, y) {
  let gan = null, xa = Math.max(46, parseFloat(may.style.getPropertyValue('--d')) * .8);
  for (const e of vong.querySelectorAll('.ng i,.o')) { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) - (e.classList.contains('o') ? 18 : 0); if (d < xa) { xa = d; gan = e.closest('.ng,.o'); } }
  return gan;
}
const mucCua = (e) => (e.dataset.muc !== undefined ? (e.dataset.muc === 'khong' ? 'khong' : +e.dataset.muc) : +e.dataset.so);
function duocDat(t, e) {
  if (!t || !e) return false; const m = mucCua(e), o = e.classList.contains('o');
  return m === 'khong' ? t.choKhong : LA_GIUA.includes(t.la) ? o && t.duocChon.includes(m) : !o && t.duocChon.includes(m);
}
const maLa = (l) => (/^(nghi$|y_)/.test(l.dataset.i) ? l.dataset.i : +l.dataset.i);
function huyKeo() { if (!keo) return; keo.bong.remove(); keo = null; may.classList.remove('dangkeo'); }
may.addEventListener('pointerdown', (e) => {
  if (!V || tamDung) return; const l = e.target.closest('.la'); if (!l) return; e.preventDefault();
  if (l.dataset.l === 'dat') { // lá Treo, lá Tha: chạm hay kéo đi đâu cũng là chọn lá đó
    const id = e.pointerId, i = +l.dataset.i, m = l.dataset.m === 'khong' ? 'khong' : +l.dataset.m, bo = (q) => { if (q.pointerId !== id) return; removeEventListener('pointerup', bo); removeEventListener('pointercancel', bo); if (q.type === 'pointerup' && V?.tay[i]) { dat(i, m); ve(); } };
    addEventListener('pointerup', bo); addEventListener('pointercancel', bo); return;
  }
  if (l.dataset.i === 'vai') { moXem(true); const bo = () => { removeEventListener('pointerup', bo); removeEventListener('pointercancel', bo); moXem(false); }; addEventListener('pointerup', bo); addEventListener('pointercancel', bo); return; }
  const i = maLa(l), t = layLa(V, i); if (!t || !(t.duocChon.length || t.choKhong)) return;
  const bong = document.createElement('div'); bong.className = 'la keo' + (t.y ? ' yy' : ''); bong.style.backgroundImage = `url(img/${t.y ? 'dt_d_' + t.la : hinhLa(t.la)}.webp)`; bong.style.opacity = 0; document.body.append(bong);
  keo = { i, t, bong, x: e.clientX, y: e.clientY, xa: 0, dich: null, id: e.pointerId };
});
addEventListener('pointermove', (e) => {
  if (!keo || e.pointerId !== keo.id) return;
  keo.xa = Math.max(keo.xa, Math.hypot(e.clientX - keo.x, e.clientY - keo.y)); if (keo.xa < 8) return;
  may.classList.add('dangkeo'); keo.bong.style.opacity = ''; keo.bong.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  const g = tamGan(e.clientX, e.clientY - 40), dich = duocDat(keo.t, g) ? g : null;
  if (dich !== keo.dich) { keo.dich?.classList.remove('nham'); dich?.classList.add('nham'); keo.dich = dich; vong.querySelectorAll('.kem').forEach((q) => q.classList.remove('kem')); if (dich && keo.t.la === 'ngui') keBen(+dich.dataset.so).forEach((x) => vong.querySelector(`.ng[data-so="${x}"]`)?.classList.add('kem')); }
});
/* Kéo mặt một người: thả lên ai thì đổi chỗ với người đó, thả vào khe giữa hai người thì chen vào khe. Mặt mình đứng yên ở cạnh dưới. */
function batKeoGhe(o, sua) {
  o.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.ng[data-so]'); if (!X || !g || keo || keoGhe || tamDung || +g.dataset.so === toi() || X.pha === 'ket_thuc') return;
    keoGhe = { o, sua, so: +g.dataset.so, g, x: e.clientX, y: e.clientY, id: e.pointerId, bong: null, dich: null };
  });
}
addEventListener('pointermove', (e) => {
  const k = keoGhe; if (!k || e.pointerId !== k.id) return; const { o } = k, r = o.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (!k.bong) {
    if (Math.hypot(e.clientX - k.x, e.clientY - k.y) < 10) return; if (chonLa !== null || !k.g.isConnected || !choKeo()) { keoGhe = null; return; }
    k.d = k.g.querySelector('i').getBoundingClientRect().width || 60; k.vr = vongRieng(); k.bong = k.g.cloneNode(true); k.bong.classList.add('baytheo'); k.bong.classList.remove('nham'); o.append(k.bong); k.g.classList.add('dangdoi');
    k.khe = Object.assign(document.createElement('img'), { className: 's-khe', src: 'img/dt_muiten.webp', alt: '', hidden: true }); o.append(k.khe);
  }
  k.bong.style.left = x + 'px'; k.bong.style.top = y - 16 + 'px'; const n = k.vr.length, tu = k.vr.indexOf(k.so); let tot = { xa: 1e9 };
  for (let i = 0; i < n; i++) { const a = cho[k.vr[i]], j = (i + 1) % n, b = cho[k.vr[j]], xa = Math.hypot(a[0] - x, a[1] - y) / (k.d * .62); if (i !== tu && k.vr[i] !== toi() && xa < tot.xa) tot = { xa, doi: i }; if (n < 3 || i === tu || j === tu) continue; const p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], xk = Math.hypot(p[0] - x, p[1] - y) / (k.d * .5); if (xk < tot.xa) tot = { xa: xk, khe: i, p }; }
  k.dich = tot.xa < 1.2 ? tot : null; o.querySelectorAll('.nham').forEach((q) => q.classList.remove('nham')); k.khe.hidden = k.dich?.khe === undefined;
  if (k.dich?.doi !== undefined) o.querySelector(`.ng[data-so="${k.vr[k.dich.doi]}"]:not(.baytheo)`)?.classList.add('nham'); else if (k.dich) { k.khe.style.left = k.dich.p[0] + 'px'; k.khe.style.top = k.dich.p[1] + 'px'; }
});
const thaGhe = (e) => {
  const k = keoGhe; if (!k || e.pointerId !== k.id) return; keoGhe = null; if (!k.bong) return; k.bong.remove(); k.khe.remove(); keoGheXong = performance.now(); if (!X) return;
  if (e.type === 'pointerup' && k.dich) { const ds = k.vr.slice(), tu = ds.indexOf(k.so); if (k.dich.doi !== undefined) [ds[tu], ds[k.dich.doi]] = [ds[k.dich.doi], ds[tu]]; else { const sau1 = ds[k.dich.khe]; ds.splice(tu, 1); ds.splice(ds.indexOf(sau1) + 1, 0, k.so); } giuXep(ds); }
  k.sua();
};
addEventListener('pointerup', thaGhe); addEventListener('pointercancel', thaGhe); batKeoGhe(vong, () => ve());
const tha = (e) => {
  if (!keo || e.pointerId !== keo.id) return; const k = keo; huyKeo(); k.dich?.classList.remove('nham');
  if (e.type === 'pointerup' && k.xa < 8) { if (k.t.y) { guiY(k.t.la, null); return; } chonLa = chonLa === k.i ? null : k.i; choXac = null; ve(); return; }
  if (e.type === 'pointerup' && k.dich) dat(k.i, mucCua(k.dich)); ve();
};
addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
may.addEventListener('contextmenu', (e) => e.preventDefault());
may.addEventListener('keydown', (e) => { // bàn phím: Enter trên lá = chọn, Enter trên người = đặt
  if (e.key !== 'Enter' && e.key !== ' ') return; const l = e.target.closest('.la'); if (!l || !V) return; e.preventDefault();
  if (l.dataset.i === 'vai') { moXem(!xemLa); return; } if (l.dataset.l === 'dat') { dat(+l.dataset.i, l.dataset.m === 'khong' ? 'khong' : +l.dataset.m); ve(); return; } const i = maLa(l); if (String(i).startsWith('y_')) { guiY(i.slice(2), null); return; } chonLa = chonLa === i ? null : i; ve();
});
/** Chạm thẳng vào một người hay một ô, không cần cầm lá lên trước. */
function chamThang(g) {
  const m = mucCua(g), tay = V.tay;
  if (g.classList.contains('o')) {
    if (g.dataset.l || Number.isNaN(m)) return; const i = tay.findIndex((t) => duocDat(t, g) && t.muc !== m); if (i < 0) return;
    if (tay[i].thaLaXong) choXac = { m, ds: [[i, tay[i].la]] }; else dat(i, m); ve(); return;
  }
  if (X.pha === 'goi' && V.mat === 'nham') { if (m !== toi() && V.ban[m].song) { dat('nghi', m); ve(); } return; }
  const ds = tay.map((t, i) => [i, t.la, t]).filter(([, l, t]) => !LA_GIUA.includes(l) && t.duocChon.includes(m)); if (!ds.length) { choXac = null; ve(); return; }
  const loai = [...new Set(ds.map(([, l]) => l))];
  if (loai.length > 1 || ds[0][2].thaLaXong) { choXac = { m, ds: loai.map((l) => ds.find((x) => x[1] === l)).map(([i, l]) => [i, l]) }; ve(); return; }
  const co = ds.find(([, , t]) => t.muc === m); if (co) { if (ds.length > 1) { dat(co[0], null); ve(); } return; } // hai lá cùng loại thì chạm lại để bỏ ra
  dat((ds.find(([, , t]) => t.muc === null) ?? ds.at(-1))[0], m); ve();
}
vong.addEventListener('click', (e) => {
  if (performance.now() - keoGheXong < 350) return; const g = e.target.closest('.ng,.o'); if (!g || !V) return;
  if (X.pha === 'chon_phieu' && g.dataset.so && V.viecCua === toi()) { const x = +g.dataset.so; if (!V.ban[x].song) return; chonNguoi.has(x) ? chonNguoi.delete(x) : chonNguoi.add(x); ve(); return; }
  if (chonLa === null) { chamThang(g); return; } const t = layLa(V, chonLa); if (duocDat(t, g)) { const i = chonLa; chonLa = null; dat(i, mucCua(g)); ve(); }
});
may.addEventListener('click', (e) => {
  const l = e.target.closest('[data-l]')?.dataset.l; if (!l) return;
  if (l === 'so') { moSo = !moSo; veSoLang(); return; } if (l === 'theso') { theSo = e.target.closest('[data-l]').dataset.v; veSoLang(); return; } if (l === 'xem') { moLa(e.target.closest('[data-l]').dataset.v); return; }
  if (l === 'xin') { const bat = !V.xinBoPhieuToi; lamToi({ loai: 'xin_bo_phieu', bat }); if (phong) ve(); if (bat && s?.pha === 'ban_bac') songMay().forEach((g) => sau(soi2(1, 5), () => lam(g, { loai: 'xin_bo_phieu', bat: true }))); }
  if (l === 'dat') { const b = e.target.closest('[data-l]'); if (!b.classList.contains('la') || e.detail === 0) { /* lá thì khay đã lo lúc nhấc ngón tay; detail 0 là trình đọc màn hình bấm hộ */ dat(+b.dataset.i, b.dataset.m === 'khong' ? 'khong' : +b.dataset.m); ve(); } return; }
  if (l === 'xong') lamToi( { loai: 'xong_bien_ho' });
  if (l === 'xonggoi') lamToi( { loai: 'xong_goi' });
  if (l === 'cho') { lamToi( { loai: 'cho_phieu', ds: [...chonNguoi] }); chonNguoi = new Set(); }
  if (l.startsWith('p_')) { phong?.bam(l); return; }
  if (l === 'thoike') { thoiKe = true; luot = []; imNoi(); e.target.closest('button').remove(); veHet(); return; }
  if (l === 'lai') thoat(); if (l === 'tiep') { moAm(); dungLai(false); } if (l === 'thoat') { tamDung = false; $('.xem').hidden = true; thoat(); }
});
function dungLai(bat) {
  if (!X) return; tamDung = bat; dang = !bat; moc = performance.now(); const o = $('.xem');
  if (bat) { huyKeo(); loa.pause(); o.innerHTML = '<h3>Tạm dừng</h3><button type="button" class="nutto" data-l="tiep">Chơi tiếp</button><button type="button" class="nutto phu" data-l="thoat">Bỏ ván này</button>'; } else if (dangNoi) loa.play().catch(() => {});
  o.hidden = !bat; doiNen(laDem(), ronGiu); $('#dung').innerHTML = net(bat ? 'chay' : 'dung');
}
$('#tieng').innerHTML = net('tieng'); $('#dung').innerHTML = net('dung'); $('#qua').innerHTML = net('qua');
$('#tieng').onclick = () => { if (phong) { if (!laLoa()) { tatTieng = false; loa.muted = false; phong.datNghe(true); return; } if (!tatTieng && phong.tuNghe()) { phong.datNghe(false); return; } } tatTieng = !tatTieng; loa.muted = tatTieng; $('#tieng').innerHTML = net(tatTieng ? 'tat' : 'tieng'); $('#tieng').setAttribute('aria-label', tatTieng ? 'Bật tiếng' : 'Tắt tiếng'); doiNen(X && laDem(), ronGiu); };
$('#dung').onclick = () => { if (!X || X.pha === 'ket_thuc') return; if (phong) phong.menu(); else dungLai(!tamDung); };
$('#qua').onclick = nhay; $('#so').innerHTML = net('so'); $('#so').onclick = () => { moSo = !moSo; veSoLang(); };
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
const NGAN2 = { thang_ngoc: 'Ngốc', soi_nguyen: 'Nguyền', soi_trang: 'Trắng', con_hoang: 'Hoang', phan_boi: 'Phản', thoi_sao: 'Sáo', the_mang: 'Thế', dan_lang: 'Dân', dan: 'Dân', mau_soi: 'Máu', bi_nguyen: 'Lời', mang_benh: 'Bệnh', song_trung: 'Song', chan_doi: 'Chán', thay_dong: 'Đồng', thay_bua: 'Bùa', anh_em: 'Anh em', soi_chua: 'Chúa', cho_soi: 'Chó', gia_lang: 'Già', phu_thuy: 'Phù', tinh_yeu: 'Yêu', tho_san: 'Săn', dat_gau: 'Gấu', hiep_si: 'Kiếm', tien_tri: 'Tri', bao_ve: 'Vệ', chi_em: 'Chị em', tap_su: 'Tập' }; // bàn chật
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
function veBuoc(v) { // đang ở đâu: ban đêm là hàng lá nhỏ theo thứ tự gọi, ban ngày là năm hình
  const c = v.chung, hinh = (x) => `<img src="img/${x}.webp" alt="">`;
  if (c.pha === 'goi') {
    const ds = v.lich, i = v.viTri, toiDa = 9, dau = Math.max(0, Math.min(i - 3, ds.length - toiDa)), cuoi = Math.min(ds.length, dau + toiDa);
    return `<ol class="d-buoc" aria-label="Thứ tự gọi trong đêm">${dau ? `<li class="con">+${dau}</li>` : ''}${ds.slice(dau, cuoi).map((m, q) => { const k = q + dau, tin = m.startsWith('tin_'); return `<li class="${k < i ? 'xong' : k === i ? 'day' : ''}"${k === i ? ' aria-current="step"' : ''} aria-label="${tenGoi(m)}">${tin ? `<span class="tin">${net('xem')}</span>` : hinh('be_' + tenHinh(GOI_THEO_VAI[m][0]))}</li>`; }).join('')}${cuoi < ds.length ? `<li class="con">+${ds.length - cuoi}</li>` : ''}</ol>`;
  }
  if (['gioi_thieu', 'chia_bai', 'nham_mat', 'ket_thuc'].includes(c.pha)) return '';
  const o = { mo_mat: 'bao_tin', lat_phieu: 'bieu_quyet', lat_phieu_lai: 'bieu_quyet_lai', xu: 'bieu_quyet_lai', xu_them: 'bieu_quyet', bau_truong: 'ban_bac', bao_chuc: 'ban_bac' }[c.pha] ?? c.pha, i = daysBuoc.indexOf(o); if (i < 0) return '';
  return `<ol class="d-buoc bangngay">${[['ga', 'Tin sáng'], ['dt_d_noi', 'Bàn bạc'], ['be_phieu', 'Bỏ phiếu'], ['huong', 'Biện hộ'], ['be_treo', 'Phiếu lại']].map(([h, x], k) => `<li class="${k < i ? 'xong' : k === i ? 'day' : ''}"${k === i ? ' aria-current="step"' : ''}>${hinh(h)}${x}</li>`).join('')}</ol>`;
}
const NHAN = { xong: ['lam2', 'Xong'], tre: ['nho', 'Nhắc'] };
function veSoTay(v, t, kin) {
  const c = v.chung, h = [veBuoc(v)];
  const cau = t.doc.map((d) => {
    if (d.khi === 'lan_luot') return `<li class="vai"><img src="${anh(d.vai)}" alt=""><p>${d.chu}</p></li>`;
    if (d.khi === 'ngay') return `<li class="chinh${t.vai ? ' cohinh' : ''}">${t.vai ? `<img src="${anh(t.vai)}" alt="Lá ${VAI[t.vai].ten}">` : ''}<p>${d.chu}</p></li>`;
    const toi = d.luc !== null && luc >= d.luc, [hinh, nhan] = d.khi === 'gio' ? ['dongho', phut(Math.round((c.hetGio - d.luc) / 1000))] : NHAN[d.khi];
    const tre = d.khi === 'tre' && toi && !t.san, sang = tre || (d.khi === 'gio' && toi && luc < d.luc + 12000) || (d.khi === 'xong' && (t.san || X.pha === 'mo_mat'));
    return `<li class="phu${sang ? ' sang' : ''}${d.khi === 'tre' ? ' tre' : ''}"><small>${net(hinh)}${nhan}</small><p>${d.chu}</p></li>`;
  });
  if (cau.length) h.push(`<div class="d-doc"><ul>${cau.join('')}</ul></div>`);
  if (t.lam.length) h.push(`<ul class="d-lam">${t.lam.map((x) => `<li>${net('lam2')}<p>${x}</p></li>`).join('')}</ul>`);
  const hang = t.hang.filter((x) => x.viec.length || x.ketQua);
  if (hang.length && !kin) h.push(`<ul class="d-hang">${hang.map((x) => `<li><span class="ai">${matGhe(x.ai)}${v.ghe[x.ai].ten}</span><div class="viec">${x.viec.map((y) => {
    const moi = v.ghe[x.ai].tay.find((q) => q.la === y.la && q.o === y.o), khoa = !moi.duocChon.length && !moi.choKhong, nguoi = typeof y.muc === 'number' && !['doi', 'he', 'chon_phe', 'phan'].includes(y.la);
    return `<button type="button" class="${y.muc === null ? 'trong' : ''}" ${khoa ? 'disabled' : `data-thay="${x.ai},${y.la},${y.o}"`}>${nguoi ? matGhe(y.muc) : net(y.la)}<span>${y.chu}</span></button>`; }).join('')}${x.ketQua ? `<em>${x.ketQua}</em>` : ''}</div></li>`).join('')}</ul>`);
  const nhac = t.nhac.filter((x) => !kin || !x.kin), che = t.nhac.length - nhac.length + (kin ? hang.length : 0);
  if (nhac.length || che) h.push(`<ul class="d-nhac">${nhac.map((x) => `<li class="${x.gap ? 'gap' : ''}">${net(x.gap ? 'gap' : x.kin ? 'kin' : 'nho')}<p>${x.chu}</p></li>`).join('')}${che ? `<li class="che">${net('kin')}<p>Có ${che} điều chỉ bạn được biết. Giữ nút con mắt để xem.</p></li>` : ''}</ul>`);
  if (X.pha === 'ket_thuc') h.push(veSo(v, false, true));
  if (['ban_bac', 'bien_ho'].includes(X.pha) && noiDay.length) h.push(`<div class="d-noi"><small>Cả bàn đang nói (máy đóng)</small>${noiDay.map((x) => `<p>${matGhe(x.ai)}<span><b>${TEN[x.ai]}</b> ${x.chu}</span></p>`).join('')}</div>`);
  return h.join('');
}
function veThay(v) { // người chơi chỉ tay, người dẫn đặt lá giúp
  const l = v.ghe[thay.ai].tay.find((x) => x.la === thay.la && x.o === thay.o); if (!l) { thay = null; return veSoTay(v, soTay(v, luc), false); }
  const nut = (m, chu, chon, hinh = '') => `<button type="button" data-chon="${m}" class="${chon ? 'chon' : ''}${hinh ? '' : ' go'}" aria-pressed="${!!chon}">${hinh}<span>${chu}</span></button>`;
  const ds = l.la === 'doi' ? l.duocChon.map((m) => nut(m, VAI[v.laDu[m]].ten, l.muc === m, `<img src="${anh(v.laDu[m])}" alt="">`)) : l.la === 'he' ? [nut(0, 'Hé mắt', l.muc === 0)] : l.la === 'chon_phe' ? [nut(0, 'Ở với làng', l.muc === 0), nut(1, 'Theo bầy', l.muc === 1)] : l.la === 'phan' ? [nut(1, 'Xử hai lượt', l.muc === 1)] : l.duocChon.map((m) => nut(m, v.ghe[m].ten, l.muc === m, matGhe(m)));
  return `<div class="d-chonthay"><h3>Chọn thay ${v.ghe[thay.ai].ten}</h3><p>${TEN_LA[l.la]}: người chơi chỉ ai thì bấm tên người đó.${l.thaLaXong ? ' Bấm là chốt, không đổi được.' : ''}</p><div>${ds.join('')}${l.choKhong ? nut('khong', 'Thôi', l.muc === 'khong') : ''}</div><button type="button" class="nutto phu" data-huy>Quay lại</button></div>`;
}
function veSo(v, kin, xuoi = false) { // đang chơi thì chuyện mới nằm trên, hết ván thì kể từ đêm 1
  const so = xuoi ? soGhi(v) : soGhi(v).slice().reverse();
  if (!so.length) return '<p class="d-rong">Chưa có đêm nào. Sổ tự ghi khi ván chạy.</p>';
  return (kin ? `<p class="d-che">${net('kin')} Đang che những dòng chỉ bạn được biết.</p>` : '') + so.map((c) => { const d = c.dong.filter((x) => !kin || !x.kin); return `<section class="d-chuong"><h3><img src="img/${c.ten.startsWith('Đêm') ? 'dt_trang' : 'dt_mat_troi'}.webp" alt="">${c.ten}</h3>${d.length ? `<ul>${d.map((x) => `<li class="${x.kin ? 'rieng' : ''}">${x.chu}</li>`).join('')}</ul>` : '<p class="d-rong">Chưa có gì ghi được.</p>'}</section>`; }).join('');
}
function veLaDan(v, kin) {
  return `<ul class="d-la">${[...new Set(v.chung.boVai)].map((x) => { const ai = v.ghe.filter((g) => g.vai === x), k = v.chung.boVai.filter((y) => y === x).length;
    return `<li><img src="${anh(x)}" alt=""><div><h3>${VAI[x].ten}${k > 1 ? ` ×${k}` : ''}</h3>${kin ? '' : `<div class="cam">${ai.length ? ai.map((g) => { const t = `<span>${matGhe(g.so)}${g.ten}</span>`; return g.song ? t : `<s>${t}</s>`; }).join('') : 'Không ai cầm'}</div>`}<p>${VAI[x].chieu}</p><p class="mo">${THANG_KHI[VAI[x].phe]}</p></div></li>`; }).join('')}</ul>`;
}

function veBanDan(v, t, kin) {
  const n = v.ghe.length, W = dBan.clientWidth, H = dBan.clientHeight; if (!W || !H || keoGhe) return;
  const { d, cho: c0 } = choNgoi(n, W, H - 8, { chan: 38, toiDa: W > 560 ? 96 : 68, giua: 150 }), c = v.chung, lat = X.pha.startsWith('lat_phieu') ? v.nhatKy.filter((e) => e.loai === 'lat_phieu').pop() : null;
  const cho2 = []; vongRieng().forEach((g, k) => { cho2[g] = c0[k]; }); cho = cho2; // người dẫn cũng tự kéo cho đúng chỗ ngồi thật
  const ten = [], u = lat ? lat.dem : {};
  const muiTen = (a, b, lop, i = 0) => { if (a === b) return; const [x, y] = cho2[a], [p, q] = cho2[b], k = Math.hypot(p - x, q - y) || 1, g = (d / 2 + 5) / k; ten.push(`<path pathLength="1" class="${lop}" style="animation-delay:${i * 50}ms" d="M${x + (p - x) * g} ${y + (q - y) * g}L${p - (p - x) * g} ${q - (q - y) * g}"/><circle class="${lop}" cx="${p - (p - x) * g}" cy="${q - (q - y) * g}" r="4"/>`); };
  if (lat) Object.entries(lat.phieu).forEach(([a, m], i) => typeof m === 'number' && muiTen(+a, m, 'phieu', i));
  else if (!kin) for (const g of v.ghe) for (const l of g.tay) if (typeof l.muc === 'number' && !LA_GIUA.includes(l.la)) muiTen(g.so, l.muc, ['can', 'can_soi', 'doc', 'ban', 'to', 'xu', 'nguyen', 'can_them'].includes(l.la) ? 'phieu' : 'lanh');
  const th = tinhHinh(v), gon = tenGon(v.ghe, cho2, W, W > 560 ? 15 : 13);
  dat1(dBan, `<svg class="phieu d-ten2">${ten.join('')}</svg>` + v.ghe.map((g) => {
    const lop = ['ng', g.song ? '' : 'chet', cho2[g.so][0] < d / 2 + 26 ? 'mept' : cho2[g.so][0] > W - d / 2 - 26 ? 'mepp' : '', c.biCao.includes(g.so) ? 'cao' : '', !kin && g.thuc && !t.cheKin ? 'bay' : '', !kin && g.laSoi ? 'soi' : ''].join(' ');
    const dau = [g.truongLang ? 'bau' : '', ...(kin ? [] : [g.doi ? 'duyen' : '', g.me ? 'me' : '', g.hoaSoi ? 'can' : '']), c.camNoi === g.so ? 'cam' : ''].filter(Boolean);
    return `<div class="${lop}" data-so="${g.so}" style="left:${cho2[g.so][0]}px;top:${cho2[g.so][1]}px"><i style="${matHinh(hinhGhe(g.so))}">${kin ? '' : `<span class="vaiimg" style="background-image:url(img/la_${tenHinh(g.vai)}.webp)"></span>`}</i>${u[g.so] ? `<u>${u[g.so]}</u>` : ''}${dau.map((x) => `<b class="the">${net(x)}</b>`).join('')}<span style="width:${gon[g.so][1]}px;margin-left:calc((var(--d) - ${gon[g.so][1]}px)/2)">${gon[g.so][0]}</span>${kin ? (g.matPhieu ? '<small>Hết phiếu</small>' : '') : `<small>${tenNgan(g.vai, n > 16 && W < 380)}</small>`}</div>`;
  }).join('') + `<div class="giua d-giua" style="width:${Math.max(110, W - 2 * d - 60)}px"><div class="hai"><p><strong>${th.con}</strong>còn sống</p>${kin ? '' : `<p class="soi"><strong>${th.soi}</strong>phe Sói</p>`}</div>${!kin && th.chu ? `<p class="chu">${th.chu}</p>` : ''}</div>`);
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
batKeoGhe(dBan, () => { dBan.__h = null; veDan(); });


/* ---------- màn hình lớn và tiếng làng ---------- */
// Diễn đúng ván đang chơi bằng bộ vẽ của docs/de_xuat/san_khau (gói thành lang.js). Chỉ đọc chungCua() tức phần cả làng được biết,
// nên không cảnh nào mách vai: vai nào có trong bộ thì đêm nào cũng chiếu, phim không có mặt người chơi, không có mục tiêu.
// Máy phát tiếng mà không chiếu (điện thoại giữa bàn) thì chỉ tính cảnh để lấy tiếng, không tải hình.
manLon = (() => {
  const khung = $('#chung .hinh'), cv = $('canvas', khung), oNap = $('.sk-nap', khung), oPhim = $('.sk-phim', khung), oTen = $('.sk-ten', khung), oChu = $('.sk-chu', khung);
  let T = 0, truoc = 0, dangTai = null, coHinh = false, tiLe = 0, canh = null, khoa = '', daKeu = new Set(), nhacGiu = '', ys = [], imLang = false, vaoLang = new Map(), daNap = new Set(), gM = 0;
  const hien = () => cv.offsetParent !== null && !document.hidden, nghe = () => laLoa() && (!phong || phong.laChinh()) && !!amThanh && !laDan() && (!!X || !!phong);
  const taiMa = () => (dangTai ??= new Promise((ok) => { const e = document.createElement('script'); e.src = 'lang.js?a748b46edc'; e.onload = ok; e.onerror = () => { dangTai = null; e.remove(); }; document.head.append(e); }));
  let dangHinh = false; const choLen = []; // hình đã tải, chờ đưa lên card đồ hoạ mỗi khung một hình, để lúc diễn không bị khựng
  function taiHinh() { // hình của làng tải một lần, chỉ ở máy có màn lớn
    if (dangHinh) return; dangHinh = true; coLai(); SK.gan(cv);
    SK.nap((k) => { tiLe = k; oNap.textContent = `Đang dựng làng ${Math.round(k * 100)}%`; }).then(() => SK.napThem(['la_sau'])).then(() => document.fonts?.load('400 40px "Alfa Slab One"', 'Đỗ').catch(() => 0)).then(() => {
      for (const [n, h] of Object.entries(SK.HINH)) if (!/^(nguoi|kh_|la_|be_)/.test(n)) choLen.push(h); const tong = choLen.length || 1;
      const len = () => { const t0 = performance.now(); while (choLen.length && performance.now() - t0 < 9) SK.but().nap(choLen.shift()); if (choLen.length) { oNap.textContent = `Đang thắp đèn ${Math.round((1 - choLen.length / tong) * 100)}%`; requestAnimationFrame(len); } else { coHinh = true; oNap.hidden = true; nhipDat(); } }; len();
    });
  }
  const napThem = (ds) => { const moi1 = ds.filter((d) => !daNap.has(d)); moi1.forEach((d) => daNap.add(d)); if (moi1.length) SK.napThem(moi1).then(() => { moi1.forEach((d) => { if (SK.HINH[d]) choLen.push(SK.HINH[d]); }); }); };
  function napBo() { // lá và khung hình của bộ bài ván này, cùng mặt của những người đang ngồi bàn
    const vai = [...new Set(X.boVai)].map(tenHinh); napThem(vai.flatMap((v) => ['la_' + v, 'be_' + v]).concat(vai.filter((v) => v !== 'dan_lang').map((v) => 'kh_' + v)));
    X.ban.forEach((g) => { for (const n of [`nguoi${hinhGhe(g.so)}`, `nguoi${hinhGhe(g.so)}_so`]) if (SK.HINH[n]) choLen.push(SK.HINH[n]); });
    PHIM.sanSang(vai);
  }

  /* --- nhịp khung hình: Tự động, 30 hay 60 khung mỗi giây. Vẽ cách đều nhau, máy yếu thì vẽ nhỏ lại trước, rồi mới xuống 30 --- */
  const BAC = { tu: [[60, 1920], [60, 1536], [60, 1280], [30, 1536], [30, 1280], [30, 960]], 30: [[30, 1920], [30, 1536], [30, 1280], [30, 960]], 60: [[60, 1920], [60, 1536], [60, 1280], [60, 960]] };
  let kieu = 'tu', bac = 0, hz = 60, cach = 1, dem1 = 0, veLuc = 0, chamLien = 0, boQua = 0; const rafs = [], ves = [];
  try { const k = localStorage.getItem('msoi_khung'); if (BAC[k]) kieu = k; bac = Math.min(BAC[kieu].length - 1, Math.max(0, (+localStorage.getItem('msoi_bac_' + kieu) || 0) - 1)); } catch { /* máy không cho nhớ */ }
  const coLai = () => { const lon = Math.min(1920, Math.max(960, Math.round((cv.clientWidth || 1280) * devicePixelRatio / 64) * 64)), w = Math.min(lon, BAC[kieu][bac][1]), h = Math.round(w * 9 / 16); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  const nhipDat = (nghi = 40) => { cach = Math.max(1, Math.floor(hz / BAC[kieu][bac][0] + .1)); ves.length = 0; chamLien = 0; boQua = nghi; };
  function datKhung(k) { kieu = BAC[k] ? k : 'tu'; bac = 0; try { localStorage.setItem('msoi_khung', kieu); localStorage.removeItem('msoi_bac_' + kieu); } catch { /* không nhớ được cũng chạy */ } coLai(); nhipDat(); }
  /** Khung hình này có tới lượt vẽ không. Đồng thời đo xem máy theo kịp nhịp đã chọn không. */
  function toiLuot(now) {
    const r = now - rafs.t; rafs.t = now; if (r > 2 && r < 60) { rafs.push(r); if (rafs.length >= 90) { const x = rafs.slice().sort((a, b) => a - b)[18], h2 = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240].reduce((a, b) => (Math.abs(1000 / b - x) < Math.abs(1000 / a - x) ? b : a)); rafs.length = 0; if (h2 !== hz) { hz = h2; nhipDat(); } } }
    if (++dem1 % cach) return false; if (!coHinh) return true;
    const v = now - veLuc; veLuc = now; if (boQua > 0) { boQua--; return true; } if (v < 250 && dang) ves.push(v);
    if (ves.length >= 30) {
      const x = ves.sort((a, b) => a - b).slice(0, 26), tb = x.reduce((a, b) => a + b, 0) / x.length, can = 1000 * cach / hz, nang = tb > can * 1.7; ves.length = 0; chamLien = tb > can * 1.22 ? chamLien + 1 : 0;
      if ((nang || chamLien >= 2) && bac < BAC[kieu].length - 1) { // đuối nhiều thì hạ hai bậc một lần, đuối ít thì từng bậc; bậc nào không làm hình nhỏ đi hay nhịp thưa ra thì bỏ qua
        const w = cv.width, n0 = BAC[kieu][bac][0]; if (nang && bac < BAC[kieu].length - 2) bac++; do bac++; while (bac < BAC[kieu].length - 1 && BAC[kieu][bac][1] >= w && BAC[kieu][bac][0] === n0);
        try { localStorage.setItem('msoi_bac_' + kieu, bac); } catch { /* lần sau đo lại */ } coLai(); nhipDat(12);
      }
    }
    return true;
  }
  /** Giờ của ván theo từng khung hình. `luc` chỉ nhích mười lần mỗi giây, lấy thẳng nó thì hình giật; giờ mạng thì nhảy nhỏ, nên trôi dần về cho êm. */
  function gioKhung(now, d) {
    const that = !dang ? luc : phong ? phong.gio(now) : luc + Math.min(now - moc, 400), le = that - gM - d * 1000;
    if (!dang || Math.abs(le) > 400) gM = that; else gM += d * 1000 + Math.max(-d * 500, Math.min(d * 500, le * .08)); return gM;
  }

  /* --- phim cắt cảnh: một thẻ video nằm trên khung vẽ. TV chỉ chạy nổi một phim một lúc, nên chỉ có một thẻ, và phim không đi qua khung vẽ --- */
  const PHIM = (() => {
    const co = new Set(window.PHIM_VAI ?? []), kho = {}, hang = []; let dangTai1 = false, dangLa = '', chay = false, lenLuc = 0, hong = new Set(), bangThang = false, daBao = '', daAn = false;
    oPhim.muted = true; oPhim.playsInline = true; oPhim.setAttribute('playsinline', ''); oPhim.setAttribute('webkit-playsinline', ''); oPhim.disablePictureInPicture = true;
    const duong = (v) => (bangThang || !kho[v] ? `phim/${v}.mp4` : kho[v]);
    async function tai() { if (dangTai1 || !hang.length) return; dangTai1 = true; const v = hang.shift(); try { const r = await fetch(`phim/${v}.mp4`); if (!r.ok) throw r.status; kho[v] = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })); } catch { /* lúc chiếu thì mở thẳng từ mạng */ } dangTai1 = false; tai(); }
    function dat(v) { if (dangLa === v) return; dangLa = v; chay = false; lenLuc = 0; oPhim.src = duong(v); oPhim.load(); }
    oPhim.addEventListener('error', () => { const v = dangLa; if (!v) return; if (!bangThang && kho[v]) { bangThang = true; dangLa = ''; dat(v); } else hong.add(v); }); // TV không mở được phim đã tải sẵn thì mở thẳng từ mạng
    return {
      co: (v) => co.has(v) && !hong.has(v), sanSang(ds) { for (const v of ds) if (co.has(v) && !(v in kho) && !hang.includes(v)) { kho[v] = ''; hang.push(v); } tai(); }, chuanBi(v) { if (this.co(v)) dat(v); },
      /** Mỗi khung hình: S.clip.phim là phim cần hiện, .t là giây của phim. Trả về độ hiện thật để biết khung vẽ có bị che kín không. */
      theo(S, now) {
        const c = S.clip, v = c?.phim; if (!v || !this.co(v)) { if (dangLa && chay) { oPhim.pause(); chay = false; } if (oPhim.style.opacity !== '0') oPhim.style.opacity = '0'; daAn = true; return 0; }
        dat(v); const dai = oPhim.duration || 9; // chiếu lại đúng phim vừa xong (Thẩm phán đêm rồi ngày, kể lại cuối ván) thì phải tua về, không thì đứng ở khung cuối
        if ((daAn || (chay && oPhim.currentTime - c.t > 1.5)) && oPhim.currentTime > .3 && oPhim.currentTime - c.t > .5) { oPhim.pause(); chay = false; lenLuc = 0; try { oPhim.currentTime = Math.max(0, c.t); } catch { /* chưa tua được */ } } daAn = false;
        if (c.t >= 0 && c.t < dai - .1 && !chay && dang && oPhim.readyState >= 2) { chay = true; if (c.t - oPhim.currentTime > 1) try { oPhim.currentTime = c.t; } catch { /* phim chưa tua được thì chạy từ đầu */ } oPhim.play()?.catch?.(() => { chay = false; }); }
        if (!dang && !oPhim.paused) { oPhim.pause(); chay = false; }
        const daChay = oPhim.readyState >= 2 && oPhim.currentTime > .03; if (daChay && !lenLuc) lenLuc = now; const mo = daChay ? Math.min(1, (now - lenLuc) / 260) * c.al : 0; const chu = mo.toFixed(2); if (oPhim.style.opacity !== chu) oPhim.style.opacity = chu; if (daBao !== v && mo > .9) daBao = v; return mo;
      }, dang: () => ({ dangLa, chay, t: oPhim.currentTime, hong: [...hong], bangThang, daBao }),
    };
  })();
  /** Chiêu cả làng cùng thấy giữa ban ngày: có phim thì chạy phim, chưa có thì phóng chậm khung hình chính trong `tinh` giây. */
  function phimNgay(v, tinh, D) {
    const co = PHIM.co(v), b = .5, het = Math.min(co ? b + 9.1 : tinh, D); if (co) PHIM.chuanBi(v);
    return { co, het, am: co ? [[b, 'phim_' + v, .9]] : [], clip: (t) => ({ anh: 'kh_' + v, k: co ? 0 : t / (tinh + .4), al: doan(t, .1, .7) * (1 - doan(t, het - .8, het)), lac: co ? 0 : 1, phim: co ? v : null, t: t - b }) };
  }
  /** Một khúc của phim, từ giây `tu`, chiếu từ giây `b` tới giây `het` của cảnh. Dùng khi cảnh ngắn hơn phim. */
  function khucPhim(v, tu, b, het, to = .9) {
    const co = PHIM.co(v); if (co) PHIM.chuanBi(v);
    return { co, am: co ? [[b, 'phim_' + v, to, 1, tu]] : [], clip: (t) => (co && t > b - .05 && t < het ? { anh: 'kh_' + v, k: 0, al: doan(t, b, b + .45) * (1 - doan(t, het - .6, het)), lac: 0, phim: v, t: t - b + tu } : null) };
  }
  /** Chữ dẫn và bảng tên cảnh nằm trên cả phim, nên là chữ của trang chứ không vẽ trong khung. */
  function chuNgoai(S) {
    const a = S.chu || '', b = S.clip && S.tieuDe ? S.tieuDe : ''; if (oChu.dataset.h !== a) { oChu.dataset.h = a; oChu.textContent = a; oChu.hidden = !a; } if (oTen.dataset.h !== b) { oTen.dataset.h = b; oTen.textContent = b; oTen.hidden = !b; } S.chuNgoai = true; if (b) S.tieuDe = null; veDaiSo(!a);
  }
  /* Dải dưới màn lúc bàn bạc: ván có những lá gì, ai đã chết, hôm trước ai bỏ phiếu cho ai. Toàn điều cả làng đã biết. Có lời dẫn thì nhường chỗ cho chữ. */
  const oDai = $('.sk-so', khung); let trangDai = [], khoaDai = '';
  function taoDai() {
    const chia = (ds, n) => { const k = Math.ceil(ds.length / n) || 1, m = Math.ceil(ds.length / k); return Array.from({ length: k }, (_, i) => ds.slice(i * m, i * m + m)); }, mat = (g) => `<i class="mat" style="${matHinh(hinhGhe(g))}"></i>`;
    const la = chia(demBo(X.boVai).filter(([, n]) => n > 0), 9).map((ds) => ['Ván này có', ds.map(([v, n]) => `<li><img src="${anh(v)}" alt=""><span>${VAI[v].ten}${n > 1 ? `<em>${n}&nbsp;lá</em>` : ''}</span></li>`)]);
    const chet = soChet().flatMap((x) => x.ai.map((a) => [x.ngay, a])), daChet = chet.length ? chia(chet, 6).map((ds) => ['Đã chết', ds.map(([l, a]) => `<li>${mat(a.g)}<span>${TEN[a.g]}<em>${a.vai ? VAI[a.vai].ten : a.vi === 'chết trong đêm' ? `chết đêm ${l}` : `${a.vi} ngày ${l}`}</em></span></li>`)]) : [];
    const p = soPhieu().find((x) => x.luot === 1), phieu = p?.nguoi.length ? chia(p.nguoi, 4).map((ds) => [`Phiếu ngày ${p.luc.match(/\d+/)[0]}`, ds.map((a) => `<li>${mat(a.g)}<span>${TEN[a.g]}, ${a.so} phiếu<em>${tenDs(a.ai)}</em></span></li>`)]) : [];
    return [...la, ...daChet, ...phieu].map(([t, ds]) => `<b>${t}</b><ul>${ds.join('')}</ul>`);
  }
  function veDaiSo(trong) {
    const t = X?.pha === 'ban_bac' ? (gM - X.batDau) / 1000 : -1, hien = t > 1.5 && trong && con() > 12; if (t < 0) { if (khoaDai) { khoaDai = ''; oDai.classList.remove('hien'); } return; }
    const k = [X.batDau, X.maVan].join(); if (!khoaDai.startsWith(k)) { trangDai = taoDai(); khoaDai = k; } const i = Math.floor(t / 13) % trangDai.length, moi = `${k}|${i}`, doi = t % 13; // mỗi trang 13 giây, đủ để đọc hết từ xa
    if (khoaDai !== moi) { khoaDai = moi; oDai.innerHTML = trangDai[i]; } oDai.classList.toggle('hien', hien && doi > .5 && doi < 12.6);
  }

  /* --- ghế nào nhà nào: đi một vòng làng theo chiều kim đồng hồ đúng như đi một vòng bàn --- */
  let N = 6, trai = 3, viTri = null; const nc = (g0) => { const g = viTri ? viTri[g0] : g0; return g < trai ? trai - 1 - g : g; }; // viTri: ghế này đứng thứ mấy quanh bàn
  let vongCu = ''; const gonTen = (ds) => { const vua = ds.length > 12 ? 10 : 13, moi1 = ds.map((t) => { const a = rutTen(t), b = a.filter((x) => x.length <= vua); return b.length ? b : [a.at(-1).slice(0, vua)]; }); return moi1.map((a, i) => a.find((x) => !moi1.some((b, j) => j !== i && b.includes(x))) ?? a[0]); }; // bảng tên trên mái nhà chỉ chứa được chừng đó chữ
  function datNguoi(ds, vong = null) { // [{ten, hinh}] theo ghế
    viTri = vong?.length ? ds.map((_, g) => vong.indexOf(g)) : null; vongCu = vong?.join() ?? ''; N = Math.max(6, ds.length); trai = Math.ceil(N / 2); const ten = gonTen(ds.map((x) => x.ten)); SK.TENGHE = Array(N).fill(''); ds.forEach((x, i) => { SK.TENGHE[nc(i)] = ten[i]; SK.GHE[nc(i)] = x.hinh || i + 1; });
  }

  /* --- phần chung của mọi cảnh --- */
  const { kep, doan, em, mix, bam } = { kep: (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), doan: (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), em: (k) => k * k * (3 - 2 * k), mix: (a, b, k) => a + (b - a) * k, bam: (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); } };
  const con = () => Math.max(0, (X.hetGio - gM) / 1000), dongHo = () => { const g = Math.ceil(con()); return `${Math.floor(g / 60)}:${String(g % 60).padStart(2, '0')}`; };
  const cuoi = (l) => X.nhatKy.filter((e) => e.loai === l).pop();
  const loe = (S) => { const q = (T * .37) % 5.3; if (q < .4) S.chop = (1 - q / .4) * (.55 + .45 * Math.sin(q * 60)); };
  function demToi(S, t, r) { // đêm: càng về sau càng tối, càng dữ
    S.L = [2, 2.35, 2.95][r - 1]; S.trang = .26 + Math.min(.3, t * .004); S.gio = [.45, .95, 2][r - 1]; S.suong = [.3, .5, .55][r - 1]; S.trangDo = r === 3 ? 1 : 0;
    if (X.troi === 'mua') { S.mua = [.55, .8, 1][r - 1]; S.gio += .5; } else if (X.troi === 'tuyet') S.tuyet = [.7, 1, 1][r - 1]; else if (X.troi === 'suong') S.suong = .95; else if (X.troi === 'trang') { S.trang = .32; S.suong *= .5; }
    if (r === 3) { if (X.troi !== 'tuyet') S.mua = Math.max(S.mua, .55); loe(S); }
  }
  function ngaySang(S, L, r) { // ngày: làng vơi dần thì trời cũng xấu dần
    S.L = L + [0, .22, .45][r - 1]; S.suong = [.08, .28, .5][r - 1]; S.gio = [.3, .8, 1.5][r - 1]; if (r === 3) { S.mua = .35; loe(S); } if (X.troi === 'tuyet') S.tuyet = .35;
  }
  const ngoiXuong = (S, ds) => ds.forEach((g) => { const i = nc(g); S.chet[i] = S.nga[i] = 1; S.nguoi[i].al = 0; S.cua[i] = 0; });
  const songGhe = (chet) => X.ban.map((g) => g.so).filter((g) => !chet.has(g));
  function toY(S) { for (const b of ys) { const q = (T - b.t) / 1.9; if (q < 0 || q > 1) continue; const i = nc(b.g), p = S.nguoi[i]; if (p.al < .5) continue; S.bong.push({ i, k: q, loai: { soc: 0, hoi: 1, noi: 2, nghi: 3 }[b.l] }); p.nay = Math.max(p.nay, Math.abs(Math.sin(q * 11)) * .7); if (b.d !== null && b.d !== undefined && S.nguoi[nc(b.d)]?.al > .5) { S.nguoi[nc(b.d)].so = 1; S.bong.push({ i: nc(b.d), k: q, loai: 0 }); } } }
  const cho1 = (S, g, x, y, s, k) => { const i = nc(g), h = S.nha[i], p = S.nguoi[i]; p.x = mix(h.cx, x, k); p.y = mix(h.cy, y, k) - Math.sin(k * Math.PI) * 60; p.s = mix(h.ns, s, k); p.giua = k > 0 ? 1 : 0; return p; };
  const LECH = [0, -1, 1, -2, 2, -3, 3];
  const phuChu = (S) => { const ma = dangNoi; if (ma?.startsWith('ng_')) { const g = X?.ban.find((x) => 'ng_' + x.nghe === ma); S.chu = g ? `${g.ten}, ${KHO[ma].replace('.', '').toLowerCase()}.` : KHO[ma]; } else if (ma) S.chu = KHO[ma]; else if (X?.pha === 'chia_bai' && X.chuaMo?.length && X.chuaMo.length < X.ban.length) S.chu = X.chuaMo.length <= 5 ? `Còn chờ ${X.chuaMo.map((g) => TEN[g]).join(', ')} mở lá.` : `Còn ${X.chuaMo.length} người chưa mở lá.`; else if (X?.pha === 'bieu_quyet_lai') S.chu = 'Không chọn thì tính là tha.'; else { const b = ys.at(-1); if (b?.chu && T - b.t < 5) S.chu = `${TEN[b.g]}: ${b.chu}`; } };

  /** Cảnh của khúc đang chơi. chay(t, S) đặt mọi thứ trong khung theo giây t kể từ đầu khúc. */
  function dung() {
    if (!X) return canhCho();
    const p = X.pha, r = ronGiu, D = (X.hetGio - X.batDau) / 1000, moiChet = p === 'bao_tin' ? cuoi('sang')?.chet ?? [] : p === 'bao_ban' ? cuoi('tho_san_ban')?.chet ?? [] : p === 'xu' ? cuoi('xu')?.chet ?? [] : [];
    const chet = new Set(X.ban.filter((g) => !g.song).map((g) => g.so)), cu = [...chet].filter((g) => !moiChet.includes(g)), song = songGhe(chet);
    const sanNgay = (S, L) => { ngaySang(S, L, r); ngoiXuong(S, cu); song.forEach((g) => { S.cua[nc(g)] = 1; }); }, bien = (chu) => (S) => { S.tieuDe = chu; };
    const nhacDem = r === 3 ? ['khuya', .6] : ['dem', .5];
    switch (p) {
      case 'gioi_thieu': { const vai = X.gioiThieu ?? [...new Set(X.boVai)], dau = X.daQuen ? GIOI_THIEU_TIEP : 9, moi1 = (D - dau) / vai.length; return { nhac: ['chieu', .3], am: [[.02, 'trong_ba', .45]], chay(t, S) {
        S.L = 1.25; S.matTroi = .97; S.gio = .4; S.suong = .15; S.nha.forEach((h, i) => { S.den[i] = .7; S.cua[i] = 1; });
        S.nguoi.forEach((q, i) => { q.nay = t < 6 ? Math.max(0, Math.sin(t * 5 - i * .7)) * .35 * doan(t, .4, 1) : 0; }); if (t < dau - .4) S.tieuDe = X.daQuen ? 'Lá mới ván này' : 'Ma Sói'; const i = Math.floor((t - dau) / moi1); if (i >= 0 && i < vai.length) { const q = (t - dau) - i * moi1; S.laGiua = { v: tenHinh(vai[i]), k: doan(q, .05, .7) * (1 - doan(q, moi1 - .3, moi1)), ten: VAI[vai[i]].ten }; } } }; }
      case 'chia_bai': return { nhac: nhacDem, am: X.ban.map((g, j) => [.5 + j * .17, 'lat', .5, .9 + bam(j) * .3]), chay(t, S) { S.L = mix(1.25, 1.7, doan(t, 0, 20)); S.trang = .1; S.gio = .5; S.suong = .25; S.nha.forEach((h, i) => { S.den[i] = .8; S.cua[i] = 1; });
        S.laBay = X.ban.map((g, j) => ({ i: nc(g.so), k: doan(t, .5 + j * .17, 1.25 + j * .17) })); S.tieuDe = 'Chia bài'; } };
      case 'nham_mat': return { nhac: ['chieu', .4], am: [[.02, 'trong_ba', .5], [D - 2.6, 'mo_canh', .55], [D - 1.4, 'cho', .35]], chay(t, S) {
        const S2 = { ...S, suong: 0 }; demToi(S2, 0, r); const k = em(doan(t, 0, 8)); S.L = mix(1.15, S2.L, k); S.matTroi = mix(.86, 1.12, doan(t, 0, 6)); S.trang = doan(t, 5, 10) * .28; S.trangDo = S2.trangDo * doan(t, 6, 9); S.gio = mix(.4, S2.gio, k); S.suong = mix(.1, S2.suong, k); S.mua = (S2.mua || 0) * doan(t, 5, 9); S.tuyet = (S2.tuyet || 0) * doan(t, 4, 8); ngoiXuong(S, cu);
        song.forEach((g) => { const i = nc(g), h = S.nha[i], q = S.nguoi[i], b = .8 + bam(i) * 2.8, w = em(doan(t, b, b + 2.1)); q.x = mix(h.cx, h.mx, w); q.y = mix(h.cy, h.my, w); q.s = mix(h.ns, h.cs, w); q.al = 1 - doan(t, b + 1.95, b + 2.15); q.nay = w > 0 && w < 1 ? Math.abs(Math.sin((t - b) * 9)) : 0; q.nghieng = w > 0 && w < 1 ? Math.sin((t - b) * 9) * .09 : 0;
          S.cua[i] = doan(t, b + 1.1, b + 1.4) * (1 - doan(t, b + 2.2, b + 2.45)); const tat = 6.6 + bam(i + 40) * 2.6; S.den[i] = doan(t, 1.6 + bam(i + 9) * 2, 2.6 + bam(i + 9) * 2) * (1 - doan(t, tat, tat + .25)); }); if (t < 5) S.tieuDe = `Đêm ${X.dem}`; } };
      case 'goi': {
        if (LA_TIN_MAN.has(X.goi)) return { nhac: nhacDem, am: [[.5, 'mo', .5]], chay(t, S) { demToi(S, t, r); S.L = Math.min(S.L, 2.2); ngoiXuong(S, cu); song.forEach((g) => { const i = nc(g), h = S.nha[i], q = S.nguoi[i], b = 1.6 + bam(i) * 1.4; S.den[i] = doan(t, .8 + bam(i), 1.4 + bam(i)); S.cua[i] = doan(t, b - .2, b); q.x = h.mx; q.y = h.my; q.s = h.cs; q.al = doan(t, b, b + .3); }); } };
        const v = tenHinh(X.goi), coPhim = PHIM.co(v), b = 2, het = () => Math.min(b + (coPhim ? 9.1 : 13), (X.khoa - X.batDau) / 1000 + .9); PHIM.chuanBi(v);
        return { nhac: nhacDem, am: [[.05, 'mo', .45], ...(coPhim ? [[b, 'phim_' + v, .9]] : [[b + .4, ['tac_ke', 'cu', 'cho', 'cua'][Math.floor(bam(X.dem * 7 + v.length) * 4)], .4]]), [22, 'cu', .35], ...(r === 3 ? [[1, 'sam', .4]] : [])], chay(t, S) {
          demToi(S, t, r); ngoiXuong(S, cu); song.forEach((g) => { S.nguoi[nc(g)].al = 0; const i = nc(g); if (r === 3) S.den[i] = .5 * kep(Math.sin(T * 13 + i * 2) * Math.sin(T * 7.3 + i) - .1); });
          const x = het(), al = doan(t, b - .5, b + .2) * (1 - doan(t, x - .8, x)); S.matRung = t > x ? .5 + .5 * Math.sin(T * 1.7) : doan(t, .6, 1.2); S.cam = [W2, mix(540, 450, em(doan(t, 0, b))), mix(1, 1.28, em(doan(t, 0, b + .2)))]; if (t > x) S.cam = [W2, 540, 1];
          if (al > 0) S.clip = { anh: 'kh_' + v, k: coPhim ? 0 : (t - b + .5) / 13, al, lac: coPhim ? 0 : v.length % 2 ? 1 : -1, phim: coPhim ? v : null, t: t - b }; } }; }
      case 'mo_mat': return { nhac: ['chieu', .25], am: [[.02, 'ga', .75], [2, 'ga_xa', .5]], chay(t, S) { const S2 = { ...S }; demToi(S2, 0, r); const k = em(doan(t, 0, D - .5)); ngaySang(S, .2, r); S.L = mix(S2.L, S.L, k); S.matTroi = mix(-.14, .1, k); S.trang = t < 3 ? .55 + t * .15 : null; S.suong = mix(.6, S.suong + .15, k); S.mua = S2.mua ? S2.mua * (1 - k) : S.mua; ngoiXuong(S, cu); song.forEach((g) => { S.nguoi[nc(g)].al = 0; }); } };
      case 'bao_tin': { const e = cuoi('sang') ?? { chet: [] }, n = e.chet.length, w = n ? Math.min(6.4, (D - 4.4) / n) : 0, luc1 = (j) => 3.1 + j * w, G = e.gau ? khucPhim('dat_gau', 2.3, D - 5.2, D - .1) : null;
        return { nhac: n ? ['tang', .55] : ['chieu', .4], am: [[.05, 'mo_don', .55], ...e.chet.flatMap((g, j) => [[luc1(j) + .75, 'do', .75], [luc1(j) + 1.5, 'qua', .5]]), ...(G ? (G.co ? G.am : [[D - 5, 'hu_2', .8, .8]]) : [])], chay(t, S) {
          sanNgay(S, 0); S.matTroi = mix(.1, .2, doan(t, 0, D)); let j = -1, z = 0; for (let q = 0; q < n; q++) { const k = em(doan(t, luc1(q), luc1(q) + 1)) * (1 - em(doan(t, luc1(q) + w - .8, luc1(q) + w))); if (k > 0) { z = k; j = q; } }
          const v = j >= 0 ? S.nha[nc(e.chet[j])] : null, xs = song.map((g) => S.nha[nc(g)].cx), a = Math.min(...xs), b = Math.max(...xs), bo = v ? (v.lat ? v.x - 215 * v.s - 40 : v.x + 215 * v.s + 40) : 0; // cả làng nép sang bên cho thấy ngôi nhà có tang
          song.forEach((g) => { const i = nc(g), h = S.nha[i], q = S.nguoi[i], b0 = .2 + bam(i + 3) * 1.4, k = doan(t, b0, b0 + 1.6), k2 = em(k); let cx = h.cx; if (v && b > a) cx = v.lat ? (b > bo ? mix(cx, a + (cx - a) * (bo - a) / (b - a), z) : cx) : a < bo ? mix(cx, b - (b - cx) * (b - bo) / (b - a), z) : cx;
            S.cua[i] = doan(t, b0 - .2, b0); q.al = doan(t, b0, b0 + .12); q.x = mix(h.mx, cx, k2); q.y = mix(h.my, h.cy, k2); q.s = mix(h.cs, h.ns, k2); q.nay = k > 0 && k < 1 ? Math.abs(Math.sin(k * 15)) : 0; if (n) { q.so = t > 2.9 + bam(i) * .8 ? 1 : 0; q.run = q.so * z; } else if (t > 3) q.nay = Math.max(0, Math.sin(t * 6 + i)) * .8 * (1 - doan(t, 6, 8)); });
          e.chet.forEach((g, q) => { const i = nc(g), t1 = luc1(q); S.nguoi[i].al = 0; S.cua[i] = 0; S.nga[i] = doan(t, t1 + .7, t1 + 1.35); S.chet[i] = doan(t, t1 + 1, t1 + 2); for (let c = 0; c < 3; c++) { const k = doan(t, t1 + .2 + c * .4, t1 + 1.5 + c * .4); if (k > 0) S.qua.push({ i, j: c, k: em(k) }); } });
          if (v) { S.vong = { i: v.i, k: z }; S.khoi = { i: v.i, k: z }; const zo = kep(1.4 / v.s, 1.5, 2.3); S.cam = [mix(W2, v.x, z), mix(540, v.y - 185 * v.s, z), mix(1, zo, z)]; S.toi = .28 * z; }
          if (G?.co) { const c = G.clip(t); if (c) S.clip = c; } else if (e.gau && t > D - 5.2) S.laGiua = { v: 'dat_gau', k: doan(t, D - 5.2, D - 4.5) * (1 - doan(t, D - .6, D)), ten: VAI.dat_gau.ten }; toY(S); } }; }
      case 'ban_bac': return { nhac: ['ban', .24], dong: .4, am: [[.02, 'mo', .6], [.35, 'mo', .5], ...[10, 7, 4, 1].map((x) => [D - x, 'mo', .5]), [D - .3, 'trong', .7]], chay(t, S) { const k = kep(t / D); sanNgay(S, mix(-.1, .95, k)); S.L = Math.max(0, S.L); S.matTroi = mix(.16, .93, k); S.so = con(); S.gap = con() <= 10; song.forEach((g) => { const q = S.nguoi[nc(g)]; q.nay = Math.max(0, Math.sin(T * .9 + g * 2.4) - .93) * 5; if (X.camNoi === g) q.so = 1; }); toY(S); } };
      case 'bieu_quyet': return { nhac: ['xu', .3], dong: .2, am: [[.1, 'trong', .5], [D - 3, 'mo', .5], [D - 2, 'mo', .5], [D - 1, 'mo', .6]], chay(t, S) { sanNgay(S, 1); S.matTroi = .95; S.tieuGap = con() <= 5; song.forEach((g) => { S.nguoi[nc(g)].nay = Math.max(0, Math.sin(T * 1.4 + g * 1.9) - .9) * 4; }); S.tieuDe = `Bỏ phiếu ${dongHo()}`; } };
      case 'lat_phieu': { const e = X.nhatKy.filter((x) => x.loai === 'lat_phieu').pop(), ph = Object.entries(e?.phieu ?? {}).filter(([, m]) => typeof m === 'number').map(([a, m]) => [+a, m]), dem = e?.dem ?? {}, ra = Object.entries(dem).filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1]).map(([g]) => +g).slice(0, 4), xc = (g) => W2 + (ra.indexOf(g) - (ra.length - 1) / 2) * Math.min(400, 1240 / ra.length);
        return { nhac: ['xu', .5], dong: .3, am: [[.05, 'trong_don', .7]], chay(t, S) { sanNgay(S, 1.05); S.matTroi = .97; ra.forEach((g) => { const q = cho1(S, g, xc(g), 940, ra.length > 3 ? .52 : .6, em(doan(t, .1, 1.1))); if (t > 1.1 && X.biCao.includes(g)) q.so = t > 5 ? 1 : 0; if (t > 5 && X.biCao.includes(g)) q.run = doan(t, 5, 6); });
          const thu = {}; S.dem = {}; ph.forEach(([a, m], j) => { const b = 1.3 + j * Math.min(.2, 2.6 / ph.length), k = doan(t, b, b + 1), o = (thu[m] = (thu[m] ?? -1) + 1), h = S.nha[nc(m)], co = ra.includes(m), xy = co ? [xc(m) + LECH[o % 7] * 38, 976 + Math.floor(o / 7) * 24 - Math.abs(LECH[o % 7]) * 6] : [h.cx + LECH[o % 7] * 18, h.cy + 14]; S.duoc.push({ tu: nc(a), den: nc(m), k: em(k), chay: 1, giua: 1, xy }); if (k >= 1) S.dem[nc(m)] = Math.min(dem[m] ?? 0, (S.dem[nc(m)] ?? 0) + 1); });
          if (t > 4.4) for (const [g, x] of Object.entries(dem)) if (x > 0) S.dem[nc(+g)] = x; S.demTo = t > 4.6 && X.biCao.length ? nc(X.biCao[0]) : null; S.toi = .3 * doan(t, .2, 1.2); toY(S); } }; }
      case 'bien_ho': return { nhac: ['xu', .16], am: [[.8, 'chuong', .4], [D - 10, 'trong', .25, .8], [D - 5, 'trong', .3, .8], [D - 2, 'trong', .35, .8]], chay(t, S) { sanNgay(S, 1.15); S.L = mix(S.L, S.L + .5, doan(t, 0, 5)); song.forEach((g) => { S.den[nc(g)] = .8 * doan(t, 1, 3); }); if (X.dangNoi === null) return; const k = em(doan(t, .2, 1.8)), q = cho1(S, X.dangNoi, W2, 955, .84, k); q.so = 1; q.nay = t < 1.9 ? Math.abs(Math.sin(t * 8)) * .4 : Math.max(0, Math.sin(t * 3.1)) * .16; q.nghieng = Math.sin(t * 1.7) * .03; q.noi = t > 4 && X.camNoi !== X.dangNoi ? 1 : 0; S.den1 = { x: W2, y: 955, k: doan(t, 1, 2.2) }; S.toi = .45 * doan(t, .8, 2.2); S.huong = { k: doan(t, 1.6, 2.4), con: kep(con() / D, .06, 1) }; S.vongDuoc = doan(t, 1.2, 2.6); S.tieuDe = `Biện hộ ${dongHo()}`; S.tieuGap = con() <= 10; toY(S); } };
      case 'bieu_quyet_lai': case 'lat_phieu_lai': case 'xu': return xu(p, r, D, cu, song, sanNgay);
      case 'xu_them': { const F = phimNgay('tham_phan', D, D); return { nhac: ['xu', .5], am: [[.05, 'trong_don', .6], ...F.am], chay(t, S) { sanNgay(S, 1.2); S.clip = F.clip(t); } }; }
      case 'tho_san': case 'truyen_chuc': case 'chon_phieu': { const g = X.viecCua, ban = p === 'tho_san', F = ban ? phimNgay('tho_san', 5.6, D) : null; return { nhac: ['xu', .4], am: [[.05, 'trong', .5], ...(F?.am ?? []), [D - 3, 'mo', .5], [D - 2, 'mo', .5], [D - 1, 'mo', .6]], chay(t, S) { sanNgay(S, 1.05); if (g !== null) { const i = nc(g), q = S.nguoi[i]; q.al = 1; Object.assign(q, { x: W2, y: 955, s: .84, giua: 1, so: 0 }); S.nga[i] = 0; } S.den1 = { x: W2, y: 955, k: 1 }; S.toi = .4; S.vongDuoc = 1; song.forEach((x) => { S.nguoi[nc(x)].so = ban ? 1 : 0; S.nguoi[nc(x)].run = ban ? .5 : 0; }); if (F && t < F.het) S.clip = F.clip(t); S.tieuDe = `${TEN_PHA[p]} ${dongHo()}`; S.tieuGap = con() <= 5; } }; }
      case 'bao_ban': return { nhac: moiChet.length ? ['tang', .5] : ['xu', .3], am: [[.35, 'sam', .9, 1.3], ...(moiChet.length ? [[.55, 'dam_dong', .6], [2.9, 'do', .8], [3.6, 'qua', .5]] : [[.9, 'qua', .5]])], chay(t, S) { sanNgay(S, 1.1); if (t > .3 && t < .75) S.chop = 1 - (t - .3) / .45; song.forEach((g) => { S.nguoi[nc(g)].so = t > .4 && t < 6 ? 1 : 0; S.nguoi[nc(g)].run = doan(t, .3, .6) * (1 - doan(t, 3, 4)); }); moiChet.forEach((g, j) => { const i = nc(g), q = S.nguoi[i]; q.so = 1; q.run = 1 - doan(t, .6, 1); q.bong = doan(t, .45, .8); q.al = 1 - doan(t, 1.3, 2.1); S.cua[i] = 1 - doan(t, 1.8, 2.3); S.nga[i] = doan(t, 2.4 + j * .5, 3.1 + j * .5); S.chet[i] = doan(t, 2.8 + j * .5, 3.8 + j * .5); }); if (moiChet.length) { const h = S.nha[nc(moiChet[0])], z = em(doan(t, 1.9, 3)) * (1 - em(doan(t, 6.2, 7.4))); S.cam = [mix(W2, h.x, z), mix(540, h.y - 150 * h.s, z), mix(1, 1.5, z)]; } if (!moiChet.length) S.chimBay = doan(t, .5, 4); } };
      case 'bau_truong': case 'bao_chuc': { const g = p === 'bao_chuc' ? cuoi('truong_lang')?.ai ?? null : null; return { nhac: ['ban', .4], am: [[.05, 'trong_ba', .5]], chay(t, S) { sanNgay(S, .2); S.matTroi = .3; song.forEach((x) => { S.nguoi[nc(x)].nay = Math.max(0, Math.sin(T * (g === null ? 1.4 : 5) + x * 1.9) - (g === null ? .85 : .2)) * (g === null ? 3 : .6); }); if (g !== null) { cho1(S, g, W2, 950, .84, em(doan(t, .2, 1.4))); S.den1 = { x: W2, y: 950, k: doan(t, 1, 2) }; } S.tieuDe = g === null ? `Bầu Trưởng làng ${dongHo()}` : 'Trưởng làng'; } }; }
      case 'ket_thuc': return ketThuc(chet);
      default: return { chay(t, S) { sanNgay(S, .4); } };
    }
  }
  const W2 = 960, LA_TIN_MAN = new Set(['tin_doi', 'tin_dem']);

  function xu(p, r, D, cu, song, sanNgay) { // treo hay tha, lật phiếu lần hai, thi hành
    const e2 = X.nhatKy.filter((e) => e.loai === 'lat_phieu').pop(), x = p === 'xu' ? cuoi('xu') : null, cao = X.biCao.length ? X.biCao : e2 ? Object.keys(e2.dem).map(Number) : [], m = cao.length || 1, xc = (g) => W2 + (cao.indexOf(g) - (m - 1) / 2) * 330;
    const nen = (S, t0) => { sanNgay(S, 1.3); song.forEach((g) => { S.den[nc(g)] = .8; }); S.toi = .45; S.vongDuoc = t0; };
    if (p === 'bieu_quyet_lai') return { nhac: ['xu', .38], dong: .15, am: [[.05, 'trong', .5], ...[5, 4, 3, 2, 1].map((q) => [D - q, 'trong', .3, .8])], chay(t, S) { nen(S, 1); cao.forEach((g) => { const q = cho1(S, g, xc(g), 955, m > 2 ? .66 : .8, em(doan(t, 0, 1.2))); q.so = 1; q.run = .35; }); S.den1 = { x: W2, y: 955, k: 1 }; S.tieuDe = `Treo hay tha ${dongHo()}`; S.tieuGap = con() <= 5; } };
    if (p === 'lat_phieu_lai') { const ph = Object.entries(e2?.phieu ?? {}).filter(([, v]) => v !== null && v !== undefined).map(([a, v]) => [+a, v]); return { nhac: ['xu', .5], dong: .3, am: [[.05, 'trong_don', .7]], chay(t, S) { nen(S, 1 - doan(t, 0, .8)); cao.forEach((g) => { const q = cho1(S, g, xc(g), 955, m > 2 ? .66 : .8, 1); q.so = 1; q.run = 1; }); S.den1 = { x: W2, y: 955, k: 1 };
      let tr = 0, th = 0; const o = {}; S.dem = {}; const hai = ph.length > 10 ? 2 : 1, cot = Math.ceil(ph.length / hai); ph.forEach(([a, v], j) => { const treo = typeof v === 'number', b = .7 + j * Math.min(.18, 2.4 / ph.length), k = doan(t, b, b + .95), h1 = j % hai, c = Math.floor(j / hai), goc = Math.PI * mix(.95, .05, cot > 1 ? (c + h1 * .5) / (cot - .5 * (hai > 1 ? 1 : 2)) : .5);
        const i = treo ? (o[v] = (o[v] ?? -1) + 1) : 0, xy = m === 1 ? [W2 + Math.cos(goc) * (430 + h1 * 62), 868 + Math.sin(goc) * (108 + h1 * 26)] : treo ? [xc(v) + LECH[i % 7] * 34, 984 + Math.floor(i / 7) * 22] : [W2 + (j - ph.length / 2) * 30, 1046]; S.duoc.push({ tu: nc(a), xy, k: em(k), chay: 1, tat: treo ? 0 : k, giua: 1 }); if (k >= 1) { if (treo) { tr++; S.dem[nc(v)] = (S.dem[nc(v)] ?? 0) + 1; } else th++; } });
      if (m === 1) { const xong = t > 4.2, treoThat = e2?.dem?.[cao[0]] ?? 0; S.dem = null; S.haiSo = { k: doan(t, .8, 1.2), treo: xong ? treoThat : Math.min(tr, treoThat), tha: xong ? e2?.tha ?? th : th }; } else { if (t > 4.2) for (const [g, n] of Object.entries(e2?.dem ?? {})) if (n > 0) S.dem[nc(+g)] = n; S.tieuDe = t > 4.2 ? `Tha ${e2?.tha ?? th}` : 'Treo hay tha'; } S.lua = doan(t, 2, 3.4) * .8; toY(S); } }; }
    if (x?.kieu === 'treo') return treo(x, song, nen);
    if (x?.kieu === 'ngoc' || x?.kieu === 'the_mang') { const v = x.kieu === 'ngoc' ? 'thang_ngoc' : 'the_mang', F = khucPhim(v, x.kieu === 'ngoc' ? 0 : 1.6, .5, x.kieu === 'ngoc' ? D - .1 : 6.6); return { nhac: x.kieu === 'ngoc' ? ['chieu', .5] : ['tang', .5], am: [[.6, 'lat', .8], [.8, 'trong', .6], ...F.am], chay(t, S) { sanNgay(S, 1.1); song.forEach((g) => { S.nguoi[nc(g)].nay = Math.max(0, Math.sin(t * 5 + g)) * .4 * doan(t, 1, 2); }); x.chet.forEach((g) => { const i = nc(g); S.nguoi[i].al = 1 - doan(t, 7, 8); S.nguoi[i].nga = em(doan(t, 6.6, 7)); S.chet[i] = doan(t, 7, 8); S.nga[i] = doan(t, 7.4, 8); }); if (F.co) { const c = F.clip(t); if (c) S.clip = c; } else S.laGiua = { v, k: doan(t, .4, 1.2) * (1 - doan(t, 6, 6.6)), ten: VAI[v].ten }; } }; }
    return { nhac: ['chieu', .45], am: [[.3, 'chuong', .5], [.6, 'ga_xa', .35]], chay(t, S) { sanNgay(S, 1); S.matTroi = .95; const k = 1 - em(doan(t, 2.6, 4.4)); cao.forEach((g) => { const q = cho1(S, g, xc(g), 955, .8, k); q.so = t < .8 ? 1 : 0; q.nay = Math.max(0, Math.sin(t * 7)) * .8 * doan(t, .8, 1.2) * (1 - doan(t, 6, 8)); }); song.forEach((g) => { if (!cao.includes(g)) S.nguoi[nc(g)].nay = Math.max(0, Math.sin(t * 6 + g)) * .6 * (1 - doan(t, 6, 8)); }); if (t < 6) S.tieuDe = 'Làng tha'; } };
  }

  /* Treo cổ. Vòng dây buông từ cành đa, người bị treo bước tới, sét loé, bóng đen đung đưa trên trời đỏ, quạ bay, rồi quan tài kê trước cửa nhà.
     Ba nhân vật trẻ con thì không diễn cảnh treo và không có tiếng la: sét loé, người đi mất, vòng dây đu một mình. */
  const NU = new Set([2, 4, 6, 10, 12, 14, 16]), TRE = new Set([3, 9, 18]), CAY = { x: 1168, y: 343 };
  function treo(x, song, nen) {
    const B = x.muc, i = nc(B), n = hinhGhe(B), tre = TRE.has(n), kem = x.chet.filter((g) => g !== B), s1 = .84, H1 = 955, [aw, ah] = SK.co()?.[n] ?? [230, 500], [cx, cy, cr] = window.DAU[n], coN = Math.min(.42, (cy + cr * .98) / ah), lech = cx / aw - .5, coY = H1 - ah * s1 * (1 - coN), L = coY - CAY.y - 158; // cổ của đúng nhân vật này nằm giữa vòng dây
    const K = 4.15, keo = 46; // giây sét đánh; người bị kéo lên bao nhiêu
    return { nhac: null, nhacSau: [7.4, 'tang', .5], am: [[.3, 'day', .5], [1.9, 'trong', .45, .9], [2.7, 'trong', .6, .9], [3.45, 'trong', .75, .85], [K - .05, 'sam', .85], [K, 'trong', 1, .75], ...(tre ? [] : [[K + .02, NU.has(n) ? 'la_nu' : 'la_nam', .95], [K + .1, 'day_treo', .9]]), [K + (tre ? .2 : .9), 'dam_dong', .7], [K + 1.1, 'qua', .6], [8.4, 'chuong', .5], [9.5, 'do', .8]], chay(t, S) {
      const q = S.nguoi[i], sau = Math.max(0, t - K), h = S.nha[i], di = em(doan(t, 1.5, 3.1)), len = tre ? 0 : em(doan(t, K, K + .16)) * (1 + .22 * Math.exp(-sau * 3) * Math.cos(sau * 11)), lac = sau > 0 ? Math.sin(sau * 2.35) * .16 * Math.exp(-sau * .16) + Math.sin(sau * 5.1) * .03 * Math.exp(-sau * .6) : Math.sin(T * 1.4) * .035;
      nen(S, 0); S.L = mix(1.75, 2.55, doan(t, .5, K)); S.gio += .6 + .5 * doan(t, 2, K); if (sau > 0 && sau < .62) S.chop = (1 - sau / .62) * (.65 + .35 * Math.sin(sau * 55)); if (sau > 2.2 && sau < 2.5) S.chop = .5 * (1 - (sau - 2.2) / .3);
      song.forEach((g) => { const m = S.nguoi[nc(g)]; m.so = t > 1 ? 1 : 0; m.run = doan(t, 2.6, K) * (1 - doan(t, 8.5, 9.5)); m.nay = sau > 0 && sau < .5 ? Math.sin(sau / .5 * Math.PI) * .7 : 0; });
      S.dayO = { x: CAY.x, y: CAY.y, L: L - keo * len, vw: 92 }; S.dayLac = lac; S.day = doan(t, .25, 1.35); const tan = doan(t, 7.1, 8);
      Object.assign(q, { al: 1 - tan, x: mix(W2, CAY.x - lech * aw * s1, di), y: H1, s: s1, giua: 1, so: 1, run: t < K ? .8 : 0, nay: di > 0 && di < 1 ? Math.abs(Math.sin((t - 1.5) * 7.5)) * .4 : 0, khongTen: t > 1.4 }); S.cua[i] = 1 - doan(t, 7.8, 8.3); S.den[i] = .8 * (1 - doan(t, K, K + .2));
      if (tre) { if (sau > 0) q.al = 0; } else if (sau > 0) { q.treo = { x: CAY.x, y: CAY.y, lac, dai: L - keo * len + 158, co: coN, lech }; q.run = sau < .7 ? 1 : 0; q.bong = Math.min(1, sau / .12) * (1 - .55 * doan(sau, 1.6, 2.8)); q.xam = doan(sau, 1.2, 2.6); }
      S.day *= 1; if (t > 8) S.dayMo = 1 - doan(t, 8.4, 9.2); S.vongDuoc = 1 - doan(t, K, K + .3) * .999; S.den1 = { x: q.x, y: H1, k: 1 - doan(t, 3.4, K) }; S.toi = .45 + .2 * doan(t, 2.6, K) - .3 * doan(t, 8, 9.2);
      if (sau > 0) S.quangDo = { x: CAY.x, y: 640, k: doan(sau, 0, .5) * (1 - doan(t, 7.4, 8.8)) }; if (sau > .3) S.chimBay = doan(sau, .3, 3.6); const zo = em(doan(t, 1.2, K)) * (1 - em(doan(t, 6.9, 8.3))), z2 = em(doan(t, 8.3, 9.5)) * (1 - em(doan(t, 13.3, 14.6))); S.cam = [mix(mix(W2, 1090, zo), h.x, z2), mix(mix(540, 610, zo), h.y - 160 * h.s, z2), 1 + .3 * zo + .75 * z2];
      S.nga[i] = doan(t, 9.2, 9.9); S.chet[i] = doan(t, 9.6, 10.6); S.khoi = { i, k: doan(t, 9.4, 10.6) }; if (z2 > 0) { S.vong = { i, k: z2 }; S.chimBay = 0; S.toi = .25 * z2; }
      kem.forEach((g, j) => { const e = nc(g), m = S.nguoi[e], b = 10.2 + j * .4; m.so = 1; m.al = 1 - doan(t, b, b + .8); m.bong = doan(t, b - .4, b); S.cua[e] = 1 - doan(t, b, b + .5); S.nga[e] = doan(t, b + .8, b + 1.4); S.chet[e] = doan(t, b + 1, b + 1.8); }); } };
  }

  /* --- hết ván: lật lá trước từng nhà, rồi kể lại từng đêm bằng hình của đúng những lá đã dùng --- */
  function ketThuc(chet) {
    const b = BN, ds = bangKe(), daPhim = new Set(); ds.forEach((c) => { c.phim = c.v && PHIM.co(tenHinh(c.v)) && !daPhim.has(c.v) ? tenHinh(c.v) : null; if (c.phim) daPhim.add(c.v); }); const vai = [...new Set(ds.map((x) => x.v && tenHinh(x.v)).filter(Boolean))]; if (window.SK?.HINH && coHinh) napThem(vai.map((v) => 'kh_' + v)); if (ds[0]) PHIM.sanSang(vai);
    const thang = new Set(b?.thangGhe ?? []), D0 = ds[0]?.t ?? 1e9, muc = { 'Hết chuyện': .7 };
    return { nhac: ['chieu', .45], am: [[.05, 'trong_ba', .6], ...(b?.ghe ?? []).map((g, i) => [2.2 + i * .22, 'lat', .5, .9 + bam(i) * .3]), ...ds.flatMap((c, j) => [...(c.phim ? [[c.t, 'phim_' + c.phim, .4]] : []), ...(c.chet.length ? [[c.t + .5, 'do', .55], [c.t + 1, 'qua', .3]] : []), ...(j && ds[j - 1].ten !== c.ten && c.ten.startsWith('Đêm') ? [[c.t, 'mo', .35]] : [])])], chay(t, S) {
      const m = ds.findLast((x) => t >= x.t), ke = t >= D0;
      if (!ke) { ngaySang(S, 1, 1); S.matTroi = .9; ngoiXuong(S, [...chet]); S.nha.forEach((h, i) => { S.cua[i] = chet.has(X.ban.find((g) => nc(g.so) === i)?.so) ? 0 : 1; }); if (b) S.tieuDe = LOI_THANG[b.thang]; S.laNguoi = {}; (b?.ghe ?? []).forEach((g, j) => { const i = nc(g.so); S.laNguoi[i] = { v: tenHinh(g.vai), k: doan(t, 2 + j * .22, 2.7 + j * .22), mo: !thang.has(g.so) && t > 8 }; if (thang.has(g.so) && !chet.has(g.so)) S.nguoi[i].nay = Math.max(0, Math.sin(T * 6 + i)) * .7; }); return; }
      const het = t >= m.t + m.dai, dem = m.ten.startsWith('Đêm') && !!m.v, q = t - m.t; // làng lùi về đúng đêm đó: ai chết tới đâu thì quan tài kê tới đó
      S.L = dem ? 2.1 : m.ten === 'Hết chuyện' ? .9 : .45; if (dem) S.trang = .3 + (t * .01) % .3; else S.matTroi = muc[m.ten] ?? .4; S.gio = .6; S.suong = dem ? .5 : .25; const daChet = new Set(); for (const c of ds) { if (c === m) break; c.chet.forEach((g) => daChet.add(g)); } ngoiXuong(S, [...daChet]);
      X.ban.forEach((g) => { const i = nc(g.so); if (daChet.has(g.so)) return; S.cua[i] = dem ? 0 : 1; S.nguoi[i].al = dem ? 0 : 1; S.den[i] = dem ? .35 : 0; }); if (m.chet.length) { const z = em(doan(q, .1, 1)) * (het ? 0 : 1 - em(doan(q, m.dai - .5, m.dai))), h = S.nha[nc(m.chet[0])]; m.chet.forEach((g, j) => { const i = nc(g); S.nguoi[i].al = 1 - doan(q, 0, .4); S.cua[i] = 1 - doan(q, .1, .5); S.nga[i] = doan(q, .4 + j * .3, 1.1 + j * .3); S.chet[i] = doan(q, .7 + j * .3, 1.5 + j * .3); }); if (m.chet.length === 1) S.cam = [mix(W2, h.x, z), mix(540, h.y - 160 * h.s, z), mix(1, 1.6, z)]; }
      if (m.ten === 'Hết chuyện' && b) (b.thangGhe ?? []).forEach((g) => { if (!daChet.has(g)) S.nguoi[nc(g)].nay = Math.max(0, Math.sin(T * 6 + g)) * .7; }); if (het) { S.tieuDe = b ? LOI_THANG[b.thang] : null; return; }
      if (m.chet.length) X.ban.forEach((g) => { S.nguoi[nc(g.so)].so = q > .5 ? 1 : 0; }); S.tieuDe = m.ten.startsWith('Đêm') && !m.v ? 'Sáng hôm sau' : m.ten; S.chu = m.chu; if (m.v) S.clip = { anh: 'kh_' + tenHinh(m.v), k: m.phim ? 0 : q / m.dai, al: doan(q, 0, .35) * (1 - doan(q, m.dai - .25, m.dai) * .999), lac: m.phim ? 0 : Math.floor(m.t) % 2 ? 1 : -1, phim: m.phim, t: q }; } };
  }

  /* --- chờ đủ người: ai vào phòng thì nhà người đó sáng đèn --- */
  function canhCho() { return { cho: true, nhac: ['chieu', .4], am: [], chay(t, S) { S.L = 1.05; S.matTroi = .9; S.gio = .4; S.suong = .15; const ds = phong?.nguoiCho() ?? []; S.trong = {}; S.nha.forEach((h, i) => { S.trong[i] = 1; S.nguoi[i].al = 0; });
    ds.forEach((x, g) => { const i = nc(g), h = S.nha[i], q = S.nguoi[i]; if (!vaoLang.has(x.id)) vaoLang.set(x.id, T); const k0 = T - vaoLang.get(x.id), k = em(doan(k0, .5, 2.2)); S.trong[i] = 0; S.cua[i] = 1; S.den[i] = doan(k0, 0, .5); q.al = doan(k0, .3, .5); q.x = mix(h.mx, h.cx, k); q.y = mix(h.my, h.cy, k); q.s = mix(h.cs, h.ns, k); q.nay = k > 0 && k < 1 ? Math.abs(Math.sin(k0 * 9)) : Math.max(0, Math.sin(T * 1.1 + i * 2.1) - .92) * 5; }); } }; }

  function vong1(now) {
    requestAnimationFrame(vong1); const xem = hien() && (!!X || !!phong), tai = nghe(); if (!xem && !tai) { truoc = now; return; }
    if (xem ? !toiLuot(now) : now - truoc < 95) return; const d = Math.min(.12, (now - truoc) / 1000); truoc = now;
    if (!window.SK) { taiMa(); if (xem) oNap.textContent = 'Đang dựng làng'; return; }
    if (tai) TIENG.mo(amThanh.c); if (xem) taiHinh(); if (dang || !X) T += d; if (X) gioKhung(now, d); if (xem && coHinh && choLen.length) SK.but().nap(choLen.shift());
    const k = X ? [X.maVan, khoaPha()].join() : 'cho'; if (k !== khoa || !canh) { const van = khoa.split(',')[0] !== String(X?.maVan); khoa = k; daKeu = new Set(); if (X) { datNguoi(X.ban.map((g) => ({ ten: g.ten, hinh: hinhGhe(g.so) })), X.vong); if (van) vaoLang.clear(); if (xem) napBo(); } canh = dung(); window.TIENG?.quen(); }
    if (!X) datNguoi(phong.nguoiCho()); else if (X.vong.join() !== vongCu && ['chia_bai', 'gioi_thieu', 'ban_bac', 'bieu_quyet'].includes(X.pha)) datNguoi(X.ban.map((g) => ({ ten: g.ten, hinh: hinhGhe(g.so) })), X.vong); // chủ phòng vừa sửa vòng ngồi
    const C = canh, t = X ? Math.max(0, (gM - X.batDau) / 1000) : T, chay1 = (t1, S) => { S.tuyet ??= 0; C.chay(t1, S); if (X) phuChu2(S); if (xem && coHinh) { const mo1 = PHIM.theo(S, now); S.phimKin = mo1 >= 1; chuNgoai(S); } };
    if (!coHinh && !tai) return; const S = xem && coHinh ? SK.veS(chay1, t, N, T) : (() => { const nha = SK.xepNha(N), S1 = SK.moiS(N, nha); chay1(t, S1); return S1; })();
    if (!tai || !TIENG.c() || (X && !dang)) return; TIENG.theo(S, { id: k, dong: C.dong }, t);
    const nh = C.nhacSau && t >= C.nhacSau[0] ? C.nhacSau.slice(1) : C.nhac, kn = JSON.stringify(nh ?? null); if (kn !== nhacGiu) { nhacGiu = kn; nh ? TIENG.doiNhac(nh[0], nh[1], nh[0] === 'khuya' ? 19 : 0) : TIENG.doiNhac(null); }
    (C.am ?? []).forEach((a, i) => { if (t >= a[0] && !daKeu.has(i)) { daKeu.add(i); if (t - a[0] < .6) TIENG.keu(a[1], a[2], a[3], a[4]); } });
  }
  const phuChu2 = (S) => { if (!S.chu) phuChu(S); if (X?.daBo?.can && S.tieuDe) S.tieuPhu = `${X.daBo.so} trên ${X.daBo.can} người đã chọn`; };
  requestAnimationFrame(vong1);

  const baoNho1 = (c) => { const o = $('#baonho'); o.textContent = c; o.hidden = false; clearTimeout(baoNho1.h); baoNho1.h = setTimeout(() => { o.hidden = true; }, 2200); };
  addEventListener('resize', () => { if (coHinh) coLai(); });
  const nutMan = $('.sk-nut', khung); $('[data-m=to]', nutMan).innerHTML = net('to_man'); $('[data-m=ra]', nutMan).innerHTML = net('ra'); let anNut = 0;
  khung.addEventListener('pointermove', () => { nutMan.classList.add('hien'); clearTimeout(anNut); anNut = setTimeout(() => nutMan.classList.remove('hien'), 2600); });
  const TEN_KHUNG = { tu: 'Tự động', 30: '30 hình/giây', 60: '60 hình/giây' }, veNutKhung = () => { const o = $('[data-m=khung]', nutMan); o.textContent = kieu === 'tu' ? 'Tự' : kieu; o.setAttribute('aria-label', `Độ mượt: ${TEN_KHUNG[kieu]}`); }; veNutKhung();
  nutMan.onclick = (e) => { const l = e.target.closest('[data-m]')?.dataset.m; if (l === 'khung') { datKhung({ tu: '60', 60: '30', 30: 'tu' }[kieu]); veNutKhung(); baoNho1(`Độ mượt: ${TEN_KHUNG[kieu]}`); } if (l === 'to') toanMan(); if (l === 'ra') phong?.roiMan(); };
  const toanMan = (bat) => { const g = document.documentElement; if (document.fullscreenElement && bat !== true) document.exitFullscreen(); else if (!document.fullscreenElement) (g.requestFullscreen ?? g.webkitRequestFullscreen)?.call(g)?.catch?.(() => {}); };
  return { coTieng: () => !!window.TIENG?.c() && nghe(), nhuong: (s1) => { if (window.TIENG?.c() && laLoa()) TIENG.nhuong(s1); }, im: (v) => { if (v !== imLang) { imLang = v; window.TIENG?.tatTieng(v); } }, toY: (y) => { ys.push({ ...y, t: T + .02 }); if (ys.length > 8) ys.shift(); }, toanMan, khung: () => kieu, datKhung: (k) => { datKhung(k); veNutKhung(); }, do: () => ({ kieu, bac, hz, cach, w: cv.width, phim: PHIM.dang(), clip: window.SK?.trangThai?.()?.clip }), lai: () => { canh = null; khoa = ''; }, xem: () => ({ T, khoa, coHinh, tiLe, N, S: window.SK?.trangThai?.() }) };
})();


if (KN) {
/* ---------- phòng nhiều điện thoại ---------- */
// Luật chạy ở máy chủ (may_chu/). Máy này chỉ giữ khoá riêng, gửi lệnh của mình và vẽ đúng màn máy chủ trả về (kiểu Man trong may_chu/phong.ts).
// Nối: gửi lệnh bằng POST, nghe báo qua kênh riêng. Mất kênh thì vài giây tự hỏi lại một lần, nên không máy nào kẹt.
const nha = $('#nha'), sanh = $('#sanh'), menuP = $('#menup');
const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* máy không cho nhớ */ } return null; };
const thamSo = new URLSearchParams(location.search), trangMan = thamSo.has('man'), DUOI = trangMan ? '_man' : ''; // máy chiếu có khoá riêng, nên một máy tính vừa chơi vừa chiếu ở hai cửa sổ được
const LA_TV = /tizen|web0s|webos|smart-?tv|googletv|google tv|android tv|bravia|crkey|hbbtv|netcast|vidaa|\baft[a-z]/i.test(navigator.userAgent) && !/mobile/i.test(navigator.userAgent); // TV thì chỉ để chiếu, không ai cầm lá trên TV
const PB = 2; // bản giao ước với máy chủ (may_chu/phong.ts). Máy chủ mới hơn thì trang tự tải lại một lần
const laKhoa = (x) => /^[0-9a-f]{32}$/.test(x ?? ''), khoaMoi = () => [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('');
const khoaMay = () => { let k = nho('msoi_khoa' + DUOI); if (!laKhoa(k)) { k = khoaMoi(); nho('msoi_khoa' + DUOI, k); } return k; };
let KHOA = khoaMay();
/** Vào từ launcher bằng tài khoản thì khoá ghế đi theo tài khoản: mở ở máy nào, trình duyệt nào cũng là một người, một chỗ. */
async function khoaTheoTaiKhoan() {
  const ng = P.bf?.trong_launcher && P.bf.nguoi; if (!ng || ng.khach || trangMan) return;
  const r = await Promise.race([BF.luu.doc('khoa').catch(() => null), new Promise((x) => setTimeout(() => x('cham'), 2500))]), chuCu = nho('msoi_khoa_ai'), cuaMinh = !chuCu || chuCu === ng.id;
  let k = r === 'cham' ? null : r?.du_lieu; if (!laKhoa(k)) { k = cuaMinh ? KHOA : khoaMoi(); if (r !== 'cham') BF.luu.ghi(k, { khe: 'khoa' }).catch(() => {}); }
  if (!cuaMinh) { nho('msoi_phong', null); nho('msoi_ten', ng.ten ? String(ng.ten).slice(0, 24) : null); } // máy này vừa đổi sang người khác: đừng vào phòng bằng tên người trước
  if (k !== KHOA) { KHOA = k; nho('msoi_khoa', k); } nho('msoi_khoa_ai', ng.id); BF.khi?.('nguoi', () => location.reload()); // đổi tài khoản giữa chừng: đọc lại khoá của người mới
}
const GOC = KN.link ?? location.origin + location.pathname, LINK = (ma) => GOC + '?phong=' + ma, LINK_MAN = (ma) => GOC + '?man=' + ma;
const LOI = {
  khong_co_phong: 'Không có phòng này. Xem lại mã bốn chữ.', phong_day: 'Phòng đã đủ người.', thieu_ten: 'Bạn gõ tên trước đã.', mo_nhieu: 'Mạng này vừa mở nhiều phòng quá, chờ một lát rồi thử lại.',
  khong_trong_phong: 'Bạn không còn trong phòng này.', bi_moi_ra: 'Chủ phòng vừa mời bạn ra khỏi phòng.', may_khac: 'Bạn vừa mở phòng này ở máy khác, nên máy này thôi giữ chỗ.', khong_con_cho: 'Chỗ này không còn nữa, bạn vào lại từ đầu nhé.', cho_sang: 'Chờ trời sáng rồi sửa chỗ ngồi.', xep_sai: 'Có người vừa vào hoặc vừa ra, xếp lại giúp nhé.', con_mo: '', thieu_nguoi: 'Cần ít nhất 6 người cầm lá.', du_nguoi: 'Tối đa 20 người cầm lá.', dang_choi: 'Ván đang chơi, chờ hết ván.', mang: 'Mất mạng, đang nối lại…', may_chu: 'Máy chủ trục trặc, thử lại nhé.', dong_qua: 'Nhiều người bấm cùng lúc quá, bấm lại nhé.', chi_chu_phong: 'Việc này của chủ phòng.', hinh_co_nguoi: 'Nhân vật này có người chọn rồi.', co_nguoi_that: 'Bàn có người khác đang chơi, không tua được.', cham_thoi: '', da_chet: '', sai_pha: '',
};
const P = { ma: null, kenh: null, ban: 0, man: null, mau: [], ws: null, song: 0, hang: Promise.resolve(), cho: 0, giu: null, xemSanh: 0, chon: null, hoiLuc: 0, dangHoi: null, giuMan: null, nghe: nho('msoi_nghe') === '1', bao: null, vuaLoa: 0, thuLai: 0, bf: null, daMo: false, soY: null, yCho: 0, xepNho: null };
let baoHen = 0;
function baoNho(chu) { const o = $('#baonho'); o.textContent = chu; o.hidden = !chu; clearTimeout(baoHen); if (chu) baoHen = setTimeout(() => { o.hidden = true; }, 3600); }

/* --- đường nối --- */
/** Rớt mạng thì nói ngay trên máy đó, kẻo tưởng cả bàn đang đứng. Có mạng lại thì tự nối và tự tắt. */
function coMang(co) { $('#mang').hidden = co || !P.ma; }
addEventListener('offline', () => coMang(false)); addEventListener('online', () => { if (!P.ma) return; if (P.ws && P.ws.readyState > 1) P.ws = null; noiKenh(); hoi(); });
async function goi(d, lan = 3, ngat = null) {
  for (let i = 0; ; i++) {
    const c = ngat ?? new AbortController(), het = setTimeout(() => c.abort('het_gio'), 9000);
    try {
      const r = await fetch(KN.ham, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ khoa: KHOA, ma: P.ma, pb: PB, ...d }), signal: c.signal });
      const j = await r.json(); if (r.status >= 500 && i < lan) throw new Error('5xx'); coMang(true); return j;
    } catch { if (c.signal.aborted && c.signal.reason === 'hoi_lai') return { loi: 'huy' }; if (i >= lan || (ngat && c.signal.aborted)) { coMang(false); return { loi: 'mang' }; } await new Promise((x) => setTimeout(x, 400 * 2 ** i)); } finally { clearTimeout(het); }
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
async function hoi() { if (!P.ma || P.dangHoi) return; const c = P.dangHoi = new AbortController(); P.hoiLuc = performance.now(); const r = await goi({ op: 'xem' }, 1, c); if (P.dangHoi !== c) return; P.dangHoi = null; nhan(r, false); }
/** Vừa mở lại trang: lần hỏi cũ có khi treo từ lúc trang bị giấu, bỏ đi mà hỏi ngay. */
const hoiNgay = () => { P.dangHoi?.abort('hoi_lai'); P.dangHoi = null; return hoi(); };
/** Trang sắp bị giấu hay đóng lại: báo một tiếng để cả phòng biết là đang vắng, và để mình vào lại được bằng máy khác. */
const baoVang = () => { if (P.ma && P.man) try { navigator.sendBeacon(KN.ham, JSON.stringify({ khoa: KHOA, ma: P.ma, pb: PB, op: 'vang' })); } catch { /* máy chủ tự thấy sau một phút rưỡi */ } };
/** Vắng lâu quá bị dọn khỏi phòng, giờ mở lại trang: tự vào lại, khỏi gõ mã. */
async function vaoLai() {
  const ma = P.ma, ten = trangMan ? 'Màn hình lớn' : nho('msoi_ten'); if (!ma || P.dangVaoLai) return; if (!ten || P.thuLai >= 3) { roiPhong(LOI.khong_trong_phong); return; }
  P.dangVaoLai = true; P.thuLai++; const d = { op: 'vao', ma, ten, man: trangMan || undefined }, r = await goi(d, 1); P.dangVaoLai = false;
  if (!r.loi) { vaoRoi(r); return; } if (r.loi === 'mang') return; roiPhong(r.loi === 'co_cho' ? '' : r.loi === 'khong_co_phong' ? 'Phòng đã đóng.' : LOI[r.loi] || LOI.khong_trong_phong); if (r.loi === 'co_cho') hoiChoCu(d, r);
}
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
  if (m.y1) { // có người vừa tỏ ý: chỉ nhận đúng cái đó, khỏi tải lại cả màn
    if (m.ma !== P.ma || m.ban <= P.ban) return; if (m.ban === P.ban + 1 && !P.cho && P.man) { P.ban = m.ban; P.man.y = [...(P.man.y ?? []), m.y1].slice(-4); nhanY(P.man); } else hoi(); return;
  }
  if (m.loi) {
    if (m.loi === 'khong_co_phong') roiPhong('Phòng đã đóng.'); else if (m.loi === 'bi_moi_ra' || m.loi === 'may_khac' || (m.loi === 'khong_trong_phong' && tuKenh)) roiPhong(LOI[m.loi === 'may_khac' ? 'may_khac' : 'bi_moi_ra']);
    else if (m.loi === 'khong_trong_phong' || m.loi === 'da_don') vaoLai(); return;
  }
  if (m.hoi) { if (m.ma === P.ma && !document.hidden) hoiNgay(); return; } // có người xin vào chỗ này: mình còn đây
  if (m.pb > PB) { try { if (sessionStorage.getItem('msoi_tai') !== String(m.pb)) { sessionStorage.setItem('msoi_tai', m.pb); location.reload(); return; } } catch { /* không nhớ được thì thôi, kẻo tải mãi */ } }
  if (m.ma !== P.ma || m.ban < P.ban) return;
  P.mau.push(m.dung ? -Infinity : m.gio + m.lech - performance.now()); if (P.mau.length > 12) P.mau.shift();
  if (P.cho) { if (!P.giu || m.ban > P.giu.ban) P.giu = m; return; }
  if (m.ban === P.ban && tuKenh) return;
  P.ban = m.ban; P.thuLai = 0; const cu = P.man; P.man = m; veMan(cu, m); nhanY(m); baoViec(cu, m);
}
/** Chuyện của cả phòng thì nói một dòng ngắn: ai vừa vào lại, ai sửa chỗ ngồi, lời dẫn vừa chuyển sang máy mình. */
function baoViec(cu, m) {
  const so = m.bao?.so ?? 0, moi1 = P.bao !== null && so > P.bao; P.bao = so; if (m.tv.find((x) => x.id === m.toi)?.man) return; // màn lớn đang diễn, không che chữ lên trời
  if (moi1 && m.bao.loai === 'vao_lai') baoNho(`${m.bao.ten} vào lại bằng máy khác.`); if (moi1 && m.bao.loai === 'doi_cho' && m.toi !== m.chu && m.toi !== m.dan) baoNho('Chủ phòng vừa sửa vòng ngồi.');
  if (cu && cu.ma === m.ma && cu.loa !== m.loa && m.loa === m.toi && !m.dan && performance.now() - P.vuaLoa > 6000) baoNho('Từ giờ máy này đọc lời dẫn.');
}
function nhanY(m) { // cái nào mới thì diễn, cái mình vừa bấm thì đã diễn rồi
  const ds = m.y ?? [], cuoi1 = ds.length ? ds[ds.length - 1].so : 0; if (P.soY === null || !X || !m.soVan) { P.soY = cuoi1; return; }
  for (const y of ds) if (y.so > P.soY) { if (y.g === toi() && P.yCho > 0) P.yCho--; else hienY(y); } P.soY = cuoi1;
}
/** Giờ của ván. Tin tới trễ bao nhiêu thì giờ ghi trong tin cũ đi bấy nhiêu, nên mẫu lớn nhất là mẫu đúng nhất. */
const gioThat = (n) => n + Math.max(...P.mau);
setInterval(async () => {
  const m = P.man; if (!P.ma || !m || document.hidden) return; const n = performance.now(), chay = m.v || m.d || m.x, dangVan = chay && !m.dung && X && X.pha !== 'ket_thuc';
  if (dangVan && ((X.nguoiDan === null && m.loa === m.toi) || (D && m.tv.some((x) => x.may)))) { // máy đọc lời dẫn cũng là máy canh giờ: hỏi máy chủ mỗi giây "tới lúc đi tiếp chưa"
    if (P.dangHoi) return; if (n - P.hoiLuc > 40000) { hoi(); return; } // lâu lâu vẫn phải tự hỏi một lần, để phòng biết máy này còn mở
    try { const r = await (await fetch(KN.url + '/rest/v1/rpc/ms_nhip', { method: 'POST', headers: { apikey: KN.key, 'content-type': 'application/json' }, body: JSON.stringify({ p_ma: P.ma }), signal: AbortSignal.timeout(4000) })).json(); if (r && (r.toi || r.ban > P.ban)) hoi(); } catch { /* nhịp sau hỏi lại */ }
    return;
  }
  const tre = dangVan && X.nguoiDan === null && luc > X.hetGio + 1500, nghi = tre ? 2500 : P.song ? 15000 : 4000;
  if (n - P.hoiLuc > nghi * (.85 + Math.random() * .3)) hoi();
}, 900);
addEventListener('pagehide', baoVang);
document.addEventListener('visibilitychange', () => { if (!P.ma) return; if (document.hidden) { baoVang(); return; } P.mau = P.mau.slice(-1); if (P.ws && P.ws.readyState > 1) P.ws = null; noiKenh(); hoiNgay().then(() => { if (P.mau.length > 1) P.mau.shift(); }); giuSang(); });
addEventListener('pageshow', (e) => { if (e.persisted && P.ma) hoiNgay(); });
async function giuSang() { try { if (P.ma && !document.hidden && (!P.giuMan || P.giuMan.released)) P.giuMan = await navigator.wakeLock?.request('screen'); } catch { /* máy không cho thì thôi */ } }

/* --- từ màn máy chủ trả về sang màn chơi --- */
const xemV = (x) => ({ ...x, ghe: -1, toi: { vai: null, song: true, daXemVai: true, matChieu: false, cungDoi: null }, mat: 'xem', tay: [], laDu: null, bay: null, nanNhan: null, tin: null, nghi: [], xinBoPhieuToi: false });
document.body.classList.add('copho');
const nguoiCua = (m) => m.tv.filter((x) => !x.man && x.id !== m.dan && !x.thay), dieuPhong = (m) => m.chu === m.toi || m.dan === m.toi, ghiRo = (m) => (m.v || m.d || m.x) && X && X.pha !== 'ket_thuc', chiCoMay = (m) => m.chu === m.toi && !!m.v && !m.dan && m.ghe.every((id) => id === m.toi || m.tv.find((x) => x.id === id)?.may !== false);
const CUA = { // những gì màn chơi (van.js, dan.js, man_lon.js) hỏi tới phòng
  gio: (n) => (P.man.dung ? P.man.gio : gioThat(n) - P.man.lech), laLoa: () => !!P.man && !D && (X ? X.nguoiDan === null : !P.man.dan) && (P.man.loa === P.man.toi || P.man.moiMay || P.nghe), laChinh: () => P.man?.loa === P.man?.toi, tuNghe: () => P.nghe && P.man?.loa !== P.man?.toi && !P.man?.moiMay, datNghe: (v) => datNghe(v),
  canCham: () => { $('#chamtieng').hidden = false; }, gui: (l) => guiLenh({ op: 'choi', lenh: l }), guiDan: (l) => guiLenh({ op: 'dan_lenh', lenh: l }),
  hinh: (g) => P.man.tv.find((x) => x.id === P.man.ghe[g])?.hinh || (g % 20) + 1, y: (l, d) => { P.yCho++; guiLenh({ op: 'y', l, d }).then((r) => { if (r.loi) P.yCho = Math.max(0, P.yCho - 1); }); },
  nguoiCho: () => (P.man ? nguoiCua(P.man) : []), roiMan: () => goi({ op: 'ra' }).then(() => { if (document.fullscreenElement) document.exitFullscreen(); roiPhong(''); }),
  thoatVan: () => { if (X?.pha === 'ket_thuc') veSanh1(); else if (P.man.chu === P.man.toi || D) guiLenh({ op: 'bo_van' }); }, nutHet: () => '<button type="button" class="nutto" data-l="p_sanh">Về phòng chờ</button>', menu: () => moMenu(), bam: (l) => { if (l === 'p_sanh') veSanh1(); },
  daNghe: () => P.man?.gt ?? [],
  loiXem: () => 'Bạn vào giữa ván nên ván này chỉ xem. Ván sau bạn có lá.',
  khoaGhe: (g) => P.man.ghe[g], xep: () => P.xepNho, giuXep: (k) => { P.xepNho = k; nho('msoi_xep_' + P.ma, JSON.stringify(k)); }, // chỗ ngồi theo mắt mình, nhớ riêng cho phòng này
  sao: (g) => P.man?.tv.find((x) => x.id === P.man.ghe[g]), xepChung: (ds) => guiLenh({ op: 'xep', ds }).then((r) => { if (!r.loi) { nhoVong(ds); baoNho('Đã sửa vòng ngồi cho cả bàn.'); } }), duocXep: () => dieuPhong(P.man),
  toiKhucSau: () => { imNoi(); chiCoMay(P.man) ? guiLenh({ op: 'nhay' }) : guiLenh({ op: 'choi', lenh: { loai: 'bo_qua_gioi_thieu' } }); },
};
function veSanh1() { P.xemSanh = P.man.soVan; if (X) dongVan(); hienSanh(); }
function veMan(cu, m) {
  phong = CUA; const van = m.v || m.d || m.x, laMan = !!m.tv.find((x) => x.id === m.toi)?.man;
  document.body.classList.toggle('manchung', laMan); if (!m.dan && (m.loa === m.toi || m.moiMay || P.nghe)) taiTieng();
  if (van) P.boTruoc = van.boVai ?? van.chung?.boVai ?? null;
  if (!van || (!laMan && P.xemSanh === m.soVan && m.soVan > 0 && (m.v ?? m.x ?? m.d?.chung).pha === 'ket_thuc')) { if (X) dongVan(); laMan ? hienManCho() : hienSanh(); return; }
  const moi = !X || !cu || cu.soVan !== m.soVan || !!cu.d !== !!m.d || !!cu.v !== !!m.v, khoaCu = X?.khoa;
  D = m.d; V = D ? null : m.v ?? xemV(m.x); X = D ? D.chung : V; BN = m.bn; luc = CUA.gio(performance.now());
  document.body.classList.remove('lang'); sanh.hidden = true; nha.hidden = true; $('.sk-moi').hidden = true;
  if (moi) { document.body.classList.add('phong'); menuP.hidden = true; vaoVan(); } else sauDoi(khoaCu);
  $('#qua').hidden = !(X.pha !== 'ket_thuc' && (chiCoMay(m) || (X.pha === 'gioi_thieu' && m.chu === m.toi && m.v && !m.dan))); $('#tieng').hidden = X.nguoiDan !== null; veNutTieng(); $('#dung').classList.toggle('co', dieuPhong(m) && vangGiua(m).some((x) => !x.may)); $('#boqua').hidden = X.pha !== 'gioi_thieu' || $('#qua').hidden;
  if (m.dung) { dang = false; loa.pause(); doiNen(false, 1); if (!laMan) moMenu(); }
  else if (!dang) { dang = true; moc = performance.now(); if (dangNoi && laLoa()) loa.play().catch(() => {}); doiNen(laDem(), ronGiu); menuP.hidden = true; }
}
/** Màn lớn lúc chờ: ngôi làng với đúng số nhà, và mã vào phòng treo giữa trời. */
function hienManCho() {
  const m = P.man, o = $('.sk-moi'), n = nguoiCua(m).length; document.body.classList.add('phong'); for (const q of ['#mo', '#sanh', '#dan', '#nha', '#chamtieng', '#menup']) $(q).hidden = true; $('#van').hidden = false; document.body.style.overflow = 'hidden'; doiNen(false, 1);
  if (o.dataset.ma !== m.ma) { o.dataset.ma = m.ma; o.innerHTML = `<div><small>Quét mã để vào làng</small><strong>${m.ma}</strong><small>hoặc mở</small><b>${GOC.replace(/^https?:\/\//, '').replace(/\/$/, '')}</b><small class="dem"></small></div>${M_qr.qrSvg(LINK(m.ma))}`; }
  $('.dem', o).textContent = n < 6 ? `${n} người, chờ thêm ${6 - n}` : `${n} người đã vào làng`; o.hidden = false;
}

/* --- trang đầu --- */
const maTu = (x) => (thamSo.get(x) ?? '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), thamPhong = maTu(trangMan ? 'man' : 'phong');
const oMa = (gt) => `<input id="n-ma" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="go" value="${gt}">`;
function hienNha(chu = '') {
  phong = null; document.body.classList.remove('phong', 'manchung'); document.body.classList.add('lang'); for (const q of ['#mo', '#sanh', '#van', '#dan', '#menup', '#chamtieng']) $(q).hidden = true;
  document.body.style.overflow = ''; nha.hidden = false; const moi = thamPhong.length === 4 && !P.daRoi, loi = chu ? `<p class="n-loi" role="alert">${chu}</p>` : '';
  if (trangMan) { // trang của TV, laptop, iPad
    nha.innerHTML = `<header class="bienten"><h1>Ma Sói</h1></header><p>Máy này làm màn hình lớn cho cả bàn cùng xem, và đọc lời dẫn.</p>${loi}<form id="n-vao"><label class="n-o"><span>Mã phòng</span>${oMa(moi ? thamPhong : '')}</label><button class="nutto" type="submit">Bắt đầu chiếu</button></form>
   <button type="button" class="nutto phu" data-n="moman">Mở phòng mới trên màn này</button>
   <div class="n-khung" role="group" aria-label="Độ mượt của hình"><span>Độ mượt</span>${[['tu', 'Tự động'], ['30', '30'], ['60', '60']].map(([k, t]) => `<button type="button" data-khung="${k}" aria-pressed="${manLon.khung() === k}">${t}</button>`).join('')}</div>`; return;
  }
  const thu = thamSo.has('thu');
  nha.innerHTML = `<header class="bienten"><h1>Ma Sói</h1></header>${moi ? `<p>Bạn được mời vào phòng <b>${thamPhong}</b>.</p>` : ''}${loi}
   <label class="n-o"><span>Tên bạn</span><input id="n-ten" maxlength="24" autocomplete="nickname" enterkeyhint="done" value="${(nho('msoi_ten') ?? '').replace(/[<>&"]/g, '')}"></label>
   ${thu && !moi ? '<button type="button" class="nutto" data-n="may">Chơi thử với máy</button>' : ''}
   <form id="n-vao"><label class="n-o ${moi ? 'an' : ''}"><span>Mã phòng</span>${oMa(moi ? thamPhong : '')}</label><button class="nutto ${thu ? 'phu' : ''}" type="submit">Vào phòng</button></form>
   <button type="button" class="nutto ${moi || thu ? 'phu' : ''}" data-n="mo">Mở phòng mới</button>
   <div class="n-duoi ${thu && !moi ? 'mot' : ''}">${thu && !moi ? '' : '<button type="button" class="nutto phu" data-n="may">Chơi thử với máy</button>'}<button type="button" class="nutto phu" data-n="man">Dùng máy này làm màn hình lớn</button></div>`;
}
nha.addEventListener('submit', (e) => { e.preventDefault(); vao(trangMan); });
nha.addEventListener('input', (e) => { if (e.target.id === 'n-ma') { const t = e.target, v = t.value.toUpperCase().replace(/[^A-Z]/g, ''); if (v !== t.value) t.value = v; } });
nha.addEventListener('click', (e) => {
  const kh = e.target.closest('[data-khung]')?.dataset.khung; if (kh) { manLon.datKhung(kh); nha.querySelectorAll('[data-khung]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.khung === kh)); return; }
  const l = e.target.closest('[data-n]')?.dataset.n; if (!l) return; moTieng();
  if (l === 'may') moPhong(5); if (l === 'mo') moPhong(0); if (l === 'moman') { manLon.toanMan(true); xin({ op: 'mo', ten: 'Màn hình lớn', man: true }); } if (l === 'man') location.href = '?man=' + $('#n-ma').value.trim();
});
let dangVao = false;
async function xin(d) {
  if (dangVao) return; dangVao = true; nha.classList.add('cho'); moTieng(); const r = await goi(d, 1); dangVao = false; nha.classList.remove('cho');
  if (r.loi === 'co_cho') { hoiChoCu(d, r); return null; } if (r.loi === 'con_mo') { choMayCu(d, r.chu); return null; } P.lanXin = 0;
  if (r.loi) { const chu = LOI[r.loi] || 'Chưa vào được, thử lại nhé.'; const o = $('.n-loi', nha) ?? Object.assign(document.createElement('p'), { className: 'n-loi' }); o.setAttribute('role', 'alert'); o.textContent = r.loi === 'mang' ? 'Không nối được mạng, thử lại nhé.' : chu; if (!o.isConnected) $('header', nha).after(o); return null; }
  vaoRoi(r); return r;
}
/* Cùng tên với một người trong phòng, hay vào giữa ván mà có chỗ đang vắng: hỏi có phải chính người đó không, để về đúng chỗ, đúng lá. */
function hoiChoCu(d, r) {
  const { nhan: _, khac: __, ...goc } = d; P.xinCu = goc; const trung = r.ds.some((x) => x.trung);
  bang(`<h3>Có phải bạn không?</h3><p>${trung ? 'Phòng này đang có người tên giống bạn.' : 'Ván đang chơi, có chỗ đang vắng người.'} Nếu là bạn thì chạm vào mặt mình để về lại chỗ cũ${r.dangChoi ? ', lá vẫn giữ nguyên' : ''}.</p>
   <div class="p-cho">${r.ds.map((x) => `<button type="button" data-nhan="${x.id}"><span class="mat" style="${matHinh(x.hinh || 1)}"></span><b>${x.ten}</b><small>${x.vang ? 'đang vắng' : 'đang mở ở máy khác'}</small></button>`).join('')}</div>
   <button type="button" class="nutto phu" data-p="khac">${r.dangChoi ? 'Tôi là người khác, vào xem' : 'Tôi là người khác'}</button>${nutDong('Thôi')}`);
}
/* Chỗ đó còn đang mở ở máy kia: máy chủ hỏi máy kia, năm giây không trả lời thì mới giao chỗ, kẻo ai cũng gõ tên người khác để xem lá. */
function choMayCu(d, ten) {
  P.xinCu = d; P.lanXin = (P.lanXin ?? 0) + 1; clearTimeout(P.henXin); const con = P.lanXin < 3;
  bang(`<h3>${con ? 'Đang tìm máy cũ' : 'Máy cũ vẫn đang mở'}</h3><p>${con ? `Chờ vài giây để hỏi máy đang giữ chỗ của ${ten}.` : `${ten} đang mở phòng này ở một máy khác. Đóng trang ở máy đó rồi thử lại.`}</p>${con ? '' : '<button type="button" class="nutto" data-p="thulai">Thử lại</button><button type="button" class="nutto phu" data-p="khac">Tôi là người khác</button>'}${nutDong('Thôi')}`);
  if (con) P.henXin = setTimeout(() => { if (!menuP.hidden && !P.ma) xin(P.xinCu); }, 5600);
}
function vaoRoi(r) { if (P.ws) { const w = P.ws; P.ws = null; w.close(); } clearTimeout(P.henXin); menuP.hidden = true; const giuBao = P.ma === r.ma ? P.bao : null; Object.assign(P, { bao: giuBao }); Object.assign(P, { ma: r.ma, kenh: r.kenh, ban: 0, man: null, mau: [], xemSanh: 0, chon: null, cho: 0, giu: null, hang: Promise.resolve(), daRoi: false, guiGap: -1, boTruoc: null, soY: null, yCho: 0, xepNho: null }); nho('msoi_phong' + DUOI, r.ma); docXepNho(r.ma); P.hoiLuc = performance.now(); noiKenh(); giuSang(); nhan(r, false); scrollTo(0, 0); }
function docXepNho(ma) { // chỗ mình tự xếp ở phòng này; phòng cũ thì bỏ
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('msoi_xep_') && k !== 'msoi_xep_' + ma) localStorage.removeItem(k); const ds = JSON.parse(nho('msoi_xep_' + ma) ?? 'null'); if (Array.isArray(ds)) P.xepNho = ds.filter((x) => typeof x === 'string'); } catch { /* không đọc được thì theo thứ tự chung */ }
}
/* Trình duyệt này đang giữ một ghế trong chính phòng sắp chiếu: màn hình lớn không được tính là người chơi, nên hỏi có trả ghế không. TV thì trả luôn. */
const goiGhe = (ma, d) => goi({ ma, khoa: nho('msoi_khoa'), ...d }, 1);
async function traGhe(ma) { const r = await goiGhe(ma, { op: 'lenh', l: { op: 'nhuong_ghe' } }); if (!r.loi || r.loi === 'khong_trong_phong') { if (nho('msoi_phong') === ma) nho('msoi_phong', null); return true; } return false; }
async function hoiGhe(ma) {
  if (!nho('msoi_khoa') || nho('msoi_phong') !== ma) return; const r = await goiGhe(ma, { op: 'xem' }), toi1 = r.tv?.find((x) => x.id === r.toi); if (r.loi || !toi1 || toi1.man) return;
  if (LA_TV) { await traGhe(ma); return; }
  await new Promise((xong) => { P.traLoiGhe = xong; bang(`<h3>Máy này đang giữ ghế của ${toi1.ten}</h3><p>Màn hình lớn không tính là người chơi.${r.v && r.v.pha !== 'ket_thuc' ? ' Trả ghế giữa ván thì người máy cầm tiếp lá đó.' : ''}</p><button type="button" class="nutto" data-p="chichieu">Chỉ chiếu, trả ghế</button><button type="button" class="nutto phu" data-p="cahai">Vừa chơi vừa chiếu</button>`); });
}
const tenMinh = () => { const t = $('#n-ten').value.trim(); if (t) nho('msoi_ten', t); return t; };
async function moPhong(may) {
  const ten = tenMinh(); if (!ten) { $('#n-ten').focus(); baoNho(LOI.thieu_ten); return; } const r = await xin({ op: 'mo', ten }); if (r && may) guiLenh({ op: 'may', so: may }); // phòng chơi thử: năm người máy ngồi sẵn
}
async function vao(man) {
  const ma = $('#n-ma').value.trim().toUpperCase(), ten = man ? 'Màn hình lớn' : tenMinh(); if (!ten) { $('#n-ten').focus(); baoNho(LOI.thieu_ten); return; }
  if (ma.length !== 4) { $('#n-ma').focus(); baoNho('Gõ mã phòng bốn chữ.'); return; }
  if (man) { manLon.toanMan(true); await hoiGhe(ma); P.ma = ma; const cu = await goi({ op: 'xem' }, 1); if (!cu.loi) vaoRoi(cu); else { P.ma = null; await xin({ op: 'vao', ma, ten, man }); } return; } // máy chủ tự giao việc đọc lời dẫn cho màn lớn, chủ phòng đổi được trên điện thoại
  P.lanXin = 0; xin({ op: 'vao', ma, ten, man });
}
$('#boqua').onclick = () => $('#qua').click();
function roiPhong(chu) { $('#mang').hidden = true; const w = P.ws; Object.assign(P, { ma: null, kenh: null, ws: null, man: null, song: 0, daRoi: true }); w?.close(); nho('msoi_phong' + DUOI, null); P.giuMan?.release?.().catch(() => {}); P.giuMan = null; if (X) dongVan(); hienNha(chu); }

/* --- phòng chờ --- */
let bvCu = '', dsCu = '', boLoi = null;
const soCam = (m) => nguoiCua(m).length;
const nutS = (l, i, t, lop = '') => `<button type="button" class="nutto phu ${lop}" data-s="${l}">${net(i)}<span>${t}</span></button>`;
function hienSanh() {
  const m = P.man; if (!m) return; document.body.classList.add('phong', 'lang', 'sang'); $('#van').hidden = true; $('#dan').hidden = true; nha.hidden = true; $('#mo').hidden = true; $('#chamtieng').hidden = true; document.body.style.overflow = '';
  if (sanh.hidden || !sanh.firstChild) {
    sanh.innerHTML = `<header><div><small>Mã phòng</small><strong class="s-ma"></strong></div><button type="button" class="s-qr" data-s="qr" aria-label="Phóng to mã QR"></button></header><p class="s-link"></p>
     <div class="s-nut">${nutS('chia', 'moi', 'Mời vào phòng')}${nutS('ban', 'nguoi', 'Mời bạn bè')}${nutS('chieu', 'tivi', 'Chiếu lên màn hình lớn')}</div>
     <h2 class="s-dem"></h2><div class="s-ban"><div class="s-ghe"></div></div><p class="s-goi"></p><div class="s-ngoai"></div><div class="s-hang s-may"></div><div class="s-hang s-loa cot"></div><button type="button" class="s-hang s-vong" data-s="vong"></button>
     <h2>Bộ bài của ván</h2><p class="s-ai"></p><div class="bb" id="bbphong"></div><div class="s-day"><button type="button" class="nutto" data-s="bat"></button></div><button type="button" class="s-roi" data-s="roi">Rời phòng</button>`;
    sanh.hidden = false; menuP.hidden = true; bvCu = dsCu = ''; scrollTo(0, 0); const ban = !!P.bf?.trong_launcher; $('[data-s=ban]', sanh).hidden = !ban; $('[data-s=chieu]', sanh).classList.toggle('ca', ban);
    $('.s-ma', sanh).textContent = m.ma; $('.s-qr', sanh).innerHTML = M_qr.qrSvg(LINK(m.ma)); $('.s-link', sanh).textContent = GOC.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
  const chu = m.chu === m.toi, n = soCam(m), ten = (id) => m.tv.find((x) => x.id === id)?.ten ?? '', tenChu = ten(m.chu) || 'Chủ phòng', may = m.tv.filter((x) => x.may).length;
  const ds = JSON.stringify([m.tv, m.chu, m.dan, m.loa, m.moiMay, P.nghe, chu, sanh.clientWidth]), vg = nguoiCua(m).filter((x) => x.vang).length;
  if (ds !== dsCu) {
    dsCu = ds; $('.s-dem', sanh).innerHTML = `Người trong làng <b>${n}</b>`; $('.s-goi', sanh).textContent = vg ? `${vg} người đang vắng vì đã đóng trang.` : 'Chạm vào mặt bạn để đổi nhân vật.';
    veBanCho(m);
    $('.s-ngoai', sanh).innerHTML = m.tv.filter((x) => x.man || x.id === m.dan).map((x) => `<button type="button" data-ai="${x.id}" ${chu ? '' : 'disabled'}>${net(x.man ? 'tivi' : 'doc2')}${x.man ? 'Màn hình lớn' : `${x.ten} dẫn chuyện`}</button>`).join('');
    $('.s-may', sanh).innerHTML = `<p><b>Người máy</b>${may ? 'Ngồi thay cho đủ bàn, để chơi thử.' : 'Thêm vào để chơi thử khi chưa đủ người.'}</p>${chu ? `<div class="tg"><button type="button" data-may="${may - 1}" ${may ? '' : 'disabled'} aria-label="Bớt người máy">−</button><b>${may}</b><button type="button" data-may="${may + 1}" ${n >= 20 ? 'disabled' : ''} aria-label="Thêm người máy">+</button></div>` : `<b class="tg">${may}</b>`}`; $('.s-may', sanh).hidden = !chu && !may;
    $('.s-loa', sanh).innerHTML = htmlLoa(m);
  }
  if (chu && m.cai.la === null && m.cai.kieu === 'la_moi' && P.guiGap !== m.soVan) { P.guiGap = m.soVan; const g = daGap(); if (g.join() !== m.cai.gap.join()) { m.cai = { ...m.cai, gap: g, lan: 0 }; guiLenh({ op: 'cai', cai: m.cai }); } } // vừa chơi xong một ván thì những lá đó hết lạ
  const cai1 = { kieu: 'can_bang', lan: 0, gap: [], ...m.cai, vaiTro: m.dan ? 'dan' : 'choi', so: Math.min(20, Math.max(6, n)) }, bv = JSON.stringify([cai1, chu]);
  if (bv !== bvCu) { bvCu = bv; const k = veBoBai($('#bbphong'), cai1, (c) => { const { cap, soi, la, phut, nhip, lo, kieu, lan, gap } = c; P.man.cai = { cap, soi, la, phut, nhip, lo, kieu, lan, gap }; hienSanh(); guiLenh({ op: 'cai', cai: P.man.cai }); }, { khoa: !chu, cung: true, truoc: P.boTruoc }); boLoi = k.loi; P.boNay = k.bo ?? null; }
  { const o = $('.s-vong', sanh), can = canhTrongBo(); o.hidden = !can.length || !dieuPhong(m) || n < 3; if (!o.hidden) o.innerHTML = `<p><b>Chỗ ngồi quanh bàn</b>${daXep(m) ? 'Đã xếp theo bàn thật.' : `Bộ bài có ${can.join(', ')}, tính theo người ngồi sát bên.`}</p><span class="nutto phu">${daXep(m) ? 'Xem lại' : 'Xếp chỗ'}</span>`; }
  $('.s-ai', sanh).textContent = n < 6 ? `Tính cho 6 người, phòng mới có ${n}.` : chu ? `Cho ${n} người.` : `${tenChu} đang chọn cho ${n} người.`;
  const b = $('[data-s=bat]', sanh); b.disabled = !chu || n < 6 || n > 20 || !!boLoi; b.textContent = n < 6 ? `Chờ thêm ${6 - n} người` : n > 20 ? `Thừa ${n - 20} người` : boLoi && chu ? 'Bộ bài chưa hợp' : chu ? `Chia bài cho ${n} người` : `Chờ ${tenChu} chia bài`;
}
/** Cả làng đứng thành hàng cho gọn, để thấy đủ mặt mà không phải cuộn. Chỗ ngồi thật thì vào ván mỗi người tự kéo trên máy mình. */
function choHang(n, W) {
  const moi = W > 460 ? 7 : n <= 8 ? 4 : 5, hang = Math.ceil(n / moi), o = W / moi, d = Math.floor(Math.min(74, o - 15)), cao = d + 33; // 33: bảng tên và khe giữa hai hàng
  return { d, H: hang * cao + 8, cho: Array.from({ length: n }, (_, i) => { const h = Math.floor(i / moi), k = h === hang - 1 ? n - h * moi : moi; return [W / 2 + (i % moi - (k - 1) / 2) * o, 9 + d / 2 + h * cao]; }) };
}
function veBanCho(m) {
  const o = $('.s-ban', sanh), ds = nguoiCua(m), n = Math.max(6, ds.length), W = o.clientWidth, { d, H, cho: choSanh } = choHang(n, W);
  o.style.setProperty('--cao', H + 'px'); o.style.setProperty('--d', d + 'px'); o.style.setProperty('--co', (d >= 66 ? 13.5 : 12.5) + 'px');
  const gon = tenGon(ds.map((x, i) => ({ so: i, ten: x.ten })), choSanh, W, d >= 66 ? 13.5 : 12.5);
  $('.s-ghe', o).innerHTML = Array.from({ length: n }, (_, i) => { const x = ds[i], vt = `left:${choSanh[i][0]}px;top:${choSanh[i][1]}px`; if (!x) return `<button type="button" class="ng trong" data-s="chia" style="${vt}" aria-label="Mời thêm người"><i>+</i></button>`;
    return `<button type="button" class="ng ${x.id === m.toi ? 'toi' : ''} ${x.vang ? 'vang' : ''}" data-ai="${x.id}" style="${vt}"><i style="${matHinh(x.hinh || 1)}"></i>${x.vang ? '<em class="vg">vắng</em>' : ''}${x.id === m.chu ? `<b class="dau" title="Chủ phòng">${net('bau')}</b>` : x.may ? `<b class="dau" title="Người máy">${net('nguoi_may')}</b>` : ''}<span style="width:${gon[i][1]}px;margin-left:calc((var(--d) - ${gon[i][1]}px)/2)">${gon[i][0]}</span></button>`; }).join('');
}
new ResizeObserver(() => { if (!sanh.hidden && P.man) hienSanh(); }).observe(sanh);
const bang = (html) => { menuP.innerHTML = `<div>${html}</div>`; menuP.hidden = false; }, nutDong = (t = 'Đóng') => `<button type="button" class="nutto phu" data-p="dong">${t}</button>`;
function chonHinh() {
  const m = P.man, co = new Map(m.tv.filter((x) => !x.man).map((x) => [x.hinh, x])), minh = m.tv.find((x) => x.id === m.toi);
  bang(`<h3>Bạn là ai trong làng?</h3><div class="p-luoi">${Array.from({ length: 20 }, (_, i) => i + 1).map((k) => { const x = co.get(k); return `<button type="button" data-hinh="${k}" class="${minh?.hinh === k ? 'dang' : ''}" ${x && x.id !== m.toi && !x.may ? 'disabled' : ''} aria-label="Nhân vật ${k}"><span class="mat" style="${matHinh(k)}"></span></button>`; }).join('')}</div>${m.chu === m.toi ? `<button type="button" class="nutto phu" data-dan="${m.toi}">Tôi làm người dẫn chuyện</button>` : ''}${nutDong()}`);
}
function bangNguoi(id) {
  const m = P.man, x = m.tv.find((q) => q.id === id); if (!x) return;
  bang(`${x.vang ? '<p>Máy này đang đóng trang.</p>' : ''}${x.man ? '' : `<span class="mat p-lon" style="${matHinh(x.hinh || 1)}"></span>`}<h3>${x.ten}</h3>${x.man || x.may ? '' : `<button type="button" class="nutto phu" data-dan="${x.id}">${m.dan === x.id ? 'Cho cầm lá lại' : 'Cho làm người dẫn'}</button>`}${x.may || m.loa === x.id || m.dan ? '' : `<button type="button" class="nutto phu" data-loa="${x.id}">Đọc lời dẫn ở máy này</button>`}${x.id === m.toi ? '<button type="button" class="nutto phu" data-p="hinh">Đổi nhân vật</button>' : `<button type="button" class="nutto phu" data-duoi="${x.id}">${x.may ? 'Bớt người máy này' : x.man ? 'Thôi chiếu' : 'Mời ra khỏi phòng'}</button>`}${nutDong()}`);
}
function bangChieu() {
  const m = P.man, dc = (KN.link ? 'game.bloodflame.app/man' : GOC.replace(/^https?:\/\//, '') + '?man'), co = m.tv.some((x) => x.man);
  bang(`<h3>Chiếu lên màn hình lớn</h3>${co ? '<p>Phòng này đang có một màn hình lớn.</p>' : ''}<p>Trên TV, laptop hoặc iPad, mở trang này:</p><p class="p-dc">${dc}</p><p>rồi gõ mã <b class="p-dc">${m.ma}</b></p>
   <button type="button" class="nutto" data-p="guiman">Gửi link cho máy khác</button><button type="button" class="nutto phu" data-p="thanhman">Máy này thôi chơi, chỉ để chiếu</button>${innerWidth > 900 ? '<button type="button" class="nutto phu" data-p="manday">Vừa chơi vừa chiếu ở máy này</button>' : ''}
   <ul class="p-chieu"><li>${net('cap')}<span>Laptop: cắm dây HDMI vào TV rồi mở trang trên.</span></li><li>${net('tivi')}<span>TV có trình duyệt: mở thẳng trang trên.</span></li><li>${net('song')}<span>iPad, iPhone dư: mở trang trên rồi phản chiếu lên TV. Đừng phản chiếu máy đang cầm lá, cả bàn sẽ thấy lá.</span></li></ul>${nutDong()}`);
}
const guiLink = (url, text) => { if (navigator.share) navigator.share({ title: 'Ma Sói', text, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => baoNho('Đã chép link.'), () => baoNho(url)); };
sanh.addEventListener('click', (e) => {
  moTieng(); const m = P.man, ai = e.target.closest('[data-ai]')?.dataset.ai, l = e.target.closest('[data-s]')?.dataset.s, may = e.target.closest('[data-may]')?.dataset.may; if (!m) return;
  if (may !== undefined) { guiLenh({ op: 'may', so: +may }); return; }
  if (ai) { if (ai === m.toi && m.dan !== m.toi) chonHinh(); else if (m.chu === m.toi) bangNguoi(ai); return; }
  if (l === 'qr') bang(`<div class="to"><strong>${m.ma}</strong>${M_qr.qrSvg(LINK(m.ma))}</div>${nutDong()}`);
  if (l === 'chia') guiLink(LINK(m.ma), `Vào phòng Ma Sói ${m.ma}`); if (l === 'chieu') bangChieu();
  if (l === 'ban') BF.moi_ban({ phong: m.ma }).then((r) => { if (r?.da_moi) baoNho('Đã gửi lời mời.'); }).catch(() => {});
  if (bamLoa(e)) return; if (l === 'vong') { moVong(); return; }
  if (l === 'bat') chiaBai();
  if (l === 'roi') bang('<h3>Rời phòng?</h3><button type="button" class="nutto" data-p="roi">Rời phòng</button>' + nutDong('Ở lại'));
});

/* --- lời dẫn đọc ở máy nào --- */
function veNutTieng() { const on = CUA.laLoa() && !tatTieng; $('#tieng').innerHTML = net(on ? 'tieng' : 'tat'); $('#tieng').setAttribute('aria-label', on ? 'Tắt tiếng máy này' : 'Nghe lời dẫn trên máy này'); }
function datNghe(v) {
  P.nghe = v; nho('msoi_nghe', v ? '1' : null); if (v) { moTieng(); taiTieng(); } else if (!CUA.laLoa()) loa.pause();
  doiNen(!!X && laDem(), ronGiu); veNutTieng(); if (!sanh.hidden) { dsCu = ''; hienSanh(); } baoNho(v ? 'Máy này cũng đọc lời dẫn. Ngồi gần nhau thì đeo tai nghe cho khỏi vang.' : 'Máy này thôi đọc lời dẫn.');
}
/** Chủ phòng chọn máy đọc ngay trên điện thoại; ai cũng bật nghe riêng trên máy mình được. */
function htmlLoa(m) {
  if (m.dan) return `<p><b>${m.tv.find((x) => x.id === m.dan)?.ten ?? ''} dẫn chuyện</b>Các máy đều im.</p>`;
  const man = m.tv.find((x) => x.man && !x.vang), cu = m.tv.find((x) => x.id === m.loa), minh = m.loa === m.toi, chon = m.moiMay ? 'moi' : cu?.man ? 'man' : minh ? 'toi' : 'khac', ten = cu?.man ? 'màn hình lớn' : `máy của ${cu?.ten ?? 'chủ phòng'}`;
  const nut = (v, t, on, tat) => `<button type="button" data-loa="${v}" aria-pressed="${on}" ${tat ? 'disabled' : ''}>${t}</button>`;
  const loiNhan = { man: 'Vặn to loa của màn hình lớn, các điện thoại im.', toi: 'Đặt máy này giữa bàn, vặn to loa.', moi: 'Dành cho bàn không có loa chung. Ngồi gần nhau thì nên đeo tai nghe.', khac: `Đang đọc ở ${ten}.` }[chon];
  return `<p><b>${dieuPhong(m) ? 'Lời dẫn đọc ở đâu' : m.moiMay ? 'Máy nào cũng đọc lời dẫn' : minh ? 'Máy này đọc lời dẫn' : `Lời dẫn đọc ở ${ten}`}</b>${dieuPhong(m) || minh || m.moiMay ? loiNhan : 'Máy bạn đang im, muốn nghe riêng thì bật ở dưới.'}</p>
   ${dieuPhong(m) ? `<div class="chon p-tg" role="group">${nut('man', 'Màn hình lớn', chon === 'man', !man)}${nut('toi', 'Máy này', chon === 'toi')}${nut('moi', 'Mọi máy', chon === 'moi')}</div>` : ''}${minh || m.moiMay ? '' : `<button type="button" class="p-nghe" data-nghe="${P.nghe ? 0 : 1}" aria-pressed="${P.nghe}"><span>Nghe trên máy này</span><i></i></button>`}`;
}
function bamLoa(e) {
  const b = e.target.closest('[data-loa]')?.dataset.loa, ng = e.target.closest('[data-nghe]')?.dataset.nghe, m = P.man; if (ng !== undefined) { datNghe(ng === '1'); if (!menuP.hidden && X) moMenu(); return true; } if (b === undefined || !m) return false;
  P.vuaLoa = performance.now(); const id = b === 'man' ? m.tv.find((x) => x.man && !x.vang)?.id : b === 'toi' ? m.toi : b; const xong = (r) => { if (r.loi) return; if (!menuP.hidden && X) moMenu(); };
  guiLenh(b === 'moi' ? { op: 'loa', moi: true } : { op: 'loa', id, moi: false }).then(xong); if (sanh.hidden === false && !menuP.hidden) menuP.hidden = true; return true;
}

/* --- chỗ ngồi quanh bàn: ba lá tính theo người ngồi sát bên, nên cả bàn phải dùng chung một vòng đúng như ngoài đời --- */
const boDangCo = () => (X ? X.boVai : P.boNay) ?? [], canhTrongBo = () => LA_CANH.filter((v) => boDangCo().includes(v)).map((v) => VAI[v].ten);
const thuTu = (m) => (ghiRo(m) ? X.vong.map((g) => m.ghe[g]) : nguoiCua(m).map((x) => x.id)), xoayVe = (ds, id) => { const i = Math.max(0, ds.indexOf(id)); return [...ds.slice(i), ...ds.slice(0, i)]; };
const nhoVong = (ds) => nho('msoi_vong', P.ma + ':' + xoayVe(ds, [...ds].sort()[0]).join()), daXep = (m) => { const ds = thuTu(m); return nho('msoi_vong') === P.ma + ':' + xoayVe(ds, [...ds].sort()[0]).join(); };
let xepV = null; // { ds: ai đã chạm, theo thứ tự; het: cả vòng; chia: xong thì chia bài luôn }
function moVong(chia = false) {
  const m = P.man, het = xoayVe(thuTu(m), m.toi); let ds = het; // chủ phòng đã tự kéo mặt người ta ở ván trước thì lấy đúng vòng đó mà hỏi
  if (!daXep(m) && !ghiRo(m) && P.xepNho?.length) ds = xoayVe(gopVong(het, P.xepNho), m.toi);
  xepV = { ds, het, chia, xong: true }; veVong();
}
function veVong() {
  const m = P.man, v = xepV, ai = (id) => m.tv.find((x) => x.id === id), n = v.het.length, coMinh = v.het[0] === m.toi, mat = (id) => `<span class="mat" style="${matHinh(ai(id)?.hinh || 1)}"></span>`;
  if (v.xong) {
    const W = Math.min(370, innerWidth - 28), H = n <= 8 ? 290 : n <= 14 ? 340 : 390, { d, cho: c } = choNgoi(n, W, H, { toiDa: 66, chan: 26 }), gon = tenGon(v.ds.map((id, k) => ({ so: k, ten: id === m.toi ? 'Bạn' : ai(id)?.ten ?? '' })), c, W, 12.5); // cùng một kiểu xếp với màn chơi, để nhìn là nhận ra
    const o = v.ds.map((id, k) => `<div class="ng ${id === m.toi ? 'toi' : ''}" style="left:${c[k][0]}px;top:${c[k][1]}px"><i style="${matHinh(ai(id)?.hinh || 1)}"></i><span style="width:${gon[k][1]}px;margin-left:calc((var(--d) - ${gon[k][1]}px)/2)">${gon[k][0]}</span></div>`).join('');
    bang(`<h3>Bàn thật ngồi như vầy?</h3><p>${canhTrongBo().join(', ')} tính theo người ngồi sát bên, nên vòng này phải đúng như ngoài đời.</p><div class="s-ban p-vong" style="--cao:${H}px;--d:${d}px;--co:12.5px;width:${W}px">${o}</div>
     <button type="button" class="nutto" data-p="vongdung">${v.chia ? 'Đúng rồi, chia bài' : 'Đúng rồi'}</button><button type="button" class="nutto phu" data-p="vonglai">Xếp lại</button>${nutDong()}`); return;
  }
  bang(`<h3>Chạm theo vòng bàn</h3><p>${coMinh ? 'Bắt đầu từ người ngồi bên trái bạn, rồi người kế tiếp, đi hết một vòng.' : 'Bắt đầu từ một người bất kỳ, rồi người ngồi bên trái họ, đi hết một vòng.'}</p>
   <div class="p-cho nho">${v.het.filter((id) => id !== m.toi).map((id) => { const k = v.ds.indexOf(id); return `<button type="button" data-cham="${id}" class="${k >= 0 ? 'dang' : ''}">${mat(id)}${k >= 0 ? `<em>${k + (coMinh ? 0 : 1)}</em>` : ''}<b>${ai(id)?.ten ?? ''}</b></button>`; }).join('')}</div>${v.ds.length > (coMinh ? 1 : 0) ? '<button type="button" class="nutto phu" data-p="vonglai">Chạm lại từ đầu</button>' : ''}${nutDong('Thôi')}`);
}
function chamVong(id) { const v = xepV, k = v.ds.indexOf(id); if (k >= 0) v.ds = v.ds.slice(0, k); else v.ds.push(id); if (v.ds.length === v.het.length - 1) v.ds.push(v.het.find((x) => !v.ds.includes(x))); if (v.ds.length === v.het.length) v.xong = true; veVong(); }
function xongVong() {
  const v = xepV, chia = v.chia, m = P.man; menuP.hidden = true; const xong = (r) => { if (r?.loi) return; nhoVong(v.ds); bvCu = ''; if (chia) chiaBai(); else { if (!X) hienSanh(); baoNho('Đã nhớ vòng ngồi của bàn.'); } };
  if (thuTu(m).join() === v.ds.join()) xong(); else guiLenh({ op: 'xep', ds: v.ds }).then(xong);
}
/** Trước khi chia: ai vắng thì hỏi, bộ bài có lá tính chỗ ngồi thì xác nhận vòng ngồi, rồi mới chia. */
function chiaBai(boQuaVang = false) {
  const m = P.man, ds = nguoiCua(m), vg = ds.filter((x) => x.vang); if (!m || m.chu !== m.toi || $('[data-s=bat]', sanh)?.disabled) return;
  if (vg.length && !boQuaVang) { const con = ds.length - vg.length; bang(`<h3>${vg.length} người đang vắng</h3><p>${vg.map((x) => x.ten).join(', ')} đã đóng trang hoặc đang ở ứng dụng khác.</p>${con >= 6 ? `<button type="button" class="nutto" data-p="bovang">Bỏ ra, chơi ${con} người</button>` : ''}<button type="button" class="nutto phu" data-p="vanchia">Vẫn chia cho họ</button>${nutDong('Chờ họ quay lại')}`); return; }
  if (canhTrongBo().length && !daXep(m) && ds.filter((x) => !x.may).length > 1) { moVong(true); return; }
  $('[data-s=bat]', sanh).disabled = true; guiLenh({ op: 'bat_dau' }).then(() => { bvCu = ''; if (!X) hienSanh(); });
}

/* --- bảng giữa ván: tạm dừng, đổi loa, đổi chủ phòng, ai đang vắng --- */
const vangGiua = (m) => (ghiRo(m) ? m.tv.filter((x) => (x.vang || x.thay) && m.ghe.includes(x.id) && X.ban[m.ghe.indexOf(x.id)].song) : []);
function moMenu() {
  const m = P.man, chu = m.chu === m.toi, ten = (id) => m.tv.find((x) => x.id === id)?.ten ?? '', dieu = chu || !!m.d;
  menuP.innerHTML = `<div><h3>${m.dung ? 'Cả bàn đang tạm dừng' : `Phòng ${m.ma}`}</h3>${m.dung ? (dieu ? '<button type="button" class="nutto" data-p="chay">Chơi tiếp</button>' : `<p>Chờ ${ten(m.chu) || 'chủ phòng'} cho chơi tiếp.</p>`) : '<button type="button" class="nutto" data-p="dong">Quay lại ván</button>'}
   ${!m.dung && chu && !m.dan ? '<button type="button" class="nutto phu" data-p="dung">Tạm dừng cả bàn</button>' : ''}${vangGiua(m).map((x) => `<div class="s-hang"><span class="mat" style="${matHinh(x.hinh || 1)}"></span><p><b>${x.ten}</b>${x.may ? 'Đang vắng, người máy cầm tạm.' : 'Đang vắng.'}</p>${!x.may && dieuPhong(m) ? `<button type="button" class="nutto phu" data-thay="${x.id}">Người máy cầm tạm</button>` : ''}</div>`).join('')}<div class="s-hang cot">${htmlLoa(m)}</div>
   <div class="p-hai">${[!chu && m.v ? ['chu', 'Nhận làm chủ phòng'] : 0, canhTrongBo().length && dieuPhong(m) && ghiRo(m) ? ['vong', 'Sửa chỗ ngồi'] : 0, ['qr', 'Mã phòng'], ['chieu', 'Chiếu lên màn hình lớn'], (m.v || m.x) && !chiCoMay(m) ? ['roivan', 'Rời ván'] : 0, dieu ? ['bo', 'Bỏ ván này'] : 0].filter(Boolean).map(([l, t]) => `<button type="button" class="nutto phu" data-p="${l}">${t}</button>`).join('')}</div></div>`;
  menuP.hidden = false;
}
menuP.addEventListener('click', (e) => {
  moTieng(); if (bamLoa(e)) return; { const nh = e.target.closest('[data-nhan]')?.dataset.nhan, ch = e.target.closest('[data-cham]')?.dataset.cham, th = e.target.closest('[data-thay]')?.dataset.thay; if (nh) { menuP.hidden = true; P.lanXin = 0; xin({ ...P.xinCu, nhan: nh }); return; } if (ch) { chamVong(ch); return; } if (th) { guiLenh({ op: 'thay_may', id: th }).then((r) => { if (r.loi === 'con_mo') baoNho(`${r.chu} vừa mở lại máy rồi.`); if (!menuP.hidden) moMenu(); }); return; } }
  const l = e.target.closest('[data-p]')?.dataset.p, h = e.target.closest('[data-hinh]')?.dataset.hinh, dn = e.target.closest('[data-dan]')?.dataset.dan, dd = e.target.closest('[data-duoi]')?.dataset.duoi;
  if (h) { menuP.hidden = true; const x = P.man.tv.find((q) => q.id === P.man.toi), cu = P.man.tv.find((q) => q.hinh === +h && q.id !== x.id); if (cu?.may) cu.hinh = x.hinh; x.hinh = +h; hienSanh(); guiLenh({ op: 'hinh', n: +h }); return; }
  if (dn) { menuP.hidden = true; guiLenh({ op: 'dan', id: P.man.dan === dn ? null : dn }); return; } if (dd) { menuP.hidden = true; guiLenh({ op: 'duoi', id: dd }); return; } if (!l) return;
  if (l === 'khac') { menuP.hidden = true; const { nhan: _, ...d } = P.xinCu; xin({ ...d, khac: true }); return; } if (l === 'thulai') { P.lanXin = 0; xin(P.xinCu); return; }
  if (l === 'vong') { moVong(); return; } if (l === 'vonglai') { xepV.xong = false; xepV.ds = xepV.het[0] === P.man.toi ? [P.man.toi] : []; veVong(); return; } if (l === 'vongdung') { xongVong(); return; }
  if (l === 'vanchia') { menuP.hidden = true; chiaBai(true); return; } if (l === 'bovang') { menuP.hidden = true; guiLenh({ op: 'don' }).then((r) => { if (r.loi) return; hienSanh(); if (P.man.cai.la === null) chiaBai(); else baoNho('Đã bỏ người vắng ra. Xem lại bộ bài rồi chia.'); }); return; }
  if (l === 'qr') { bang(`<div class="to"><strong>${P.ma}</strong>${M_qr.qrSvg(LINK(P.ma))}</div><p>Ai lỡ thoát thì quét mã này, chọn đúng mặt mình là về lại chỗ cũ.</p>${nutDong()}`); return; }
  if (l === 'chichieu' || l === 'cahai') { const xong = P.traLoiGhe; P.traLoiGhe = null; menuP.hidden = true; (l === 'chichieu' ? traGhe($('#n-ma')?.value.trim().toUpperCase() || thamPhong) : Promise.resolve()).then(() => xong?.()); return; }
  if (l === 'thanhman') { const giua = X && X.pha !== 'ket_thuc' && P.man?.v; bang(`<h3>Dùng máy này để chiếu?</h3><p>${giua ? 'Người máy sẽ cầm tiếp lá của bạn tới hết ván.' : 'Bạn sẽ thôi giữ ghế trong phòng này.'}</p><button type="button" class="nutto" data-p="thanhmanthat">Chỉ để chiếu</button>${nutDong('Chơi tiếp')}`); return; }
  if (l === 'thanhmanthat') { const ma = P.ma; menuP.hidden = true; guiLenh({ op: 'nhuong_ghe' }).then((r) => { if (r.loi && r.loi !== 'khong_trong_phong') return; nho('msoi_phong', null); location.href = '?man=' + ma; }); return; }
  if (l === 'roivan') { bang(`<h3>Rời ván này?</h3><p>${P.man.v ? 'Người máy sẽ cầm tạm lá của bạn, cả bàn không phải chờ.' : 'Bạn đang xem ván này.'} ${P.man.v ? 'Đổi ý thì mở lại trang này là cầm tiếp.' : 'Quét lại mã để vào ván sau.'}</p><button type="button" class="nutto" data-p="roivanthat">Rời ván</button>${nutDong('Chơi tiếp')}`); return; }
  if (l === 'roivanthat') { goi({ op: 'lenh', l: { op: 'nhuong_ghe' } }).then((r) => { if (!r.loi || r.loi === 'khong_trong_phong') { menuP.hidden = true; roiPhong(''); } else baoNho(LOI[r.loi] ?? 'Chưa rời được, thử lại nhé.'); }); return; }
  if (l === 'hinh') { chonHinh(); return; } if (l === 'chieu') { bangChieu(); return; } if (l === 'guiman') { guiLink(LINK_MAN(P.ma), 'Mở trên TV, laptop hoặc iPad'); return; } if (l === 'manday') { window.open(LINK_MAN(P.ma), '_blank'); menuP.hidden = !P.man?.dung; return; }
  if (l === 'dong') { menuP.hidden = true; clearTimeout(P.henXin); } if (l === 'dung' || l === 'chay') guiLenh({ op: 'dung', bat: l === 'dung' }); if (l === 'chu') { menuP.hidden = true; guiLenh({ op: 'chu' }); }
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
$('#qua').onclick = () => (phong ? CUA.toiKhucSau() : nhay());
$('#vesanh').onclick = () => hienNha();

/* --- mở trang: đang ở phòng nào thì vào lại phòng đó --- */
(async () => {
  if (LA_TV && !trangMan) { location.replace('?man=' + (thamPhong || nho('msoi_phong') || '')); return; } // TV mở nhầm trang người chơi thì sang trang chiếu
  P.bf = window.BF ? await BF.san().catch(() => null) : null; if (!nho('msoi_ten') && P.bf?.nguoi && !P.bf.nguoi.khach && P.bf.nguoi.ten) nho('msoi_ten', String(P.bf.nguoi.ten).slice(0, 24));
  await khoaTheoTaiKhoan();
  if (trangMan) { hienNha(); return; } // màn lớn luôn chờ một cú chạm, để được mở tiếng và phóng to
  const cu = nho('msoi_phong' + DUOI), ma = thamPhong.length === 4 ? thamPhong : cu;
  if (ma) { P.ma = ma; const r = await goi({ op: 'xem' }, 1); if (!r.loi) { vaoRoi(r); return; } if (r.loi === 'khong_trong_phong' && ma === cu && nho('msoi_ten')) { await vaoLai(); return; } P.ma = null; if (r.loi !== 'mang' && ma === cu) nho('msoi_phong' + DUOI, null); if (r.loi === 'bi_moi_ra' && ma === cu) { hienNha(LOI.bi_moi_ra); return; } }
  hienNha();
})();

}

/* ---------- mưa, tuyết ---------- */
const hat = Array.from({ length: 90 }, () => [Math.random(), Math.random(), Math.random()]);
const it = matchMedia('(prefers-reduced-motion:reduce)').matches;
function troi() {
  requestAnimationFrame(troi); if (!X || !dang || it) return;
  const k = laDem() ? X.troi : null;
  for (const c of $('.canh').querySelectorAll('canvas')) {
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
window.__van = { ep: (m) => { if (!phong) nhanVan(m); }, kho: () => !!khoTieng, gio: () => luc, tang: (ms) => { luc += ms; }, xem: () => V, pha: () => X?.pha, goi: () => X?.goi, noi: () => dangNoi, nhay, may: () => s, dan: () => D, lenhDan, nhip: buoc, cai: () => cai, dat: (c) => { cai = { ...cai, ...c }; veMo(); }, phong: () => phong, man: () => manLon, hienY };
}
