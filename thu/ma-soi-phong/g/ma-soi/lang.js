window.NHA={"1": {"w": 431.2, "h": 302.4, "cua": [-35.7, -70.7, 32.9, 88.9], "noc": -291.9, "den": [71.4, -145.2]}, "2": {"w": 434.0, "h": 302.4, "cua": [-35.0, -70.7, 32.9, 88.9], "noc": -292.6, "den": [72.1, -145.2]}, "3": {"w": 434.0, "h": 302.4, "cua": [-35.7, -70.7, 32.9, 88.9], "noc": -291.9, "den": [71.4, -145.2]}, "4": {"w": 431.2, "h": 299.6, "cua": [-35.7, -72.8, 32.9, 88.9], "noc": -289.8, "den": [71.4, -147.3]}, "5": {"w": 431.2, "h": 302.4, "cua": [-36.4, -72.8, 32.9, 88.9], "noc": -294.0, "den": [70.7, -147.3]}, "6": {"w": 434.0, "h": 302.4, "cua": [-35.7, -72.8, 32.9, 88.9], "noc": -293.3, "den": [71.4, -147.3]}, "7": {"w": 434.0, "h": 302.4, "cua": [-34.3, -72.1, 32.9, 88.9], "noc": -288.4, "den": [72.8, -146.6]}, "8": {"w": 431.2, "h": 302.4, "cua": [-36.4, -72.1, 32.9, 88.9], "noc": -291.2, "den": [70.7, -146.6]}, "9": {"w": 431.2, "h": 316.4, "cua": [-35.7, -117.2, 32.9, 70.0], "noc": -308.7, "den": [56.7, -176.0]}};

window.CO_SO=1;window.DAU={"1": [109.0, 86.1, 88.7], "2": [108.0, 81.3, 83.8], "3": [115.0, 78.9, 81.3], "4": [101.0, 73.9, 76.2], "5": [135.0, 86.6, 89.2], "6": [99.0, 83.7, 86.2], "7": [102.0, 86.1, 88.7], "8": [124.5, 80.9, 83.3], "9": [112.0, 79.2, 81.6], "10": [103.0, 81.2, 83.6], "11": [109.0, 86.6, 89.2], "12": [105.0, 84.8, 87.4], "13": [113.0, 83.5, 86.0], "14": [113.0, 81.5, 84.0], "15": [105.0, 83.8, 86.4], "16": [139.0, 81.5, 84.0], "17": [105.0, 83.0, 85.5], "18": [119.0, 64.0, 66.0], "19": [152.0, 82.0, 84.5], "20": [152.0, 83.8, 86.4]};
window.CO_NGUOI={1:[223,522],2:[220,493],3:[234,478],4:[202,448],5:[285,525],6:[205,507],7:[208,522],8:[273,490],9:[244,480],10:[213,492],11:[216,525],12:[213,514],13:[230,506],14:[233,494],15:[211,508],16:[287,494],17:[233,503],18:[244,388],19:[267,497],20:[258,508]};

window.AM={"mo": 0.43, "mo_canh": 3.1, "mo_don": 3.7, "trong": 3.6, "trong_ba": 5.6, "trong_don": 5.6, "ga": 2.4, "ga_xa": 3.5, "cho": 4.7, "hu": 6.8, "hu_2": 6.6, "tac_ke": 4.55, "cu": 1.7, "cua": 1.7, "qua": 3.6, "duoc": 1.55, "day": 2.8, "do": 0.72, "go": 0.3, "lat": 0.75, "chuong": 7.6, "sam": 5.65, "la_nam": 2.4, "la_nu": 2.35, "dam_dong": 3.87, "day_treo": 3.02, "phim_tien_tri": 9.2, "phim_soi": 9.2, "nen_dem": [0.12, 13.52], "nen_sang": [0.12, 20.12], "nen_lua": [0.12, 12.62], "nen_mua": [0.12, 18.12], "nen_tre": [0.12, 13.52], "nen_dong": [0.12, 12.62], "nhac_chieu": [0.12, 39.0466], "nhac_dem": [0.12, 51.901], "nhac_tang": [0.12, 30.2215], "nhac_ban": [0.12, 45.2125], "nhac_xu": [0.12, 39.49], "nhac_khuya": [0.12, 42.12]};

/* Tiếng của màn chung: giọng dẫn, tiếng làng, nền trời đất, nhạc từng giai đoạn. Chỉ máy chiếu phát tiếng, điện thoại im.
   Mọi tiếng bám việc cả làng đang nhìn thấy, nên không tiếng nào mách vai của ai. */
(() => {
const AM = window.AM, kho = new Map(), kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), bam = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
let c = null, tong, gNhac, gNen, gLe, gNoi, nhac = null, noi = null, im = false, chayTiep = 0; const nen = {}, dangKeu = new Set();
const nap = (duong) => { if (!kho.has(duong)) kho.set(duong, fetch(duong).then((r) => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)).catch((e) => { kho.delete(duong); console.warn('thiếu tiếng', duong, e); return null; })); return kho.get(duong); };
const loa = (cha, v = 1) => { const g = c.createGain(); g.gain.value = v; g.connect(cha); return g; };
function mo(san) { // san: đường tiếng đã được một cú chạm mở sẵn
  if (c) { c.resume(); return; } const K = window.AudioContext || window.webkitAudioContext; if (!K) return;
  c = san || new K(); const ep = c.createDynamicsCompressor(); ep.threshold.value = -9; ep.ratio.value = 6; ep.attack.value = .004; ep.release.value = .22;
  // chặn đỉnh: sét, trống, tiếng la dồn một lúc thì loa khỏi rè. Bộ nén của trình duyệt tự nâng tiếng lên nên phải hạ bù lại, tiếng thường giữ nguyên độ to.
  const chan = c.createDynamicsCompressor(), bu = c.createGain(); chan.threshold.value = -6; chan.knee.value = 0; chan.ratio.value = 20; chan.attack.value = .001; chan.release.value = .12; bu.gain.value = .675; ep.connect(chan).connect(bu).connect(c.destination);
  tong = loa(ep, im ? 0 : 1); gNhac = loa(tong); gNen = loa(tong); gLe = loa(tong); gNoi = loa(tong, 1.15);
  for (const t of Object.keys(AM)) if (!Array.isArray(AM[t])) nap(`am/${t}.mp3`); for (const t of ['dem', 'sang', 'lua', 'mua', 'tre', 'dong']) moNen(t);
}
async function moNen(t) { const b = await nap(`am/nen_${t}.mp3`); if (!b || nen[t]) return; const s = c.createBufferSource(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = AM['nen_' + t]; const g = loa(gNen, 0); s.connect(g); s.start(0, AM['nen_' + t][0] + Math.random() * 8); nen[t] = g; }
async function keu(t, to = 1, toc = 1, tu = 0) { if (!c) return; const luc = c.currentTime, b = await nap(`am/${t}.mp3`); if (!b) return; if (t.startsWith('phim_')) tu += c.currentTime - luc; /* tiếng phim tải trễ thì vào giữa cho khớp hình */ const s = c.createBufferSource(), g = loa(gLe, to); s.buffer = b; s.playbackRate.value = toc; s.connect(g); s.start(0, tu); dangKeu.add(s); s.onended = () => { dangKeu.delete(s); g.disconnect(); }; }
const NHAC = 1.6, NEN = .7; // cán cân chung: nhạc nghe rõ hơn nền trời đất, cả hai nhường giọng dẫn
function doiNhac(t, to = .5, tu = 0) { to *= NHAC; // sang bản khác thì tan chéo, cùng bản thì chỉ chỉnh to nhỏ
  if (!c) return; const now = c.currentTime; if (nhac && nhac.t === t) { nhac.g.gain.setTargetAtTime(to, now, .7); return; }
  if (nhac) { const cu = nhac; cu.g.gain.cancelScheduledValues(now); cu.g.gain.setTargetAtTime(0, now, t ? .55 : .12); setTimeout(() => { try { cu.s && cu.s.stop(); } catch { /* chưa kịp chạy */ } cu.g.disconnect(); if (!nhac || nhac.t !== cu.t) kho.delete(`am/nhac_${cu.t}.mp3`); }, 3500); nhac = null; }
  if (!t) return; const m = { t, g: loa(gNhac, 0), s: null }; nhac = m; nap(`am/nhac_${t}.mp3`).then((b) => { if (!b || nhac !== m) return; const s = c.createBufferSource(), k = AM['nhac_' + t]; s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = k; s.connect(m.g); s.start(0, k[0] + tu); m.s = s; m.g.gain.setTargetAtTime(to, c.currentTime, .6); });
}
/** Nhạc, nền và tiếng lẻ nhỏ lại trong lúc có giọng dẫn. */
function nhuong(dai) { if (!c) return; const t = c.currentTime; for (const [g, v] of [[gNhac, .42], [gNen, .5], [gLe, .75]]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, .09); g.gain.setTargetAtTime(1, t + dai, .35); } }
async function doc(m) { if (!c) return; const b = await nap(`tieng/${m}.mp3`); if (!b) return; if (noi) { try { noi.stop(); } catch { /* đã dứt */ } } const s = c.createBufferSource(); s.buffer = b; s.connect(gNoi); s.start(); noi = s; nhuong(b.duration); s.onended = () => { if (noi === s) noi = null; }; }

/* tiếng gỗ, cửa, đuốc tự bám hình: thấy quân cờ chạm đất thì kêu, cửa khép thì kêu */
let truoc = null, gioGo = {};
const hang = (k, cach, f) => { const t = c.currentTime; if (t - (gioGo[k] || -9) < cach) return; gioGo[k] = t; f(); };
function bamHinh(S, canh) {
  const nay = S.nguoi.map((p) => (p.al > .3 ? p.nay || 0 : 0)), cu = truoc; truoc = { canh, N: S.N, cao: nay.map((v, i) => (cu && cu.N === S.N ? Math.max(v, cu.ha[i] ? 0 : cu.cao[i]) : v)), ha: [], cua: [...S.cua], duoc: S.duoc.map((d) => d.k), bong: new Set(S.bong.map((b) => `${b.i}.${b.loai}`)) };
  if (!cu || cu.N !== S.N || cu.canh !== canh) { truoc.ha = nay.map(() => false); return; }
  nay.forEach((v, i) => { const roi = truoc.cao[i] > .28 && v < .1; truoc.ha[i] = roi; if (roi) hang('go', .055, () => keu('go', .16 + .1 * bam(i), .8 + bam(i + 3) * .45)); });
  S.cua.forEach((v, i) => { if (cu.cua[i] > .5 && v <= .5) hang('cua', .16, () => keu('cua', .2, .9 + bam(i) * .25, .8)); });
  S.duoc.forEach((d, i) => { if ((cu.duoc[i] || 0) <= .42 && d.k > .42) hang('duoc', .07, () => keu('duoc', .34, .88 + bam(i + 7) * .3)); });
  for (const k of truoc.bong) if (!cu.bong.has(k)) hang('bong', .12, () => keu('go', .13, 1.7 + bam(+k.split('.')[0]) * .5));
}
function theo(S, C, t) { // nền trời đất theo giờ và thời tiết của khung hình
  if (!c) return; const L = S.L, duoc = Math.max(S.vongDuoc || 0, S.lua || 0, kep(S.duoc.filter((d) => d.chay > 0 && !d.tat).length / 5)), d = typeof C.dong === 'function' ? C.dong(t) : C.dong || 0;
  const v = { dem: kep((L - 1.2) / .7) * (1 - .8 * S.mua) * 1.5, sang: kep(1 - (L - .1) / .8) * .8, lua: duoc * 1.1, mua: S.mua * 1.5, tre: kep((S.gio - .3) / 1.6) * 1.5, dong: d };
  for (const k in v) if (nen[k]) nen[k].gain.setTargetAtTime(v[k] * NEN, c.currentTime, k === 'dong' ? .15 : .5); bamHinh(S, C.id);
}
const dut = () => { for (const s of dangKeu) try { s.stop(); } catch { /* đã dứt */ } if (noi) try { noi.stop(); } catch { /* đã dứt */ } if (c) for (const g of [gNhac, gNen, gLe]) { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(1, c.currentTime, .1); } };
window.TIENG = { mo, keu, doiNhac, doc, theo, dut, nhuong, quen: () => { truoc = null; }, dung: () => c && c.suspend(), tatTieng: (v) => { im = v; if (c) tong.gain.setTargetAtTime(v ? 0 : 1, c.currentTime, .05); }, c: () => c, tong: () => tong, nhacDang: () => nhac && nhac.t };
})();

/* Bút vẽ của màn chiếu. Mọi hình là một miếng chữ nhật có màu nhuộm, độ xám, độ trong; gom lại rồi đưa cho card đồ hoạ vẽ một lượt.
   Có WebGL thì dùng WebGL (TV, iPad, máy tính đều có). Không có thì vẽ bằng canvas thường, cùng một cách gọi.
   Nhuộm màu và làm xám nằm ngay trong lúc vẽ nên không cần giữ thêm bản sao nào của hình. */
(() => {
const O = 2048, trang = [1, 1, 1];
window.taoBut = (cv, W, H) => {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) || cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
  return gl ? butGL(cv, gl, W, H) : but2D(cv, W, H);
};
/* tấm chung: quầng sáng, hình tròn, chữ, đầu người, mảnh nhỏ. Đầy thì xoá chữ cũ xếp lại. */
function tamChung() {
  const c = document.createElement('canvas'); c.width = c.height = O; const x = c.getContext('2d'); let px = 0, py = 0, cao = 0; const o = new Map();
  return { c, x, o, lay(k, w, h, ve) { let r = o.get(k); if (r) return r; w = Math.ceil(w); h = Math.ceil(h); if (px + w + 4 > O) { px = 0; py += cao + 4; cao = 0; } if (py + h + 4 > O) return null;
    r = { x: px + 2, y: py + 2, w, h, k }; px += w + 4; cao = Math.max(cao, h); x.save(); x.beginPath(); x.rect(r.x - 1, r.y - 1, w + 2, h + 2); x.clip(); x.translate(r.x, r.y); ve(x, w, h); x.restore(); o.set(k, r); r.moi = true; return r; },
    xoa() { o.clear(); px = py = cao = 0; x.clearRect(0, 0, O, O); } };
}
/* phần chung của hai loại bút: phép dời, xoay, và các hình ghép từ miếng nhỏ */
function nen(b, W, H) {
  let m = [1, 0, 0, 1, 0, 0]; const chong = [], tam = tamChung(); b.tam = tam; b.mo = 1; b.m = () => m;
  b.giu = () => { chong.push([m, b.mo]); }; b.tra = () => { [m, b.mo] = chong.pop(); }; b.dau = () => { m = [1, 0, 0, 1, 0, 0]; chong.length = 0; b.mo = 1; };
  b.doi = (x, y) => { m = [m[0], m[1], m[2], m[3], m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
  b.xoay = (a) => { const c = Math.cos(a), s = Math.sin(a); m = [m[0] * c + m[2] * s, m[1] * c + m[3] * s, m[2] * c - m[0] * s, m[3] * c - m[1] * s, m[4], m[5]]; };
  b.co = (x, y = x) => { m = [m[0] * x, m[1] * x, m[2] * y, m[3] * y, m[4], m[5]]; };
  const doi1 = (k, w, h, ve) => { let r = tam.lay(k, w, h, ve); if (!r) { b.xaTam(); tam.xoa(); r = tam.lay(k, w, h, ve); } return r; };
  const mieng = (r, x, y, w, h, o) => b.manh(null, r.x, r.y, r.w, r.h, x, y, w, h, o);
  const tron = () => doi1('tron', 128, 128, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); });
  const quang = () => doi1('quang', 256, 256, (x) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  const vuong = () => doi1('vuong', 8, 8, (x) => { x.fillStyle = '#fff'; x.fillRect(-2, -2, 12, 12); });
  b.quang = (mau, x, y, w, h, mo = 1, cong = false) => mieng(quang(), x, y, w, h, { mau, mo, cong }); // đốm sáng tan dần, màu [r,g,b] 0–255
  b.tron = (mau, x, y, rx, ry, mo = 1) => mieng(tron(), x - rx, y - ry, rx * 2, ry * 2, { mau, mo });
  b.to = (mau, x, y, w, h, mo = 1) => { const r = vuong(); b.manh(null, r.x + 2, r.y + 2, 4, 4, x, y, w, h, { mau, mo }); };
  b.duong = (mau, x0, y0, x1, y1, day, mo = 1) => { const d = Math.hypot(x1 - x0, y1 - y0); b.giu(); b.doi(x0, y0); b.xoay(Math.atan2(y1 - y0, x1 - x0)); b.to(mau, 0, -day / 2, d, day, mo); b.tra(); };
  b.rieng = (k, w, h, ve, x, y, rw, rh, o) => mieng(doi1(k, w, h, ve), x, y, rw, rh, o || {}); // hình tự vẽ một lần rồi dùng lại
  const doChu = document.createElement('canvas').getContext('2d'), rongChu = new Map();
  b.rong = (s, font) => { const k = font + s; let r = rongChu.get(k); if (r === undefined) { if (rongChu.size > 900) rongChu.clear(); doChu.font = font; r = doChu.measureText(s).width; rongChu.set(k, r); } return r; };
  b.quenRong = () => rongChu.clear();
  /* chữ: vẽ một lần theo cỡ tròn, lần sau chỉ dán lại */
  b.chu = (s, x, y, co, mau, { font = '400 %px "Alfa Slab One", Georgia, serif', vien = 'rgba(8,4,3,.85)', can = 'center', mo = 1, toiDa = 0 } = {}) => {
    if (!s) return; const nac = co < 60 ? Math.max(14, Math.ceil(co / 4) * 4) : Math.ceil(co / 20) * 20, f = font.replace('%', nac), le = vien ? nac * .14 : 2, w = b.rong(s, f), k = nac / co, rw = Math.min(w + le * 2 + 4, O - 8), rh = nac * 1.5 + le * 2;
    const r = doi1(`c|${f}|${mau}|${vien}|${s}`, rw, rh, (q) => { q.font = f; q.textAlign = 'left'; q.textBaseline = 'middle'; if (vien) { q.lineWidth = nac * .2; q.lineJoin = 'round'; q.strokeStyle = vien; q.strokeText(s, le + 2, rh / 2); } q.fillStyle = mau; q.fillText(s, le + 2, rh / 2); });
    let W1 = r.w / k, H1 = r.h / k; if (toiDa && W1 > toiDa) W1 = toiDa; mieng(r, can === 'center' ? x - W1 / 2 : x, y - H1 / 2, W1, H1, { mo }); };
  return b;
}
const mauSo = (o) => { const t = o.nhuom || trang; if (!o.mau) return t; return [o.mau[0] / 255, o.mau[1] / 255, o.mau[2] / 255]; };

function butGL(cv, gl, W, H) {
  const hai = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext, MAX = 2000;
  const VS = 'attribute vec2 p;attribute vec2 u;attribute vec4 c;attribute vec2 e;varying vec2 vu;varying vec4 vc;varying vec2 ve;varying vec2 vm;uniform vec2 k;void main(){vu=u;vc=c;ve=e;vm=p*k;gl_Position=vec4(vm.x*2.-1.,1.-vm.y*2.,0.,1.);}';
  const FS = (che) => `precision mediump float;varying vec2 vu;varying vec4 vc;varying vec2 ve;varying vec2 vm;uniform sampler2D t;${che ? 'uniform sampler2D n;' : ''}void main(){vec4 q=texture2D(t,vu);float x=dot(q.rgb,vec3(.3,.59,.11));vec3 r=mix(q.rgb,x*vec3(.80,.77,.72),ve.x)*vc.rgb;float a=vc.a${che ? '*texture2D(n,vm).a' : ''};gl_FragColor=vec4(r*a,q.a*a*(1.-ve.y));}`;
  let ct, vb, ib, hinh, tamTex, tronTex, mat = false;
  const dich = (l, s) => { const x = gl.createShader(l); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const dungCT = (che) => { const p = gl.createProgram(); gl.attachShader(p, dich(gl.VERTEX_SHADER, VS)); gl.attachShader(p, dich(gl.FRAGMENT_SHADER, FS(che))); ['p', 'u', 'c', 'e'].forEach((x, i) => gl.bindAttribLocation(p, i, x)); gl.linkProgram(p); gl.useProgram(p); gl.uniform1i(gl.getUniformLocation(p, 't'), 0); if (che) gl.uniform1i(gl.getUniformLocation(p, 'n'), 1); gl.uniform2f(gl.getUniformLocation(p, 'k'), 1 / W, 1 / H); return p; };
  const B = 40, dl = new ArrayBuffer(MAX * 4 * B), f = new Float32Array(dl); let n = 0, tex = null, che = false, ve1 = 0;
  const b = nen({ loai: 'gl' }, W, H);
  function moi() { // dựng lại từ đầu, cả khi trình duyệt lấy mất card đồ hoạ rồi trả lại
    ct = [dungCT(false), dungCT(true)]; hinh = new Map(); vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, dl.byteLength, gl.DYNAMIC_DRAW);
    ib = gl.createBuffer(); const i = new Uint16Array(MAX * 6); for (let j = 0; j < MAX; j++) i.set([0, 1, 2, 2, 1, 3].map((q) => q + j * 4), j * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW);
    [[2, 0], [2, 8], [4, 16], [2, 32]].forEach(([s, o], j) => { gl.enableVertexAttribArray(j); gl.vertexAttribPointer(j, s, gl.FLOAT, false, B, o); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); tamTex = null; tex = null; n = 0; b.tam.xoa(); b.quenRong();
  }
  function nap(h, giuNho) { // hình lớn có đủ bậc thu nhỏ nên không răng cưa, không lấp lánh
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); let w = h.naturalWidth || h.width, q = h.naturalHeight || h.height, goc = h; const mu = (v) => 2 ** Math.round(Math.log2(v));
    if (!hai && !giuNho) { const c = document.createElement('canvas'); c.width = Math.min(2048, mu(w)); c.height = Math.min(2048, mu(q)); c.getContext('2d').drawImage(h, 0, 0, c.width, c.height); goc = c; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, goc); for (const x of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (giuNho) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } return { t, w, h: q }; }
  const layTex = (h) => { let r = hinh.get(h); if (!r) { xa(); r = nap(h); hinh.set(h, r); } return r; };
  function dongTam() { // chữ và mảnh mới vẽ thì chép đúng phần mới lên card
    const moi1 = [...b.tam.o.values()].filter((r) => r.moi); if (!moi1.length && tamTex) return; if (!tamTex) { tamTex = nap(b.tam.c, true); tronTex = tamTex.t; } else { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tamTex.t); for (const r of moi1) { const x0 = Math.max(0, r.x - 1), y0 = Math.max(0, r.y - 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, gl.RGBA, gl.UNSIGNED_BYTE, b.tam.x.getImageData(x0, y0, Math.min(O - x0, r.w + 2), Math.min(O - y0, r.h + 2))); } } moi1.forEach((r) => { r.moi = false; }); tex = null; }
  function xa() { if (!n) return; const c = tex; if (c === b) dongTam(); gl.useProgram(ct[che ? 1 : 0]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c === b ? tamTex.t : c.t); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f.subarray(0, n * 40)); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); ve1++; n = 0; tex = c; }
  b.xaTam = () => xa();
  b.manh = (h, sx, sy, sw, sh, x, y, w, hh, o = {}) => {
    const mo = b.mo * (o.mo ?? 1); if (mo <= .003) return; const t = h ? layTex(h) : b, tw = h ? t.w : O, th = h ? t.h : O; if (t !== tex) { xa(); tex = t; } if (n >= MAX) xa();
    const m = b.m(), c = mauSo(o), xam = o.xam || 0, cong = o.cong ? 1 : 0, u0 = sx / tw, v0 = sy / th, u1 = (sx + sw) / tw, v1 = (sy + sh) / th; let i = n * 40;
    for (let q = 0; q < 4; q++) { const px = q & 1 ? x + w : x, py = q & 2 ? y + hh : y; f[i++] = m[0] * px + m[2] * py + m[4]; f[i++] = m[1] * px + m[3] * py + m[5]; f[i++] = q & 1 ? u1 : u0; f[i++] = q & 2 ? v1 : v0; f[i++] = c[0]; f[i++] = c[1]; f[i++] = c[2]; f[i++] = mo; f[i++] = xam; f[i++] = cong; } n++; };
  b.hinh = (h, x, y, w, hh, o) => h && b.manh(h, 0, 0, h.naturalWidth || h.width, h.naturalHeight || h.height, x, y, w, hh, o);
  b.batChe = (h) => { const t = layTex(h); xa(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.t); che = true; }; b.tatChe = () => { xa(); che = false; };
  b.batDau = () => { if (mat) return false; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.05, .03, .027, 1); gl.clear(gl.COLOR_BUFFER_BIT); b.dau(); tex = null; n = 0; ve1 = 0; return true; };
  b.xong = () => { xa(); b.luot = ve1; }; b.nap = (h) => { if (h && !mat) { xa(); layTex(h); } }; b.bo = (h) => { const r = hinh.get(h); if (r) { gl.deleteTexture(r.t); hinh.delete(h); } };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); mat = true; }); cv.addEventListener('webglcontextrestored', () => { moi(); mat = false; }); moi(); return b;
}
function but2D(cv, W, H) { // máy không có WebGL: nhuộm màu bằng bản sao, làm tròn vài bậc cho ít bản
  const g = cv.getContext('2d', { alpha: false }), b = nen({ loai: '2d' }, W, H), kho = new Map(); let che = null, lop = null, gl2 = null; b.xaTam = () => {};
  const ban = (h, c, xam) => { const q = c.map((v) => Math.round(v * 8) / 8), x4 = Math.round(xam * 4) / 4; if (q.every((v) => v === 1) && !x4) return h; let k = kho.get(h); if (!k) kho.set(h, (k = new Map())); const kk = q.join() + x4; let r = k.get(kk); if (r) return r; if (k.size > 5) k.delete(k.keys().next().value);
    r = document.createElement('canvas'); r.width = h.naturalWidth || h.width; r.height = h.naturalHeight || h.height; const x = r.getContext('2d'); x.drawImage(h, 0, 0); if (x4) { x.globalAlpha = x4; x.globalCompositeOperation = 'saturation'; x.fillStyle = '#777'; x.fillRect(0, 0, r.width, r.height); x.globalAlpha = 1; } x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${q.map((v) => Math.min(255, v * 255 * (1 - .24 * x4)))})`; x.fillRect(0, 0, r.width, r.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(h, 0, 0); k.set(kk, r); return r; };
  const manhMau = new Map();
  b.manh = (h, sx, sy, sw, sh, x, y, w, hh, o = {}) => { const mo = b.mo * (o.mo ?? 1); if (mo <= .003 || !w || !hh) return; let src = h; const c = mauSo(o); if (h) src = ban(h, c, o.xam || 0); else if (c.some((v) => v < .999)) { const k = `${sx},${sy},${sw},${sh},${c.map((v) => Math.round(v * 16))}`; let r = manhMau.get(k); if (!r) { if (manhMau.size > 160) manhMau.clear(); r = document.createElement('canvas'); r.width = Math.max(1, sw); r.height = Math.max(1, sh); const q = r.getContext('2d'); q.drawImage(b.tam.c, sx, sy, sw, sh, 0, 0, sw, sh); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${c.map((v) => v * 255)})`; q.fillRect(0, 0, sw, sh); manhMau.set(k, r); } src = r; sx = sy = 0; } else src = b.tam.c;
    const G = che ? gl2 : g, k = cv.width / W, m = b.m(); G.setTransform(m[0] * k, m[1] * k, m[2] * k, m[3] * k, m[4] * k, m[5] * k); G.globalAlpha = Math.min(1, mo); G.globalCompositeOperation = o.cong ? 'lighter' : 'source-over'; G.drawImage(src, sx, sy, sw, sh, x, y, w, hh); };
  b.hinh = (h, x, y, w, hh, o) => h && b.manh(h, 0, 0, h.naturalWidth || h.width, h.naturalHeight || h.height, x, y, w, hh, o);
  b.batChe = (h) => { if (!lop) { lop = document.createElement('canvas'); gl2 = lop.getContext('2d'); } if (lop.width !== cv.width) { lop.width = cv.width; lop.height = cv.height; } gl2.setTransform(1, 0, 0, 1, 0, 0); gl2.globalCompositeOperation = 'source-over'; gl2.clearRect(0, 0, lop.width, lop.height); che = h; };
  b.tatChe = () => { gl2.setTransform(1, 0, 0, 1, 0, 0); gl2.globalAlpha = 1; gl2.globalCompositeOperation = 'destination-in'; gl2.drawImage(che, 0, 0, lop.width, lop.height); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(lop, 0, 0); che = null; };
  b.batDau = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0d0807'; g.fillRect(0, 0, cv.width, cv.height); b.dau(); return true; }; b.xong = () => {}; b.nap = () => {}; b.bo = (h) => kho.delete(h); return b;
}
})();

/* Màn chiếu lớn của Ma Sói, bản mẫu. Mọi thứ là hàm của (cảnh, giây) nên tua tới đâu cũng ra đúng hình đó.
   Chỉ dùng điều cả làng đã được biết: ai chết, ai bị nghi, ai bị treo. Không có vai của ai trong tệp này. */
(() => {
const W = 1920, H = 1080;
const TEN = ['Khánh', 'Bà Tư', 'Tí', 'Bà Năm', 'Đạt', 'Vy', 'Thầy Bảo', 'Phúc', 'Bin', 'Dì Sáu', 'Hải', 'Linh', 'Quân', 'My', 'Cụ Đồ', 'Trang', 'Long', 'Bống', 'Tuấn', 'Ông Lý'];
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const doan = (t, a, b) => kep((t - a) / (b - a));
const em = (k) => k * k * (3 - 2 * k);
const nay = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.cos(k * Math.PI * 2.5) * Math.exp(-k * 5));
const mix = (a, b, k) => a + (b - a) * k;
const bam = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- hình ---------- */
const HINH = {};
const nap = (ten) => new Promise((ok) => { const i = new Image(); i.onload = () => { HINH[ten] = i; ok(); }; i.onerror = () => { console.warn('thiếu hình', ten); ok(); }; i.src = `img/${ten}.webp`; });
const DS = ['nen0', 'nen1', 'nen2', 'nen3', 'troi', 'trang'];
for (let n = 1; n <= 9; n++) DS.push(`nha${n}_tat`, `nha${n}_mo`, `nha${n}_den`);
for (let n = 1; n <= 20; n++) DS.push(`nguoi${n}`);
for (let n = 1; n <= 20; n++) if (window.CO_SO) DS.push(`nguoi${n}_so`);
DS.push('qua_dau', 'qua_bay', 'qua_vo', 'duoc', 'huong', 'khan', 'day', 'bien', 'thong_long', 'quan_tai', 'bat_nhang', 'den_tang');

// Sắc của hình rời ở bốn mức sáng: ngày, chiều, đêm, đêm bão.
const SAC = [null, ['#e58a5c', .92], ['#46568c', .9], ['#5a3440', .82]];
/* ---------- xếp nhà: đúng N người là đúng N căn ---------- */
// mỗi bên m căn → các hàng [số căn, chân nhà, cỡ, mép trong]. Số đo từng kiểu nhà (cửa, nóc, đèn) ở nha.js.
const GHE = Array.from({ length: 20 }, (_, i) => ((i + 8) % 20) + 1), soHinh = (i) => GHE[i % 20], tenNha = (i) => (window.SK.TENGHE ? window.SK.TENGHE[i] ?? '' : TEN[GHE[i % 20] - 1]); // 12 ghế đầu dùng hình 9–20, rồi tới 1–8
const HANG = {
  3: [[2, 640, .70, 700], [1, 868, .92, 560]],
  4: [[2, 640, .70, 700], [2, 868, .74, 640]],
  5: [[3, 622, .52, 720], [2, 868, .74, 640]],
  6: [[2, 608, .60, 690], [2, 736, .66, 660], [2, 878, .72, 630]],
  7: [[3, 604, .52, 725], [2, 736, .66, 660], [2, 878, .72, 630]],
  8: [[3, 604, .52, 725], [3, 730, .54, 690], [2, 878, .72, 630]],
  9: [[3, 604, .52, 725], [3, 730, .54, 690], [3, 872, .55, 640]],
  10: [[3, 598, .47, 725], [3, 700, .50, 690], [2, 800, .56, 600], [2, 902, .60, 580]],
};
const THU_TU = [1, 4, 6, 8, 3, 7, 5, 9, 2], NHA = window.NHA;
function xepNha(N) {
  const nha = [], trai = Math.ceil(N / 2);
  for (const ben of [0, 1]) {
    const m = ben ? N - trai : trai; let i = 0;
    HANG[m].forEach(([c, y, s, trong], hang) => {
      const r = 430 * s, a = r / 2 - 6, b = trong - r / 2;
      for (let j = 0; j < c; j++, i++) {
        const k = c === 1 ? .55 : j / (c - 1), x = mix(a, b, k) + (hang % 2 && c > 1 ? (j ? 0 : 10) : 0);
        nha.push({ x: ben ? W - x : x, y: y - 10 * k, s, lat: !!ben, kieu: THU_TU[(i + ben * 4) % 9] });
      }
    });
  }
  nha.forEach((h, i) => { const n = NHA[h.kieu], d = h.lat ? -1 : 1; h.i = i; h.d = d; h.do = n;
    h.mx = h.x + d * n.cua[0] * h.s; h.my = h.y + n.cua[1] * h.s; // bậc cửa
h.cs = h.s * .165; // cỡ người lúc đứng ở cửa
    h.ny = h.y + n.noc * h.s; }); // nóc
  // chỗ đứng giữa sân: ít người một hàng, đông thì hai hàng so le, hai đầu cong về phía người xem
  const hang = N <= 7 ? 1 : 2, cot = Math.ceil(N / hang), buoc = Math.min(142, 760 / (cot - 1)), s = kep(buoc / 262, .3, .54), truoc = (h) => h.y - (h.lat ? W - h.x : h.x) * .35;
  const thu = [...nha.filter((h) => !h.lat).sort((p, q) => truoc(q) - truoc(p)), ...nha.filter((h) => h.lat).sort((p, q) => truoc(p) - truoc(q))];
  thu.forEach((h, k) => { const r = k % hang, c = Math.floor(k / hang), so = r ? Math.floor(N / 2) : cot, u = so > 1 ? (c - (so - 1) / 2) * buoc + (hang > 1 && so === cot && N % 2 === 0 ? (r ? 1 : -1) * buoc / 4 : 0) : 0;
    h.cx = W / 2 + u; h.cy = (hang === 1 ? 815 : r ? 872 : 782) + 30 * (u / 400) ** 2; h.ns = s * (r ? 1.03 : .95); });
  return nha;
}

/* ---------- trạng thái mặc định của một khung ---------- */
function moiS(N, nha) {
  return { N, nha, L: 0, mua: 0, gio: .25, suong: 0, chop: 0, trangDo: 0, matTroi: null, trang: null, so: null,
    cam: [W / 2, H / 2, 1], toi: 0, den: nha.map(() => 0), cua: nha.map(() => 0), chet: nha.map(() => 0), nga: nha.map(() => 0),
    nguoi: nha.map((h) => ({ x: h.cx, y: h.cy, s: h.ns, al: 1, so: 0, nay: 0, nghieng: 0 })), qua: [], bong: [], duoc: [], tren: [], chu: '', tieu: null, clip: null, dem: null, den1: null, day: 0, huong: null, lua: 0, vienSang: null };
}
const LOI = {
  toi_dau_1: 'Trời tối rồi. Cả làng về nhà, đóng cửa, tắt đèn. Tất cả nhắm mắt lại.', goi_soi_1: 'Sói, mở mắt. Đêm nay cắn ai?', goi_tien_tri_1: 'Tiên tri, mở mắt. Đêm nay bạn muốn soi ai?', sang_2_1: 'Trời sáng. Mở mắt ra, đếm lại xem còn đủ người không.',
  mat_1_2: 'Sáng nay có một cánh cửa không mở.', ban_1: 'Cả làng bàn đi. Đêm qua có ai nghe tiếng gì lạ không?', con_muoi_giay: 'Mười giây nữa.', bo_phieu: 'Hết giờ nói. Bỏ phiếu đi.', lat_phieu: 'Lật phiếu.',
  ra_mot: 'Mời bước ra giữa làng.', bien_ho: 'Đến lượt bạn nói. Cả làng nghe, đừng ai cắt lời.', treo_hay_tha: 'Nghe xong rồi thì quyết lại. Treo hay tha?', treo: 'Làng đã quyết treo.', toi_3_2: 'Không còn tiếng chó sủa nữa. Có hơi thở ngay sau cánh cửa. Đừng mở mắt.' };

/* ---------- các cảnh ---------- */
// V: người chết đêm qua, B: người bị nghi nhất, Q: người bị nghi thứ nhì
const XB = 770, XQ = 1150, LECH = [0, -1, 1, -2, 2, -3, 3]; // đuốc cắm từ giữa ra hai bên
const vaiCanh = (N) => { const tr = Math.ceil(N / 2); const r = { V: N - 1, B: tr - 1, Q: tr }, e = window.SK?.ep; if (e && e.B < N - 1) { r.B = e.B; r.Q = [tr, tr - 1, tr + 1, 0].find((q) => q !== e.B && q !== e.bau && q !== r.V); } return r; };
const CANH = [
  { id: 'chieu', ten: 'Chiều xuống', dai: 10, tieng: [[.8, 'toi_dau_1']], nhac: [[0, 'chieu', .5]], am: [[.02, 'trong_ba', .5], [8.1, 'mo_canh', .55], [9.1, 'cho', .4]], chay(t, S) {
    S.L = mix(.55, 2, em(doan(t, 0, 8))); S.matTroi = mix(.80, 1.12, doan(t, 0, 6)); S.trang = doan(t, 5, 10) * .3; S.gio = .4;
    S.nha.forEach((h, i) => { const b = 1 + bam(i) * 3, k = em(doan(t, b, b + 2.1)), p = S.nguoi[i];
      p.x = mix(h.cx, h.mx, k); p.y = mix(h.cy, h.my, k); p.s = mix(h.ns, h.cs, k); p.al = 1 - doan(t, b + 1.95, b + 2.15); p.nay = k > 0 && k < 1 ? Math.abs(Math.sin((t - b) * 9)) : 0; p.nghieng = k > 0 && k < 1 ? Math.sin((t - b) * 9) * .09 : 0;
      S.cua[i] = doan(t, b + 1.1, b + 1.4) * (1 - doan(t, b + 2.2, b + 2.45)); const tat = 7 + bam(i + 40) * 2.6; S.den[i] = doan(t, 2 + bam(i + 9) * 2, 3 + bam(i + 9) * 2) * (1 - doan(t, tat, tat + .25)); });
  } },
  // Cắt cảnh của lá: vai có trong bộ thì đêm nào cũng chiếu, người cầm lá đã chết cũng chiếu; phim không có mặt người chơi, không có mục tiêu, không có kết quả.
  { id: 'soi', ten: 'Gọi Sói dậy', dai: 15, tieng: [[.6, 'goi_soi_1']], nhac: [[0, 'dem', .6]], am: [[3.2, 'hu', .85], [4.2, 'phim_soi', 1], [13.8, 'cu', .45]], chay(t, S) {
    S.L = 2 + .3 * em(doan(t, 1, 4)); S.trang = .3 + t * .006; S.gio = .9; S.suong = .55; S.nguoi.forEach((p) => { p.al = 0; });
    S.matRung = doan(t, 2.6, 3) * (1 - doan(t, 3.9, 4.2)); S.cam = [W / 2, mix(H / 2, 430, em(doan(t, 0, 4.4))), mix(1, 1.5, em(doan(t, 0, 4.6)))]; S.toi = .22 * doan(t, 1.4, 3);
    if (t > 3.8 && t < 13.5) S.clip = { ten: 'soi', t: t - 4.2, al: doan(t, 3.8, 4.4) * (1 - doan(t, 12.6, 13.4)) }; if (t > 12.6) S.cam = [W / 2, H / 2, 1];
  } },
  { id: 'tien_tri', ten: 'Gọi Tiên tri dậy', dai: 14.6, tieng: [[.5, 'goi_tien_tri_1']], nhac: [[0, 'dem', .5]], am: [[2.6, 'tac_ke', .3], [4, 'phim_tien_tri', .9], [13.4, 'cu', .4]], chay(t, S) {
    S.L = 2.2; S.trang = .39 + t * .006; S.gio = .7; S.suong = .5; S.nguoi.forEach((p) => { p.al = 0; }); S.toi = .22; S.cam = t < 12.4 ? [W / 2, mix(H / 2, 470, em(doan(t, 0, 4))), mix(1, 1.11, em(doan(t, 0, 4.4)))] : [W / 2, H / 2, 1];
    if (t > 3.6 && t < 13.3) S.clip = { ten: 'tien_tri', t: t - 4, al: doan(t, 3.6, 4.2) * (1 - doan(t, 12.4, 13.2)) };
  } },
  { id: 'sang', ten: 'Sáng, một nhà không mở cửa', dai: 16, tieng: [[.6, 'sang_2_1'], [7.2, 'mat_1_2']], nhac: [[0, 'chieu', .3], [6.9, 'tang', .6]], am: [[.02, 'ga', .75], [2, 'ga_xa', .5], [3.7, 'mo_don', .6], [8.72, 'do', .75], [9.7, 'qua', .55]], chay(t, S) {
    const { V } = vaiCanh(S.N), v = S.nha[V]; S.L = mix(2, 0, em(doan(t, 0, 5))); S.matTroi = mix(-.12, .16, em(doan(t, 1, 6))); S.trang = t < 3 ? .55 + t * .15 : null; S.suong = .5 * (1 - doan(t, 6, 13));
    // cả làng dồn sang bên để chừa trống ngôi nhà có tang, hết cảnh mới đứng lại chỗ cũ
    const xs = S.nha.filter((h) => h !== v).map((h) => h.cx), x0 = Math.min(...xs), x1 = Math.max(...xs), bo = v.x - 215 * v.s - 40, ne = (h) => (x1 > bo ? (h.cx - x0) * (1 - (bo - x0) / (x1 - x0)) * (1 - em(doan(t, 13.4, 15.4))) : 0);
    S.nha.forEach((h, i) => { const p = S.nguoi[i], b = 2.2 + bam(i + 3) * 2.8, q = doan(t, b, b + 1.9), k = em(q); if (i === V) { p.al = 0; return; }
      S.cua[i] = doan(t, b - .25, b); p.al = doan(t, b, b + .12); p.x = mix(h.mx, h.cx - ne(h), k); p.y = mix(h.my, h.cy, k); p.s = mix(h.cs, h.ns, k);
      const g = doan(t, 7 + bam(i + 20) * .7, 7.5 + bam(i + 20) * .7); p.so = g > .5 ? 1 : 0; p.nay = q > 0 && q < 1 ? Math.abs(Math.sin(q * 17)) : g > 0 && g < 1 ? Math.sin(g * Math.PI) * 1.3 : 0; p.nghieng = q > 0 && q < 1 ? Math.sin(q * 17) * .09 : g * (h.cx < v.x ? .06 : -.06); p.run = g; });
    S.chet[V] = doan(t, 9.2, 10.4); S.nga[V] = doan(t, 8.6, 9.3); S.vong = { i: V, k: doan(t, 6.4, 8.2) }; S.khoi = { i: V, k: doan(t, 7, 10) };
    for (let j = 0; j < 3; j++) { const k = doan(t, 6 + j * .55, 7.3 + j * .55); if (k > 0) S.qua.push({ i: V, j, k: em(k) }); }
    const z = em(doan(t, 7.4, 9.2)) * (1 - em(doan(t, 13.2, 15))); S.cam = [mix(W / 2, v.x, z), mix(H / 2, v.y - 185 * v.s, z), mix(1, kep(1.4 / v.s, 1.6, 2.4), z)]; S.toi = .28 * z;
  } },
  { id: 'ban', ten: 'Bàn bạc, mặt trời là đồng hồ', dai: 15, tieng: [[.5, 'ban_1'], [11.4, 'con_muoi_giay']], nhac: [[0, 'ban', .5]], dong: .55, am: [[.02, 'mo', .7], [.3, 'mo', .6], [12.5, 'mo', .4], [13.2, 'mo', .5], [13.9, 'mo', .6], [14.55, 'trong', .7]], chay(t, S) {
    const { V, B } = vaiCanh(S.N), k = doan(t, 0, 14.4); S.L = Math.max(0, mix(-.5, 1.05, k)); S.matTroi = mix(.16, .93, k); S.so = 180 * (1 - k); S.gio = mix(.25, .8, k); S.suong = .12 + .3 * doan(t, 9, 15); S.gap = doan(t, 11.4, 12);
    S.chet[V] = S.nga[V] = 1; S.nguoi[V].al = 0;
    S.nha.forEach((h, i) => { if (i === V) return; const p = S.nguoi[i]; S.cua[i] = 1; for (let l = 0; l < 3; l++) { const b = 1 + bam(i * 7 + l) * 12, q = doan(t, b, b + 1.5); if (q > 0 && q < 1) { p.nay = Math.abs(Math.sin(q * 12)) * .5; S.bong.push({ i, k: q, loai: Math.floor(bam(i * 3 + l * 5) * 4), toi: bam(i + l) < .55 ? B : null }); } } });
    if (t > 7) S.nguoi[B].so = 1;
  } },
  { id: 'phieu', ten: 'Lật phiếu', dai: 12, tieng: [[.4, 'bo_phieu'], [5.2, 'lat_phieu']], nhac: [[0, 'xu', .5, 8]], dong: .3, am: [[5.13, 'trong_don', .7]], chay(t, S) {
    const { V, B, Q } = vaiCanh(S.N); S.L = 1.12; S.matTroi = .96; S.chet[V] = S.nga[V] = 1; S.nguoi[V].al = 0; S.gio = .7; S.suong = .3; S.nha.forEach((h, i) => { S.cua[i] = i === V ? 0 : 1; });
    let dB = 0, dQ = 0, j = 0; S.dem = {}; S.demTo = t > 9 ? B : null;
    S.nha.forEach((h, i) => { if (i === V) return; const n = j++, dich = i === B ? Q : i === Q || i === window.SK.ep?.bau ? B : n % 3 === 2 ? Q : B, chay = doan(t, 1.6 + bam(i + 60) * 3, 1.9 + bam(i + 60) * 3), b = 6.5 + n * Math.min(.14, 1.9 / S.N), k = doan(t, b, b + 1.15);
      const thu = dich === B ? dB++ : dQ++; S.duoc.push({ tu: i, den: dich, k: em(k), chay, thu, giua: 1, xy: [(dich === B ? XB : XQ) + LECH[thu % 7] * 44, 972 + Math.floor(thu / 7) * 24 - Math.abs(LECH[thu % 7]) * 6] }); if (k >= 1) S.dem[dich] = (S.dem[dich] || 0) + 1;
      if (chay > 0 && chay < 1) S.nguoi[i].nay = Math.sin(chay * Math.PI) * .6; });
    for (const [i, x1, b] of [[B, XB, 5.7], [Q, XQ, 6]]) { const k = em(doan(t, b, b + 1.1)), p = S.nguoi[i], h = S.nha[i]; p.x = mix(h.cx, x1, k); p.y = mix(h.cy, 940, k) - Math.sin(k * Math.PI) * 70; p.s = mix(h.ns, .62, k); p.giua = k > 0 ? 1 : 0; p.so = k >= 1 ? 1 : 0; p.run = i === B ? doan(t, 7.5, 9) : 0; }
    S.toi = .34 * doan(t, 5.6, 6.8); S.den1 = { x: XB, y: 940, k: doan(t, 9, 10.4) };
  } },
  { id: 'bienho', ten: 'Biện hộ, nén hương là đồng hồ', dai: 12, tieng: [[.3, 'ra_mot'], [3, 'bien_ho']], nhac: [[0, 'xu', .26]], am: [[1.2, 'chuong', .4], [6.6, 'trong', .2, .8], [8.5, 'trong', .24, .8], [10.4, 'trong', .3, .8]], chay(t, S) {
    const { V, B, Q } = vaiCanh(S.N), k = em(doan(t, .4, 2.4)), h = S.nha[B], p = S.nguoi[B]; S.L = mix(1.12, 1.7, doan(t, 0, 4)); S.chet[V] = S.nga[V] = 1; S.nguoi[V].al = 0; S.gio = .6; S.suong = .35; S.nha.forEach((x, i) => { S.cua[i] = i === V ? 0 : 1; S.den[i] = i === V ? 0 : doan(t, 1, 3) * .8; });
    const q = S.nguoi[Q], hq = S.nha[Q], kq = em(doan(t, .2, 1.6)); if (kq < 1) { q.x = mix(XQ, hq.cx, kq); q.y = mix(940, hq.cy, kq) - Math.sin(kq * Math.PI) * 60; q.s = mix(.62, hq.ns, kq); q.giua = 1; q.an = 1; } p.x = mix(XB, W / 2, k); p.y = mix(940, 955, k) - Math.sin(k * Math.PI) * 40; p.s = mix(.62, .84, k); p.giua = 1; p.so = 1; p.nay = t < 2.4 ? Math.abs(Math.sin(t * 8)) * .4 : Math.max(0, Math.sin(t * 3.1)) * .18; p.nghieng = Math.sin(t * 1.7) * .03 * doan(t, 2.4, 3); p.noi = t > 5.5 ? 1 : 0;
    S.den1 = { x: W / 2, y: 955, k: doan(t, 1.6, 2.8) }; S.toi = .5 * doan(t, 1.4, 2.8); S.huong = { k: doan(t, 2.6, 3.2), con: 1 - doan(t, 3, 12) * .75 }; S.vongDuoc = doan(t, 1.8, 3.2);
  } },
  { id: 'treo', ten: 'Làng quyết treo', dai: 15, tieng: [[.3, 'treo_hay_tha'], [6.4, 'treo']], nhac: [[0, 'xu', .5], [8.95, null], [12.6, 'tang', .4]], dong: (t) => (t < 8.8 ? .3 : 0), am: [[6.95, 'day', .45], [7.85, 'trong', .5, .9], [8.45, 'trong', .65, .9], [9.06, 'trong', 1, .78], [9.15, 'do', .9], [9.6, 'qua', .6], [10.7, 'day', .35, .8], [11.9, 'chuong', .55]], chay(t, S) {
    const { V, B } = vaiCanh(S.N), p = S.nguoi[B]; S.L = mix(1.7, 2.3, doan(t, 3, 10)); S.chet[V] = S.nga[V] = 1; S.nguoi[V].al = 0; S.gio = mix(.6, 1.3, doan(t, 5, 9)); S.suong = .4; S.nha.forEach((x, i) => { S.cua[i] = i === V ? 0 : 1; S.den[i] = i === V ? 0 : i === B ? .8 * (1 - doan(t, 11.6, 11.8)) : .8; });
    p.x = mix(W / 2, 1168, em(doan(t, 6.9, 8.5))); p.y = 955; p.s = .84; p.giua = 1; p.so = 1; p.run = t < 9.1 ? 1 : 0; p.nay = t > 6.9 && t < 8.5 ? Math.abs(Math.sin((t - 6.9) * 8)) * .5 : 0; p.nga = em(doan(t, 9.05, 9.5)); p.xam = doan(t, 9.3, 9.8); p.khongTen = t > 6.6; S.vongDuoc = 1 - doan(t, 2.6, 3.4); S.den1 = { x: p.x || W / 2, y: 955, k: 1 - doan(t, 8.8, 9.2) }; S.toi = .5 + .32 * doan(t, 8, 9.4) * (1 - doan(t, 11.4, 13));
    const song = S.nha.filter((h) => h.i !== V && h.i !== B), m = song.length, tha = Math.max(1, Math.round(m * .27)), hang = m > 10 ? 2 : 1, cot = Math.ceil(m / hang); let ntreo = 0, ntha = 0;
    song.forEach((h, n) => { const treo = n < m - tha, b = 3.2 + n * Math.min(.14, 1.7 / m), k = doan(t, b, b + .9), r = n % hang, c = Math.floor(n / hang), a = Math.PI * mix(.95, .43, cot > 1 ? (c + r * .5) / (cot - .5 * (hang > 1 ? 1 : 2)) : 0), rx = 430 + r * 62, ry = 108 + r * 26;
      S.duoc.push({ tu: h.i, xy: [W / 2 + Math.cos(a) * rx, 868 + Math.sin(a) * ry], k: em(k), chay: 1, tat: treo ? 0 : k, giua: 1 }); if (k >= 1) treo ? ntreo++ : ntha++; });
    if (t > 3.6 && t < 6.8) S.haiSo = { k: doan(t, 3.6, 4) * (1 - doan(t, 6.4, 6.8)), treo: ntreo, tha: ntha }; S.lua = doan(t, 4.2, 5.4) * (1 - doan(t, 8.8, 9.3));
    S.day = doan(t, 6.6, 8.4); S.den9 = t > 9 && t < 11.4 ? 1 : 0; S.chet[B] = doan(t, 11.6, 12.6); S.nguoi.forEach((q, i) => { if (i !== B && i !== V) { q.so = t > 9 ? 1 : 0; q.run = doan(t, 8.6, 9); } });
    if (t > 9.1) S.chimBay = doan(t, 9.1, 12.5);
  } },
  { id: 'khuya', ten: 'Đêm thứ ba, trời đổi', dai: 14, tieng: [[1.2, 'toi_3_2']], nhac: [[0, 'khuya', .65, 19]], am: [[3.08, 'sam', .7], [6.1, 'cua', .5], [6.58, 'sam', .55, .85], [8.3, 'hu_2', .7], [11.18, 'sam', 1]], chay(t, S) {
    const { V, B, Q } = vaiCanh(S.N); S.L = mix(2.3, 3, doan(t, 0, 3)); S.trang = .42; S.trangDo = doan(t, 0, 4); S.mua = doan(t, 1.5, 4); S.gio = 2.2; S.suong = .5; S.chet[V] = S.chet[B] = S.nga[V] = 1;
    S.nha.forEach((h, i) => { S.nguoi[i].al = 0; const mat = i === V || i === B || (i !== Q && bam(i + 77) < .3); if (mat && i !== V && i !== B) S.chet[i] = S.nga[i] = 1; const nh = mat ? 0 : .75 + .25 * Math.sin(t * 13 + i * 2) * Math.sin(t * 7.3 + i); S.den[i] = nh * (1 - doan(t, 7.5 + bam(i + 5) * 3.5, 7.7 + bam(i + 5) * 3.5)); });
    for (const b of [3.1, 6.6, 7, 11.2]) if (t > b && t < b + .42) S.chop = Math.max(S.chop, (1 - (t - b) / .42) * (.6 + .4 * Math.sin((t - b) * 60)));
    S.matRung = doan(t, 6.6, 7.3) * (1 - doan(t, 7.3, 7.9)) + doan(t, 11.2, 11.3) * (1 - doan(t, 11.6, 11.9)); S.cam = [W / 2, H / 2 - 40 * doan(t, 0, 14), 1 + .09 * em(doan(t, 0, 14))];
  } },
];

/* ---------- vẽ ---------- */
// b là bút trong but.js: mỗi lần gọi là một miếng hình, card đồ hoạ ghép lại. Không dùng filter, không dựng dải màu trong lúc chạy.
let cv, b, demo = {}, SX, lanVe = 0;
const VANG = '#ffd878', FCHU = '600 %px "Be Vietnam Pro", sans-serif', so3 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const NHUOM = [[1, 1, 1], ...SAC.slice(1).map(([m, a]) => so3(m).map((v) => 1 - a + a * v / 255))]; // nhuộm theo giờ: ngày, chiều, đêm, đêm bão
const nhuom = (L) => { const k = kep(L, 0, 3), a = Math.min(2, Math.floor(k)), f = k - a; return NHUOM[a].map((v, i) => mix(v, NHUOM[a + 1][i], f)); };
const chuVe = (s, x, y, co, mau, vien, mo = 1) => b.chu(s, x, y, co, mau, vien === undefined ? { mo } : { vien, mo });
const theoL = (L, ds) => { for (const [n, c] of ds) if (L > n) return c; return ds.at(-1)[1]; };
function veTroi(S, T) { // mặt trời, trăng, mây: chỉ hiện trong phần trời của nền (che bằng hình troi)
  const may = kep(S.suong * .9 + S.mua * .7), coTrang = S.trang != null && S.L > 1.2; if (S.matTroi == null && !coTrang && may <= .02 && !S.chop) return; b.batChe(HINH.troi);
  if (S.matTroi != null) { const k = S.matTroi, px = 120 + 1680 * k, py = 480 - Math.sin(kep(k, -.2, 1.2) * Math.PI) * 400, d = kep((S.L - .3) / .8); b.quang([255, mix(214, 120, d), mix(130, 40, d)], px - 210, py - 210, 420, 420, .9);
    b.tron([255, mix(226, 96, d), mix(150, 34, d)], px, py, 50, 50); b.quang([255, mix(250, 190, d), mix(220, 120, d)], px - 62, py - 64, 100, 100, .8); if (S.so != null) S.dauSo = [px, py]; }
  if (coTrang) { const k = S.trang, px = 250 + 1420 * (.35 + k), py = 420 - Math.sin(kep(.2 + k) * Math.PI) * 270, mo = kep((S.L - 1.2) / .6), d = S.trangDo || 0; b.quang([mix(190, 230, d), mix(205, 40, d), mix(255, 26, d)], px - 230, py - 230, 460, 460, mo); b.hinh(HINH.trang, px - 82, py - 82, 164, 164, { mo, nhuom: [mix(1, .88, d), mix(1, .19, d), mix(1, .11, d)] }); }
  if (may > .02) { const c = theoL(S.L, [[2.4, [34, 8, 12]], [1.4, [14, 18, 38]], [.7, [120, 52, 34]], [-9, [238, 222, 196]]]); for (let i = 0; i < 9; i++) { const r = 190 + bam(i) * 210, px = ((bam(i + 5) * 2300 + T * (14 + 46 * S.gio) * (.5 + bam(i + 8))) % 2500) - 280, py = 40 + bam(i + 2) * 280; b.quang(c, px - r, py - r * .42, r * 2, r * .84, may * .55); } }
  if (S.chop) { b.to([214, 190, 214], 0, 0, W, 560, .55 * S.chop); const n = Math.floor(T * 1.3); let bx = 300 + bam(n) * 1300, x = bx, y = 0; for (let i = 1; i < 8; i++) { const x2 = bx + (bam(i + n * 9) - .5) * 190, y2 = i * 62; b.duong([255, 241, 216], x, y, x2, y2, 7, S.chop); x = x2; y = y2; } }
  b.tatChe();
}
function veNha(h, S, T) {
  const n = h.do, w = n.w * h.s, hh = n.h * h.s, i = h.i, mau = nhuom(S.L), cua = S.cua[i], den = S.den[i]; b.giu(); b.doi(h.x, h.y); b.co(h.d, 1); const x0 = -w / 2;
  if (cua < .99) b.hinh(HINH[`nha${h.kieu}_tat`], x0, -hh, w, hh, { nhuom: mau }); if (cua > .01) b.hinh(HINH[`nha${h.kieu}_mo`], x0, -hh, w, hh, { nhuom: mau, mo: cua });
  if (den > .01) { const [lx, ly] = n.den || [n.cua[0], n.cua[1] - 30]; b.hinh(HINH[`nha${h.kieu}_den`], x0, -hh, w, hh, { mo: den }); b.quang([255, 150, 50], (lx - 150) * h.s, (ly - 110) * h.s, 300 * h.s, 220 * h.s, den * .5 * kep(S.L - .6), true); }
  if (S.chet[i] > 0) { // khăn tang buông trên cửa
    const k = em(S.chet[i]), a = HINH.khan, kw = 60 * h.s, kh = kw * a.height / a.width; b.giu(); b.doi(n.cua[0] * h.s, (n.cua[1] - n.cua[3] - 12) * h.s); b.co(h.d, 1); b.xoay(Math.sin(T * 1.9 + i) * .035); b.manh(a, 0, 0, a.width, a.height * k, -kw / 2, 0, kw, kh * k, { nhuom: nhuom(Math.min(2, S.L)) }); b.tra(); }
  b.tra();
  if (S.khoi && S.khoi.i === i) for (let j = 0; j < 7; j++) { const q = (T * .16 + j / 7) % 1, r = (30 + 60 * q) * h.s; b.quang([8, 4, 10], h.mx + (Math.sin(T + j * 2) * 34 * q + h.d * 40 * q) * h.s - r, h.my - (34 - 40 * q) * h.s - r * .6, r * 2, r * 1.3, S.khoi.k * .55 * Math.sin(q * Math.PI)); }
}
function veVan(x, y, w, hh, L = 0, mo = 1) { // tấm ván: hai đầu giữ nguyên, giữa kéo dài
  const a = HINH.bien; if (!a) return; const e = 34, k = hh / a.height, o = { mo, nhuom: nhuom(L) }; b.manh(a, 0, 0, e, a.height, x - w / 2, y - hh / 2, e * k, hh, o); b.manh(a, a.width - e, 0, e, a.height, x + w / 2 - e * k, y - hh / 2, e * k, hh, o); b.manh(a, e, 0, a.width - 2 * e, a.height, x - w / 2 + e * k - .5, y - hh / 2, w - 2 * e * k + 1, hh, o);
}
function dau(n, x, y, r, o) { // mặt người cắt tròn
  const a = HINH['nguoi' + n]; if (!a) return; const [cx, cy, q] = window.DAU[n];
  b.rieng('dau' + n, 128, 128, (c) => { c.beginPath(); c.arc(64, 64, 61, 0, 7); c.clip(); const v = c.createRadialGradient(50, 44, 6, 64, 64, 66); v.addColorStop(0, '#f3dfb6'); v.addColorStop(1, '#b98a55'); c.fillStyle = v; c.fillRect(0, 0, 128, 128); c.drawImage(a, cx - q, cy - q, q * 2, q * 2, 0, 0, 128, 128); }, x - r, y - r, r * 2, r * 2, o);
}
const vong = (mau, x, y, r, day, mo = 1) => b.rieng('vong' + Math.round(day / r * 40), 256, 256, (c) => { const d = day / r * 118; c.strokeStyle = '#fff'; c.lineWidth = Math.max(3, d); c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke(); }, x - r * 128 / 118, y - r * 128 / 118, r * 256 / 118, r * 256 / 118, { mau, mo });
let leBien = 0; // máy quay tiến vào thì biển tên ở hai mép nhích vào theo, khỏi bị cắt chữ
function khungBien(h) { const co = Math.max(24, Math.round(30 * h.s)), hh = co * 1.72, w = b.rong(tenNha(h.i), `400 ${co}px "Alfa Slab One", Georgia, serif`) + co * 1.3 + hh * 1.25; return { co, hh, w, x0: kep(h.x - h.d * 24 * h.s, w / 2 + hh * .3 + 10 + leBien, W - w / 2 - 12 - leBien), y: h.ny + 6 * h.s }; }
function veBien(h, S) { // tấm ván tên trên nóc, kèm mặt người ở nhà đó
  const i = h.i, chet = S.chet[i], { co, hh, w, x0, y } = khungBien(h), ten = tenNha(i); if (!ten) return;
  veVan(x0, y, w, hh, S.L > 2 ? (S.L - 2) * 2 : 0); const mx = x0 - w / 2 + hh * .52, r = hh * .66, m = 1 - .3 * chet; dau(soHinh(i), mx, y, r, { xam: chet, nhuom: [m, m, m] }); vong(chet > .5 ? [141, 132, 120] : [240, 207, 138], mx, y, r, Math.max(2.5, hh * .07));
  const tx = x0 + hh * .6; chuVe(ten, tx, y + co * .1, co, chet > .5 ? '#b7a892' : '#fff2d0', 'rgba(38,16,6,.8)'); if (chet > .5) { const lw = b.rong(ten, `400 ${co}px "Alfa Slab One", Georgia, serif`), k = kep(chet * 2 - 1); b.duong([239, 230, 212], tx - lw / 2 - 4, y + co * .1, tx - lw / 2 - 4 + (lw + 8) * k, y + co * (.1 - .08 * k), co * .14); }
}
/* người chết: cỗ quan tài kê trước cửa, bát nhang đỏ đầu, khói bay lên. Nhìn từ xa vẫn biết nhà nào có tang. */
const khoiNhang = (x, y, s, T, i, k, cao = 1) => { for (let j = 0; j < 9; j++) { const q = (T * .11 + j / 9 + bam(i)) % 1, r = (5 + 34 * q) * s, dx = (Math.sin(T * .9 + q * 6 + i * 2) * 20 * q + Math.sin(T * .37 + i) * 16 * q) * s; b.quang([214, 208, 200], x + dx - r, y - q * 190 * s * cao - r * 1.25, r * 2, r * 2.5, k * .34 * Math.sin(Math.min(1, q * 4) * Math.PI / 2) * (1 - q)); } };
function veQuanTai(h, S, T) {
  const k = kep(S.nga[h.i]), a = HINH.quan_tai, n = HINH.bat_nhang; if (!a || k <= 0) return; const s = Math.max(.42, h.s * .84), w = 250 * s, hh = w * a.height / a.width, x = kep(h.mx + h.d * 14 * h.s, w * .95, W - w * .95), y = h.y + 22 * h.s, ha = nay(k), mau = nhuom(S.L * .92), tuoi = (S.khoi && S.khoi.i === h.i ? 1 : 0);
  b.tron([5, 2, 3], x, y - 3 * s, w * .52, w * .085, .5 * k); b.giu(); b.doi(x, y - (1 - ha) * 46 * s); b.co(h.d, 1); b.hinh(a, -w / 2, -hh, w, hh, { nhuom: mau, mo: kep(k * 3) }); b.tra();
  if (n && k > .4) { const m = kep((k - .4) / .4), nw = 58 * s, nh = nw * n.height / n.width, nx = x - h.d * w * .62, ny = y + 8 * s; b.quang([255, 120, 40], nx - 90 * s, ny - nh - 70 * s, 180 * s, 150 * s, m * (.22 + .2 * kep(S.L - .8)) * (.85 + .15 * Math.sin(T * 7 + h.i)), true); b.tron([5, 2, 3], nx, ny - 2 * s, nw * .5, nw * .13, .45 * m); b.hinh(n, nx - nw / 2, ny - nh, nw, nh, { nhuom: mau, mo: m });
    for (const d of [-9, 0, 9]) b.quang([255, 110, 40], nx + d * s - 5 * s, ny - nh - 3 * s, 10 * s, 10 * s, m * (.7 + .3 * Math.sin(T * 5 + d + h.i)), true); khoiNhang(nx, ny - nh, s * 1.1, T, h.i, m * (1 + tuoi * .7)); }
  const l = HINH.den_tang; if (l && k > .5) { const m = kep((k - .5) / .4), lw = 74 * s, lh = lw * l.height / l.width, lx = x + h.d * w * .6, ly = y + 4 * s, sang = m * (.18 + .5 * kep((S.L - .7) / 1.2)) * (.9 + .1 * Math.sin(T * 5.3 + h.i)); b.tron([5, 2, 3], lx, ly - 2 * s, lw * .36, lw * .1, .45 * m); b.giu(); b.doi(lx, ly); b.co(h.d, 1); b.hinh(l, -lw / 2, -lh, lw, lh, { nhuom: mau, mo: m }); b.tra(); b.quang([255, 196, 112], lx - h.d * lw * .3 - 80 * s, ly - lh * .62 - 80 * s, 160 * s, 160 * s, sang, true); } // đèn lồng giấy trắng
}
function veDanQua(S, nha, T) { // quạ đậu trên tấm biển nhà người chết
  for (const q of S.qua) { const h = nha[q.i], v = khungBien(h), tx = v.x0 + v.w * (-.02 + q.j * .2), ty = v.y - v.hh / 2 + 3; veQua(tx + h.d * -700 * (1 - q.k), ty - 420 * (1 - q.k), v.hh / 74, q.k < 1, T + q.j, q.j % 2 === 0, S.L); }
}
function veNguoi(i, S, T) {
  const p = S.nguoi[i]; if (p.al <= .01) return; const n = soHinh(i), co = p.so && HINH[`nguoi${n}_so`], a = co ? HINH[`nguoi${n}_so`] : HINH[`nguoi${n}`]; if (!a) return;
  const nhun = Math.sin(T * 2.1 + i * 1.7) * .012 * (p.treo ? 0 : 1), ng = p.nay || 0, rung = p.run ? Math.sin(T * 38 + i) * 2.2 * p.s * p.run : 0, w = a.width * p.s, hh = a.height * p.s;
  if (!p.treo) { const na = p.nga || 0; b.tron([5, 2, 3], p.x + rung + hh * .42 * na, p.y + mix(-w * .035, 6, na), mix(w * .47 * (1 - ng * .2), hh * .5, na), mix(w * .075, w * .1, na), p.al * .42); } else b.tron([5, 2, 3], p.x, p.y + 4, w * .42, w * .06, p.al * .3);
  b.giu(); if (p.treo) { b.doi(p.treo.x, p.treo.y); b.xoay(p.treo.lac); b.doi(0, p.treo.dai); } else { b.doi(p.x + rung, p.y); b.doi(0, -ng * 60 * p.s); if (p.nga) { b.doi(-w * .1 * p.nga, -w * .28 * p.nga); b.xoay(1.5 * nay(p.nga)); } b.xoay((p.nghieng || 0) + Math.sin(T * 1.3 + i) * .008 + (p.so && !co ? Math.sin(T * 30 + i) * .012 : 0)); b.co(1 - nhun - ng * .03, 1 + nhun + ng * .05); }
  b.hinh(a, -w / 2 - (p.treo ? (p.treo.lech ?? 0) * w : 0), p.treo ? -hh * (p.treo.co ?? .16) : -hh, w, hh, { mo: p.al, xam: p.xam || 0, nhuom: p.bong ? NHUOM[0].map((v) => v * (1 - .9 * p.bong)) : nhuom(p.giua ? Math.min(S.L, .7) : S.L) }); b.tra(); // xám ngay trên chính hình đang vẽ, không chồng hình khác
}
const LUA = [[255, 226, 150], [255, 150, 44], [226, 60, 14]];
function veLua(x, y, s, T, n = 0, mo = 1) { // ngọn lửa: từng đốm sáng bốc lên rồi tan
  for (let j = 0; j < 12; j++) { const q = (T * (1.25 + bam(n + j) * .5) + j / 12 + bam(n * 3 + j)) % 1, r = (1 - q * .82) * 19 * s, dx = (Math.sin(T * 7 + n + j * 1.9) * 7 * q + (bam(n + j * 5) - .5) * 13 * (1 - q)) * s; b.quang(LUA[q < .28 ? 0 : q < .58 ? 1 : 2], x + dx - r * 1.5, y - 4 * s - q * 62 * s - r * 1.9, r * 3, r * 3.8, (1 - q) * .55 * mo, true); }
}
function veDuoc(x, y, s, goc, chay, T, n, mo = 1) {
  const a = HINH.duoc; if (!a) return; if (chay > 0) { const r = 130 * s; b.quang([255, 130, 40], x - r + Math.sin(goc) * 40 * s, y - r - Math.cos(goc) * 40 * s, r * 2, r * 2, .55 * chay * mo, true); }
  b.giu(); b.doi(x, y); b.xoay(goc); b.co(s); b.hinh(a, -14, -38, 28, 28 * a.height / a.width, { mo }); b.tra();
  if (chay > 0) veLua(x + Math.sin(goc) * 30 * s, y - Math.cos(goc) * 30 * s, s * chay, T, n, mo); else b.quang([120, 110, 110], x - 16 * s, y - 80 * s, 32 * s, 60 * s, .4 * mo);
}
function veQua(x, y, s, bay, T, lat, L = 0) { // hình quay mặt sang phải
  const a = HINH[bay ? (Math.sin(T * 15) > 0 ? 'qua_bay' : 'qua_vo') : 'qua_dau'], w = bay ? 150 : 104, hh = w * a.height / a.width;
  b.giu(); b.doi(x, y + (bay ? Math.sin(T * 15) * 7 * s : 0)); b.co(lat ? -s : s, s); if (!bay) b.xoay(Math.sin(T * 2.3) * .05); b.hinh(a, -w / 2, bay ? -hh / 2 : -hh + 7, w, hh, { nhuom: nhuom(Math.min(1.6, L * .6)) }); b.tra();
}
/* dây treo: đoạn dây thẳng từ cành đa, dưới là vòng thòng lọng có mối quấn */
function veDay(S, T, truoc) { // truoc: chỉ phần dây vòng trước cổ, vẽ sau cùng để cổ nằm giữa vòng
  const D = HINH.day, V = HINH.thong_long; if (!D || !V || !(S.day > 0)) return; if (truoc && !S.nguoi.some((p) => p.treo && p.al > .02)) return; const { x = 1168, y = 330, L = 250, vw = 84 } = S.dayO || {}, dai = L * nay(S.day), lac = S.dayLac ?? Math.sin(T * 1.6) * .05, dw = 20, vh = vw * V.height / V.width; b.giu(); b.mo *= S.dayMo ?? 1; b.doi(x, y); b.xoay(lac);
  if (truoc) { const k = .8; b.manh(V, 0, V.height * k, V.width, V.height * (1 - k), -vw / 2, dai - 6 + vh * k, vw, vh * (1 - k)); b.tra(); return; }
  const cao = 70; for (let yy = -6; yy < dai; yy += cao) { const c = Math.min(cao, dai - yy); b.manh(D, 0, D.height * .06, D.width, D.height * .4 * c / cao, -dw / 2, yy, dw, c + 1); } b.hinh(V, -vw / 2, dai - 6, vw, vh); b.tra();
}
const BONG = ['!', '?', '…', '☞'];
function ve(iCanh, t, N, T) {
  return veS((t2, S) => { CANH[iCanh].chay(t2, S); window.SK.them?.(S, iCanh, t2); for (const [q, m] of CANH[iCanh].tieng) if (t2 >= q && t2 < q + (window.DAI?.[m] ?? 3.6)) S.chu = LOI[m]; }, t, N, T);
}
let nhaN = 0, nhaCu = null; const layNha = (N) => (nhaN === N && nhaCu ? nhaCu : ((nhaN = N), (nhaCu = xepNha(N))));
/* Vẽ một khung từ một hàm cảnh bất kỳ: bản mẫu dùng CANH, ván thật dùng man_lon.js. */
function veS(chay, t, N, T) {
  const nha = layNha(N), S = moiS(N, nha); chay(t, S); demo = S; if (!b.batDau()) return S; const kin = S.phimKin || (S.clip && S.clip.anh && S.clip.al >= 1);
  if (!kin) {
    b.giu(); const [cx, cy, z] = S.cam; leBien = W / 2 * (1 - 1 / z) * (1 - doan(z, 1.12, 1.3)); const hx = kep(cx, W / 2 / z, W - W / 2 / z), hy = kep(cy, H / 2 / z, H - H / 2 / z); b.doi(W / 2, H / 2); b.co(z); b.doi(-hx, -hy);
    const L1 = kep(S.L, 0, 3), a = Math.floor(L1), f = L1 - a; b.hinh(HINH['nen' + a], 0, 0, W, H); if (f > .005 && a < 3) b.hinh(HINH['nen' + (a + 1)], 0, 0, W, H, { mo: f }); veTroi(S, T);
    if (S.matRung > 0) for (const [x, y, c, l] of [[742, 548, 1, 0], [1262, 556, 1.05, .1], [1366, 540, .8, .3], [598, 566, .85, .25], [1186, 575, .7, .45]]) { const k = kep(S.matRung * 1.5 - l); if (k <= 0) continue; b.quang([255, 170, 40], x - 46 * c, y - 34 * c, 92 * c, 68 * c, k * .5); for (const d of [-13, 13]) { b.giu(); b.doi(x + d * c, y); b.xoay(d > 0 ? -.4 : .4); b.tron([255, 194, 74], 0, 0, 8.5 * c, 5 * c * k, k); b.tra(); b.tron([26, 10, 4], x + d * c * .92, y, 2 * c, 4.4 * c * k, k); } }
    const lop = []; for (const h of nha) { lop.push([h.y, 0, h]); const p = S.nguoi[h.i]; if (!p.giua && p.al > .01) lop.push([Math.max(p.y, h.y + .5), 1, h]); if (S.nga[h.i] > 0) lop.push([h.y + 1, 2, h]); } lop.sort((p, q) => p[0] - q[0]); for (const [, l, h] of lop) l === 0 ? veNha(h, S, T) : l === 1 ? veNguoi(h.i, S, T) : veQuanTai(h, S, T);
    const mep = W / 2 / z; // máy vào gần: biển nào chạm mép khung thì mờ hẳn, không để tên bị cắt nửa chừng
    for (const h of nha) { const v = khungBien(h), lo = z > 1.12 ? Math.max(hx - mep - (v.x0 - v.w / 2 - v.hh * .2), v.x0 + v.w / 2 - (hx + mep), hy - H / 2 / z - (v.y - v.hh * .72)) : 0, al = (S.trong && S.trong[h.i] ? 0 : 1) * (1 - doan(lo, 0, 14)); if (al <= .01) continue; b.giu(); b.mo *= al; veBien(h, S); b.tra(); } if (!S.vong) veDanQua(S, nha, T);
    if (S.toi) b.to([6, 3, 8], -50, -50, W + 100, H + 100, S.toi);
    if (S.vong) { const h = nha[S.vong.i]; if (S.vong.k > 0) { veNha(h, S, T); if (S.nga[h.i] > 0) veQuanTai(h, S, T); veBien(h, S); nha.filter((o) => o.i !== h.i && S.nguoi[o.i].al > .01 && S.nguoi[o.i].y > h.y - 40 && Math.abs(S.nguoi[o.i].x - h.x) < 700).sort((p, q) => p.cy - q.cy).forEach((o) => veNguoi(o.i, S, T)); } veDanQua(S, nha, T); }
    if (S.den1 && S.den1.k > 0) b.quang([255, 150, 60], S.den1.x - 420, S.den1.y - 560, 840, 760, S.den1.k * .6, true);
    if (S.vongDuoc) for (let j = 0; j < 6; j++) { const k = nay(kep(S.vongDuoc * 1.6 - j * .09)), q = [-420, -318, -205, 205, 474, 560][j], x = W / 2 + q, y = 880 + Math.sqrt(1 - (q / 600) ** 2) * 112; if (k > 0) veDuoc(x, y - 30, .9 * k, 0, S.den9 ? .35 : 1, T, j); }
    if (S.quangDo?.k > 0) b.quang([214, 34, 14], S.quangDo.x - 460, S.quangDo.y - 460, 920, 920, S.quangDo.k * .8, true); veDay(S, T);
    for (const p of S.nguoi.keys()) if (S.nguoi[p].giua) { const q = S.nguoi[p]; veNguoi(p, S, T); if (q.al > .5 && !q.khongTen) { const co = 44, tn = tenNha(p), ty = q.y - 500 * q.s - 40; veVan(q.x, ty, b.rong(tn, `400 ${co}px "Alfa Slab One", Georgia, serif`) + 76, 70); chuVe(tn, q.x, ty + 2, co, '#f6dfa8'); } if (q.noi) for (let j = 0; j < 3; j++) { const r = (T * .8 + j / 3) % 1; vong([241, 196, 106], q.x + 70, q.y - 330 * q.s * 1.24, 30 + r * 90, 5, (1 - r) * .45); } }
    veDay(S, T, true);
    // đuốc phiếu
    for (const d of S.duoc) { const h = nha[d.tu], x0 = h.cx + h.d * 70 * h.ns, y0 = h.cy - 215 * h.ns, [x1, y1] = d.xy, s1 = .8, k = d.k, x = mix(x0, x1, k), y = mix(y0, y1, k) - Math.sin(k * Math.PI) * 330, s = mix(Math.max(.3, h.ns), s1, k), sang = d.tat ? 1 - d.tat : d.chay;
      if (k > 0 && k < 1) for (let j = 1; j < 7; j++) { const q = Math.max(0, k - j * .028); b.quang([255, 120, 30], mix(x0, x1, q) - 30, mix(y0, y1, q) - Math.sin(q * Math.PI) * 330 - 60, 60, 60, .5 - j * .07); } veDuoc(x, y, s, k > 0 && k < 1 ? k * Math.PI * 2 : 0, sang, T, d.tu); }
    if (S.dem) for (const [i, n] of Object.entries(S.dem)) { const p = S.nguoi[i], to = S.demTo === +i ? 1.25 : 1; chuVe(String(n), p.x, p.y - 500 * p.s - 118, 104 * to, VANG); }
    if (S.lua > 0) b.quang([255, 70, 10], W / 2 - 460, 680, 920, 560, S.lua * .45, true);
    if (S.haiSo && S.haiSo.k > 0) { const { k, treo, tha } = S.haiSo; veDuoc(W / 2 - 190, 404, 1.15, 0, k, T, 91, k); chuVe(String(treo), W / 2 - 108, 400, 112, VANG, undefined, k); veDuoc(W / 2 + 92, 404, 1.15, 0, 0, T, 92, k); chuVe(String(tha), W / 2 + 172, 400, 96, '#cfc3b2', undefined, k); chuVe('Treo', W / 2 - 150, 462, 46, VANG, undefined, k); chuVe('Tha', W / 2 + 134, 462, 46, '#cfc3b2', undefined, k); }
    if (S.chimBay) for (let j = 0; j < 14; j++) { const k = S.chimBay, x = W / 2 + (bam(j) - .5) * 700 + (bam(j + 9) - .5) * 1900 * k, y = 330 + bam(j + 3) * 160 - 620 * k * (.6 + bam(j + 6)); veQua(x, y, .5 + bam(j) * .4, true, T + j, bam(j + 9) > .5, S.L); }
    // bóng lời nói ban ngày
    for (const q of S.bong) { const h = nha[q.i], p = S.nguoi[q.i], k = nay(kep(q.k * 5)) * (1 - doan(q.k, .85, 1)), r = kep(88 * p.s, 27, 46) * k, x = p.x + h.d * r * 1.1, y = p.y - 500 * p.s - r * .75; if (k <= 0) continue; b.giu(); b.doi(x, y); b.co(h.d * r / 60, r / 60);
      b.rieng('bong', 190, 190, (c) => { c.translate(95, 80); c.fillStyle = '#f7ecd4'; c.strokeStyle = '#4a2412'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-6, 51); c.lineTo(-66, 81); c.lineTo(-51, 18); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 0, 60, 0, 7); c.fill(); c.stroke(); }, -95, -80, 190, 190); b.tra(); chuVe(BONG[q.loai], x, y + 2, r * 1.15, '#8a2a14', null); }
    // sương là là mặt đất
    if (S.suong > .02) { const c = theoL(S.L, [[2.4, [96, 70, 84]], [1.4, [92, 106, 150]], [-9, [236, 220, 196]]]); for (let j = 0; j < 9; j++) { const r = 330 + bam(j) * 240, x = ((bam(j + 3) * 2500 + T * (18 + 50 * S.gio) * (j % 2 ? 1 : .6)) % 2700) - 380, y = 690 + bam(j + 6) * 330; b.quang(c, x - r, y - r * .22, r * 2, r * .44, S.suong * .34); } }
    if (S.mua > 0) for (let j = 0; j < 220 * S.mua; j++) { const v = 1500 + bam(j) * 900, y = (bam(j + 1) * H + T * v) % (H + 120) - 60, x = (bam(j + 2) * 2500 + T * v * .28) % 2500 - 300; b.duong([196, 186, 206], x, y, x + 13, y + 48, 2.4, .5); }
    if (S.tuyet > 0) for (let j = 0; j < 220 * S.tuyet; j++) { const v = 70 + bam(j) * 90, y = (bam(j + 1) * H + T * v) % (H + 60) - 30, x = (bam(j + 2) * 2200 + T * 30 * S.gio + Math.sin(T * .9 + j) * 34) % 2200 - 140, r = 2 + bam(j + 5) * 4.5; b.tron([244, 241, 255], x, y, r, r, .45 + bam(j + 4) * .5); }
    // lá rụng theo gió
    const la = Math.round(3 + 16 * kep(S.gio / 2)); for (let j = 0; j < la; j++) { const v = 60 + 300 * S.gio * (.5 + bam(j)), x = (bam(j + 11) * 2100 + T * v) % 2100 - 90, y = 250 + bam(j + 21) * 760 + Math.sin(T * 1.6 + j) * 40; b.giu(); b.doi(x, y); b.xoay(T * 2 + j); b.rieng('la', 40, 24, (c) => { c.translate(20, 12); c.scale(2, 2); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -6, 9, 0); c.quadraticCurveTo(0, 5, -9, 0); c.fill(); }, -10, -6, 20, 12, { mo: .85, mau: S.L > 1.5 ? [58, 44, 38] : [[138, 74, 32], [176, 122, 46], [107, 90, 42], [110, 60, 28]][j % 4] }); b.tra(); }
    b.tra();
    if (S.dauSo && S.so != null) { const [x, y] = S.dauSo, s = Math.ceil(S.so), gap = S.gap ? 1 + .08 * Math.sin(T * 12) : 1, cx = kep(x, 130, W - 130), cy = kep(y + 92, 60, 372), cc = (S.gap ? 66 : 54) * gap; if (cy - y > 85) for (const d of [-1, 1]) b.duong([70, 38, 16], cx + 40 * d, cy - 34, cx + 24 * d, y + 44, 4, .9); veVan(cx, cy, cc * 3.5, cc * 1.5); chuVe(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, cx, cy + cc * .1, cc, S.gap ? '#ffb08a' : '#fff2d0', 'rgba(38,16,6,.8)'); }
    if (S.huong && S.huong.k > 0) { const x = W / 2 + 330, y = 985, L = 250 * S.huong.con, mo = S.huong.k; b.hinh(HINH.huong, x - 84, y - 72, 168, 168 * HINH.huong.height / HINH.huong.width, { mo }); b.to([163, 33, 26], x - 4.5, y - 30 - L, 9, L - 14, mo); b.quang([255, 90, 30], x - 40, y - 70 - L, 80, 80, mo); b.tron([255, 208, 138], x, y - 30 - L, 7, 7, mo); khoiNhang(x, y - 34 - L, 1.6, T, 3, mo * 1.6, .95); }
    if (S.chop) b.to([233, 217, 238], 0, 0, W, H, S.chop * .3);
    b.rieng('vien', 512, 288, (c) => { const v = c.createRadialGradient(256, 144, 288 * .5, 256, 144, 288 * 1.08); v.addColorStop(0, 'rgba(8,3,5,0)'); v.addColorStop(1, 'rgba(8,3,5,1)'); c.fillStyle = v; c.fillRect(0, 0, 512, 288); }, 0, 0, W, H, { mo: mix(.35, .9, kep(S.L / 3)) }); // viền tối quanh khung, càng khuya càng đậm
  }
  // khung hình tĩnh có máy quay trôi, dùng cho vai chưa có phim
  if (S.clip && S.clip.anh) { const a = HINH[S.clip.anh]; if (a) { const k = kep(S.clip.k), z = 1.03 + .11 * k, w = W * z, h2 = H * z, le = S.clip.lac ?? 1; b.giu(); b.mo *= S.clip.al; b.hinh(a, -(w - W) * mix(.5 - .4 * le, .5 + .4 * le, k), -(h2 - H) * mix(.6, .35, k), w, h2); b.quang([255, 150, 60], W * .2, H * .1, W * .6, H * .8, .05 + .035 * Math.sin(T * 9) * Math.sin(T * 5.3), true);
    for (let j = 0; j < 6; j++) { const r2 = 380 + bam(j) * 260, x = ((bam(j + 3) * 2500 + T * (26 + 20 * bam(j + 1))) % 2700) - 380, y = 860 + bam(j + 6) * 240; b.quang([150, 166, 210], x - r2, y - r2 * .25, r2 * 2, r2 * .5, .16); } b.rieng('vien', 512, 288, () => {}, 0, 0, W, H, { mo: .75 }); b.tra(); } }
  // lá bay tới từng người lúc chia bài
  for (const q of S.laBay || []) { const p = S.nguoi[q.i], a = HINH.la_sau; if (!a || q.k <= 0) continue; const k = em(kep(q.k)), x = mix(W / 2, p.x + 60 * p.s, k), y = mix(250, p.y - 170 * p.s, k) - Math.sin(k * Math.PI) * 140, w = mix(150, 150 * p.s + 14, k); b.giu(); b.doi(x, y); b.xoay((1 - k) * 5 + .12); b.hinh(a, -w / 2, -w * .8, w, w * 1.6); b.tra(); }
  // lật lá trước nhà từng người lúc hết ván
  if (S.laNguoi) for (const [i, v] of Object.entries(S.laNguoi)) { const h = nha[i], a = HINH['be_' + v.v]; if (!a || v.k <= 0) continue; const w = kep(150 * h.s, 62, 112), x = kep(h.mx - h.d * 8, w / 2 + 6, W - w / 2 - 6), lat = Math.abs(Math.cos(Math.PI * em(kep(v.k)))), mat = v.k > .5 ? a : HINH.la_sau; b.giu(); b.doi(x, h.y - w * .9); b.co(Math.max(.04, lat), 1); b.hinh(mat, -w / 2, -w * .8, w, w * 1.6, { mo: v.mo ? .62 : 1 }); b.tra(); }
  // một lá lớn giữa màn: giới thiệu, lật mặt
  if (S.laGiua && S.laGiua.k > 0) { const { v, k, ten, y = H * .46, cao = 760 } = S.laGiua, a = HINH['la_' + v]; b.to([6, 3, 4], 0, 0, W, H, .62 * kep(k * 1.4)); if (a) { const h2 = cao, w = h2 * .625, q = nay(kep(k)); b.quang([255, 160, 70], W / 2 - 640, y - 620, 1280, 1240, kep(k) * .5, true); b.giu(); b.doi(W / 2, y + Math.sin(T * 1.1) * 6); b.xoay(Math.sin(T * .7) * .012); b.co(Math.max(.03, Math.min(1.04, q)), 1); b.hinh(a, -w / 2, -h2 / 2, w, h2);
      if (ten) { const dai = ten.length > 13, dong = dai ? ten.split(' ') : [ten], hai = dai ? [dong.slice(0, Math.ceil(dong.length / 2)).join(' '), dong.slice(Math.ceil(dong.length / 2)).join(' ')] : dong, co = w * (dai ? .088 : ten.length > 11 ? .095 : .114); hai.forEach((d, j) => chuVe(d, 0, h2 * .363 + (hai.length > 1 ? (j - .5) * co * 1.12 : 0), co, '#ffe6b8', 'rgba(38,16,6,.85)')); } b.tra(); } }
  if (S.tieuDe) { const co = 62, w = Math.max(360, b.rong(S.tieuDe, `400 ${co}px "Alfa Slab One", Georgia, serif`) + 120), mo = S.tieuAl ?? 1; veVan(W / 2, 92, w, 116, 0, mo); chuVe(S.tieuDe, W / 2, 97, co, S.tieuGap ? '#ffb08a' : '#ffe2ab', 'rgba(38,16,6,.85)', mo); if (S.tieuPhu) chuVe(S.tieuPhu, W / 2, 190, 38, '#fff0d2', undefined, mo); }
  if (S.chu && !S.chuNgoai) { b.rieng('nenchu', 16, 130, (c) => { const v = c.createLinearGradient(0, 0, 0, 130); v.addColorStop(0, 'rgba(10,5,3,0)'); v.addColorStop(.6, 'rgba(10,5,3,.8)'); v.addColorStop(1, 'rgba(10,5,3,.8)'); c.fillStyle = v; c.fillRect(-2, 0, 20, 130); }, 0, H - 130, W, 130); b.chu(S.chu, W / 2, H - 38, 40, '#fbf0d8', { font: FCHU, vien: null, toiDa: 1780 }); }
  b.xong(); return S;
}
window.SK = { W, H, CANH, LOI, TEN, veS, moiS, cong: { kep, doan, em, nay, mix, bam }, GHE, soHinh, chonHinh(ghe, n) { const j = GHE.indexOf(n); [GHE[ghe], GHE[j]] = [n, GHE[ghe]]; }, nap: async (bao) => { let n = 0; const ds = [...DS]; await Promise.all(ds.map((d) => nap(d).then(() => bao && bao(++n / ds.length)))); }, napThem: (ds) => Promise.all(ds.filter((d) => !HINH[d]).map(nap)), co: () => window.CO_NGUOI,
  gan(c) { if (cv === c) return; cv = c; b = window.taoBut(c, W, H); }, but: () => b, ve, HINH, xepNha, trangThai: () => demo };
})();
