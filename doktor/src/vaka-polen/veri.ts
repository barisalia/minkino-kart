// Minik Doktor · Y16 "Mila'nın Gözünde Polen" (ikinci dalga; Mila'nın ikinci gelişi). Senaryo: ekip/senaryo/DOKTOR-Y16-POLEN.md.
// Sekiz adım, hepsi yakın planda; her adımda gerçek bir el hareketi:
//   1 çiçek demetini Mila'nın elinden alıp vazoya sürükle · 2 lastik puarı polen beneklerine tut (pof) · 3 damla şişesini gözün üstünde,
//   uzakta tut: damla düşer (iki göz) · 4 serin jel maskeyi gözlere sürükleyip tut · 5 tüy rulosunu tulumda ileri geri yuvarla
//   · 6 perdeyi yana çekip pencereyi kapat · 7 çiçek gözlüğünü gözlere sürükle · 8 kâğıdın köşelerini ortaya sürükleyip lale katla;
//   ardından defter.
// Komik yanlış hamleler: puar Kino'ya → bıyıkları dalgalanır; damla buruna → Mila hapşıramaz, Kino hapşırır; perde Mila'ya →
// saklanır, "Bak! Buradayım!"; gözlük burnun altına → bıyık gözlük. Gizli sürpriz: Kino'ya üç dokunuş → Kino çiçeği koklar, o da hapşıramaz.
// Her oynayışta değişen: çiçek türü, polen beneklerinin yeri, gözlük rengi, kâğıt rengi.
// Saf veri ve hesap: DOM yok.
import type { AletSorusu } from '../vaka-kit/dusunme';
import { HUB, type Nokta, type Yas } from '../vaka/veri';

const dizi = (ad: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i}`);
export const CICEKLER = ['aycicegi', 'papatya', 'gelincik'] as const;
export const GOZLUK_RENK = ['pembe', 'mavi', 'yesil'] as const;
export const KAGIT_RENK = ['sari', 'pembe', 'mor'] as const;

/** Paketin çizimleri (assets/doktor/polen/<ad>.webp). */
export const PLN = {
  fon: 'polen-fon',
  /** yakın planda Mila (belden yukarı, oturuyor; aynı yer ve boy) */
  govde: {
    bekle0: 'ml-yakin-0', bekle1: 'ml-yakin-1', kirp: 'ml-yakin-kirp', kisik: 'ml-yakin-kisik', hap0: 'ml-yakin-hap-0', hap1: 'ml-yakin-hap-1', gulen: 'ml-yakin-gulen',
    kikir: 'ml-yakin-kikir', ohh: 'ml-yakin-ohh', gidik: 'ml-yakin-gidik', saklan: 'ml-yakin-saklan', kokla: 'ml-yakin-kokla', demetli: 'ml-yakin-demetli',
  },
  gozParla: ['goz-parla-sol', 'goz-parla-sag'], maskeTakili: 'maske-takili', gozlukTakili: GOZLUK_RENK.map(r => 'gozluk-takili-' + r), gozlukTers: 'gozluk-ters',
  benek: dizi('polen-benek', 3), bulut: dizi('polen-bulut', 2),
  demet: CICEKLER.map(c => 'demet-' + c), vazo: 'vazo', vazoDemet: CICEKLER.map(c => 'vazo-demet-' + c),
  puar: 'puar', puarSikili: 'puar-sikili', puf: dizi('puf', 2),
  sise: 'damla-sise', damla: 'goz-damla', maske: 'jel-maske', serin: dizi('serin', 2),
  rulo: dizi('tuy-rulo', 3), perde: 'perde-panel', gozluk: GOZLUK_RENK.map(r => 'gozluk-' + r),
  kagit: KAGIT_RENK.map(r => dizi('kagit-' + r, 4)), lale: KAGIT_RENK.map(r => 'kagit-lale-' + r),
  masaBekle: ['ml-masa-bekle-0', 'ml-masa-bekle-1'], masaKirp: 'ml-masa-kirp', masaSevinc: ['ml-masa-sevinc-0', 'ml-masa-sevinc-1'],
  masaSon: ['ml-masa-son-0', 'ml-masa-son-1', 'ml-masa-son-2'],
  kinoHapsu: 'kino-hapsu', kinoBiyik: 'kino-biyik', kinoKokla: 'kino-kokla',
  cikartma: 'cikartma-polen', konfeti: dizi('konfeti-polen', 2),
} as const;
const duz = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(duz) : x && typeof x === 'object' ? Object.values(x).flatMap(duz) : []);
export const PLN_DOSYALAR: readonly string[] = duz(PLN);
/** Dikenli Pati'den aynen kullanılanlar (assets/doktor/vaka/): defter sayfası ve damga. */
export const PAYLASILAN: readonly string[] = ['defter-fon', 'damga', 'damga-basili', 'damga-izi'];

const boyut = (adlar: readonly string[], b: readonly [number, number]) => Object.fromEntries(adlar.map(a => [a, b]));
const TAM = [2048, 1152] as const;
export const TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  'polen-fon': TAM, ...boyut(Object.values(PLN.govde), TAM), ...boyut(PLN.gozParla, TAM), 'maske-takili': TAM, ...boyut(PLN.gozlukTakili, TAM), 'gozluk-ters': TAM,
  ...boyut(PLN.benek, [80, 80]), ...boyut(PLN.bulut, [400, 300]), ...boyut(PLN.demet, [500, 500]), vazo: [400, 500], ...boyut(PLN.vazoDemet, [500, 700]),
  puar: [300, 300], 'puar-sikili': [300, 300], ...boyut(PLN.puf, [200, 200]),
  'damla-sise': [300, 300], 'goz-damla': [60, 90], 'jel-maske': [400, 200], ...boyut(PLN.serin, [300, 200]),
  ...boyut(PLN.rulo, [300, 300]), 'perde-panel': [420, 600], ...boyut(PLN.gozluk, [300, 150]),
  ...boyut(PLN.kagit.flat(), [400, 400]), ...boyut(PLN.lale, [300, 300]),
  ...boyut([...PLN.masaBekle, PLN.masaKirp, ...PLN.masaSevinc, ...PLN.masaSon], [1000, 940]),
  'kino-hapsu': [640, 620], 'kino-biyik': [640, 620], 'kino-kokla': [640, 620], 'cikartma-polen': [300, 300], ...boyut(PLN.konfeti, [400, 400]),
};
export const OPAK: readonly string[] = [PLN.fon];
const poz = 1000 / 12;
export const KARE_MS = { poz, puf: poz, bulut: poz, serin: poz, konfeti: poz } as const;
export const MASA_POZLARI = [...PLN.masaSevinc, ...PLN.masaSon] as const;

// ——— masa: Mila, Y4'teki yerinde
export const MASA = {
  mila: HUB.zipzip,
  dokunma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 480 } as Nokta,
  gogus: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 520 } as Nokta,
  yaklasma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 420, olcek: 2.2 },
} as const;
export const HASTA_DUGMESI: readonly [number, number] = [340, 320];

// ——— yakın plan (2048 × 1152): baş ekseni x 880
export const YAKIN = {
  masaY: 920,
  goz: [{ x: 831, y: 408 }, { x: 1081, y: 408 }] as readonly Nokta[], burun: { x: 955, y: 477 } as Nokta, burunAlti: { x: 955, y: 563 } as Nokta,
  gozOrta: { x: 956, y: 408 } as Nokta, tulum: { x: 945, y: 805, rx: 145, ry: 92 }, eller: { x: 900, y: 765 } as Nokta,
  vazo: { x: 215, y: 505 } as Nokta, vazoTaban: { x: 215, y: 660 } as Nokta,
  laleSap: { x: 880, y: 753 }, laleBas: { x: 835, y: 575 }, laleUc: { x: 870, y: 518 },
  /** Sağdan sola çekilen perdenin tutamağı. */ perde: { ust: 90, alt: 435, acik: 1980, kapali: 1450, saka: 1250 },
  gozlukYeri: { x: 1320, y: 780 } as Nokta, /** kâğıt şeridin üstünde: köşeleri y ≤ 860 */ kagitYeri: { x: 470, y: 740 } as Nokta,
  kino: { sol: 1480, ust: 780 },
} as const;
/** göz damlası: şişe gözün üstünde, uzakta (göze değmez) — gözden bu kadar yukarıda ve yatayda bu payla */
export const DAMLA_UST = { en: 120, enCok: 300, yan: 60 } as const;
export const DAMLA_MS = 400, MASKE_MS = 800, PUAR_MS = 250;
/** Puar yalnız tüylerde. Tulumdaki üç benek rulo adımına kalır. */
export const BENEK_ADAYLARI: readonly Nokta[] = [
  { x: 960, y: 195 }, { x: 700, y: 560 }, { x: 1210, y: 560 },
  { x: 770, y: 708 }, { x: 1135, y: 708 }, { x: 720, y: 863 }, { x: 1160, y: 863 },
];
export function benekSec(n: number, rast: () => number): Nokta[] {
  const a = [...BENEK_ADAYLARI];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}
export const yakin = (p: Nokta, q: Nokta, r = 90): boolean => Math.hypot(p.x - q.x, p.y - q.y) <= r;
export const TEMAS = { vazo: 140, puar: 70, maske: 100, gozluk: 70, biyik: 50, burunYan: 30 } as const;
export const tulumdaMi = (p: Nokta): boolean => ((p.x - YAKIN.tulum.x) / YAKIN.tulum.rx) ** 2 + ((p.y - YAKIN.tulum.y) / YAKIN.tulum.ry) ** 2 <= 1;
// Şişenin tutuş bölgeleri dışa açık kalır. Düşen damlanın hedefi ise son çizimdeki göz merkezidir.
const SISE_BOLGELERI = [{ x: 810, y: 415 }, { x: 1100, y: 415 }] as const;
/** damla şişesi gözün üstünde mi (değmeden): 0/1 göz, 'burun' burnun üstünde, -1 değil */
export function damlaYeri(p: Nokta): number | 'burun' | -1 {
  for (let i = 0; i < 2; i++) { const g = SISE_BOLGELERI[i], dy = g.y - p.y; if (Math.abs(p.x - g.x) <= DAMLA_UST.yan && dy >= DAMLA_UST.en && dy <= DAMLA_UST.enCok) return i; }
  const b = YAKIN.burun, dy = b.y - p.y;
  if (Math.abs(p.x - b.x) <= TEMAS.burunYan && dy >= DAMLA_UST.en && dy <= DAMLA_UST.enCok + 80) return 'burun';
  return -1;
}
/** kâğıt katlama: köşeler (kâğıdın merkezine göre) ve merkeze bu kadar yaklaşınca katlanmış sayılır */
export const KATLAMA_KOSELERI: readonly Nokta[] = [{ x: -140, y: -140 }, { x: 140, y: -140 }, { x: 140, y: 140 }];
export const KATLAMA_YARICAP = 60;
/** rulo: tulumda ileri geri; yol ve dönüş sayısıyla kademe */
export const RULO_YOLU = 520;

export type Asama = 'giris' | 'canta' | 'vazo' | 'puar' | 'damla' | 'maske' | 'rulo' | 'perde' | 'gozluk' | 'kagit' | 'defter' | 'kutlama' | 'son';
export const ADIMLAR: readonly Asama[] = ['vazo', 'puar', 'damla', 'maske', 'rulo', 'perde', 'gozluk', 'kagit'];

export interface Zorluk { benek: number; rulo: number; katla: number; }
export const ZORLUK: Record<Yas, Zorluk> = {
  '2-3': { benek: 3, rulo: 2, katla: 2 },
  '4': { benek: 5, rulo: 3, katla: 3 },
  '5+': { benek: 7, rulo: 3, katla: 3 },
};

export type AletAdi = 'demet' | 'puar' | 'sise' | 'maske' | 'rulo' | 'gozluk';
export interface AletOlcu { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number]; kaldir?: number; }
export const ALETLER: Readonly<Record<AletAdi, AletOlcu>> = {
  // Üç demette de pati y394, sapın vazoya giren alt ucu y491–492 (500 px).
  demet: { g: 340, y: 340, tut: [0.5, 394 / 500], uc: [0.5, 491 / 500] },
  puar: { g: 240, y: 240, tut: [0.75, 0.7], uc: [0.2, 0.25] },
  sise: { g: 220, y: 220, tut: [0.5, 0.3], uc: [0.5, 0.95] },
  maske: { g: 300, y: 150, tut: [0.5, 0.5], uc: [0.5, 0.5] },
  rulo: { g: 240, y: 240, tut: [0.5, 0.85], uc: [0.5, 0.35] },
  gozluk: { g: 280, y: 140, tut: [0.5, 0.5], uc: [0.5, 0.5] },
};
export const KAPANIS = { parlama: 450, kamera: 430, sevinc: 1100 } as const;

/** Sözler: Mila (ml-) ve Kino (km-). İkinci söyleyişler SOZLER_2'de; kayıtlar doktor/araclar/yeni-vaka-ses.mts. */
export const SOZLER = {
  'ml-merhaba': 'Gözlerim kaşınıyor doktor! Ha… haa… Yok.', 'ml-oh': 'Oh, çiçekler uzakta.', 'ml-hap': 'Ha… haa… Gelmedi!', 'ml-sen': 'Ben değil, sen hapşırdın! Hi hi!',
  'ml-serin': 'Ohh, serin!', 'ml-gidik': 'Hi hi! Gıdıklanıyor!', 'ml-pit': 'Bak! Buradayım!', 'ml-biyik': 'Gözlüğüm bıyık oldu! Hi hi!', 'ml-lale': 'Bu çiçek beni hapşırtmıyor!',
  'ml-son': 'Gözlerim hiç kaşınmıyor!',
  'km-uzak': 'Çiçekleri uzaktan severiz; gözümüzü ovuşturmayız.', 'km-hap': 'Ha… haa… Ben de hapşıramadım!',
} as const;
export type SozAdi = keyof typeof SOZLER;
export const SOZLER_2: Readonly<Record<SozAdi, string>> = {
  'ml-merhaba': 'Doktor! Gözlerim sulanıyor! Ha… Yok.', 'ml-oh': 'Çiçekler vazoda, oh be!', 'ml-hap': 'Haa… haa… Olmadı!', 'ml-sen': 'Hapşıran sendin Kino! Hi hi!',
  'ml-serin': 'Mmm, buz gibi serin!', 'ml-gidik': 'Hi hi! Tulumum gıdıklanıyor!', 'ml-pit': 'Saklandım! Buradayım!', 'ml-biyik': 'Bıyık gözlük! Hi hi!', 'ml-lale': 'Kâğıttan çiçek, hapşırık yok!',
  'ml-son': 'Gözlerim pırıl pırıl!',
  'km-uzak': 'Çiçekleri uzaktan koklarız, gözümüzü ovmayız.', 'km-hap': 'Haa… haa… Benimki de gelmedi!',
};
export const soyleyis = (ad: string, rast: () => number): string => (ad in SOZLER_2 && rast() < 0.5 ? ad + '-2' : ad);
export const SES_ADLARI: readonly string[] = Object.keys(SOZLER).flatMap(a => [a, a + '-2']);
/** Efektler: yeni efekt üretilmez; Doktor kütüphanesinden. */
export const EFEKT = {
  vazo: 'e-tik', puf: 'h-pof', damla: 'l-damla', kirp: 'k-pit', hapsu: 'k-hapsu', serin: 'b-serin', rulo: 'y-ov', perde: 'e-surt', saka: 'e-pof',
  gozluk: 'e-cin', katla: 'kz-kivril', lale: 'd-isilti', biyik: 'u-flap', damga: 'd-damga', konfeti: 'kl-patlangic',
} as const;
export const EFEKTLER: readonly string[] = Object.values(EFEKT);

// ——————————————————————————— her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11; vaka-kit/cesit.ts)
/** Oynayışın değişen ayrıntıları; sahnedeki eski sırayla aynı (test kipindeki sabit dizi aynı değerleri verir). Birim testi buradan sınar. */
export function polenCesitSec(rast: () => number, benek: number) {
  const cicek = Math.floor(rast() * CICEKLER.length) % CICEKLER.length, gozlukRenk = Math.floor(rast() * GOZLUK_RENK.length) % GOZLUK_RENK.length;
  const kagitRenk = Math.floor(rast() * KAGIT_RENK.length) % KAGIT_RENK.length;
  const benekler = benekSec(benek, rast);
  return { cicek, gozlukRenk, kagitRenk, benekler };
}

// ——————————————————————————— 5+ düşünme katmanı (vaka-kit/dusunme.ts): "Hangi alet?" — Kino aleti söylemez, derdi anlatır
export const DUSUNME_SOZLER = {
  'kd-polen-soru': "Gözlerine polen kaçmış, kaşınıyor. Neyle temizleyelim?",
  'kd-polen-sira-soru': "Polen hâlâ uçuşuyor. Önce ne yapalım?",
  'kd-polen-sira-ipucu': "Önce çiçekleri vazoya koyalım; yoksa polen yine gelir!",
  'kd-polen-ipucu': "Gözü tıp tıp yıkayan minik bir şişe lazım!",
} as const;
export const DUSUNME_5: readonly AletSorusu[] = [
  { tur: 'alet', asama: 'damla', dogru: 'sise', dogruAdi: 'damla', yanlislar: ['puar', 'rulo'], soru: 'kd-polen-soru', ipucu: 'kd-polen-ipucu' },
  // "Önce hangisi?": kaynak kalkmadan temizlik boşa
  { tur: 'sira', asama: 'vazo', sonra: 'puar', dogru: 'demet', dogruAdi: 'demet', yanlislar: ['puar'], soru: 'kd-polen-sira-soru', ipucu: 'kd-polen-sira-ipucu' },
];
