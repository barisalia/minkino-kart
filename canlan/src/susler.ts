/**
 * Her resmin güzelleşme bilgisi (şablon koordinatında, 0..1):
 * - boya: parçaların önerilen rengi (liste kartı ve "sihirli boya")
 * - alanlar: açık çizgili parçaların boyanacak alanı (ör. evin duvarı üç kenarla çizilir)
 * - sus: canlanınca beliren süsler (yüz, yanak, parlama, pencere…): ait oldukları parçayla birlikte oynar, gözler
 *   ayrıca kırpar. Çizimler Astra'nın; `ekip/uygulama/canlan-sus/uret.py` parçalara keser, kutuları yazar.
 */
import type { Nokta } from './resimler';
import parcalar from './sus-parcalari.json';

/** Süsün kendi hareketi (canlan.css → .cc-h-…); "dur": yalnız parçasıyla gider */
export type SusHareketi =
  | 'dur' | 'goz' | 'agiz' | 'pirilti' | 'bulut' | 'damla' | 'kabarcik' | 'elma' | 'dil' | 'dilcik' | 'far' | 'bayrak' | 'kulak' | 'su' | 'uc' | 'yuzgec' | 'atki' | 'sapka';
export interface Sus {
  parca: string;
  /** Çizimin adresi (assets/canlan/sus) */
  resim: string;
  /** x, y, en, boy */
  kutu: [number, number, number, number];
  h: SusHareketi;
  /** parçanın arkasında (boyanın altında) dursun: yüzgeç gibi */
  arka?: boolean;
}
export interface Guzellik {
  boya: Record<string, string>;
  alanlar?: Record<string, Nokta[][]>;
  /** Bu parçanın boyası öbür parçanın çizgisinin altında kalır (topun şeridi, topun dış çizgisini örtmesin) */
  altinda?: Record<string, string>;
  sus: Sus[];
}

const RESIM = import.meta.glob<string>('../../assets/canlan/sus/*.webp', { eager: true, query: '?url', import: 'default' });
const KUTULAR = parcalar as unknown as Record<string, Sus[]>;
const yay = (cx: number, cy: number, r: number, a0: number, a1: number, n: number): Nokta[] =>
  Array.from({ length: n + 1 }, (_, i): Nokta => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

const BOYA: Record<string, Omit<Guzellik, 'sus'>> = {
  top: {
    boya: { top: '#F0413F', serit: '#FFC72C' },
    altinda: { serit: 'top' },
    // şeridin altı ayrı renk: plaj topu
    alanlar: { serit: [[...yay(0.5, 0.95, 0.42, 232, 308, 16), ...yay(0.5, 0.5, 0.3, 23.4, 156.6, 20)]] },
  },
  gunes: {
    boya: { yuz: '#FFC72C' },
  },
  kalp: {
    boya: { kalp: '#FF4F8B' },
  },
  gokkusagi: {
    boya: {},
  },
  bulut: {
    boya: { bulut: '#FFFFFF' },
  },
  yildiz: {
    boya: { yildiz: '#FFC72C' },
  },
  balik: {
    boya: { govde: '#FF8A2B', kuyruk: '#FFC72C' },
  },
  ev: {
    boya: { duvar: '#FFE0A8', cati: '#F0413F', kapi: '#A0522D' },
    alanlar: {
      duvar: [[[0.26, 0.47], [0.26, 0.86], [0.74, 0.86], [0.74, 0.47]]],
      kapi: [[[0.44, 0.86], [0.44, 0.66], [0.56, 0.66], [0.56, 0.86]]],
    },
  },
  elma: {
    boya: { govde: '#F0413F', yaprak: '#5DBE3F' },
  },
  agac: {
    boya: { tepe: '#5DBE3F', govde: '#A0522D' },
    alanlar: { govde: [[[0.44, 0.61], [0.44, 0.88], [0.56, 0.88], [0.56, 0.61]]] },
  },
  balon: {
    boya: { balon: '#9B5CE0' },
  },
  yilan: {
    boya: { bas: '#5DBE3F' },
  },
  kardan: {
    boya: { alt: '#FFFFFF', ust: '#FFFFFF' },
  },
  araba: {
    boya: { govde: '#3E9DF2', teker1: '#3b3b3b', teker2: '#3b3b3b' },
  },
  tekne: {
    boya: { govde: '#F0413F', yelken: '#FFFFFF' },
    alanlar: { yelken: [[[0.5, 0.18], [0.78, 0.55], [0.5, 0.55]]] },
  },
  cicek: {
    boya: { orta: '#FFC72C', yapraklar: '#FF7EB6', yaprak: '#5DBE3F' },
  },
  kelebek: {
    boya: { sol_kanat: '#9B5CE0', sag_kanat: '#9B5CE0' },
  },
  kedi: {
    boya: { yuz: '#FFB35C', sol_kulak: '#FFB35C', sag_kulak: '#FFB35C' },
    alanlar: {
      sol_kulak: [[[0.29, 0.43], [0.27, 0.17], [0.44, 0.33]]],
      sag_kulak: [[[0.71, 0.43], [0.73, 0.17], [0.56, 0.33]]],
    },
  },
  dinozor: {
    boya: { govde: '#5DBE3F', boyun: '#5DBE3F', kuyruk: '#5DBE3F' },
  },
  roket: {
    boya: { govde: '#EEF1F7', kanatlar: '#F0413F', pencere: '#6CC8FF' },
  },
  kopek: {
    boya: { yuz: '#E8B07A', sol_kulak: '#8B5A2B', sag_kulak: '#8B5A2B', burun: '#3b2314' },
  },
  ucak: {
    boya: { govde: '#F4F6FA', kuyruk: '#F0413F', kanat: '#3E9DF2' },
  },
  tavsan: {
    boya: { yuz: '#FFFFFF', sol_kulak: '#FFFFFF', sag_kulak: '#FFFFFF' },
  },
  ordek: {
    boya: { govde: '#FFC72C', bas: '#FFC72C', gaga: '#FF8A2B', kanat: '#FFB000' },
  },
};

export const SUS: Record<string, Guzellik> = Object.fromEntries(
  Object.entries(BOYA).map(([id, g]) => [id, { ...g, sus: (KUTULAR[id] ?? []).map((s) => ({ ...s, resim: RESIM[`../../assets/canlan/sus/${s.resim}.webp`] ?? '' })) }]),
);
