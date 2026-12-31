import { kart as kartBul, refCoz } from '../engine/katalog';
import type { Kart, KartGirdi, KartRef } from '../engine/types';
import { h, TEST_MODU } from './dom';
import { azHareket } from './hareket';

// Yalnız kart resimlerinin klasörleri (content/sorular → "gorsel"). Eskiden bütün assets/**/*.webp alınıyordu:
// mağaza ekran görüntüleri, pasta/ege… çizimleri de Kartlar paketine (ve uygulamaya) boşuna giriyordu.
// Yeni bir kart klasörü eklenirse buraya da yazılır (tests/unit/kart-gorsel.test.ts denetler).
export const KART_GORSEL_KLASORLERI = ['hayvanlar', 'meyveler', 'renkler', 'tasitlar'] as const;
const gorseller = import.meta.glob<string>(['../../assets/{hayvanlar,meyveler,renkler,tasitlar}/*.webp'], {
  eager: true,
  query: '?url',
  import: 'default',
});
const minoResmi = import.meta.glob<string>('../../assets/karakter/mino.webp', { eager: true, query: '?url', import: 'default' });
const gorselMap = new Map<string, string>();
for (const [yol, url] of Object.entries({ ...gorseller, ...minoResmi })) gorselMap.set(yol.replace('../../assets/', ''), url);

/** Hayvan kartlarının 4 karelik zıplama/sevinç animasyonu (assets/hayvanlar/anim/<id>-z[0-3].webp). */
const animHam = import.meta.glob<string>('../../assets/hayvanlar/anim/*-z[0-3].webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
const animMap = new Map<string, string[]>();
{
  const gecici = new Map<string, string[]>();
  for (const [yol, url] of Object.entries(animHam)) {
    const es = /\/([^/]+)-z([0-3])\.webp$/.exec(yol);
    if (!es) continue;
    const dizi = gecici.get(es[1]) ?? [];
    dizi[Number(es[2])] = url;
    gecici.set(es[1], dizi);
  }
  for (const [ad, dizi] of gecici) {
    if (dizi.length === 4 && dizi.every(Boolean)) animMap.set(ad, dizi);
  }
}
const animDurdur = new WeakMap<HTMLElement, () => void>();

/** Hayvan kartının 4 karelik canlı animasyonunu oynatır (doğru cevap, eşleşme, albüm dokunuşu). */
export function kartCanlandir(el: HTMLElement | null | undefined, tekrar = 2): void {
  if (!el || TEST_MODU || azHareket()) return;
  const kartId = el.dataset.kart;
  const kareler = kartId ? animMap.get(kartId) : undefined;
  if (!kareler) return;
  const resimler = [...el.querySelectorAll<HTMLImageElement>('img.kart-resim')];
  if (!resimler.length) return;

  animDurdur.get(el)?.();
  for (const img of resimler) img.dataset.asilSrc ??= img.src;

  let iptal = false;
  let zamanlayici = 0;
  const bitir = () => {
    iptal = true;
    clearTimeout(zamanlayici);
    for (const img of resimler) {
      if (img.dataset.asilSrc) img.src = img.dataset.asilSrc;
    }
    el.classList.remove('kart-canli');
    animDurdur.delete(el);
  };
  animDurdur.set(el, bitir);

  // 4 kareyi önbelleğe al (zaten önbellekteyse hemen başlar), sonra 8.5 fps (115 ms) sırayla oynat
  Promise.all(
    kareler.map(
      (src) =>
        new Promise<void>((coz) => {
          const im = new Image();
          im.onload = () => coz();
          im.onerror = () => coz();
          im.src = src;
        }),
    ),
  ).then(() => {
    if (iptal || !el.isConnected) return;
    el.classList.add('kart-canli');
    const sira: number[] = [];
    for (let t = 0; t < tekrar; t++) sira.push(0, 1, 2, 3);
    let idx = 0;
    const adim = () => {
      if (iptal || !el.isConnected) return;
      if (idx >= sira.length) {
        bitir();
        return;
      }
      const url = kareler[sira[idx++]];
      for (const img of resimler) img.src = url;
      zamanlayici = window.setTimeout(adim, 115);
    };
    adim();
  });
}

const RENKLER = ['#F0413F', '#3E9DF2', '#5DBE3F', '#FF8A2B', '#9B5CE0', '#FFC72C'];

export function gorselUrl(k: Kart | undefined): string | undefined {
  return k?.gorsel ? gorselMap.get(k.gorsel) : undefined;
}

let onYuklendi = false;
/** Kart resimleri (~2 MB) tema seçilirken önceden yüklenir: kartlar bir an boş durup resim sonradan belirmesin */
export function kartResimleriniYukle(): void {
  if (onYuklendi || typeof Image === 'undefined') return;
  onYuklendi = true;
  for (const url of gorselMap.values()) {
    const i = new Image();
    i.decoding = 'async';
    i.src = url;
  }
}

export function gorselVarMi(k: Kart): boolean {
  return !!gorselUrl(k);
}

/** Bir kartın kısa, konuşulabilir adı. */
export function refAdi(g: KartGirdi): string {
  const r = refCoz(g);
  if (r.yazi) return r.yazi;
  return kartBul(r.kart ?? '')?.ad ?? '';
}

// ---------- Kart içeriği ----------
function resimEl(k: Kart, sinif = 'kart-resim'): HTMLElement {
  const url = gorselUrl(k);
  const yerTutucu = () => h('div.yer-tutucu', { 'data-bekliyor': k.id }, h('span', {}, k.ad));
  if (!url) return yerTutucu();
  const img = h('img', { class: sinif, src: url, alt: k.ad, draggable: 'false', decoding: 'async' });
  img.addEventListener('error', () => img.replaceWith(yerTutucu()), { once: true });
  // resim henüz yüklenmediyse kart bir an bembeyaz durup resim birden belirmesin: yüklenince yumuşakça gelir
  if (!img.complete) {
    img.classList.add('kart-yukleniyor');
    img.addEventListener('load', () => img.classList.remove('kart-yukleniyor'), { once: true });
  }
  return img;
}

/**
 * Renk ve şekil kartlarının resimleri (assets/renkler): boya kutusu, renk sepeti, parlak şekil.
 * Her rengin ve şeklin çizimi vardır (tests/unit/kart-gorsel.test.ts denetler).
 */
export function renkResmi(onek: 'boya' | 'sepet' | 'sekil', k: Kart): string | undefined {
  const ad = onek === 'sekil' ? k.deger : k.id.replace(/^renk-/, '');
  return ad ? gorselMap.get(`renkler/${onek}-${ad}.webp`) : undefined;
}

function cizimResim(url: string | undefined, alt: string): HTMLElement {
  const img = h('img', { class: 'kart-resim', src: url, alt, draggable: 'false', decoding: 'async' });
  if (!img.complete) {
    img.classList.add('kart-yukleniyor');
    img.addEventListener('load', () => img.classList.remove('kart-yukleniyor'), { once: true });
  }
  return img;
}

/**
 * Boy sırası soruları (olcek 0.3-1). Büyüme gözle hemen görülmeli: görünen ölçek 0.17 + 0.83·olcek
 * (0.4 : 0.6 : 0.8 : 1 → 1 : 1.33 : 1.66 : 2). Bu kartlar kare ve iç payı dar (kartlar.css .olcekli):
 * en küçük (0.3) resim telefonda da ~40 px kalır.
 */
export function gorunenOlcek(olcek: number): number {
  return Math.round((0.17 + 0.83 * Math.max(0, Math.min(1, olcek))) * 1000) / 1000;
}

/** Dizide boy ölçekli kart var mı (kare, dar paylı kartlar; ızgara oranı 1). */
export function diziOlcekli(girdiler: KartGirdi[]): boolean {
  return girdiler.some((g) => refCoz(g).olcek !== undefined);
}

function sayiRengi(n: number): string {
  return RENKLER[n % RENKLER.length];
}

function icerik(r: KartRef, ornekGoster: boolean): HTMLElement {
  if (r.yazi) {
    const uz = r.yazi.length;
    return h('div.kart-yazi', { style: `--uz:${uz}` }, r.yazi);
  }
  const k = kartBul(r.kart ?? '');
  if (!k) return h('div.yer-tutucu', {}, h('span', {}, '?'));
  const adet = r.adet ?? 1;

  if (adet > 1 || r.carpi) {
    const grup = h('div.kart-grup', { 'data-adet': adet });
    for (let i = 0; i < adet; i++) {
      const tek = h('div.grup-oge', {}, tekIcerik(k, ornekGoster));
      if (r.carpi && i >= adet - r.carpi) tek.classList.add('carpi');
      grup.append(tek);
    }
    return grup;
  }
  return tekIcerik(k, ornekGoster);
}

function tekIcerik(k: Kart, ornekGoster = false): HTMLElement {
  switch (k.tur) {
    case 'renk': {
      return cizimResim(renkResmi('boya', k), k.ad);
    }
    case 'sekil': {
      return cizimResim(renkResmi('sekil', k), k.ad);
    }
    case 'sayi': {
      const n = Number(k.deger);
      const noktalar = h('div.sayi-noktalar');
      for (let i = 0; i < n; i++) noktalar.append(h('i', { style: `--r:${sayiRengi(n)}` }));
      return h('div.kart-sayi', { style: `--r:${sayiRengi(n)}` }, h('b', {}, k.deger ?? ''), n > 0 ? noktalar : null);
    }
    case 'harf': {
      const ornek = k.ornek ? kartBul(k.ornek) : undefined;
      const idx = k.deger ? k.deger.charCodeAt(0) : 0;
      return h(
        'div.kart-harf',
        { style: `--r:${RENKLER[idx % RENKLER.length]}` },
        h('b', {}, k.deger ?? ''),
        ornekGoster && ornek && gorselVarMi(ornek) ? resimEl(ornek, 'harf-ornek') : null,
      );
    }
    default:
      return resimEl(k);
  }
}

export interface KartSecenek {
  sinif?: string;
  /** Harf kartlarında örnek resmi göster (albümde). Oyunda cevabı ele vermesin diye kapalı. */
  ornek?: boolean;
  /**
   * Geniş (yatay) kart. Verilmezse 4+ adetli kart geniş olur. Bir dizide kartlar aynı boyda olsun diye
   * dizinin tamamı için `diziGenis()` ile verilir.
   */
  genis?: boolean;
}

/** Dizide 4+ adetli kart varsa hepsi geniş: biri ötekilerden küçük/farklı durmasın. */
export function diziGenis(girdiler: KartGirdi[]): boolean {
  return girdiler.some((g) => (refCoz(g).adet ?? 1) >= 4);
}

/** Bir kart referansını kart elemanına çevirir. */
export function kartEl(g: KartGirdi, sec: KartSecenek = {}): HTMLElement {
  const r = refCoz(g);
  const k = r.kart ? kartBul(r.kart) : undefined;
  const bicim = r.bicim ?? 'normal';
  const el = h(`div.kart.bicim-${bicim}${k ? `.tur-${k.tur}` : ''}${r.yazi ? '.tur-yazi' : ''}`, {
    'data-kart': r.kart ?? r.yazi ?? '',
  });
  if (sec.sinif) el.classList.add(...sec.sinif.split(' '));
  if (r.olcek !== undefined) {
    el.style.setProperty('--olcek', String(gorunenOlcek(r.olcek)));
    el.classList.add('olcekli');
  }
  if (sec.genis ?? (r.adet ?? 1) >= 4) el.classList.add('genis');

  let ic: HTMLElement;
  if (bicim === 'renk' && k) {
    ic = cizimResim(renkResmi('sepet', k), k.ad);
  } else {
    ic = icerik(r, !!sec.ornek);
  }
  el.append(h('div.kart-ic', {}, ic));
  return el;
}

/** Kart dizisi için yükseklik/genişlik oranı (hepsi geniş kartsa yatay oran). */
export function diziOrani(girdiler: KartGirdi[]): number {
  if (diziOlcekli(girdiler)) return 1;
  return diziGenis(girdiler) ? 0.78 : 1.12;
}

/** Kartın arka yüzü: Mino ile Kino madalyonlu mor desen (resim kartlar.css'te; resim yoksa CSS deseni + rozet). */
export function kartArkasi(): HTMLElement {
  return h('div.kart-arka', {}, h('div.arka-rozet', {}, h('span', {}, 'm')));
}
