/**
 * "Şşş, Lokum Uyuyor!" sahnesi: 4800×1500 birimlik tek geniş oda (sol yarısı kanepe, sağ yarısı beşik) ve işin
 * olduğu yere yumuşakça yaklaşan kamera. Bütün yerler oda birimiyle yazılır; ekran boyu yalnız kamerada bilinir.
 */
import { h, sure } from '../../src/ui/dom';

export const ODA = { en: 4800, boy: 1500 };

const CIZIMLER = import.meta.glob<string>('../../assets/macera/uyku/*.webp', { eager: true, query: '?url', import: 'default' });
export const adres = (ad: string) => CIZIMLER[`../../assets/macera/uyku/${ad}.webp`] ?? '';

const cozulen = new Map<string, Promise<void>>();
/** Poz değişince boş kare görünmesin: çizimler sırası gelmeden çözülür */
export function cizimleriHazirla(adlar: string[]): Promise<void> {
  return Promise.all(
    adlar.map((ad) => {
      const u = adres(ad);
      let p = cozulen.get(u);
      if (!p) {
        const r = new Image();
        r.src = u;
        p = r.decode().catch(() => void cozulen.delete(u));
        cozulen.set(u, p);
      }
      return p;
    }),
  ).then(() => undefined);
}

export interface Alan { l: number; r: number; u: number; a: number }

/** Görünen yükseklik ve orta nokta; rAF ile yumuşak geçer */
export class Kamera {
  private x = 0;
  private y = 0;
  private boy = ODA.boy;
  private hedef: Alan = { l: 0, r: 1600, u: 400, a: 1460 };
  private raf = 0;
  private bitir: (() => void) | null = null;
  constructor(private el: HTMLElement, private dunya: HTMLElement) {}

  /** Alanı ekrana sığdıran yer. Dik ekranda enine sığmıyorsa yanlardan taşar, odanın üstü boş kalmaz. */
  private hesapla(a: Alan) {
    const W = this.el.clientWidth || innerWidth;
    const H = this.el.clientHeight || innerHeight;
    // üstte geri düğmesi ile alt yazının payı
    const ust = Math.min(92, H * 0.2);
    const enCok = H > W * 1.3 ? ODA.boy * 1.45 : ODA.boy;
    let s = Math.min(W / (a.r - a.l), (H - ust) / (a.a - a.u));
    s = Math.max(s, H / enCok);
    const boy = H / s;
    const en = W / s;
    const alt = Math.min(ODA.boy, a.a);
    const x = en >= ODA.en ? ODA.en / 2 : Math.max(en / 2, Math.min(ODA.en - en / 2, (a.l + a.r) / 2));
    const y = Math.max(alt - boy / 2, Math.min(boy / 2, ODA.boy - boy / 2));
    return { x, y: Math.min(y, ODA.boy - boy / 2), boy };
  }

  private uygula() {
    const W = this.el.clientWidth || innerWidth;
    const H = this.el.clientHeight || innerHeight;
    const s = H / this.boy;
    this.dunya.style.transform = `translate(${(W / 2 - this.x * s).toFixed(2)}px, ${(H / 2 - this.y * s).toFixed(2)}px) scale(${s.toFixed(5)})`;
  }

  git(a: Alan, ms = 1100): Promise<void> {
    this.hedef = a;
    cancelAnimationFrame(this.raf);
    this.bitir?.();
    this.bitir = null;
    const son = this.hesapla(a);
    const n = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : sure(ms);
    if (n < 30) {
      Object.assign(this, son);
      this.uygula();
      return Promise.resolve();
    }
    const ilk = { x: this.x, y: this.y, boy: this.boy };
    return new Promise((coz) => {
      this.bitir = coz;
      this.dunya.style.willChange = 'transform';
      const bas = performance.now();
      const adim = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - bas) / n));
        const e = p * p * p * (p * (6 * p - 15) + 10);
        this.x = ilk.x + (son.x - ilk.x) * e;
        this.y = ilk.y + (son.y - ilk.y) * e;
        this.boy = ilk.boy * Math.pow(son.boy / ilk.boy, e);
        this.uygula();
        if (p < 1) this.raf = requestAnimationFrame(adim);
        else {
          this.dunya.style.willChange = '';
          this.bitir = null;
          coz();
        }
      };
      this.raf = requestAnimationFrame(adim);
    });
  }

  /** Ekran dönünce aynı yere yeniden bakılır */
  yenile() {
    void this.git(this.hedef, 0);
  }
  kapat() {
    cancelAnimationFrame(this.raf);
    this.bitir?.();
  }
}

/** Yer: orta x, ayakların bastığı alt çizgi, ilk pozun boyu */
export interface Yer { x: number; alt: number; boy: number; z?: number }

/** Poz adı → çizimin eni, boyu ve ayağın altındaki boşluk (hepsi aynı ölçekte) */
export type Tuval = Record<string, readonly [number, number, number?]>;

/**
 * Aynı karakterin bütün pozları üst üste hazır durur, yalnız biri görünür; hepsi aynı ölçekte ve aynı ayak
 * ortasında olduğu için poz değişince boy oynamaz. Poz tablosu: ad → tuval ölçüsü (aynı ölçü birimiyle).
 */
export class Cizim {
  readonly el: HTMLElement;
  readonly ic: HTMLElement;
  poz = '';
  private resimler = new Map<string, HTMLImageElement>();
  private tuval: Tuval;
  yer: Yer;

  constructor(ad: string, alt: string, tuval: Tuval, yer: Yer) {
    this.tuval = tuval;
    this.yer = yer;
    const adlar = Object.keys(tuval);
    const [en0, boy0] = tuval[adlar[0]];
    this.ic = h('div.eg-cizim-ic');
    this.el = h('div.eg-cizim', { 'data-ege': ad, role: 'img', 'aria-label': alt }, this.ic);
    for (const [poz, [en, boy, bosluk = 0]] of Object.entries(tuval)) {
      const r = h('img', { src: adres(poz), alt: '', draggable: 'false' }) as HTMLImageElement;
      r.style.width = `${(en / en0) * 100}%`;
      r.style.height = `${(boy / boy0) * 100}%`;
      r.style.bottom = `${(-bosluk / boy0) * 100}%`;
      this.resimler.set(poz, r);
      this.ic.append(r);
    }
    this.koy(yer);
    this.goster(adlar[0]);
  }

  koy(y: Yer) {
    this.yer = y;
    const [en, boy] = this.tuval[Object.keys(this.tuval)[0]];
    const w = (y.boy * en) / boy;
    Object.assign(this.el.style, { left: `${y.x - w / 2}px`, top: `${y.alt - y.boy}px`, width: `${w}px`, height: `${y.boy}px` });
    if (y.z !== undefined) this.el.style.zIndex = String(y.z);
  }

  hazir(poz: string) {
    const resim = this.resimler.get(poz);
    return !!resim?.naturalWidth && resim.complete;
  }

  /** gecis > 0: beden de değişiyorsa iki çizim birbirinin içinde erir */
  goster(poz: string, gecis = 0) {
    const yeni = this.resimler.get(poz);
    if (!yeni || poz === this.poz) return;
    const eski = this.resimler.get(this.poz);
    this.poz = poz;
    this.el.dataset.poz = poz;
    const ms = sure(gecis);
    this.resimler.forEach((r) => {
      r.getAnimations().forEach((a) => a.cancel());
      r.classList.toggle('acik', r === yeni);
      r.style.zIndex = '';
    });
    if (!eski || ms < 30) return;
    eski.style.zIndex = '1';
    eski.animate([{ visibility: 'visible', opacity: 1 }, { visibility: 'visible', opacity: 0 }], { duration: ms, easing: 'ease-in-out' }).onfinish = () => (eski.style.zIndex = '');
  }

  /** Yürüyerek ya da kayarak yeni yerine gider */
  async git(x: number, ms: number) {
    const dx = this.yer.x - x;
    this.yer = { ...this.yer, x };
    this.koy(this.yer);
    await this.el.animate([{ translate: `${dx}px 0` }, { translate: '0 0' }], { duration: sure(ms), easing: 'linear' }).finished.catch(() => undefined);
  }

  /** Poz değişirken çöker, yeni pozda yaylanıp oturur: iki çizim üst üste erimez */
  async cokerek(poz: string) {
    const coktu = 'scale(1.025,.93)';
    await this.ic.animate([{ transform: 'none' }, { transform: coktu }], { duration: sure(120), easing: 'ease-in' }).finished.catch(() => undefined);
    this.goster(poz);
    this.ic.animate([{ transform: coktu }, { transform: 'scale(.985,1.03)', offset: 0.45 }, { transform: 'scale(1.008,.992)', offset: 0.75 }, { transform: 'none' }], { duration: sure(420), easing: 'ease-out' });
  }

  /** Ekranın altından fırlayıp yerine konar (gir) ya da aşağı saklanır */
  async saklan(gir: boolean, ms = 420, gec = 0) {
    const asagi = `0 ${ODA.boy * 0.75}px`;
    this.el.style.translate = asagi;
    const kare = gir
      ? [{ translate: asagi }, { translate: '0 -70px', offset: 0.6 }, { translate: '0 0' }]
      : [{ translate: '0 0' }, { translate: '0 -60px', offset: 0.3 }, { translate: asagi }];
    await this.el.animate(kare, { duration: sure(ms), delay: sure(gec), easing: gir ? 'ease-out' : 'ease-in', fill: 'backwards' }).finished.catch(() => undefined);
    if (gir) this.el.style.translate = '';
  }

  /** Küçük canlı tepkiler (gövdenin altı sabit) */
  oynat(ad: 'zipla' | 'gul' | 'hayir' | 'titre' | 'esne', ms = 600) {
    const k: Record<typeof ad, Keyframe[]> = {
      zipla: [{ transform: 'none' }, { transform: 'scale(1.04,.95)', offset: 0.2 }, { transform: 'translateY(-6%) scale(.97,1.04)', offset: 0.5 }, { transform: 'scale(1.03,.97)', offset: 0.8 }, { transform: 'none' }],
      gul: [0, 1, 0, 1, 0, 1, 0].map((v) => ({ transform: v ? 'translateY(-1.6%) scale(.99,1.02)' : 'scale(1.012,.985)' })),
      hayir: [0, -1, 1, -1, 1, 0].map((v) => ({ transform: `translateX(${v * 1.6}%) rotate(${v * 1.6}deg)` })),
      titre: [0, 1, -1, 1, -1, 1, -1, 0].map((v) => ({ transform: `translateX(${v * 0.8}%)` })),
      esne: [{ transform: 'none' }, { transform: 'scale(.975,1.035)', offset: 0.45 }, { transform: 'scale(1.02,.98)', offset: 0.8 }, { transform: 'none' }],
    };
    return this.ic.animate(k[ad], { duration: sure(ms), easing: 'ease-in-out' });
  }

  /** Çizimin içindeki bir noktanın oda yeri (0..1) */
  nokta(px: number, py: number): [number, number] {
    const [en, boy] = this.tuval[Object.keys(this.tuval)[0]];
    const w = (this.yer.boy * en) / boy;
    return [this.yer.x - w / 2 + w * px, this.yer.alt - this.yer.boy + this.yer.boy * py];
  }
}

/** Tek çizimlik eşya: orta noktasından yerleşir (Surukle ve tasi ile aynı --x/--y/--w düzeni) */
export function esya(ad: string, resim: string, x: number, y: number, w: number, z = 8, alt = ''): HTMLElement {
  const el = h('div.eg-nesne', { 'data-ege': ad }, h('img.eg-resim', { src: resim, alt, draggable: 'false' }));
  el.style.cssText = `--x:${x};--y:${y};--w:${w};z-index:${z}`;
  return el;
}

/** Bir noktanın ya da dikdörtgenin dokunma ve bırakma yeri (görünmez) */
export function bolge(ad: string, l: number, u: number, w: number, b: number): HTMLElement {
  const el = h('div.eg-bolge', { 'data-ege': ad });
  el.style.cssText = `left:${l}px;top:${u}px;width:${w}px;height:${b}px`;
  return el;
}
