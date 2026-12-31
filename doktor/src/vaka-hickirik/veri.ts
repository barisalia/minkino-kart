// Minik Doktor · Y11 "Zıpzıp'ın Hıçkırığı" (ikinci dalga; Zıpzıp'ın ikinci gelişi). Senaryo ve parça listesi:
// ekip/senaryo/DOKTOR-Y11-HICKIRIK.md (onay sahnesi ekip/doktor/y11/y11-anahtar-sahne.png, yönetici 25 Kasım 06:55).
// Sekiz adım, hepsi yakın planda; her adımda gerçek bir el hareketi:
//   1 stetoskopla dinle, "hık" anında başlığı yerinde tut · 2 başın üstünden yükselen hık baloncuklarını patlat
//   3 kulplu kupayı ağzına kısa kısa götür (yudum) · 4 balonu ağzına tut, parmağını yavaşça yukarı kaydır (yavaş üfle)
//   5 omzunun arkasından bakan Kino'ya dokun: "Böö!" · 6 tüyle karnını gıdıkla · 7 son dinleme: hıçkırık yok!
//   8 deftere çıkartmayı yapıştır, damgayı bas.
// Komik yanlış hamleler: kupa çok çabuk → "hık-hık" (hıçkırık ikiye katlanır); kupa çok uzun → su burundan "fışş", Kino
// ıslanır; balon hızlı → "pırrt" diye kaçar; tüy burna → "hapşuu". Gizli sürpriz: Kino'ya hızlı üç dokunuş → Kino hıçkırır.
// Her oynayışta değişen: hıçkırık ritmi ve tınısı, Kino'nun saklandığı yan, balonun rengi, baloncukların yükseliş yolu.
// Saf veri ve hesap: DOM yok, birim testleri buradan sınar.
import type { AletSorusu } from '../vaka-kit/dusunme';
import type { SaymaSorusu } from '../vaka-kit/sayma';
import { HUB, type Kutu, type Nokta, type Yas } from '../vaka/veri';

const dizi = (ad: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i}`);

/** Paketin çizimleri (assets/doktor/hickirik/<ad>.webp). Adlar brief'le birebir (DOKTOR-Y11-HICKIRIK.md). */
export const HIK = {
  fon: 'hik-fon',
  /** yakın plandaki Zıpzıp: aynı gövde, belden yukarı; yalnız yüz, kulak ve patiler değişir */
  bas: {
    yakin: 'zz-yakin', kirp: 'zz-yakin-kirp', hik0: 'zz-yakin-hik-0', hik1: 'zz-yakin-hik-1', hik2: 'zz-yakin-hik-2',
    gulp: 'zz-yakin-gulp', puskur: 'zz-yakin-puskur', ohh: 'zz-yakin-ohh',
    nefesAl: 'zz-yakin-nefes-al', nefesVer: 'zz-yakin-nefes-ver', nefesHizli: 'zz-yakin-nefes-hizli',
    boo: 'zz-yakin-boo', kahkaha0: 'zz-yakin-kahkaha-0', kahkaha1: 'zz-yakin-kahkaha-1', kahkaha2: 'zz-yakin-kahkaha-2', hapsu: 'zz-yakin-hapsu',
    bekle: 'zz-yakin-bekle', sevinc: 'zz-yakin-sevinc', agizKapa: 'zz-yakin-agiz-kapa', gidik0: 'zz-yakin-gidik-0', gidik1: 'zz-yakin-gidik-1', utangac: 'zz-yakin-utangac',
  },
  /** masadaki Zıpzıp (Y1'in masa kutusu, 1000 × 940) */
  masaBekle: ['zz-masa-hik-0', 'zz-masa-hik-1'], masaKirp: 'zz-masa-kirp', masaSevinc: ['zz-masa-sevinc-0', 'zz-masa-sevinc-1'],
  masaSon: ['zz-masa-takla-0', 'zz-masa-takla-1', 'zz-masa-takla-2', 'zz-masa-takla-3', 'zz-masa-son'],
  hikBalon: dizi('hik-balon', 3), hikBalonPat: dizi('hik-balon-pat', 2), hikDalga: 'hik-dalga',
  kalpTik: dizi('kalp-tik', 2), kalpHik: 'kalp-hik', notaHik: 'nota-hik',
  kupa: ['kupa-dolu', 'kupa-yari', 'kupa-az', 'kupa-bos'], yudum: dizi('yudum', 2), fiss: dizi('fiss', 2),
  balon: dizi('balon', 3), balonRenk: ['balon-mavi', 'balon-pembe'], balonSon: 'balon-son', balonKac: dizi('balon-kac', 2),
  kinoSakli: ['kino-sakli-sol', 'kino-sakli-sag'], kinoBoo: 'kino-boo', kinoIslak: dizi('kino-islak', 2), kinoHik: dizi('kino-hik', 3),
  tuy: 'tuy', tuyEgik: 'tuy-egik', tuyUcus: dizi('tuy-ucus', 2), hapsuBulut: 'hapsu-bulut',
  /** tam stetoskop: kulaklıkları ve yuvarlak başlığı var (Dikenli Pati'ninki Kino'nun manşetine girer, tek başına kesik duruyordu; 23 Aralık) */
  steto: 'hik-steto', stetoDinle: 'hik-steto-dinle',
  cikartma: 'cikartma-hik', konfeti: dizi('konfeti', 2),
} as const;
const duz = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(duz) : x && typeof x === 'object' ? Object.values(x).flatMap(duz) : []);
export const HIK_DOSYALAR: readonly string[] = duz(HIK);
/** Dikenli Pati'den aynen kullanılanlar (assets/doktor/vaka/): Zıpzıp'ın defter sayfası, damga (ikinci geliş: aynı defter). */
export const PAYLASILAN: readonly string[] = ['defter-fon', 'damga', 'damga-basili', 'damga-izi', 'cikartma-soyulma-0', 'cikartma-soyulma-1', 'cikartma-soyulma-2'];

const boyut = (adlar: readonly string[], b: readonly [number, number]) => Object.fromEntries(adlar.map(a => [a, b]));
/** Çizimlerin tuval boyutu (px). */
export const TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  'hik-fon': [2048, 1152], ...boyut(Object.values(HIK.bas), [2048, 1152]),
  ...boyut([...HIK.masaBekle, HIK.masaKirp, ...HIK.masaSevinc, ...HIK.masaSon], [1000, 940]),
  ...boyut(HIK.hikBalon, [240, 240]), ...boyut(HIK.hikBalonPat, [260, 260]), 'hik-dalga': [300, 200],
  ...boyut(HIK.kalpTik, [200, 200]), 'kalp-hik': [240, 240], 'nota-hik': [160, 160],
  ...boyut(HIK.kupa, [600, 600]), ...boyut(HIK.yudum, [160, 160]), ...boyut(HIK.fiss, [400, 300]),
  ...boyut([...HIK.balon, ...HIK.balonRenk, HIK.balonSon], [600, 600]), ...boyut(HIK.balonKac, [400, 400]),
  ...boyut([...HIK.kinoSakli, HIK.kinoBoo], [600, 700]), ...boyut([...HIK.kinoIslak, ...HIK.kinoHik], [640, 620]),
  'hik-steto': [600, 600], 'hik-steto-dinle': [600, 600], tuy: [600, 600], 'tuy-egik': [600, 600], ...boyut(HIK.tuyUcus, [300, 300]), 'hapsu-bulut': [500, 400],
  'cikartma-hik': [300, 300], ...boyut(HIK.konfeti, [400, 400]),
};
export const OPAK: readonly string[] = [HIK.fon];
export const KARE_MS = { hik: 110, pat: 90, kalp: 160, yudum: 120, fiss: 110, kac: 90, kino: 140, ucus: 120, konfeti: 160, kahkaha: 150 } as const;

// ——— masa: Zıpzıp, Y1'deki yerinde (aynı kutu). Masa karelerinde baş merkezi (575, 300), ağız (575, 372) (brief).
export const MASA = {
  zipzip: HUB.zipzip,
  agiz: { x: HUB.zipzip.sol + 575, y: HUB.zipzip.ust + 372 } as Nokta,
  gogus: { x: HUB.zipzip.sol + 575, y: HUB.zipzip.ust + 560 } as Nokta,
  yaklasma: { x: HUB.zipzip.sol + 575, y: HUB.zipzip.ust + 420, olcek: 2.1 },
} as const;
export const HASTA_DUGMESI: readonly [number, number] = [340, 420];

// ——— yakın plan (2048 × 1152; onay sahnesinin ölçüleri, yönetici 25 Kasım): baş ekseni x 860, ağız (860, 520), karın (860, 760)
export const YAKIN = {
  agiz: { x: 860, y: 520 } as Nokta, burun: { x: 860, y: 470 } as Nokta,
  /** dinlerken çıkan kalp ve nota: gövdenin iki yanında, koltuğun üstünde yükselir (yüze ve göze binmez) */ kalpYeri: { x: 1105, y: 720 }, kalpHikYeri: { x: 1150, y: 760 }, notaYeri: { x: 625, y: 650 },
  /** stetoskobun dinlediği göğüs (ağız ile karın arası; ağzı ve karnı kapsamaz) */ gogus: { x: 860, y: 625, r: 90 },
  /** tüyün gıdıkladığı karın (alet şeridinin üstünde) */ karin: { x: 860, y: 810, rx: 300, ry: 115 },
  /** hık baloncuğu ağızdan (agiz) küçücük çıkar, yanağın yanından dolanıp büyür ve buradan yukarı yükselir (yuvarlak, kuyruksuz) */ balonCikis: { x: 1090, y: 250 } as Nokta,
  /** Kino'nun saklandığı yerler: Zıpzıp'ın sol ve sağ omzunun arkası (resmin kutusu, 600 × 700 tuvalin yarısı) */
  // köşedeki Kino'yla aynı boy; önlüğün kesik altı alet tepsisinin arkasında kalır (tepsi 946'da başlar)
  sakli: [{ sol: 170, ust: 402, g: 500, y: 583 }, { sol: 1050, ust: 402, g: 500, y: 583 }] as readonly Kutu[],
  /** defter: Dikenli Pati'nin sayfası (paylaşılan), yakın planın üstünde tam ekran */
  defter: { sol: 0, ust: 0, g: 2048, y: 1152 } as Kutu,
} as const;
const elipste = (p: Nokta, e: { x: number; y: number; rx: number; ry: number }): boolean => ((p.x - e.x) / e.rx) ** 2 + ((p.y - e.y) / e.ry) ** 2 <= 1;
export const gogusteMi = (p: Nokta): boolean => Math.hypot(p.x - YAKIN.gogus.x, p.y - YAKIN.gogus.y) <= YAKIN.gogus.r;
export const karindaMi = (p: Nokta): boolean => elipste(p, YAKIN.karin);
export const AGIZ_MENZILI = 170;
export const agizdaMi = (p: Nokta): boolean => Math.hypot(p.x - YAKIN.agiz.x, p.y - YAKIN.agiz.y) <= AGIZ_MENZILI;
export const BURUN_MENZILI = 110;
export const burundaMi = (p: Nokta): boolean => Math.hypot(p.x - YAKIN.burun.x, p.y - YAKIN.burun.y) <= BURUN_MENZILI;

export type Asama = 'giris' | 'canta' | 'dinle' | 'baloncuk' | 'su' | 'balon' | 'sakla' | 'gidik' | 'sondinle' | 'defter' | 'kutlama' | 'son';
export const ASAMALAR: readonly Asama[] = ['giris', 'canta', 'dinle', 'baloncuk', 'su', 'balon', 'sakla', 'gidik', 'sondinle', 'defter', 'kutlama', 'son'];
/** Senaryonun sekiz adımı. */
export const ADIMLAR: readonly Asama[] = ['dinle', 'baloncuk', 'su', 'balon', 'sakla', 'gidik', 'sondinle', 'defter'];
export const sonrakiAsama = (a: Asama): Asama => ASAMALAR[Math.min(ASAMALAR.length - 1, ASAMALAR.indexOf(a) + 1)];

export interface Zorluk {
  /** dinlerken yakalanacak "hık" */ yakala: number; /** patlatılacak baloncuk */ baloncuk: number; /** yudum */ yudum: number;
  /** balon nefesi */ nefes: number; /** tüyle gıdık yolu (px) */ gidik: number; /** son dinlemede hıçkırıksız geçecek süre (ms) */ sonDinle: number;
}
export const ZORLUK: Record<Yas, Zorluk> = {
  '2-3': { yakala: 2, baloncuk: 3, yudum: 3, nefes: 2, gidik: 500, sonDinle: 1200 },
  '4': { yakala: 3, baloncuk: 4, yudum: 3, nefes: 3, gidik: 700, sonDinle: 1500 },
  '5+': { yakala: 4, baloncuk: 5, yudum: 4, nefes: 4, gidik: 900, sonDinle: 1800 },
};

// ——— hıçkırık saati
/** Her oynayışta değişen hıçkırık: aralık (ms) ve tını (z-hik-0…2). Adımlar ilerledikçe seyrekleşir (sakinleşme). */
export interface Ritim { aralik: number; tini: number; }
export const RITIMLER: readonly number[] = [1700, 2050, 2400];
export const ritimSec = (rast: () => number): Ritim => ({ aralik: RITIMLER[Math.floor(rast() * RITIMLER.length) % RITIMLER.length], tini: Math.floor(rast() * 3) % 3 });
/** adıma göre aralık çarpanı: baloncukta sık (çocuğun patlatacak baloncuğu olsun), sonra seyrek; son dinleme ve defterde hıçkırık yok */
export const ARALIK_CARPANI: Partial<Record<Asama, number>> = { giris: 1.2, canta: 1.2, dinle: 1, baloncuk: 0.75, su: 1.05, balon: 1.25, sakla: 1.5, gidik: 1.7 };
/** bir sonraki hıçkırığa kalan süre: aralık × çarpan, ±%15 oynar */
export const sonrakiHik = (r: Ritim, a: Asama, rast: () => number): number | null => {
  const c = ARALIK_CARPANI[a];
  return c ? Math.round(r.aralik * c * (0.85 + rast() * 0.3)) : null;
};
/** Dinleme: "hık" başlık göğüsteyken olursa yakalanır. */
export const DINLE_PAYI = 60;

// ——— su
/** Yudum: kupa ağızda en az bu kadar durunca bir yudum sayılır; çıkıp yeniden gelmeden ikinci yudum olmaz. */
export const YUDUM_MS = 260;
/** Bir önceki yudumdan bu kadar kısa sürede yeniden içirilirse "çok çabuk": hıçkırık ikiye katlanır (yudum sayılmaz). */
export const ACELE_MS = 520;
/** Kupa ağızda bu kadar uzun kalırsa su burundan "fışş" (bir kez; sonra kupa kendiliğinden geri çekilir). */
export const FISS_MS = 1500;
export type YudumSonucu = 'yok' | 'yudum' | 'acele' | 'fiss';
export interface Su { yudum: number; agizda: number; sayildi: boolean; sonYudum: number; fiss: boolean; }
export const suBaslangici = (): Su => ({ yudum: 0, agizda: 0, sayildi: false, sonYudum: -1e9, fiss: false });
/** kupanın bu karedeki durumu: ağızda mı; dönen yeni durum ve olan şey */
export function suAdimi(s: Su, agizda: boolean, dt: number, an: number): { s: Su; olay: YudumSonucu } {
  if (!agizda) return { s: { ...s, agizda: 0, sayildi: false }, olay: 'yok' };
  const agizdaMs = s.agizda + dt;
  if (!s.sayildi && agizdaMs >= YUDUM_MS) {
    if (an - s.sonYudum < ACELE_MS) return { s: { ...s, agizda: agizdaMs, sayildi: true, sonYudum: an }, olay: 'acele' };
    return { s: { ...s, agizda: agizdaMs, sayildi: true, sonYudum: an, yudum: s.yudum + 1 }, olay: 'yudum' };
  }
  if (agizdaMs >= FISS_MS && !s.fiss) return { s: { ...s, agizda: agizdaMs, fiss: true }, olay: 'fiss' };
  return { s: { ...s, agizda: agizdaMs }, olay: 'yok' };
}
/** kupanın karesi: içtikçe boşalır (dolu, yarı, az, boş) */
export const kupaKaresi = (yudum: number, hedef: number): 0 | 1 | 2 | 3 => (yudum <= 0 ? 0 : yudum >= hedef ? 3 : yudum / hedef < 0.5 ? 1 : 2);

// ——— balon nefesi
/** Balon: ağızda tutulurken parmak yavaşça yukarı gittikçe dolar. Hızlı giderse "pırrt" kaçar. */
export const BALON_YOLU = 420;           // dolması için yukarı gidilecek yol (px)
export const BALON_HIZI = 1.7;           // px/ms: bundan hızlı yukarı → kaçar
/** balon ağza getirilince üflemeden önce bu kadar ağızda durur (getirirkenki yukarı hareket üfleme sayılmasın) */
export const BALON_OTURMA_MS = 200;
export interface Balon { dolu: number; }
/** `hiz`: parmağın yukarı hızı (px/ms), kare hızından bağımsız ortalama (vaka-kit/ortak.ts → ortalamaHiz) */
export function balonAdimi(b: Balon, yukari: number, hiz: number): { b: Balon; kacti: boolean } {
  if (yukari > 0 && hiz > BALON_HIZI) return { b: { dolu: 0 }, kacti: true };
  return { b: { dolu: Math.min(1, b.dolu + Math.max(0, yukari) / BALON_YOLU) }, kacti: false };
}
/** balonun karesi: 0 sönük, 1 yarım, 2 dolu */
export const balonKaresi = (dolu: number): 0 | 1 | 2 => (dolu < 0.34 ? 0 : dolu < 0.99 ? 1 : 2);
export const BALON_RENKLERI = ['sari', 'mavi', 'pembe'] as const;
export type BalonRengi = (typeof BALON_RENKLERI)[number];

// ——— gıdık
export const gidikAdimi = (birikim: number, yol: number, hedef: number): number => Math.min(hedef, birikim + Math.min(50, Math.max(0, yol)));

// ——— Kino'nun gizli hıçkırığı: kısa sürede üç dokunuş
export const GIZLI_PENCERE = 1500;
export function gizliDokunus(anlar: readonly number[], an: number): { anlar: number[]; tetik: boolean } {
  const yeni = [...anlar.filter(t => an - t <= GIZLI_PENCERE), an];
  return yeni.length >= 3 ? { anlar: [], tetik: true } : { anlar: yeni, tetik: false };
}

// ——— aletler: tuvalde (600 × 600) tutulan yer ve iş yapan uç, 0–1 oran
export type AletAdi = 'steto' | 'kupa' | 'balon' | 'tuy' | 'cikartma' | 'damga';
export interface AletOlcu { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number]; kaldir?: number; }
export const ALETLER: Readonly<Record<AletAdi, AletOlcu>> = {
  /** başlığı yukarıda tutulur: kulaklıklar yüzü örtmez; dinleyen ucu yuvarlak başlığın ortası */ steto: { g: 360, y: 360, tut: [0.5, 0.5], uc: [0.5, 124 / 600] },
  kupa: { g: 380, y: 380, tut: [440 / 600, 330 / 600], uc: [180 / 600, 170 / 600] },
  balon: { g: 420, y: 420, tut: [0.5, 560 / 600], uc: [0.5, 520 / 600] },
  tuy: { g: 360, y: 360, tut: [480 / 600, 500 / 600], uc: [140 / 600, 110 / 600] },
  cikartma: { g: 190, y: 190, tut: [0.5, 0.5], uc: [0.5, 0.5], kaldir: 30 },
  damga: { g: 300, y: 300, tut: [0.5, 0.3], uc: [0.5, 0.92], kaldir: 30 },
};
export const KAPANIS = { parlama: 450, kamera: 430, sevinc: 1100 } as const;

/** Sözler (duygu ve tepki; emir yok). Kayıtlar Zıpzıp'ın ve Kino'nun klonuyla (doktor/araclar/hickirik-ses.mts). */
export const SOZLER = {
  'zh-merhaba': 'Merhaba doktor! Hık! Hıçkırık tuttu! Hık!', 'zh-canta': 'Hık! Doktor çantası!', 'zh-gulp': 'Lıkır lıkır!', 'zh-hikhik': 'Hık-hık!',
  'zh-ohh': 'Ohh…', 'zh-kikir': 'Hi hi hi!', 'zh-hapsu': 'Hapşuu!', 'zh-gitti': 'Gitti! Hıçkırığım gitti!', 'zh-sonuncu': 'Bu sonuncuydu!',
  'zh-boo': 'Aaa! Kino!', 'zh-son': 'Artık kendim zıplıyorum!',
  'kh-yavas-ic': 'Yavaş yavaş içelim.', 'kh-yavas-nefes': 'Yavaş yavaş nefes alalım.', 'kh-boo': 'Böö!', 'kh-hik': 'Hık!',
} as const;
export type SozAdi = keyof typeof SOZLER;
/** Her sözün ikinci söyleyişi (`<ad>-2`): oyun her seferinde ikisinden birini seçer (test kipinde hep ilki). En çok üç kısa cümle. */
export const SOZLER_2: Readonly<Record<SozAdi, string>> = {
  'zh-merhaba': 'Doktor! Hık! Hıçkırığım tuttu! Hık!', 'zh-canta': 'Hık! Çantada ne var?', 'zh-gulp': 'Oh, lıkır lıkır!', 'zh-hikhik': 'Hık! Hık! İki tane oldu!',
  'zh-ohh': 'Oh, rahatladım…', 'zh-kikir': 'Hi hi! Çok komik!', 'zh-hapsu': 'Hap… hapşuu!', 'zh-gitti': 'Hıçkırık yok! Gitti gitti!', 'zh-sonuncu': 'Hık! Ama bu en sonuncusu!',
  'zh-boo': 'Aa! Beni şaşırttın!', 'zh-son': 'Bak, artık kendim zıplıyorum!',
  'kh-yavas-ic': 'Azar azar içelim.', 'kh-yavas-nefes': 'Yavaşça üfleyelim.', 'kh-boo': 'Buradayım! Hi hi!', 'kh-hik': 'Hık! Bana da geçti!',
};
/** bu oynayıştaki söyleyiş: ilki ya da ikincisi */
export const soyleyis = (ad: string, rast: () => number): string => (ad in SOZLER_2 && rast() < 0.5 ? ad + '-2' : ad);
/** bütün kayıt adları (ilk ve ikinci söyleyişler) */
export const SES_ADLARI: readonly string[] = Object.keys(SOZLER).flatMap(a => [a, a + '-2']);
/**
 * Efektler: yeni efekt üretilmez (yönetici, 25 Kasım); Doktor'un efekt kütüphanesinden seçildi (assets/doktor/<vaka>/ses/).
 * Hıçkırık: bekleme odasındaki Zıpzıp'ın "hık"ı; üç tını aynı kaydın hızıyla (HIK_TINI). Gerçek bir "pırrt" (balon sönerek
 * kaçar) sesi kütüphanede yok: yerine uçuş "vuus"u.
 */
export const EFEKT = {
  hik: 'kl-hik', kalp: 'g-gum', pat: 'c-pop', yudum: 'a-yudum', fiss: 'e-fis', sis: 'h-nefes', son: 'e-his', kac: 'c-vuus', damga: 'd-damga', konfeti: 'kl-patlangic', boing: 'c-boing',
} as const;
export const HIK_TINI: readonly number[] = [0.92, 1, 1.1];
export const EFEKTLER: readonly string[] = Object.values(EFEKT);

// ——————————————————————————— her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11; vaka-kit/cesit.ts)
/** Oynayışın değişen ayrıntıları; sahnedeki eski sırayla aynı (test kipindeki sabit dizi aynı değerleri verir). Birim testi buradan sınar. */
export function hickirikCesitSec(rast: () => number) {
  const ritim = ritimSec(rast);
  const kinoYani = rast() < 0.5 ? 0 : 1;
  const balonRengi: BalonRengi = BALON_RENKLERI[Math.floor(rast() * BALON_RENKLERI.length) % BALON_RENKLERI.length];
  return { ritim, kinoYani, balonRengi };
}

// ——————————————————————————— 5+ düşünme katmanı (vaka-kit/dusunme.ts): "Hangi alet?" — Kino aleti söylemez, derdi anlatır
export const DUSUNME_SOZLER = {
  'kd-hickirik-soru': "Hıçkırığa yudum yudum su iyi gelir. Neyle içirelim?",
  'kd-hickirik-ipucu': "Kulplu, içi su dolu bir kap lazım!",
  'kd-hickirik-say-soru': "Baloncuklar havada asılı kaldı! Kaç tane var? Birlikte sayalım!",
  'kd-hickirik-say-son': "Dört baloncuk! Haydi, patlatalım!",
} as const;
export const DUSUNME_5: readonly AletSorusu[] = [
  { tur: 'alet', asama: 'su', dogru: 'kupa', dogruAdi: 'kupa', yanlislar: ['balon', 'tuy'], soru: 'kd-hickirik-soru', ipucu: 'kd-hickirik-ipucu' },
];

// 5+ sayma (vaka-kit/sayma.ts): baloncuk adımının başında Zıpzıp dört kez art arda hıçkırır; dört baloncuk başının çevresinde asılı
// kalır. Kino sorar, çocuk her birine dokunup sayar (Kino "Bir!", "İki!"…), sonra aynı baloncukları patlatır. Sayarken yeni hık yok.
export const SAYMA_ADET = 4;
/** asılı baloncukların yerleri: başın sağ üstünde bir yay (yakın plan; Kino ve geri düğmesinden uzak) */
export const SAYMA_YERLERI: readonly Nokta[] = [{ x: 990, y: 170 }, { x: 1160, y: 110 }, { x: 1320, y: 200 }, { x: 1300, y: 370 }];
export const SAYMA_5: readonly SaymaSorusu[] = [
  { tur: 'say', asama: 'baloncuk', soru: 'kd-hickirik-say-soru', son: 'kd-hickirik-say-son' },
];
