/** Boya Karıştır · Sahne: 1920×1080 ortak ölçü, ekrana yerleşim, tek kare döngüsü, parçalar. */
import { dikMi } from '../../src/ui/yan-cevir';

const cizimler = import.meta.glob<string>(['../../assets/resim/boya-karistir/*.webp', '../../assets/ortak/dugme/el.webp'], { eager: true, query: '?url', import: 'default' });
export const adlar = (l: Record<string, string>) => Object.fromEntries(Object.entries(l).map(([k, v]) => [k.split('/').pop()!.split('.')[0], v]));
export const resim = adlar(cizimler);

export const oda = document.querySelector<HTMLElement>('#oda')!;
export const sahne = document.querySelector<HTMLElement>('#sahne')!;
const duvar = document.querySelector<HTMLElement>('#duvar')!;
const masa = document.querySelector<HTMLElement>('#masa')!;

let olcek = 1, solPay = 0, ustPay = 0;
/** Dört kâğıt ve sağdaki araçlar tabletin görünür alanında kalmalı. */
const DAR = 1920;
/** Duvarın bittiği, masa çizgisinin başladığı yer. */
const MASA_USTU = 776;
export function yerlestir() {
  // Cihaz dikken "yan çevir" uyarısı üsttedir; oyun altında yatay ölçüsünü korur.
  const W = Math.max(innerWidth, innerHeight), H = Math.min(innerWidth, innerHeight);
  Object.assign(oda.style, { width: W + 'px', height: H + 'px' });
  olcek = Math.min(W / DAR, H / 1080);
  solPay = W / olcek >= 1920 ? (W - 1920 * olcek) / 2 : -(1920 * olcek - W) / 8;
  ustPay = (H - 1080 * olcek) * 0.5;
  sahne.style.transform = `translate(${solPay}px,${ustPay}px) scale(${olcek})`;
  // Köşe düğmeleri dar ekranda (tablet) küçülür, kâğıdın mandalına binmez
  const kisa = Math.min(W, H), kenar = kisa * 0.016;
  oda.style.setProperty('--dugme', Math.max(64, Math.min(118, kisa * 0.132, W - kenar - solPay - 1645 * olcek)) + 'px');
  // Üst şerit duvarı, alt şerit masanın ön kenarını taşır; köşeler bozulmadan araları uzar. Ölçüler ekran pikseline oturur, ek yerinde çizgi kalmaz.
  const tam = (n: number) => Math.round(n * (devicePixelRatio || 1)) / (devicePixelRatio || 1);
  Object.assign(duvar.style, {
    height: tam(ustPay + 960 * olcek) + 'px',
    background: `linear-gradient(#e0d7ef, #e0d7ef) 0 0 / 100% ${tam(ustPay + MASA_USTU * olcek)}px no-repeat border-box`, // ek yerinden masanın rengi sızmaz
    borderImageSource: `url(${resim['fon-ust']})`, borderImageSlice: '20 520 520 520 fill', // resim iki kat çözünürlüktedir
    borderWidth: `${tam(10 * olcek)}px ${tam(260 * olcek)}px ${tam(260 * olcek)}px`,
  });
  Object.assign(masa.style, { height: 120 * olcek + 'px', backgroundImage: `url(${resim['fon-alt']})` });
}
export interface Nokta { x: number; y: number }
export function nokta(e: { clientX: number; clientY: number }): Nokta {
  return { x: (e.clientX - solPay) / olcek, y: (e.clientY - ustPay) / olcek };
}
/** Yatay telefonda sahne çok küçülür: parmakla tutulan eşya büyür, yandaki boş duvardan yer alır. `sol`: sahnenin solunda kalan boşluk, sahne ölçüsünde. */
export const ekran = () => ({ telefon: olcek < 0.46, olcek, sol: Math.max(0, solPay / olcek) });
/** Ekranın sağ kenarı, sahne ölçüsünde (dar tablette 1920'den azdır). */
export const sagKenar = () => (Math.max(innerWidth, innerHeight) - solPay) / olcek;
/** Sahnenin üstünde kalan boşluk (tablette var, telefonda sıfır), sahne ölçüsünde. */
export const ustBosluk = () => ustPay / olcek;

// --- tek döngü: bütün klipler ve hareketler buradan yürür; sayfa arkadayken ve cihaz dikken durur
type Adim = (t: number, dt: number) => void;
const adimlar = new Set<Adim>();
let onceki = 0, saat = 0;
function don(simdi: number) {
  const dt = Math.min(60, simdi - onceki); onceki = simdi;
  requestAnimationFrame(don); // başta istenir: bir adımın hatası oyunu durdurmaz
  if (!document.hidden && !dikMi()) { saat += dt; for (const f of [...adimlar]) try { f(saat, dt); } catch (e) { console.error(e); } }
}
requestAnimationFrame((t) => { onceki = t; don(t); });
export function herKare(f: Adim) { adimlar.add(f); return () => { adimlar.delete(f); }; }
export function bekle(ms: number) {
  return new Promise<void>((tamam) => { let g = 0; const birak = herKare((_, dt) => { if ((g += dt) >= ms) { birak(); tamam(); } }); });
}
export const yumusak = (p: number) => p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
export const cikis = (p: number) => 1 - (1 - p) ** 3;
/** 0→1 ilerleyen hareket. */
export function oynat(ms: number, f: (p: number) => void, egri = yumusak) {
  return new Promise<void>((tamam) => {
    let g = 0; try { f(0); } catch (e) { console.error(e); }
    const birak = herKare((_, dt) => { g += dt; const p = Math.min(1, g / ms); try { f(egri(p)); } finally { if (p >= 1) { birak(); tamam(); } } });
  });
}
export const ara = (a: number, b: number, p: number) => a + (b - a) * p;

/** Bellek daralınca ya da uygulama arkada kalınca tuvaller silinebilir; geri gelince herkes kendini yeniden çizer. */
const tazeleyen = new Set<() => void>(); let tazeleme = 0;
export function tazelenince(f: () => void) { tazeleyen.add(f); return () => { tazeleyen.delete(f); }; }
function tazele() { clearTimeout(tazeleme); tazeleme = window.setTimeout(() => { for (const f of [...tazeleyen]) f(); }, 60); }

document.addEventListener('visibilitychange', () => { if (!document.hidden) tazele(); }); // her tarayıcı silindiğini haber vermez

export const ekranOlcegi = () => olcek * Math.min(3, devicePixelRatio || 1);
export function tuval(w: number, h: number, okunur = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.addEventListener('contextrestored', () => { c.style.display = ''; tazele(); }); c.addEventListener('contextlost', () => { c.style.display = 'none'; }); // tarayıcı, sildiği tuvalin yerine beyaz kutu koyar; görünmesin
  return [c, c.getContext('2d', okunur ? { willReadFrequently: true } : undefined)!] as const;
}
export function gorsel(ad: string, w: number, z: number, x = 0, y = 0) {
  const i = new Image(); i.src = resim[ad]; i.alt = ''; i.draggable = false; i.className = 'sessiz';
  Object.assign(i.style, { width: w + 'px', zIndex: String(z), transform: `translate(${x}px,${y}px)` });
  sahne.append(i); return i;
}

/** Duruş: merkez, ölçek, açı. */
export interface Durus { x: number; y: number; o: number; a: number }
/** Tutulan/basılan parça: kendi biçiminde dokunma hattı, merkezinden taşınır ve döner. */
export class Parca {
  readonly el = document.createElement('button');
  readonly ic = document.createElement('div');
  durus: Durus = { x: 0, y: 0, o: 1, a: 0 };
  private sal = 0; private salNo = 0; private zip = 0; private zipNo = 0;
  /** Parça her yer değiştirdiğinde çağrılır (gölgesi onu izler). */
  izle?: (d: Durus) => void;
  constructor(ad: string, readonly w: number, readonly h: number, z: number, etiket: string, hat?: string, pay = 14, ekle?: (ic: HTMLElement) => void) {
    this.el.type = 'button'; this.el.className = 'parca'; this.el.setAttribute('aria-label', etiket);
    Object.assign(this.el.style, { width: w + 'px', height: h + 'px', zIndex: String(z) });
    if (hat) {
      const i = new Image(); i.src = resim[hat]; i.alt = ''; i.className = 'hat';
      Object.assign(i.style, { left: -pay + 'px', top: -pay + 'px', width: w + 2 * pay + 'px', height: h + 2 * pay + 'px' });
      this.el.append(i);
    }
    this.ic.className = 'ic';
    const i = new Image(); i.src = resim[ad]; i.alt = ''; i.draggable = false; i.style.width = '100%'; this.ic.append(i);
    ekle?.(this.ic);
    this.el.append(this.ic); sahne.append(this.el);
    const birak = () => this.el.classList.remove('basili');
    this.el.addEventListener('pointerdown', () => this.el.classList.add('basili'));
    for (const o of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) this.el.addEventListener(o, birak);
  }
  koy(d: Partial<Durus>) {
    Object.assign(this.durus, d); const { x, y, o, a } = this.durus;
    this.el.style.transform = `translate(${x - this.w / 2}px,${y - this.zip - this.h / 2}px) rotate(${a + this.sal}deg) scale(${o})`; this.izle?.(this.zip ? { ...this.durus, y: y - this.zip } : this.durus);
  }
  /** Yay çizerek yeni duruşa gider. */
  git(h: Partial<Durus>, ms: number, yay = 0) {
    const b = { ...this.durus }, s = { ...b, ...h };
    return oynat(ms, (p) => this.koy({ x: ara(b.x, s.x, p), y: ara(b.y, s.y, p) - Math.sin(p * Math.PI) * yay, o: ara(b.o, s.o, p), a: ara(b.a, s.a, p) }));
  }
  /** "Beni seç": olduğu yerde iki kez zıplar. */
  zipla(yuksek = 74) { const n = ++this.zipNo; return oynat(860, (p) => { if (n !== this.zipNo) return; const q = p < 0.6 ? p / 0.6 : (p - 0.6) / 0.4; this.zip = Math.sin(q * Math.PI) * (p < 0.6 ? yuksek : yuksek * 0.42); this.koy({}); }, (p) => p); }
  /** Sallanma duruştan ayrı tutulur: art arda basınca parça eğik kalmaz. */
  salla() { const n = ++this.salNo; return oynat(420, (p) => { if (n === this.salNo) { this.sal = Math.sin(p * Math.PI * 5) * 9 * (1 - p); this.koy({}); } }, (p) => p); }
  /** Dokunma hattı parlar; `sira` verilirse birkaç parça sırayla yanar, göz gezer. */
  parla(v: boolean, sira = -1) { this.el.classList.toggle('parla', v); this.el.classList.toggle('sirali', v && sira >= 0); this.el.style.setProperty('--sira', String(Math.max(0, sira))); }
  goster(v: boolean) { this.el.classList.toggle('gizli', !v); }
  acik(v: boolean) { this.el.style.pointerEvents = v ? 'auto' : 'none'; }
}
