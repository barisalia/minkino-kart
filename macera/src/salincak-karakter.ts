/**
 * "Salıncak Kimin?" parktaki karakterler (güncel düz 2D Minkino çizimleri: assets/macera/salincak/).
 * - can → Zıpzıp (tilki)
 * - ada → Mila (turuncu kedi)
 * - anne → Kino'nun annesi
 * - lokum → Lokum (yavru köpek, eski Bebek Ege rolünde)
 */
import { h, sure } from '../../src/ui/dom';
import { AZ_HAREKET } from './oyuncu';
import { diziHazirla, diziKes, diziOynat } from './poz-dizisi';

const SL_KAR = import.meta.glob<string>('../../assets/macera/salincak/*.webp', { eager: true, query: '?url', import: 'default' });
const slResim = (ad: string) => SL_KAR[`../../assets/macera/salincak/${ad}.webp`] ?? '';

/** Poz geçişinde kırpışma olmasın diye karakter pozlarını önceden çöz */
function onYukle(adlar: string[]): Promise<void> {
  return Promise.all(
    adlar.map((ad) => {
      const u = slResim(ad);
      if (!u) return Promise.resolve();
      const img = new Image();
      img.src = u;
      return img.decode?.().catch(() => undefined) ?? Promise.resolve();
    }),
  ).then(() => undefined);
}

/** Poz bazlı genişlik çarpanı: kol/kulak açılınca baş ve gövde boyu sabit kalsın */
const POZ_W: Record<string, number> = {
  'zipzip-dur': 1,
  'zipzip-otur': 1,
  'zipzip-uzgun': 1.076,
  'zipzip-sallan': 1.035,
  'zipzip-sevin': 1.19,
  'mila-selam': 1,
  'mila-sevin': 1.136,
  'anne-dur': 1,
  'anne-otur': 1,
  'anne-sss': 0.977,
  'anne-sevin': 0.909,
  'lokum-otur': 1,
  'lokum-kikir': 0.965,
  'lokum-saskin': 0.965,
};

function pozUygula(img: HTMLImageElement, ad: string) {
  diziKes(img);
  const u = slResim(ad);
  if (u && img.src !== u) img.src = u;
  img.style.setProperty('--poz-w', String(POZ_W[ad] ?? 1));
  img.dataset.poz = ad;
}

/** Mino'nun (ve Kino'nun) kutu genişliği (b); öbür karakterler buna orantılı */
export const MINO_W = 21;

/** Zıpzıp ('can') ve Mila ('ada') sahne genişliği (b) — Mino/Kino (~27.6 b boy) ile tutarlı */
const COCUK_W: Record<'can' | 'ada', number> = {
  can: 15.8,
  ada: 18.8,
};
export const cocukGenislik = (ad: 'can' | 'ada') => COCUK_W[ad];

/** Lokum'un sahne genişliği (b) — anne kucağında ve bebek salıncağında */
export const LOKUM_W = 11.4;

export class Cocuk {
  readonly el: HTMLElement;
  readonly yol: HTMLElement;
  readonly gov: HTMLElement;
  readonly kap: HTMLElement;
  private img: HTMLImageElement;
  private balonEl: HTMLElement;
  private oturuyor = false;
  private zincirde = false;
  private uzgunMu = false;
  private seviniyor = false;
  private selamZaman = 0;
  private ifadeZaman = 0;
  hedefX: number | null = null;
  hedefY: number | null = null;

  constructor(readonly ad: 'can' | 'ada') {
    const ilk = this.pozAdi();
    this.img = h('img.sl-kar-resim', {
      src: slResim(ilk),
      alt: ad === 'can' ? 'Zıpzıp' : 'Mila',
      draggable: 'false',
    }) as HTMLImageElement;
    pozUygula(this.img, ilk);
    this.kap = h('div.sl-cocuk-on.sl-duz', {}, this.img);
    this.balonEl = h('div.mc-oy-balon.sl-kisi-balon');
    this.gov = h('div.sl-cocuk-gov', {}, this.kap);
    this.yol = h('div.sl-cocuk-yol', {}, h('i.sl-golge'), this.gov);
    this.el = h('div.sl-cocuk.sl-cocuk-duz', { 'data-el': ad }, this.yol, this.balonEl);
  }

  private pozAdi(): string {
    if (this.ad === 'can') {
      if (this.oturuyor && this.zincirde) return 'zipzip-sallan';
      if (this.seviniyor && !this.zincirde) return 'zipzip-sevin';
      if (this.uzgunMu) return 'zipzip-uzgun';
      return this.oturuyor ? 'zipzip-otur' : 'zipzip-dur';
    }
    return this.seviniyor ? 'mila-sevin' : 'mila-selam';
  }

  private tazele() {
    pozUygula(this.img, this.pozAdi());
  }

  hazir() {
    return Promise.all([this.ad === 'ada' && diziHazirla('mila-selam'), onYukle(
      this.ad === 'can'
        ? ['zipzip-dur', 'zipzip-otur', 'zipzip-uzgun', 'zipzip-sallan', 'zipzip-sevin']
        : ['mila-selam', 'mila-sevin'],
    )]);
  }

  /** Oturunca kalçanın kutu altından yüksekliği (CAN_W * kalcaOran = b cinsinden kalça yüksekliği) */
  get kalcaOran() {
    return this.ad === 'can' ? 0.56 : 0.45;
  }
  get tabanOran() {
    return 0.02;
  }
  get tepeOran() {
    return 0.96;
  }

  get x() {
    return Number(this.el.style.getPropertyValue('--x')) || 50;
  }
  get y() {
    return Number(this.el.style.getPropertyValue('--y')) || 0;
  }
  set katman(z: number) {
    this.el.style.zIndex = String(z);
  }
  koy(x: number, y: number) {
    this.el.style.setProperty('--x', String(x));
    this.el.style.setProperty('--y', String(y));
    this.hedefX = x;
    this.hedefY = y;
  }

  /** (x, y) noktasına yürür (dünya %, y alttan); hafif adım sekmesiyle */
  async git(x: number, y: number, ms = 900, yandan = true) {
    const kok = this.el.parentElement;
    this.hedefX = x;
    this.hedefY = y;
    if (!kok) return this.koy(x, y);
    const W = kok.clientWidth;
    const H = kok.clientHeight;
    const dx = ((x - this.x) / 100) * W;
    const dy = (-(y - this.y) / 100) * H;
    const adim = yandan && !AZ_HAREKET ? Math.max(2, Math.round(sure(ms) / 220)) : 1;
    const kf: Keyframe[] = [];
    for (let i = 0; i <= adim * 2; i++) {
      const u = i / (adim * 2);
      const sek = yandan && !AZ_HAREKET && i % 2 === 1 ? -6 : 0;
      const eg = yandan && !AZ_HAREKET ? (i % 2 === 0 ? 0 : i % 4 === 1 ? 2.5 : -2.5) : 0;
      kf.push({ transform: `translate(${(dx * u).toFixed(1)}px, ${(dy * u + sek).toFixed(1)}px) rotate(${eg}deg)` });
    }
    const a = this.yol.animate(kf, { duration: sure(ms), easing: 'linear', fill: 'forwards' });
    await a.finished.catch(() => undefined);
    this.koy(x, y);
    a.cancel();
  }

  /** Yerinde zıplama (esneyip basılır) */
  zipla(yukseklik = 16, ms = 600) {
    const y = AZ_HAREKET ? yukseklik * 0.4 : yukseklik;
    return this.gov
      .animate(
        [
          { transform: 'translateY(0) scale(1, 1)' },
          { transform: 'translateY(0) scale(1.08, 0.9)', offset: 0.18 },
          { transform: `translateY(-${y * 0.85}%) scale(0.95, 1.06)`, offset: 0.4 },
          { transform: `translateY(-${y}%) scale(1, 1)`, offset: 0.52 },
          { transform: 'translateY(0) scale(1.1, 0.9)', offset: 0.8 },
          { transform: 'translateY(0) scale(1, 1)' },
        ],
        { duration: sure(ms), easing: 'cubic-bezier(0.45, 0, 0.3, 1)' },
      )
      .finished.catch(() => undefined);
  }

  otur(acik: boolean) {
    this.oturuyor = acik;
    if (!acik) this.zincirde = false;
    this.el.classList.toggle('sl-oturuyor', acik);
    this.tazele();
  }

  zincir(acik: boolean) {
    this.zincirde = acik;
    this.tazele();
  }

  uzgun(o: number) {
    const v = Math.max(0, Math.min(1, o));
    this.uzgunMu = v > 0.5;
    this.el.classList.toggle('sl-uzgun', this.uzgunMu);
    this.tazele();
  }

  ifade(ad: 'mutlu' | 'saskin' | 'dilek' | null, ms = 0) {
    clearTimeout(this.ifadeZaman);
    this.seviniyor = ad === 'mutlu';
    this.tazele();
    if (ad && ms > 0) {
      this.ifadeZaman = window.setTimeout(() => {
        this.seviniyor = false;
        this.tazele();
      }, sure(ms));
    }
  }

  say() {
    if (AZ_HAREKET) return;
    void this.gov.animate([{ rotate: '0deg' }, { rotate: '-5deg', translate: '0 -3%' }, { rotate: '0deg' }], { duration: sure(420), easing: 'ease-out' });
  }

  selam(ms = 1400) {
    clearTimeout(this.selamZaman);
    this.tazele();
    if (this.ad === 'ada' && diziOynat(this.img, 'mila-selam')) {
      this.img.style.setProperty('--poz-w', '1.48');
    } else if (!AZ_HAREKET) {
      void this.gov.animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: sure(Math.min(ms, 900)), easing: 'ease-in-out' });
    }
    this.selamZaman = window.setTimeout(() => {
      this.tazele();
    }, sure(ms));
  }

  sevin(ms = 1200) {
    clearTimeout(this.ifadeZaman);
    this.seviniyor = true;
    this.tazele();
    void this.zipla(14, ms > 0 ? Math.min(ms, 700) : 700);
    if (ms > 0) {
      this.ifadeZaman = window.setTimeout(() => {
        this.seviniyor = false;
        this.tazele();
      }, sure(ms));
    }
  }

  async balon(yazi: string, ms = 1300) {
    this.balonEl.textContent = yazi;
    this.balonEl.classList.remove('acik');
    void this.balonEl.offsetWidth;
    this.balonEl.classList.add('acik');
    await new Promise((r) => setTimeout(r, sure(ms)));
    this.balonEl.classList.remove('acik');
  }

  kapat() {
    diziKes(this.img);
    clearTimeout(this.selamZaman);
    clearTimeout(this.ifadeZaman);
  }
}

// ---------------------------------------------------------------- Kino'nun Annesi
export const ANNE_B = 1;
export type AnneHal = 'ayakta' | 'oturuyor';

export class Anne {
  readonly el: HTMLElement;
  readonly gov: HTMLElement;
  private img: HTMLImageElement;
  private balonEl: HTMLElement;
  private pozZaman = 0;
  /** kucaktaki Lokum'un yuvası */
  readonly kucak: HTMLElement;
  hal: AnneHal = 'ayakta';

  constructor() {
    this.img = h('img.sl-anne-resim', { src: slResim('anne-dur'), alt: "Kino'nun annesi", draggable: 'false' }) as HTMLImageElement;
    this.kucak = h('div.sl-anne-kucak');
    this.gov = h('div.sl-anne-gov', {}, this.img, this.kucak);
    this.balonEl = h('div.mc-oy-balon.sl-kisi-balon');
    this.el = h('div.sl-anne', { 'data-el': 'anne' }, h('i.sl-golge'), this.gov, this.balonEl);
    this.poz('ayakta');
  }

  hazir() {
    return Promise.all([diziHazirla('anne-alkis'), onYukle(['anne-dur', 'anne-otur', 'anne-sss', 'anne-sevin'])]);
  }

  /** Genişlik (b): oturan (428×999 → boy ~39.7 b, bank oturağı 14.2 b ile hizalı), ayakta (395×1002 → boy ~44 b) */
  get genislik() {
    return this.hal === 'oturuyor' ? 17.0 : 17.4;
  }
  get boy() {
    return this.hal === 'oturuyor' ? 39.7 : 44.1;
  }

  poz(hal: AnneHal) {
    clearTimeout(this.pozZaman);
    this.hal = hal;
    this.el.dataset.hal = hal;
    pozUygula(this.img, hal === 'oturuyor' ? 'anne-otur' : 'anne-dur');
    this.el.style.setProperty('--w', this.genislik.toFixed(2));
  }

  get x() {
    return Number(this.el.style.getPropertyValue('--x')) || 50;
  }
  get y() {
    return Number(this.el.style.getPropertyValue('--y')) || 0;
  }
  set katman(z: number) {
    this.el.style.zIndex = String(z);
  }

  async git(x: number, y: number, ms = 1200) {
    const kok = this.el.parentElement;
    if (!kok) return;
    const dx = ((x - this.x) / 100) * kok.clientWidth;
    const dy = (-(y - this.y) / 100) * kok.clientHeight;
    const adim = Math.max(2, Math.round(sure(ms) / 260));
    const kf: Keyframe[] = [];
    for (let i = 0; i <= adim * 2; i++) {
      const u = i / (adim * 2);
      kf.push({ translate: `${(dx * u).toFixed(1)}px ${(dy * u - (i % 2 ? 5 : 0)).toFixed(1)}px`, rotate: `${i % 2 ? 0 : i % 4 ? 1.5 : -1.5}deg` });
    }
    const a = this.el.animate(kf, { duration: sure(ms), easing: 'linear', fill: 'forwards' });
    await a.finished.catch(() => undefined);
    this.el.style.setProperty('--x', String(x));
    this.el.style.setProperty('--y', String(y));
    a.cancel();
  }

  yavasIsaret(ms = 1400) {
    clearTimeout(this.pozZaman);
    pozUygula(this.img, 'anne-sss');
    this.pozZaman = window.setTimeout(() => {
      pozUygula(this.img, this.hal === 'oturuyor' ? 'anne-otur' : 'anne-dur');
    }, sure(ms));
    return this.gov
      .animate([{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '2deg' }, { rotate: '0deg' }], { duration: sure(900), easing: 'ease-in-out' })
      .finished.catch(() => undefined);
  }

  sevin(ms = 2200) {
    clearTimeout(this.pozZaman);
    pozUygula(this.img, 'anne-sevin');
    if (ms > 0) {
      this.pozZaman = window.setTimeout(() => {
        pozUygula(this.img, this.hal === 'oturuyor' ? 'anne-otur' : 'anne-dur');
      }, sure(ms));
    }
    if (this.hal === 'ayakta' && diziOynat(this.img, 'anne-alkis')) {
      this.img.style.setProperty('--poz-w', '1.81');
      return Promise.resolve();
    }
    return this.gov
      .animate([{ scale: '1 1' }, { scale: '1.03 0.97' }, { scale: '0.98 1.02' }, { scale: '1 1' }], { duration: sure(600), easing: 'ease-out' })
      .finished.catch(() => undefined);
  }

  async balon(yazi: string, ms = 1300) {
    this.balonEl.textContent = yazi;
    this.balonEl.classList.remove('acik');
    void this.balonEl.offsetWidth;
    this.balonEl.classList.add('acik');
    await new Promise((r) => setTimeout(r, sure(ms)));
    this.balonEl.classList.remove('acik');
  }

  kapat() {
    diziKes(this.img);
    clearTimeout(this.pozZaman);
  }
}

// ---------------------------------------------------------------- Lokum (yavru köpek, eski Bebek Ege rolünde)
export class SalincakLokum {
  readonly el: HTMLElement;
  private img: HTMLImageElement;
  private pozZaman = 0;

  constructor() {
    this.img = h('img.sl-lokum-resim', { src: slResim('lokum-otur'), alt: 'Lokum', draggable: 'false' }) as HTMLImageElement;
    pozUygula(this.img, 'lokum-otur');
    this.el = h('div.eg-ege.sl-lokum', { 'data-ege': 'bebek' }, this.img);
  }

  hazir() {
    return Promise.all([diziHazirla('lokum-kikir'), onYukle(['lokum-otur', 'lokum-kikir', 'lokum-saskin'])]);
  }

  ifade(ad: string, ms = 0) {
    clearTimeout(this.pozZaman);
    const poz = ad === 'kikir' || ad === 'kahkaha' ? 'lokum-kikir' : ad === 'saskin' ? 'lokum-saskin' : 'lokum-otur';
    pozUygula(this.img, poz);
    if (ad === 'kahkaha' && diziOynat(this.img, 'lokum-kikir')) {
      this.img.style.setProperty('--poz-w', '1.29');
    }
    if (poz !== 'lokum-otur' && ms > 0) {
      this.pozZaman = window.setTimeout(() => {
        pozUygula(this.img, 'lokum-otur');
      }, sure(ms));
    }
  }

  oynat(ad: string, ms = 900) {
    if (ad === 'kahkaha' || ad === 'kikir') {
      this.ifade(ad, ms);
      if (ad === 'kahkaha') return;
      if (AZ_HAREKET) return;
      void this.img.animate(
        [{ transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(-8%) scale(1.05,0.95)' }, { transform: 'translateY(0) scale(1,1)' }],
        { duration: sure(Math.min(ms, 650)), iterations: 2, easing: 'ease-in-out' },
      );
    } else if (ad === 'irkil') {
      this.ifade('saskin', ms);
      if (AZ_HAREKET) return;
      void this.img.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: sure(450) });
    }
  }

  kapat() {
    diziKes(this.img);
    clearTimeout(this.pozZaman);
  }
}
