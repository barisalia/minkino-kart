import './katla.css';
import { efekt, konusuyor } from './ses';
import { sozSirasi } from './soz-sirasi';
import { parmakYakala, birakmayiDinle, golgeKoy, kamera, kareler, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Katla, Aç (3 yaş, Minik Ustalar): katlanır kâğıtlarda karışık yaratıklar bir odada. Önce dert olan parça sonra çare olur:
 * Kino gövdesini arar → çekince yay gibi fırlar, tavana sıkışır → bir kat kurtarır · kapının ipi yüksekte → yeniden uzar, ipi ısırır ·
 * kapı alçak → bir kat az kalsın geçirir, iki kat birlikte geçirir · Zıpzıp'ın kolları yüzünü gıdıklar → saklanır · ipi tutacak kol kalmaz → geri açılır.
 * Yanlış kat da olur; yaratık dener, kafasını vurur. İki yanlıştan sonra doğru kat hafifçe kıpırdar.
 * Ayaklar, kollar ve gıdıklanma saniyede on iki ayrı çizimdir (ordek-1…8, kurbaga-1…10, kol-1…8, gidik-1…10).
 */
type Kim = 'kino' | 'zipzip';
type Kat = 0 | 1;
/** Çizim hücreleri: hepsi 720 eninde. Baş, altındaki parçanın üstüne BIN kadar biner. */
const EN = 720, KAFA = 430, BOY = [360, 330] as const, AYAK = 230, BIN = 65, TAM = KAFA + BOY[0] + BOY[1] + AYAK;
/** Yaratığın durduğu yer, ipin ve alçak kapının ortası; kapının deliği. */
const X = 800, ESIK = 1030, IP = 1270, KAPI = 1840, DEN = 680, DBOY = 620, YER = 1240, TAVAN = 300;
const Y = 1470, YANPAY = 170, USTPAY = 330;
const yumusak = (t: number): number => t * t * (3 - 2 * t);
const sirali = (ad: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i + 1}`);
const PARCA: Record<Kim, { bas: string[]; orta: [string[], string[]]; ayak: string[] }> = {
  kino: { bas: ['guler', 'sol', 'sag', 'asagi', 'firlar', 'carpar', 'kahkaha', 'ezik', 'ezik2', 'uzanir', 'isirir'], orta: [['boyun'], ['balik-asagi', 'balik-yukari']], ayak: [...sirali('ordek', 8), 'ordek-parmak'] },
  zipzip: { bas: ['guler', 'sol', 'sag', 'gidik', 'firlar', 'asagi'], orta: [[...sirali('kol', 8), 'kol-tutar'], ['davul-dur', 'davul-vurus']], ayak: sirali('kurbaga', 10) },
};
/** Gıdıklanan baş ile kollar tek çizimdir. */
const GIDIK = sirali('gidik', 10), GBOY = 790, GPAY = 45;
/** Kurbağa ayağının hücredeki taban çizgisi; 6. ve 7. çizim havada. */
const TABAN = [184, 160, 135, 196, 226, 221, 142, 212, 153, 183];
/** Bir zıplayışın f anı: çömelir, yaylanır, havada toplanır, iner, doğrulur. Çizimin sırası, kolların sırası ve yerden yüksekliği. */
const hopla = (f: number, yuk: number): { ayak: string; kol: string; y: number } => {
  const n = f < .3 ? Math.floor(f / .3 * 4) : f < .78 ? 4 + Math.floor((f - .3) / .48 * 4) : 8 + Math.floor((f - .78) / .22 * 2), i = Math.min(9, n), u = Math.max(0, Math.min(1, (f - .27) / .53));
  return { ayak: `kurbaga-${i + 1}`, kol: `kol-${Math.min(8, 1 + Math.floor(f * 8))}`, y: u > 0 && u < 1 ? yuk * Math.sin(u * Math.PI) : (TABAN[i] - 184) * .8 };
};

/** Kâğıt ve üstündeki yaratık tek tuvalde. p: iki orta parçanın ne kadar katlandığı (0 açık, 1 saklı, eksi: yay gibi uzamış). */
class Yaratik {
  readonly el = document.createElement('div'); readonly ic = document.createElement('div'); private t = document.createElement('canvas'); private c = this.t.getContext('2d')!; private d = document.createElement('canvas'); private dc = this.d.getContext('2d')!; private r: Record<string, HTMLImageElement> = {}; private golge: HTMLImageElement;
  p: [number, number] = [0, 0]; bas = 'guler'; orta: [string, string]; ayak: string; kagit = true; x = 0; /** 0 odanın önünde, 1 kapının eşiğinde (uzakta, küçük). */ derin = 0; icerde = false; /** Kapının eşiğindeki boyu. */ olc = .85; private ez = ''; /** Gıdıklanmanın kaçıncı çizimi. */ tik = 0; /** Kamera yaklaşınca çizim de o kadar ince olur. */ ince = 1;
  /** Üst tarafın yana sallanması: yerden yüksekliğe göre kayma. */
  egil: ((yuksek: number) => number) | null = null;
  constructor(private s: Sayfa, readonly kim: Kim, z: number) {
    const q = PARCA[kim]; this.orta = [q.orta[0][0], q.orta[1][0]]; this.ayak = q.ayak[0]; this.el.className = 'kt-yaratik'; this.ic.className = 'kt-ic'; this.el.style.zIndex = String(z); s.sahne.append(this.el);
    this.golge = golgeKoy(s, 0, 0, 760, 0, .1); this.el.append(this.golge, this.ic); this.ic.append(this.t); Object.assign(this.t.style, { width: EN + 2 * YANPAY + 'px', height: TAM + USTPAY + 'px', left: -EN / 2 - YANPAY + 'px', top: -TAM - USTPAY + 'px' });
    for (const ad of [...q.bas.map((b) => `${kim}-${b}`), ...q.orta.flat(), ...q.ayak, ...(kim === 'zipzip' ? GIDIK : []), 'kagit-bas', 'kagit-orta', 'kagit-ayak', 'kat'].filter((a) => s.olcu(a))) { this.r[ad] = s.resim(ad); this.r[ad].addEventListener('load', () => this.ciz()); }
  }
  get boy(): number { return KAFA + BOY[0] * (1 - this.p[0]) + BOY[1] * (1 - this.p[1]) + AYAK; }
  get hal(): string { return this.p.map((v) => (v > .5 ? '1' : '0')).join(''); }
  koy(x: number, derin = this.derin): this { this.x = x; this.derin = derin; const o = 1 - (1 - this.olc) * derin; Object.assign(this.el.style, this.icerde ? { left: x - KAPI + DEN / 2 + 'px', top: DBOY + 'px', transform: `scale(${this.olc})` } : { left: x + 'px', top: Y + 'px', transform: derin ? `translateY(${(YER - Y) * derin}px) scale(${o})` : '' }); return this; }
  /** Kapının deliğine girer ya da çıkar: içerideyken duvarın arkasında kalır. */
  icine(delik: HTMLElement, once: Node | null): void { this.icerde = true; this.el.style.zIndex = '2'; delik.insertBefore(this.el, once); this.koy(this.x, 1); }
  goster(v: boolean): void { this.el.style.visibility = v ? 'visible' : 'hidden'; }
  /** Alt ortasından: yukarı kalkar, yatar, ezilir. Gölge yerde kalır. */
  bic(yuk = 0, aci = 0, ex = 1, ey = 1): void { const n = `translateY(${-yuk}px) rotate(${aci}deg) scale(${ex},${ey})`; if (n === this.ez) return; this.ez = n; this.ic.style.transform = n; this.golge.style.transform = `scale(${1 / (1 + yuk / 420)})`; }
  ciz(): void {
    const k = Math.min(1, Math.max(.4, this.s.oran * this.ince * Math.min(2, devicePixelRatio))), w = Math.round((EN + 2 * YANPAY) * k), h = Math.round((TAM + USTPAY) * k), { d, dc, t, c, r, p } = this;
    if (t.width !== w || t.height !== h) { t.width = d.width = w; t.height = d.height = h; } else c.clearRect(0, 0, w, h);
    const duz = !this.egil && p.every((v) => v <= .02 || v >= .98), g = duz ? c : dc; if (!duz) dc.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
    const T = this.boy, ust = TAM + USTPAY - T, b1 = BOY[0] * (1 - p[0]), b2 = BOY[1] * (1 - p[1]), Yp = (v: number): number => Math.round((ust + v) * k);
    /** u0–u1: çizimin yalnız o dilimi (0 üst, 1 alt). */ const koy = (ad: string, y: number, boy: number, ters = false, u0 = 0, u1 = 1): void => { const q = r[ad], a = Yp(y), b = Yp(y + boy); if (!q?.naturalWidth || b <= a) return; if (ters) { g.save(); g.translate(0, a + b); g.scale(1, -1); } g.drawImage(q, 0, q.naturalHeight * u0, q.naturalWidth, q.naturalHeight * (u1 - u0), YANPAY * k, a, EN * k, b - a); if (ters) g.restore(); };
    const e = KAFA + b1, f = e + b2, ezik = this.bas.startsWith('ezik'), tek = this.bas === 'gidik' && p[0] < .5;
    if (this.kagit) { koy('kagit-ayak', f, AYAK); koy('kagit-orta', e, b2 / 2); koy('kagit-orta', e + b2 / 2, b2 / 2, true); koy('kagit-orta', KAFA, b1 / 2); koy('kagit-orta', KAFA + b1 / 2, b1 / 2, true); if (!ezik) koy('kagit-bas', 0, KAFA); if (p[1] > .94) koy('kat', f - 22, 44); if (p[0] > .94) koy('kat', KAFA - 22, 44); }
    const a = KAFA - BIN; koy(this.ayak, a + b1 + b2, AYAK); koy(this.orta[1], a + b1, b2);
    if (tek) { const o = Math.min(1, (a + b1) / (GBOY - GPAY)); koy(GIDIK[this.tik], a + b1 - GBOY * o, GBOY * o); } else if (this.orta[0] === 'kol-tutar') { koy('kol-tutar', a - 400, 400, false, 0, 400 / 760); koy('kol-tutar', a, b1, false, 400 / 760, 1); } else if (ezik) koy('boyun', KAFA, b1 - BIN, false, .5, 1); else if (this.kagit || p[0] < .6) koy(this.orta[0], a, b1); // ezik başın çiziminde kâğıt ile boynun üst yarısı da var
    if (this.kagit) { g.globalCompositeOperation = 'source-atop'; for (const [y, b, v] of [[KAFA, b1, p[0]], [e, b2, p[1]]]) if (v > .02 && v < .98) { g.fillStyle = `rgba(90,60,20,${.22 * Math.min(1, v * 2)})`; g.fillRect(0, Yp(y), w, Yp(y + b / 2) - Yp(y)); } g.globalCompositeOperation = 'source-over'; } // katın arkaya dönen yarısı gölgede kalır
    if (!tek) koy(`${this.kim}-${this.bas}`, 0, KAFA); if (duz) return;
    // Satır satır aktarır: kat yeri geriye gittikçe daralır, sallanan üst taraf yumuşakça kıvrılır.
    const n = Math.max(2, Math.round(4 * k)), orta = w / 2, dar = (y: number): number => { let o = 1; for (const [s0, b, v] of [[KAFA, b1, p[0]], [e, b2, p[1]]]) if (v > .02 && v < .98 && y > s0 && y < s0 + b) o = 1 - .13 * Math.sin(Math.PI * Math.min(1, v)) * (1 - Math.abs(2 * (y - s0) / b - 1)); return o; };
    c.imageSmoothingQuality = 'high'; for (let y = Math.max(0, Yp(-90)); y < h; y += n) { const v = y / k - ust, o = dar(v), x = this.egil ? this.egil(T - v) * k : 0, m = Math.min(n, h - y); c.drawImage(d, 0, y, w, m, orta - orta * o + x, y, w * o, m); }
  }
}

type Dert = 'ara' | 'tavan' | 'ip' | 'kapi' | 'gidik' | 'tutamaz';
/** Derdin sözü; hoparlör düğmesi de bunu söyler. */
const SOZ: Record<Dert, string> = { ara: 'ka-ac', tavan: 'ka-tavan', ip: 'ka-ip', kapi: 'ka-kapi', gidik: 'ka-gidikla', tutamaz: 'ka-tutamaz' };

function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni, ardindan } = sozSirasi(s);
  // ── oda ──
  const parca = (ad: string, x: number, y: number, z: number, ekle: HTMLElement = s.sahne): HTMLImageElement | null => { const o = s.olcu(ad); if (!o) return null; const r = s.resim(ad, ekle); Object.assign(r.style, { position: 'absolute', left: x - o[0] / 2 + 'px', top: y + 'px', width: o[0] + 'px', height: o[1] + 'px', zIndex: String(z) }); return r; };
  const kutu = (x: number, y: number, w: number, h: number, z: number): HTMLDivElement => { const e = document.createElement('div'); e.className = 'kt-delik'; Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: String(z) }); s.sahne.append(e); return e; };
  const delik = kutu(KAPI - DEN / 2, YER - DBOY, DEN, DBOY, 92), ipYeri = kutu(IP - 200, TAVAN, 400, 900, 103); // halka hep önde: ağızda ve kollarda da görünür
  parca('bahce', DEN / 2, 0, 1, delik); const kepenk = parca('kepenk', DEN / 2, -40, 9, delik), lamba = parca('lamba', KAPI, TAVAN, 88), ip = parca('ip', 200, 0, 1, ipYeri); parca('kapi', KAPI, YER - 800, 94);
  let ipSark = 0, ipHiz = 0, ipAci = 0, lambaHiz = 0, lambaAci = 0; const IPBOY = 560;
  /** Kapının ve ipin yeri: a 0 kapalı, 1 açık. */
  const kapiKoy = (a: number): void => { if (kepenk) kepenk.style.transform = `translateY(${-DBOY * 1.02 * a}px)`; }; kapiKoy(0);
  const vur = (g = 1): void => { lambaHiz += 1.6 * g; }, ipVur = (g = 1): void => { ipHiz += 1.5 * g; };
  /** İp ile lamba sarkaç gibi sallanıp durulur. */
  const salla = (): void => { ipHiz += -.012 * ipAci; ipHiz *= .985; ipAci += ipHiz * .4; lambaHiz += -.016 * lambaAci; lambaHiz *= .98; lambaAci += lambaHiz * .4; if (ip) { const y = 275 + ipSark - IPBOY; ip.style.transformOrigin = `50% ${-y}px`; ip.style.transform = `translateY(${y}px) rotate(${ipAci}deg)`; } if (lamba) { lamba.style.transformOrigin = '50% 0'; lamba.style.transform = `rotate(${lambaAci}deg)`; } };

  const k = new Yaratik(s, 'kino', 100).koy(X), z = new Yaratik(s, 'zipzip', 101).koy(X); k.p = [1, 1]; z.goster(false);
  /** Boyu tavanı aşınca iki parçanın birlikte ne kadar ezildiği. */
  const SIK = (TAM - (Y - TAVAN)) / (BOY[0] + BOY[1]);
  let q = k, mesgul = true, kez = 0, dert: Dert = 'ara', dertBas = 0, tekme = -1, aci = 0, yanlis = 0; const dedi = new Set<string>();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { katla: s.bitti ? 'bitti' : mesgul ? 'is' : 'sec', mesgul: mesgul ? '1' : '0', kim: q.kim, hal: q.hal, dert, kez: String(kez), yanlis: String(yanlis) }); };
  /** Söz biterken iş sürsün: en az `az`, en çok `cok` beklenir. */
  const soz = async (ad: string, az: number, cok: number): Promise<void> => { await Promise.all([s.bekle(az), Promise.race([yeni(ad), s.bekle(cok)])]); };
  const zipla = (a: Yaratik, ms = 420, guc = .05): Promise<void> => kareler(s, ms, (t) => { const u = guc * Math.sin(t * Math.PI * 3) * (1 - t); a.bic(0, 0, 1 - u * .6, 1 + u); });
  const katla = (a: Yaratik, i: Kat, son: number, ms: number): Promise<void> => { const bas = a.p[i]; return kareler(s, ms, (t) => { a.p[i] = bas + (son - bas) * yumusak(t); a.ciz(); }); };
  /** Kâğıdın o hâlde durulduğu kat: saklı 1, açık 0; ikisi de açıksa tavan ezer. */
  const temel = (a: Yaratik): [number, number] => { const l = a.p.map((v) => (v > .5 ? 1 : 0)) as [number, number]; return l[0] + l[1] ? l : [SIK, SIK]; };
  const dur = (a: Yaratik, bas = 'guler'): void => { const w = PARCA[a.kim]; a.egil = null; a.p = temel(a); a.orta = [w.orta[0][0], w.orta[1][0]]; a.ayak = w.ayak[0]; a.bas = bas; a.bic(); a.ciz(); };
  const sil = (): void => { mesgul = true; s.sirayla([]); s.el.querySelector('.el')?.remove(); s.soru = ''; yaz(); };
  const dertAc = (n: Dert): void => { if (n !== dert) yanlis = 0; dert = n; dertBas = performance.now(); tekme = -1; aci = 0; mesgul = false; s.soru = SOZ[n]; dur(q); yaz(); };
  /** Çocuğu bekler: dert canlanır, sözü söylenir, yaratık parlar. */
  const sor = (n: Dert, soz0 = SOZ[n]): void => { dertAc(n); void de(soz0); s.cagir(); };
  /** Yanlış kat: ceza yok, yaratık dener ve olmaz; ikincisinden sonra doğru kat kıpırdar. */
  const yine = (n: Dert): void => { sor(n); yanlis++; yaz(); };
  /** Derdi çözecek kat. */
  const dogru = (): Kat => (dert === 'ip' ? (q.p[0] > .5 ? 0 : 1) : dert === 'kapi' ? (q.p[0] < .5 ? 0 : 1) : 0);

  // ── dert: çocuk çözene dek sürer ──
  function dongu(n: number): void {
    if (!s.yasiyor) return; salla(); if (!mesgul && !s.bitti && parmak < 0) {
      const t = (n - dertBas) / 1000, gir = yumusak(Math.min(1, Math.max(0, t) / .4)), tb = temel(q), T = q.boy; q.egil = null;
      if (dert === 'ara') { // sağına, soluna, altına bakar; katın arasından boynu bir an görünüp kaçar
        const v = t % 3.6, y = v < .95 ? 'sol' : v < 1.9 ? 'sag' : 'asagi', hedef = v < .95 ? -5 : v < 1.9 ? 8 : 0; aci += (hedef - aci) * .1; q.bas = y; q.ayak = v > 1.9 && v < 3.2 ? 'ordek-parmak' : 'ordek-1'; q.p[0] = v > 2.2 && v < 3.4 ? 1 - .3 * Math.sin((v - 2.2) / 1.2 * Math.PI) ** 2 : 1; q.bic(0, aci);
      } else if (dert === 'tavan') { q.bas = t % 1.7 < 1.1 ? 'ezik' : 'ezik2'; const u = .012 * gir * Math.sin(t * 17); q.p = [SIK + u, SIK - u]; q.bic(0, .5 * gir * Math.sin(t * 9)); }
      else if (dert === 'ip') { // ipe bakar, parmak ucunda uzanır, burnu yetişmez, geri iner
        const v = t % 2.4, u = v < 1.5 ? Math.sin(v / 1.5 * Math.PI) ** 2 : 0; q.bas = 'uzanir'; q.ayak = u > .25 ? 'ordek-parmak' : 'ordek-1'; q.p = tb.map((w) => (w < .5 ? -.1 * u : w)) as [number, number]; q.egil = (yuk) => 45 * u * (yuk / T) ** 2; q.bic(0, u); if (u > .95 && tekme !== Math.floor(t / 2.4)) { tekme = Math.floor(t / 2.4); if (!konusuyor()) efekt('hop', 1.3, .35); }
      } else if (dert === 'kapi') { // kapıya bakar, ona doğru eğilir; bir katı saklıysa sığmak için çömelir gibi yapar
        const v = t % 2.6, u = v < 1.5 ? Math.sin(v / 1.5 * Math.PI) ** 2 : 0, bir = tb[0] + tb[1] === 1; q.bas = 'sag'; q.p = tb.map((w) => (w < .5 ? w + (bir ? .16 : .04) * u : w)) as [number, number]; q.egil = (yuk) => 90 * u * (yuk / T) ** 2; q.bic(0, 1.5 * u);
      } else if (dert === 'gidik') { q.bas = 'gidik'; q.tik = Math.floor(t * 12) % 10; q.p = tb; q.bic(0, 1.2 * gir * Math.sin(t * 7.5)); }
      else { // Zıpzıp ipe bakıp zıplar, tutacak kolu yok
        const v = t % 1.5, f = Math.min(1, v / 1.05), o = hopla(f, 150 * gir); q.bas = 'sag'; q.ayak = f < 1 ? o.ayak : 'kurbaga-1'; q.orta[0] = f < 1 ? o.kol : 'kol-1'; q.p = tb; q.bic(f < 1 ? o.y : 0, f < 1 ? 3 * Math.sin(f * Math.PI) : 0); if (f > .3 && tekme !== Math.floor(t / 1.5)) { tekme = Math.floor(t / 1.5); if (!konusuyor()) efekt('hop', 1.2, .4); } }
      if (yanlis > 1 && t % 2.4 > 1.6) { const i = dogru(), u = .17 * Math.sin((t % 2.4 - 1.6) / .8 * Math.PI * 3) ** 2; q.p[i] += q.p[i] > .5 ? -u : u; }
      q.ciz();
    } requestAnimationFrame(dongu);
  }

  // ── yürüyüş ──
  /** x1'e gider; derin verilirse kapının eşiğine doğru uzaklaşır. Adımlar gidilen yola bağlıdır, yumuşak başlar ve biter. */
  async function git(a: Yaratik, x1: number, ms: number, derin = 0, adim = Math.max(2, Math.round(Math.abs(x1 - a.x) / 110)), hizli = false): Promise<void> {
    const x0 = a.x, d0 = a.derin, kisa = a.hal === '11'; let n0 = -1;
    await kareler(s, ms, (t) => {
      const u = hizli ? t * t : yumusak(t), v = Math.min(u * adim, adim - .001), n = Math.floor(v), f = v - n, yan = n % 2 ? 1 : -1, h = Math.sin(f * Math.PI); a.koy(x0 + (x1 - x0) * u, d0 + (derin - d0) * u);
      if (a.kim === 'kino') { a.ayak = `ordek-${Math.floor(v * 4) % 8 + 1}`; a.orta[1] = n % 2 ? 'balik-yukari' : 'balik-asagi'; a.bic((kisa ? 30 : 12) * h, (kisa ? 6 : a.hal === '10' ? 6 : 2) * yan * h); } else { const o = hopla(f, Math.min(130, Math.max(28, Y - a.boy - TAVAN))); a.ayak = o.ayak; a.orta[0] = o.kol; a.tik = Math.floor(t * ms / 83) % 10; a.bic(o.y, 2 * yan * h); }
      a.ciz(); if (n !== n0) { n0 = n; if (a.kim === 'kino') efekt('adim-palet', kisa ? 1.4 : 1, .55); else efekt('hop', 1.1, .6); }
    }); a.ayak = PARCA[a.kim].ayak[0]; a.bic(); a.ciz();
  }
  /** Kapıdan geçmeyi dener: ne kadar kısaysa eşiğe o kadar yaklaşır, alnı kapının üstüne çarpar, geri seker. */
  async function dene(): Promise<void> {
    const az = k.p[0] > .5 || k.p[1] > .5; k.bas = 'sag'; await git(k, KAPI, 780, az ? .9 : .35, az ? 5 : 4); if (!s.yasiyor) return; k.bas = 'carpar'; k.ciz(); efekt(az ? 'tik' : 'gum-tahta', az ? .7 : 1.1, az ? .9 : 1); vur(az ? .6 : 1.4); if (!az) void s.sars([[0, 0], [5, -6], [-4, 5], [0, 0]], 220);
    await kareler(s, az ? 420 : 300, (t) => { const u = (az ? .07 : .12) * Math.sin(t * Math.PI * (az ? 3 : 2)) * (1 - t); k.bic(0, az ? 0 : -5 * Math.sin(t * Math.PI), 1 + u, 1 - u); }); await git(k, ESIK, 560, 0, 4);
  }
  /** İki kat birden saklı: kapıdan geçer, dışarıda gözden kaybolur, kapı arkasından iner. */
  async function gec(): Promise<void> {
    k.bas = 'guler'; await git(k, KAPI, 900, 1, 8); if (!s.yasiyor) return; k.icine(delik, kepenk); efekt('yasasin', 1.1, .7); void soz('ka-gectim', 0, 1600); await zipla(k, 420, .1); await git(k, KAPI + 740, 660, 1, 6, true); if (!s.yasiyor) return; efekt('sandik-ac', .8, .6); await kareler(s, 420, (t) => kapiKoy(1 - t * t)); vur(.5);
    // Zıpzıp'ın kâğıdı soldan zıplayarak gelir, kolları daha yolda yüzünü gıdıklar.
    ipSark = -330; void kareler(s, 500, (t) => { ipSark = -330 * (1 - yumusak(t)); }); q = z; dert = 'gidik'; yanlis = 0; z.koy(s.gor.x0 - 380); z.p = [SIK, SIK]; z.bas = 'gidik'; z.goster(true); yaz(); await git(z, X, 1500, 0, 3); if (!s.yasiyor) return; dertAc('gidik'); void ardindan(SOZ.gidik); s.cagir();
  }

  // ── katlandı ──
  async function katlandi(i: Kat): Promise<void> {
    sil(); kez++; const a = q, o: Kat = i ? 0 : 1; efekt('lap', 1, .9); await Promise.all([katla(a, i, 1, 150), a.p[o] < .5 && a.p[o] ? katla(a, o, 0, 260) : null]); a.ciz(); void zipla(a, 380, .09); const h = a.hal; yaz(); await s.bekle(230); if (!s.yasiyor) return;
    if (dert === 'tavan') { a.bas = 'guler'; const ad = h === '10' ? 'ka-tombul' : 'ka-sirik'; await Promise.all([soz(ad, 0, 2600), git(a, X + 190, 700, 0, 3).then(() => git(a, X, 700, 0, 3))]); if (s.yasiyor) sor('ip'); return; }
    if (dert === 'ip') { a.bas = 'uzanir'; await git(a, IP - 60, 520, 0, 3); efekt('hop', 1.4, .6); await kareler(s, 460, (t) => a.bic(130 * Math.sin(t * Math.PI))); await git(a, X, 520, 0, 3); if (s.yasiyor) yine('ip'); return; }
    if (dert === 'kapi') { if (h === '11') { await gec(); return; } await dene(); if (s.yasiyor) { const ilk = !dedi.has('az'); dedi.add('az'); sor('kapi', ilk ? 'ka-azkaldi' : SOZ.kapi); } return; }
    a.bas = 'guler'; if (a.p[0] < .5) { await soyle('ka-kolkaldi', davulcu(a)); if (s.yasiyor) yine('gidik'); return; }
    if (dert === 'gidik') { await soyle('ka-davulkaldi', davulcu(a)); if (!s.yasiyor) return; await uzanamaz(); if (s.yasiyor) sor('tutamaz'); return; }
    await uzanamaz(); if (s.yasiyor) yine('tutamaz');
  }
  /** Söz sürerken yerinde duramaz: dört kez hoplar, her inişte davulu esner. */
  const davulcu = (a: Yaratik): Promise<void> => { let n0 = 0; return kareler(s, 2800, (t) => { const v = Math.min(3.999, t * 4), f = v % 1, o = hopla(f, Math.min(80, Math.max(24, Y - a.boy - TAVAN))); a.ayak = t < 1 ? o.ayak : 'kurbaga-1'; if (a.p[0] < .5) a.orta[0] = o.kol; a.orta[1] = f > .8 && t < 1 ? 'davul-vurus' : 'davul-dur'; a.bic(t < 1 ? o.y : 0, 3 * Math.sin(v * Math.PI)); a.ciz(); if (f > .8 && n0 < v) { n0 = Math.floor(v) + 1; efekt('davul', 1.2, a.p[1] < .5 ? .35 : 0); } }); };
  /** Aynı söz ikinci kez söylenmez, güler. */
  async function soyle(ad: string, is: Promise<void>): Promise<void> { if (dedi.has(ad)) { efekt(q === k ? 'gul1' : 'gul2', 1.1, .8); await is; } else { dedi.add(ad); await Promise.all([is, soz(ad, 0, 3200)]); } }
  /** Kolsuz Zıpzıp ipe zıplar: burnu halkaya çarpar, tutamaz, yere iner. */
  async function uzanamaz(): Promise<void> {
    const x0 = z.x, x1 = IP - 235, yuk = Math.min(330, Y - z.boy - TAVAN - 12); z.bas = 'sag'; let carpti = false; await kareler(s, 1000, (t) => { const o = hopla(t, yuk), g = Math.max(0, Math.min(1, (t - .25) / .55)); z.koy(x0 + (x1 - x0) * yumusak(g)); z.ayak = o.ayak; z.orta[0] = o.kol; z.bic(o.y, 4 * Math.sin(g * Math.PI)); if (t > .56 && !carpti) { carpti = true; z.bas = 'firlar'; ipVur(2); efekt('tik', .8, .9); } z.ciz(); }); efekt('davul', 1, z.p[1] < .5 ? .8 : 0); z.ayak = 'kurbaga-1'; await zipla(z, 320, .1); z.bas = 'asagi'; await git(z, X, 560, 0, 2);
  }

  // ── açıldı ──
  /** Saklanan parçalar yay gibi fırlar; ikisi de açıksa baş tavana "güm!" diye değer, lamba sallanır. */
  async function acildi(l: Kat[]): Promise<void> {
    sil(); const a = q, bas = [...a.p]; efekt('boing', a === k ? 1 : 1.15, .9); a.bas = 'firlar'; if (a === z && l.includes(0)) a.orta[0] = 'kol-6'; const uzun = ([0, 1] as Kat[]).every((i) => l.includes(i) || a.p[i] < .5), son = uzun ? SIK : 0;
    await kareler(s, 200, (t) => { const u = t * (2 - t); a.bic(); for (const i of [0, 1] as Kat[]) if (uzun || l.includes(i)) a.p[i] = bas[i] + (son - bas[i]) * u; a.ciz(); }); if (!s.yasiyor) return;
    if (uzun) { efekt('gum-tahta', 1.3, .9); vur(1.6); void s.sars([[0, 0], [0, -9], [0, 7], [0, -4], [0, 0]], 240); if (a === k) a.bas = 'ezik'; }
    await kareler(s, 460, (t) => { const u = .16 * Math.sin(t * Math.PI * 4) * (1 - t) ** 2, l2 = temel(a); a.p = l2.map((w) => (w > .5 ? w : uzun ? w + Math.abs(u) : w - u)) as [number, number]; a.ciz(); }); a.p = temel(a); a.ciz(); if (!s.yasiyor) return;
    if (a === k) {
      if (dert === 'ara') { await soz('ka-burada', 300, 1500); if (s.yasiyor) sor('tavan'); }
      else if (dert === 'ip' && uzun) await isir();
      else yine(dert);
    } else if (dert === 'tutamaz' && a.p[0] < .5) await tut(); else yine(dert);
  }
  /** Isırırken üst tarafın sağa kayışı. */
  const EGIL = 135;
  /** İp çekilir (çeken yaratık indirir), kapı yukarı kayar. */
  const kapiAc = async (): Promise<void> => { efekt('lastik', .8, .6); await s.bekle(260); efekt('sandik-ac', 1.1, .9); await kareler(s, 560, (t) => kapiKoy(yumusak(t))); vur(.5); };
  /** Uzun boyuyla ipe eğilir, ısırıp çeker; kapıya koşar ve alnını vurur. */
  async function isir(): Promise<void> {
    const T = k.boy; let u = 0; k.bas = 'uzanir'; k.egil = (yuk) => EGIL * u * (yuk / T) ** 2; await kareler(s, 420, (t) => { u = yumusak(t); k.koy(X + 18 * u); k.ciz(); }); if (!s.yasiyor) return; k.bas = 'isirir'; ipAci = ipHiz = 0; k.ciz(); efekt('ham', 1.2, .9); await s.bekle(160);
    await Promise.all([kapiAc(), kareler(s, 300, (t) => { const v = .13 * yumusak(t); k.p = [SIK + v, SIK + v]; ipSark = 690 * v; k.ciz(); })]); if (!s.yasiyor) return;
    void de('ka-acildi'); ipHiz = 1.5; const sark = ipSark; void kareler(s, 420, (t) => { ipSark = sark - (sark + 330) * yumusak(t); }); k.bas = 'guler'; await kareler(s, 300, (t) => { u = 1 - yumusak(t); k.p = [SIK + .13 * u, SIK + .13 * u]; k.koy(X + 18 * u); k.ciz(); }); k.egil = null; dur(k); await dene(); if (s.yasiyor) sor('kapi');
  }
  /** Sonda kamera kapıdaki iki arkadaşa yaklaşır. */
  const YAKIN = 1.55, yaklas = (ms: number): Promise<void> => kamera(s, KAPI - 16, YER - 330, YAKIN, ms);
  /** Kollar ipi yakalar, kapı açılır, Kino dışarıda bekler; Zıpzıp havada katlanıp yanına çıkar. */
  async function tut(): Promise<void> {
    const p0 = [...z.p], EL = 571; // havada davulu toplar; kolları tam halkanın altına gelecek boyda iner
    await kareler(s, 760, (t) => { const o = hopla(t, 120), g = yumusak(Math.max(0, Math.min(1, (t - .22) / .6))); z.p = [p0[0] + (.336 - p0[0]) * g, p0[1] + (1 - p0[1]) * g]; z.koy(X + (IP - X) * g); z.ayak = o.ayak; z.orta[0] = o.kol; z.bas = 'sag'; z.bic(o.y); z.ciz(); }); if (!s.yasiyor) return;
    z.orta[0] = 'kol-tutar'; z.bas = 'guler'; z.ayak = 'kurbaga-1'; z.p = [.336, 1]; z.bic(); z.ciz(); ipAci = ipHiz = 0; efekt('hop', 1.4, .6); k.olc = z.olc = .74; k.koy(KAPI + 158, 1); k.kagit = false; k.goster(true); dur(k, 'kahkaha'); void yeni('ka-tuttum'); await s.bekle(240); if (!s.yasiyor) return;
    let cok = 0; await Promise.all([kapiAc(), kareler(s, 260, (t) => { const u = yumusak(t); cok = 40 * u; z.p = [.336 + .19 * u, 1]; z.ayak = `kurbaga-${1 + Math.min(2, Math.floor(u * 3))}`; z.bic(-cok); ipSark = Y + cok - z.boy - EL; z.ciz(); })]); if (!s.yasiyor) return; void kareler(s, 900, (t) => { k.bic(40 * Math.abs(Math.sin(t * Math.PI * 3)), 4 * Math.sin(t * Math.PI * 3)); }); await s.bekle(520); if (!s.yasiyor) return;
    efekt('hop', 1.2, .9); efekt('pof', 1.1, .7); ipHiz = 1.5; const sark = ipSark, x0 = z.x, b = z.p[0]; void kareler(s, 420, (t) => { ipSark = sark - (sark + 330) * yumusak(t); }); z.bas = 'firlar'; z.kagit = false; void ardindan('ka-kafa');
    await kareler(s, 820, (t) => { const o = hopla(.2 + .8 * t, 0), u = yumusak(t); z.p = [b + (1 - b) * yumusak(Math.min(1, t / .3)), 1]; z.ayak = o.ayak; z.orta[0] = o.kol; z.koy(x0 + (KAPI - 190 - x0) * u, u); z.bic(-cok * (1 - u) + 300 * Math.sin(t * Math.PI) * (1 - t * .55)); z.ciz(); }); if (!s.yasiyor) return;
    z.icine(delik, kepenk); efekt('yasasin', 1, .8); let n0 = -1; void de('ka-ciktilar'); k.ince = z.ince = YAKIN; void yaklas(900); await kareler(s, 1500, (t) => { const f = t * 4 % 1, n = Math.floor(t * 4), h = Math.sin(f * Math.PI); if (n !== n0 && n < 4) { n0 = n; efekt('hop', 1.2, .4); } z.bas = 'guler'; const o = hopla(f, 70); z.ayak = o.ayak; z.bic(o.y); k.ayak = `ordek-${Math.floor(t * 16) % 8 + 1}`; k.bic(24 * h, (n % 2 ? 5 : -5) * h); z.ciz(); k.ciz(); });
    if (!s.yasiyor) return; dur(k, 'kahkaha'); dur(z, 'gidik'); s.tamamla(); mesgul = false; yaz();
  }

  // ── parmak ──
  let parmak = -1, basY = 0, bolge: Kat = 0, tutulan: Kat | null = null, bas0 = 0, yon = 0; const nokta = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  const ustunde = (a: Yaratik, [x, y]: Nokta): boolean => { const o = a.icerde ? a.olc : 1, y1 = a.icerde ? YER : Y; return Math.abs(x - a.x) < (a.icerde ? 170 : EN / 2 + 60) && y > y1 - a.boy * o - 60 && y < y1 + 60; };
  /** Bastırınca tutulan yerin altındaki ilk açık parça, çekince saklı olan parça. */
  const sec = (asagi: boolean): Kat | null => { const l: Kat[] = bolge ? [1, 0] : [0, 1]; return l.find((i) => (q.p[i] > .5) !== asagi) ?? null; };
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (e.target as HTMLElement).closest('button')) return; const n = nokta(e);
    if (s.bitti) { const a = [k, z].find((w) => { const r = w.ic.getBoundingClientRect(), g = 150 * w.olc * s.oran * YAKIN; return Math.abs(e.clientX - r.left) < g && e.clientY < r.top + 40 && e.clientY > r.top - 4.4 * g; }); if (a) { efekt(a === k ? 'gul1' : 'gul2', 1.1, .8); void zipla(a, 600, .07); } return; }
    if (mesgul || parmak >= 0 || !ustunde(q, n)) return; if (!parmakYakala(e)) return; s.sirayla([]); s.el.querySelector('.el')?.remove(); parmak = e.pointerId; q.egil = null; q.p = temel(q); if (q.bas === 'ezik2') q.bas = 'ezik'; basY = n[1]; bolge = n[1] > Y - q.boy + KAFA ? 1 : 0; tutulan = null; yon = 0; q.ciz(); q.bic(0, 0, 1.015, .985); efekt('tik', .8, .3);
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak || mesgul) return; s.sonIs = performance.now(); const dy = nokta(e)[1] - basY;
    if (tutulan === null) { if (Math.abs(dy) < 22) return; tutulan = sec(dy > 0); if (tutulan === null) { basY = nokta(e)[1]; return; } yon = dy > 0 ? 1 : -1; bas0 = q.p[tutulan]; q.bic(); q.bas = yon < 0 ? 'firlar' : 'asagi'; efekt(yon > 0 ? 'hisir' : 'lastik', 1, .6); }
    const i: Kat = tutulan; q.p[i] = Math.max(Math.min(0, bas0), Math.min(1, bas0 + dy / BOY[i])); q.ciz(); if (yon > 0 && q.p[i] > .97) { parmak = -1; void katlandi(i); } else if (yon < 0 && q.p[i] < .5) { parmak = -1; ac(); }
  });
  /** Baştan çekince saklı ne varsa birden fırlar, göbekten çekince yalnız o parça. */
  function ac(): void { const l = ([0, 1] as Kat[]).filter((i) => i === tutulan || ((!bolge || q === k) && q.p[i] > .5)); void acildi(l); }
  const kalk = (e: PointerEvent): void => {
    if (e.pointerId !== parmak) return; parmak = -1; if (mesgul) return; q.bic(); const i = tutulan;
    if (i === null) { efekt('hisir', 1.2, .4); void zipla(q, 340, .05); s.cagir(); return; }
    if (yon > 0 && q.p[i] >= .8) { void katlandi(i); return; } if (yon < 0 && q.p[i] < .86) { ac(); return; }
    mesgul = true; yaz(); efekt('hisir', .8, .4); void katla(q, i, bas0, 200 + 500 * Math.abs(q.p[i] - bas0)).then(() => { dertAc(dert); s.cagir(); });
  };
  birakmayiDinle(s.el, kalk);

  s.cagir = () => { if (!mesgul && !s.bitti && parmak < 0) s.sirayla([q.ic]); };
  s.elYolu = () => { if (mesgul || s.bitti || parmak >= 0) return null; const y = Y - q.boy + 230; return [[q.x, y], [q.x, y + (['ara', 'ip', 'tutamaz'].includes(dert) ? -260 : 300)]]; };
  s.yerlesince = () => { k.ciz(); z.ciz(); if (s.bitti) void yaklas(0); }; k.ciz(); z.ciz(); requestAnimationFrame(dongu); yaz();
  return async () => { dertAc('ara'); await s.giris('ka-nerede', SOZ.ara); };
}
export const katlaAc: Tanim = { ad: 'Katla, Aç', klasor: 'katla', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .75, yan: .44, boyTam: true,
  /** Tablette sahne, üstteki tavanı düğmelerin altına kadar kısacak kadar büyür; Kino ile kapı hep sığar. */
  get enAz() { return [Math.max(1890, Math.min(2050, 1380 * innerWidth / innerHeight)), 1232] as [number, number]; }, bitisUst: true, kur };
