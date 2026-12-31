/**
 * Mila'nın Doğum Günü — Düz 2D Minkino karakterleri ve varlık yükleyici.
 * Eski insan çocukların (Ada/Can/Elif/Deniz/Zeynep) ve eski SVG Mino'nun yerine
 * güncel düz 2D Mila, Zıpzıp, Lokum, Bulut, Polly ve Mino'yu sunar.
 */
import { h } from '../../src/ui/dom';
import { netlikOnYukle } from '../../src/ui/netlik';
import { diziHazirla, diziKes, diziOynat } from './poz-dizisi';
import minoDur from '../../assets/ortak/mino-yeni/dur.webp?url';
import minoKonus from '../../assets/ortak/mino-yeni/konus-1.webp?url';
import minoSasir from '../../assets/ortak/mino-yeni/sasir.webp?url';
import minoSevinc from '../../assets/ortak/mino-yeni/sevinc-2.webp?url';
import kapi from '../dekor/kutlama-kapi.webp';
import koltuk from '../dekor/kutlama-koltuk.webp';
import flama from '../dekor/kutlama-flama.webp';
import { AZ_HAREKET, type Figur, type Poz } from './oyuncu';

const DG_DOSYALAR = import.meta.glob(['../../assets/macera/dogumgunu/*.webp', '!../../assets/macera/dogumgunu/oda*.webp', '!../../assets/macera/dogumgunu/{flama,kapi,koltuk}.webp'], { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const MINO_DOSYALAR = import.meta.glob('../../assets/macera14/mino*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

// Mino bütün maceralarda aynı turkuaz önlükle: poz adları eski, resimler ortak Mino takımından
const ONLUKLU: Record<string, string> = { mino0: minoDur, mino2: minoKonus, mino3: minoSasir, mino4: minoSevinc };

const dgHarita = new Map(Object.entries({ kapi, koltuk, flama }));
for (const [yol, url] of Object.entries(DG_DOSYALAR)) {
  const ad = yol.split('/').pop()!.replace(/\.webp$/, '');
  dgHarita.set(ad, url);
}
const minoHarita = new Map<string, string>();
for (const [yol, url] of Object.entries(MINO_DOSYALAR)) {
  const ad = yol.split('/').pop()!.replace(/\.webp$/, '');
  minoHarita.set(ad, url);
}

export function dgAdres(ad: string): string {
  return dgHarita.get(ad) ?? '';
}

export function minoAdres(ad: string): string {
  return ONLUKLU[ad] ?? minoHarita.get(ad) ?? '';
}

export function dgResim(ad: string, sinif = '', alt = ''): HTMLImageElement {
  return h(`img.mc-resim${sinif ? `.${sinif}` : ''}`, { src: dgAdres(ad), alt, draggable: 'false' }) as HTMLImageElement;
}

export function dgOnYukle(): void {
  netlikOnYukle(...dgHarita.values(), ...Object.values(ONLUKLU));
}

// Şapkanın tabanı her karede iki kulak arasına oturur. Konumlar oyuncu kutusunun yüzdesi.
const KUTLAMA = {
  ada: {
    ad: 'mila-dilek', oran: 460 / 550, ms: [100,100,100,140,100,180,100,100,140,100],
    sapka: [[50,10],[49,10],[50,10],[50,11],[38,16],[29,22],[50,12],[50,9],[48,8],[50,10]],
  },
  deniz: {
    ad: 'bulut-alkis', oran: 412 / 530, ms: 100,
    sapka: [[50,5],[50,6],[50,6],[49,4],[49,11],[50,4],[48,4],[49,4],[50,7],[50,4],[50,4]],
  },
  can: {
    ad: 'zipzip-alkis', oran: 460 / 540, ms: 100,
    sapka: [[49,11],[49,12],[49,12],[49,12],[51,17],[44,13],[53,18],[51,19],[50,11],[45,12]],
  },
};

const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const rastgele = (a: number, b: number) => a + Math.random() * (b - a);

const EGRI = {
  cik: 'cubic-bezier(0.2, 0.75, 0.35, 1)',
  dus: 'cubic-bezier(0.55, 0, 0.85, 0.35)',
  yumusak: 'cubic-bezier(0.45, 0, 0.3, 1)',
  topla: 'cubic-bezier(0.3, 1.5, 0.5, 1)',
};

function golgeKareleri(kf: Keyframe[]): Keyframe[] {
  return kf.map((k) => {
    const t = String(k.transform ?? '');
    const m = t.match(/translateY\((-?[\d.]+)%\)/) ?? t.match(/translate\([^,)]+,\s*(-?[\d.]+)%\)/);
    const y = m ? Math.max(0, -Number(m[1])) : 0;
    const g: Keyframe = { transform: `scale(${Math.max(0.45, 1 - y / 70).toFixed(3)})`, opacity: Math.max(0.35, 1 - y / 90) };
    if (k.offset !== undefined) g.offset = k.offset;
    if (k.easing) g.easing = k.easing;
    return g;
  });
}

export type DgRol = 'ada' | 'can' | 'elif' | 'deniz' | 'zeynep';

interface PozKayit {
  dosya: string;
  ar: number;
  boyOlcek?: number;
}

interface KarakterTarif {
  adGoster: string;
  baseAr: number;
  boy: number;
  boyDikey?: number;
  golge: number;
  sapka: { x: number; y: number; w: number; d: number };
  pozlar: Record<Poz, PozKayit>;
}

const KARAKTER: Record<DgRol, KarakterTarif> = {
  // Mila (Ada rolünde — sol kulak lila, sağ kulak nane kalpli toka, sarı tulum)
  ada: {
    adGoster: 'Mila',
    baseAr: 465 / 774,
    boy: 20.5,
    boyDikey: 22.0,
    golge: 16,
    sapka: { x: 50, y: 12, w: 38, d: -5 },
    pozlar: {
      normal: { dosya: 'mila-dur', ar: 465 / 774 },
      sapkali: { dosya: 'mila-dur', ar: 465 / 774 },
      selam: { dosya: 'mila-selam', ar: 512 / 773 },
      saskin: { dosya: 'mila-saskin', ar: 466 / 774 },
      dilek: { dosya: 'mila-dilek', ar: 470 / 780 },
      mutlu: { dosya: 'mila-sevin', ar: 592 / 780 },
      alkis: { dosya: 'mila-sevin', ar: 592 / 780 },
      dans: { dosya: 'mila-dans', ar: 591 / 780 },
      dans2: { dosya: 'mila-dans-2', ar: 591 / 780 },
      saklaniyor: { dosya: 'mila-dur', ar: 465 / 774, boyOlcek: 0.8 },
    },
  },
  // Zıpzıp (Can rolünde — turuncu tilki, turkuaz tişört, beyaz şort)
  can: {
    adGoster: 'Zıpzıp',
    baseAr: 451 / 780,
    boy: 20.0,
    boyDikey: 15,
    golge: 16,
    sapka: { x: 50, y: 15, w: 36, d: -4 },
    pozlar: {
      normal: { dosya: 'zipzip-dur', ar: 451 / 780 },
      sapkali: { dosya: 'zipzip-dur', ar: 451 / 780 },
      selam: { dosya: 'zipzip-sevin', ar: 583 / 780 },
      saskin: { dosya: 'zipzip-saskin', ar: 450 / 774 },
      saklaniyor: { dosya: 'zipzip-saklaniyor', ar: 562 / 780, boyOlcek: 0.78 },
      alkis: { dosya: 'zipzip-sevin', ar: 583 / 780 },
      mutlu: { dosya: 'zipzip-sevin', ar: 583 / 780 },
      dans: { dosya: 'zipzip-dans', ar: 569 / 780 },
      dans2: { dosya: 'zipzip-sevin', ar: 583 / 780 },
      dilek: { dosya: 'zipzip-dur', ar: 451 / 780 },
    },
  },
  // Lokum (Elif rolünde — Kino'nun bebek kardeşi, pembe tulum, kırmızı burun; Mila'nın arkadaşı)
  elif: {
    adGoster: 'Lokum',
    baseAr: 561 / 780,
    boy: 18.4,
    boyDikey: 14.6,
    golge: 14,
    sapka: { x: 50, y: 5, w: 36, d: -4 },
    pozlar: {
      normal: { dosya: 'lokum-dur', ar: 561 / 780 },
      sapkali: { dosya: 'lokum-dur', ar: 561 / 780 },
      selam: { dosya: 'lokum-selam', ar: 569 / 780 },
      saskin: { dosya: 'lokum-saskin', ar: 562 / 780 },
      saklaniyor: { dosya: 'lokum-saklaniyor', ar: 552 / 690, boyOlcek: 0.885 },
      alkis: { dosya: 'lokum-dans', ar: 591 / 748, boyOlcek: 0.959 },
      mutlu: { dosya: 'lokum-dans', ar: 591 / 748, boyOlcek: 0.959 },
      dans: { dosya: 'lokum-dans', ar: 591 / 748, boyOlcek: 0.959 },
      dans2: { dosya: 'lokum-selam', ar: 569 / 780 },
      dilek: { dosya: 'lokum-dur', ar: 561 / 780 },
    },
  },
  // Bulut (Deniz rolünde — kayısı keçi, koyu boynuzlar, lila üst, turkuaz şort)
  deniz: {
    adGoster: 'Bulut',
    baseAr: 442 / 780,
    boy: 19.8,
    boyDikey: 16,
    golge: 16,
    sapka: { x: 50, y: 7, w: 36, d: -5 },
    pozlar: {
      normal: { dosya: 'bulut-dur', ar: 442 / 780 },
      sapkali: { dosya: 'bulut-dur', ar: 442 / 780 },
      selam: { dosya: 'bulut-selam', ar: 443 / 780 },
      saskin: { dosya: 'bulut-saskin', ar: 443 / 780 },
      saklaniyor: { dosya: 'bulut-saklaniyor', ar: 560 / 780, boyOlcek: 0.78 },
      alkis: { dosya: 'bulut-sevin', ar: 255 / 443 },
      mutlu: { dosya: 'bulut-sevin', ar: 255 / 443 },
      dans: { dosya: 'bulut-dans', ar: 256 / 453 },
      dans2: { dosya: 'bulut-sevin', ar: 255 / 443 },
      dilek: { dosya: 'bulut-dur', ar: 442 / 780 },
    },
  },
  // Polly (Zeynep rolünde — turkuaz papağan, kaşif şapkası ve dürbün)
  zeynep: {
    adGoster: 'Polly',
    baseAr: 448 / 780,
    boy: 16.8,
    boyDikey: 14.5,
    golge: 16,
    sapka: { x: 46, y: 8, w: 32, d: -12 },
    pozlar: {
      normal: { dosya: 'polly-dur', ar: 448 / 780 },
      sapkali: { dosya: 'polly-dur', ar: 448 / 780 },
      selam: { dosya: 'polly-selam', ar: 357 / 485 },
      saskin: { dosya: 'polly-saskin', ar: 597 / 780 },
      saklaniyor: { dosya: 'polly-saklaniyor', ar: 628 / 780, boyOlcek: 0.8 },
      alkis: { dosya: 'polly-sevin', ar: 453 / 592 },
      mutlu: { dosya: 'polly-sevin', ar: 453 / 592 },
      dans: { dosya: 'polly-sevin', ar: 453 / 592 },
      dans2: { dosya: 'polly-selam', ar: 357 / 485 },
      dilek: { dosya: 'polly-dur', ar: 448 / 780 },
    },
  },
};

export function dgKarakterAdi(rol: DgRol | 'mino'): string {
  if (rol === 'mino') return 'Mino';
  return KARAKTER[rol].adGoster;
}

export function dgAvatarUrl(rol: DgRol | 'mino'): string {
  if (rol === 'mino') return minoAdres('mino0');
  return dgAdres(KARAKTER[rol].pozlar.normal.dosya);
}

/** Düz 2D parti karakteri (Mila, Zıpzıp, Lokum, Bulut, Polly) */
export class DgOyuncu {
  readonly el: HTMLElement;
  readonly ad: DgRol;
  private readonly tarif: KarakterTarif;
  private readonly img: HTMLImageElement;
  private readonly govde: HTMLElement;
  private readonly hareket: HTMLElement;
  private readonly golge: HTMLElement;
  private readonly sapkaEl: HTMLImageElement;
  private readonly balonEl: HTMLElement;
  private simdiki: Poz = 'normal';
  private sapkaTakili = false;
  private gecici = 0;
  private konusTimer = 0;

  constructor(rol: DgRol, dikey = false) {
    this.ad = rol;
    this.tarif = KARAKTER[rol];
    const p0 = this.tarif.pozlar.normal;
    this.img = h('img.dg-oy-resim', { src: dgAdres(p0.dosya), alt: this.tarif.adGoster, draggable: 'false' }) as HTMLImageElement;
    const { x, y, w, d } = this.tarif.sapka;
    this.sapkaEl = h('img.mc-oy-sapka.dg-sapka', {
      src: dgAdres('sapka'),
      alt: '',
      draggable: 'false',
      style: `--sx:${x}%;--sy:${y}%;--sw:${w}%;--sd:${d}deg`,
    }) as HTMLImageElement;
    this.govde = h('div.mc-oy-govde.dg-oy-govde', {}, this.img, this.sapkaEl);
    this.hareket = h('div.mc-oy-hareket', {}, this.govde);
    this.balonEl = h('div.mc-oy-balon');
    this.golge = h('i.mc-oy-golge');
    const faz = (-Math.random() * 3).toFixed(2);
    const nefes = rastgele(2.6, 3.5).toFixed(2);
    const boy = dikey && this.tarif.boyDikey ? this.tarif.boyDikey : this.tarif.boy;
    this.el = h(
      'div.mc-oyuncu.dg-oyuncu',
      {
        'data-ad': rol,
        style: `--w:${boy};--ar:${this.tarif.baseAr.toFixed(4)};--golge:${this.tarif.golge}%;--faz:${faz}s;--nefes:${nefes}s`,
      },
      this.golge,
      this.hareket,
      this.balonEl,
    );
    this.goster('normal');
  }

  private goster(p: Poz) {
    diziKes(this.img);
    this.sapkaEl.style.setProperty('--sx', this.tarif.sapka.x + '%');
    this.sapkaEl.style.setProperty('--sy', this.tarif.sapka.y + '%');
    const kayit = this.tarif.pozlar[p] ?? this.tarif.pozlar.normal;
    const url = dgAdres(kayit.dosya);
    if (url && this.img.src !== url) this.img.src = url;
    const hScale = kayit.boyOlcek ?? 1;
    // Gövde boyunu sabit tut, kollar açılınca genişlik merkezden açılsın; çömelince boy küçülsün
    const wOran = (kayit.ar / this.tarif.baseAr) * hScale;
    this.img.style.setProperty('--poz-w', wOran.toFixed(4));
    this.sapkaEl.classList.toggle('acik', this.sapkaTakili && p !== 'saklaniyor');
    this.el.dataset.poz = p;
  }

  sapkaTak(tak = true) {
    this.sapkaTakili = tak;
    if (tak && this.ad in KUTLAMA) void diziHazirla(KUTLAMA[this.ad as keyof typeof KUTLAMA].ad);
    this.goster(this.simdiki);
  }

  poz(p: Poz, ms = 0) {
    clearTimeout(this.gecici);
    this.simdiki = ms ? this.simdiki : p;
    this.goster(p);
    // Kısa dans vuruşlarının kendi koreografisini koru.
    const dizi = p === 'dilek' && this.ad === 'ada' ? KUTLAMA.ada :
      p === 'alkis' && ms >= 1200 && (this.ad === 'can' || this.ad === 'deniz') ? KUTLAMA[this.ad] : undefined;
    if (dizi && diziOynat(this.img, dizi.ad, dizi.ms, i => {
      const [x, y] = dizi.sapka[i];
      this.sapkaEl.style.setProperty('--sx', x + '%');
      this.sapkaEl.style.setProperty('--sy', y + '%');
    })) this.img.style.setProperty('--poz-w', String(dizi.oran / this.tarif.baseAr));
    if (ms) this.gecici = window.setTimeout(() => this.goster(this.simdiki), ms);
  }

  konusSesli(acik: boolean) {
    clearInterval(this.konusTimer);
    this.konusTimer = 0;
    if (!acik) {
      this.goster(this.simdiki);
      return;
    }
    let ac = true;
    const tick = () => {
      this.goster(ac ? 'selam' : 'normal');
      ac = !ac;
    };
    tick();
    this.konusTimer = window.setInterval(tick, 220);
  }

  private oynat(kf: Keyframe[], ms: number, easing = 'ease-in-out') {
    const secenek: KeyframeAnimationOptions = { duration: ms, easing };
    this.golge.animate(golgeKareleri(kf), secenek);
    return this.hareket.animate(kf, secenek).finished.catch(() => undefined);
  }

  zipla(yukseklik = 26) {
    const y = AZ_HAREKET ? yukseklik * 0.4 : yukseklik;
    return this.oynat(
      [
        { transform: 'translateY(0) scale(1, 1)', easing: EGRI.yumusak },
        { transform: 'translateY(0) scale(1.12, 0.86)', offset: 0.2, easing: EGRI.cik },
        { transform: `translateY(-${y * 0.85}%) scale(0.92, 1.1)`, offset: 0.38, easing: EGRI.cik },
        { transform: `translateY(-${y}%) scale(1, 1)`, offset: 0.5, easing: EGRI.dus },
        { transform: `translateY(-${y * 0.3}%) scale(0.95, 1.06)`, offset: 0.66, easing: EGRI.dus },
        { transform: 'translateY(0) scale(1.14, 0.86)', offset: 0.74, easing: EGRI.topla },
        { transform: 'translateY(0) scale(0.98, 1.03)', offset: 0.88, easing: EGRI.yumusak },
        { transform: 'translateY(0) scale(1, 1)' },
      ],
      740,
      'linear',
    );
  }

  sevin(yukseklik = 20, ms = 900) {
    this.poz('alkis', ms);
    return this.zipla(yukseklik);
  }

  figur(f: Figur, yon: 1 | -1 = 1, ms = 640) {
    const Y = yon;
    const kf: Record<Figur, Keyframe[]> = {
      zipla: [
        { transform: 'translateY(0) scale(1, 1)' },
        { transform: 'translateY(0) scale(1.14, 0.85)', offset: 0.18 },
        { transform: 'translateY(-32%) scale(0.92, 1.1)', offset: 0.45 },
        { transform: 'translateY(-36%) scale(1, 1)', offset: 0.55 },
        { transform: 'translateY(0) scale(1.14, 0.86)', offset: 0.8 },
        { transform: 'translateY(0) scale(1, 1)' },
      ],
      yanAdim: [
        { transform: 'translate(0, 0) rotate(0)' },
        { transform: `translate(${Y * 14}%, -10%) rotate(${Y * 7}deg)`, offset: 0.25 },
        { transform: `translate(${Y * 20}%, 0) scale(1.06, 0.94)`, offset: 0.45 },
        { transform: `translate(${Y * 5}%, -8%) rotate(${-Y * 5}deg)`, offset: 0.72 },
        { transform: 'translate(0, 0) rotate(0)' },
      ],
      don: [
        { transform: 'translateY(0) rotate(0) scale(1, 1)' },
        { transform: `translateY(-14%) rotate(${Y * 10}deg) scale(1.04, 0.96)`, offset: 0.35 },
        { transform: `translateY(-18%) rotate(${-Y * 10}deg) scale(1.04, 0.96)`, offset: 0.65 },
        { transform: 'translateY(0) rotate(0) scale(1, 1)' },
      ],
      twist: [
        { transform: 'rotate(0) scale(1, 1)' },
        { transform: `rotate(${Y * 10}deg) scale(1.05, 0.92)`, offset: 0.22 },
        { transform: `rotate(${-Y * 10}deg) scale(1.05, 0.92)`, offset: 0.48 },
        { transform: `rotate(${Y * 8}deg) scale(1.03, 0.95)`, offset: 0.72 },
        { transform: 'rotate(0) scale(1, 1)' },
      ],
      kalca: [
        { transform: 'skewX(0) translateX(0)' },
        { transform: `skewX(${Y * 9}deg) translateX(${-Y * 3}%)`, offset: 0.22 },
        { transform: `skewX(${-Y * 9}deg) translateX(${Y * 3}%)`, offset: 0.46 },
        { transform: `skewX(${Y * 9}deg) translateX(${-Y * 3}%)`, offset: 0.7 },
        { transform: 'skewX(0) translateX(0)' },
      ],
      egilKalk: [
        { transform: 'translateY(0) scale(1, 1)' },
        { transform: 'translateY(0) scale(1.15, 0.78)', offset: 0.35 },
        { transform: `translateY(-24%) scale(0.9, 1.12) rotate(${Y * 5}deg)`, offset: 0.62 },
        { transform: 'translateY(0) scale(1.06, 0.94)', offset: 0.85 },
        { transform: 'translateY(0) scale(1, 1)' },
      ],
      selam: [
        { transform: 'rotate(0) translateY(0)' },
        { transform: `rotate(${Y * 10}deg) translateY(-4%)`, offset: 0.32 },
        { transform: `rotate(${Y * 10}deg) translateY(-4%) scale(1.03)`, offset: 0.62 },
        { transform: 'rotate(0) translateY(0)' },
      ],
      takla: [
        { transform: 'translateY(0) rotate(0) scale(1, 1)' },
        { transform: 'translateY(0) rotate(0) scale(1.12, 0.84)', offset: 0.16 },
        { transform: `translateY(-44%) rotate(${Y * 180}deg) scale(0.96, 1.04)`, offset: 0.5 },
        { transform: `translateY(-8%) rotate(${Y * 350}deg) scale(1, 1)`, offset: 0.8 },
        { transform: `translateY(0) rotate(${Y * 360}deg) scale(1.1, 0.9)`, offset: 0.9 },
        { transform: `translateY(0) rotate(${Y * 360}deg) scale(1, 1)` },
      ],
    };
    this.hareket.style.transformOrigin = f === 'takla' ? '50% 55%' : '';
    return this.oynat(kf[f], f === 'takla' ? ms * 1.25 : ms, 'cubic-bezier(0.45, 0, 0.3, 1)');
  }

  kipir() {
    return this.oynat([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg) scale(1.03, 0.97)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }], 520);
  }

  sallan(acik: boolean) {
    this.el.classList.toggle('sallaniyor', acik);
  }

  async balon(yazi: string, ms = 1400) {
    this.balonEl.textContent = yazi;
    this.balonEl.classList.remove('acik');
    this.balonSigdir();
    void this.balonEl.offsetWidth;
    this.balonEl.classList.add('acik');
    await bekle(ms);
    this.balonEl.classList.remove('acik');
  }

  private balonSigdir() {
    const b = this.balonEl;
    const sahne = b.closest('.mc-sahne') ?? document.documentElement;
    b.style.setProperty('--kay', '0px');
    b.style.transition = 'none';
    b.classList.add('acik');
    const r = b.getBoundingClientRect();
    const s = sahne.getBoundingClientRect();
    b.classList.remove('acik');
    void b.offsetWidth;
    b.style.transition = '';
    if (!r.width || !b.offsetWidth) return;
    const PAY = 6;
    let kay = 0;
    if (r.right > s.right - PAY) kay = s.right - PAY - r.right;
    if (r.left + kay < s.left + PAY) kay = s.left + PAY - r.left;
    kay = Math.max(-r.width / 2 + 18, Math.min(r.width / 2 - 18, kay));
    b.style.setProperty('--kay', `${kay / (r.width / b.offsetWidth)}px`);
  }

  async git(x: number, y: number, ms = 900) {
    this.el.style.transitionDuration = `${ms}ms`;
    this.el.style.setProperty('--x', String(x));
    this.el.style.setProperty('--y', String(y));
    this.el.classList.add('yuruyor');
    await bekle(ms);
    this.el.classList.remove('yuruyor');
  }

  koy(x: number, y: number) {
    this.el.style.transitionDuration = '0ms';
    this.el.style.setProperty('--x', String(x));
    this.el.style.setProperty('--y', String(y));
  }

  set katman(z: number) {
    this.el.style.zIndex = String(z);
  }

  kapat() {
    diziKes(this.img);
    clearTimeout(this.gecici);
    clearInterval(this.konusTimer);
  }
}

/** Düz 2D Mino anlatıcı (assets/macera14/mino0..5.webp) */
export class DgMino {
  readonly el: HTMLElement;
  private readonly img: HTMLImageElement;
  private konusTimer = 0;
  private pozTimer = 0;

  constructor() {
    this.img = h('img.dg-mino-resim', { src: minoAdres('mino0'), alt: 'Mino', draggable: 'false' }) as HTMLImageElement;
    this.el = h('div.dg-mino', {}, this.img);
  }

  private goster(ad: string) {
    const url = minoAdres(ad);
    if (url && this.img.src !== url) this.img.src = url;
  }

  tepki(tur: 'zipla' | 'sasir' | 'dans', guc = 1) {
    clearTimeout(this.pozTimer);
    if (tur === 'sasir') {
      this.goster('mino3');
      this.img.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06, 0.94) translateY(-4%)' }, { transform: 'scale(1)' }], { duration: 480 });
      this.pozTimer = window.setTimeout(() => this.goster('mino0'), 900);
      return;
    }
    if (tur === 'dans') {
      this.goster('mino4');
      this.img.animate(
        [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(${-10 * guc}%) rotate(-6deg)` }, { transform: `translateY(${-6 * guc}%) rotate(6deg)` }, { transform: 'translateY(0) rotate(0)' }],
        { duration: 540, easing: 'ease-in-out' },
      );
      this.pozTimer = window.setTimeout(() => this.goster('mino0'), 700);
      return;
    }
    this.goster('mino4');
    this.img.animate(
      [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-14%) scale(0.95, 1.07)', offset: 0.45 }, { transform: 'translateY(0) scale(1.08, 0.92)', offset: 0.78 }, { transform: 'translateY(0) scale(1)' }],
      { duration: 640, easing: 'ease-in-out' },
    );
    this.pozTimer = window.setTimeout(() => this.goster('mino0'), 800);
  }

  konus(acik: boolean) {
    clearInterval(this.konusTimer);
    this.konusTimer = 0;
    if (!acik) {
      this.goster('mino0');
      return;
    }
    let ac = true;
    const tick = () => {
      this.goster(ac ? 'mino2' : 'mino0');
      ac = !ac;
    };
    tick();
    this.konusTimer = window.setInterval(tick, 180);
  }

  kapat() {
    clearInterval(this.konusTimer);
    clearTimeout(this.pozTimer);
  }
}
