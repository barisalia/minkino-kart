import dersler from './harfler.json';
import { resim } from './resimler';
import { kelimeResmi } from './kelime-resmi';
import { ekKutuKartlari } from './kutu-ek-resimler';

type Ders = typeof dersler[number];
export type KutuKarti = { id: string; ad: string; gorsel: string; ses: string };

function dersKarti(ders: Ders): KutuKarti {
  return { id: ders.id, ad: ders.example, gorsel: resim(ders.id), ses: ders.id + '-label' };
}

export const kartlar = dersler.map(dersKarti);
const kelimeler = ['at', 'bal', 'masa', 'pil', 'su', 'zil'];
export const baskaOrnekler: KutuKarti[] = kelimeler.map(k => ({
  id: k, ad: k[0].toLocaleUpperCase('tr') + k.slice(1), gorsel: kelimeResmi(k)!, ses: 'kutu-ad-' + k
}));

// Her turda bir doğru resim olsun. Ğ, Türkçede kelimenin içinde aranır.
function eslesir(ad: string, ders: Ders) {
  const kelime = ad.toLocaleLowerCase('tr');
  return ders.lower === 'ğ' ? kelime.includes('ğ') : kelime.startsWith(ders.lower);
}

const ortamlar = [
  ['01','03','04','06','10','11','15','16','17','26'],
  ['02','07','12','14','19','20','29'],
  ['02','08','09','18','19','24','25','28'],
  ['05','13','21','22','23','27'],
  ['03','04','09','11','12','14','17','19'],
  ['05','13','18','21','22','24','25'],
];

function karistir<T>(liste: T[], rastgele:()=>number) {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}

/** Bugünün gün numarası (yerel saat): ikinci sözcük gün içinde aynı kalır, günden güne sırayla değişir. */
export const bugunNo = (t = new Date()) => Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);

/** havuz: sözcük havuzunun bu harfe ait, resmi gelmiş ders sözcükleri (sozcuk-havuzu.ts → havuzDersKartlari).
 *  Varsa ikinci sözcük, eski ikinci sözcük ile havuz sözcükleri arasında her gün sırayla değişir; yoksa hep eskisi. */
/**
 * yeniTur (harf ikinci kez oynanınca, ikinci-tur.ts): iki sözcüğün ikisi de örnek kartın dışından; ilk turun gün içindeki
 * ikinci sözcüğü de değil (aday yeterse). Aday ikiden azsa ilk turla aynı.
 */
export function kutuTurlari(ders: Ders, secenekSayisi=3, rastgele=Math.random, havuz: KutuKarti[]=[], gun=bugunNo(), yeniTur=false) {
  const ilk = dersKarti(ders);
  const eski = [...baskaOrnekler, ...ekKutuKartlari, ...kartlar].find(k =>
    k.id !== ilk.id && (k.id !== 'yogurt' || ders.lower === 'ğ') && eslesir(k.ad, ders));
  const adaylar = [...(eski ? [eski] : []), ...havuz.filter(k => k.ad !== ilk.ad && k.ad !== eski?.ad)];
  const n = adaylar.length, gunden = (l: KutuKarti[], k: number) => l[(((gun + k) % l.length) + l.length) % l.length];
  // İkinci sözcüğün harfleri tuştur; yedi harften uzunu (salyangoz, oyuncak ayı) telefonda tek sıraya sığmaz. Kısası varsa o seçilir;
  // uzun sözcük yeni turda örnek sözcük (birinci kart) olarak yine görünür.
  const uzun = (k: KutuKarti) => k.ad.length > 7, kisalar = adaylar.filter(k => !uzun(k));
  const ikinci = n ? gunden(kisalar.length ? kisalar : adaylar, 0) : undefined;
  const kalan = adaylar.map((_, k) => gunden(adaylar, k + 1)).filter(k => k !== ikinci);
  const yeniler = n >= 3 ? kalan.slice(0, 2) : [kalan[0], ikinci!];
  const hedefler = yeniTur && n >= 2 ? (uzun(yeniler[1]) ? yeniler.reverse() : yeniler) : ikinci ? [ilk, ikinci] : [ilk];
  const uygun = kartlar.filter(k => !eslesir(k.ad, ders));
  const ortam = karistir(ortamlar.filter(grup => grup.includes(ders.id)), rastgele)[0] ?? [];
  const yakindakiler = karistir(uygun.filter(k => ortam.includes(k.id)), rastgele);
  const digerleri = karistir(uygun.filter(k => !ortam.includes(k.id)), rastgele);
  const yanlislar = [...yakindakiler, ...digerleri];
  return hedefler.map((hedef, i) => ({
    hedef, secenekler: karistir([hedef, ...yanlislar.slice(i * 2, i * 2 + secenekSayisi-1)], rastgele)
  }));
}
