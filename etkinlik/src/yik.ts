import './yik.css';
import { efekt } from './ses';
import { golgeKoy, kareler, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Diz, Yık! (2 yaş, Başlangıç): eşyaları istediği sırayla üst üste koyar, sonra yıkacak arkadaşı seçer. Üçü de başka türlü yıkar:
 * Umut iter ve poposunun üstüne düşer, Mino bize bakarak en alttakini yavaşça iter (kule kat kat iner), Bulut koşup toslar (eşyalar havadan yağar).
 * Soru, sayı ve yanlış yoktur. Eşyaya dokunmak da yeter: kendisi kuleye gider.
 */
type Ne = 'yastik' | 'davul' | 'kova' | 'kup' | 'tencere' | 'kutu'; type Kim = 'umut' | 'mino' | 'bulut';
const TURLAR: Ne[][] = [['davul', 'kova'], ['kup', 'yastik', 'kova'], ['kutu', 'davul', 'tencere', 'kova']], NELER: Ne[] = ['yastik', 'davul', 'kova', 'kup', 'tencere', 'kutu'], KIMLER: Kim[] = ['umut', 'mino', 'bulut'];
/** Kulenin orta çizgisi ve bastığı yer; yerdeki dört yer; arkadaşların bekleme yerleri. */
const KX = 1190, KY = 1376, YERLER: Nokta[] = [[446, 1130], [800, 1130], [446, 1410], [800, 1410]], EV: Record<Kim, Nokta> = { umut: [1745, 1140], mino: [1995, 1140], bulut: [2236, 1140] };
/** Üstündekinin içine oturduğu pay ve üstüne yük binince basılma. */
const PAY: Record<Ne, number> = { yastik: 44, davul: 66, kova: 34, kup: 40, tencere: 70, kutu: 70 }, EZIL: Partial<Record<Ne, number>> = { yastik: .78 };
const KON: Record<Ne, [string, number, number]> = { yastik: ['pof-yastik', 1, 1], davul: ['davul', 1, 1], kova: ['tangir', 1.35, .6], kup: ['kup', 1, 1], tencere: ['tangir', 1, .8], kutu: ['kup', .75, 1] };
/** Uçan eşya gözden kaybolmaz: en yüksekte bile telefonda görünen yerin (y 217) altında kalır. */
const tepe = (e: Esya): number => 232 + (Math.hypot(e.w, e.h) + e.h) / 2;
function yayla(e: Esya, y0: number, y1: number, yay: number, us: number): number { const en = tepe(e), asar = (): boolean => { for (let t = .05; t < 1; t += .05) if (y0 + (y1 - y0) * t ** us - yay * 4 * t * (1 - t) < en) return true; return false; }; while (yay > 0 && asar()) yay -= 15; return Math.max(0, yay); }
/** Yere düşünce kaç kez ve ne kadar seker. */
const SEK: Record<Ne, number[]> = { yastik: [18], davul: [150, 60], kova: [90, 34], kup: [70, 22], tencere: [60, 26, 10], kutu: [40] };

class Esya {
  readonly el = document.createElement('div'); readonly img: HTMLImageElement; private tersi?: HTMLImageElement; readonly w: number; readonly h: number; private golge: HTMLImageElement;
  x = 0; y = 0; r = 0; sx = 1; sy = 1; yer = -1; zemin = KY;
  constructor(s: Sayfa, readonly ad: Ne) {
    [this.w, this.h] = s.olcu(ad); this.golge = golgeKoy(s, 0, 0, this.w * 1.06, 1, .2); this.el.className = 'yik-esya'; this.el.dataset.esya = ad; s.sahne.append(this.el);
    this.img = s.resim(ad, this.el); Object.assign(this.img.style, { width: this.w + 'px', height: this.h + 'px', left: -this.w / 2 + 'px', top: -this.h + 'px' });
    if (ad === 'tencere') { this.tersi = s.resim('tencere-ters', this.el); this.tersi.style.cssText = this.img.style.cssText; this.ters(false); } this.gizle();
  }
  ciz(z?: number): void {
    this.el.style.transform = `translate(${this.x}px,${this.y - this.h / 2}px) rotate(${this.r}deg) translateY(${this.h / 2}px) scale(${this.sx},${this.sy})`; if (z !== undefined) this.el.style.zIndex = String(Math.round(z));
    const kalk = Math.max(0, this.zemin - this.y); this.golge.style.transform = `translate(${this.x}px,${this.zemin - 4}px) scale(${1 / (1 + kalk / 700)})`; this.golge.style.opacity = this.el.style.visibility === 'hidden' ? '0' : String(.2 / (1 + kalk / 240)); this.golge.style.zIndex = String(Math.round(Math.min(+this.el.style.zIndex, this.zemin) - 1));
  }
  koy(x: number, y: number, z = y): void { this.x = x; this.y = y; this.el.style.visibility = 'visible'; this.ciz(z); }
  /** Tencere başa geçerken ağzının içi görünmez. */
  ters(v: boolean): void { if (!this.tersi) return; this.tersi.style.opacity = v ? '1' : '.0015'; this.img.style.opacity = v ? '.0015' : '1'; }
  gizle(): void { this.el.style.visibility = 'hidden'; this.golge.style.opacity = '0'; }
  /** Konunca yaylanır. */
  bas(g = 1, ms = 340): void { for (const r of this.tersi ? [this.img, this.tersi] : [this.img]) r.animate([{ transform: 'none' }, { transform: `scale(${1 + .09 * g},${1 - .13 * g})` }, { transform: `scale(${1 - .04 * g},${1 + .06 * g})` }, { transform: 'none' }], { duration: ms, easing: 'ease-out' }); }
  ses(g = 1): void { const [ad, hiz, sid] = KON[this.ad]; efekt(ad, hiz, sid * g); }
}

function kur(s: Sayfa): () => Promise<void> {
  const esya = {} as Record<Ne, Esya>; for (const a of NELER) esya[a] = new Esya(s, a);
  const kisi: Record<Kim, Kisi> = {
    umut: new Kisi(s, 'umut', ['bekler', 'emekler0', 'emekler1', 'iter', 'duser'], 1), mino: new Kisi(s, 'mino', ['bekler', 'yurur0', 'yurur1', 'pati', 'iter', 'guler'], 1), bulut: new Kisi(s, 'bulut', ['bekler', 'surter', 'kosar0', 'kosar1', 'toslar'], 1),
  };
  for (const [k, en] of [['umut', 290], ['mino', 230], ['bulut', 230]] as [Kim, number][]) kisi[k].golgeli(en, 0, 4, .2);
  /** Başın üst noktası, ayağa göre: üstüne kova ya da tencere geçer. */
  const BAS: Record<'umut' | 'bulut', Nokta> = { umut: [0, -318], bulut: [0, -362] };

  let tur = 0, evre: 'diz' | 'kim' | 'yik' | 'son' = 'diz', mesgul = 0, sayac = 0; const kule: Esya[] = [], yikan: Kim[] = [];
  const yaz = (): void => { Object.assign(s.sahne.dataset, { tur: String(tur), evre, kule: kule.map((e) => e.ad).join('+'), mesgul: String(mesgul), sayac: String(sayac), yerde: yerde().map((e) => [e.ad, Math.round(e.x), Math.round(e.y - e.h / 2)].join(':')).join(',') }); };
  const yerde = (): Esya[] => TURLAR[tur].map((a) => esya[a]).filter((e) => e.yer >= 0);
  const cizim = (k: Kisi): HTMLElement => k.poz(k.simdi);
  const bas = (e: HTMLElement, g = 1, ms = 420): Animation => e.animate([{ transform: 'none' }, { transform: `scale(${1 + .08 * g},${1 - .1 * g})` }, { transform: `scale(${1 - .04 * g},${1 + .07 * g})` }, { transform: 'none' }], { duration: ms });
  /** Kuledeki i. eşyanın altının yüksekliği. */
  const kat = (i: number): number => { let y = KY; for (let n = 0; n < i; n++) y -= kule[n].h * (n < kule.length - 1 ? EZIL[kule[n].ad] ?? 1 : 1) - PAY[kule[n].ad]; return y; };
  const yerles = (): void => kule.forEach((e, i) => { e.sy = i < kule.length - 1 ? EZIL[e.ad] ?? 1 : 1; e.sx = e.sy < 1 ? 1.07 : 1; e.r = 0; e.zemin = KY; e.koy(KX, kat(i), KY + i); });

  /** Yay çizip yere düşer, kendi huyunca seker. */
  async function dus(e: Esya, [x1, y1]: Nokta, ms: number, yay: number, don: number, z = y1): Promise<void> {
    const [x0, y0, r0, zem] = [e.x, e.y, e.r, e.zemin], sx = e.sx, sy = e.sy; yay = yayla(e, y0, y1, yay, 2); e.el.style.zIndex = String(Math.round(Math.max(z, KY + 20)));
    await kareler(s, ms, (t) => { e.zemin = zem + (y1 - zem) * t; e.x = x0 + (x1 - x0) * t; e.y = y0 + (y1 - y0) * t * t - yay * 4 * t * (1 - t); e.r = r0 + (don - r0) * t; e.sx = sx + (1 - sx) * t; e.sy = sy + (1 - sy) * t; e.ciz(); });
    e.r = 0; e.ses(); e.bas(1.2); if (e.ad === 'yastik') efekt('pof', .8, .4);
    for (const h of SEK[e.ad]) { const e0 = (h % 7) - 3; await kareler(s, 90 + Math.sqrt(h) * 24, (t) => { e.y = y1 - h * 4 * t * (1 - t); e.r = e0 * Math.sin(t * Math.PI * 2); e.ciz(); }); e.r = 0; e.ses(Math.min(.7, h / 160)); e.bas(h / 160, 200); }
    e.koy(x1, y1, z);
  }
  /** Boş yerler karışık dağılır; eşya her seferinde başka yerde kalır. */
  function yerVer(l: Esya[]): void { const dolu = yerde().map((e) => e.yer), bos = YERLER.map((_, i) => i).filter((i) => !dolu.includes(i)).sort(() => Math.random() - .5); l.forEach((e) => { e.yer = bos.pop()!; }); }

  // ── dizme ──
  async function dizildi(e: Esya, x: number, y: number): Promise<void> {
    if (evre !== 'diz' || e.yer < 0) return; e.yer = -1; mesgul++; kule.push(e); sayac++; const i = kule.length - 1; e.zemin = KY; e.r = 0; yaz();
    const h = kat(i), alt = kule.slice(0, i); e.koy(x, Math.min(y, h), KY + i); const [x0, y0] = [e.x, e.y]; await kareler(s, 90 + Math.hypot(KX - x0, h - y0) * .45, (t) => { const u = 1 - (1 - t) ** 2; e.x = x0 + (KX - x0) * u; e.y = y0 + (h - y0) * t * t; e.ciz(); });
    yerles(); e.ses(); e.bas(1); alt.forEach((a, n) => s.sonra((alt.length - n) * 45, () => a.bas(a.ad === 'yastik' ? 1.1 : .45))); if (i) sallan(4 + i * 2);
    mesgul--; const bitti = kule.length === TURLAR[tur].length; if (bitti) evre = 'kim'; yaz(); await s.anlat('yk-' + e.ad); if (!bitti) { if (kule.length === 1 && evre === 'diz') { if (tur) s.soru = 'yk-koy'; else void s.anlat('yk-koy', true); } s.cagir(); return; }
    for (const [n, k] of KIMLER.entries()) s.sonra(n * 130, () => { if (evre === 'kim') { efekt('hop', 1 + n * .1, .6); void kisi[k].zipla(80); } }); if (evre !== 'kim') return; s.cagir(); await s.anlat('yk-kim', true);
  }
  /** Kule esner: üsttekiler alttakinden çok kayar. */
  function sallan(g: number): void { const l = [...kule], no = sayac; void kareler(s, 620, (t) => { if (no !== sayac || evre === 'yik') return; const a = Math.sin(t * Math.PI * 4) * (1 - t) * g; l.forEach((e, i) => { e.x = KX + a * i; e.r = a * .25; e.ciz(); }); }); }

  // ── üç yıkış ──
  async function yuru(k: Kisi, nereye: Nokta, a: string, b: string, adim: number, ses: string): Promise<void> {
    const yol = Math.hypot(nereye[0] - k.x, nereye[1] - k.y), n = Math.max(2, Math.round(yol / adim)), [x0, y0] = [k.x, k.y];
    for (let i = 1; i <= n; i++) { k.poz(i % 2 ? a : b); efekt(ses, 1 + (i % 2) * .12, .45); await k.git([x0 + (nereye[0] - x0) * i / n, y0 + (nereye[1] - y0) * i / n], adim * 1.9); k.sira(k.y + 40); }
  }
  const YIK: Record<Kim, () => Promise<void>> = {
    umut: async () => {
      const u = kisi.umut; await yuru(u, [KX + 400, KY + 14], 'emekler0', 'emekler1', 118, 'adim-terlik'); u.poz('iter'); await u.git([KX + 296, KY + 14], 220); u.sira(KY + 54); efekt('gul-bebek', 1, .8); bas(cizim(u), .7);
      const l = [...kule], egil = (a: number): void => l.forEach((e, i) => { e.x = KX + Math.sin(a * Math.PI / 180) * (KY - kat(i) + e.h / 2) * 1.15; e.r = a; e.ciz(); });
      // Önce olmaz: kule eğilir, geri gelir; Umut bakakalır, sonra bütün gücüyle iter.
      await kareler(s, 620, (t) => egil(-Math.sin(t * Math.PI) * 9 + (t > .5 ? Math.sin(t * Math.PI * 6) * 2 * (1 - t) : 0))); efekt('boing', .9, .7); u.poz('bekler'); await s.bekle(430); u.poz('iter'); bas(cizim(u), 1); efekt('gul-bebek', 1.1, .6);
      await kareler(s, 760, (t) => { const a = -(t * t * 13 + Math.sin(t * Math.PI * 5) * 2.4 * (1 - t)); u.el.style.transform = `translateX(${-34 * t}px)`; l.forEach((e, i) => { const y = KY - kat(i) + e.h / 2; e.x = KX + Math.sin(a * Math.PI / 180) * y * 1.15; e.r = a; e.ciz(); }); });
      u.el.style.transform = ''; efekt('devril', 1, .9); irkil('umut'); yerVer(l); const kova = l.find((e) => e.ad === 'kova'), isler = l.map((e, i) => e === kova ? sapka(e, u, BAS.umut) : (async () => { await s.bekle((l.length - 1 - i) * 90); await dus(e, YERLER[e.yer], 520 + i * 70, 90 + i * 60, -360 * (i % 2 ? 1 : .5) * 2); })());
      await s.bekle(170); u.yere('duser'); efekt('pof', 1.1); await s.bekle(380); efekt('gul-bebek', 1.05); const soz = s.anlat(kova ? 'yk-sapka' : 'yk-gum'); for (let i = 0; i < 3; i++) { bas(cizim(u), .5, 340); await s.bekle(360); } await Promise.all([...isler, soz]);
    },
    mino: async () => {
      const p = kisi.mino; const durus = (e: Esya): number => KX + e.w / 2 + 166; await yuru(p, [durus(kule[0]), KY + 14], 'yurur0', 'yurur1', 130, 'adim-terlik'); p.poz('bekler'); bas(cizim(p), .4); await s.bekle(420); const n = kule.length; yerVer(kule); 
      for (let i = 0; i < n; i++) {
        const e = kule[0], kay = durus(e) - p.x; p.el.style.transform = `translateX(${kay}px)`; p.poz('pati'); efekt('gul1', 1.15, i ? .35 : .7); await s.bekle(i ? 260 : 620); p.poz('iter');
        const x0 = e.x, son = kule.length === 1; await kareler(s, i ? 620 : 1000, (t) => { const v = t * t * (3 - 2 * t); e.x = x0 - 170 * v; p.el.style.transform = `translateX(${kay - 170 * v}px)`; e.r = son ? 0 : Math.sin(t * 26) * .7; e.ciz(); kule.slice(1).forEach((a, m) => { a.r = Math.sin(t * 24 + m) * .8; a.ciz(); }); }); efekt('surt', 1.4, .35);
        const kalan = kule.slice(1), ilk = kalan.map((a) => a.y); kule.shift(); sayac++; const is = dus(e, YERLER[e.yer], 520, 60, -360); isler.push(is); efekt('firla', .8, .3);
        if (kalan.length) { irkil('mino', .5); const hedef = kalan.map((_, m) => kat(m)); await kareler(s, 190, (t) => kalan.forEach((a, m) => { a.r = 0; a.y = ilk[m] + (hedef[m] - ilk[m]) * t * t; a.ciz(); })); yerles(); kalan[0].ses(); kalan.forEach((a, m) => s.sonra(m * 40, () => a.bas(.9))); bas(cizim(p), .3, 260); } p.poz('bekler'); yaz(); await kareler(s, 330, (t) => { p.el.style.transform = `translateX(${(kay - 170) * (1 - t)}px)`; }); p.el.style.transform = '';
      }
      await Promise.all(isler.splice(0)); p.poz('guler'); efekt('gul2', 1.1, .8); await s.anlat('yk-dustu'); bas(cizim(p), .3, 600); await s.bekle(500);
    },
    bulut: async () => {
      const b = kisi.bulut; b.poz('surter'); b.sira(KY + 40); await b.git([EV.bulut[0] - 16, KY + 14], 320, KY - 170); for (let i = 0; i < 2; i++) { efekt('surt', 1 + i * .15); salla(cizim(b), 2.4, 380); await s.bekle(430); }
      await yuru(b, [KX + 300, KY + 14], 'kosar0', 'kosar1', 200, 'kos'); b.poz('toslar'); irkil('bulut'); efekt('gum', 1, 1); efekt('devril', 1.1, .9); s.sars([[-14, 8], [10, -7], [-5, 3]], 300); void b.git([KX + 180, KY + 14], 300, KY - 60); // hızını alamaz, kulenin yerine oturur: bekleyenlerin yüzü açık kalır
      const l = [...kule]; yerVer(l); const t = l.find((e) => e.ad === 'tencere') ?? l.find((e) => e.ad === 'kova'), isler = l.map((e, i) => (async () => { await s.bekle(i * 40); const yol = Math.max(0, e.y - tepe(e)); if (e === t) return sapka(e, b, BAS.bulut, 760 + yol * .7, 1080); await dus(e, YERLER[e.yer], 640 + yol * .6 + i * 70, 1000, (i % 2 ? 1 : -1) * (yol > 350 ? 720 : 360)); })());
      await s.bekle(420); await Promise.all([...isler, s.anlat('yk-gum')]);
    },
  };
  const isler: Promise<void>[] = [];
  /** Gürültüde bekleyen arkadaşlar yerinden hoplar, sonra güler. */
  function irkil(yikanAd: Kim, g = 1): void { KIMLER.filter((q) => q !== yikanAd).forEach((q, i) => { s.sonra(60 + i * 70, () => { void kisi[q].zipla(70 * g); }); if (g === 1) s.sonra(760 + i * 260, () => { efekt(q === 'umut' ? 'gul-bebek' : i ? 'gul2' : 'gul1', 1.05, .5); bas(cizim(kisi[q]), .8); }); }); }
  /** Eşya döne döne uçar, yıkanın başına şapka gibi geçer; başını sallayınca yerine gider. */
  async function sapka(e: Esya, k: Kisi, b: Nokta, ms = 780, yay = 420): Promise<void> {
    const [x0, y0] = [e.x, e.y], ters = e.ad === 'tencere' ? 180 : 0; yay = yayla(e, y0, k.y + b[1], yay, 1); e.el.style.zIndex = String(KY + 60); await kareler(s, ms, (t) => { e.ters(t > .55); e.zemin = KY + 14; e.x = x0 + (k.x + b[0] - x0) * t; e.y = y0 + (k.y + b[1] - y0) * t - yay * 4 * t * (1 - t); e.r = ters + (360 - ters) * (1 - t); e.sx = e.sy = 1; e.ciz(); });
    e.r = ters; e.ciz(); e.ses(); e.bas(1.2); bas(cizim(k), 1, 380); await s.bekle(900); const [x, y] = [e.x, e.y]; await kareler(s, 460, (t) => { const a = Math.sin(t * Math.PI * 4); e.x = x + a * 12; e.y = y; e.r = ters + a * 9; e.ciz(); k.el.style.transform = `rotate(${a * 2.2}deg)`; }); k.el.style.transform = ''; e.ters(false); await dus(e, YERLER[e.yer], 640, 160, -360);
  }
  async function yik(k: Kim): Promise<void> {
    // Dizmeyi bitirmeden de yıktırabilir: iki eşya üst üsteyse kule sayılır.
    if (evre !== 'kim' && !(evre === 'diz' && kule.length > 1 && !mesgul && !tt.tutulan)) return; evre = 'yik'; mesgul++; yikan.push(k); s.sirayla([]); s.soru = ''; yaz(); if (k !== 'mino') void s.anlat('yk-' + k); await YIK[k](); kule.length = 0; sayac++;
    // Yıkan yerine döner; o sırada öbürleri sevinir.
    for (const q of KIMLER) if (q !== k) void kisi[q].zipla(70); const eve = kisi[k].git(EV[k], 620, Math.min(kisi[k].y, EV[k][1]) - 190).then(() => { kisi[k].sira(EV[k][1]); kisi[k].yere('bekler'); }); efekt('hop');
    if (tur === TURLAR.length - 1) { await eve; mesgul--; void son(); return; }
    await Promise.all([eve, yeniTur()]); mesgul--; evre = 'diz'; yaz(); s.cagir(); void s.anlat(tur === TURLAR.length - 1 ? 'yk-buyuk' : 'yk-birdaha').then(() => { if (evre === 'diz' && !kule.length) s.soru = 'yk-hali'; });
  }
  async function yeniTur(): Promise<void> {
    const once = TURLAR[tur].map((a) => esya[a]), yeni = TURLAR[tur + 1].map((a) => esya[a]); tur++;
    const giden = once.filter((e) => !yeni.includes(e)).map(async (e) => { const x = e.x; e.yer = -1; efekt('kayma', 1.2, .4); await kareler(s, 520, (t) => { e.x = x - 900 * t * t; e.r = -260 * t * t; e.ciz(); }); e.gizle(); });
    await s.bekle(260); const dolu = new Set(yeni.map((e) => e.yer)), bos = [0, 1, 2, 3].filter((i) => !dolu.has(i)); await Promise.all(giden);
    await Promise.all(yeni.filter((e) => !once.includes(e)).map((e, i) => indir(e, bos[i], i * 170)));
  }
  async function indir(e: Esya, yer: number, gec: number): Promise<void> { e.yer = yer; const [x, y] = YERLER[yer]; e.zemin = y; e.r = 0; e.sx = e.sy = 1; await s.bekle(gec); e.koy(x, y - 1300, y); await dus(e, [x, y], 480, 0, 0); }
  async function son(): Promise<void> {
    evre = 'son'; s.bitti = true; s.sirayla([]); yaz(); efekt('yasasin'); const b = s.anlat('yk-bitti'); await Promise.all(KIMLER.map(async (k, n) => { await s.bekle(n * 140); for (let i = 0; i < 3; i++) { efekt('hop', 1 + n * .1, .5); await kisi[k].zipla(110 + n * 14); await s.bekle(120); } })); await b; s.tamamla();
  }

  // ── dokunma ──
  s.cagir = () => { if (s.bitti || tt.tutulan) return; s.sirayla(evre === 'diz' ? yerde().map((e) => e.img) : evre === 'kim' ? KIMLER.map((k) => cizim(kisi[k])) : []); };
  const altta = (x: number, y: number): Esya | undefined => yerde().find((e) => Math.abs(x - e.x) < Math.max(170, e.w / 2) && y > e.y - e.h - 40 && y < e.y + 50), kimde = (x: number, y: number): Kim | undefined => KIMLER.find((k) => Math.abs(x - EV[k][0]) < 145 && y > 560 && y < 1240);
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => evre === 'diz' && !s.bitti ? altta(x, y)?.ad ?? null : null,
    cizim: (ad) => { const e = esya[ad as Ne]; return { ad, en: e.w * 1.06 * s.oran, kaynak: e.img, kalk: .55 }; },
    tut: () => { s.sirayla([]); }, ust: (ad, x) => { s.sahne.classList.toggle('yik-hedef', !!ad && x > 940); },
    birak: (ad, x, y, u) => { const e = esya[ad as Ne]; if (x > 940 && evre === 'diz') { u.kaldir(); void dizildi(e, x, y + e.h * .55); } else void u.don().then(() => s.cagir()); },
    bos: (_, x, y) => {
      const k = kimde(x, y); if (k) { if (evre === 'kim' || (evre === 'diz' && kule.length > 1 && !mesgul)) { void yik(k); return; } if (evre === 'diz') { efekt(k === 'umut' ? 'gul-bebek' : k === 'mino' ? 'gul1' : 'gul2', 1, .7); bas(cizim(kisi[k]), 1); } return; }
      // Kule tamamsa ona dokunmak da yeter: sırası gelen arkadaş koşup yıkar.
      if (kule.length && evre !== 'yik' && Math.abs(x - KX) < 260 && y > kat(kule.length) - 60) { if (evre === 'kim') void yik(KIMLER.find((q) => !yikan.includes(q)) ?? 'bulut'); else { sallan(9); efekt('boing', 1.1, .5); } return; }
      if (evre === 'diz' && !mesgul) { yerde().forEach((e, i) => s.sonra(i * 90, () => e.bas(1))); s.cagir(); }
    },
  });
  // Kısa dokunuşta eşya havada beklemez, kendisi kuleye gider.
  s.el.addEventListener('pointerup', () => { const ad = tt.tutulan as Ne | null, u = tt['u']; if (!ad || !u) return; const e = esya[ad]; tt['birakildi'](); u.kaldir(); e.img.classList.remove('tutuldu'); if (evre === 'diz') void dizildi(e, e.x, e.y - 60); });

  // ── boşta: bekleyenler kımıldar ──
  let sira = 0; s.her(1900, () => { if (s.bitti || evre === 'yik') return; const k = KIMLER[sira++ % 3]; if (kisi[k].simdi === 'bekler') bas(cizim(kisi[k]), evre === 'kim' ? .8 : .35, 560); if (evre === 'diz' && !tt.tutulan && !mesgul) { const l = yerde(); if (l.length) l[sira % l.length].bas(.5); } });
  s.elYolu = () => { if (evre === 'diz' && !mesgul) { const e = yerde()[0]; return e ? [[e.x, e.y - e.h / 2], [KX, kat(kule.length) - 120]] : null; } const k = KIMLER.find((q) => !yikan.includes(q)) ?? 'bulut'; return evre === 'kim' ? [[EV[k][0], EV[k][1] - 240]] : null; };

  for (const k of KIMLER) { kisi[k].koy(...EV[k]); kisi[k].poz('bekler'); } TURLAR[0].forEach((a, i) => { const e = esya[a]; e.yer = i; e.zemin = YERLER[i][1]; e.koy(...YERLER[i]); }); yaz();
  return () => s.giris('yk-basla', 'yk-hali');
}
export const dizYik: Tanim = { ad: 'Diz, Yık!', klasor: 'yik', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
