// Resimde Bul'un canlı sahneleri (23 Aralık): fon ve her eşya ayrı çizim, kadro bir iş yapıyor. Kod yalnız yerleştirir,
// oynatır ve pozları değiştirir. Çizimler assets/alfabe/resimde-bul-3/<harf>/, sahnedeki boyları olcu.json'da.
import golgeResmi from '../../assets/alfabe/resimde-bul-3/ortak/golge.webp';
import olculer from '../../assets/alfabe/resimde-bul-3/olcu.json';
import { efektCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { dersSesSeviyesi } from './oyun-sesi';

const cizimler = import.meta.glob<string>('../../assets/alfabe/resimde-bul-3/*/*.webp', { eager: true, query: '?url', import: 'default' });
const efektler = import.meta.glob<string>('../../assets/alfabe/resimde-bul-3/efekt/*.mp3', { eager: true, query: '?url', import: 'default' });
export const cizimAdresi = (yol: string) => cizimler['../../assets/alfabe/resimde-bul-3/' + yol + '.webp'];
const boylar = olculer as unknown as Record<string, [number, number]>;

export const SAHNE_G = 2720, SAHNE_Y = 1530;
/** Dar ekranda (4:3 tablet) da görünmesi gereken orta bölge. */
const EN_AZ_G = 2040;
type Kare = { x?: number; y?: number; d?: number; o?: number; ox?: number; oy?: number; s?: number; t?: number };

const tampon = new Map<string, Promise<AudioBuffer>>();
function efektAl(ctx: BaseAudioContext, ad: string) {
  let is = tampon.get(ad);
  if (!is) {
    is = fetch(efektler['../../assets/alfabe/resimde-bul-3/efekt/' + ad + '.mp3']).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b));
    is.catch(() => tampon.delete(ad)); tampon.set(ad, is);
  }
  return is;
}
export function sahneEfekti(ad: string, kisik = 1) {
  if (!dersSesSeviyesi('efekt')) return;
  const ctx = sesMotorunuAc(), cikis = efektCikisi();
  if (!ctx || !cikis) return;
  void efektAl(ctx, ad).then(b => {
    const k = ctx.createBufferSource(), g = ctx.createGain();
    k.buffer = b; g.gain.value = .55 * kisik; k.connect(g).connect(cikis); k.start();
  }, () => { /* eksik efekt oyunu durdurmaz */ });
}

/** Sahnedeki bir eşya ya da karakter: ayağının (alt ortasının) yeri x, y; pozları aynı ayak noktasında durur. */
export class Parca {
  readonly el = document.createElement('div');
  readonly govde = document.createElement('div');
  readonly golge?: HTMLImageElement;
  readonly w: number; readonly h: number;
  private pozlar = new Map<string, HTMLImageElement>();
  private sureler: Animation[] = [];
  /** Ayağı çizimin ortasında olmayan pozlar (elinde hortum gibi): çizimin ve gölgenin yana kayması, ene oranla. */
  private kay?: ParcaSecenegi['kay'];
  poz = '';
  constructor(private sahne: CanliSahne, readonly yol: string, public x: number, public y: number, z: number, o: ParcaSecenegi) {
    const adlar = o.pozlar ?? [''], olc = o.olc ?? 1, tam = (p: string) => yol + (p ? '-' + p : '');
    [this.w, this.h] = (boylar[tam(adlar[0])] ?? [200, 200]).map(b => b * olc) as [number, number];
    this.kay = o.kay;
    this.el.className = 'cs-parca'; this.govde.className = 'cs-govde';
    Object.assign(this.el.style, { left: x + 'px', top: y + 'px', zIndex: String(z) });
    if (o.golge) {
      this.golge = new Image(); this.golge.className = 'cs-golge'; this.golge.src = golgeResmi; this.golge.alt = '';
      const g = this.w * o.golge; Object.assign(this.golge.style, { width: g + 'px', height: g * .13 + 'px', left: -g / 2 + 'px', top: -g * .075 + 'px' });
      this.el.append(this.golge);
    }
    for (const p of adlar) {
      const r = new Image(), [w, h] = (boylar[tam(p)] ?? [200, 200]).map(b => b * olc);
      r.src = cizimAdresi(tam(p)) ?? ''; r.alt = ''; r.draggable = false; r.className = 'cs-resim';
      Object.assign(r.style, { width: w + 'px', height: h + 'px', left: -w / 2 + (o.kay?.[p]?.cizim ?? 0) * this.w + 'px', top: -h + 'px' });
      this.pozlar.set(p, r); this.govde.append(r); sahne.bekle(r);
    }
    this.el.append(this.govde); sahne.el.append(this.el);
    this.pozla(adlar[0]);
    if (o.gizli) this.goster(false);
  }
  pozla(p: string) {
    this.poz = p; for (const [ad, r] of this.pozlar) r.classList.toggle('cs-yok', ad !== p);
    if (this.golge) this.golge.style.marginLeft = (this.kay?.[p]?.golge ?? 0) * this.w + 'px';
    return this;
  }
  goster(acik: boolean) { this.el.classList.toggle('cs-yok', !acik); return this; }
  katman(z: number) { this.el.style.zIndex = String(z); return this; }
  /** Kareler ayak noktasına göre: x, y kayma, d derece, s ölçek, ox/oy en/boy ezilmesi, o saydamlık, t zaman (0–1). */
  oyna(kareler: Kare[], sure: number, ek: KeyframeAnimationOptions = {}) {
    const k = kareler.map(({ x = 0, y = 0, d = 0, s = 1, ox = 1, oy = 1, o, t }) => ({
      transform: `translate(${x}px,${y}px) rotate(${d}deg) scale(${s * ox},${s * oy})`, ...(o === undefined ? {} : { opacity: o }), ...(t === undefined ? {} : { offset: t }) }));
    const zaman = { duration: this.sahne.sakin ? 1 : sure, easing: 'ease-in-out', ...ek }, a = this.govde.animate(k, zaman);
    this.sureler.push(a);
    // Gölge yerde kalır: eşyayla yana gider, eşya yükseldikçe küçülür.
    if (this.golge && kareler.some(({ x, y }) => x || y)) this.sureler.push(this.golge.animate(kareler.map(({ x = 0, y = 0, t }) => ({
      transform: `translateX(${x}px) scale(${Math.max(.45, 1 - Math.max(0, -y) / 900)})`, ...(t === undefined ? {} : { offset: t }) })), zaman));
    return this.sahne.bitince(a);
  }
  /** Sürekli iş (sünger sürme, itme, nefes): sakin kipte durur. */
  dongu(kareler: Kare[], sure: number) { if (!this.sahne.sakin) void this.oyna(kareler, sure, { iterations: Infinity }); return this; }
  dur() { this.sureler.forEach(a => a.cancel()); this.sureler = []; return this; }
  /** Dönme ve ezilmenin merkezi (yüzde). */
  merkez(x: number, y: number) { this.govde.style.transformOrigin = `${(x - .5) * this.w}px ${(y - 1) * this.h}px`; return this; }
  /** Eşyanın şu anki yeri yeni ev olur. */
  tasi(x: number, y: number) { this.x = x; this.y = y; Object.assign(this.el.style, { left: x + 'px', top: y + 'px' }); return this; }
}
export interface ParcaSecenegi { pozlar?: string[]; olc?: number; golge?: number; gizli?: boolean; kay?: Record<string, { cizim?: number; golge?: number }> }

export class CanliSahne {
  readonly el = document.createElement('div');
  readonly fon = new Image();
  readonly sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  yasiyor = true; oran = 1; sol = 0; ust = 0;
  private bekleyen: HTMLImageElement[] = [];
  private saatler = new Set<number>();
  private gozcu: ResizeObserver;
  constructor(readonly pencere: HTMLElement, readonly klasor: string, private ustPay: number) {
    this.el.className = 'cs-sahne';
    this.fon.className = 'cs-fon'; this.fon.src = cizimAdresi(klasor + '/fon') ?? ''; this.fon.alt = ''; this.fon.draggable = false;
    this.el.append(this.fon); pencere.append(this.el); this.bekle(this.fon);
    this.gozcu = new ResizeObserver(() => this.yerlestir()); this.gozcu.observe(pencere); this.yerlestir();
  }
  parca(ad: string, x: number, y: number, z: number, o: ParcaSecenegi = {}) { return new Parca(this, this.klasor + '/' + ad, x, y, z, o); }
  bekle(r: HTMLImageElement) { this.bekleyen.push(r); }
  async hazir() { await Promise.all(this.bekleyen.map(r => r.decode().catch(() => {}))); this.bekleyen = []; }
  /** Sahne ekranı kaplar; dik ya da kare ekranda orta bölge tam görünür, gök ve zemin düz renkle uzar. */
  yerlestir() {
    const { clientWidth: G, clientHeight: Y } = this.pencere;
    if (!G || !Y) return;
    const o = Math.min(Math.max(G / SAHNE_G, Y / SAHNE_Y), Math.max(G / EN_AZ_G, G / SAHNE_G)), kalan = Y - SAHNE_Y * o;
    this.oran = o; this.sol = (G - SAHNE_G * o) / 2; this.ust = kalan * (kalan < 0 ? this.ustPay : .62);
    this.el.style.transform = `translate(${this.sol}px,${this.ust}px) scale(${o})`;
  }
  /** Çizimin birimi → pencere pikseli. */
  ekranda(x: number, y: number): [number, number] { return [x * this.oran + this.sol, y * this.oran + this.ust]; }
  sonra(ms: number, is: () => void) { const n = window.setTimeout(() => { this.saatler.delete(n); if (this.yasiyor) is(); }, this.sakin ? Math.min(ms, 60) : ms); this.saatler.add(n); }
  dur(ms: number) { return new Promise<void>(r => this.sonra(ms, r)); }
  /** Animasyon bitince çözülür; sahne kapandıysa ya da iptal edildiyse zincir orada kalır. */
  bitince(a: Animation) { return new Promise<void>(r => a.finished.then(() => { if (this.yasiyor) r(); }, () => {})); }
  kapat() { this.yasiyor = false; this.saatler.forEach(clearTimeout); this.saatler.clear(); this.gozcu.disconnect(); this.el.getAnimations({ subtree: true }).forEach(a => a.cancel()); this.el.remove(); }
}
