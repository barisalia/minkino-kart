/** Kâğıttan çıkan canlılar: kurbağa zıplar, bulut süzülür, salyangoz masada iz bırakır. Hepsi çocuğun yaptığı renktedir. */
import { Paket, type KlipAdi } from './paket';
import { ara, bekle, ekranOlcegi, gorsel, herKare, oynat, sahne, tazelenince, tuval, yumusak, type Nokta } from './sahne';
import { css, kalinlik, renklendir, type Doku, type Rgb } from './kase';
import { KARELER, type KareBilgisi, type KareliAd } from './canli-kareleri';
import { Hat } from './hat';

const paketler = new Map<KareliAd, Paket>();
const paketi = (ad: KareliAd) => { let p = paketler.get(ad); if (!p) paketler.set(ad, p = new Paket(ad as KlipAdi, 12)); return p; };
/** Paketi indirir, ilk karelerini çözer: çocuk boyarken yapılır, canlanınca beklenmez. */
export async function canliYukle(ad: KareliAd) { const p = paketi(ad); while (!p.indi) await p.yukle(); await Promise.all([0, 1, 2, 3].map((i) => p.iste(KARELER[ad]!.bekle[0] + i))); }

/** Canlının kâğıttaki ilk karesinin çizgisi, gözünün akıyla: kâğıt ölçüsünde (760×870), bir buçuk kat keskin. */
export async function cizgiKati(ad: KareliAd) { const p = paketi(ad), { merkez: [mx, my], bekle: [i], kagit: { x, y, w } } = KARELER[ad]!; await p.iste(i); const v = p.al(i); if (!v) return; const [c, g] = tuval(1140, 1305), o = w / p.w; g.scale(1.5, 1.5); g.imageSmoothingQuality = 'high'; g.drawImage(v[1], x - mx * o, y - my * o, p.w * o, p.h * o); return c; }

/** Çocuğun boyasının canlının kendi tuvali ölçüsündeki renkleri; önden hazırlanır, canlı uyanırken beklenmez. */
const dokular = new WeakMap<HTMLCanvasElement, Doku>();
function dokusu(ad: KareliAd, c: HTMLCanvasElement) {
  let d = dokular.get(c); if (d) return d; const { w, h } = paketi(ad), { merkez: [mx, my], kagit: k } = KARELER[ad]!, o = w / k.w, [, g] = tuval(w, h, true); g.imageSmoothingQuality = 'high'; g.drawImage(c, mx - k.x * o, my - k.y * o, c.width * o, c.height * o);
  dokular.set(c, d = { w, h, renk: new Uint32Array(g.getImageData(0, 0, w, h).data.buffer), acik: [] }); return d;
}
/** Canlı uyanmadan önce boyasını hazırlar, renklendirme hesabını ayrı karelerde ısıtır; ekranda bir şey değişmez. */
export async function canliIsit(ad: KareliAd, c: HTMLCanvasElement) {
  const d = dokusu(ad, c), p = paketi(ad); await bekle(0); const [, g] = tuval(p.w, p.h, true), r = [[255, 255, 255], [255, 255, 255], [255, 255, 255]] as const;
  for (const doku of [undefined, { ...d, acik: [true, true, true] }, { ...d, acik: [true, true, true] }]) { const v = p.al(KARELER[ad]!.bekle[0]); if (!v) return; renklendir(g, v, r, p.w, p.h, 0, doku); await bekle(0); }
}

export class Canli {
  readonly el: HTMLCanvasElement;
  protected readonly ctx: CanvasRenderingContext2D;
  protected readonly p: Paket;
  protected readonly k: KareBilgisi;
  protected i: number; private cizili = -1; private g = 0; private mola = 900; private klip?: readonly [number, number, number]; private tekrarla = false; private bitti?: () => void; private an?: { i: number; f: () => void }; private kal = false;
  private readonly birak: () => void; readonly hat: Hat;
  x = 0; y = 0; w = 0; a = 0; yon = 1; mesgul = false; sakin = false; /** Şaşırınca bir an büyür. */ kat = 1; private oda = false;
  /** Çocuğun boyası: üç kanaldan hangileri düz renk yerine onunla dolar. */
  private doku?: Doku; private dokuKaynak?: HTMLCanvasElement;
  constructor(readonly ad: KareliAd, private renk: readonly Rgb[], z = 14, private readonly okunur = true) { // `okunur`: rengi nokta nokta hesaplanan canlının tuvali işlemcide durur
    this.p = paketi(ad); this.k = KARELER[ad]!; this.i = this.k.bekle[0];
    [this.el, this.ctx] = tuval(this.p.w, this.p.h, okunur); this.el.className = 'sessiz'; this.el.style.zIndex = String(z);
    sahne.append(this.el); this.hat = new Hat(this.el, this.p.w, this.p.h); this.ciz(this.i); const d = herKare((_, dt) => this.adim(dt)), t = tazelenince(() => { this.cizili = -1; }); this.birak = () => { d(); t(); };
  }
  private ciz(i: number) {
    const v = this.p.al(i); if (!v) return false; this.i = i; if (i === this.cizili) return true; const ilk = this.cizili < 0; this.cizili = i; this.bekleyen = false; if (this.doku) this.doku.sabit = this.k.kirp?.includes(i);
    if (!ilk && this.okunur && this.hat.acik) this.arkada(v); else { this.resmet(v); this.hat.ciz(this.olcek || undefined); } return true;
  }
  /** Dokunma hattı yanarken renk hesabı arkadaki tuvalde yapılır; kare ve hattı bir sonraki karede birlikte görünür, iki iş aynı kareye binmez. */
  private arka?: ReturnType<typeof tuval>; private bekleyen = false;
  private arkada(v: ImageBitmap[]) {
    const { width: w, height: h } = this.el; if (!this.arka) this.arka = tuval(w, h, true); const [c, g] = this.arka; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; g.imageSmoothingQuality = 'high'; }
    renklendir(g, v, this.renk, w, h, (kalinlik(7, this.olcek) * w) / this.p.w, this.doku); this.bekleyen = true;
  }
  private arkadanAl() { this.bekleyen = false; const { width: w, height: h } = this.el; this.ctx.clearRect(0, 0, w, h); this.ctx.drawImage(this.arka![0], 0, 0); this.hat.ciz(this.olcek || undefined); }
  protected resmet(v: ImageBitmap[]) { renklendir(this.ctx, v, this.renk, this.el.width, this.el.height, (kalinlik(7, this.olcek) * this.el.width) / this.p.w, this.doku); }
  /** Gövdesi çocuğun kâğıda sürdüğü boyayla dolar (`c`: kâğıt ölçüsünde); `acik`: hangi kanallar. Boya, canlının kıpırdayan her parçasıyla birlikte gider. */
  dokula(c: HTMLCanvasElement | undefined, acik: readonly boolean[]) {
    if (!c || !acik.some(Boolean)) { this.doku = undefined; return this.yenile(); }
    if (this.dokuKaynak !== c) { this.dokuKaynak = c; this.doku = { ...dokusu(this.ad, c), acik: [...acik] }; }
    else if (this.doku) { if (this.doku.acik.join() === acik.join()) return; /* aynı boya baştan çizilmez */ this.doku.acik = [...acik]; } this.yenile();
  }
  protected yenile() { this.cizili = -1; this.ciz(this.i); }
  /** Odaya yerleşti: tuvali ekrandaki boyuna iner, daha seyrek kıpırdar (oda kalabalıklaşınca oyun ağırlaşmaz). */
  odada() {
    if (this.oda) return; this.oda = true; const o = Math.min(1, (this.w * ekranOlcegi() * 1.1) / this.p.w); Object.assign(this.el.style, { width: this.p.w + 'px', height: this.p.h + 'px' });
    const kes = herKare(() => { if (!this.p.al(this.i)) return; kes(); this.el.width = Math.round(this.p.w * o); this.el.height = Math.round(this.p.h * o); this.ctx.imageSmoothingQuality = 'high'; this.cizili = -1; this.ciz(this.i); });
  }
  private adim(dt: number) {
    if (this.el.style.visibility === 'hidden') { void this.p.iste(this.i); return; } // kâğıt boyanırken gizlidir, boşuna çizilmez
    if (this.bekleyen) this.arkadanAl(); if (this.cizili < 0) this.ciz(this.i);
    const [bas, son, hiz] = this.klip ?? ((this.sakin && this.k.sakin) || this.k.bekle); this.g += dt; if (this.g < 1000 / hiz) return;
    if (!this.klip && this.mola > 0) { this.mola -= dt; return; } // dururken arada bir nefes alır, gözünü kırpar
    let n = this.i + 1; if (this.k.atla?.includes(n)) n++;
    if (n > son) {
      if (this.klip && !this.tekrarla) { // bekleme karesi çizilene kadar yeniden dener; söz ancak ondan sonra çözülür
        if (!this.kal && !this.ciz(this.k.bekle[0])) return;
        const b = this.bitti; this.bitti = undefined; if (this.kal) this.kare(son); else this.klip = undefined; this.g = 0; b?.(); return;
      }
      n = bas; if (!this.klip) this.mola = this.oda ? 4000 + Math.random() * 6000 : 900 + Math.random() * 2200;
    }
    if (!this.ciz(n)) return; // kare henüz çözülmediyse bekler, atlamaz
    if (this.an && n >= this.an.i) { const { f } = this.an; this.an = undefined; f(); }
    this.g = Math.min(25, this.g - 1000 / hiz); const don = this.klip && !this.tekrarla ? this.k.bekle[0] : bas; for (let j = 1; j < 5; j++) void this.p.iste(n + j > son ? don + (n + j - son - 1) : n + j);
  }
  /** Klibi bir kez oynatır; bitince çözülür. `an`: o kare çizildiği anda çağrılır. `kal`: beklemeye dönmez, son karesinde durur. */
  oynatKlip(k: readonly [number, number, number], an?: { i: number; f: () => void }, kal = false) { return new Promise<void>((t) => { this.bitti?.(); this.an = an; this.kal = kal; this.klip = k; this.tekrarla = false; this.bitti = t; this.i = k[0] - 1; this.g = 1e3; for (let j = 0; j < 5; j++) void this.p.iste(k[0] + j); }); }
  dongu(k?: readonly [number, number, number]) { this.bitti?.(); this.bitti = undefined; this.klip = k; this.tekrarla = !!k; if (k) { this.i = k[0] - 1; this.g = 1e3; } else this.mola = 200; }
  /** Kareyi hareketin ilerleyişine bağlar (zıplamada ayaklar yere göre). */
  kare(i: number) { void this.p.iste(i + 1); void this.p.iste(i + 2); this.klip = [i, i, 1]; this.tekrarla = true; this.ciz(i); }

  /** Masadaki gölgesi: havadayken de masada kalır, yükseldikçe küçülür. `zemin`: altındaki masanın yeri; `yerde` 0 iken (burunda, kâğıtta) gölge masaya düşmez. */
  private golge?: HTMLImageElement; zemin?: number; yerde = 1;
  golgeli(v: boolean, z = 5) { if (!v) { this.golge?.remove(); this.golge = undefined; } else if (!this.golge) { this.golge = gorsel('golge', 467, z); this.golgeKoy(); } }
  private golgeKoy() { const g = this.golge; if (!g) return; const z = this.zemin ?? this.y, o = (this.w * 0.86 * this.yerde * Math.max(0.3, 1 - Math.max(0, z - this.y) / 520)) / 455; g.style.transform = `translate(${this.x - 233.5}px,${z - 64.5}px) scale(${o})`; }

  koy(x: number, y: number, w = this.w, a = this.a) {
    this.x = x; this.y = y; this.w = w; this.a = a; const [mx, my] = this.k.merkez, o = (w * this.kat) / this.p.w;
    this.el.style.transformOrigin = '0 0'; const t = this.el.style.transform = `translate(${x}px,${y}px) rotate(${a}deg) scale(${o * this.yon},${o}) translate(${-mx}px,${-my}px)`; this.hat.koy(t, o); this.golgeKoy();
  }
  /** Düz ya da yumuşak yol. */
  git(h: Nokta & { w?: number; a?: number }, ms: number, egri = yumusak, sallan = 0) {
    const x = this.x, y = this.y, w = this.w, a = this.a;
    return oynat(ms, (p) => this.koy(ara(x, h.x, p), ara(y, h.y, p) + Math.sin(p * Math.PI * 4) * sallan * (1 - p), ara(w, h.w ?? w, p), ara(a, h.a ?? a, p)), egri);
  }
  /** Zıplar: çömelir, havada yay çizer, konar. Kareler hareketle birlikte ilerler. `havada`: masaya değil, bir şeyin üstüne konar. `cabuk`: çocuğun parmağına yetişir; çömelme ve doğrulma kısalır. Değdiği anda `kondu` çağrılır. */
  async zipla(h: () => Nokta & { w?: number; havada?: boolean }, yay: number, ms = 620, { cabuk = false, firla = false, kondu = () => {} } = {}) {
    const [comel, hava, kon, son] = this.k.zipla!; if (!firla) await oynat(cabuk ? 170 : 360, (p) => this.kare(Math.round(ara(comel, hava - 1, p))), (p) => p);
    const { x, y, w, yerde } = this, z = this.zemin ?? y;
    await oynat(ms, (p) => { const n = h(), v = n.havada ? 0 : 1; this.zemin = v ? ara(z, n.y, p) : z; this.yerde = ara(yerde, v, v ? Math.min(1, p * 1.6) : p); this.kare(Math.round(ara(hava, kon - 1, p))); this.koy(ara(x, n.x, p), ara(y, n.y, p) - 4 * yay * p * (1 - p), ara(w, n.w ?? w, p)); }, (p) => p); if (this.yerde) this.zemin = undefined;
    kondu(); await oynat(cabuk ? 260 : 420, (p) => this.kare(Math.round(ara(kon, son, p))), (p) => p); this.dongu();
  }
  get olcek() { return this.w / this.p.w; }
  boyan(r: readonly Rgb[]) { const d = this.doku; if (d) d.acik = d.acik.map((v, i) => v && css(r[i]) === css(this.renk[i])); const ayni = r.every((v, i) => css(v) === css(this.renk[i])); this.renk = r; if (!ayni) this.yenile(); } // yeni boya değen parça düz renge döner
  goster(v: boolean) { this.el.style.visibility = v ? '' : 'hidden'; }
  /** Kâğıdın üstünde uyanır: hemen nefes alır, gözünü kırpar. */
  kipir() { this.mola = 0; if (this.sakin && this.k.sakin) this.i = this.k.sakin[0] - 1; }
  /** Bu kadar kıpırdamadan bekler: üstünden resmi kalkarken çizgisi çift görünmez. */
  dursun(ms: number) { this.mola = ms; }
  one(z: number) { this.el.style.zIndex = String(z); this.hat.one(String(z)); }
  sil() { this.birak(); this.golgeli(false); this.hat.sil(); this.el.remove(); }
}
