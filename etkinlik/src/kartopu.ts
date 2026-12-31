import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay, yumusak } from './tatli';
import { golgeKoy, kareler, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kar Topu (4 yaş, Tatlı Adımlar): kardan adamın yalnız başı var, gövdesi yok. Çocuk minik topu karda yuvarlar; top yol aldıkça büyür, iz bırakır.
 * Baş küçük topa çıkarsa top ezilir. İkinci top daha büyük olmalı: yolda dalı, atkıyı, çizmeyi, uyuyan Bulut'u da toplar.
 */
const EV: Nokta = [560, 1390], SON: Nokta = [1130, 1395], BOY = 455 * .66, BIN = 45, UST = 1010, ALT = 1450, ILK = 75, BUYUME = .05;
/** Baş (ya da baş ile orta top) en az bu yarıçaptaki topun üstünde durur; top `cok`tan sonra büyümez. */
const TUR = [{ az: 145, cok: 172, yer: [1010, 1340] as Nokta }, { az: 205, cok: 232, yer: [1290, 1375] as Nokta }];
interface Yuk { ad: string; e: Esya; olc: number; x: number; y: number; aci: number; a: number; don: number; durum: 'yerde' | 'yapisik' | 'yerinde' }
/** Karda yuvarlanan top: (x, y) yere değdiği nokta. Üstüne yapışanlar kabının içinde onunla döner. */
class Top {
  readonly kap = document.createElement('div'); readonly e: Esya; readonly golge: HTMLElement; r = ILK; x = 0; y = 0; aci = 0; /** Topun kendi çizgilerinin dönüklüğü; yüklerden ayrıdır. */ yuz = 0; yuk: Yuk[] = [];
  constructor(readonly s: Sayfa) { this.golge = golgeKoy(s, 0, 0, 400, 120, .2); Object.assign(this.kap.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0' }); s.sahne.append(this.kap); this.e = new Esya(s, 'top', 1, 2, [.5, .5], this.kap); this.goster(false); }
  goster(v = true): this { this.kap.style.opacity = v ? '1' : '.0015'; this.golge.style.opacity = v ? '' : '.0015'; return this; }
  z(n: number): void { this.kap.style.zIndex = String(Math.round(n)); }
  ciz(sx = 1, sy = 1, yuksek = 0): void {
    const k = 2 * this.r / this.e.w; this.kap.style.transform = `translate(${this.x}px,${this.y - yuksek}px) scale(${sx},${sy})`; this.e.koy(0, -this.r, this.aci + this.yuz).bas(k, k);
    for (const q of this.yuk) { const a = (q.a + this.aci) * Math.PI / 180, R = this.r * (q.ad === 'bulut' ? .56 : .8); q.e.koy(Math.cos(a) * R, -this.r + Math.sin(a) * R, q.don + this.aci); }
    Object.assign(this.golge.style, { left: this.x - 200 + 'px', top: this.y - 46 + 'px', scale: String(this.r / 200 * sx * (1 - Math.min(.5, yuksek / 700))) });
  }
  yapistir(q: Yuk): void { const dx = q.x - this.x, dy = q.y - (this.y - this.r); q.a = Math.atan2(dy, dx) * 57.3 - this.aci; q.don = q.ad === 'bulut' ? q.a : q.aci - this.aci; q.durum = 'yapisik'; this.yuk.push(q); this.kap.append(q.e.el); q.e.z(q.ad === 'bulut' ? 1 : 3); }
  /** Yükü topun üstünden alır, sahnedeki yerinde bırakır. */
  sok(q: Yuk): void { const { x, y } = q.e; this.yuk = this.yuk.filter((v) => v !== q); this.s.sahne.append(q.e.el); q.e.koy(this.x + x, this.y + y); q.x = q.e.x; q.y = q.e.y; q.durum = 'yerinde'; }
}

function kur(s: Sayfa): () => Promise<void> {
  const { yeni, ardindan } = sozSirasi(s), iz = document.createElement('canvas'), c = iz.getContext('2d')!; iz.width = 1360; iz.height = 765; c.scale(.5, .5); c.lineCap = 'round'; c.strokeStyle = 'rgb(198,221,240)'; Object.assign(iz.style, { position: 'absolute', left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '1', pointerEvents: 'none' }); s.sahne.append(iz);
  const toplar = [new Top(s), new Top(s)], bas = new TuvalKisi(s, { uzgun: 'bas-uzgun', mutlu: 'bas-mutlu', hapsu: 'bas-hapsu' }, 'uzgun', .66), basGolge = golgeKoy(s, 0, 0, 300, 96, .2), bulut = { sasar: new Esya(s, 'bulut-sasar', 1, 900, [.5, 1]).goster(false), guler: new Esya(s, 'bulut-guler', 1, 900, [.5, 1]).goster(false) };
  const yukler: Yuk[] = ([['atki', .42, 1330, 1035, -8], ['dal', .55, 2435, 1318, 12], ['eldiven', .55, 1700, 1040, 12], ['bulut', 1, 2090, 1200, 0], ['cizme', .5, 1640, 1322, -10], ['dal', .55, 930, 1085, -62], ['sapka', .6, 2460, 1050, 10]] as [string, number, number, number, number][]).map(([ad, olc, x, y, aci]) => ({ ad, olc, x, y, aci, a: 0, don: 0, durum: 'yerde', e: new Esya(s, ad === 'bulut' ? 'bulut-uyur' : ad, olc, 300 + y / 10).goster(false).koy(x, y, aci) })), sarili = new Esya(s, 'atki-sarili', 1, 695, [.5, 90 / 280]).goster(false);
  let tur = 0, mesgul = true, basili = false, hx = 0, hy = 0, once = 0, sonSes = 0, sonYaz = 0, dolu = 0, birakti = 0, denenen = 82, yetti = false, cekil = false, sonCarp = 0;
  const top = (): Top => toplar[tur];
  let ix = NaN, iy = 0;
  /** İz topun arkasından yumuşak gelir: köşeler kıvrılır, uçlar yuvarlak kalır. */
  const izle = (t: Top, k: number): void => { const x = t.x, y = t.y - t.r * .32; if (Number.isNaN(ix)) { ix = x; iy = y; } const a = ix + (x - ix) * k, b = iy + (y - iy) * k; if (Math.hypot(a - ix, b - iy) < .4) return; c.lineWidth = t.r * 1.15; c.beginPath(); c.moveTo(ix, iy); c.lineTo(a, b); c.stroke(); ix = a; iy = b; };
  /** Çizgileri kenara döndürür: ortadaki kısa çizgi ağız gibi durmasın. */
  const yuzFark = (t: Top, son: number, hedef: number): number => ((hedef - son - t.yuz) % 360 + 540) % 360 - 180;
  const yaz = (): void => { const t = top(); Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : cekil ? 'cek' : 'yuvarla', tur: String(tur), mesgul: mesgul ? '1' : '0', r: t.r.toFixed(0), top: `${t.x.toFixed(0)},${(t.y - t.r).toFixed(0)}`, yuk: String(t.yuk.length) }); };
  const basKoy = (x: number, y: number, z = 700, yerde = false): void => { bas.koy(x, y, z); Object.assign(basGolge.style, { left: x - 150 + 'px', top: y - 54 + 'px', opacity: yerde ? '' : '.0015' }); };
  /** Baş, altındaki toplarla birlikte: yığının ayağı (x, y). */
  const yigin = (x: number, y: number, yerde = false, sx = 1, sy = 1): void => { if (tur) { const o = toplar[0]; o.x = x; o.y = y; o.ciz(sx, sy); o.golge.style.opacity = yerde ? '' : '.0015'; basKoy(x, y - 2 * o.r * sy + BIN); } else { basKoy(x, y, 700, yerde); bas.bas(sx - 1, sy - 1); } };
  const yiginYer = (): Nokta => (tur ? [toplar[0].x, toplar[0].y] : [bas.x, bas.y]);
  async function sicra(x: number, y: number, ms: number, tepe: number, yerde = false): Promise<void> { const [x0, y0] = yiginYer(); await kareler(s, ms, (t) => yigin(x0 + (x - x0) * t, y0 + (y - y0) * t - tepe * 4 * t * (1 - t), false, 1 - .04 * Math.sin(t * Math.PI), 1 + .06 * Math.sin(t * Math.PI))); yigin(x, y, yerde); }
  const evY = (): number => (tur ? EV[1] : 1330);
  /** Topu verilen yere kendi yuvarlar; yolda yerde ne varsa toplar. */
  async function yuvarlan(t: Top, x: number, y: number, hiz = 1300): Promise<void> { const x0 = t.x, y0 = t.y, u = Math.hypot(x - x0, y - y0); if (u < 4) return; await kareler(s, Math.max(260, u / hiz * 1000), (k) => { const X = x0 + (x - x0) * yumusak(k), Y = y0 + (y - y0) * yumusak(k); git(t, X, Y, false); }); }
  function git(t: Top, x: number, y: number, buyur: boolean): void {
    const u = Math.hypot(x - t.x, y - t.y); if (u < .5) return; if (Number.isNaN(ix)) izle(t, 0);
    t.aci += ((x - t.x) + (y - t.y) * .5) / t.r * 57.3; t.x = x; t.y = y; if (buyur) t.r = Math.min(TUR[tur].cok, t.r + u * BUYUME); t.z(300 + y / 10); t.ciz(); izle(t, 1 - Math.exp(-u / (t.r * 1.3)));
    const an = performance.now(); if (an - sonSes > 230) { sonSes = an; efekt('hisir', 1.5 - t.r / 400, .55); }
    for (const q of yukler) if (q.durum === 'yerde' && (tur || q.ad === 'bulut') && Math.hypot(q.x - x, q.y - (y - t.r)) < t.r + (q.ad === 'bulut' ? 60 : 40)) topla(t, q, buyur);
  }
  function topla(t: Top, q: Yuk, elle: boolean): void {
    if (q.ad === 'bulut' && (!tur || t.r < 150)) { // Küçük top Bulut'u alamaz, seker.
      const an = performance.now(), a = Math.atan2(t.y - t.r - q.y, t.x - q.x); t.x = sinirla(t.x + Math.cos(a) * 34, 200, 2500); t.y = sinirla(t.y + Math.sin(a) * 34, UST, ALT); t.ciz(); if (elle && an - sonCarp > 700) { sonCarp = an; efekt('boing', 1.3, .7); efekt('horul', 1.2, .7); void q.e.ez(.16); } return;
    }
    t.yapistir(q); t.ciz(); efekt(q.ad === 'bulut' ? 'ham' : 'yapis', q.ad === 'bulut' ? .8 : 1.1 + t.yuk.length * .08); if (q.ad === 'bulut') { efekt('horul', 1.2, .7); void yeni('bul-bulut'); } void kareler(s, 260, (k) => { if (t === top() && !mesgul) t.ciz(1 + .1 * yay(k), 1 - .12 * yay(k)); }); yaz();
  }
  /** Baş (ile orta top) topun üstüne zıplar. Top küçükse altında yamyassı olur. */
  async function bin(): Promise<void> {
    if (mesgul) return; mesgul = true; basili = false; s.sirayla([]); yaz(); const t = top(), ok = t.r >= TUR[tur].az, [x0] = yiginYer(); efekt('hop', .9); bas.poz(ok ? 'mutlu' : 'uzgun');
    if (!ok && t.r > TUR[tur].az * .74) { await devril(t, x0); return; }
    if (!ok) {
      t.z(690); await sicra(t.x, t.y - 2 * t.r + 26, 480, 330); efekt('pof'); efekt('boing', .8); s.sars([[0, 9], [0, -5]], 180); void yeni('hop-kucuk'); const [x, y] = [t.x, t.y];
      await kareler(s, 150, (k) => { const e = 1 - .78 * k; t.ciz(1 + .75 * k, e); yigin(x, y - 2 * t.r * e + 26); }); await kareler(s, 700, (k) => { const u = .22 + .05 * yay(k, 3, 3); t.ciz(1.75, u); yigin(x, y - 2 * t.r * u + 26 + 0, false, 1 + .05 * yay(k), 1 - .07 * yay(k)); });
      efekt('hop', 1.1); void sicra(x0, evY(), 460, 260, true).then(() => { efekt('pof', 1.3, .5); }); await kareler(s, 520, (k) => { const u = .22 + .78 * yumusak(Math.min(1, k * 1.6)); t.ciz(1.75 - .75 * yumusak(Math.min(1, k * 1.6)) + .1 * yay(k) * k, u); }); t.ciz(); dene(t); return;
    }
    if (tur) { await hepsiniTopla(t); await yuvarlan(t, ...SON); }
    t.z(500); await sicra(t.x, t.y - 2 * t.r + BIN, 520, 300); efekt('pof'); efekt('gum', 1.3, .6); s.sars([[0, 8], [0, -4]], 170); await kareler(s, 460, (k) => { const u = yay(k, 2) * .13; t.ciz(1 + u, 1 - u); yigin(t.x, t.y - 2 * t.r * (1 - u) + BIN, false, 1 + u * .6, 1 - u * .7); }); t.ciz(); yigin(t.x, t.y - 2 * t.r + BIN);
    if (tur) { await kardanAdam(t); return; } void yeni('bt-oldu'); efekt('gul1', 1.2, .8);
    // Baş yeni gövdesiyle yuvarlanıp yerine geçer.
    const X = t.x, Y = t.y, z0 = t.yuz, dz = yuzFark(t, t.aci + ((EV[0] - X) + (EV[1] - Y) * .5) / t.r * 57.3, -86); await kareler(s, Math.max(450, Math.abs(X - EV[0]) * .8), (k) => { const u = yumusak(k); t.yuz = z0 + dz * u; git(t, X + (EV[0] - X) * u, Y + (EV[1] - Y) * u, false); basKoy(t.x, t.y - 2 * t.r + BIN - 16 * Math.abs(Math.sin(k * Math.PI * 4))); }); t.z(480); await ikinciTur();
  }
  /** Yanlış boy denendi: çocuk topu büyütmeyi sürdürür; biraz daha büyüyünce baş yine dener. */
  function dene(t: Top): void { denenen = t.r + 22; mesgul = false; birakti = 0; yaz(); s.cagir(); }
  /** Top az kalmış ama küçük: üstüne çıkılır, sallanır, devrilir; top altından kaçar. */
  async function devril(t: Top, x0: number): Promise<void> {
    t.z(500); await sicra(t.x, t.y - 2 * t.r + BIN, 520, 300); efekt('pof'); const X = t.x, a0 = t.aci; efekt('gicir', 1.1, .7);
    await kareler(s, 1150, (k) => { const u = Math.sin(k * Math.PI * 5) * 46 * k; t.x = X - u * .7; t.aci = a0 - u; t.ciz(); yigin(X + u, t.y - 2 * t.r + BIN); if (!tur) bas.bas(0, 0, -u * .3); });
    const yon = X > 1500 ? -1 : 1, x1 = X - yon * (t.r + 260), y1 = t.y, tx = t.x; efekt('kayma', 1.1); void yeni('ba-dustu'); void kareler(s, 620, (k) => { git(t, tx + yon * 190 * yumusak(k), t.y, false); });
    await sicra(x1, y1, 480, 90); efekt('pof', .8); efekt('boing', .8, .7); s.sars([[0, 9], [0, -5]], 180); await kareler(s, 560, (k) => yigin(x1, y1, true, 1 + .2 * yay(k, 2), 1 - .24 * yay(k, 2))); await s.bekle(200);
    efekt('hop'); await sicra(x0, evY(), 480, 200, true); efekt('pof', 1.3, .5); void yeni('hop-kucuk'); await kareler(s, 260, (k) => t.ciz(1 + .16 * yay(k), 1 - .2 * yay(k))); dene(t);
  }
  async function ikinciTur(): Promise<void> {
    tur = 1; yetti = false; denenen = 82; dolu = 0; yigin(...EV, true); bas.poz('uzgun'); await kareler(s, 420, (k) => { iz.style.opacity = String(1 - k); }); c.clearRect(0, 0, 2720, 1530); ix = NaN; iz.style.opacity = '1';
    for (const [i, q] of yukler.entries()) { q.e.goster(); if (q.ad === 'bulut') continue; void s.bekle(i * 90).then(async () => { await kareler(s, 380, (k) => q.e.koy(q.x, q.y - 900 * (1 - k * k), q.aci + 200 * (1 - k))); efekt('tik', .8 + i * .08, .7); await q.e.ez(.2); }); }
    const t = top(), [x, y] = TUR[1].yer; t.goster(); t.x = x; t.y = y; t.z(300 + y / 10); await kareler(s, 420, (k) => t.ciz(1, 1, 1100 * (1 - k * k))); efekt('pof', 1.2); await kareler(s, 300, (k) => t.ciz(1 + .3 * yay(k), 1 - .3 * yay(k))); t.ciz(); void yeni('hop-kocaman'); await s.bekle(250); mesgul = false; birakti = 0; yaz(); s.cagir();
  }
  /** Çocuğun almadıkları topa kendileri zıplar; Bulut'un üstünden top yuvarlanır. */
  async function hepsiniTopla(t: Top): Promise<void> {
    const b = yukler.find((q) => q.ad === 'bulut')!; if (b.durum === 'yerde') { t.r = Math.max(t.r, 205); await yuvarlan(t, b.x - 90, b.y + t.r * .7, 1700); if (b.durum === 'yerde') topla(t, b, false); }
    await Promise.all(yukler.filter((q) => q.durum === 'yerde').map(async (q, i) => { q.durum = 'yerinde'; await s.bekle(i * 110); const a = -2.6 + i * .8, x1 = t.x + Math.cos(a) * t.r * .8, y1 = t.y - t.r + Math.sin(a) * t.r * .8; efekt('hop', 1.2 + i * .1, .7); q.e.z(800); await q.e.git(x1, y1, 340, 260, q.aci); q.x = x1; q.y = y1; t.yapistir(q); t.ciz(); efekt('yapis', 1.2 + i * .08); }));
  }
  const kisi: Record<string, [number, number, number, number]> = {}; // eşyanın yığındaki yeri: x, y, açı, z
  async function kardanAdam(t: Top): Promise<void> {
    const o = toplar[0], X = t.x, oy = o.y - o.r, by = o.y - 2 * o.r + BIN; bas.poz('mutlu'); void yeni('bt-kocaman'); efekt('gul1', 1.2, .8);
    Object.assign(kisi, { dal0: [X + o.r + 95, oy - 92, 0, 460], dal1: [X - o.r - 95, oy - 92, 0, 460], eldiven: [X + o.r + 205, oy - 235, -14, 720], atki: [X, by + 26, 0, 730], cizme: [X + 118, t.y - 62, 0, 740], sapka: [X, by - BOY - 34, 0, 750] });
    let dal = 0; const sira = ['dal', 'dal', 'eldiven', 'atki', 'cizme', 'sapka'], isler: Promise<void>[] = [];
    for (const ad of sira) { const q = t.yuk.find((v) => v.ad === ad)!, sol = ad === 'dal' && dal === 1, [x, y, aci, z] = kisi[ad === 'dal' ? 'dal' + dal++ : ad]; t.sok(q); q.e.z(800); efekt('firla', 1 + isler.length * .1, .7); if (sol) q.e.bas(-1, 1); isler.push(q.e.git(x, y, 430, 240, aci + 360).then(async () => { q.e.koy(x, y, aci).z(z); if (ad === 'atki') { q.e.goster(false); sarili.koy(X, by - 33).goster(); void sarili.ez(.14); } efekt('tik', 1 + isler.length * .06); bas.bas(.04, -.05); await s.bekle(90); bas.duz(); })); await s.bekle(170); }
    await Promise.all(isler); efekt('yasasin', 1, .7); await kareler(s, 500, (k) => bas.bas(.08 * yay(k), -.1 * yay(k))); bas.duz();
    // Topta yalnız Bulut'un ayakları kaldı: top döner, ayaklar yana gelir, kıpırdar.
    const b = t.yuk[0], a0 = t.aci, a1 = a0 + ((-8 - b.a - a0) % 360 + 540) % 360 - 180; const z0 = t.yuz, dz = yuzFark(t, a1, -84); efekt('gicir', 1.2, .6); await kareler(s, 480, (k) => { t.yuz = z0 + dz * yumusak(k); t.aci = a0 + (a1 - a0) * yumusak(k); t.ciz(); }); void yeni('bul-bulut'); cekil = true; mesgul = false; yaz(); s.cagir();
  }
  /** Ayaklarına dokununca Bulut toptan fırlar; kardan adam hapşırır, şapkası Bulut'un başına uçar. */
  async function cikar(): Promise<void> {
    if (mesgul) return; mesgul = true; s.sirayla([]); yaz(); const t = top(), b = t.yuk[0], sap = yukler.find((q) => q.ad === 'sapka')!; efekt('lastik', 1.1); await kareler(s, 300, (k) => { t.ciz(1 + .08 * Math.sin(k * Math.PI), 1 - .08 * Math.sin(k * Math.PI)); b.e.koy(b.e.x + 60 * k, b.e.y, b.e.aci + 10 * Math.sin(k * 30)); });
    t.sok(b); b.e.goster(false); const x0 = b.e.x, y0 = b.e.y + 180, x1 = SON[0] + 790, y1 = 1375, p = bulut.sasar.goster(); efekt('firla'); efekt('pof', .9); void yeni('tu-bak'); void kareler(s, 500, (k) => t.ciz(1 + .1 * yay(k), 1 - .1 * yay(k))).then(() => t.ciz());
    await kareler(s, 620, (k) => p.koy(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - 420 * 4 * k * (1 - k), 360 * k)); p.koy(x1, y1, 0); efekt('pof-yastik'); efekt('boing'); s.sars([[0, 9], [0, -5]], 180); await p.ez(.24, 420); const g = bulut.guler, gx = x1, gy = y1; p.goster(false); g.koy(gx, gy, 0).goster(); efekt('gul2'); await kareler(s, 460, (k) => g.koy(gx, gy - 90 * Math.sin(k * Math.PI))); void g.ez(.14);
    // Hapşırık: baş geri kasılır, sonra öne patlar.
    bas.poz('hapsu'); void yeni('bt-hapsu'); await kareler(s, 1150, (k) => { bas.bas(.05 * k, .07 * k, -5 * k, 0, -26 * k); const e = kisi.sapka; sap.e.koy(e[0] - 30 * k, e[1] - 16 * k, -6 * k); }); efekt('hapsu'); efekt('ruzgar', 1.2, .8); s.sars([[14, 0], [-9, 0]], 260); const sx = sap.e.x, sy = sap.e.y; sap.e.z(950);
    void kareler(s, 420, (k) => bas.bas(.1 * yay(k), -.12 * yay(k), 9 * yay(k), 0, 40 * yay(k))).then(() => bas.duz()); const hy1 = gy - g.h - 2;
    await kareler(s, 640, (k) => { sap.e.koy(sx + (gx - sx) * k, sy + (hy1 - 60 - sy) * k - 170 * 4 * k * (1 - k), 720 * k).bas(1 - .2 * k, 1 - .2 * k); }); await kareler(s, 170, (k) => { sap.e.koy(gx, hy1 - 60 + 60 * k * k, 0); }); efekt('tik'); efekt('pof', 1.4, .6); bas.poz('mutlu'); void ardindan('bt-oldu'); efekt('gul2'); void g.ez(.12);
    await kareler(s, 1700, (k) => { const u = Math.abs(Math.sin(k * Math.PI * 4)) * Math.min(1, (1 - k) * 6); g.koy(gx, gy - 50 * u); sap.e.koy(gx, hy1 - 50 * u - 10 * u); bas.bas(0, .02 * u, 5 * Math.sin(k * Math.PI * 4)); }); bas.duz(); efekt('yasasin'); s.tamamla(); mesgul = false; yaz();
  }
  function adim(an: number): void {
    if (!s.yasiyor) return; requestAnimationFrame(adim); const dt = Math.min(.034, (an - once) / 1000); once = an; if (!s.basladi || s.bitti) return; if (an - sonYaz > 200) { sonYaz = an; yaz(); } if (mesgul) return; const t = top(); if (!cekil) izle(t, 1 - Math.exp(-dt * 4));
    if (cekil) { const b = t.yuk[0]; b.don = b.a + 7 * Math.sin(an / 90) * Math.max(0, Math.sin(an / 420)); t.ciz(); return; }
    if (basili) { const dx = hx - t.x, dy = hy - (t.y - t.r), u = Math.hypot(dx, dy), v = Math.min(u, 1500 * dt); if (u > 3) git(t, sinirla(t.x + dx / u * v, s.gor.x0 + t.r + 20, s.gor.x1 - t.r - 20), sinirla(t.y + dy / u * v, UST + t.r * .4, Math.min(ALT, s.gor.y1 - 20)), true); }
    const T = TUR[tur]; if (!yetti && t.r >= T.az) { yetti = true; bas.poz('mutlu'); void yeni(tur ? 'bt-kocaman' : 'hop-orta'); efekt('hop', 1.3); }
    if (yetti) bas.bas(0, 0, 0, -34 * Math.abs(Math.sin(an / 130)));
    if (t.r >= T.cok) dolu += dt; const hepsi = !tur || yukler.every((q) => q.durum !== 'yerde'); if (!basili) birakti += dt;
    if (yetti && (basili ? dolu > (hepsi ? .35 : 4) : birakti > (hepsi ? .25 : .9))) { bas.duz(); void bin(); } else if (!basili && !yetti && t.r > denenen && birakti > 1.6) void bin();
  }
  parmak(s, {
    bas(x, y) {
      if (mesgul || s.bitti) return false; if (cekil) { if (Math.hypot(x - top().x, y - top().y + top().r) < top().r + 260) void cikar(); return false; }
      const [bx, bY] = [bas.x, bas.y - BOY / 2]; if (Math.hypot(x - bx, y - bY) < BOY / 2 + 20 || (tur && Math.hypot(x - toplar[0].x, y - toplar[0].y + toplar[0].r) < toplar[0].r)) { void bin(); return false; }
      if (y < 760) return false; basili = true; birakti = 0; hx = x; hy = y; return true;
    },
    sur(x, y) { hx = x; hy = y; },
    kalk() { basili = false; birakti = 0; if (!mesgul) s.cagir(); },
  });
  s.cagir = () => { if (mesgul || s.bitti || basili) return; s.sirayla([cekil ? top().yuk[0].e.el : top().e.el]); };
  /** El topu karda yuvarlar; ikinci turda en yakındaki eşyaya doğru. Sonda Bulut'un ayağına basar. */
  s.elYolu = () => { if (mesgul || s.bitti || basili) return null; const t = top(), cy = t.y - t.r; if (cekil) { const b = t.yuk[0].e; return [[t.x + b.x + 150, t.y + b.y]]; } const q = tur ? yukler.filter((v) => v.durum === 'yerde' && v.ad !== 'bulut').sort((a, b) => Math.hypot(a.x - t.x, a.y - cy) - Math.hypot(b.x - t.x, b.y - cy))[0] : null; return [[t.x, cy], q ? [q.x, q.y] : [t.x < 1500 ? t.x + 800 : t.x - 800, cy]]; };
  s.her(2300, () => { if (mesgul || s.bitti || yetti || cekil) return; const [x, y] = yiginYer(); void kareler(s, 620, (k) => { if (!mesgul && !yetti) yigin(x, y, true, 1 + .04 * Math.sin(k * Math.PI * 4), 1 - .05 * Math.sin(k * Math.PI * 4)); }); });
  s.her(2600, () => { const b = yukler.find((q) => q.ad === 'bulut')!; if (s.bitti || mesgul || b.durum !== 'yerde') return; efekt('horul', 1.2, .45); void kareler(s, 900, (k) => { if (b.durum === 'yerde') b.e.bas(1 + .03 * Math.sin(k * Math.PI), 1 + .05 * Math.sin(k * Math.PI)); }); });
  const t = toplar[0]; [t.x, t.y] = TUR[0].yer; t.z(300 + t.y / 10); t.goster().ciz(); toplar[1].ciz(); toplar[1].goster(false); bas.poz('uzgun'); yukler[3].e.goster(); yigin(EV[0], 1330, true); yaz(); requestAnimationFrame((k) => { once = k; adim(k); });
  /* Dert: baş zıplar, gövdesi olmadığı için yan yatar. */
  return async () => { await s.bekle(250); efekt('hop'); await sicra(EV[0], 1330, 380, 170, true); efekt('pof', 1.2); await kareler(s, 900, (k) => bas.bas(0, 0, 13 * Math.sin(k * Math.PI * 4) * (1 - k))); bas.duz(); void yeni('bt-minik'); void kareler(s, 500, (k) => t.ciz(1 + .16 * yay(k), 1 - .2 * yay(k))).then(() => { if (!mesgul) t.ciz(); }); await s.bekle(350); mesgul = false; yaz(); s.cagir(); };
}
export const karTopu: Tanim = { ad: 'Kar Topu', klasor: 'kartopu', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .7, yan: .5, enAz: [2500, 620], bitisUst: true, kur };
