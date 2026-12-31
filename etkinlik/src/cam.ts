import './cam.css';
import './tuval-kisi.css';
import { efekt, konusuyor } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { parmakYakala, birakmayiDinle, kareler, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Buğulu Cam (3 yaş, Minik Ustalar): çocuk buğunun ardında kıpırdayan bir hortum görür; ovalayınca hortum parmağını kovalar; "Filin hortumu mu?" derken Kino çıkar, bahçe hortumudur.
 * Sonra cam yine buğulanır, çocuk karalar. Çizgi yerinden oynamaz: arkadaş yürüyüp yüzünü çizginin arkasına getirir, çizgi ona bıyık, saç, şapka ya da gözlük olur.
 * Buğu, silinen yerin kenarı, damlalar ve nefes üretilmiş resimdir; kod yalnız parmağın izini yapar. Doğru çizim yoktur, nokta bile boşa gitmez.
 */
type Yuzlu = 'dede' | 'mino' | 'kino';
type Kim = Yuzlu | 'zipzip' | 'bulut';
type Tur = 'biyik' | 'sac' | 'sapka' | 'gozluk' | 'burun' | 'sakal' | 'sus' | 'yanak';
interface Yuz { x: number; y: number; o: number }
interface Okuma { tur: Tur; yuz: Yuz; dolu: boolean; yele?: boolean }
/** Çerçevedeki cam. */
const X0 = 398, Y0 = 188, W = 1928, H = 1028, ALT = Y0 + H;
/** Buğu tuvali sahnenin %40'ı: silerken her karede yalnız bu küçük tuval boyanır. */
const K = .4, IZ = 330, SUTUN = 16, SATIR = 9;
/** Burnun ortasından ölçüler (çizim pikseli). GOVDE: gövdenin altı. Baş tepesi, bıyığın ortası, gözlerin ortası, iki göz arası. */
const GOVDE = 700, YUZ: Record<Yuzlu, { tepe: number; biyik: number; goz: number; ara: number; yari: number; cene: number }> = { dede: { tepe: 415, biyik: 67, goz: 86, ara: 224, yari: 492, cene: 295 }, mino: { tepe: 432, biyik: 52, goz: 85, ara: 350, yari: 462, cene: 215 }, kino: { tepe: 410, biyik: 60, goz: 80, ara: 252, yari: 480, cene: 290 } };
/** Kenarda kalan küçük çizginin yüzde ne olabileceği: burundan ölçülen kutular (sağ yarı; solu aynasıdır). */
const YERLER: Record<Yuzlu, [Tur, number, number, number, number][]> = {
  dede: [['sus', 300, 440, -250, 225], ['yanak', 130, 270, 0, 120], ['sakal', -120, 120, 250, 320], ['sac', -150, 150, -425, -330]],
  mino: [['sus', 270, 400, -500, -330], ['yanak', 180, 400, 30, 150], ['sakal', -110, 110, 195, 270], ['sac', -140, 140, -425, -340]],
  kino: [['yanak', 130, 260, 0, 120]],
};
const RENK: Record<Tur | 'islak', string> = { islak: '#7fd2f8', biyik: '#7a4320', sac: '#ff7f11', sapka: '#8a35c9', gozluk: '#e5302c', burun: '#e5302c', sakal: '#7a4320', sus: '#ff5fa2', yanak: '#8a35c9' };
/** Buğunun arkasındaki sürpriz: ucu parmağı kovalayan eşya, onu ne sandığımız, altından çıkan arkadaş ve camı nasıl açtığı. uc: ucun çizimin ortasına uzaklığı, boy: ucun tabandan yüksekliği. */
interface Surpriz { kim: Kim; esya: string; uc: { sol: number; sag: number }; boy: number; sanki: string; benim: string; is: 'fiskirtir' | 'siler'; yarim: number }
const SURPRIZLER: Surpriz[] = [
  { kim: 'kino', esya: 'hortum', uc: { sol: -250, sag: 290 }, boy: 1025, sanki: 'bg-fil', benim: 'bg-kino', is: 'fiskirtir', yarim: 480 },
  { kim: 'zipzip', esya: 'ekmek', uc: { sol: -60, sag: 60 }, boy: 960, sanki: 'bg-tavsan', benim: 'bg-zipzip', is: 'siler', yarim: 480 },
  { kim: 'bulut', esya: 'atki', uc: { sol: -140, sag: 150 }, boy: 1040, sanki: 'bg-yilan', benim: 'bg-bulut', is: 'siler', yarim: 480 },
];
/** Biten her oyundan sonra sıradaki sürpriz gelir; yarıda bırakılan aynısıyla açılır. */
let kacinci = 0;
const yumusak = (t: number): number => t * t * (3 - 2 * t), geriden = (t: number): number => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, sikistir = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni, ustune } = sozSirasi(s), S = SURPRIZLER[kacinci % SURPRIZLER.length];
  const cer = s.koy('cerceve', 0, 0, 1, 700); cer.style.pointerEvents = 'none';
  for (const y of [-400, 1529]) { const d = document.createElement('div'); d.className = 'cam-duvar'; d.style.top = y + 'px'; s.sahne.append(d); } // dik ekranda duvarın rengi sahnenin üstünde ve altında sürer
  /** Astra'nın hareket kareleri: durumun adı → dosya. */
  const dizi = (kim: Kim, ad: string, n: number): Record<string, string> => Object.fromEntries(Array.from({ length: n }, (_, i) => [ad + (i + 1), `${kim}-${ad}-${i + 1}`]));
  const CIKIS = 8, benim = 'cikar' + CIKIS; // sürprizin çıkış kareleri; sonuncusunda durur
  const kisi = {
    dede: new TuvalKisi(s, { bakar: 'dede-bakar', sasar: 'dede-sasar', hava: 'dede-kasir', ...dizi('dede', 'yurur', 8), ...dizi('dede', 'kahkaha', 10) }, 'bakar'),
    mino: new TuvalKisi(s, { bakar: 'mino-bakar', sasar: 'mino-sasar', hava: 'mino-poz', ...dizi('mino', 'yurur', 8), ...dizi('mino', 'kahkaha', 10) }, 'bakar'),
    kino: new TuvalKisi(s, { cizer: 'kino-cizer', ...dizi('kino', 'nefes', 10), ...(S.kim === 'kino' ? { ...dizi('kino', 'cikar', CIKIS), ...dizi('kino', 'fiskirtir', 10) } : {}) }, S.kim === 'kino' ? 'cikar1' : 'nefes1'),
    ...(S.kim === 'kino' ? {} : { [S.kim]: new TuvalKisi(s, { ...dizi(S.kim, 'cikar', CIKIS), ...dizi(S.kim, 'siler', 10) }, 'cikar1') }),
  } as Record<Kim, TuvalKisi>; // yalnız bu oyunun sürprizi yüklenir
  const hortum = new TuvalKisi(s, { sol: S.esya + '-sol', sag: S.esya + '-sag' }, 'sol');
  const yer = Object.fromEntries(Object.keys(kisi).map((k) => [k, { x: 0, y: 3000, o: k === 'dede' || k === 'mino' ? .62 : .8 }])) as Record<Kim, Yuz>;
  /** Burnu (x, y) noktasına, o boyunda koyar; gövdenin altı hep pervazın arkasında kalır. */
  function koy(kim: Kim, x: number, y: number, o: number, aci = 0, ez = 0): void { yer[kim] = { x, y, o }; const k = kisi[kim]; k.koy(x, y + GOVDE * o); k.el.style.transform = `rotate(${aci}deg) scale(${o * (1 + ez)},${o * (1 - ez)})`; }
  /** Saniyede 12 çizim. tur: kaç döngü sürer; sonunda `son` duruşunda kalır. Yeni duruş gelince kendiliğinden biter. */
  const oynayan: Partial<Record<Kim, number>> = {};
  function poz(kim: Kim, ad: string): void { oynayan[kim] = (oynayan[kim] ?? 0) + 1; kisi[kim].poz(ad); }
  function oynat(kim: Kim, ad: string, n: number, tur = Infinity, son = ad + n): void {
    poz(kim, ad + 1); const no = oynayan[kim], bas = performance.now(); const adim = (): void => { if (!s.yasiyor || oynayan[kim] !== no) return; const i = Math.floor((performance.now() - bas) * .012); if (i >= n * tur) { kisi[kim].poz(son); return; } kisi[kim].poz(ad + (i % n + 1)); requestAnimationFrame(adim); }; requestAnimationFrame(adim);
  }
  const gizle = (kim: Kim): void => koy(kim, X0 + W / 2, 3000, yer[kim].o);

  // ── buğu ──
  const tuval = (en: number, boy: number): [HTMLCanvasElement, CanvasRenderingContext2D] => { const t = document.createElement('canvas'); t.width = Math.round(en); t.height = Math.round(boy); return [t, t.getContext('2d')!]; };
  const cam = (t: HTMLCanvasElement, z: number): HTMLCanvasElement => { t.className = 'cam-tuval'; Object.assign(t.style, { left: X0 + 'px', top: Y0 + 'px', width: W + 'px', height: H + 'px', zIndex: String(z) }); s.sahne.append(t); return t; };
  const [bt, bc] = tuval(W * K, H * K), [mt, mc] = tuval(W * K, H * K), [kt, kc] = tuval(W * K, H * K); cam(bt, 500);
  const sakli = (ad: string): HTMLImageElement => { const r = s.resim(ad); r.style.visibility = 'hidden'; return r; }, bugu = s.resim('bugu'), silgi = sakli('silgi'), kenar = sakli('kenar'); // buğu gizlenmez: sayfa onsuz açılmaz
  const acik = new Set<number>(); let kirli = true, bugulu = 1;
  const bugula = (v: number): void => { bugulu = v; bt.style.opacity = String(v); };
  /** Buğunun ardındaki eşya, silinmemiş yerde de puslu seçilir: arkada birinin olduğu ilk bakışta bellidir. */
  function hayalet(): void { if (hortum.y > 3500) return; const t = hortum.el.firstElementChild as HTMLCanvasElement, w = parseFloat(t.style.width), h = parseFloat(t.style.height); if (!t.width) return; bc.save(); bc.globalAlpha = .34; bc.translate((hortum.x - X0) * K, (hortum.y - Y0) * K); bc.rotate(egim); bc.drawImage(t, -w / 2 * K, -h * K, w * K, h * K); bc.restore(); }
  function boya(): void { if (!kirli || !bugu.naturalWidth) return; kirli = false; bc.globalCompositeOperation = 'source-over'; bc.drawImage(bugu, 0, 0, bt.width, bt.height); bc.fillStyle = 'rgba(232,242,248,.5)'; bc.fillRect(0, 0, bt.width, bt.height); /* desen yumuşar, bulutlu duvar kâğıdı gibi durmaz */ hayalet(); bc.drawImage(kt, 0, 0); bc.globalCompositeOperation = 'destination-out'; bc.drawImage(mt, 0, 0); }
  function doldur(): void { mc.clearRect(0, 0, mt.width, mt.height); kc.clearRect(0, 0, kt.width, kt.height); acik.clear(); kirli = true; boya(); }
  /** Bir silme lekesi: önce kenarı, üstüne açılan yer. Hepsi küçük tuvalde. */
  function leke(x: number, y: number, en = IZ): void {
    const cx = (x - X0) * K, cy = (y - Y0) * K, a = ((x * 7 + y * 13) % 360) * Math.PI / 180, r = en * K; for (const [c, resim, b] of [[kc, kenar, r * 1.19], [mc, silgi, r]] as const) { c.save(); c.translate(cx, cy); c.rotate(a); c.drawImage(resim, -b / 2, -b / 2, b, b); c.restore(); }
    for (let i = 0; i < SUTUN; i++) for (let j = 0; j < SATIR; j++) if (Math.hypot((i + .5) * W / SUTUN + X0 - x, (j + .5) * H / SATIR + Y0 - y) < en * .42) acik.add(j * SUTUN + i); kirli = true;
  }
  let egim = 0; const oran = (): number => acik.size / (SUTUN * SATIR);

  // ── parmağın izi ──
  const [ct, cc] = tuval(10, 10); cam(ct, 560); let cizgi: Nokta[][] = [], renk = RENK.islak, dolu = false;
  function cizgiCiz(): void {
    const o = Math.min(.75, Math.max(.35, s.oran * devicePixelRatio)), tw = Math.round(W * o), th = Math.round(H * o); if (ct.width !== tw || ct.height !== th) { ct.width = tw; ct.height = th; } else cc.clearRect(0, 0, tw, th); if (!cizgi.length) return;
    cc.save(); cc.scale(o, o); cc.translate(-X0, -Y0); cc.lineCap = cc.lineJoin = 'round';
    const yol = (): void => { cc.beginPath(); for (const l of cizgi) { cc.moveTo(...l[0]); if (l.length === 1) cc.lineTo(l[0][0] + .1, l[0][1]); for (let i = 1; i < l.length - 1; i++) cc.quadraticCurveTo(...l[i], (l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2); if (l.length > 1) cc.lineTo(...l[l.length - 1]); } };
    yol(); cc.strokeStyle = '#0d0d0d'; cc.lineWidth = 82; cc.stroke(); if (dolu) { cc.fillStyle = renk; cc.fill(); } cc.strokeStyle = renk; cc.lineWidth = 54; cc.stroke(); cc.restore();
  }
  const cizgiSil = (): void => { cizgi = []; renk = RENK.islak; dolu = false; ct.style.opacity = '1'; ct.style.zIndex = '560'; cizgiCiz(); };
  const kutusu = (l: Nokta[][]): { x0: number; y0: number; x1: number; y1: number; w: number; h: number; cx: number; cy: number } => { const n = l.flat(), x = n.map((q) => q[0]), y = n.map((q) => q[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
  /** İki ayrı, birbirine benzer boyda, yan yana kapalı yuvarlak: gözlük. Emin olunamazsa yerine bakılır. */
  function gozluk(l: Nokta[][]): boolean {
    if (l.length !== 2) return false; const [a, b] = l.map((q) => kutusu([q])); if (Math.min(a.w, a.h, b.w, b.h) < 90 || Math.max(a.w, b.w) / Math.min(a.w, b.w) > 1.9 || Math.max(a.h, b.h) / Math.min(a.h, b.h) > 1.9 || Math.abs(a.cy - b.cy) > .6 * Math.max(a.h, b.h) || Math.abs(a.cx - b.cx) < .75 * Math.max(a.w, b.w)) return false;
    return l.every((q, i) => Math.hypot(q[0][0] - q[q.length - 1][0], q[0][1] - q[q.length - 1][1]) < .5 * Math.max([a, b][i].w, [a, b][i].h));
  }
  /** Çizginin ne olduğu ve arkadaşın yüzünün nereye, hangi boyda geleceği. Boy çizginin enine uyar; gövdenin altı pervazın üstüne çıkmaz. */
  function cizgiyeGore(l: Nokta[][], kim: Yuzlu): Okuma {
    const Q = YUZ[kim], k = kutusu(l), son = ALT + 12, boy = (o: number, enAz: number): number => sikistir(Math.max(Math.min(o, .92), enAz), .62, 1.25); // büyüdükçe konturu kalınlaşır: gövde pervaza yetiyorsa .92'yi geçmez
    if (gozluk(l)) { const [a, b] = l.map((q) => kutusu([q])), o = boy(Math.abs(a.cx - b.cx) / Q.ara, (son - k.cy) / (GOVDE + Q.goz)); return { tur: 'gozluk', yuz: { x: k.cx, y: k.cy + Q.goz * o, o }, dolu: false }; }
    if (k.cy > 700 && k.w < 200 && k.h < 260) { const o = boy(.62, (son - k.cy) / GOVDE); return { tur: 'burun', yuz: { x: k.cx, y: k.cy, o }, dolu: false }; }
    const biyik = (): Okuma => { const y = k.h < 200 ? k.cy : k.y0 + 100, o = boy(k.w / 420, (son - y) / (GOVDE - Q.biyik)); return { tur: 'biyik', yuz: { x: k.cx, y: y - Q.biyik * o, o }, dolu: false }; }
    if (k.cy > 700 && k.h < 420) return biyik();
    const ust = k.cy < 530, pay = Q.tepe - (ust ? 80 : 45), o = boy(k.w / (ust ? 480 : 540), (son - k.y1) / (GOVDE + pay)), y = k.y1 + pay * o;
    // Camı kaplayan karalama yüzü örtmez: arkasında kocaman bir yele olur.
    if (y > 1000 && k.w < 760 && !(k.w > 560 && k.h > 560)) return biyik(); // baştan küçük çizgi arkada kaybolurdu: yüzün önünde kalır
    if (y > 1000) { const n = sikistir(k.cy + 70, 700, 900); return { tur: 'sac', yuz: { x: k.cx, y: n, o: boy(k.w / 1250, (son - n) / GOVDE) }, dolu: false, yele: true }; }
    return { tur: ust ? 'sac' : 'sapka', yuz: { x: k.cx, y, o }, dolu: !ust };
  }

  /** Yüz (kulaklarıyla) her zaman camın içinde kalır. Kenardaki çizgi yüzün ortasına denk gelmiyorsa kulağa süs, yanağa boya ya da sakal olur; çizgi hiç oynamaz. */
  function oku(l: Nokta[][], kim: Yuzlu): Okuma & { sigdi: boolean } {
    const q = cizgiyeGore(l, kim), Q = YUZ[kim], k = kutusu(l), sinir = (o: number): [number, number, number, number] => [X0 + Q.yari * o, X0 + W - Q.yari * o, Math.max(Y0 + (Q.tepe - 25) * o, ALT + 12 - GOVDE * o) /* gövdesi havada kalmaz */, ALT - Q.cene * o], icinde = ({ x, y, o }: Yuz): boolean => { const [a, b, c, d] = sinir(o); return x >= a - 8 && x <= b + 8 && y >= c - 14 && y <= d + 8; };
    if (q.yele || icinde(q.yuz)) return { ...q, yuz: { ...q.yuz, ...(q.yele ? { x: sikistir(q.yuz.x, ...(sinir(q.yuz.o).slice(0, 2) as [number, number])) } : {}) }, sigdi: true };
    if (k.w < 260 && k.h < 260) {
      let en: { tur: Tur; yuz: Yuz; p: number } | null = null; for (let o = .62; o < 1.05; o += .04) { const [a, b, c, d] = sinir(o); for (const [tur, u0, u1, v0, v1] of YERLER[kim]) for (const yan of u0 < 0 ? [1] : [1, -1]) {
        const [m0, m1] = yan > 0 ? [u0, u1] : [-u1, -u0], ua = Math.max(m0, (k.cx - b) / o), ub = Math.min(m1, (k.cx - a) / o), va = Math.max(v0, (k.cy - d) / o), vb = Math.min(v1, (k.cy - c) / o); if (ua > ub || va > vb) continue;
        const um = (m0 + m1) / 2, vm = (v0 + v1) / 2, u = sikistir(um, ua, ub), v = sikistir(vm, va, vb), p = Math.hypot((u - um) / (m1 - m0), (v - vm) / (v1 - v0)) + o * .5; if (!en || p < en.p) en = { tur, yuz: { x: k.cx - u * o, y: k.cy - v * o, o }, p };
      } } if (en) return { tur: en.tur, yuz: en.yuz, dolu: false, sigdi: true };
    }
    // Uzun çizgi: yüz, çizginin altından en az kayacağı boyda içeri gelir.
    let x = 0, y = 0, o = 0, en = Infinity; for (let n = .62; n < 1.13; n += .03) { const [a, b, c, d] = sinir(n), y0 = k.cy + (q.yuz.y - k.cy) * n / q.yuz.o, nx = sikistir(q.yuz.x, a, b), ny = sikistir(y0, c, Math.max(c, d)), p = Math.hypot(nx - q.yuz.x, ny - y0) / n + 60 * Math.abs(n - q.yuz.o); if (p < en) { en = p; x = nx; y = ny; o = n; } }
    return { ...q, yuz: { x, y, o }, sigdi: k.w >= 260 || Math.abs(x - k.cx) < 200 * o };
  }

  // ── durum ──
  type Durum = 'sil' | 'cik' | 'ciz' | 'gelir' | 'bitti';
  let durum: Durum = 'sil', mesgul = true, bosta = 0, tur = 0, ornekSayi = 0, sonTur = '', filDedi = 0, ilkSil = 0, kovala = false; const dostlar: Yuzlu[] = ['dede', 'mino'];
  const yaz = (): void => { Object.assign(s.sahne.dataset, { cam: s.bitti ? 'bitti' : durum, mesgul: mesgul ? '1' : '0', oran: oran().toFixed(2), tur: String(tur), oldu: sonTur, ornek: String(ornekSayi), surpriz: S.kim }); };

  // ── hortum: ucu parmağın peşinden gelir ──
  const UC = S.uc, BOY = S.boy; let hx = 1360, hy = 2300, tx = 1360, ty = 2300, yon: 'sol' | 'sag' = 'sol', gozet = 0, tikSayi = 0;
  function dongu(t: number): void {
    if (!s.yasiyor) return;
    if (gozet && !kovala) { // dokunulmadan önce camın ardında yükselir, sağa sola bakınır, uçlarda cama vurur
      const g = (t - gozet) / 1000, v = Math.sin(g * 1.7), y1 = Math.cos(g * 1.7) > 0 ? 'sag' : 'sol'; tx = 1360 + 400 * v; ty = 560 + 50 * Math.sin(g * 3.4); if (y1 !== yon && g > .5) { yon = y1; hortum.poz(yon); if (tikSayi++ < 3 && !konusuyor()) efekt('tik', .8, .5); } }
    if (hortum.y < 3500) kirli = true;
    if (kovala || gozet) { const hedef = tx - UC[yon]; hx += (hedef - hx) * .09; hy += (ty + BOY - hy) * .09; hortum.koy(hx, Math.max(hy, ALT + 8)); egim = 3.5 * Math.sin(t / 330) * Math.PI / 180; hortum.el.style.transform = `rotate(${egim}rad) scale(1,${1 + .02 * Math.sin(t / 210)})`; }
    boya(); requestAnimationFrame(dongu);
  }
  const damlalar: HTMLImageElement[] = Array.from({ length: 10 }, (_, i) => { const r = s.koy(i % 3 ? 'damla-uzun' : 'damla-kisa', 0, 0, 1, 520); r.style.opacity = '.0015'; return r; });
  /** Damlalar yukarıdan aşağı akar, geçtikleri yerin buğusunu götürür. sil: buğu da gider. */
  async function ak(sil: boolean, ms = 850): Promise<void> {
    await Promise.all(damlalar.map(async (r, i) => { const x = X0 + 96 + i * 193, [w] = s.olcu(i % 3 ? 'damla-uzun' : 'damla-kisa'); await s.bekle(((i * 7) % 10) * 32); r.style.opacity = '1'; let son = -999; await kareler(s, ms, (t) => { const y = Y0 - 120 + (H + 240) * t * (.55 + .45 * t); r.style.transform = `translate(${x - w / 2}px,${y}px)`; if (sil && y - son > 110) { son = y; leke(x, y, 380); } }); r.style.opacity = '.0015'; }));
    if (sil) { bugula(0); doldur(); }
  }

  // ── Kino ──
  async function cik(kim: Kim, d: string, x: number, y: number, o: number, ms = 380): Promise<void> { poz(kim, d); const a = ALT + 500 * o + 60 /* kulakları da saklanır */; await kareler(s, ms, (t) => { const u = geriden(t); koy(kim, x, a + (y - a) * u, o, 0, -.08 * Math.sin(t * Math.PI)); }); koy(kim, x, y, o); }
  /** Sürpriz arkadaş yükselirken kulakları ve elindeki geriden gelir, son çizimde durur. */
  const cikar = (x: number, y: number, o: number): Promise<void> => { const c = cik(S.kim, 'cikar1', x, y, o); oynat(S.kim, 'cikar', CIKIS, 1); return c; };
  async function in_(kim: Kim, ms = 260): Promise<void> { const { x, y, o } = yer[kim], b = ALT + 500 * o + 60 /* kulakları da saklanır */; await kareler(s, ms, (t) => koy(kim, x, y + (b - y) * t * t, o)); gizle(kim); }
  /** Durduğu yerde güler: yüz çizginin arkasından kaçmasın diye yalnız ezilip uzar. */
  const gul = async (kim: Kim, ms: number, guc = .014): Promise<void> => { const { x, y, o } = yer[kim]; await kareler(s, ms, (t) => { const a = Math.sin(t * Math.PI * ms / 130) * (1 - t * .4); koy(kim, x, y - 5 * Math.abs(a), o, 0, guc * a); }); koy(kim, x, y, o); };
  /** Kuyruğuyla ya da atkısıyla camı bir uçtan öbür uca siler; geçtiği yerin buğusu gider. */
  async function silerek(kim: Kim): Promise<void> {
    oynat(kim, 'siler', 10); const { x, y, o } = yer[kim], uc = x < X0 + W / 2 ? [X0 + W - 230, X0 + 230] : [X0 + 230, X0 + W - 230]; let once = x, son = -999, ses = 0;
    for (const h of [...uc, x]) { const a = once; await kareler(s, Math.max(300, Math.abs(h - a) * .6), (t) => { const cx = a + (h - a) * yumusak(t); koy(kim, cx, y + 14 * Math.sin(t * Math.PI * 4), o, (h > a ? 3 : -3) * Math.sin(t * Math.PI)); if (Math.abs(cx - son) > 120) { son = cx; for (let i = 0; i < 4; i++) leke(cx, Y0 + 100 + i * 275, 430); if (ses++ % 3 === 0) efekt('cam-sil', .9 + .1 * (ses % 4), .9); } }); once = h; if (!s.yasiyor) return; }
    koy(kim, x, y, o); bugula(0); doldur();
  }
  async function kinoCik(): Promise<void> {
    if (durum !== 'sil') return; durum = 'cik'; mesgul = true; s.soru = ''; s.el.querySelector('.el')?.remove(); yaz(); const x = sikistir(hx + UC[yon] * .5, 860, 1860), h0 = Math.max(hy, ALT + 8); kovala = false; gozet = 0;
    void yeni(S.benim); efekt('hop', 1, .8); await kareler(s, 240, (t) => hortum.koy(hx, h0 + 1250 * t * t)); hortum.koy(hx, 4000);
    const ac = [[x, 900], [x - 170, 760], [x + 170, 760], [x - 150, 560], [x + 150, 560], [x, 480]]; let n = 0; void kareler(s, 460, (t) => { while (n < ac.length && t * ac.length > n) leke(ac[n][0], ac[n++][1], 400); }); // başı yükselirken önündeki buğu açılır: kim olduğu hemen görülür
    await cikar(x, 700, .92); await s.bekle(420);
    if (S.is === 'siler') { await gul(S.kim, 700); await silerek(S.kim); if (!s.yasiyor) return; } else { oynat('kino', 'fiskirtir', 10); efekt('su', 1.1, 1); void gul('kino', 1000, .008); await ak(true); }
    poz(S.kim, benim); efekt('gul2', S.kim === 'kino' ? 1 : 1.12, .8); await gul(S.kim, S.is === 'siler' ? 800 : 1100); await bugulan('bg-ciz');
  }
  /** Kino cama nefes verir, cam yeniden buğulanır; arkadaki herkes buğunun ardında yerine çekilir. */
  async function bugulan(soz: string): Promise<void> {
    mesgul = true; yaz(); const acikta = (['dede', 'mino'] as Kim[]).find((k) => yer[k].y < 2000), x = acikta ? (yer[acikta].x < X0 + W / 2 ? 1960 : 760) : yer[S.kim].x; if (yer[S.kim].y < 2000) await in_(S.kim, 200); const c = cik('kino', 'nefes1', x, 760, .8, 320); await s.bekle(120); oynat('kino', 'nefes', 10, 1); await Promise.all([c, s.bekle(400)]); /* ilk beş çizimde içine çeker, altıncıda üfler */ efekt('hoh', 1, 1);
    const ax = x, ay = 760 + 100 * .8, puf = NEFES.map((ad) => nefes[ad]); doldur();
    await Promise.all([...puf.map(async (r, i) => { const [w, h] = s.olcu(NEFES[i]); await s.bekle(i * 130); r.style.opacity = '1'; await kareler(s, 620, (t) => { const o = .5 + (i + 1.6) * yumusak(t) * 1.25; r.style.transform = `translate(${ax - w / 2}px,${ay - h / 2}px) scale(${o})`; r.style.opacity = String(1 - Math.max(0, t - .72) / .28); }); r.style.opacity = '.0015'; }), kareler(s, 820, (t) => { bugula(yumusak(sikistir((t - .2) / .7, 0, 1))); ct.style.opacity = String(1 - yumusak(sikistir((t - .2) / .5, 0, 1))); })]);
    bugula(1); cizgiSil(); for (const k of Object.keys(yer) as Kim[]) { gizle(k); if (k === 'dede' || k === 'mino') poz(k, 'bakar'); } durum = 'ciz'; void de(soz); s.soru = soz; mesgul = false; bosta = performance.now(); yaz(); s.cagir();
  }
  const NEFES = ['nefes-kucuk', 'nefes-orta', 'nefes-buyuk'] as const, nefes = Object.fromEntries(NEFES.map((ad) => { const r = s.koy(ad, 0, 0, 1, 530); r.style.opacity = '.0015'; return [ad, r]; })) as Record<(typeof NEFES)[number], HTMLImageElement>;

  // ── arkadaş çizginin arkasına gelir ──
  /** Yüz (çizginin yerine) oturur; çizgi hiç oynamaz, yalnız rengi olur. */
  async function otur(kim: Kim, q: ReturnType<typeof oku>, ms: number): Promise<void> {
    const a = { ...yer[kim] }, b = q.yuz; if (q.yele) ct.style.zIndex = '50'; await kareler(s, ms, (t) => { const u = geriden(t), v = yumusak(t); koy(kim, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, a.o + (b.o - a.o) * v, (b.x > a.x ? 5 : -5) * Math.sin(t * Math.PI)); }); koy(kim, b.x, b.y, b.o);
    renk = kim === 'mino' && q.tur === 'sac' ? '#ff5fa2' : RENK[q.tur]; /* turuncu saç Mino'nun tüyünde kaybolur */ dolu = q.dolu; cizgiCiz(); efekt('yapis', 1, 1); sonTur = q.tur; yaz(); await kareler(s, 200, (t) => koy(kim, b.x, b.y, b.o, 0, .04 * Math.sin(t * Math.PI * 2) * (1 - t))); koy(kim, b.x, b.y, b.o);
  }
  async function arkadasGel(): Promise<void> {
    durum = 'gelir'; mesgul = true; s.soru = ''; s.el.querySelector('.el')?.remove(); if (!tur && !oku(cizgi, dostlar[0]).sigdi && oku(cizgi, dostlar[1]).sigdi) dostlar.reverse(); /* çizgi kime uyuyorsa önce o gelir */ const kim = dostlar[Math.min(tur, 1)], q = oku(cizgi, kim), soldan = q.yuz.x > X0 + W / 2; tur++; sonTur = ''; yaz();
    void ak(false, 1000); void yeni('bg-geliyor'); void kareler(s, 700, (t) => bugula(1 - yumusak(t))); await s.bekle(380); poz(kim, 'bakar');
    // Yürüyerek gelir, çizginin yanında durur, bakar; sonra yüzünü tam arkasına getirir. Dört çizim bir adımdır, ayağı 3. ve 7. çizimde basar.
    const o = .62, y = 830, x0 = soldan ? X0 - 330 : X0 + W + 330, x1 = sikistir(q.yuz.x + (soldan ? -330 : 330), X0 + 160, X0 + W - 160), adim = Math.max(2, Math.round(Math.abs(x1 - x0) / 300)); let son = -1; oynat(kim, 'yurur', 8);
    await kareler(s, adim * 334, (t) => { const f = t * adim, n = Math.floor(f + .5); if (n !== son && n && t < 1) { son = n; efekt('adim-terlik', kim === 'mino' ? 1.25 : .95, .5); } koy(kim, x0 + (x1 - x0) * t * (1.15 - .15 * t), y - 16 * Math.abs(Math.cos(f * Math.PI)) * Math.min(1, (1 - t) * 6), o, 1.2 * Math.sin(f * Math.PI)); }); koy(kim, x1, y, o); poz(kim, 'bakar'); await s.bekle(320);
    poz(kim, 'sasar'); efekt('hop', 1.2, .6); await otur(kim, q, 520); if (!s.yasiyor) return; await tepki(kim, q.tur); if (!s.yasiyor) return;
    if (tur < 2) await bugulan('bg-birdaha'); else await bitir(kim);
  }
  async function tepki(kim: Kim, t: Tur): Promise<void> {
    if (t !== 'burun') void de('bg-' + t); else ustune('bg-mino'); await s.bekle(520); poz(kim, 'hava'); efekt('gicir', 1.2, .4); if (kim === 'mino' && t !== 'burun') void de('bg-mino'); await gul(kim, 900, .008); oynat(kim, 'kahkaha', 10, 4); efekt(kim === 'dede' ? 'gul-baba' : 'gul-anne', 1, .8); await s.bekle(1500); // gülüşü ardından gelen buğunun altında da sürer
  }
  /** Sürpriz arkadaş öbür yanda belirir. Ekmekleri çerçevede kesilen Zıpzıp atkısını sallar. */
  async function yanina(x: number, o: number, ms: number): Promise<void> { const z = S.kim === 'zipzip'; await (z ? cik('zipzip', 'siler4', x, 850, o) : cikar(x, 850, o)); if (z) oynat('zipzip', 'siler', 10, 2, 'siler4'); else if (ms) await gul(S.kim, ms); }
  async function bitir(kim: Kim): Promise<void> {
    mesgul = true; const x = yer[kim].x, kx = x < X0 + W / 2 ? 1920 : 800, ko = sikistir((Math.abs(kx - x) - 440 * yer[kim].o) / S.yarim, .62, Math.min(.84, yer[kim].o + .06)); /* çizgisi arkadaşınınkine yakın kalınlıkta olsun, önünü de kapatmasın */ void de('bg-bitti'); efekt('yasasin', 1, .7); void yanina(kx, ko, 900); await s.bekle(1000); durum = 'bitti'; kacinci++; s.tamamla(); mesgul = false; yaz();
  }
  /** Bitince cam çocuğun: her yeni karalamada arkadaş yüzünü yeniden arkasına getirir. */
  async function yine(): Promise<void> { mesgul = true; yaz(); const kim = dostlar[1], q = oku(cizgi, kim); poz(kim, 'bakar'); const a = yer[S.kim], kapatir = a.y < 2000 && Math.abs(a.x - q.yuz.x) < 440 * a.o + YUZ[kim].yari * q.yuz.o; if (kapatir) void in_(S.kim, 200); /* sürpriz arkadaş önünü kapatmasın: öbür yana geçer */ await s.bekle(150); poz(kim, 'sasar'); await otur(kim, q, 480); if (!s.yasiyor) return; if (kapatir) { const kx = q.yuz.x < X0 + W / 2 ? 1920 : 800, ko = (Math.abs(kx - q.yuz.x) - 440 * q.yuz.o) / S.yarim; if (ko > .55) void yanina(kx, Math.min(.84, ko), 0); } if (q.tur !== 'burun') void yeni('bg-' + q.tur); await s.bekle(420); oynat(kim, 'kahkaha', 10, 3); efekt('gul-anne', 1, .8); await s.bekle(900); mesgul = false; yaz(); }

  // ── dokunulmayınca Kino örnek çizer ──
  async function ornek(): Promise<void> {
    if (durum !== 'ciz' || cizgi.length) return; durum = 'gelir'; mesgul = true; ornekSayi++; s.el.querySelector('.el')?.remove(); yaz(); const o = .8, PX = -307 * o, PY = 75 * o, cx = 1360, cy = 850, en = 430, iz = (t: number): Nokta => [cx - en / 2 + en * t, cy + 34 * Math.sin(t * Math.PI * 2 + Math.PI) - 26 * Math.cos(t * Math.PI * 2)];
    void yeni('bg-ornek'); void kareler(s, 420, (t) => bugula(1 - .75 * t)); const [ix, iy] = iz(0); await cik('kino', 'cizer', ix - PX, iy - PY, o, 420); const l: Nokta[] = [iz(0)]; cizgi = [l]; efekt('cam-ciz', 1, 1); let ses = 0;
    await kareler(s, 1300, (t) => { const p = iz(yumusak(t)); l.push(p); cizgiCiz(); koy('kino', p[0] - PX, p[1] - PY, o); if (t > .45 && !ses) { ses = 1; efekt('cam-ciz', 1.15, 1); } }); const q = oku(cizgi, 'kino'); await otur('kino', q, 420); efekt('gul2', 1, .8); await gul('kino', 900);
    void kareler(s, 400, (t) => { bugula(.25 + .75 * t); ct.style.opacity = String(1 - t); }); await in_('kino', 300); await s.bekle(150); bugula(1); cizgiSil(); durum = 'ciz'; mesgul = false; bosta = performance.now(); void de('bg-ciz'); yaz(); s.cagir();
  }

  // ── parmak ──
  let parmak = -1, sx = 0, sy = 0, kalkti = 0, sesAn = 0, yol = 0, bekleyenKare = false; const camda = (x: number, y: number): boolean => x > X0 - 40 && x < X0 + W + 40 && y > Y0 - 40 && y < ALT + 40;
  const gicirda = (ad: string, ara: number): void => { const n = performance.now(); if (n - sesAn > ara) { sesAn = n; efekt(ad, .92 + .16 * ((n / 97) % 1), .8); } };
  const nokta = (e: PointerEvent): Nokta => { const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); return [sikistir(x, X0 + 44, X0 + W - 44), sikistir(y, Y0 + 44, ALT - 44)]; };
  function ovala(x: number, y: number): void {
    const d = Math.hypot(x - sx, y - sy), n = Math.max(1, Math.ceil(d / 80)); for (let i = 1; i <= n; i++) leke(sx + (x - sx) * i / n, sy + (y - sy) * i / n); if (Math.abs(x - tx) > 60) { const y1 = x > tx ? 'sag' : 'sol'; if (y1 !== yon && Math.abs(x - tx) > 130) { yon = y1; hortum.poz(yon); } } if (d > 12) gicirda('cam-sil', 260);
    tx = x; ty = y; if (!kovala && durum === 'sil') { kovala = true; ilkSil = performance.now(); } sx = x; sy = y; if (durum !== 'sil') return; const a = oran(), an = performance.now(); if (a > .13 && an - ilkSil > 1400 && !filDedi) { filDedi = an; void yeni(S.sanki); s.soru = 'bg-basla'; } if (filDedi && ((a > .36 && an - filDedi > 2750) || an - filDedi > 9000)) void kinoCik(); yaz();
  }
  const cizimSonu = (): void => { const n = ++kalkti; s.sonra(1150, () => { if (n !== kalkti || parmak >= 0 || mesgul || !cizgi.length) return; if (s.bitti) void yine(); else void arkadasGel(); }); };
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (e.target as HTMLElement).closest('button')) return; if (!camda(...s.sahnede(...kitapNoktasi(e.clientX, e.clientY)))) return; s.sonIs = bosta = performance.now(); s.el.querySelector('.el')?.remove();
    if (bugulu > 0 && (durum === 'sil' || durum === 'cik')) { if (!parmakYakala(e)) return; parmak = e.pointerId; [sx, sy] = nokta(e); ovala(sx, sy); return; }
    if (mesgul || (durum !== 'ciz' && !s.bitti)) return; if (!parmakYakala(e)) return; parmak = e.pointerId; if (s.bitti && renk !== RENK.islak) cizgiSil(); kalkti++; cizgi.push([nokta(e)]); yol = 0; efekt('cam-ciz', 1, .8); cizgiCiz(); yaz();
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak) return; bosta = s.sonIs = performance.now(); const p = nokta(e); if (durum === 'sil' || durum === 'cik') { if (bugulu > 0 && Math.hypot(p[0] - sx, p[1] - sy) > 14) ovala(...p); return; }
    const l = cizgi[cizgi.length - 1]; if (!l || mesgul) return; const [ax, ay] = l[l.length - 1], d = Math.hypot(p[0] - ax, p[1] - ay); if (d < 9) return; l.push(p); yol += d; if (d > 12) gicirda('cam-ciz', 330); if (!bekleyenKare) { bekleyenKare = true; requestAnimationFrame(() => { bekleyenKare = false; cizgiCiz(); }); }
    if (yol > 9000) { parmak = -1; cizimSonu(); } // hiç kaldırmadan karalayan da arkadaşını görür
  });
  const kalk = (e: PointerEvent): void => { if (e.pointerId !== parmak) return; parmak = -1; bosta = performance.now(); if (cizgi.length && (durum === 'ciz' || s.bitti)) cizimSonu(); }; birakmayiDinle(s.el, kalk);

  const cagri = document.createElement('div'); cagri.className = 'cam-cagri'; Object.assign(cagri.style, { left: X0 + 16 + 'px', top: Y0 + 16 + 'px', width: W - 32 + 'px', height: H - 32 + 'px' }); s.sahne.append(cagri);
  s.cagir = () => { if (mesgul || s.bitti || parmak >= 0 || cizgi.length || (durum !== 'sil' && durum !== 'ciz')) return; cagri.classList.remove('parla'); void cagri.offsetWidth; cagri.classList.add('parla'); }; // bütün cam dokunulur: kenarı parlar
  /** El camı gerçekten siler: parmağın buğuyu açtığı söz olmadan görülür. */
  function elSiler(): void {
    const el = s.el.querySelector<HTMLElement>('.el'); if (!el || durum !== 'sil') return; const g = parseFloat(el.style.width); let ox = 0, oy = 0, ses = 0;
    const bak = (): void => { if (!s.yasiyor || s.dokundu || !el.isConnected || durum !== 'sil') return; const c = getComputedStyle(el); if (+c.opacity > .9) { const m = new DOMMatrix(c.transform), [x, y] = s.sahnede(m.e + g * .3, m.f + g * .1); if (Math.hypot(x - ox, y - oy) > 60) { ox = x; oy = y; leke(x, y); if (!ses++) efekt('cam-sil', 1, .6); } } requestAnimationFrame(bak); }; bak();
  }
  s.elYolu = () => { if (mesgul || s.bitti || parmak >= 0 || cizgi.length) return null; return durum === 'sil' ? (oran() < .05 ? [[900, 560], [1760, 700]] : [[1760, 980], [900, 980]]) : [[1080, 860], [1640, 860]]; };
  s.yerlesince = () => { for (const k of Object.values(kisi)) k.ciz(); hortum.ciz(); cizgiCiz(); };
  for (const k of Object.keys(kisi) as Kim[]) { kisi[k].el.style.zIndex = k === 'dede' || k === 'mino' ? '300' : '310'; poz(k, k === S.kim ? 'cikar1' : k === 'kino' ? 'nefes1' : 'bakar'); gizle(k); } hortum.koy(1360, 4000, 290); hortum.poz('sol'); doldur(); bugu.addEventListener('load', () => { kirli = true; }); requestAnimationFrame(dongu); yaz();
  s.her(1000, () => { if (mesgul || s.bitti || parmak >= 0 || konusuyor()) return; const b = performance.now() - bosta; if (durum === 'sil' && b > (!filDedi ? 15000 : oran() > .36 ? 300 : 5000)) void kinoCik(); else if (durum === 'ciz' && !ornekSayi && !tur && !cizgi.length && b > 5000) void ornek(); /* örnek bir kez: oyun kendi kendine bitmez */ });
  return async () => { gozet = performance.now(); mesgul = false; yaz(); s.soru = 'bg-basla'; s.cagir(); void s.elOnce(900, elSiler); await s.anlat('bg-basla'); bosta = performance.now(); };
}
export const buguluCam: Tanim = { ad: 'Buğulu Cam', klasor: 'cam', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
