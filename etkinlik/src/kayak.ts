import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, Kisi, kitapNoktasi, salla, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kayak İzi: çocuk Kino'yu parmağıyla yoldan kaydırır: düz iniş, zikzak, ilmek, dalga, son iniş. Yoldan çıkınca Kino
 * kartopu olup geri yuvarlanır. Kamera hep yakındadır; en sonda yukarı kalkınca izlerin kocaman bir dinozor olduğu görülür.
 */
const uz = (a: Nokta, b: Nokta): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Köşeleri keskin yol. */
function kirik(l: Nokta[], ara = 10): Nokta[] { const o: Nokta[] = [l[0]]; for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], n = Math.max(1, Math.round(uz(a, b) / ara)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; }
/** Noktalardan yumuşak geçen yol (Catmull-Rom), eşit aralıklı. */
function yumusak(l: Nokta[]): Nokta[] {
  const s: Nokta[] = [], p = (i: number): Nokta => l[Math.max(0, Math.min(l.length - 1, i))];
  for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < 24; k++) { const t = k / 24, [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)], f = (j: 0 | 1): number => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); s.push([f(0), f(1)]); }
  s.push(l[l.length - 1]); const o: Nokta[] = [s[0]]; let son = s[0]; for (const q of s) { while (uz(son, q) >= 10) { const u = uz(son, q); son = [son[0] + (q[0] - son[0]) * 10 / u, son[1] + (q[1] - son[1]) * 10 / u]; o.push(son); } } o.push(s[s.length - 1]); return o;
}
/** Dinozorun çizgileri; her biri öncekinin bittiği yerden başlar. */
const KUYRUK: Nokta = [405, 640], SIRT: Nokta = [880, 830], ENSE: Nokta = [1780, 720], GOGUS: Nokta = [1765, 1000], KALCA: Nokta = [900, 1015];
const VADI: Nokta[] = [SIRT, [1040, 690], [1225, 605], [1420, 590], [1610, 630], ENSE], DIKEN: Nokta[] = [[885, 620], [1068, 495], [1308, 420], [1548, 440], [1762, 545]];
const zikzak = VADI.flatMap((v, i) => (i < DIKEN.length ? [v, DIKEN[i]] : [v]));
const BACAK = 4, dalga: Nokta[] = Array.from({ length: BACAK * 12 + 1 }, (_, i) => { const t = i / (BACAK * 12), a = t * BACAK * Math.PI * 2; return [GOGUS[0] + (KALCA[0] - GOGUS[0]) * t, GOGUS[1] + (KALCA[1] - GOGUS[1]) * t + (1 - Math.cos(a)) * 115] as Nokta; });
export const YOLLAR: Nokta[][] = [
  kirik([KUYRUK, SIRT]), kirik(zikzak),
  yumusak([ENSE, [1930, 772], [2120, 778], [2285, 700], [2322, 565], [2235, 440], [2075, 402], [1945, 460], [1900, 600], [1905, 765], [1862, 905], GOGUS]),
  yumusak(dalga), yumusak([KALCA, [775, 975], [600, 845], KUYRUK]),
];
/** Yolun kenarındaki bayraklar: [yol, x, y, renk]. */
const BAYRAK: [number, number, number, string][] = [[0, 945, 920, 'bayrak-kirmizi'], ...VADI.slice(1, 5).map(([x, y], i): [number, number, number, string] => [1, x + (i - 2) * 16, y - 66, i % 2 ? 'bayrak-mavi' : 'bayrak-kirmizi']), [2, 2130, 640, 'bayrak-mavi'], ...[1, 2, 3].map((i): [number, number, number, string] => [3, GOGUS[0] + (KALCA[0] - GOGUS[0]) * i / BACAK, 1235, i % 2 ? 'bayrak-kirmizi' : 'bayrak-mavi']), [4, 505, 990, 'bayrak-kirmizi']];
/** Dinozorun dışında kalan süsler: [ad, x, y, boy]. */
const SUS: [string, number, number, number][] = [['cam', 330, 520, 190], ['kulube', 640, 520, 200], ['cam', 830, 440, 150], ['cam', 2405, 960, 200], ['cam', 2260, 1060, 150], ['cam', 340, 1090, 200], ['cam', 500, 1250, 235], ['cam', 670, 1190, 150], ['cam', 1990, 300, 130], ['cam', 2430, 400, 165]];
const KB = 165, TK = 1.7, YR = 33;

interface Iz { yol: Nokta[]; x: number; y: number; w: number; h: number; c: HTMLCanvasElement; t: CanvasRenderingContext2D; i: number; cizili: number }

function kur(s: Sayfa): () => Promise<void> {
  s.elAcilis = false;
  // Kar tarlası, izler, süsler ve Kino tek dünyada durur; kamera bu dünyayı büyütür.
  const dunya = document.createElement('div'); Object.assign(dunya.style, { left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '1', transformOrigin: '0 0' }); s.sahne.append(dunya);
  const icine = (r: HTMLImageElement, x: number, y: number, w: number, h: number, z: number): HTMLImageElement => { Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: String(Math.round(z)) }); return r; };
  const dik = (ad: string, x: number, y: number, h: number, z = 100 + y): HTMLImageElement => { const [a, b] = s.olcu(ad), w = a * h / b, r = icine(s.resim(ad, dunya), x - w / 2, y - h, w, h, z); r.style.transformOrigin = '50% 100%'; return r; };
  icine(s.resim('fon', dunya), 0, 0, 2720, 1530, 0); SUS.forEach(([ad, x, y, h]) => dik(ad, x, y, h));
  const acik = s.resim('yuvar-acik'), koyu = s.resim('yuvar-koyu'); void Promise.all([acik.decode(), koyu.decode()]).catch(() => {});
  const izler: Iz[] = YOLLAR.map((yol) => {
    const p = 46, x = Math.min(...yol.map((q) => q[0])) - p, y = Math.min(...yol.map((q) => q[1])) - p, w = Math.max(...yol.map((q) => q[0])) + p - x, h = Math.max(...yol.map((q) => q[1])) + p - y, c = document.createElement('canvas');
    c.width = Math.round(w * TK); c.height = Math.round(h * TK); Object.assign(c.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: '2' }); dunya.append(c); return { yol, x, y, w, h, c, t: c.getContext('2d') as CanvasRenderingContext2D, i: 0, cizili: 0 };
  });
  const bayraklar = BAYRAK.map(([i, x, y, ad]) => { const r = dik(ad, x, y, 115); r.style.visibility = 'hidden'; return { i, x, y, r, salindi: false }; });
  const O = KB / 300, kino = new Kisi(s, 'kino', ['kayar', 'ziplar', 'kartopu', 'karli', 'sevinir', 'sasar'], { kayar: O, ziplar: O * .853, kartopu: O * 1.167, karli: O * 1.08, sevinir: O * .986, sasar: O * 1.11 }); kino.golgeli(110); dunya.append(kino.el); kino.el.style.position = 'absolute'; kino.poz('kayar');
  const goz = dik('goz', 2075, 610, 110, 900), agiz = dik('agiz', 2185, 720, 84, 900); [goz, agiz].forEach((r) => { r.style.visibility = 'hidden'; });

  let n = 0, mesgul = true, isaretci = -1, son: Nokta = [0, 0], devrilen = 0, sonDevrilme = 0, kam = { x: 0, y: 0, z: 1 }, yon = 1, bitmis = false;
  const iz = (): Iz => izler[n];
  // ── damga: yol ve iz, üretilmiş kar yuvarlağının yan yana basılmasıyla çıkar ──
  const bas = (p: Iz, r: HTMLImageElement, [x, y]: Nokta, b: number): void => { if (r.naturalWidth) p.t.drawImage(r, (x - b - p.x) * TK, (y - b - p.y) * TK, 2 * b * TK, 2 * b * TK); };
  const yan = (p: Iz, i: number, k: number): Nokta => { const a = p.yol[Math.max(0, i - 2)], b = p.yol[Math.min(p.yol.length - 1, i + 2)], u = uz(a, b) || 1, [x, y] = p.yol[i]; return [x - (b[1] - a[1]) / u * k, y + (b[0] - a[0]) / u * k]; };
  function yolCiz(p: Iz, kadar = p.yol.length): void { const l = p.yol.slice(0, kadar); p.t.clearRect(0, 0, p.c.width, p.c.height); l.forEach((q) => bas(p, koyu, q, YR)); l.forEach((q) => bas(p, acik, q, YR - 5)); p.cizili = 0; izCiz(p); }
  function izCiz(p: Iz): void { for (let i = p.cizili; i < p.i; i++) for (const k of [-12, 12]) { const [a, b] = yan(p, i, k), [c, d] = yan(p, Math.min(p.yol.length - 1, i + 1), k); for (let u = 0; u < 4; u++) bas(p, koyu, [a + (c - a) * u / 4, b + (d - b) * u / 4], 6.5); } p.cizili = p.i; }
  // ── kamera ──
  function kamera(i: number | null, ms: number): Promise<void> {
    const g = s.gor, W = g.x1 - g.x0, H = g.y1 - g.y0; let k = { x: 0, y: 0, z: 1 };
    if (i !== null) { const p = izler[i], bw = p.w - 92, ust = p.y + 46 - KB, bh = p.y + p.h - 46 - ust, z = Math.max(1, Math.min((W - 420) / bw, (H - 230) / bh, 2.2)); k = { z, x: (g.x0 + g.x1) / 2 - (p.x + p.w / 2) * z, y: (g.y0 + g.y1) / 2 + 20 - (ust + bh / 2) * z };
      // kar tarlasının kenarı hiç görünmez
      k.x = Math.min(g.x0, Math.max(g.x1 - 2720 * z, k.x)); k.y = Math.min(g.y0, Math.max(g.y1 - 1530 * z, k.y)); }
    const yaz = (q: typeof kam): string => `translate(${q.x}px,${q.y}px) scale(${q.z})`, once = yaz(kam); kam = k; dunya.style.transform = yaz(k); return ms ? s.biter(dunya.animate([{ transform: once }, { transform: yaz(k) }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)' })) : Promise.resolve();
  }
  const dunyada = ([x, y]: Nokta): Nokta => [(x - kam.x) / kam.z, (y - kam.y) / kam.z], ekranda = ([x, y]: Nokta): Nokta => s.ekranda(x * kam.z + kam.x, y * kam.z + kam.y);
  s.yerlesince = () => { void kamera(bitmis ? null : n, 0); };
  // ── Kino ──
  function kinoKoy(p: Iz, i: number): void {
    const a = p.yol[Math.max(0, i - 4)], b = p.yol[Math.min(p.yol.length - 1, i + 6)], dx = b[0] - a[0], [x, y] = p.yol[i]; if (Math.abs(dx) > 14) yon = Math.sign(dx);
    kino.koy(x, y + 8, 1500); const r = kino.poz('kayar'), e = Math.max(-24, Math.min(24, Math.atan2(b[1] - a[1], Math.abs(dx) + 1) * 28)); r.style.scale = `${yon} 1`; r.style.rotate = `${e * yon}deg`;
  }
  const yonlu = (d: string): HTMLImageElement => { const r = kino.poz(d); r.style.scale = d === 'sevinir' ? '1 1' : `${yon} 1`; return r; };
  function toz(x: number, y: number, b = 90): void { const r = dik('kar', x, y + 20, b, 1510); void s.biter(r.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.1)', opacity: 1, offset: .6 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 420, fill: 'forwards' })).then(() => r.remove()); }

  const tol = (): number => Math.max(46, 30 / s.oran / kam.z);
  function yuru(q: Nokta): void {
    const p = iz(), N = p.yol.length - 1; let en = -1, az = tol(); for (let i = Math.max(0, p.i - 2); i <= Math.min(N, p.i + 10); i++) { const u = uz(q, p.yol[i]); if (u < az) { az = u; en = i; } }
    if (en > p.i) {
      const once = p.i; p.i = en; izCiz(p); kinoKoy(p, en); if (Math.floor(en / 16) > Math.floor(once / 16)) efekt('kayma', 1.1 + en / N * .5);
      for (const b of bayraklar) if (b.i === n && !b.salindi && uz([b.x, b.y - 20], p.yol[en]) < (n === 2 ? 190 : 110)) { b.salindi = true; efekt('tik', 1.1 + en / N * .5); salla(b.r, 16, 460); toz(p.yol[en][0], p.yol[en][1]); }
      if (en >= N - 2) void vardi();
    } else if (en < 0 && uz(q, p.yol[p.i]) > tol() * 2.3 && p.i > 2 && performance.now() - sonDevrilme > 900) void devril();
  }
  /** Yoldan çıkan Kino kartopu olur, izin bir bölümünü geri yuvarlanır. */
  async function devril(): Promise<void> {
    mesgul = true; isaretci = -1; devrilen++; const p = iz(), bas_ = p.i, hedef = Math.max(0, p.i - Math.max(9, Math.round(p.yol.length * .13))); efekt('boing'); toz(...p.yol[bas_], 120); const r = yonlu('kartopu'); r.style.rotate = '0deg'; s.sonra(200, () => efekt('gul1')); const soz = s.anlat(devrilen % 2 ? 'ky-kay1' : 'ky-kay2');
    const top = r.animate([{ rotate: '0deg' }, { rotate: `${-yon * 720}deg` }], { duration: 720, easing: 'ease-in-out' }); r.style.transformOrigin = '50% 50%';
    for (let k = 1; k <= 26; k++) { const i = Math.round(bas_ + (hedef - bas_) * k / 26); p.i = i; kino.koy(p.yol[i][0], p.yol[i][1] + 20, 1500); await s.bekle(24); } top.cancel(); r.style.transformOrigin = '';
    yolCiz(p); for (const b of bayraklar) if (b.i === n && b.salindi && !p.yol.slice(0, p.i + 1).some((q) => uz([b.x, b.y - 20], q) < 110)) b.salindi = false;
    toz(...p.yol[hedef], 130); efekt('pof'); yonlu('karli').style.rotate = '0deg'; kino.yere('karli', false); await s.bekle(650); kinoKoy(p, p.i); kino.yere('kayar', false); efekt('hop'); sonDevrilme = performance.now(); mesgul = false; s.cagir(); await soz; s.soru = 'ky-' + (n + 1);
    if (devrilen >= 2 && isaretci === -1 && !mesgul) void elle();
  }
  const elle = (): Promise<void> => { const p = iz(); return s.elGoster(ekranda(p.yol[p.i]), ekranda(p.yol[Math.min(p.yol.length - 1, p.i + (n === 1 ? 14 : 22))])); };
  async function basla(i: number): Promise<void> {
    n = i; const p = iz(); kinoKoy(p, 0); await kamera(i, i ? 850 : 0); for (let k = 1; k <= 12; k++) { yolCiz(p, Math.round(p.yol.length * k / 12)); if (k % 4 === 1) efekt('tik', .8 + k * .05); await s.bekle(26); }
    bayraklar.filter((b) => b.i === i).forEach((b, k) => { b.r.style.visibility = 'visible'; belir(b.r, 260, k * 60); }); mesgul = false; s.cagir();
  }
  async function vardi(): Promise<void> {
    mesgul = true; isaretci = -1; const p = iz(), uc = p.yol[p.yol.length - 1]; p.i = p.yol.length - 1; izCiz(p); kino.koy(uc[0], uc[1] + 8, 1500); yonlu('ziplar').style.rotate = '0deg'; efekt('yasasin', 1.1); const tik = s.tikSahne(uc[0] + (uc[0] < p.x + p.w / 2 ? 1 : -1) * KB * .95, uc[1] - KB * 1.05, 110); tik.style.position = 'absolute'; dunya.append(tik); void tik.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 1100, fill: 'forwards' });
    await kino.zipla(70, 'ziplar'); toz(uc[0] - 40, uc[1]); toz(uc[0] + 40, uc[1]); devrilen = 0; bayraklar.filter((b) => b.i === n).forEach((b) => salla(b.r, 12));
    if (n === izler.length - 1) { s.bitti = true; await dinozor(); return; }
    // Yeni yolun sözü, hem kutlama hem kamera bitince söylenir; kısa kutlama onu yutmaz. Çocuk kaymaya başladıysa araya girilmez.
    const yeni = n + 1, soz = s.anlat('ky-oldu' + (n % 3 + 1)); await basla(yeni); s.soru = 'ky-' + (yeni + 1); await soz; if (n === yeni && !mesgul && isaretci === -1) await s.anlat(s.soru, true);
  }
  /** Kamera yukarı kalkar: beş iz bir dinozordur. */
  async function dinozor(): Promise<void> {
    bitmis = true; bayraklar.forEach((b) => void s.biter(b.r.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }))); const u = yonlu('sasar'); u.style.rotate = '0deg'; void s.anlat('ky-bak'); efekt('ruzgar', .8); await kamera(null, 1500);
    // Kino öne gelir, dinozorun gözü ve ağzı belirir.
    const yer: Nokta = [2075, 1215]; kino.sira(1500); yon = -1; yonlu('ziplar'); const b = kino.el.animate([{ scale: '1' }, { scale: '2.1' }], { duration: 700, fill: 'forwards' }); void b; await kino.git(yer, 700, Math.min(kino.y, yer[1]) - 220); yon = -1; yonlu('sasar'); toz(yer[0], yer[1], 170); efekt('gum', 1.3);
    goz.style.visibility = 'visible'; belir(goz, 320); efekt('pof'); await s.bekle(420); agiz.style.visibility = 'visible'; belir(agiz, 320); efekt('gegir', .7); const canli = [...izler.map((p) => p.c), goz, agiz];
    canli.forEach((e) => { e.style.transformOrigin = ''; e.animate([0, -34, 0, -22, 0].map((y) => ({ transform: `translateY(${y}px)` })), { duration: 900 }); }); await s.bekle(500); const soz = s.anlat('ky-bitti'); kino.yere('sevinir', false); efekt('yasasin'); s.sonra(350, () => efekt('gul1')); await kino.zipla(60, 'sevinir'); s.tamamla(); s.her(2600, () => { goz.animate([{ transform: 'none' }, { transform: 'scaleY(.1)' }, { transform: 'none' }], { duration: 220 }); }); await soz;
  }

  const { el } = s, yerde = (e: PointerEvent): Nokta => dunyada(s.sahnede(...kitapNoktasi(e.clientX, e.clientY)));
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || isaretci !== -1) return; const q = yerde(e), p = iz(), k = p.yol[p.i];
    if (uz(q, k) < tol() * 2.4 || (Math.abs(q[0] - k[0]) < KB * .6 && q[1] < k[1] + 60 && q[1] > k[1] - KB * 1.15)) { if (!parmakYakala(e)) return; isaretci = e.pointerId; el.querySelector('.el')?.remove(); kino.el.classList.remove('sira'); son = q; efekt('al'); if (uz(q, k) < tol()) yuru(q); return; }
    efekt('al'); s.cagir();
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== isaretci) return; const q = yerde(e), k = Math.max(1, Math.ceil(uz(q, son) / 9)), a = son; son = q; s.sonIs = performance.now(); for (let i = 1; i <= k && isaretci !== -1; i++) yuru([a[0] + (q[0] - a[0]) * i / k, a[1] + (q[1] - a[1]) * i / k]); });
  const birak = (e: PointerEvent): void => { if (e.pointerId === isaretci) { isaretci = -1; s.sonIs = performance.now(); s.cagir(); } };
  birakmayiDinle(el, birak);
  s.cagir = () => { if (!mesgul && isaretci === -1) s.sirayla([kino.el]); };
  if (import.meta.env.DEV) (window as unknown as { __kayak: unknown }).__kayak = () => { const p = iz(); return { n, mesgul, i: p.i, son: p.yol.length - 1, bitti: s.bitti, yol: p.yol.map(([x, y]) => [x * kam.z + kam.x, y * kam.z + kam.y]) }; };
  kinoKoy(izler[0], 0);
  return async () => { await Promise.all([acik.decode(), koyu.decode()]).catch(() => {}); await basla(0); const soz = s.anlat('ky-basla'); s.sonra(700, () => { if (isaretci === -1 && !iz().i && !mesgul) void elle(); }); await soz; if (n === 0 && isaretci === -1 && !mesgul) await s.anlat('ky-1', true); else if (n === 0) s.soru = 'ky-1'; };
}
export const kayak: Tanim = { ad: 'Kayak İzi', klasor: 'kayak', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .5, kur };
