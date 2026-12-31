// Türkçe 1.2 · okuma haritası "Kitabın içinde" (Barış'ın seçimi, 25 Kasım; ekip/uygulama/1-2/TURKCE-PLAN.md).
// Açık dev kitabın sayfalarında beş bölge = beş ses grubu; 29 harf taşı ses grubu sırasıyla yolda; yol kitap kalesinde biter.
// Yerleşim, yöneticinin onayladığı anahtar kareden (ekip/uygulama/1-2/turkce-k1/anahtar-harita.png, 1672 × 941) ölçüldü:
// her bölge kendi sırası, sıralar alttan yukarı yılan gibi (sarı soldan sağa, pembe sağdan sola, mavi soldan sağa, yeşil
// sağdan sola, lila soldan sağa), kale sağ üstte. Yüzdeler zemin çiziminin yüzdesi; sahne çizimin oranını korur
// (telefonda kitap ekran genişliğinde, dikey kaydırılır: beş sıra 64 px taşla ancak böyle sığar).
// Saf modül (DOM yok). tests/unit/alfabe-harita-oda.test.ts sınar.
import { SES_GRUPLARI, HARF_SIRASI, siradakiHarf } from './harf-sirasi';

export type TasDurumu = 'biten' | 'siradaki' | 'acik' | 'kilitli';

/**
 * Bir harf taşının durumu. kilitli: premium harf ve erişim yok. sıradaki: devam eden ya da öğrenme sırasında bitmemiş
 * ilk harf (kilitsiz).
 */
export function tasDurumu(id: string, o: { biten: readonly string[]; yarim: readonly string[]; acik: (id: string) => boolean }): TasDurumu {
  if (o.biten.includes(id)) return 'biten';
  if (!o.acik(id)) return 'kilitli';
  return id === siradakiTas(o) ? 'siradaki' : 'acik';
}
/** Haritada parlayan taş: yarım kalan ders varsa o (öğrenme sırasında ilki), yoksa bitmemiş ilk harf. */
export function siradakiTas(o: { biten: readonly string[]; yarim: readonly string[]; acik: (id: string) => boolean }): string | undefined {
  return HARF_SIRASI.find((id) => o.yarim.includes(id) && o.acik(id)) ?? siradakiHarf(o.biten);
}
/** Bölge rozeti: o ses grubunun bütün harfleri bittiyse kazanılmış. */
export const bolgeTamam = (g: number, biten: readonly string[]) => SES_GRUPLARI[g].every((id) => biten.includes(id));
/** Az önce biten harf bir bölgeyi tamamladıysa o bölgenin sırası (bölge sonu anı: dalga, rozet damgası, Ceren); yoksa -1. */
export const tamamlananBolge = (yeni: string | undefined, biten: readonly string[]) => {
  const g = yeni ? SES_GRUPLARI.findIndex((grup) => grup.includes(yeni)) : -1;
  return g >= 0 && bolgeTamam(g, biten) ? g : -1;
};

/** Zemin çiziminin oranı (anahtar kare 1672 × 941). */
export const HARITA_ORANI = 1672 / 941;

/** Beş sıranın yüksekliği (alttan yukarı, bölge 1–5) ve her sıradaki taşların yatay yeri, yol yönünde. Sırada aralar eşit:
 *  telefonda da iPad'de de komşu iki taş arasında en az 8 px kalır (taşın eni harita.css --tas). */
const SIRALAR: readonly { y: number; x: readonly number[] }[] = [
  { y: 74.9, x: [24.5, 34.6, 44.7, 54.8, 64.9, 75.0] }, // sarı: A N E T İ L (soldan sağa)
  { y: 60.0, x: [74.4, 64.4, 54.4, 44.4, 34.4, 24.4] }, // pembe: O K U R I M (sağdan sola)
  { y: 45.9, x: [24.4, 34.5, 44.6, 54.7, 64.8, 74.9] }, // mavi: Ü S Ö Y D Z (soldan sağa)
  { y: 31.7, x: [71.5, 60.7, 49.6, 38.9, 27.8] }, // yeşil: Ç B G C Ş (sağdan sola)
  { y: 17.0, x: [21.4, 31.04, 40.68, 50.32, 59.96, 69.6] }, // lila: P H V Ğ F J (soldan sağa)
];
/** Taşların yeri (zemin çiziminin yüzdesi, taşın ortası). */
export const TAS_YERLERI: Readonly<Record<string, { x: number; y: number }>> = Object.fromEntries(
  SES_GRUPLARI.flatMap((grup, g) => grup.map((id, i) => [id, { x: SIRALAR[g].x[i], y: SIRALAR[g].y }])),
);
/** Kitap kalesi (yolun sonu): Ceren'le oku ve kitaplık. */
export const KALE_YERI = { x: 80.5, y: 11.7 };
/** Günlük sürprizin küçük tahtası: Ceren'in başının üstünde, kitabın sol kenarında (taşlara binmez). */
export const SURPRIZ_YERI = { x: 9.6, y: 37 };
/** Kitabın alt kenarındaki beş bölge rozeti. */
export const ROZET_YERLERI = [28.4, 40.1, 51.4, 62.8, 73.9].map((x) => ({ x, y: 89.8 }));

/** Parça çizimleri (assets/alfabe/harita/, Paket Türkçe-K1-P): hepsi gelince harita açılır; gelmeden eski harf rafı. */
export const HARITA_CIZIMLERI = ['zemin', 'tas', 'tas-siradaki', 'parlama', 'tas-biten', 'tas-kilitli', 'kale', 'rozet-bos', 'rozet-0', 'rozet-1', 'rozet-2', 'rozet-3', 'rozet-4'] as const;
