// Deneyler · Kino'nun Laboratuvarı (ana ekran; Barış 25 Kasım: seçenek A "Laboratuvar odası"). Dört istasyon: Top Parkuru,
// Mucit Panosu, Köpüren Volkan, Ceren'in Deney Masası. Çizimler Astra'dan (assets/deney/lab/*.webp; stil anahtar karesi
// ekip/deney/lab/anahtar-lab.png, onaydan sonra ~60 parça). DOM'suz: birim testi tests/unit/deney-lab.test.ts.
//
// Kapılar:
// - Laboratuvar, zorunlu çizimlerinin hepsi gelmeden uygulamada açılmaz; Deneyler bugünkü gibi doğrudan Top Parkuru'nu açar.
// - Bir istasyon ancak oyunu hazırsa açık; değilse örtülü durur (üstünde kumaş örtü, dokununca örtü kıpırdar).
const resimler = import.meta.glob<string>('../../../assets/deney/lab/*.webp', { eager: true, query: '?url', import: 'default' });
export const labCizim = (ad: string) => resimler['../../../assets/deney/lab/' + ad + '.webp'] as string | undefined;
export const labVar = (ad: string) => !!labCizim(ad);
/**
 * %100 denetimde kusurlu bulunan kareler: dosya dursa da oyunda gösterilmez, düzeltilmiş hâli gelince listeden çıkar.
 * 25 Kasım 05:04: Kino'nun üç pozu ve parkur istasyonunun üç karesi düzeltildi, denetlendi; liste boş.
 */
export const DUZELTMEDE: ReadonlySet<string> = new Set<string>([]);
/** Oyunda gösterilebilir mi: çizimi var ve düzeltme beklemiyor. */
export const labOynanir = (ad: string) => !!labCizim(ad) && !DUZELTMEDE.has(ad);

import { cerenMasasiAcik } from '../ceren/hazir';
export type IstasyonId = 'parkur' | 'pano' | 'volkan' | 'ceren';
export interface Istasyon {
  id: IstasyonId;
  ad: string;
  /** Kaidenin ve rozetin rengi (çizimde de bu renk). */
  renk: string;
  /** Odadaki yeri (fon pikseli, 1672 × 941; onaylı stil karesinden ölçüldü). */
  kutu: { x: number; y: number; w: number; h: number };
  /** Oynat düğmesinin ortası. */
  dugme: { x: number; y: number };
  /** Ön sıradaki istasyonlar küçük çizilir (derinlik); düğme de aynı ölçekte. */
  olcek?: number;
  /** Rozetin sırası (üstteki dört rozet, soldan). */
  rozet: number;
}
export const ISTASYONLAR: readonly Istasyon[] = [
  // 30 Aralık: oda, kaideler ve dört makine baştan çizildi (Barış: "arka plan tam bok gibi, düzelt"); yerler yeni çizime göre.
  { id: 'parkur', ad: 'Top Parkuru', renk: '#d94a45', kutu: { x: 216, y: 297, w: 338, h: 429 }, dugme: { x: 385, y: 679 }, olcek: 0.72, rozet: 0 },
  { id: 'volkan', ad: 'Köpüren Renk Volkanı', renk: '#ef8a2c', kutu: { x: 1131, y: 312, w: 338, h: 414 }, dugme: { x: 1300, y: 679 }, olcek: 0.72, rozet: 1 },
  { id: 'pano', ad: 'Mucit Panosu', renk: '#3f9a45', kutu: { x: 11, y: 573, w: 358, h: 351 }, dugme: { x: 190, y: 873 }, olcek: 0.72, rozet: 2 },
  { id: 'ceren', ad: "Ceren Öğretmen'in Deney Masası", renk: '#3c78c8', kutu: { x: 1303, y: 663, w: 358, h: 261 }, dugme: { x: 1482, y: 873 }, olcek: 0.72, rozet: 3 },
];
/** Rozetlerin ortası (üstteki levhada; onaylı stil karesi ekip/deney/lab/anahtar-lab.png). */
export const ROZET_ORTA: readonly { x: number; y: number }[] = [{ x: 622, y: 70 }, { x: 764, y: 70 }, { x: 904, y: 70 }, { x: 1046, y: 70 }];
/** Karakterlerin kutusu (tuval: Kino 380 × 660, Ceren 320 × 640; ayak tabanı yerde). */
export const KINO_KUTU = { x: 525, y: 165, w: 380, h: 660 }, CEREN_KUTU = { x: 890, y: 150, w: 320, h: 640 };

/** Bir istasyonun çizim parçaları (ad kuralı: istasyon-<id>-…). Boşta kareleri ve sevinç karesi isteğe bağlı. */
export const istasyonCizimleri = (id: IstasyonId) => ['istasyon-' + id + '-kaide', 'istasyon-' + id + '-cihaz'];
/** Laboratuvarın açılması için zorunlu çizimler. */
export const LAB_CIZIMLERI: readonly string[] = [
  'lab-fon',
  'lab-kino-bekle-0', 'lab-kino-bekle-1', 'lab-ceren-bekle-0', 'lab-ceren-bekle-1',
  ...ISTASYONLAR.flatMap((i) => istasyonCizimleri(i.id)),
];
export const eksikLabCizimleri = (varMi: (ad: string) => boolean = labVar) => LAB_CIZIMLERI.filter((a) => !varMi(a));
export const labHazir = (varMi: (ad: string) => boolean = labVar) => eksikLabCizimleri(varMi).length === 0;

/**
 * İstasyonun oyunu uygulamada açılabilir mi. Top Parkuru açık (Y1 ve A1 bağlı). Öbür üçünün kodu hazır ama sayfaları
 * uygulama derlemesine girmiyor ve çizimleri eksik (Volkan: Paket Deney-Y3; Pano: Deney-Y2; Ceren'in sekiz deneyi:
 * Paket D, yeni sahne bekliyor). Çizimleri gelip denetlenince buradaki bayrak ve vite.config.ts'teki giriş birlikte açılır.
 */
// Ceren'in Deney Masası (Türkçe oturumu, deney/src/ceren): Paket Deney-C1 çizimleri gelince kendiliğinden açılır.
export const ISTASYON_ACIK: Record<IstasyonId, boolean> = { parkur: true, pano: true, volkan: true, ceren: cerenMasasiAcik() };
/** İstasyonun sayfası (deney/ altında). Top Parkuru aynı sayfada (?ekran=parkur). */
export const ISTASYON_ADRESI: Record<IstasyonId, string> = { parkur: './?ekran=parkur', pano: './?ekran=pano', volkan: './?ekran=volkan', ceren: './?ekran=ceren' };
