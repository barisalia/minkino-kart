// Minik Doktor · Y12 "Lokum'un Üşümesi" (ikinci dalga; Lokum'un üçüncü gelişi). Senaryo: ekip/senaryo/DOKTOR-Y12-USUME.md.
// Sekiz adım, hepsi yakın planda; her adımda gerçek bir el hareketi:
//   1 kar tanelerine dokunup süpür · 2 patileri sağa sola ovuştur (mavi → pembe) · 3 ıslak çorabı çekip çıkar, yün çorabı
//   ayağa sürükle · 4 battaniyeyi omuzlara sürükle · 5 ıhlamur dalını fincana at, demliği fincanın üstünde eğ, kaşıkla karıştır
//   · 6 fincanın üstünde yukarı doğru üfle, sonra fincanı ağzına götür · 7 kulaklığı başa sürükle, fırlayan kulağı yerine it
//   · 8 patiye basılı tut: sıcaklık göğse yayılır; ardından defter (çıkartma ve damga).
// Komik yanlış hamleler: çorap kulağa → kulağın ucunda sallanır; battaniye başa → "Ce-e!"; üflemeden içirme → Lokum kendisi
// üfler, yanakları balon; çok hızlı karıştırma → yaprak Kino'nun burnuna yapışır, Kino hapşırır.
// Gizli sürpriz: Kino'ya üç dokunuş → Kino da titrer, Lokum battaniyeyi paylaşır.
// Her oynayışta değişen: kar tanelerinin yeri, çorabın rengi, battaniyenin deseni, fincanın rengi, fırlayan kulak.
// Saf veri ve hesap: DOM yok, birim testleri buradan sınar.
import type { AletSorusu } from '../vaka-kit/dusunme';
import type { SaymaSorusu } from '../vaka-kit/sayma';
import { HUB, type Nokta, type Yas } from '../vaka/veri';

const dizi = (ad: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i}`);
export const RENKLER = ['sari', 'mavi', 'yesil'] as const;
export const DESENLER = ['puantiye', 'kalp', 'yildiz'] as const;

/** Paketin çizimleri (assets/doktor/usume/<ad>.webp). */
export const USU = {
  fon: 'usu-fon',
  /** yakın plandaki Lokum: aynı gövde (oturuyor, bacaklar önde); yalnız yüz, kulak ve patiler değişir */
  bas: {
    titrek0: 'lk-yakin-titrek-0', titrek1: 'lk-yakin-titrek-1', kirp: 'lk-yakin-kirp', kikir: 'lk-yakin-kikir', gulen: 'lk-yakin-gulen',
    sisik: 'lk-yakin-sisik', yudum: 'lk-yakin-yudum', ohh: 'lk-yakin-ohh', cee: 'lk-yakin-cee', sicak: 'lk-yakin-sicak',
  },
  /** patilerin rengi: buz mavisi → pembe (üç kademe; patiler ayrı katman) */
  pati: dizi('lk-pati', 3),
  kar: dizi('kar-tane', 3), karErir: dizi('kar-erir', 2),
  corapIslak: 'corap-islak', corapYun: RENKLER.map(r => 'corap-' + r), corapAyakta: RENKLER.map(r => 'corap-ayakta-' + r), corapKulak: 'corap-kulak', birikinti: 'su-birikinti',
  battaniye: DESENLER.map(d => 'battaniye-' + d), battaniyeOmuz: DESENLER.map(d => 'battaniye-omuz-' + d), battaniyeBas: 'battaniye-bas',
  fincan: ['fincan-pembe', 'fincan-mavi'], fincanDolu: ['fincan-dolu-pembe', 'fincan-dolu-mavi'], ihlamur: 'ihlamur-dal', yaprak: 'ihlamur-yaprak',
  demlik: 'demlik', demlikEgik: 'demlik-egik', kasik: 'kasik', buhar: dizi('buhar', 3), dokulme: dizi('dokulme', 2),
  kulaklik: 'kulaklik', kulaklikBasta: 'kulaklik-basta', kulakFirla: ['lk-yakin-firla-sag', 'lk-yakin-firla-sol'],
  isilti: dizi('isilti', 2), sicaklik: dizi('sicaklik', 3),
  masaBekle: ['lk-masa-titrek-0', 'lk-masa-titrek-1'], masaKirp: 'lk-masa-kirp', masaSevinc: ['lk-masa-sevinc-0', 'lk-masa-sevinc-1'],
  masaSon: ['lk-masa-son-0', 'lk-masa-son-1', 'lk-masa-son-2'],
  kinoTitrek: dizi('kino-titrek', 2),
  cikartma: 'cikartma-usu', konfeti: dizi('konfeti-usu', 2),
} as const;
const duz = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(duz) : x && typeof x === 'object' ? Object.values(x).flatMap(duz) : []);
export const USU_DOSYALAR: readonly string[] = duz(USU);
// Beş kapanış pozunun kendi desen ve çorap katmanları. Sarı ve puantiye temel pozda.
export const MASA_POZLARI = [...USU.masaSevinc, ...USU.masaSon];
export const USU_SECIM = MASA_POZLARI.flatMap(poz =>
  [...DESENLER.slice(1), ...RENKLER.slice(1)].map(ek => poz + '-' + ek));
/** Dikenli Pati'den aynen kullanılanlar (assets/doktor/vaka/): defter sayfası ve damga. */
export const PAYLASILAN: readonly string[] = ['defter-fon', 'damga', 'damga-basili', 'damga-izi'];

const boyut = (adlar: readonly string[], b: readonly [number, number]) => Object.fromEntries(adlar.map(a => [a, b]));
export const TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  'usu-fon': [2048, 1152], ...boyut([...Object.values(USU.bas), ...USU.pati], [2048, 1152]),
  ...boyut(USU.kar, [120, 120]), ...boyut(USU.karErir, [160, 120]),
  'corap-islak': [400, 400], ...boyut(USU.corapYun, [400, 400]), ...boyut(USU.corapAyakta, [2048, 1152]), 'corap-kulak': [300, 400], 'su-birikinti': [400, 160],
  ...boyut(USU.battaniye, [600, 600]), ...boyut(USU.battaniyeOmuz, [2048, 1152]), 'battaniye-bas': [2048, 1152],
  ...boyut([...USU.fincan, ...USU.fincanDolu], [400, 400]), 'ihlamur-dal': [300, 300], 'ihlamur-yaprak': [120, 120],
  demlik: [500, 500], 'demlik-egik': [500, 500], kasik: [400, 400], ...boyut(USU.buhar, [300, 400]), ...boyut(USU.dokulme, [200, 300]),
  kulaklik: [600, 400], 'kulaklik-basta': [2048, 1152], ...boyut(USU.kulakFirla, [2048, 1152]),
  ...boyut(USU.isilti, [200, 200]), ...boyut(USU.sicaklik, [600, 600]),
  ...boyut([...USU.masaBekle, USU.masaKirp, ...USU.masaSevinc, ...USU.masaSon], [1000, 940]),
  ...boyut(USU.kinoTitrek, [640, 620]), 'cikartma-usu': [300, 300], ...boyut(USU.konfeti, [400, 400]),
};
export const OPAK: readonly string[] = [USU.fon];
const KARE = 1000 / 12;
export const KARE_MS = { titrek: KARE, erir: KARE, buhar: KARE, dokulme: KARE, isilti: KARE, sicaklik: KARE, konfeti: KARE } as const;

// ——— masa: Lokum, Y7'deki yerinde (aynı kutu); tuvalde karın (560, 560), göğüs (560, 470)
export const MASA = {
  lokum: HUB.zipzip,
  dokunma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 500 } as Nokta,
  gogus: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 470 } as Nokta,
  yaklasma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 480, olcek: 2.2 },
} as const;
export const HASTA_DUGMESI: readonly [number, number] = [340, 320];

// ——— yakın plan (2048 × 1152): baş ekseni x 900; Lokum oturuyor, bacaklar önde
export const YAKIN = {
  agiz: { x: 900, y: 470 } as Nokta, burun: { x: 900, y: 420 } as Nokta,
  /** başın tepesi (kulaklık ve battaniyenin "yanlış" yeri) */ bas: { x: 900, y: 200 } as Nokta,
  /** kulaklar: ekrana göre solda beyaz, sağda turuncu (bütün uygulamada böyle) */ kulak: [{ x: 640, y: 260 }, { x: 1160, y: 260 }] as readonly Nokta[],
  omuz: { x: 900, y: 620 } as Nokta,
  /** patiler (ovma) */ pati: { x: 900, y: 780, rx: 300, ry: 110 },
  /** ayaklar (çorap): patilerin iki yanında, şeridin üstünde (y ≤ 900; şerit telefonda y ≈ 920'den başlar) */ ayak: [{ x: 560, y: 860 }, { x: 1240, y: 860 }] as readonly Nokta[],
  /** masa: fincan, demlik, ıhlamur */ fincan: { x: 330, y: 760 } as Nokta, demlikYeri: { x: 250, y: 470 } as Nokta, dalYeri: { x: 178, y: 560 } as Nokta, kasikYeri: { x: 600, y: 600 } as Nokta,
} as const;
export const MENZIL = 150;
const elipste = (p: Nokta, e: { x: number; y: number; rx: number; ry: number }): boolean => ((p.x - e.x) / e.rx) ** 2 + ((p.y - e.y) / e.ry) ** 2 <= 1;
export const yakin = (p: Nokta, q: Nokta, r = MENZIL): boolean => Math.hypot(p.x - q.x, p.y - q.y) <= r;
export const patideMi = (p: Nokta): boolean => elipste(p, YAKIN.pati);
/** kar tanelerinin aday yerleri (tulum ve kulaklar); her oynayışta yaşa göre n tanesi seçilir */
export const KAR_ADAYLARI: readonly Nokta[] = [
  { x: 620, y: 240 }, { x: 1180, y: 250 }, { x: 740, y: 595 }, { x: 1060, y: 595 }, { x: 900, y: 710 }, { x: 730, y: 755 }, { x: 1070, y: 755 }, { x: 900, y: 570 },
  { x: 615, y: 435 }, { x: 1185, y: 435 },
];
export function karSec(n: number, rast: () => number): Nokta[] {
  const a = [...KAR_ADAYLARI];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  // kulaktaki tanelerden biri her zaman olsun (son tane kulaktan silkelenince kulak "pırr")
  const secilen = a.slice(0, n);
  if (!secilen.some(p => p.y < 300)) secilen[secilen.length - 1] = KAR_ADAYLARI[0];
  return secilen;
}

export type Asama = 'giris' | 'canta' | 'kar' | 'ov' | 'corap' | 'battaniye' | 'ihlamur' | 'ic' | 'kulaklik' | 'sicak' | 'defter' | 'kutlama' | 'son';
export const ADIMLAR: readonly Asama[] = ['kar', 'ov', 'corap', 'battaniye', 'ihlamur', 'ic', 'kulaklik', 'sicak'];

export interface Zorluk { kar: number; ov: number; ovYolu: number; tur: number; ufle: number; sicakMs: number; }
export const ZORLUK: Record<Yas, Zorluk> = {
  '2-3': { kar: 4, ov: 2, ovYolu: 360, tur: 1, ufle: 1, sicakMs: 1000 },
  '4': { kar: 6, ov: 3, ovYolu: 420, tur: 2, ufle: 2, sicakMs: 1300 },
  '5+': { kar: 8, ov: 3, ovYolu: 480, tur: 3, ufle: 3, sicakMs: 1600 },
};

// ——— adımların saf hesabı
/** Ovma: patilerin üstünde sağa sola gidip gelme; yol birikir, kademe artar (0…hedef). */
export interface Ovma { yol: number; yon: number; donus: number; }
export const ovmaBaslangici = (): Ovma => ({ yol: 0, yon: 0, donus: 0 });
export function ovmaAdimi(o: Ovma, dx: number): Ovma {
  const s = Math.sign(dx);
  return { yol: o.yol + Math.abs(dx), yon: s || o.yon, donus: o.donus + (s && o.yon && s !== o.yon ? 1 : 0) };
}
/** ovma kademesi: yol ve en az iki yön dönüşü gerekir (tek yönde sürmek ovma değildir) */
export const ovmaKademesi = (o: Ovma, hedefYol: number, kademe: number): number => (o.donus < 2 ? 0 : Math.min(kademe, Math.floor((o.yol / hedefYol) * kademe)));

/** Karıştırma: kaşığın fincan çevresindeki açısı birikir; bir tur = 2π. Hızlı karıştırma (rad/ms) yaprağı fırlatır. */
export const HIZLI_KARISTIR = 0.02;
export function aciFarki(once: number, simdi: number): number { let d = simdi - once; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }

/** Üfleme: fincanın üstünde yukarı doğru en az bu kadar kaydırma bir üfleme sayılır. */
export const UFLE_YOLU = 140;
/** Kulaklık takılınca fırlayan kulak: yaşa göre 1–2 kez fırlar, her seferinde bir dokunuşla yerine gider. */
export const KULAK_FIRLAMA: Record<Yas, number> = { '2-3': 1, '4': 1, '5+': 2 };

// ——— gizli sürpriz
export const GIZLI_PENCERE = 1500;

// ——— aletler (şerit: yün çorap, battaniye, demlik, kulaklık; masada fincan, dal, kaşık)
export type AletAdi = 'corap' | 'battaniye' | 'demlik' | 'dal' | 'kasik' | 'fincan' | 'kulaklik';
export interface AletOlcu { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number]; kaldir?: number; }
export const ALETLER: Readonly<Record<AletAdi, AletOlcu>> = {
  corap: { g: 300, y: 300, tut: [0.5, 0.25], uc: [0.5, 0.7] },
  battaniye: { g: 420, y: 420, tut: [0.5, 0.2], uc: [0.5, 0.5] },
  demlik: { g: 380, y: 380, tut: [0.75, 0.45], uc: [40 / 500, 290 / 500] },
  dal: { g: 220, y: 220, tut: [0.7, 0.8], uc: [0.3, 0.3] },
  kasik: { g: 300, y: 300, tut: [0.8, 0.8], uc: [0.25, 0.25] },
  fincan: { g: 300, y: 300, tut: [0.75, 0.6], uc: [0.4, 0.3] },
  kulaklik: { g: 420, y: 280, tut: [0.5, 0.3], uc: [0.5, 0.5] },
};
export const KAPANIS = { parlama: 450, kamera: 430, sevinc: 1100 } as const;

/** Sözler: Lokum (lu-) ve Kino (ku-). Her birinin ikinci söyleyişi SOZLER_2'de; kayıtlar doktor/araclar/yeni-vaka-ses.mts. */
export const SOZLER = {
  'lu-merhaba': 'Hav! Ç-çok ü-üşüdüm doktor!', 'lu-canta': 'Brr! Çanta da mı soğuk?', 'lu-gidik': 'Hi hi! Gıdıklanıyor!', 'lu-kulak-corap': 'Kulak çorabı! Hi hi!',
  'lu-cee': 'Kuku! Neredeyim ben?', 'lu-fuu': 'Fuu fuu!', 'lu-ohh': 'Ohh, sıcacık!', 'lu-isindim': 'Hiç üşümüyorum! Hav!', 'lu-son': 'Battaniyemi paylaşalım!',
  'ku-isin': 'Üşüyünce sarılır, sıcak bir şey içeriz.', 'ku-brr': 'Brrr! Hava buz gibi!',
} as const;
export type SozAdi = keyof typeof SOZLER;
export const SOZLER_2: Readonly<Record<SozAdi, string>> = {
  'lu-merhaba': 'Doktor! D-dişlerim takırdıyor!', 'lu-canta': 'Çanta geldi! Brr!', 'lu-gidik': 'Hi hi! Patilerim gıdıklanıyor!', 'lu-kulak-corap': 'Çorap kulağıma takıldı!',
  'lu-cee': 'Buradayım! Ce-e!', 'lu-fuu': 'Ben de üflerim! Fuu!', 'lu-ohh': 'Mmm, içim ısındı!', 'lu-isindim': 'Sıcacık oldum! Hav hav!', 'lu-son': 'Gel Kino, birlikte ısınalım!',
  'ku-isin': 'Isınmak için sarılalım.', 'ku-brr': 'Br-br! Ben de üşüdüm!',
};
export const soyleyis = (ad: string, rast: () => number): string => (ad in SOZLER_2 && rast() < 0.5 ? ad + '-2' : ad);
export const SES_ADLARI: readonly string[] = Object.keys(SOZLER).flatMap(a => [a, a + '-2']);
/** Efektler: yeni efekt üretilmez; Doktor kütüphanesinden (assets/doktor/<vaka>/ses/). */
export const EFEKT = {
  takir: 'b-brr', fis: 'e-fis', pirr: 'k-cirp', ov: 'y-ov', slop: 'y-sapir', sar: 'kz-pof', dok: 'a-yudum', karistir: 'y-calkala', ufle: 'h-nefes',
  hapsu: 'k-hapsu', yudum: 'g-yudum', tak: 'e-tik', sicak: 'g-sicak', damga: 'd-damga', konfeti: 'kl-patlangic',
} as const;
export const EFEKTLER: readonly string[] = Object.values(EFEKT);

// ——————————————————————————— her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11; vaka-kit/cesit.ts)
/** Oynayışın değişen ayrıntıları; sahnedeki eski sırayla aynı (test kipindeki sabit dizi aynı değerleri verir). Birim testi buradan sınar. */
export function usumeCesitSec(rast: () => number, kar: number) {
  const karlar = karSec(kar, rast);
  const renk = Math.floor(rast() * RENKLER.length) % RENKLER.length, desen = Math.floor(rast() * DESENLER.length) % DESENLER.length;
  const fincanRengi = rast() < 0.5 ? 0 : 1, firlayanKulak = rast() < 0.7 ? 0 : 1;
  return { karlar, renk, desen, fincanRengi, firlayanKulak };
}

// ——————————————————————————— 5+ düşünme katmanı (vaka-kit/dusunme.ts): "Hangi alet?" — Kino aleti söylemez, derdi anlatır
export const DUSUNME_SOZLER = {
  'kd-usume-soru': "Lokum'un kulakları buz gibi. Ne takalım?",
  'kd-usume-ipucu': "Başa takılan, kulakları ısıtan bir şey lazım!",
  'kd-usume-say-soru': "Lokum kar içinde kalmış! Kaç kar tanesi var? Birlikte sayalım!",
  'kd-usume-say-son': "Sekiz kar tanesi! Haydi, süpürelim!",
} as const;
export const DUSUNME_5: readonly AletSorusu[] = [
  { tur: 'alet', asama: 'kulaklik', dogru: 'kulaklik', dogruAdi: 'kulaklık', yanlislar: ['corap', 'battaniye'], soru: 'kd-usume-soru', ipucu: 'kd-usume-ipucu' },
];

// 5+ sayma (vaka-kit/sayma.ts): kar adımının başında Lokum'un üstündeki kar taneleri sayılır (Kino "Bir!", "İki!"…), sonra süpürülür.
// 5+'ta kar tanesi sayısı sabit (ZORLUK['5+'].kar); toplam sözü bu sayıyı söyler (birim testi sınar).
export const SAYMA_ADET = ZORLUK['5+'].kar;
export const SAYMA_5: readonly SaymaSorusu[] = [
  { tur: 'say', asama: 'kar', soru: 'kd-usume-say-soru', son: 'kd-usume-say-son' },
];
