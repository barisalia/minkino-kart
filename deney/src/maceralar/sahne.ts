import { efekt, type EfektAdi } from '../ceren/ses';
import { adres } from './gorseller';
const resimler = new Map<string, HTMLImageElement>();
const boyaliKagit = new Map<string, HTMLCanvasElement>();
const boyaliSivi = new Map<string, HTMLCanvasElement>();
const sutBoyasi = new Map<string, HTMLCanvasElement>();
type Katman = HTMLImageElement | HTMLCanvasElement;
const kucultmeler = new WeakMap<Katman, Map<number, HTMLCanvasElement>>();

/** İnce konturu korumak için küçük ekranda gereken çözünürlüğü bir kez süz. */
function cizimKaynagi(im: Katman, pikselEni: number): Katman {
  const en = im instanceof HTMLCanvasElement ? im.width : im.naturalWidth;
  const boy = im instanceof HTMLCanvasElement ? im.height : im.naturalHeight;
  const oran = en / Math.max(1, pikselEni);
  if (oran < 2.5) return im;
  const kademe = Math.floor(Math.log2(oran / 1.2));
  let olcekler = kucultmeler.get(im);
  if (!olcekler) kucultmeler.set(im, (olcekler = new Map()));
  const hazir = olcekler.get(kademe);
  if (hazir) return hazir;
  const kopya = document.createElement('canvas');
  kopya.width = Math.max(1, Math.round(en / 2 ** kademe));
  kopya.height = Math.max(1, Math.round(boy / 2 ** kademe));
  const ctx = kopya.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, 0, 0, kopya.width, kopya.height);
  olcekler.set(kademe, kopya);
  return kopya;
}
export function cizimleriBirak() {
  resimler.clear();
  boyaliKagit.clear();
  boyaliSivi.clear();
  sutBoyasi.clear();
}
function resim(ad: string) {
  let im = resimler.get(ad);
  if (!im && adres(ad)) {
    im = new Image();
    im.src = adres(ad);
    resimler.set(ad, im);
  }
  return im;
}
export function cizimleriHazirla(adlar: readonly string[]) {
  return Promise.all(
    adlar.map((ad) => {
      const im = resim(ad);
      return im && !im.complete ? im.decode().catch(() => {}) : undefined;
    })
  );
}

export type Nokta = { x: number; y: number };
export const sinir = (v: number, a = 0, b = 1) => Math.max(a, Math.min(v, b));
export const renkler = ['#f54f55', '#ff9c38', '#f9de42', '#5cc967', '#46bcea', '#7966cd'];
export type Ciz = (s: Sahne) => void;
interface TasinanGorunum {
  sonucSonrasi?: boolean;
  aci?: number;
  resim?: string;
  dururken?: { ad: string; en: number; boy: number };
  ekCiz?: (p: Nokta) => void;
  digerHedef?: { id: string; ad: string; nokta: Nokta; yerlesti: (nokta: Nokta) => void };
  secilinceHalka?: boolean;
  kabulElipsi?: { x: number; y: number; rx: number; ry: number };
}
export interface Temas {
  id: string;
  ad: string;
  x: number;
  y: number;
  w: number;
  h: number;
  sec?: () => void;
  bas?: (p: Nokta) => void;
  kay?: (p: Nokta, ilk: Nokta) => void;
  birak?: (p: Nokta, ilk: Nokta) => void;
  ipucu?: boolean;
  sonucSonrasi?: boolean;
}
export class Sahne {
  readonly ctx: CanvasRenderingContext2D;
  readonly azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  zaman = 0;
  dt = 0;
  private raf = 0;
  private son = 0;
  private ipucuGosterildi = false;
  private onizlemeCizimi?: Ciz;
  readonly yasam = new AbortController();
  readonly tamamlandi = new AbortController();
  /** Ceren yeniden konuşmadan önce açık üfleme dinlemesini sonlandırır. */
  mikrofonuBirak?: () => void;
  private dugmeler = new Map<string, HTMLButtonElement>();
  private odakBekliyor?: string;
  private alanlar = new Map<string, Temas>();
  private etkin: { id: string; no: number; ilk: Nokta; guncel: Nokta } | null = null;
  bitti = false;
  constructor(
    private canvas: HTMLCanvasElement,
    private katman: HTMLElement,
    private sonuc: () => void,
    readonly onizleme = false,
    readonly anlat: (ses: string) => void = () => {}
  ) {
    this.ctx = canvas.getContext('2d')!;
    const boyutlandir = () => {
      const cssEn = canvas.getBoundingClientRect().width;
      const en = Math.max(1, Math.min(1672, Math.round(cssEn * (devicePixelRatio || 1))));
      const boy = Math.round((en * 9) / 16);
      if (canvas.width === en && canvas.height === boy) return;
      canvas.width = en;
      canvas.height = boy;
      this.ctx.imageSmoothingQuality = 'high';
      this.ctx.setTransform(en / 1000, 0, 0, boy / 562.5, 0, 0);
      if (this.onizlemeCizimi) void this.duranKare(this.onizlemeCizimi);
    };
    boyutlandir();
    const gozlem = new ResizeObserver(boyutlandir);
    gozlem.observe(canvas);
    this.yasam.signal.addEventListener('abort', () => gozlem.disconnect(), { once: true });
  }
  oynat(ciz: Ciz) {
    const kare = (t: number) => {
      this.dt = this.son ? Math.min((t - this.son) / 1000, 0.07) : 0;
      this.son = t;
      this.zaman += this.dt;
      this.ctx.clearRect(0, 0, 1000, 563);
      this.alanlar.clear();
      this.ipucuGosterildi = false;
      this.ipucuYolu = undefined;
      ciz(this);
      for (const [id, b] of this.dugmeler)
        if (!this.alanlar.has(id) && this.etkin?.id !== id) {
          if (document.activeElement === b && b.matches(':focus-visible')) this.odakBekliyor ??= '';
          b.remove();
          this.dugmeler.delete(id);
        }
      if (this.odakBekliyor !== undefined && !this.bitti) {
        const hedef = this.odakBekliyor
          ? this.dugmeler.get(this.odakBekliyor)
          : this.katman.querySelector<HTMLButtonElement>('button');
        if (hedef) {
          if (document.activeElement === document.body || this.katman.contains(document.activeElement))
            hedef.focus({ preventScroll: true });
          this.odakBekliyor = undefined;
        }
      }
      if (!this.yasam.signal.aborted) this.raf = requestAnimationFrame(kare);
    };
    this.raf = requestAnimationFrame(kare);
  }
  /** İlk çizim o poza özel resimleri keşfeder. Yavaş depolamada boş kalanları da aynı poza yerleştir. */
  async duranKare(ciz: Ciz) {
    this.onizlemeCizimi = ciz;
    ciz(this);
    const bekleyen = [...resimler.values()].filter((im) => !im.complete);
    if (!bekleyen.length) return;
    await Promise.allSettled(bekleyen.map((im) => im.decode()));
    if (this.yasam.signal.aborted) return;
    this.ctx.clearRect(0, 0, 1000, 563);
    ciz(this);
  }
  ses(ad: EfektAdi) {
    efekt(ad, 0.65);
  }
  basili(id: string) {
    return this.etkin?.id === id;
  }
  bitir() {
    if (!this.bitti) {
      this.bitti = true;
      this.tamamlandi.abort();
      this.sonuc();
    }
  }
  kapat() {
    this.yasam.abort();
    this.tamamlandi.abort();
    cancelAnimationFrame(this.raf);
    this.katman.replaceChildren();
    this.etkin = null;
  }
  ciz(ad: string, x: number, y: number, w: number, h = w, aci = 0, alfa = 1) {
    const im = resim(ad);
    if (!im?.complete || !im.naturalWidth) return;
    const z = Math.min(w / im.naturalWidth, h / im.naturalHeight);
    const iw = im.naturalWidth * z,
      ih = im.naturalHeight * z;
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(aci);
    c.globalAlpha = sinir(alfa);
    c.drawImage(cizimKaynagi(im, (iw * this.canvas.width) / 1000), -iw / 2, -ih / 2, iw, ih);
    c.restore();
  }
  /** Beyaz çizilmiş sıvıyı (damla, akıntı, tane) istenen renge boyar; koyu konturu koyu kalır. */
  private boyali(im: HTMLImageElement, ad: string, renk: string, pikselEni: number) {
    const kaynak = cizimKaynagi(im, pikselEni);
    const en = kaynak instanceof HTMLCanvasElement ? kaynak.width : kaynak.naturalWidth;
    const boy = kaynak instanceof HTMLCanvasElement ? kaynak.height : kaynak.naturalHeight;
    const anahtar = ad + renk + en;
    let kat = boyaliSivi.get(anahtar);
    if (kat) return kat;
    // rengi yavaş yavaş dönen sıvı (mor lahana) belleği doldurmasın
    if (boyaliSivi.size > 60) boyaliSivi.clear();
    kat = document.createElement('canvas');
    kat.width = en;
    kat.height = boy;
    const k = kat.getContext('2d')!;
    k.drawImage(kaynak, 0, 0);
    k.globalCompositeOperation = 'multiply';
    k.fillStyle = renk;
    k.fillRect(0, 0, en, boy);
    k.globalCompositeOperation = 'destination-in';
    k.drawImage(kaynak, 0, 0);
    boyaliSivi.set(anahtar, kat);
    return kat;
  }
  /** Boyanmış çizimi verilen kutuya esneterek koyar. */
  renkli(ad: string, renk: string, x: number, y: number, w: number, h: number, alfa = 1, aci = 0) {
    const im = resim(ad);
    if (!im?.complete || !im.naturalWidth || w <= 0 || h <= 0) return;
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(aci);
    c.globalAlpha *= sinir(alfa);
    c.drawImage(this.boyali(im, ad, renk, (w * this.canvas.width) / 1000), -w / 2, -h / 2, w, h);
    c.restore();
  }
  /**
   * Kırmızı çizilmiş süt boyasını istenen renge çevirir: düz kırmızı renge, koyu kenarı aynı rengin
   * koyusuna gider, beyaz süt yolu beyaz kalır. Çağrıda bir çizim hazırlar; hazırladıysa true döner.
   */
  boyaHazirla(adlar: readonly string[], renk: string) {
    for (const ad of adlar) {
      const im = resim(ad);
      if (sutBoyasi.has(ad + renk) || !im?.complete || !im.naturalWidth) continue;
      const kat = document.createElement('canvas');
      kat.width = kat.height = 320;
      const k = kat.getContext('2d', { willReadFrequently: true })!;
      k.imageSmoothingQuality = 'high';
      k.drawImage(im, 0, 0, 320, 320);
      const veri = k.getImageData(0, 0, 320, 320),
        v = veri.data;
      const ton = [1, 3, 5].map((n) => parseInt(renk.slice(n, n + 2), 16));
      const sut = [255, 253, 247];
      for (let i = 0; i < v.length; i += 4) {
        if (!v[i + 3]) continue;
        const beyaz = sinir((v[i + 1] - 56) / 197),
          koyu = beyaz ? 0 : sinir((226 - v[i]) / 28);
        for (let n = 0; n < 3; n++) v[i + n] = ton[n] * (1 - 0.16 * koyu) * (1 - beyaz) + sut[n] * beyaz;
      }
      k.putImageData(veri, 0, 0);
      sutBoyasi.set(ad + renk, kat);
      return true;
    }
    return false;
  }
  /** Hazırlanmış süt boyasını o anki yere (dönüş ve basıklık ctx'te) koyar. */
  boya(ad: string, renk: string, en: number, alfa: number) {
    const kat = sutBoyasi.get(ad + renk);
    if (!kat || alfa <= 0) return;
    this.ctx.globalAlpha = alfa;
    this.ctx.drawImage(kat, -en / 2, -en / 2, en, en);
  }
  damla(x: number, y: number, en: number, renk: string, alfa = 1) {
    this.renkli('damla-ak', renk, x, y, en, en * 1.33, alfa);
  }
  tane(x: number, y: number, en: number, renk: string, alfa = 1, aci = 0) {
    this.renkli('tane-ak', renk, x, y, en, en, alfa, aci);
  }
  /** Ağzı geniş, altı dar kapta duran sıvı: gövde ust çizgisinden aşağıda görünür, üstüne yüzü oturur. */
  sivi(x: number, ust: number, taban: number, doluUst: number, yari: number, yuzeyYari: number, renk: string) {
    const c = this.ctx,
      kat = (taban - doluUst) / 650;
    c.save();
    c.beginPath();
    c.rect(x - yari * 1.3, ust, yari * 2.6, taban - ust + 4);
    c.clip();
    this.renkli('sivi-ak', renk, x, doluUst + 320 * kat, (yari * 600) / 270, 720 * kat);
    c.restore();
    this.renkli('yuzey-ak', renk, x, ust, (yuzeyYari * 600) / 294, yuzeyYari * 0.26);
  }
  /** Düz çizilmiş şeridi (hortum, ip, ışın) yol boyunca kıvırır. uc: çizimin iki ucunda esnemeden kalan pay (boyunun katı). */
  serit(ad: string, yol: readonly (readonly number[])[], en: number, uc = 1, renk = '') {
    const im = resim(ad);
    if (!im?.complete || !im.naturalWidth) return;
    const kat = im.naturalHeight / en;
    const pikselEni = (im.naturalWidth / kat) * (this.canvas.width / 1000);
    const kaynak = renk ? this.boyali(im, ad, renk, pikselEni) : cizimKaynagi(im, pikselEni);
    const oran = (kaynak instanceof HTMLCanvasElement ? kaynak.width : kaynak.naturalWidth) / im.naturalWidth;
    const boylar = [0];
    for (let i = 1; i < yol.length; i++)
      boylar.push(boylar[i - 1] + Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]));
    const L = boylar[boylar.length - 1];
    if (L < 1) return;
    const pay = Math.min(uc * en, L / 2),
      ucK = uc * im.naturalHeight,
      govde = im.naturalWidth - 2 * ucK;
    const u = (d: number) =>
      d < pay ? d * kat : d > L - pay ? im.naturalWidth - (L - d) * kat : ucK + ((d - pay) / Math.max(0.01, L - 2 * pay)) * govde;
    const c = this.ctx;
    for (let i = 1; i < yol.length; i++) {
      const [ax, ay] = yol[i - 1],
        [bx, by] = yol[i];
      const boy = boylar[i] - boylar[i - 1];
      if (boy < 0.01) continue;
      const son = i === yol.length - 1 ? 0 : 0.6; // dirsekte dilimler arasında boşluk kalmasın
      const u0 = u(boylar[i - 1]),
        u1 = u(boylar[i]);
      c.save();
      c.translate(ax, ay);
      c.rotate(Math.atan2(by - ay, bx - ax));
      c.drawImage(kaynak, u0 * oran, 0, Math.max(0.5, (u1 - u0) * oran), im.naturalHeight * oran, 0, -en / 2, boy + son, en);
      c.restore();
    }
  }
  /** Üçüncü derece eğri üstünde noktalar (hortum yolu). */
  egri(p: readonly (readonly number[])[], n = 26) {
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        k = 1 - t;
      const w = [k * k * k, 3 * k * k * t, 3 * k * t * t, t * t * t];
      return [0, 1].map((e) => p.reduce((top, q, j) => top + q[e] * w[j], 0));
    });
  }
  /** Bant çizimini iki kenar arasına yelpaze gibi açar. */
  yelpaze(ad: string, sol: readonly [number, number, number], sag: readonly [number, number, number], alfa = 1) {
    const im = resim(ad);
    if (!im?.complete || !im.naturalWidth) return;
    const [x0, u0, a0] = sol,
      [x1, u1, a1] = sag;
    const c = this.ctx,
      n = Math.max(1, Math.round((x1 - x0) * 1.5)),
      adim = (x1 - x0) / n;
    c.save();
    c.globalAlpha *= alfa;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        ust = u0 + (u1 - u0) * t,
        alt = a0 + (a1 - a0) * t;
      if (alt - ust < 0.2) continue;
      c.drawImage(im, (i / n) * im.naturalWidth, 0, im.naturalWidth / n, im.naturalHeight, x0 + i * adim, ust, adim + (i < n - 1 && alfa === 1 ? 0.35 : 0), alt - ust);
    }
    c.restore();
  }
  /** Ay'ın Dünya'dan görülen hâli: f = 1 dolunay, 0 yarım, eksi hilal. sagdan: aydınlık yan sağda. */
  ay(x: number, y: number, r: number, f: number, sagdan = false, alfa = 1) {
    this.ciz('ay', x, y, 2 * r, 2 * r, 0, alfa);
    if (f > 0.995) return;
    const c = this.ctx;
    c.save();
    c.beginPath();
    c.rect(x - (sagdan ? 1.1 * r : 0), y - 1.1 * r, 1.1 * r, 2.2 * r);
    if (f < 0) {
      c.moveTo(x - f * r, y);
      c.ellipse(x, y, -f * r, r, 0, 0, Math.PI * 2);
    }
    c.clip();
    if (f > 0) {
      // büyüyen ay: karanlık, yarımın içinden aydınlık elips kadar geri çekilir
      c.beginPath();
      c.rect(x - 1.1 * r, y - 1.1 * r, 2.2 * r, 2.2 * r);
      c.moveTo(x + f * r, y);
      c.ellipse(x, y, f * r, r, 0, 0, Math.PI * 2);
      c.clip('evenodd');
    }
    this.ciz('ay-karanlik', x, y, 2 * r, 2 * r, 0, alfa);
    c.restore();
  }
  /** Ağzı geniş, altı dar camın içine, iki yan konturun arasına sıvı doldurur. */
  bardak(x: number, y: number, h: number, renk: string, oran: number) {
    if (oran > 0) {
      const r = h * 0.266,
        taban = y + h * 0.412,
        ust = taban - h * 0.8 * sinir(oran);
      this.sivi(x, ust, taban + h * 0.034, taban - h * 0.8, h * 0.336, r + h * 0.065 * oran, renk);
    }
    this.ciz('bardak', x, y, h * 0.75, h);
  }
  islananKagit(x: number, y: number, pay: number, sagdan: boolean) {
    const im = resim('havlu');
    if (!im?.complete || !im.naturalWidth) return;
    const renk = sagdan ? '#89cbed' : '#f2d471';
    let kat = boyaliKagit.get(renk);
    if (!kat) {
      kat = document.createElement('canvas');
      kat.width = im.naturalWidth;
      kat.height = im.naturalHeight;
      const k = kat.getContext('2d')!;
      k.drawImage(im, 0, 0);
      k.globalCompositeOperation = 'multiply';
      k.fillStyle = renk;
      k.fillRect(0, 0, kat.width, kat.height);
      k.globalCompositeOperation = 'destination-in';
      k.drawImage(im, 0, 0);
      boyaliKagit.set(renk, kat);
    }
    const boy = 120,
      en = 145,
      sol = x - en / 2;
    const k = this.ctx;
    const pikselEni = (en * this.canvas.width) / 1000;
    k.drawImage(cizimKaynagi(im, pikselEni), sol, y - boy / 2, en, boy);
    k.save();
    // Islak kenar ilk bacaktan yukarı, kıvrım boyunca karşıya, son bacaktan aşağı yürür.
    const bas = y - boy / 2,
      ayak = en * 0.21;
    const giris = sagdan ? sol + en - ayak : sol;
    const cikis = sagdan ? sol : sol + en - ayak;
    const yukari = sinir(pay / 0.34),
      ust = sinir((pay - 0.34) / 0.32);
    const asagi = sinir((pay - 0.66) / 0.34);
    k.beginPath();
    k.rect(giris, bas + boy * (1 - yukari), ayak, boy * yukari);
    const orta = en - 2 * ayak;
    k.rect(sol + ayak + (sagdan ? orta * (1 - ust) : 0), bas, orta * ust, boy);
    k.rect(cikis, bas, ayak, boy * asagi);
    k.clip();
    k.drawImage(cizimKaynagi(kat, pikselEni), sol, y - boy / 2, en, boy);
    k.restore();
  }
  /** Dokunulacak yer: çizilmiş beyaz ve pembe halka, usulca büyüyüp küçülür. */
  halka(x: number, y: number, r: number) {
    if (this.onizleme) return;
    const boy = 2.2 * r * (this.azHareket ? 1 : 1 + 0.05 * Math.sin(this.zaman * 4.2));
    this.ciz('hedef-halka', x, y, boy, boy);
  }
  private ucan: { id: string; bas: number } | null = null;
  /** Bu karede yapılacak hareketin başı ve sonu; eli bekleyen çocuğa main.ts gösterir (ortak el). */
  private ipucuYolu?: [Nokta, Nokta];
  hareketIpucu(bas: Nokta, son: Nokta) {
    if (!this.ipucuGosterildi) this.ipucuYolu = [bas, son];
    this.ipucuGosterildi = true;
  }
  private readonly elUclari = [0, 1].map(() => {
    const e = document.createElement('i');
    e.style.cssText = 'position:absolute;width:2px;height:2px;pointer-events:none';
    return e;
  });
  /** Elin gideceği yer: sahnenin bildirdiği hareket; yoksa ipuçlu hedefe dokunuş. */
  elYeri() {
    if (this.onizleme || this.bitti || this.etkin || this.ucan) return null;
    if (!this.ipucuYolu) {
      const id = [...this.alanlar.values()].find((a) => a.ipucu)?.id ?? this.alanlar.keys().next().value;
      return id ? { nereden: this.dugmeler.get(id) } : null;
    }
    this.elUclari.forEach((e, n) => {
      e.style.left = this.ipucuYolu![n].x / 10 + '%';
      e.style.top = this.ipucuYolu![n].y / 5.625 + '%';
      if (!e.isConnected) this.katman.append(e);
    });
    return { nereden: this.elUclari[0], nereye: this.elUclari[1] };
  }
  hedef(a: Temas) {
    if (this.onizleme || (this.bitti && !a.sonucSonrasi)) return;
    this.alanlar.set(a.id, a);
    let b = this.dugmeler.get(a.id);
    if (!b) {
      b = document.createElement('button');
      b.type = 'button';
      b.className = 'ma-hedef';
      b.dataset.hedef = a.id;
      const konum = (e: PointerEvent) => {
        const r = this.canvas.getBoundingClientRect();
        return { x: ((e.clientX - r.left) * 1000) / r.width, y: ((e.clientY - r.top) * 562.5) / r.height };
      };
      b.onpointerdown = (e) => {
        if (this.etkin || e.button !== 0) return;
        this.odakBekliyor = undefined;
        e.preventDefault();
        const p = konum(e);
        this.etkin = { id: a.id, no: e.pointerId, ilk: p, guncel: p };
        b!.setPointerCapture(e.pointerId);
        this.alanlar.get(a.id)?.bas?.(p);
      };
      b.onpointermove = (e) => {
        const h = this.etkin;
        if (!h || h.no !== e.pointerId) return;
        h.guncel = konum(e);
        this.alanlar.get(h.id)?.kay?.(h.guncel, h.ilk);
      };
      b.onpointerup = (e) => {
        const h = this.etkin;
        if (!h || h.no !== e.pointerId) return;
        const t = this.alanlar.get(h.id);
        this.etkin = null;
        const p = konum(e);
        if (t?.birak) t.birak(p, h.ilk);
        else if (Math.hypot(p.x - h.ilk.x, p.y - h.ilk.y) < 42) t?.sec?.();
      };
      b.onpointercancel = b.onlostpointercapture = (e) => {
        if (this.etkin?.no === e.pointerId) this.etkin = null;
      };
      b.onclick = (e) => {
        if (e.detail === 0) {
          this.alanlar.get(a.id)?.sec?.();
        }
      };
      this.dugmeler.set(a.id, b);
      this.katman.append(b);
    }
    if (b.getAttribute('aria-label') !== a.ad) b.setAttribute('aria-label', a.ad);
    b.classList.toggle('ma-vurgu', a.ipucu === true);
    const kutu = [a.x, a.y, a.w, a.h].join('/');
    if (b.dataset.kutu !== kutu) {
      b.dataset.kutu = kutu;
      Object.assign(b.style, {
        left: (a.x - a.w / 2) / 10 + '%',
        top: (a.y - a.h / 2) / 5.625 + '%',
        width: a.w / 10 + '%',
        height: a.h / 5.625 + '%',
      });
    }
  }
  /** Çocuk nesneyi taşıyabilir ya da önce nesneye, sonra yuvasına dokunabilir. */
  tasi(
    id: string,
    ad: string,
    src: Nokta,
    dst: Nokta,
    w: number,
    h: number,
    yerlesti: (nokta: Nokta) => void,
    secim: { id: string },
    r = 60,
    gorunum: TasinanGorunum = {}
  ) {
    const tasiniyor = this.etkin?.id === id;
    // Dokunulan nesne yerine kendisi gider; ikinci dokunuş gerekmez.
    const yolu = this.ucan?.id === id ? sinir((this.zaman - this.ucan.bas) / 0.42) : 0;
    const p = tasiniyor ? this.etkin!.guncel
      : yolu ? { x: src.x + (dst.x - src.x) * yolu, y: src.y + (dst.y - src.y) * yolu - Math.sin(yolu * Math.PI) * 34 } : src;
    const sabit = tasiniyor ? undefined : gorunum.dururken;
    if (!gorunum.secilinceHalka || secim.id === id) this.halka(dst.x, dst.y, r * 0.7);
    const diger = gorunum.digerHedef;
    if (diger) this.halka(diger.nokta.x, diger.nokta.y, r * 0.7);
    this.ciz(
      sabit?.ad ?? gorunum.resim ?? id,
      p.x,
      p.y,
      sabit?.en ?? w,
      sabit?.boy ?? h,
      tasiniyor ? 0 : (gorunum.aci ?? 0)
    );
    gorunum.ekCiz?.(p);
    if (!secim.id || secim.id === id) {
      const ikinci = diger && Math.floor(this.zaman / 5.2) % 2;
      this.hareketIpucu(src, ikinci ? diger.nokta : dst);
    }
    const kur = () => {
      secim.id = id;
      this.ses('tik');
    };
    const koy = (tamam: (nokta: Nokta) => void, nokta: Nokta) => {
      secim.id = '';
      this.ucan = null;
      this.ses('cit');
      tamam(nokta);
    };
    if (yolu >= 1) {
      this.ucan = null;
      koy(yerlesti, dst);
      return;
    }
    const yuzey = gorunum.kabulElipsi;
    const yuzeyeBirak = yuzey ? (p: Nokta) => {
      if (Math.hypot((p.x - yuzey.x) / yuzey.rx, (p.y - yuzey.y) / yuzey.ry) <= 1) koy(yerlesti, p);
    } : undefined;
    this.hedef({
      id,
      ad,
      sonucSonrasi: gorunum.sonucSonrasi,
      x: src.x,
      y: src.y,
      w: Math.max(w, 96),
      h: Math.max(h, 90),
      bas: kur,
      sec: () => {
        kur();
        if (diger) this.odakBekliyor = 'hedef-' + id;
        else if (this.ucan?.id !== id) this.ucan = { id, bas: this.zaman };
      },
      birak: (q, ilk) => {
        // Kısa dokunuş: nesne sıradaki yerine kendisi gider (iki hedeflide de; çocuk sürükleyerek ötekini seçebilir).
        if (Math.hypot(q.x - ilk.x, q.y - ilk.y) < 12 && this.ucan?.id !== id) this.ucan = { id, bas: this.zaman };
        else if (yuzeyeBirak) yuzeyeBirak(q);
        else if (Math.hypot(q.x - dst.x, q.y - dst.y) < r) koy(yerlesti, q);
        else if (diger && Math.hypot(q.x - diger.nokta.x, q.y - diger.nokta.y) < r) koy(diger.yerlesti, q);
      },
    });
    if (secim.id === id) {
      this.hedef({
        id: 'hedef-' + id,
        sonucSonrasi: gorunum.sonucSonrasi,
        ad: ad + ' için hedef',
        x: yuzey?.x ?? dst.x,
        y: yuzey?.y ?? dst.y,
        w: yuzey ? yuzey.rx * 2 : r * 2,
        h: yuzey ? yuzey.ry * 2 : r * 2,
        ipucu: true,
        sec: () => koy(yerlesti, dst),
        birak: yuzeyeBirak,
      });
    }
    if (secim.id === id && diger)
      this.hedef({
        id: 'hedef-' + id + '-' + diger.id,
        ad: diger.ad,
        sonucSonrasi: gorunum.sonucSonrasi,
        x: diger.nokta.x,
        y: diger.nokta.y,
        w: r * 2,
        h: r * 2,
        ipucu: true,
        sec: () => koy(diger.yerlesti, diger.nokta),
        birak: yuzeyeBirak,
      });
  }
}
