import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { Esya, parmak, sinirla, yay, yumusak } from './tatli';
import { kareler, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Elma Yolu (4 yaş, Tatlı Adımlar): ağaçtan düşen elma çukurda durur, aşağıda yuvasında biri acıkmıştır.
 * Çocuk toprağı parmağıyla kazar, tünel açar; elma kendi ağırlığıyla yuvarlanır. Taş kazılmaz, yanından dolaşılır.
 * 1: Zıpzıp · 2: Lokum ile Zıpzıp, iki elma iki tünel · 3: dev elma, uyuyan Kino'nun başına düşer.
 */
/** ALT: yuva tabanı; tünel de en çok oraya iner, elma eşiğe takılmaz. */
const ALT = 1342, HUCRE = 8, EN = 340, BOY = 192, CIM = 511, YUZEY = 545, TABAN = 1400, KW = 1700, KH = Math.round((1530 - CIM) * KW / 2720), KO = KW / 2720, DUVAR = 'rgb(251,209,151)', CIZGI = 'rgb(0,0,0)';
type Kim = 'zipzip' | 'lokum' | 'kino';
interface Tur { yuva: { x: number; kim: Kim }[]; tas: [string, number, number][]; cukur: number[]; dev?: boolean }
const TUR: Tur[] = [
  { yuva: [{ x: 1720, kim: 'zipzip' }], tas: [['tas-1', 1360, 850]], cukur: [1020] },
  { yuva: [{ x: 720, kim: 'lokum' }, { x: 1890, kim: 'zipzip' }], tas: [['tas-2', 1020, 850], ['tas-1', 1720, 850]], cukur: [1020, 1720] },
  { yuva: [{ x: 1620, kim: 'kino' }], tas: [['tas-1', 1440, 800], ['tas-2', 1900, 850]], cukur: [1060], dev: true },
];
interface Oda { x: number; kim: Kim; dis: Esya; ic: Esya; ac: Esya; yer: Esya; masa: Esya; tok: boolean; /** Yemesi bitti; tur ancak herkes yiyince değişir. */ yedi?: boolean }
interface Elma { e: Esya; x: number; y: number; vx: number; vy: number; r: number; durum: 'gelir' | 'serbest' | 'bitti'; ses: number; /** Kaç saniyedir aynı yerde (30 noktadan az oynadı); demir: ölçünün başladığı yer. */ durgun: number; demir: Nokta; /** Kurtulmak için kaç kez zıpladı; ikiden sonra yol'u izler. */ dene: number; yol: Nokta[]; /** Çukurunun yeri: çimene fırlayan elma oraya döner. */ ev: number }
function kur(s: Sayfa): () => Promise<void> {
  const { yeni, ardindan } = sozSirasi(s), kazi = new Uint8Array(EN * BOY);
  // Alttaki tuval tünelin kara kenarı, üstteki içi: yuvanın çizgisi yalnız tünelin girdiği yerde açılır.
  const tuval = (z: number): CanvasRenderingContext2D => { const t = document.createElement('canvas'); t.width = KW; t.height = KH; Object.assign(t.style, { position: 'absolute', left: '0', top: CIM + 'px', width: '2720px', height: 1530 - CIM + 'px', zIndex: String(z) }); s.sahne.append(t); const c = t.getContext('2d')!; c.lineCap = c.lineJoin = 'round'; return c; };
  const kenar = tuval(100), icerik = tuval(300);
  let tur = -1, odalar: Oda[] = [], taslar: { e: Esya; a: number; b: number }[] = [], elmalar: Elma[] = [], firca = 82, mesgul = true, px = 0, py = 0, basili = false, once = 0, sonYaz = 0, sonKum = 0, tasSes = 0, yenen = 0;
  const kisiler: Partial<Record<Kim, [Esya, Esya]>> = {}, tasE: Record<string, Esya> = {}, elmaE = [new Esya(s, 'elma', .8, 900), new Esya(s, 'elma', .8, 900), new Esya(s, 'elma', 1.18, 900)], kocan = [new Esya(s, 'kocan', .62, 640, [.5, 1]), new Esya(s, 'kocan', .62, 640, [.5, 1])];
  const havuz = [0, 1].map(() => ({ dis: new Esya(s, 'oda', 1, 200, [.5, 1]), ic: new Esya(s, 'oda-ic', 1, 400, [.5, 1]), masa: new Esya(s, 'masa', .85, 600, [.5, 1]) }));
  for (const k of ['zipzip', 'lokum', 'kino'] as Kim[]) kisiler[k] = [new Esya(s, k === 'kino' ? 'kino-uyur' : k + '-ac', 1, 620, [.5, 1]), new Esya(s, k === 'kino' ? 'kino-sasar' : k + '-yer', 1, 620, [.5, 1])];
  for (const t of ['tas-1', 'tas-2']) tasE[t] = new Esya(s, t, 1, 500);
  // Toprağın süsü: tuvallerin altında durur, üstünden tünel geçince görünmez olur. Yuvalara ve engel taşlara değmez.
  for (const [ad, x, y, o, aci] of [['havuc', 400, 590, 1, -4], ['havuc', 2215, 600, 1.05, 5], ['havuc', 2520, 575, .85, -6], ['palamut', 255, 1290, 1, 24], ['palamut', 2470, 1200, .9, -30], ['cakil-1', 610, 800, 1, 0], ['cakil-2', 715, 850, .8, 70], ['cakil-1', 215, 930, 1.1, 14], ['cakil-2', 300, 1080, 1, -25], ['cakil-1', 1185, 1160, .9, -12], ['cakil-2', 1165, 1330, .8, 80], ['cakil-2', 2225, 930, 1, 20], ['cakil-1', 2360, 1010, 1, -8], ['cakil-1', 2590, 1000, 1.2, 10], ['cakil-2', 2600, 1330, 1.1, 60], ['cakil-1', 480, 1468, .8, 0], ['cakil-2', 1330, 1462, .7, 85], ['cakil-1', 2150, 1470, .8, 8]] as [string, number, number, number, number][]) new Esya(s, ad, o, 20).koy(x, y, aci);
  const saklan = (): void => { for (const e of [...elmaE, ...kocan, ...havuz.flatMap((h) => [h.dis, h.ic, h.masa]), ...Object.values(kisiler).flat(), ...Object.values(tasE)]) e.koy(-900, -900, 0).bas().goster(false); };
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'elma', mesgul: mesgul ? '1' : '0', tur: String(tur), yenen: String(yenen), elma: elmalar.map((q) => `${Math.round(q.x)},${Math.round(q.y)}`).join(';') }); };
  const tasta = (x: number, y: number): boolean => taslar.some((t) => ((x - t.e.x) / t.a) ** 2 + ((y - t.e.y) / t.b) ** 2 < 1);
  const kati = (x: number, y: number): boolean => { if (tasta(x, y)) return true; if (y < YUZEY) return false; const i = x / HUCRE | 0, j = y / HUCRE | 0; return i < 0 || j < 0 || i >= EN || j >= BOY || !kazi[j * EN + i]; };
  function oy(x: number, y: number, r: number): void { const i0 = Math.max(0, (x - r) / HUCRE | 0), i1 = Math.min(EN - 1, (x + r) / HUCRE | 0), j0 = Math.max(0, (y - r) / HUCRE | 0), j1 = Math.min(BOY - 1, (y + r) / HUCRE | 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (((i + .5) * HUCRE - x) ** 2 + ((j + .5) * HUCRE - y) ** 2 < r * r) kazi[j * EN + i] = 1; }
  /** Tünel taşa sürtünecekse yana kayar: elma taşın yanından her zaman sığar. Taşın içi kazılmaz (null). */
  function yana(x: number, y: number): Nokta | null {
    for (const { e, a, b } of taslar) { const F = firca - 6, dx = x - e.x, dy = y - e.y; if ((dx / a) ** 2 + (dy / b) ** 2 < .45) return null; const u = Math.hypot(dx / (a + F), dy / (b + F)); if (u < 1) { x = e.x + dx / u; y = e.y + dy / u; } } return [x, Math.min(y, ALT - firca)];
  }
  /** Bir noktadan öbürüne kazar. */
  function kaz(x0: number, y0: number, x1: number, y1: number): void {
    const u = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(u / 16)), yol: (Nokta | null)[] = []; for (let k = 0; k <= n; k++) { const p = yana(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n), o = yol[yol.length - 1]; if (p && o) { const m = Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1]) / 20); if (m > 9) yol.push(null); else for (let i = 1; i < m; i++) oy(o[0] + (p[0] - o[0]) * i / m, o[1] + (p[1] - o[1]) * i / m, firca); } if (p) oy(p[0], p[1], firca); yol.push(p); }
    for (const [c, w, renk] of [[kenar, firca * 2 + 20, CIZGI], [icerik, firca * 2, DUVAR]] as [CanvasRenderingContext2D, number, string][]) { c.strokeStyle = renk; c.lineWidth = w * KO; c.beginPath(); let kalem = false; for (const p of yol) { if (!p) { kalem = false; continue; } const X = p[0] * KO, Y = (p[1] - CIM) * KO; if (!kalem) { c.moveTo(X, Y); c.lineTo(X + .01, Y); kalem = true; } else c.lineTo(X, Y); } c.stroke(); }
  }
  /** Yuva: kubbenin içi boştur, tabanı kazılmaz. */
  function odaAc(x: number): void { const [w, h] = s.olcu('oda'), t = TABAN - h, orta = t + h * .78, alt = TABAN - h * .155; for (let j = t / HUCRE | 0; j * HUCRE < alt; j++) for (let i = (x - w / 2) / HUCRE | 0; i * HUCRE < x + w / 2; i++) { const X = (i + .5) * HUCRE - x, Y = (j + .5) * HUCRE; if (Y < alt && Math.abs(X) < w / 2 - 6 && (Y > orta || (X / (w / 2)) ** 2 + ((Y - orta) / (h * .78)) ** 2 < 1)) kazi[j * EN + i] = 1; } }
  async function turKur(n: number): Promise<void> {
    mesgul = true; tur = n; const T = TUR[n]; if (n) { efekt('kum-akar', 1, .9); await kareler(s, 420, (t) => { for (const c of [kenar, icerik]) c.canvas.style.opacity = String(1 - t); for (const o of odalar) for (const e of [o.dis, o.ic, o.ac, o.yer, o.masa]) if (e.gorunur) e.el.style.opacity = String(Math.max(.01, 1 - t)); for (const k of kocan) if (k.gorunur) k.el.style.opacity = String(Math.max(.01, 1 - t)); for (const q of taslar) q.e.el.style.opacity = String(Math.max(.01, 1 - t)); }); }
    kazi.fill(0); for (const c of [kenar, icerik]) { c.clearRect(0, 0, KW, KH); c.canvas.style.opacity = '1'; } saklan(); firca = T.dev ? 112 : 82; elmalar = []; yaz();
    taslar = T.tas.map(([ad, x, y]) => { const e = tasE[ad].koy(x, y).goster(); return { e, a: e.w * .49, b: e.h * .49 }; });
    odalar = T.yuva.map(({ x, kim }, i) => { const h = havuz[i], [ac, yer] = kisiler[kim]!, kino = kim === 'kino'; odaAc(x); h.dis.koy(x, TABAN).goster(); h.ic.koy(x, TABAN).goster(); if (!kino) h.masa.koy(x - 165, TABAN - 26).goster(); const X = kino ? x : x + 85; ac.koy(X, TABAN - 18).goster(); yer.koy(X, TABAN - 18).goster(false); return { x, kim, ...h, ac, yer, tok: false }; });
    for (const x of T.cukur) kaz(x, YUZEY - firca * .35, x, YUZEY + firca * .1); if (T.dev) { const o = odalar[0]; o.ac.bas(); }
    if (n) await kareler(s, 380, (t) => { for (const o of odalar) { const k = 1 + .08 * yay(t); for (const e of [o.dis, o.ic]) e.bas(k, k); } }); for (const o of odalar) for (const e of [o.dis, o.ic]) e.bas();
    if (T.dev) { efekt('horul', .9, .8); } else void yeni(n ? 'kf-elma' : 'ey-ac'); if (!T.dev) { efekt('titre', .8, .5); await kareler(s, n ? 300 : 900, (t) => { for (const o of odalar) o.ac.bas(1 + .03 * Math.sin(t * Math.PI * 6), 1 - .03 * Math.sin(t * Math.PI * 6)); }); for (const o of odalar) o.ac.bas(); } else await s.bekle(500);
    // Elma ağaçtan kopar, çimende seker, çukura oturur.
    for (const [i, x] of T.cukur.entries()) { const e = (T.dev ? elmaE[2] : elmaE[i]).koy(770, 330).goster(), r = T.dev ? 80 : 54; if (T.dev) { e.bas(.3, .3); efekt('titre', .7); await kareler(s, 700, (t) => { const k = .3 + .7 * yumusak(t); e.koy(770, 330, 12 * Math.sin(t * 40)).bas(k, k); }); e.bas(); void yeni('bt-kocaman'); }
      efekt('pof', 1.4, .5); const ara = Math.max(1, Math.round((x - 770) / 480)); let x0 = 770, y0 = 330; for (let k = 1; k <= ara; k++) { const x1 = 770 + (x - 770) * k / ara, y1 = k === ara ? YUZEY + firca - r - 14 : CIM + 20 - r; await kareler(s, k === 1 ? 420 : 340, (t) => { e.koy(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t * (k === 1 ? t : 1) - (k === 1 ? 60 : 130) * 4 * t * (1 - t), (x0 + (x1 - x0) * t - 770) / r * 57); }); x0 = x1; y0 = y1; efekt(T.dev ? 'gum' : 'hop', T.dev ? 1 : 1.1 + k * .1, .8); if (T.dev) s.sars([[0, 10], [0, -6]], 180); }
      elmalar.push({ e, x: x0, y: y0, vx: 0, vy: 0, r, durum: 'serbest', ses: 0, durgun: 0, demir: [x0, y0], dene: 0, yol: [], ev: x0 }); }
    mesgul = false; yaz(); s.cagir();
  }
  /** Bir adım: ağırlık, sonra çevresindeki toprağın itmesi. */
  function yuvarla(q: Elma, dt: number): void {
    q.vy += 2300 * dt; if (q.y < YUZEY) q.vx = sinirla((q.ev - q.x) * 6, -420, 420); else if (basili && q.durgun > .12 && Math.hypot(px - q.x, py - q.y) < 330) q.vx += Math.sign(px - q.x) * 900 * dt; q.vx = sinirla(q.vx, -900, 900); q.vy = sinirla(q.vy, -900, 1150); q.x += q.vx * dt; q.y += q.vy * dt;
    for (let k = 0; k < 5; k++) {
      let nx = 0, ny = 0, n = 0; for (let a = 0; a < 28; a++) { const u = a / 28 * Math.PI * 2, c = Math.cos(u), d = Math.sin(u); if (kati(q.x + c * q.r, q.y + d * q.r)) { nx -= c; ny -= d; n++; } } if (!n) break;
      const L = Math.hypot(nx, ny); if (L < .01) { q.y -= 4; continue; } nx /= L; ny /= L; q.x += nx * 2.5; q.y += ny * 2.5; const v = q.vx * nx + q.vy * ny; if (v < 0) { if (v < -330 && performance.now() - q.ses > 130) { q.ses = performance.now(); efekt(tur === 2 ? 'gum' : 'hop', tur === 2 ? 1.2 : 1.5, Math.min(.8, -v / 1100)); } const e = v < -200 ? 1.28 : 1; q.vx -= e * v * nx; q.vy -= e * v * ny; }
    }
    q.x = sinirla(q.x, s.gor.x0 + q.r, s.gor.x1 - q.r); if (Math.hypot(q.x - q.demir[0], q.y - q.demir[1]) > 30) { q.demir = [q.x, q.y]; q.durgun = 0; } else q.durgun += dt; q.e.koy(q.x, q.y, q.e.aci + q.vx * dt / q.r * 57.3);
  }
  /** Elma duruyor: açık yol bir aç yuvaya varıyorsa yolu izleyip oraya zıplar, varmıyorsa bekler. */
  function yolBul(q: Elma): Nokta[] {
    const K = 40, W = 68, H = 38, [w, h] = s.olcu('oda'), bos = (i: number, j: number): boolean => { const x = (i + .5) * K, y = (j + .5) * K; if (y < 430 || kati(x, y)) return false; for (let a = 0; a < 12; a++) { const u = a / 6 * Math.PI; if (kati(x + Math.cos(u) * (q.r - 6), y + Math.sin(u) * (q.r - 6))) return false; } return true; };
    const once = new Int32Array(W * H).fill(-2), kuyruk: number[] = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (Math.hypot((i + .5) * K - q.x, (j + .5) * K - q.y) < 62 && bos(i, j)) { once[j * W + i] = -1; kuyruk.push(j * W + i); }
    for (let k = 0; k < kuyruk.length; k++) { const c = kuyruk[k], i = c % W, j = c / W | 0, x = (i + .5) * K, y = (j + .5) * K; if (odalar.some((o) => !o.tok && Math.abs(x - o.x) < w / 2 - 20 && y > TABAN - h * .72)) { const yol = [c]; while (once[yol[0]] >= 0) yol.unshift(once[yol[0]]); return yol.map((n): Nokta => [(n % W + .5) * K, ((n / W | 0) + .5) * K]); } for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const I = i + a, J = j + b, n = J * W + I; if (I >= 0 && J >= 0 && I < W && J < H && once[n] === -2 && bos(I, J)) { once[n] = c; kuyruk.push(n); } } }
    return [];
  }
  function kipirda(q: Elma): void {
    const yol = yolBul(q), n = yol[Math.min(4, yol.length - 1)]; q.durgun = .25; if (!n) { if (tasta(q.x, q.y + q.r + 8)) q.vx += (px < q.x ? -1 : 1) * 170; return; }
    if (++q.dene > 2) { q.yol = yol; efekt('hop', 1.5, .6); return; }
    const dx = n[0] - q.x, dy = n[1] - q.y; q.vy = -Math.sqrt(2 * 2300 * (Math.max(0, -dy) + 45)); q.vx = sinirla(dx / (2 * -q.vy / 2300), -520, 520); efekt('hop', 1.3, .6);
  }
  /** Açılan yolu izleyip yuvaya yuvarlanır. */
  function izle(q: Elma, dt: number): void {
    let kalan = 620 * dt; while (kalan > 0 && q.yol.length) { const [a, b] = q.yol[0], u = Math.hypot(a - q.x, b - q.y); if (u <= kalan) { q.x = a; q.y = b; kalan -= u; q.yol.shift(); } else { q.x += (a - q.x) / u * kalan; q.y += (b - q.y) / u * kalan; q.vx = (a - q.x) / u * 300; kalan = 0; } }
    q.vy = 0; q.durgun = 0; q.demir = [q.x, q.y]; q.e.koy(q.x, q.y, q.e.aci + (Math.sign(q.vx) || 1) * 620 * dt / q.r * 57.3);
  }
  function adim(an: number): void {
    if (!s.yasiyor) return; requestAnimationFrame(adim); const dt = Math.min(.034, (an - once) / 1000); once = an; if (!s.basladi || s.bitti) return; if (an - sonYaz > 200) { sonYaz = an; yaz(); }
    for (const q of elmalar) { if (q.durum !== 'serbest') continue; if (q.yol.length) izle(q, dt); else for (let k = 0; k < 4; k++) yuvarla(q, dt / 4); if (q.durgun > .9 && !mesgul) kipirda(q); const [w, h] = s.olcu('oda'), o = odalar.find((v) => Math.abs(q.x - v.x) < w / 2 - 20 && q.y > TABAN - h * .72); if (o) void geldi(q, o); }
    // Bekleyenin gözü elmada: açken karnı guruldar gibi hafifçe esner.
    for (const o of odalar) if (!o.tok) { const u = Math.sin(an / (o.kim === 'kino' ? 620 : 300)); o.ac.bas(1 + .012 * u, 1 - .018 * u); }
  }
  async function geldi(q: Elma, o: Oda): Promise<void> {
    q.durum = 'bitti'; s.sirayla([]); const x0 = q.x, y0 = q.y;
    // Karnı tok olan elmayı aç arkadaşına atar.
    const ac = odalar.find((v) => !v.tok); if (o.tok && ac) { efekt('boing', 1.1); efekt('gul1', 1.1, .7); void kareler(s, 420, (t) => o.yer.bas(1 + .14 * yay(t), 1 - .18 * yay(t))); await kareler(s, 900, (t) => { q.e.koy(x0 + (ac.x - x0) * t, y0 + (TABAN - 250 - y0) * t - 900 * 4 * t * (1 - t), t * 720); }); q.x = ac.x; q.y = TABAN - 250; await geldi(q, ac); return; }
    o.tok = true; if (o.kim === 'kino') { await basina(q, o); return; }
    const X = o.ac.x, Y = TABAN - 130; efekt('firla', 1.4, .6); await kareler(s, 380, (t) => { q.e.koy(x0 + (X - x0) * t, y0 + (Y - y0) * t - 90 * 4 * t * (1 - t), q.e.aci + 7); const k = 1 - .25 * t; q.e.bas(k, k); }); q.e.goster(false).bas(); o.ac.goster(false); o.yer.goster(); efekt('yapis', 1.3); void yeni('ey-afiyet'); await kareler(s, 380, (t) => o.yer.bas(1 + .12 * yay(t), 1 - .16 * yay(t)));
    for (let k = 0; k < 3; k++) { efekt(k ? 'cigne' : 'ham', 1.1 + k * .1); await kareler(s, 330, (t) => o.yer.bas(1 + .05 * Math.sin(t * Math.PI), 1 - .06 * Math.sin(t * Math.PI))); }
    const c = kocan[odalar.indexOf(o)].goster(); efekt('hop', 1.4); await kareler(s, 380, (t) => { c.koy(X - 60 + (o.x - 165 - X + 60) * t, Y - 10 + (TABAN - 144 - Y + 10) * t - 120 * 4 * t * (1 - t), 360 * t); }); c.koy(o.x - 165, TABAN - 144, 0); efekt('tangir', 1.4, .5); yenen++; o.yedi = true; yaz(); void kareler(s, 500, (t) => o.yer.bas(1, 1 + .05 * Math.sin(t * Math.PI * 2)));
    if (odalar.every((v) => v.yedi)) { mesgul = true; yaz(); efekt('gul1', o.kim === 'lokum' ? 1.3 : 1); await s.bekle(650); await turKur(tur + 1); } else if (odalar.some((v) => !v.tok)) s.cagir();
  }
  /** Dev elma uyuyan Kino'nun başına iner, orada kalır. */
  async function basina(q: Elma, o: Oda): Promise<void> {
    mesgul = true; yaz(); const x0 = q.x, y0 = q.y, X = o.x - 6, Y = TABAN - 18 - o.ac.h - q.r + 26; efekt('firla', .9); await kareler(s, 460, (t) => q.e.koy(x0 + (X - x0) * t, y0 + (Y - 40 - y0) * t - 40 * 4 * t * (1 - t), q.e.aci * (1 - t))); await kareler(s, 110, (t) => q.e.koy(X, Y - 40 + 40 * t * t, 0));
    efekt('gum', 1.1); efekt('boing', .8); s.sars([[0, 14], [0, -8]], 240);
    // Dev elma sığsın diye yuva kabarır; tepesindeki taşlar topraktan fırlayıp çimene oturur.
    const t0 = taslar.map(({ e }) => [e.x, e.y] as Nokta); void kareler(s, 620, (t) => { const k = 1 + .46 * yumusak(Math.min(1, t * 1.5)) + .05 * yay(t, 2, 2); o.dis.bas(k, k); o.ic.bas(k, k); taslar.forEach(({ e }, i) => { const [x1, y1] = [[1480, CIM + 26 - e.h / 2], [1800, CIM + 30 - e.h / 2]][i]; e.koy(t0[i][0] + (x1 - t0[i][0]) * t, t0[i][1] + (y1 - t0[i][1]) * t - 260 * 4 * t * (1 - t), 360 * (i ? 1 : -1) * t); }); }).then(() => { for (const { e } of taslar) { e.koy(e.x, e.y, 0); void e.ez(.18); } efekt('gum-tahta', 1.2, .5); for (const e of [o.dis, o.ic]) e.bas(1.46, 1.46); }); await kareler(s, 420, (t) => { const k = yay(t); o.ac.bas(1 + .2 * k, 1 - .28 * k); q.e.koy(X, Y + 60 * k, 0); }); o.ac.goster(false); const y1 = TABAN - 18 - o.yer.h - q.r + 28; o.yer.goster(); void yeni('ey-tik'); efekt('hoh', 1.2, .7);
    await kareler(s, 900, (t) => { const u = Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t); o.yer.koy(X, TABAN - 18 - 40 * u); q.e.koy(X, y1 - 95 * u, 8 * Math.sin(t * Math.PI * 6) * (1 - t)); }); o.yer.koy(X, TABAN - 18); efekt('gul2'); void ardindan('ey-afiyet');
    // Komşular tünelden kokuya gelir.
    const kom: [Kim, number, number][] = [['lokum', o.x - 255, -1], ['zipzip', o.x + 226, 1]]; const l = kom.map(([k, x, yon]) => { const e = kisiler[k]![1].koy(x + yon * 60, TABAN - 18).goster(); e.bas(.1, .1); return [e, x, yon] as const; }); efekt('pof', 1.2); await kareler(s, 520, (t) => { for (const [e, x, yon] of l) { const k = Math.min(1, .1 + 1.1 * yumusak(t)); e.koy(x + yon * 60 * (1 - t), TABAN - 18 - 90 * Math.sin(t * Math.PI)).bas(k * .95, k * .95); } });
    efekt('yasasin'); efekt('gul1', 1.2, .7); await kareler(s, 1700, (t) => { const f = Math.min(1, (1 - t) * 6); l.forEach(([e, x], i) => e.koy(x, TABAN - 18 - 34 * Math.abs(Math.sin(t * Math.PI * 4 + i)) * f)); const u = Math.abs(Math.sin(t * Math.PI * 4 + .5)) * f; o.yer.koy(X, TABAN - 18 - 24 * u); q.e.koy(X, y1 - 50 * u, 6 * Math.sin(t * Math.PI * 8) * f); }); s.tamamla(); mesgul = false; yaz();
  }
  const kazilir = (y: number): number => sinirla(y, YUZEY, ALT - firca);
  parmak(s, {
    bas(x, y) { if (mesgul || s.bitti) return false; const e = elmalar.find((q) => q.durum === 'serbest' && Math.hypot(q.x - x, q.y - y) < q.r + 25); basili = true; px = x; py = y; if (e && e.durgun > .1) { e.vy = -420; efekt('hop', 1.4, .6); } if (y > CIM) { py = kazilir(y); kaz(px, py, px, py); efekt('kum-dok', 1.2, .6); if (tasta(x, y)) { efekt('tangir', .9, .7); } } return true; },
    sur(x, y) { if (mesgul || y < CIM - 60) { px = x; py = kazilir(y); return; } const Y = kazilir(y); if (Math.hypot(x - px, Y - py) < 5) return; kaz(px, py, x, Y); px = x; py = Y; const an = performance.now(); if (an - sonKum > 210) { sonKum = an; efekt('kum-dok', 1 + Math.random() * .4, .5); } const t = taslar.find((v) => ((x - v.e.x) / v.a) ** 2 + ((Y - v.e.y) / v.b) ** 2 < .8); if (t && an - tasSes > 700) { tasSes = an; efekt('tangir', .8, .7); void kareler(s, 320, (u) => { t.e.aci = 7 * yay(u, 3, 3); t.e.ciz(); }).then(() => { t.e.aci = 0; t.e.ciz(); }); } },
    kalk() { basili = false; if (!mesgul) s.cagir(); },
  });
  s.cagir = () => { if (mesgul || s.bitti || basili) return; s.sirayla(elmalar.filter((q) => q.durum === 'serbest').map((q) => q.e.el)); };
  /** El, duran elmadan taşın yanından aşağı kazar. */
  s.elYolu = () => { if (mesgul || s.bitti || basili) return null; const q = elmalar.find((v) => v.durum === 'serbest'), o = odalar.filter((v) => !v.tok).sort((a, b) => Math.abs(a.x - (q?.x ?? 0)) - Math.abs(b.x - (q?.x ?? 0)))[0]; if (!q || !o) return null; const t = taslar.find((v) => Math.abs(v.e.x - q.x) < v.a + 60 && v.e.y > q.y), yon = Math.sign(o.x - q.x) || 1; return [[q.x, q.y + 30], t ? [t.e.x + yon * (t.a + firca), t.e.y] : [q.x + (o.x - q.x) * .35, Math.min(1080, q.y + 420)]]; };
  s.her(1450, () => { if (mesgul || s.bitti || basili) return; const o = odalar.find((v) => !v.tok); if (!o) return; if (o.kim === 'kino') efekt('horul', .9, .6); else { efekt('titre', 1.5, .45); void kareler(s, 400, (t) => o.ac.koy(o.ac.x, TABAN - 18 - 26 * Math.sin(t * Math.PI))); } });
  saklan(); requestAnimationFrame((t) => { once = t; adim(t); });
  // İlk yuva sayfa açılırken görünür: dert ilk bakışta belli olsun.
  const T = TUR[0].yuva[0]; havuz[0].dis.koy(T.x, TABAN).goster(); havuz[0].ic.koy(T.x, TABAN).goster(); havuz[0].masa.koy(T.x - 165, TABAN - 26).goster(); kisiler.zipzip![0].koy(T.x + 85, TABAN - 18).goster(); tasE['tas-1'].koy(...(TUR[0].tas[0].slice(1) as Nokta)).goster(); yaz();
  return async () => { await turKur(0); };
}
export const elmaYolu: Tanim = { ad: 'Elma Yolu', klasor: 'elma', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .3, enAz: [2200, 600], bitisUst: true, kur };
