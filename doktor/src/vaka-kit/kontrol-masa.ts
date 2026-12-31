// Minik Doktor · kontrol ziyaretinde hastanın masadaki duruşu (klinik/kontrol.ts). Vakanın masa kareleri hastalıklı
// (Bulut ateşli; sevinç ve ferah karelerinde başında buz torbası) ya da boyalı (Mila) olduğundan kontrolde hasta, serbest
// muayenenin sağlıklı oturuş çizimleriyle masada oturur (var olan kareler: sb-<hasta>-bekle-0, -bekle-1, -mutlu; 700 × 620).
// Kutu, ayakta duran masa karesinin (HUB.zipzip, 1000 × 940) içinde: baş boyu ayaktaki kareyle aynı, oturma yeri masanın ortası.
import { HUB, type Kutu } from '../vaka/veri';

const dosyalar = import.meta.glob<string>('../../../assets/doktor/serbest/sb-*.webp', { eager: true, query: '?url', import: 'default' });
export const kontrolMasaAdresi = (ad: string): string | undefined => dosyalar[`../../../assets/doktor/serbest/${ad}.webp`];
export const kontrolMasaKareleri = (h: string) => ({ bekle: `sb-${h}-bekle-0`, kirp: `sb-${h}-bekle-1`, mutlu: `sb-${h}-mutlu` }) as const;
export const kontrolMasaHazir = (h: string): boolean => Object.values(kontrolMasaKareleri(h)).every(ad => !!kontrolMasaAdresi(ad));
/**
 * oturan pozun masadaki kutusu (sahne pikseli), hastaya göre (ölçüm 26 Kasım, alfa sınırı): vakanın masa pozuyla aynı gövde boyu,
 * oturduğu yer aynı (taban y 859, taban ortası vakadaki gibi). Önce tek kutu 1,28 kattı: kontrolde hasta vakadakinin yarısı kadar
 * küçük görünüyordu (Mila'nın başı 263 / 464 px).
 *   Bulut: sb gövde 515 px (taban 544, orta 347) → vakada 797 px, masa karesinde orta 561: 1,548 kat.
 *   Mila:  sb gövde 449 px (taban 510, orta 337) → vakada 796 px, masa karesinde orta 539: 1,773 kat.
 */
const kutuBul = (olcek: number, sbTaban: number, sbOrta: number, orta: number): Kutu => ({ sol: Math.round(orta - sbOrta * olcek), ust: Math.round(MASA_TABAN - sbTaban * olcek), g: Math.round(700 * olcek), y: Math.round(620 * olcek) });
/** vakanın masa pozlarında oturma tabanı (sahne y): Bulut 859, Mila 857 */
export const MASA_TABAN = 859;
export const KONTROL_MASA_KUTULARI: Readonly<Record<string, Kutu>> = { bulut: kutuBul(1.548, 544, 347, HUB.zipzip.sol + 561), mila: kutuBul(1.773, 510, 337, HUB.zipzip.sol + 539) };
export const kontrolMasaKutusu = (h: string): Kutu => KONTROL_MASA_KUTULARI[h] ?? KONTROL_MASA_KUTULARI.bulut;
/** masadaki hastanın oturma gölgesi (kitle aynı: etki.ts oturmaGolgesi, kayma 12 / 20, koyuluk 0,28), kutunun boyunda */
export const hastaGolgeKutusu = (k: Kutu) => ({ g: k.g, y: k.y, kayma: { x: 12, y: 20 }, koyu: 0.28 });
/**
 * vakanın masa karesi adını kontrolün oturuş karesine çevirir: sevinç ve ferah → mutlu; göz kırpma → kirp; ötekiler → bekle.
 * Vakanın kare döngüsü değişmeden çalışır (yalnız gösterilen çizim değişir).
 */
export function kontrolMasaKaresi(h: string, vakaKaresi: string, sevincKareleri: readonly string[], kirpKaresi: string): string {
  const k = kontrolMasaKareleri(h);
  if (sevincKareleri.includes(vakaKaresi)) return k.mutlu;
  if (vakaKaresi === kirpKaresi) return k.kirp;
  return k.bekle;
}
