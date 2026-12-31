/**
 * Bölümlerin iki kahramanı: Mino ve Kino. Görünen her şey çizilmiş karedir (assets/macera14, assets/macera/salincak);
 * kod yalnız doğru kareyi doğru anda gösterir ve bütün gövdeyi esnetip taşır.
 *
 * Yüzler: dur, kirp (göz kırpma), konus, uzgun, sasir, sevinc, sik (gözler sımsıkı) ve bazı özel kareler. Aynı yüz dört
 * ayrı görünümde var: giyimli, fularsız kuru, ıslak, pofuduk. Kareler ilk kurulumda çözülür: değişimde boş ya da yarım
 * kare görünmez.
 *
 * Çamur, köpük, buz, köpük sakal gibi ekler çizimin kendi koordinatlarında, üstteki SVG katmanına konan resimlerdir
 * (SVG yalnız yerleştirme için; içinde çizilmiş şekil yok, dokunma çemberleri görünmez).
 */
import type { Tepki } from '../../src/mino/mino';
import { diziKes, diziOynat } from './poz-dizisi';
import { h, sure, TEST_MODU } from '../../src/ui/dom';
import type { Bolum, BolgeId, KisiAdi } from './banyo-mantik';

export const AZ_HAREKET = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, sure(ms)));

/** Çizim kutuları (x, y, en, boy): bölge ve ek koordinatları buna göre; ikisinin oranı aynı */
const MINO_KUTU: [number, number, number, number] = [344, 140, 1360, 1790];
const KINO_KUTU: [number, number, number, number] = [370, 110, 1410, 1856];

interface BolgeTanim {
  x: number;
  y: number;
  r: number;
}
/** Vücut bölümleri (çizim koordinatı): dokunma, çamur ve köpük aynı noktaya bağlı */
const MINO_BOLGE: Partial<Record<Bolum, BolgeTanim>> = {
  kulak: { x: 680, y: 315, r: 110 },
  kafa: { x: 1030, y: 430, r: 150 },
  gobek: { x: 985, y: 1340, r: 115 },
  pati: { x: 690, y: 1440, r: 88 },
  kuyruk: { x: 1440, y: 1150, r: 110 },
};
const KINO_BOLGE: Partial<Record<Bolum, BolgeTanim>> = {
  kulak: { x: 630, y: 655, r: 120 },
  kafa: { x: 1030, y: 390, r: 150 },
  burun: { x: 1075, y: 672, r: 82 },
  gobek: { x: 1075, y: 1270, r: 105 },
  sirt: { x: 1160, y: 1410, r: 80 },
  kuyruk: { x: 1460, y: 1510, r: 90 },
};
/** Boyun (fular buraya takılır), çizim koordinatı */
const BOYUN: Record<KisiAdi, [number, number]> = { mino: [1010, 1075], kino: [1075, 985] };

const NS = 'http://www.w3.org/2000/svg';
function svgEl<K extends keyof SVGElementTagNameMap>(ad: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, ad);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

// ---------------------------------------------------------------- kareler
const macera14 = import.meta.glob<string>('../../assets/macera14/*.webp', { eager: true, query: '?url', import: 'default' });
const salincak = import.meta.glob<string>('../../assets/macera/salincak/{mino,kino}-{sallan,kaydirak}*.webp', { eager: true, query: '?url', import: 'default' });
const kinoAdim = import.meta.glob<string>('../../assets/hazirlik/kres/kino-sola-yuru-yesil-*.webp', { eager: true, query: '?url', import: 'default' });
const doktor = import.meta.glob<string>('../../assets/doktor/vaka/{kopurme-?,su-damla-?,parilti-?}.webp', { eager: true, query: '?url', import: 'default' });
/** assets/macera14 içindeki bir çizimin adresi */
export const kare = (ad: string): string => macera14[`../../assets/macera14/${ad}.webp`] ?? '';
const doktorCizim = (ad: string): string => doktor[`../../assets/doktor/vaka/${ad}.webp`] ?? '';
const sallanan = (ad: string): string => salincak[`../../assets/macera/salincak/${ad}.webp`] ?? '';

/** Çözülmüş kareler bellekte tutulur: ilk yürüyüşte, ilk şaşkınlıkta kare geç gelip karakter kaybolmaz */
const cozulen = new Map<string, { im: HTMLImageElement; hazir: Promise<void> }>();
function coz(u: string): Promise<void> {
  if (!u) return Promise.resolve();
  let k = cozulen.get(u);
  if (!k) {
    const im = new Image();
    im.src = u;
    k = { im, hazir: im.decode().catch(() => undefined) };
    cozulen.set(u, k);
  }
  return k.hazir;
}

export type Yuz = 'dur' | 'kirp' | 'konus' | 'uzgun' | 'sasir' | 'sevinc' | 'sik' | 'kararsiz' | 'zorlanma' | 'ozel';
/** Kararın görünümü: üstünde fular (giyimli), fularsız kuru, ıslak, pofuduk; salıncakta oturan ayrı takım */
type Hal = 'giyimli' | 'kuru' | 'islak' | 'pofuduk' | Takim;
/** Ayakta olmayan görünüşler: salıncakta, kaydırakta, yerde bağdaş kurmuş */
type Takim = 'sallan' | 'kaydirak' | 'otur';
type KareTablosu = Partial<Record<Yuz, string>> & { dur: string };

const KARELER: Record<KisiAdi, Record<Hal, KareTablosu>> = {
  mino: {
    giyimli: { dur: 'mino0', kirp: 'mino1', konus: 'mino2', uzgun: 'mino3', sasir: 'mino4', sevinc: 'mino5', sik: 'mino1', kararsiz: 'kararsiz', zorlanma: 'zorlanma' },
    kuru: { dur: 'minobath0', kirp: 'minobath1', konus: 'minobath-konus', uzgun: 'minobath-uzgun', sasir: 'minobath-sasir', sevinc: 'minobath-sevinc', sik: 'minobath1', kararsiz: 'minobath-uzgun', zorlanma: 'minobath-uzgun' },
    islak: { dur: 'minobath-islak', kirp: 'minobath-islak-kirp', konus: 'minobath2', uzgun: 'minobath3', sasir: 'minobath3', sevinc: 'minobath-gul', sik: 'minobath4' },
    pofuduk: { dur: 'minobath5' },
    sallan: { dur: 'mino-sallan', kirp: 'mino-sallan-kirp', konus: 'mino-sallan-konus', sasir: 'mino-sallan-sasir', uzgun: 'mino-sallan-sasir', sevinc: 'mino-sallan-sevinc', sik: 'mino-sallan-kirp', kararsiz: 'mino-sallan-sasir', ozel: 'mino-sallan-pofuduk' },
    kaydirak: { dur: 'mino-sallan' },
    otur: { dur: 'mino-otur', kirp: 'mino-otur-kirp', konus: 'mino-otur-konus', sevinc: 'mino-otur-konus', sik: 'mino-otur-kirp' },
  },
  kino: {
    giyimli: { dur: 'kino0', kirp: 'kino1', konus: 'kino2', uzgun: 'kino3', sasir: 'kino4', sevinc: 'kino5', sik: 'kino1' },
    kuru: { dur: 'kinobath0', kirp: 'kinobath1', konus: 'kinobath-konus', sasir: 'kinobath-sasir', sevinc: 'kinobath-sevinc', sik: 'kinobath1' },
    islak: { dur: 'kinobath-islak', kirp: 'kinobath-islak-kirp', konus: 'kinobath2', uzgun: 'kinobath3', sasir: 'kinobath3', sevinc: 'kinobath2', sik: 'kinobath4' },
    pofuduk: { dur: 'kinobath5' },
    sallan: { dur: 'kino-sallan', kirp: 'kino-sallan-kirp', konus: 'kino-sallan-konus', sasir: 'kino-sallan-sasir', uzgun: 'kino-sallan-sasir', sevinc: 'kino-sallan-sevinc', sik: 'kino-sallan-kirp', ozel: 'kino-sallan-fular' },
    kaydirak: { dur: 'kino-kaydirak' },
    otur: { dur: 'kino-otur', konus: 'kino-otur-konus', sevinc: 'kino-otur-sevinc' },
  },
};
/** Yürüyüş kareleri: her karenin bitişi (ms) → bir adım döngüsündeki payı */
const MINO_ADIM = [115, 205, 320, 400, 510, 600];
const KINO_ADIM = [95, 165, 230, 325, 420, 490, 555, 650];
/** Bir yürüyüş döngüsünde alınan yol (karakter eni cinsinden): patiler yerde kaymaz */
const DONGU_YOLU: Record<KisiAdi, number> = { mino: 0.95, kino: 1.05 };
/** Konuşurken ağız: açık / kapalı süreleri (ms); düzenli tekrar etmesin diye eşit değil */
const AGIZ_RITMI = [140, 90, 180, 110, 120, 160, 90, 130, 210, 100, 130, 120];
const AGIZ_TOPLAM = AGIZ_RITMI.reduce((a, b) => a + b, 0);
function agizAcik(gecen: number) {
  let t = gecen % AGIZ_TOPLAM;
  for (let i = 0; i < AGIZ_RITMI.length; i++) {
    t -= AGIZ_RITMI[i];
    if (t < 0) return i % 2 === 0;
  }
  return true;
}

// ---------------------------------------------------------------- hareketler
export type KinoHareket = 'silkelen' | 'ulu' | 'titre' | 'tekme' | 'coskulu' | 'yuz' | 'kulakDik' | 'ic' | 'dinle' | 'bak' | 'dans' | 'sevin';
export type KinoIfade = 'heyecan' | 'sicak' | 'titreme' | 'keyif' | 'uluma' | 'uzgun' | 'saskin';

/** Kino'nun hareketinin yüzü */
const HAREKET_YUZU: Record<KinoHareket, Yuz> = {
  silkelen: 'sik',
  ulu: 'konus',
  titre: 'uzgun',
  tekme: 'sevinc',
  coskulu: 'sevinc',
  yuz: 'sevinc',
  kulakDik: 'sasir',
  ic: 'konus',
  dinle: 'dur',
  bak: 'sasir',
  dans: 'sevinc',
  sevin: 'sevinc',
};
const IFADE_YUZU: Record<KinoIfade, Yuz> = { heyecan: 'sevinc', sicak: 'sevinc', titreme: 'uzgun', keyif: 'sevinc', uluma: 'konus', uzgun: 'uzgun', saskin: 'sasir' };
const TEPKI_YUZU: Partial<Record<Tepki, Yuz>> = { sasir: 'sasir', hayir: 'uzgun', zorlan: 'zorlanma', sersem: 'kararsiz', kararsiz: 'kararsiz', mir: 'kirp', hapsu: 'sik', esne: 'kirp', uzat: 'kirp' };

const kf = (transform: string, offset?: number): Keyframe => (offset === undefined ? { transform } : { transform, offset });
/** Bütün gövdenin hareketi (kök: ayakların altı). Döner: tek döngünün kareleri ve süresi */
function govdeHareketi(ad: string, yon = 1): { k: Keyframe[]; ms: number; egri?: string } | null {
  switch (ad) {
    case 'silkelen':
      return { k: [kf('rotate(0deg)'), kf('translateX(3%) rotate(7deg)', 0.25), kf('translateX(-3%) rotate(-7deg)', 0.75), kf('rotate(0deg)')], ms: 170, egri: 'linear' };
    case 'titre':
      return { k: [kf('translateX(0)'), kf('translateX(1.1%) rotate(0.5deg)', 0.25), kf('translateX(-1.1%) rotate(-0.5deg)', 0.75), kf('translateX(0)')], ms: 110, egri: 'linear' };
    case 'tekme':
    case 'gidik':
      return { k: [kf('none'), kf('translateY(-3%) rotate(-3deg)', 0.25), kf('scale(1.04, 0.96)', 0.5), kf('translateY(-3%) rotate(3deg)', 0.75), kf('none')], ms: 400 };
    case 'coskulu':
      return { k: [kf('scale(1.05, 0.95)'), kf('translateY(-5%) scale(0.98, 1.03) rotate(-3deg)', 0.25), kf('scale(1.05, 0.95)', 0.5), kf('translateY(-5%) scale(0.98, 1.03) rotate(3deg)', 0.75), kf('scale(1.05, 0.95)')], ms: 700 };
    case 'dans':
      return { k: [kf('rotate(0deg)'), kf('translate(-3%, -5%) rotate(-5deg)', 0.25), kf('scale(1.05, 0.95)', 0.5), kf('translate(3%, -5%) rotate(5deg)', 0.75), kf('rotate(0deg)')], ms: 800 };
    case 'yuz':
      return { k: [kf('rotate(-4deg)'), kf('translateY(-1.5%) rotate(4deg)', 0.5), kf('rotate(-4deg)')], ms: 900, egri: 'ease-in-out' };
    case 'sevin':
    case 'zipla':
    case 'sevinc':
      return { k: [kf('scale(1.08, 0.9)', 0), kf('translateY(-12%) scale(0.95, 1.07)', 0.42), kf('translateY(0) scale(1.1, 0.88)', 0.8), kf('none', 1)], ms: 450 };
    case 'ulu':
      return { k: [kf('none'), kf('rotate(-6deg) scale(0.98, 1.04)', 0.15), kf('rotate(-7deg) scale(0.97, 1.05)', 0.85), kf('none')], ms: 0 };
    case 'kulakDik':
    case 'sasir':
      return { k: [kf('none'), kf('translateY(-3%) scale(0.95, 1.07)', 0.25), kf('scale(1.03, 0.98)', 0.6), kf('none')], ms: 420 };
    case 'ic':
      return { k: [kf('none'), kf('rotate(5deg) scale(1.02, 0.97)', 0.3), kf('rotate(5deg) scale(1.02, 0.97)', 0.7), kf('none')], ms: 0 };
    case 'bak':
      return { k: [kf('none'), kf(`rotate(${5 * yon}deg)`, 0.2), kf(`rotate(${5 * yon}deg)`, 0.8), kf('none')], ms: 0 };
    case 'evet':
    case 'ham':
    case 'selam':
    case 'sun':
      return { k: [kf('none'), kf('scale(1.04, 0.95)', 0.25), kf('scale(0.99, 1.02)', 0.5), kf('scale(1.03, 0.96)', 0.75), kf('none')], ms: 700, egri: 'ease-in-out' };
    case 'hayir':
    case 'kararsiz':
      return { k: [kf('none'), kf('rotate(-3.5deg)', 0.25), kf('rotate(3.5deg)', 0.6), kf('none')], ms: 520, egri: 'ease-in-out' };
    case 'sersem':
      return { k: [kf('none'), kf('translateX(-2%) rotate(-5deg)', 0.25), kf('translateX(2%) rotate(5deg)', 0.75), kf('none')], ms: 1100, egri: 'ease-in-out' };
    case 'zorlan':
      return { k: [kf('none'), kf('scale(1.05, 0.93)', 0.3), kf('translateX(0.8%) scale(1.05, 0.93)', 0.45), kf('translateX(-0.8%) scale(1.05, 0.93)', 0.6), kf('none')], ms: 620 };
    case 'saril':
    case 'kolac':
      return { k: [kf('none'), kf('rotate(4deg) scale(1.03, 0.98)', 0.35), kf('rotate(4deg) scale(1.03, 0.98)', 0.75), kf('none')], ms: 0 };
    case 'mir':
      return { k: [kf('none'), kf('rotate(-2.5deg)', 0.3), kf('rotate(2.5deg)', 0.7), kf('none')], ms: 900, egri: 'ease-in-out' };
    case 'hapsu':
      return { k: [kf('none'), kf('rotate(-6deg) scale(0.97, 1.04)', 0.5), kf('rotate(7deg) scale(1.06, 0.92)', 0.68), kf('none')], ms: 0 };
    case 'esne':
    case 'uzat':
      return { k: [kf('none'), kf('scale(0.96, 1.05)', 0.4), kf('scale(0.96, 1.05)', 0.7), kf('none')], ms: 0 };
    default:
      return null;
  }
}

export interface EkKutu {
  /** merkez (çizim koordinatı), en ve boy (çizim birimi), dönüş (derece) */
  x: number;
  y: number;
  w: number;
  h: number;
  aci?: number;
}

export class Kisi {
  readonly ad: KisiAdi;
  /** konum katmanı (--x, --y alttan %, --w) */
  readonly el: HTMLElement;
  /** yol katmanı: yürüme / zıplama yayı (WAAPI) */
  readonly yol: HTMLElement;
  /** gövde katmanı: esneme-basılma, titreme, silkelenme (WAAPI) */
  readonly gov: HTMLElement;
  /** çizim kutusu (dokunma burada) */
  readonly kap: HTMLElement;
  /** kare ve ekler: nefes ve kendi hareketleri (dokunma kutusu kaymaz) */
  private readonly ic: HTMLElement;
  private readonly img: HTMLImageElement;
  private readonly ustSvg: SVGSVGElement;
  private readonly balonEl: HTMLElement;
  private readonly damlaEl: HTMLElement;
  private readonly bolgeler: Partial<Record<Bolum, BolgeTanim>>;
  private readonly kutu: [number, number, number, number];
  private readonly saat: number;
  private readonly hazirP: Promise<void>;

  // görünüm
  private fularsiz = false;
  private su = false;
  private pof = false;
  private sikili = false;
  private takimAd: Takim | null = null;
  private yuz: Yuz | null = null;
  private yuzBitis = 0;
  private konusBas = 0;
  private konusuyor = false;
  private kirpZaman = performance.now() + 1500 + Math.random() * 2000;
  // yürüyüş
  private yuruAnim: Animation | null = null;
  private yuruYol = 0;
  private saga = false;
  // Kino'nun hareketi
  private ozel: { ad: KinoHareket; bitis: number } | null = null;
  private hareketAnim: Animation | null = null;
  /** 'dinle': sesin inceliğine göre başını eğer (-1 .. 1) */
  kinoKulakYon = 0;

  constructor(ad: KisiAdi) {
    this.ad = ad;
    this.bolgeler = ad === 'mino' ? MINO_BOLGE : KINO_BOLGE;
    this.kutu = ad === 'mino' ? MINO_KUTU : KINO_KUTU;
    this.img = h('img.mc-poz', { alt: '', draggable: 'false' }) as HTMLImageElement;
    this.ustSvg = svgEl('svg', { viewBox: this.kutu.join(' '), class: 'bn-ust', 'aria-hidden': 'true' });
    this.ic = h('div.bn-poz-ic', {}, this.img);
    this.ic.append(this.ustSvg);
    this.kap = h('div.bn-cizim', {}, this.ic);
    this.balonEl = h('div.mc-oy-balon.bn-balon');
    this.damlaEl = h('div.bn-damlalar', {}, ...Array.from({ length: 5 }, (_, i) => h('img', { src: doktorCizim(`su-damla-${i % 2}`), alt: '', style: `--i:${i}` })));
    this.gov = h('div.bn-kisi-gov', {}, this.kap, this.damlaEl);
    this.yol = h('div.bn-kisi-yol', {}, h('i.bn-kisi-golge'), this.gov);
    this.el = h('div.bn-kisi', { 'data-kisi': ad }, this.yol, this.balonEl);
    this.hazirP = this.kareleriHazirla();
    this.kareCiz();
    this.saat = window.setInterval(() => this.kareCiz(), 40);
  }

  /** Bütün kareler çözüldü */
  hazir() {
    return this.hazirP;
  }
  private async kareleriHazirla() {
    const t = KARELER[this.ad];
    const adlar = new Set([...Object.values(t.giyimli), ...Object.values(t.kuru), ...Object.values(t.islak), ...Object.values(t.pofuduk)]);
    const url = [...adlar].map(kare);
    if (this.ad === 'mino') url.push(kare('av'), kare('pofuduk'), ...MINO_ADIM.flatMap((_, i) => [kare(`walk${i}`), kare(`bathwalk${i}`)]));
    else url.push(kare('saklan'), ...Object.values(kinoAdim));
    await Promise.all(url.map(coz));
  }

  // ---------------------------------------------------------------- hangi kare
  private get hal(): Hal {
    if (this.takimAd) return this.takimAd;
    if (this.pof) return 'pofuduk';
    if (this.fularsiz) return this.su ? 'islak' : 'kuru';
    return 'giyimli';
  }
  /** Yürüyüş karesi olan görünüm mü (öbürlerinde küçük küçük hoplar) */
  private get yuruyebilir() {
    return !this.takimAd && !this.pof && !this.su && (this.ad === 'mino' || !this.fularsiz) && !AZ_HAREKET;
  }
  private kareCiz() {
    const t = performance.now();
    if (t < this.vedaSonu) return;
    if (this.yuz && t >= this.yuzBitis) this.yuz = null;
    if (this.ozel && t >= this.ozel.bitis) this.ozel = null;
    if (this.ozel?.ad === 'dinle') this.ic.style.rotate = `${(this.kinoKulakYon * 5).toFixed(1)}deg`;
    else if (this.ic.style.rotate) this.ic.style.rotate = '';

    let ad = '';
    let url = '';
    let boy = '100%';
    let ayna = 1;
    if (this.el.classList.contains('el-buzuk')) {
      ad = 'saklan';
      boy = '79%';
    } else if (this.el.classList.contains('el-pusu')) {
      ad = 'av';
      boy = '71%';
    } else if (this.yuruAnim && this.yuruyebilir) {
      const ilerle = this.yuruAnim.effect?.getComputedTiming().progress ?? 1;
      const adim = this.ad === 'kino' ? KINO_ADIM : MINO_ADIM;
      const son = adim[adim.length - 1];
      const an = ((this.yuruYol * ilerle) / DONGU_YOLU[this.ad]) * son;
      const i = Math.max(0, adim.findIndex((ms) => an % son < ms));
      ad = `${this.fularsiz ? 'bathwalk' : 'walk'}${i}`;
      if (this.ad === 'kino') url = kinoAdim[`../../assets/hazirlik/kres/kino-sola-yuru-yesil-${i}.webp`] ?? '';
      ayna = this.saga ? -1 : 1;
    } else {
      const tablo = KARELER[this.ad][this.hal];
      let yuz: Yuz = this.yuz ?? (this.ozel ? HAREKET_YUZU[this.ozel.ad] : this.el.classList.contains('el-korkak') ? 'uzgun' : 'dur');
      if (this.sikili) yuz = 'sik';
      else if (this.konusuyor && yuz !== 'sasir') {
        if (agizAcik(t - this.konusBas)) yuz = 'konus';
      } else if (yuz === 'dur') {
        if (t > this.kirpZaman) {
          yuz = 'kirp';
          // bazen arka arkaya iki kez kırpar
          if (t > this.kirpZaman + 130) this.kirpZaman = t + (Math.random() < 0.2 ? 160 : 2400 + Math.random() * 2600);
        }
      }
      ad = tablo[yuz] ?? tablo.dur;
      if (this.hal === 'pofuduk' && !this.fularsiz) ad = 'pofuduk';
      if (this.takimAd) {
        // sert itişte tüyleri kabarmış oturan Mino
        if (this.takimAd === 'sallan' && this.pof && this.ad === 'mino') ad = yuz === 'konus' ? 'mino-sallan-pofuduk-konus' : 'mino-sallan-pofuduk';
        url = sallanan(ad);
        boy = this.takimAd === 'kaydirak' ? '90%' : this.takimAd === 'otur' ? (this.ad === 'kino' ? '86%' : '90%') : '102%';
      }
    }
    if (this.img.dataset.poz === ad) {
      // yalnız yön değişmiş olabilir
      const d = `translateX(-50%) scaleX(${ayna})`;
      if (this.img.style.transform !== d) this.img.style.transform = d;
      return;
    }
    this.img.dataset.poz = ad;
    this.img.style.height = boy;
    this.img.src = url || kare(ad);
    this.img.style.transform = `translateX(-50%) scaleX(${ayna})`;
  }

  /** Salıncakta, kaydırakta ya da yerde oturan kareler (null: ayakta) */
  takim(ad: Takim | null) {
    if (ad) void this.takimCoz(ad);
    this.takimAd = ad;
    this.kareCiz();
  }
  /** Oturan karelerin tümünü önceden çözer (binmeden önce çağrılır) */
  takimCoz(ad: Takim) {
    return Promise.all([...new Set([...Object.values(KARELER[this.ad][ad]), ...(this.ad === 'mino' && ad === 'sallan' ? ['mino-sallan-pofuduk-konus'] : [])])].map((a) => coz(sallanan(a) || kare(a)))).then(() => undefined);
  }
  /** Yüz: ms 0 ise kaldırılana kadar sürer; null normale döner */
  ifade(ad: Yuz | null, ms = 0) {
    this.yuz = ad;
    this.yuzBitis = ms ? performance.now() + sure(ms) : Infinity;
    this.kareCiz();
  }
  /** Şu an elle verilmiş yüz (yoksa null) */
  get ifadeSu(): Yuz | null {
    return this.yuz;
  }

  svg(): SVGSVGElement {
    return this.ustSvg;
  }
  bolge(b: Bolum): BolgeTanim | undefined {
    return this.bolgeler[b];
  }

  // ---------------------------------------------------------------- koordinat
  /** Çizim koordinatı → ekran (client) koordinatı */
  ekranda(x: number, y: number): [number, number] {
    const r = this.kap.getBoundingClientRect();
    const [vx, vy, vw, vh] = this.kutu;
    return [r.left + ((x - vx) / vw) * r.width, r.top + ((y - vy) / vh) * r.height];
  }
  /** Ekran → çizim koordinatı */
  cizimde(cx: number, cy: number): [number, number] {
    const r = this.kap.getBoundingClientRect();
    const [vx, vy, vw, vh] = this.kutu;
    return [vx + ((cx - r.left) / r.width) * vw, vy + ((cy - r.top) / r.height) * vh];
  }
  /** Çizim biriminin ekrandaki piksel karşılığı */
  birim(): number {
    return this.kap.getBoundingClientRect().width / this.kutu[2];
  }
  /** Dokunulan bölüm (yakınlık: bölge yarıçapı × pay) */
  bolgeBul(cx: number, cy: number, pay = 1.25, sadece?: Bolum[]): Bolum | null {
    const [x, y] = this.cizimde(cx, cy);
    let en: Bolum | null = null;
    let enD = Infinity;
    for (const [b, t] of Object.entries(this.bolgeler) as [Bolum, BolgeTanim][]) {
      if (sadece && !sadece.includes(b)) continue;
      const d = Math.hypot(x - t.x, y - t.y) / t.r;
      if (d < pay && d < enD) {
        en = b;
        enD = d;
      }
    }
    return en;
  }
  /** Bölümün ekrandaki merkezi */
  bolgeEkran(b: Bolum): [number, number] {
    const t = this.bolgeler[b];
    if (t) return this.ekranda(t.x, t.y);
    const r = this.kap.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }

  // ---------------------------------------------------------------- çamur, köpük, parıltı
  private sprite(b: Bolum, tur: string): SVGGElement | null {
    return this.ustSvg.querySelector<SVGGElement>(`g.bn-${tur}[data-bolum="${b}"]`);
  }

  camurEkle(b: Bolum, tohum = 1) {
    const t = this.bolgeler[b];
    if (!t) return null;
    const w = t.r * 2.5;
    const yukseklik = w * (300 / 360);
    const e = svgEl('g', { class: 'bn-camur', 'data-bolum': b, 'data-bolge': `${this.ad}-${b}`, style: `transform-origin:${t.x}px ${t.y}px` });
    // üç ayrı leke; tek numaralı tohumda aynalanır: iki leke yan yana aynı görünmez
    const resim = svgEl('image', { href: kare(`camur-${1 + (Math.abs(tohum) % 3)}`), x: t.x - w / 2, y: t.y - yukseklik / 2, width: w, height: yukseklik });
    if (tohum % 2) resim.setAttribute('transform', `translate(${2 * t.x} 0) scale(-1 1)`);
    e.append(resim, svgEl('circle', { class: 'bn-isabet', cx: t.x, cy: t.y, r: t.r * 1.15, fill: 'transparent' }));
    this.ustSvg.append(e);
    return e;
  }
  camur(b: Bolum) {
    return this.sprite(b, 'camur');
  }
  /** Bu kişinin bütün çamur lekeleri */
  camurlar(): SVGGElement[] {
    return [...this.ustSvg.querySelectorAll<SVGGElement>('g.bn-camur')];
  }

  /** Köpük: oran 0 (yok) … 1 (kabarık küme); ilk çağrıda oluşur */
  kopuk(b: Bolum, oran: number) {
    const t = this.bolgeler[b];
    if (!t) return;
    let e = this.sprite(b, 'kopuk');
    if (!e) {
      e = svgEl('g', { class: 'bn-kopuk', 'data-bolum': b, style: `transform-origin:${t.x}px ${t.y}px` });
      e.append(svgEl('image', { x: t.x - 1.65 * t.r, y: t.y - 1.25 * t.r, width: t.r * 3.3, height: t.r * 2.5 }));
      this.ustSvg.append(e);
    }
    const img = e.querySelector('image')!;
    const url = doktorCizim(`kopurme-${Math.min(5, Math.max(0, Math.floor(oran * 6)))}`);
    if (img.getAttribute('href') !== url) img.setAttribute('href', url);
    e.style.setProperty('--k', oran.toFixed(3));
    // köpük büyüdükçe altındaki çamur kaybolur
    const c = this.camur(b);
    if (c) c.style.opacity = String(Math.min(Number(c.style.opacity || 1), Math.max(0, 1 - oran * 1.4)));
  }
  kopukOrani(b: Bolum): number {
    const e = this.sprite(b, 'kopuk');
    return e ? Number(e.style.getPropertyValue('--k') || 0) : 0;
  }
  /** Bütün köpük bölümleri */
  kopukluBolumler(): Bolum[] {
    return [...this.ustSvg.querySelectorAll<SVGGElement>('g.bn-kopuk')].filter((e) => Number(e.style.getPropertyValue('--k') || 0) > 0.02).map((e) => e.dataset.bolum as Bolum);
  }

  /**
   * Ovalanacak yer: oradaki çamurun (yoksa köpüğün) çevresinde beyaz ve pembe hat yanıp söner. Hat, aynı çizimin
   * altına konan bir kopyanın gölgesidir (resim katmanında: SVG içine süzgeç iPad'de işlemiyor).
   */
  parla(b: Bolum | null) {
    const eski = this.ic.querySelector<HTMLImageElement>('img.bn-parla');
    if (!b) return void eski?.remove();
    const t = this.bolgeler[b];
    if (!t || eski?.dataset.bolum === b) return;
    eski?.remove();
    const c = this.camur(b);
    const camurlu = !!c && Number(c.style.opacity || 1) > 0.3;
    const kaynak = camurlu ? c.querySelector('image')?.getAttribute('href') : doktorCizim('kopurme-2');
    const w = t.r * (camurlu ? 2.5 : 2.4);
    const [vx, vy, vw, vh] = this.kutu;
    const e = h('img.bn-parla', {
      src: kaynak ?? '',
      alt: '',
      draggable: 'false',
      'data-bolum': b,
      style: `left:${(((t.x - vx) / vw) * 100).toFixed(2)}%;top:${(((t.y - vy) / vh) * 100).toFixed(2)}%;width:${((w / vw) * 100).toFixed(2)}%`,
    });
    this.ustSvg.before(e);
  }

  /** Saklambaç: arkadan görünen kuyruk ('q') ya da dikizleyen kafa ('k'), aynı kutuda */
  minoKlon(parca: 'q' | 'k'): HTMLElement {
    return h(`img.bn-klon-${parca}`, { src: kare(parca === 'q' ? 'mino-kuyruk' : 'minobath0'), alt: '', draggable: 'false' });
  }

  /** Dokunma/test için görünmez bölge çemberleri (data-bolge) */
  isabetleriKur() {
    for (const [b, t] of Object.entries(this.bolgeler) as [Bolum, BolgeTanim][]) {
      if (this.ustSvg.querySelector(`circle.bn-bolge[data-bolge="${this.ad}-${b}"]`)) continue;
      this.ustSvg.append(svgEl('circle', { class: 'bn-bolge', 'data-bolge': `${this.ad}-${b}`, cx: t.x, cy: t.y, r: t.r * 0.7, fill: 'transparent' }));
    }
  }

  // ---------------------------------------------------------------- görünüm: ıslak, fular, pofuduk
  /** Görünüm değişince kısa bir silkinme: kare birden değişmez */
  private silkin() {
    this.kareCiz();
    this.ic.animate([{ scale: '1 1' }, { scale: '1.08 0.92' }, { scale: '0.96 1.04' }, { scale: '1 1' }], { duration: sure(380), easing: 'cubic-bezier(0.3, 1.4, 0.5, 1)' });
  }
  /** Islaklık: 0 kuru … 1 sırılsıklam (ıslak kareler) ve damlayan su */
  islak(oran: number) {
    const su = oran > 0.2;
    if (su !== this.su) {
      this.su = su;
      if (this.fularsiz) this.silkin();
    }
    this.gov.classList.toggle('damliyor', oran > 0.35);
    this.gov.classList.toggle('bn-sirilsiklam', oran > 0.6);
  }
  /** Fular takılı mı */
  fular(takili: boolean) {
    if (this.fularsiz === !takili) return;
    this.fularsiz = !takili;
    this.silkin();
  }
  /** Fuların ekrandaki yeri */
  fularEkran(): [number, number] {
    return this.ekranda(...BOYUN[this.ad]);
  }
  /** Kurulandıkça kabaran tüy topu: 0 yok … 1 kocaman; taradıkça düşer */
  pofuduk(oran: number) {
    const pof = oran > 0.3;
    if (pof === this.pof) return;
    this.pof = pof;
    this.gov.classList.toggle('bn-kabarik', pof);
    this.silkin();
  }
  /** Saklandı: tamamen görünmez (görünen kuyruk ucu / dikiz ayrı parçalardır; banyo.ts → sakliGoster) */
  sakla(acik: boolean) {
    this.el.classList.toggle('bn-sakli', acik);
  }

  // ---------------------------------------------------------------- hareket
  koy(x: number, y: number) {
    this.el.style.setProperty('--x', String(x));
    this.el.style.setProperty('--y', String(y));
    this.hedef = x;
  }
  private hedef: number | null = null;
  /** Gittiği (ya da durduğu) yer: kamera kadrajı buna göre hazırlanır (yol animasyonu bitmeden bilinsin) */
  get hedefX() {
    return this.hedef ?? this.x;
  }
  /** Yürümeye başlarken haber (bölüm kamerası karakteri kadrajda tutmak için) */
  gitBasi: ((x: number, ms: number) => void) | null = null;
  get x() {
    return Number(this.el.style.getPropertyValue('--x')) || 50;
  }
  get y() {
    return Number(this.el.style.getPropertyValue('--y')) || 0;
  }
  set katman(z: number) {
    this.el.style.zIndex = String(z);
  }

  /**
   * (x, y) noktasına git (sahnenin %'si, y alttan). yay: zıplama yüksekliği (sahne yüksekliğinin %'si).
   * Yürüyüş karesi alınan yola göre seçilir: patiler yerde kaymaz. Yürüyüş karesi olmayan görünümde (ıslak, pofuduk,
   * fularsız Kino) küçük hoplamalarla gider. duz: sabit hızla (koşu).
   */
  async git(x: number, y: number, ms = 800, yay = 0, egri = 'cubic-bezier(0.45, 0, 0.3, 1)', duz = false) {
    const kok = this.el.parentElement;
    if (!kok) return this.koy(x, y);
    this.hedef = x;
    this.gitBasi?.(x, ms);
    const W = kok.clientWidth;
    const H = kok.clientHeight;
    const dx = ((x - this.x) / 100) * W;
    const dy = (-(y - this.y) / 100) * H;
    const en = Math.max(1, this.el.offsetWidth);
    const yatay = Math.abs(dx) / en;
    const adimla = !yay && yatay > 0.3 && this.yuruyebilir;
    const hopla = !yay && !adimla && yatay > 0.08 && !AZ_HAREKET && !this.takimAd;
    const p = (u: number, yukari = 0) => `translate(${(dx * u).toFixed(1)}px, ${(dy * u - yukari).toFixed(1)}px)`;
    let yol: Keyframe[];
    if (yay) yol = [kf(p(0)), kf(p(0.5, (yay / 100) * H), 0.5), kf(p(1))];
    else if (hopla) {
      const n = Math.max(1, Math.min(Math.round(yatay / 0.4), Math.max(1, Math.round(ms / 260))));
      const boy = Math.min(en * 0.09, 14);
      yol = [];
      for (let i = 0; i < n; i++) {
        yol.push({ transform: p(i / n), offset: i / n, easing: 'ease-out' }, { transform: p((i + 0.5) / n, boy), offset: (i + 0.5) / n, easing: 'ease-in' });
      }
      yol.push(kf(p(1), 1));
      void this.gov
        .animate([kf('scale(1.05, 0.94)'), kf('scale(0.97, 1.05)', 0.5), kf('scale(1.05, 0.94)')], { duration: sure(ms / n), iterations: n })
        .finished.catch(() => undefined);
    } else yol = [kf(p(0)), kf(p(1))];
    if (yay) {
      // havada uzar, inişte basılır
      void this.gov
        .animate([kf('scale(1.12, 0.86)', 0), kf('scale(0.9, 1.12)', 0.25), kf('scale(1, 1)', 0.55), kf('scale(0.94, 1.08)', 0.85), kf('scale(1.16, 0.84)', 0.95), kf('scale(1, 1)')], {
          duration: sure(ms * 1.1),
          easing: 'linear',
        })
        .finished.catch(() => undefined);
    }
    const a = this.yol.animate(yol, { duration: sure(ms), easing: yay || hopla || (adimla && duz) ? 'linear' : egri, fill: 'forwards' });
    if (adimla) {
      this.saga = dx > 0;
      this.yuruYol = yatay;
      this.yuruAnim = a;
    }
    await a.finished.catch(() => undefined);
    if (this.yuruAnim === a) this.yuruAnim = null;
    this.koy(x, y);
    a.cancel();
    this.kareCiz();
  }

  /** Esneyip basılan zıplama (yerinde) */
  zipla(yukseklik = 22, ms = 700) {
    const y = AZ_HAREKET ? yukseklik * 0.4 : yukseklik;
    return this.gov
      .animate(
        [
          kf('translateY(0) scale(1, 1)'),
          kf('translateY(0) scale(1.14, 0.84)', 0.18),
          kf(`translateY(-${y * 0.85}%) scale(0.9, 1.12)`, 0.38),
          kf(`translateY(-${y}%) scale(1, 1)`, 0.5),
          kf(`translateY(-${y * 0.3}%) scale(0.94, 1.08)`, 0.66),
          kf('translateY(0) scale(1.18, 0.82)', 0.76),
          kf('translateY(0) scale(0.97, 1.04)', 0.9),
          kf('translateY(0) scale(1, 1)'),
        ],
        { duration: sure(ms), easing: 'cubic-bezier(0.45, 0, 0.3, 1)' },
      )
      .finished.catch(() => undefined);
  }

  /** Titreme (soğuk, ıslak "Brrr") */
  titre(ms = 700) {
    if (AZ_HAREKET) return Promise.resolve();
    const k: Keyframe[] = Array.from({ length: 11 }, (_, i) => kf(`translateX(${i % 2 ? 2.2 : -2.2}%) rotate(${i % 2 ? 1 : -1}deg)`));
    k.push(kf('none'));
    return this.gov.animate(k, { duration: sure(ms), easing: 'linear' }).finished.catch(() => undefined);
  }

  /** Kısa esneyip toparlanma (dokunuş tepkisi) */
  kipir() {
    return this.gov
      .animate([kf('scale(1)'), kf('scale(1.06, 0.93)'), kf('scale(0.97, 1.04)'), kf('scale(1)')], { duration: sure(380), easing: 'ease-out' })
      .finished.catch(() => undefined);
  }

  /** Konuşma balonu (seslendirilmez) */
  async balon(yazi: string, ms = 1300) {
    this.balonEl.textContent = yazi;
    this.balonEl.classList.remove('acik');
    void this.balonEl.offsetWidth;
    this.balonEl.classList.add('acik');
    await bekle(ms);
    this.balonEl.classList.remove('acik');
  }

  /** Gövde hareketini oynatır (ms 0: durdurulana kadar) */
  private oynat(ad: string, ms: number, yon = 1) {
    this.hareketAnim?.cancel();
    this.hareketAnim = null;
    const g = AZ_HAREKET ? null : govdeHareketi(ad, yon);
    if (!g) return;
    const tek = g.ms || ms || 1000;
    this.hareketAnim = this.ic.animate(g.k, {
      duration: sure(tek),
      iterations: ms ? Math.max(1, Math.round(ms / tek)) : Infinity,
      easing: g.egri ?? 'ease-in-out',
    });
  }

  /** Kısa tepki: yüzü ve gövde hareketi */
  tepki(t: Tepki, sn?: number) {
    const ms = (sn ?? (t === 'dans' ? 1.6 : t === 'gidik' ? 1.2 : 0.9)) * 1000;
    this.ifade(TEPKI_YUZU[t] ?? 'sevinc', ms);
    this.oynat(t, ms);
  }

  /** Konuşuyor: ağız düzensiz aralıklarla açılıp kapanır */
  konus(acik: boolean) {
    if (acik && !this.konusuyor) this.konusBas = performance.now();
    this.konusuyor = acik;
    this.kareCiz();
  }
  /** Gözler sımsıkı kapalı (köpük kaçmasın, kulak tıkama) */
  gozSik(acik: boolean) {
    this.sikili = acik;
    this.kareCiz();
  }

  // ---------------------------------------------------------------- Kino'ya özel
  /** Hareket ve yüzü (ms 0: kinoDur'a kadar) */
  private vedaSonu = 0;
  kopugeVeda() {
    if (!diziOynat(this.img, 'kino-veda', [120, 100, 100, 100, 100, 130, 100, 160, 100, 100, 100, 190])) {
      this.kinoOynat('coskulu', 1400);
      return;
    }
    this.hareketAnim?.cancel();
    this.img.dataset.poz = 'kino-veda';
    this.vedaSonu = performance.now() + 1400;
  }

  kinoOynat(ad: KinoHareket, ms = 1000, yon = 1) {
    this.yuz = null;
    this.ozel = { ad, bitis: ms ? performance.now() + (TEST_MODU ? 30 : ms) : Infinity };
    this.oynat(ad, ms, yon);
    this.kareCiz();
  }
  kinoDur() {
    this.ozel = null;
    this.yuz = null;
    this.hareketAnim?.cancel();
    this.hareketAnim = null;
    this.kareCiz();
  }
  get kinoHareket() {
    return this.ozel?.ad ?? null;
  }
  kinoIfade(ad: KinoIfade | null, ms = 0) {
    this.ifade(ad && IFADE_YUZU[ad], ms);
  }

  /** Köpük taç takılı mı ve şekli (null: yok) */
  sacSekil: number | null = null;
  /** Kino'nun köpük tacı: 0 kabarık, 1 geniş taç, 2 uzun tepe (aynı çizimin üç esnemesi); null kaldırır */
  kopukSac(sekil: number | null) {
    this.sacSekil = sekil;
    const eski = this.ustSvg.querySelector<SVGGElement>('g.bn-sac');
    if (sekil === null) return void eski?.remove();
    const SEKIL: [number, number][] = [
      [1, 1.25],
      [1.25, 1],
      [0.8, 1.75],
    ];
    const g = eski ?? this.ekle('bn-sac', kare('kopuk-tac'), { x: 1068, y: 175, w: 660, h: 231 });
    const [sx, sy] = SEKIL[sekil % SEKIL.length];
    g.style.transformOrigin = '1068px 285px';
    g.style.transform = `scale(${sx}, ${sy})`;
    g.animate([{ scale: '0.6' }, { scale: '1.12' }, { scale: '1' }], { duration: sure(380), easing: 'cubic-bezier(0.3, 1.6, 0.5, 1)' });
  }

  /** Üstüne bir çizim takar (buz, köpük sakal, eldiven şapka …): merkez, en ve boy çizim koordinatında */
  ekle(sinif: string, url: string, k: EkKutu): SVGGElement {
    const e = svgEl('g', { class: sinif });
    const im = svgEl('image', { href: url, x: k.x - k.w / 2, y: k.y - k.h / 2, width: k.w, height: k.h });
    if (k.aci) im.setAttribute('transform', `rotate(${k.aci} ${k.x} ${k.y})`);
    e.append(im);
    this.ustSvg.append(e);
    return e;
  }

  kapat() {
    diziKes(this.img);
    window.clearInterval(this.saat);
    this.hareketAnim?.cancel();
  }
}

/** Bölge kimliği → [kişi, bölüm] ve iki kişiden bölge sprite'ını bulma yardımcıları */
export function bolgeKisi(id: BolgeId, mino: Kisi, kino: Kisi): [Kisi, Bolum] {
  const [k, b] = id.split('-') as [KisiAdi, Bolum];
  return [k === 'mino' ? mino : kino, b];
}
