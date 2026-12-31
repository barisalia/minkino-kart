/**
 * Mino — konuşan, tepki veren kedi karakteri.
 * Bütün görünüşü çizilmiş karelerdir (assets/ortak/mino-yeni + assets/macera14/mino); kod yalnız kareyi seçer ve
 * küçük esneme / dönme verir. Ağız konuşma sesinin gücüne göre açılır; duruş değişirken hafifçe çöküp yaylanır.
 */
import { Dudak, type AgizSekli, type KonusBilgi } from '../audio/dudak';
import { konusuyorMu } from '../audio/ses';
import { h, TEST_MODU } from '../ui/dom';
import './mino.css';

const adla = (g: Record<string, string>) => Object.fromEntries(Object.entries(g).map(([yol, url]) => [yol.split('/').pop()!.replace('.webp', ''), url]));
const ORTAK = adla(import.meta.glob<string>('../../assets/ortak/mino-yeni/*.webp', { eager: true, query: '?url', import: 'default' }));
const EK = adla(import.meta.glob<string>('../../assets/macera14/mino/*.webp', { eager: true, query: '?url', import: 'default' }));
/** konus-2: kollar yanda, ağız kocaman; el-konus: aynı ağız, kollar iki yana açık */
const KARELER: Record<string, string> = { ...ORTAK, ...EK, 'el-konus': ORTAK['konus-2'] };

/** Mino'nun çizim karesinin adresi (yandan yürüyüş de buradan alır) */
export const minoKaresi = (ad: string): string => KARELER[ad];

/** Baştan hazır duran ayakta kareler; oturma ve seyrek pozlar ilk gerektiğinde çözülür */
const TEMEL = ['dur', 'kirp', 'konus-1', 'konus-2', 'el-dur', 'el-konus', 'selam-1', 'selam-2', 'sevinc-1', 'sevinc-2', 'sasir', 'mir', 'bak-sol', 'bak-sag', 'uyku'];
const OTURAN = ['otur', 'otur-kirp', 'otur-konus-1', 'otur-konus-2', 'sarilma', 'isaret-sag', 'esne', 'uyu'];

/** Duruş öbeği: öbek değişince beden çöküp yaylanır, aynı öbekte (göz, ağız) geçiş düz olur */
const OBEK: Record<string, string> = {
  dur: 'ayak', kirp: 'ayak', 'konus-1': 'ayak', 'konus-2': 'ayak', 'bak-sol': 'ayak', 'bak-sag': 'ayak',
  'el-dur': 'el', 'el-konus': 'el', 'selam-1': 'selam', 'selam-2': 'selam', 'sevinc-1': 'sevinc', 'sevinc-2': 'sevinc',
  otur: 'otur', 'otur-kirp': 'otur', 'otur-konus-1': 'otur', 'otur-konus-2': 'otur', 'isaret-sag': 'otur',
};
const obek = (kare: string) => OBEK[kare] ?? kare;

/** Karelerin tuvali ve yüzün yeri (tuval pikseli) */
const TUVAL = { en: 540, boy: 700 };
const AGIZ = { x: 262, y: 332 };
const BURUN = { x: 262, y: 306 };

/** Seyrek kullanılan tek kare pozları: düşünme (pati çenede), işaret (sağa bakar), sarılma */
export type MinoPoz = 'dusun' | 'isaret-sag' | 'sarilma';
export type Tepki = 'gidik' | 'mir' | 'zipla' | 'hapsu' | 'sasir' | 'hayir' | 'evet' | 'ham' | 'dans' | 'esne' | 'uzat' | 'zorlan' | 'sersem' | 'kararsiz' | 'saril' | 'kolac' | 'selam' | 'duzelt' | 'sun' | 'sevinc';
const TEPKI_SURE: Record<Tepki, number> = { gidik: 1.6, mir: 2.2, zipla: 0.9, hapsu: 1.2, sasir: 1.1, hayir: 1.0, evet: 0.9, ham: 1.4, dans: 2.4, esne: 2.2, uzat: 1.3, zorlan: 1.6, sersem: 1.6, kararsiz: 3, saril: 1.2, kolac: 1.4, selam: 1.4, duzelt: 1.7, sun: 1.5, sevinc: 1.0 };

/** Dedektif şapkası oyunun kendi çizimlerinde; ayrı bir ek yok (dedektif/src/oyuncular.ts hâlâ çağırıyor) */
export const minoDedektifYukle = (): Promise<{ sapka: string } | null> => Promise.resolve(null);

const sin = Math.sin;
/** Bir karedeki görünüş: çizim, yüzde kayma, derece dönme, esneme */
interface Kare {
  ad: string;
  x: number;
  y: number;
  don: number;
  sx: number;
  sy: number;
}

export class Mino {
  readonly el: HTMLElement;
  private yer: HTMLElement;
  private kap: HTMLElement;
  private img = new Map<string, HTMLImageElement>();
  private hazirlik = new Map<string, Promise<void>>();
  private son = 'dur';
  private cokBas = -1;
  private raf = 0;
  private bas = performance.now();
  private tepkisi: { ad: Tepki; bas: number; sure: number } | null = null;
  private uyuyor = false;
  private kirpBas = -1;
  private sonrakiKirp = 1.5;
  private konusBas = -1;
  private bakisHedef = 0;
  private bakis = 0;
  private oturIstek = false;
  private pozIstek: MinoPoz | null = null;
  private dedektifIstek = { sapka: false, buyutec: false };
  private agizZorla = false;
  private dudak = new Dudak();
  /** Dudak senkronunun şu anki şekli */
  agizSekliSu: AgizSekli = 'gulumse';
  /** Başka bir karakter konuşurken (ör. Kino) Mino'nun ağzı oynamasın */
  agizSus = false;

  constructor() {
    this.yer = h('div.mino-svg', { 'aria-hidden': 'true' });
    this.kap = h('div.mino-sprite-kap', { 'aria-hidden': 'true' }, h('i.m-goz'), h('i.m-agiz'));
    this.el = h('div.mino', {}, this.yer, this.kap, h('div.mino-zzz', { 'aria-hidden': 'true' }, h('span', {}, 'z'), h('span', {}, 'z'), h('span', {}, 'Z')));
    for (const ad of TEMEL) void this.hazirla(ad);
    this.img.get('dur')?.classList.add('acik');
    this.kare = this.kare.bind(this);
    this.raf = requestAnimationFrame(this.kare);
  }

  /** Kareyi yerine koyar ve çözer (görününce yarım ya da boş çıkmasın) */
  private hazirla(ad: string): Promise<void> {
    let p = this.hazirlik.get(ad);
    if (!p) {
      const r = h('img.mino-sprite-kare', { src: KARELER[ad], alt: '', draggable: 'false' }) as HTMLImageElement;
      this.kap.append(r);
      if (ad === 'dur') this.img.set(ad, r);
      p = r.decode().then(
        () => void this.img.set(ad, r),
        () => undefined,
      );
      this.hazirlik.set(ad, p);
    }
    return p;
  }
  private hazirlaHepsi = (adlar: string[]) => Promise.all(adlar.map((a) => this.hazirla(a))).then(() => undefined);

  /** Kısa bir tepki animasyonu oynat (sure: saniye). */
  tepki(t: Tepki, sure?: number) {
    if (t === 'esne') void this.hazirla('esne');
    else if (t === 'zorlan') void this.hazirla('zorlanma');
    else if (t === 'kararsiz') void this.hazirla('kararsiz');
    this.tepkisi = { ad: t, bas: this.zaman(), sure: sure ?? TEPKI_SURE[t] };
    if (t !== 'esne') this.uyan();
  }

  uyu() {
    if (this.oturIstek) void this.hazirla('uyu');
    this.uyuyor = true;
    this.el.classList.add('uyuyor');
  }
  uyan() {
    this.uyuyor = false;
    this.el.classList.remove('uyuyor');
  }
  get uyuyorMu() {
    return this.uyuyor;
  }
  /** Şu an bir tepki oynuyor mu (boştaki canlılık döngüsü üst üste binmesin diye) */
  get mesgul() {
    return !!this.tepkisi;
  }

  /** Bakış yönü: -1 sola, 0 karşıya, 1 sağa */
  bak(yon: number) {
    this.bakisHedef = Math.max(-1, Math.min(1, yon));
  }

  /** Oturur (true) / kalkar (false). Dönen söz oturan kareler hazır olunca çözülür. */
  otur(acik: boolean): Promise<void> {
    this.oturIstek = acik;
    this.el.classList.toggle('otur', acik);
    return acik ? this.hazirlaHepsi(OTURAN) : Promise.resolve();
  }

  /** Tek kare poz: 'dusun', 'isaret-sag', 'sarilma'; null: yok. (Son ikisi otururken kendi çizimiyle.) */
  poz(ad: MinoPoz | null, _ayar?: { kol?: boolean }): Promise<void> {
    this.pozIstek = ad;
    this.el.dataset.poz = ad ?? '';
    return ad === 'dusun' ? this.hazirla('kararsiz') : Promise.resolve();
  }

  /**
   * Dedektif Mino: çizimi oyunun kendisi gösterir (dedektif/src/dedektif.css, assets/dedektif-oyuncular); burada yalnız
   * sınıflar işaretlenir ve buradaki kareler gizlenir.
   */
  dedektif(ayar: { sapka?: boolean; buyutec?: boolean }): Promise<void> {
    Object.assign(this.dedektifIstek, ayar);
    const { sapka, buyutec } = this.dedektifIstek;
    this.el.classList.toggle('dedektif-sapka', sapka);
    this.el.classList.toggle('dedektif-buyutec', buyutec);
    this.el.classList.toggle('mino-gizli', sapka || buyutec);
    return Promise.resolve();
  }
  get dedektifSu(): Readonly<{ sapka: boolean; buyutec: boolean }> {
    return this.dedektifIstek;
  }

  /** Tuvaldeki bir noktanın yer tutucuya göre yeri (kareler alttan ve ortadan hizalı; mino.css, src/styles/mino.css) */
  private olcek() {
    const r = this.yer.getBoundingClientRect();
    const o = Math.min((r.width * 1.04) / TUVAL.en, (r.height * 1.04) / TUVAL.boy);
    return { o, x0: r.left + r.width / 2 - (TUVAL.en / 2) * o, y0: r.bottom - TUVAL.boy * o };
  }
  /** Ekran koordinatında ağzın merkezi (yiyecek uçurmak için). */
  agizKonumu(): { x: number; y: number } {
    const { o, x0, y0 } = this.olcek();
    return { x: x0 + AGIZ.x * o, y: y0 + (AGIZ.y + (this.oturIstek ? 47 : 0)) * o };
  }
  /** Dokunulan noktanın hangi bölgeye denk geldiği. */
  bolge(x: number, y: number): 'kafa' | 'burun' | 'gobek' | 'kuyruk' | 'ayak' {
    const { o, x0, y0 } = this.olcek();
    const px = (x - x0) / o;
    const py = (y - y0) / o;
    if (Math.hypot(px - BURUN.x, py - BURUN.y) < 28) return 'burun';
    if (px > 372 && py > 355) return 'kuyruk';
    if (py < 378) return 'kafa';
    return py > 600 ? 'ayak' : 'gobek';
  }

  /** Mino konuşuyor (açıkken ağız sese göre oynar; ses yoksa metnin ritmiyle). */
  agizOyna(acik: boolean, bilgi?: KonusBilgi) {
    this.agizZorla = acik;
    if (acik) this.dudak.hazirla(bilgi);
  }

  kapat() {
    cancelAnimationFrame(this.raf);
  }

  private zaman() {
    return (performance.now() - this.bas) / 1000;
  }

  private kare() {
    this.raf = requestAnimationFrame(this.kare);
    const t = this.zaman();
    const konusuyor = ((konusuyorMu() && !this.agizSus) || this.agizZorla) && !this.uyuyor;
    this.agizSekliSu = this.dudak.kare(performance.now(), konusuyor);
    if (konusuyor && this.konusBas < 0) this.konusBas = t;
    else if (!konusuyor) this.konusBas = -1;
    this.bakis += (this.bakisHedef - this.bakis) * (TEST_MODU ? 1 : 0.12);
    if (!this.uyuyor && t > this.sonrakiKirp) {
      this.kirpBas = t;
      this.sonrakiKirp = t + 2.2 + Math.random() * 3.2;
    }

    const nefes = sin(t * (this.uyuyor ? 1.3 : 2.1)) * (this.uyuyor ? 0.015 : 0.008);
    const k: Kare = { ad: 'dur', x: 0, y: 0, don: 0, sx: 1, sy: 1 + nefes };
    const tp = this.tepkisi;
    if (tp && t - tp.bas >= tp.sure) this.tepkisi = null;
    if (this.oturIstek && this.img.has('otur')) this.oturKaresi(k, t, konusuyor);
    else this.ayaktaKaresi(k, t, konusuyor);

    // çizim henüz çözülmediyse eskisi kalır (boş kare yok)
    if (k.ad !== this.son && this.img.has(k.ad)) {
      this.img.get(this.son)?.classList.remove('acik');
      this.img.get(k.ad)!.classList.add('acik');
      if (obek(k.ad) !== obek(this.son) && !TEST_MODU) this.cokBas = t;
      this.son = k.ad;
      this.el.dataset.kare = k.ad;
    }
    // duruş değişince: çöker, hafif fazlasıyla uzar, oturur
    const c = (t - this.cokBas) / 0.34;
    if (this.cokBas >= 0 && c < 1) {
      const e = sin(c * Math.PI * 2 + Math.PI / 2) * (1 - c) * (1 - c);
      k.sx += 0.05 * e;
      k.sy -= 0.065 * e;
    }
    this.kap.style.transform = `translate(${k.x.toFixed(2)}%, ${k.y.toFixed(2)}%) rotate(${k.don.toFixed(2)}deg) scale(${k.sx.toFixed(4)}, ${k.sy.toFixed(4)})`;
    this.el.style.setProperty('--golge', (1 - Math.min(0.5, Math.max(0, -k.y / 24))).toFixed(3));
  }

  private get kirpiyor() {
    return this.kirpBas >= 0 && this.zaman() - this.kirpBas < 0.13;
  }

  private ayaktaKaresi(k: Kare, t: number, konusuyor: boolean) {
    if (this.uyuyor) {
      k.ad = 'uyku';
      k.don = sin(t * 1.1) * 1.6;
      return;
    }
    const tp = this.tepkisi;
    if (tp) {
      this.tepkiKaresi(k, tp.ad, t, Math.min(1, (t - tp.bas) / Math.max(0.05, tp.sure)));
      return;
    }
    if (konusuyor) {
      // ara ara kollarını açarak anlatır; ağız her duruşta sese uyar
      const anlat = (t - this.konusBas) % 3.4 > 2.1;
      const s = this.agizSekliSu;
      const acik = s === 'orta' || s === 'yuvarlak';
      const kapali = s === 'kapali' || s === 'gulumse';
      k.ad = anlat ? (kapali ? 'el-dur' : 'el-konus') : kapali ? (this.kirpiyor ? 'kirp' : 'dur') : acik ? 'konus-2' : 'konus-1';
      k.don = sin(t * 2.6) * 1.3;
      return;
    }
    if (this.pozIstek === 'dusun') {
      k.ad = 'kararsiz';
      k.don = sin(t * 1.6) * 1.2;
    } else if (this.pozIstek === 'sarilma') k.ad = 'mir';
    else if (this.kirpiyor) k.ad = 'kirp';
    else if (this.bakis < -0.25) k.ad = 'bak-sol';
    else if (this.bakis > 0.25 || this.pozIstek === 'isaret-sag') k.ad = 'bak-sag';
    k.don += this.bakis * 2.4 + sin(t * 0.9) * 1.1;
  }

  private oturKaresi(k: Kare, t: number, konusuyor: boolean) {
    const tp = this.tepkisi;
    if (this.uyuyor) {
      k.ad = 'uyu';
      k.don = sin(t * 1.1) * 1.2;
      return;
    }
    k.ad = this.kirpiyor ? 'otur-kirp' : 'otur';
    k.don = sin(t * 0.9) * 0.9;
    if (tp) {
      const e = Math.min(1, (t - tp.bas) / Math.max(0.05, tp.sure));
      const zarf = sin(e * Math.PI);
      if (tp.ad === 'esne') {
        k.ad = 'esne';
        k.sy += 0.03 * zarf;
      } else if (['mir', 'saril', 'gidik', 'evet', 'sevinc', 'dans', 'zipla'].includes(tp.ad)) {
        k.ad = 'sarilma';
        k.don = sin(t * (tp.ad === 'gidik' ? 26 : 5)) * 2.4 * zarf;
      } else k.don = sin(t * 18) * 2 * zarf;
      return;
    }
    if (konusuyor) {
      const s = this.agizSekliSu;
      k.ad = s === 'orta' || s === 'yuvarlak' ? 'otur-konus-2' : s === 'kapali' || s === 'gulumse' ? k.ad : 'otur-konus-1';
    } else if (this.pozIstek === 'sarilma') k.ad = 'sarilma';
    else if (!this.kirpiyor && (this.pozIstek === 'isaret-sag' || this.bakis > 0.25)) k.ad = 'isaret-sag';
  }

  /** e: tepkinin ilerleyişi 0..1 */
  private tepkiKaresi(k: Kare, ad: Tepki, t: number, e: number) {
    const zarf = sin(e * Math.PI);
    switch (ad) {
      case 'selam':
      case 'uzat':
      case 'sun':
        k.ad = Math.floor(t * 7.5) % 2 ? 'selam-2' : 'selam-1';
        k.don = sin(t * 7.5) * 2.2 * zarf;
        break;
      case 'zipla':
      case 'sevinc':
      case 'kolac':
        if (e < 0.22 || e >= 0.78) {
          k.ad = 'sevinc-1';
          k.sx = 1.035;
          k.sy = 0.965;
        } else {
          k.ad = 'sevinc-2';
          k.y = -sin(((e - 0.22) / 0.56) * Math.PI) * 10;
        }
        break;
      case 'dans': {
        const adim = Math.floor(e * 8);
        k.ad = adim % 4 < 2 ? (adim % 2 ? 'sevinc-2' : 'sevinc-1') : adim % 2 ? 'selam-2' : 'selam-1';
        k.don = sin(e * Math.PI * 8) * 5 * zarf;
        k.y = -Math.abs(sin(e * Math.PI * 8)) * 6 * zarf;
        break;
      }
      case 'gidik':
        k.ad = Math.floor(e * 4) % 2 ? 'el-konus' : 'mir';
        k.don = sin(t * 28) * 3.5 * zarf;
        k.sx = 1 + sin(t * 24) * 0.02 * zarf;
        break;
      case 'mir':
      case 'saril':
        k.ad = 'mir';
        k.don = 4.5 * zarf;
        break;
      case 'sasir':
      case 'hapsu':
      case 'sersem':
        k.ad = 'sasir';
        k.don = ad === 'sersem' ? sin(t * 12) * 5 * zarf : sin(t * 20) * 2 * zarf;
        k.y = ad === 'sasir' ? -4 * zarf : 0;
        break;
      case 'hayir':
        // başını iki yana sallar
        k.ad = Math.floor(e * 4) % 2 ? 'bak-sag' : 'bak-sol';
        k.don = sin(e * Math.PI * 4) * -3.2;
        break;
      case 'kararsiz':
        k.ad = 'kararsiz';
        k.don = sin(t * 3) * 2 * zarf;
        break;
      case 'zorlan':
        k.ad = 'zorlanma';
        k.x = sin(t * 46) * 0.5 * zarf;
        k.sx = 1 + 0.03 * zarf;
        k.sy = 1 - 0.04 * zarf;
        break;
      case 'evet':
        k.ad = 'mir';
        k.y = Math.abs(sin(e * Math.PI * 2)) * 1.5;
        k.sy = 1 - Math.abs(sin(e * Math.PI * 2)) * 0.03;
        break;
      case 'ham':
        k.ad = Math.floor(t * 6) % 2 ? 'konus-2' : 'dur';
        k.sx = 1 + sin(t * 14) * 0.02 * zarf;
        break;
      case 'duzelt':
        k.ad = e < 0.4 ? 'bak-sol' : e < 0.8 ? 'bak-sag' : 'dur';
        k.don = sin(e * Math.PI * 2) * -3;
        break;
      case 'esne':
        k.ad = this.img.has('esne') ? 'esne' : 'kirp';
        k.sy = 1 + 0.03 * zarf;
        break;
    }
  }
}
