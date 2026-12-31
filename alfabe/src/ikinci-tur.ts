// Harf ikinci kez oynanınca yeni içerik (yönetici, 20 Kasım): 2–3 yaşta boyamada harfin yerine resim (Harf-H11),
// Resimde Bul'da ikinci sahne seti (Harf-H12). Her harfte o adım her bitişte sayılır; tek sayıda yeni içerik gelir,
// çift sayıda ilk içerik: ikisi sırayla döner. Yeni içerik henüz gelmediyse ilk içerik oynanır (sayı yine artar).
// Test kipinde `?tur2=1` hep yeni içeriği açar.
import { TEST_MODU } from '../../src/ui/dom';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import { yeniTurMu } from './ikinci-tur-kurali';

/** boya, bul: ikinci resim; kesfet: başka sözcükler (Keşfet, Ses Balonları, Harf canlanır); miknatis: başka sözcük;
 *  soyle: Kutudaki Kaçak'ın öbür eşyaları (kutu-kacagi-secim.ts). Eski kayıtta olmayan tablo boş sayılır. */
export type TurAdimi = 'boya' | 'bul' | 'kesfet' | 'miknatis' | 'soyle';
const ANAHTAR = 'minkino-ikinci-tur-v1';
type Kayit = Record<TurAdimi, Record<string, number>>;

function oku(): Kayit {
  try {
    const k = JSON.parse(dersKaydiniOku(ANAHTAR) || 'null');
    // Tek bir eksik/eski sayaç yüzünden diğer tamamlanmış turları kaybetme.
    const tablo = (adim: TurAdimi) => {
      const h = k?.[adim];
      return h && typeof h === 'object' && !Array.isArray(h) ? h : {};
    };
    return { boya: tablo('boya'), bul: tablo('bul'), kesfet: tablo('kesfet'), miknatis: tablo('miknatis'), soyle: tablo('soyle') };
  } catch { /* bozuk kayıt: baştan */ }
  return { boya: {}, bul: {}, kesfet: {}, miknatis: {}, soyle: {} };
}

/** Bu harfte bu adımda yeni içerik sırası mı? */
export function yeniIcerikSirasi(adim: TurAdimi, harf: string, tur: 'siradaki' | 'tamamlanan' = 'siradaki'): boolean {
  if (TEST_MODU && new URLSearchParams(location.search).has('tur2')) return true;
  const n = turSayisi(adim, harf);
  // Adım geçilince sayaç zaten arttı. Yazı defteri, biten turdaki resmi ve sesi kullanır.
  return yeniTurMu(tur === 'tamamlanan' ? Math.max(0, n - 1) : n);
}

/** Bu harfte bu adım kaç kez bitti. */
export const turSayisi = (adim: TurAdimi, harf: string) => sayi(oku()[adim][harf]);
const sayi = (n: number) => Number.isSafeInteger(n) && n > 0 ? n : 0;
/** Adım bitti: sıradaki açılışta öbür içerik gelir. */
export function turBitti(adim: TurAdimi, harf: string) {
  const k = oku();
  k[adim][harf] = sayi(k[adim][harf]) + 1;
  try { dersKaydiniYaz(ANAHTAR, JSON.stringify(k)); } catch { /* kayıt yazılamasa da ders sürer */ }
}
