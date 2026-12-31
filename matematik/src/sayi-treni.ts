// Matematik · Sayı Treni (1.2 ana ekranı; yönetici 25 Kasım: seçenek C). Tepenin çevresinde dairesel tren yolu, dört köşede
// dört oyuncağın istasyonu. Ödül döngüsü: çocuk tur bitirdikçe sayılar 1–10 sırayla trene biner; dünya böyle büyür. Her
// istasyon ilk turdan sonra kurulur, oyuncak bitince bayraklanır ve ışıkları yanar. DOM'suz (birim testi:
// tests/unit/matematik-sayi-treni.test.ts); ekran tren-ana.ts'te.
export type Kose = 'sayi' | 'sekil' | 'olcu' | 'fener';
export const KOSELER: readonly Kose[] = ['sayi', 'sekil', 'olcu', 'fener'];
export type OyuncakDurumu = { adim: number; sonu: number; hatira: boolean };
export type IstasyonDurumu = 'kurulmamis' | 'kuruluyor' | 'tamam';

/** Bitirilen tur sayısı ve toplam (yaş yolunun bütün oyuncakları). */
export function turlar(d: Record<Kose, OyuncakDurumu>) {
  let biten = 0, toplam = 0;
  for (const k of KOSELER) { toplam += d[k].sonu; biten += d[k].hatira ? d[k].sonu : Math.min(d[k].adim, d[k].sonu); }
  return { biten, toplam };
}
/**
 * Trendeki sayılar: 1 baştan trende (Kino'nun yol arkadaşı); öbür dokuzu yol boyunca eşit aralıklarla biner, yol bitince
 * 10'u da biner. Sayılar sırayla biner (1, 2, 3 …): çocuk her yeni binişte bir sonraki sayıyı tanır.
 */
export function binenSayisi(biten: number, toplam: number): number {
  if (toplam <= 0) return 1;
  return Math.min(10, 1 + Math.floor((9 * Math.min(biten, toplam)) / toplam));
}
/** Sıradaki sayının binmesine kalan tur (peronda bekleyen sayının yanında nokta nokta gösterilir); 10 da bindiyse 0. */
export function siradakineKalan(biten: number, toplam: number): number {
  const simdi = binenSayisi(biten, toplam);
  if (simdi >= 10) return 0;
  for (let b = biten + 1; b <= toplam; b++) if (binenSayisi(b, toplam) > simdi) return b - biten;
  return 0;
}
/**
 * Tezgâhtaki "Yeni" rozetinin karşılığı: oyuncağı bitirmiş (hatıra) çocuğa sıraya yeni turlar eklenmiş ve henüz bitmemiş.
 * Trende o istasyonun çatısında parıltı olur.
 */
export function yeniOyunVar(o: OyuncakDurumu): boolean {
  return o.hatira && o.adim > 0 && o.adim < o.sonu;
}
export function istasyonDurumu(o: OyuncakDurumu): IstasyonDurumu {
  return o.hatira ? 'tamam' : o.adim > 0 ? 'kuruluyor' : 'kurulmamis';
}
/** Ekrana gelişte trene yeni binecekler (son görülenden sonra kazanılanlar): binme sahnesi bunlarla oynar. */
export function yeniBinenler(gorulen: number, simdi: number): number[] {
  const a: number[] = [];
  for (let n = Math.max(1, gorulen) + 1; n <= simdi; n++) a.push(n);
  return a;
}
/** Bir sonraki gelişte aynı biniş yinelenmesin diye görülen sayı cihazda saklanır (yaş yoluna göre ayrı). */
export const TREN_ANAHTARI = (yol: string) => 'minkino-matematik-tren-' + yol + '-v1';

/**
 * Matematik ana ekranının Sayı Treni'ne geçişi. Çizimler tam ve onaylı (25 Kasım 07:08); ana ekranı değiştirmek yönetici ve Barış'ın
 * kararı: menü, tezgâhtaki ilerleme izi, yıldız ve "Yeni" rozetleri ile 19 uçtan uca test bugünkü tezgâha bağlı. Açılınca true.
 */
export const TREN_MENUDE = true;
