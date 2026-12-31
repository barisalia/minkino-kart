/**
 * "Mino Banyo Yapmıyor!" görselleri: hepsi çizim dosyası (önce assets/macera14/<ad>.webp, yoksa assets/banyo/<ad>.webp).
 *
 * Küvet iki parçadır: kuvet-arka (arka kenar + iç) ve kuvet-on (ön kenar + gövde + ayaklar). İkisi aynı tuvalde; üst
 * üste konunca hizalanır.
 */
import { h } from '../../src/ui/dom';

const RESIMLER = import.meta.glob<string>(['../../assets/macera14/*.webp','../../assets/banyo/*.webp'], { eager: true, query: '?url', import: 'default' });

export type EsyaAdi =
  | 'arkaplan'
  /** yatay ekranın yan dolgusu için geniş banyo (~2.17:1; yoksa arkaplan bulanık) */
  | 'arkaplan-genis'
  /** dikey telefon için dik banyo (1536×2752; ekip/illustrator/netlik-isle.cjs): kendi penceresi, aynası, rafı, askılığı */
  | 'arkaplan-dikey'
  | 'kuvet-arka'
  | 'kuvet-on'
  | 'musluk-kirmizi'
  | 'musluk-mavi'
  | 'agizlik'
  | 'tipa'
  | 'kopuk'
  | 'sampuan'
  | 'dus'
  | 'havlu-turuncu'
  | 'havlu-mavi'
  | 'tarak'
  | 'sepet'
  | 'ordek'
  | 'top'
  | 'ayna'
  | 'paspas'
  | 'askilik'
  | 'raf'
  | 'dus-perdesi'
  | 'baloncuk-halkasi'
  | 'ayna-buyuk'
  | 'tabure';

/**
 * Yerleşimde kullanılan çizimlerin en/boy oranları (yükseklik / genişlik; dosyanın tuvali) ve çizim içindeki
 * önemli noktalar (tuvalin 0..1 oranı, üstten).
 */
export const BANYO_ORAN = {
  askilik: 303 / 1194,
  raf: 648 / 1011,
  'dus-perdesi': 1221 / 1278,
  tabure: 852 / 1050,
  sepet: 783 / 678,
  havlu: 453 / 723,
};
/** sepetin ön kenar bandının üst çizgisi (üstten oran): ön katman buradan aşağısıdır (içine düşen bunun arkasında) */
export const SEPET_KENAR = 0.34;
/** askılığın topuzları (sol, orta, sağ) ve yükseklikleri */
export const ASKI_TOPUZ = { x: [0.21, 0.505, 0.8], y: 0.5 };
/** rafın üst yüzü (eşyanın konacağı yer) */
export const RAF_YUZ = { x: 0.47, y: 0.2 };
/** taburenin oturağı (üstüne konan eşyanın tabanı) */
export const TABURE_YUZ = { y: 0.2 };

/** 'kuvet-on' → adres (yoksa '') */
export const banyoAdres = (ad: EsyaAdi) => RESIMLER[`../../assets/macera14/${ad}.webp`] ?? RESIMLER[`../../assets/banyo/${ad}.webp`] ?? '';
export const cizimVar = (ad: EsyaAdi) => !!banyoAdres(ad);

/** Eşyanın görseli. Sınıflar: bn-esya, bn-g-<ad> */
export function esya(ad: EsyaAdi, sinif = '', alt = ''): HTMLElement {
  return h(`img.bn-esya.bn-g-${ad}${sinif ? '.' + sinif : ''}` as 'img', { src: banyoAdres(ad), alt, draggable: 'false' });
}
