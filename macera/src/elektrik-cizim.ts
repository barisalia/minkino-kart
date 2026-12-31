/**
 * "Elektrikler Kesildi!" eşyaları: hepsi çizim dosyası. Sıra: assets/macera14/<ad>.webp, assets/elektrik/<ad>.webp,
 * sonra verilen yedek yol (ör. 'parti/masa', 'ege/gece-lambasi').
 */
import { h } from '../../src/ui/dom';
import { adres } from './gorsel';

const GORSEL = import.meta.glob<string>(['../../assets/macera14/*.webp', '../../assets/elektrik/*.webp', '../../assets/ege/*.webp'], { eager: true, query: '?url', import: 'default' });

/** Bölümün kendi görseli (assets/elektrik/<ad>.webp), yoksa yedek yol (ör. 'ege/gece-lambasi', 'parti/masa'), yoksa '' */
export function elAdres(ad: string, yedek?: string): string {
  return GORSEL[`../../assets/macera14/${ad.replace("-yakin","")}.webp`] ?? GORSEL[`../../assets/elektrik/${ad}.webp`] ?? (yedek ? (GORSEL[`../../assets/${yedek}.webp`] ?? adres(yedek)) : '') ?? '';
}
/** Çizimlerin tuval ölçüsü (assets/elektrik/olcu.json): komodin / komodin-acik ve fener / fener-acik aynı tuvalde */
const OLCU = import.meta.glob<{ olcu: Record<string, [number, number]> }>('../../assets/elektrik/olcu.json', { eager: true, import: 'default' });
const OLCU_TABLO: Record<string, [number, number]> = Object.values(OLCU)[0]?.olcu ?? {};
/** Çizimin boy / en oranı */
export function oran(ad: string): number {
  const o = OLCU_TABLO[ad];
  return o ? o[1] / o[0] : 1;
}
/** İki pozlu eşya (kapalı + açık, aynı tuval): ikisi üst üste; kapsayıcıdaki .acik sınıfı açık pozu gösterir */
export function ikiPoz(ad: string, acikAd: string, alt = ''): HTMLElement[] {
  return [
    h('img.mc-resim.el-resim.el-poz-kapali', { src: elAdres(ad), alt, draggable: 'false' }),
    h('img.mc-resim.el-resim.el-poz-acik', { src: elAdres(acikAd), alt: '', draggable: 'false' }),
  ];
}

/**
 * Oyuncak küpler: Oyuncak Sepeti filmiyle aynı boyalı çizimler (assets/film/esya/kup-*.webp, Recraft, kırpılmış;
 * kırmızı daire, sarı yıldız, mavi kalp, yeşil üçgen). Eski kod küpün kutudaki yeri elektrik.css'te (.el-kup img).
 */
const KUP_RESIM = import.meta.glob<string>('../../assets/film/esya/kup-*.webp', { eager: true, query: '?url', import: 'default' });
export type KupRenk = 'kirmizi' | 'sari' | 'mavi' | 'yesil';
export function kupResim(renk: KupRenk): HTMLElement {
  return h('img', { src: KUP_RESIM[`../../assets/film/esya/kup-${renk}.webp`] ?? '', alt: '', draggable: 'false', decoding: 'async' });
}

/** Boy / en oranları (çizimden) */
export const ELDIVEN_ORAN = 549 / 480;
export const RENDE_ORAN = 600 / 420;

/**
 * Karanlığın sesleri: duvardaki büyümüş gölge önce tanınır bir "canavar" (saat → sivri kulaklı baykuş, sarkacı kuyruk;
 * saksı → yaprak saçlı; oyuncak kemik → uzun kulaklı tavşan), ışık sesin sahibini bulunca asıl eşyanın siluetine döner
 * ve ona akar (elektrik.ts → golgeKur/golgeAc). Çizim: assets/elektrik/golge-<ad>.webp; kırpan gözler ve saatin sallanan
 * kuyruğu aynı tuvalde (960×1200) ayrı katman.
 */
export function golgeCanavar(ad: 'saat' | 'saksi' | 'kemik'): HTMLElement[] {
  const kat = (dosya: string, sinif: string) => h('img', { src: elAdres(dosya), class: `${sinif} ${ad}`, alt: '', draggable: 'false' });
  return [
    h('div.el-golge-govde', {}, kat(`golge-${ad}`, 'el-golge-beden'), ad === 'saat' ? kat('golge-saat-kuyruk', 'el-golge-kuyruk') : null),
    kat(`golge-${ad}-goz`, 'el-golge-goz'),
  ];
}

/** Görsel elemanı */
export function esya(ad: string, alt = '', yedek?: string): HTMLElement {
  return h('img.mc-resim.el-resim', { src: elAdres(ad, yedek), alt, draggable: 'false' });
}
