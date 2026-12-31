// Minik Doktor · Y15 "Bulut'un Boynuzunda Bal" (ikinci dalga; Bulut'un üçüncü gelişi). Senaryo: ekip/senaryo/DOKTOR-Y15-BAL.md.
// Sekiz adım, hepsi yakın planda; her adımda gerçek bir el hareketi:
//   1 bal tasını boynuzların altında gezdirip düşen damlaları yakala · 2 spatulayı boynuzun dibinden ucuna sür, kavanozda sıyır
//   · 3 kâğıt havluyu rulodan aşağı çekip kopar, boynuzlara bastır · 4 pamuklu çubukla halkalarda küçük daireler · 5 mezurayı
//   boynuzun dibinden ucuna çek · 6 örgü başlıkları boynuz uçlarına sürükle · 7 kapağı kavanoza koyup daire çizerek kapat
//   · 8 fotoğraf makinesini yüze tutup bekle (flaş, polaroid); ardından defter.
// Komik yanlış hamleler: spatula ağza → yalar; kâğıt çok uzun → ayaklara yığılır; mezura Kino'nun kulağına → kulak daha uzun;
// başlık kulağa → ponponlu kulak. Gizli sürpriz: Kino'ya üç dokunuş → Kino'nun patisi boynuza yapışır.
// Her oynayışta değişen: damlaların düştüğü boynuz sırası, başlık rengi, kâğıt deseni, polaroid çerçevesi.
// Saf veri ve hesap: DOM yok.
import type { AletSorusu } from '../vaka-kit/dusunme';
import { HUB, type Nokta, type Yas } from '../vaka/veri';

const dizi = (ad: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i}`);
export const BASLIK_RENK = ['sari', 'nane', 'pembe'] as const;
export const KAGIT_DESEN = ['petek', 'kalp', 'nokta'] as const;
export const CERCEVE_RENK = ['mavi', 'pembe', 'sari'] as const;
const YANLAR = ['sol', 'sag'] as const;

/** Paketin çizimleri (assets/doktor/bal/<ad>.webp). */
export const BAL = {
  fon: 'bal-fon',
  /** yakın planda Bulut (belden yukarı, aynı yer ve boy) */
  govde: {
    bekle0: 'bl-yakin-0', bekle1: 'bl-yakin-1', kirp: 'bl-yakin-kirp', endise: 'bl-yakin-endise', gulen: 'bl-yakin-gulen', kikir: 'bl-yakin-kikir',
    yalar: 'bl-yakin-yalar', sasir: 'bl-yakin-sasir', gidik: 'bl-yakin-gidik', gurur: 'bl-yakin-gurur',
  },
  /** boynuzlardaki bal (boynuz başına üç kademe: 0 çok, 1 yarı, 2 halkalarda kalan parıltı) ve perçemdeki bal */
  boynuzBal: YANLAR.map(y => dizi('bal-boynuz-' + y, 3)), percemBal: 'bal-percem',
  damla: 'bal-damla', golcuk: 'bal-golcuk', tas: dizi('bal-tasi', 3),
  spatula: 'spatula', spatulaBalli: 'spatula-balli',
  kavanoz: 'bal-kavanozu', kavanozKapali: 'bal-kavanozu-kapali', kapak: 'kavanoz-kapak',
  rulo: 'kagit-rulo', kagitSerit: KAGIT_DESEN.map(d => 'kagit-serit-' + d), kagit: KAGIT_DESEN.map(d => 'kagit-' + d), kagitBalli: 'kagit-balli', kagitYigin: 'kagit-yigin',
  cubuk: 'pamuk-cubuk', cubukBalli: 'pamuk-cubuk-balli', halkaParilti: dizi('halka-parilti', 2),
  mezura: 'mezura', mezuraAcik: 'mezura-acik', kinoKulak: 'kino-kulak-mezura',
  baslik: BASLIK_RENK.map(r => 'baslik-' + r), baslikTakili: YANLAR.map(y => BASLIK_RENK.map(r => `baslik-${y}-${r}`)), baslikKulak: 'baslik-kulak',
  makine: 'foto-makine', flas: dizi('flas', 2), polaroid: CERCEVE_RENK.map(r => 'polaroid-' + r),
  masaBekle: ['bl-masa-bekle-0', 'bl-masa-bekle-1'], masaKirp: 'bl-masa-kirp', masaSevinc: ['bl-masa-sevinc-0', 'bl-masa-sevinc-1'],
  masaSon: ['bl-masa-son-0', 'bl-masa-son-1', 'bl-masa-son-2'],
  kinoYapisik: 'kino-yapisik',
  cikartma: 'cikartma-bal', konfeti: dizi('konfeti-bal', 2),
} as const;
const duz = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(duz) : x && typeof x === 'object' ? Object.values(x).flatMap(duz) : []);
export const MASA_POZLARI = [...BAL.masaSevinc, ...BAL.masaSon];
export const bereli = (ad: string, renk: typeof BASLIK_RENK[number]) => renk === 'pembe' ? ad : `${ad}-${renk}`;
const secimler = (adlar: readonly string[]) => BASLIK_RENK.flatMap(r => adlar.map(ad => bereli(ad, r)));
export const BAL_DOSYALAR: readonly string[] = [...new Set([...duz(BAL), ...secimler([...MASA_POZLARI, ...BAL.polaroid, BAL.cikartma])])];
/** Dikenli Pati'den aynen kullanılanlar (assets/doktor/vaka/): defter sayfası ve damga. */
export const PAYLASILAN: readonly string[] = ['defter-fon', 'damga', 'damga-basili', 'damga-izi'];

const boyut = (adlar: readonly string[], b: readonly [number, number]) => Object.fromEntries(adlar.map(a => [a, b]));
const TAM = [2048, 1152] as const;
export const TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  'bal-fon': TAM, ...boyut(Object.values(BAL.govde), TAM), ...boyut(BAL.boynuzBal.flat(), TAM), 'bal-percem': TAM,
  'bal-damla': [80, 120], 'bal-golcuk': [160, 80], ...boyut(BAL.tas, [300, 300]),
  spatula: [400, 400], 'spatula-balli': [400, 400],
  'bal-kavanozu': [400, 400], 'bal-kavanozu-kapali': [400, 400], 'kavanoz-kapak': [240, 240],
  'kagit-rulo': [300, 400], ...boyut(BAL.kagitSerit, [200, 600]), ...boyut(BAL.kagit, [300, 300]), 'kagit-balli': [300, 300], 'kagit-yigin': [600, 300],
  'pamuk-cubuk': [300, 300], 'pamuk-cubuk-balli': [300, 300], ...boyut(BAL.halkaParilti, [160, 160]),
  mezura: [400, 200], 'mezura-acik': [400, 200], 'kino-kulak-mezura': [640, 620],
  ...boyut(BAL.baslik, [200, 200]), ...boyut(BAL.baslikTakili.flat(), TAM), 'baslik-kulak': TAM,
  'foto-makine': [300, 300], ...boyut(BAL.flas, [600, 600]), ...boyut(BAL.polaroid, [300, 360]),
  ...boyut([...BAL.masaBekle, BAL.masaKirp, ...BAL.masaSevinc, ...BAL.masaSon], [1000, 940]),
  'kino-yapisik': [640, 620], ...boyut(secimler([BAL.cikartma]), [300, 300]), ...boyut(BAL.konfeti, [400, 400]),
  ...boyut(secimler(MASA_POZLARI), [1000, 940]), ...boyut(secimler(BAL.polaroid), [300, 360]),
};
export const OPAK: readonly string[] = [BAL.fon];
export const KARE_MS = { tas: 120, flas: 120, parilti: 140, konfeti: 160 } as const;

// ——— masa: Bulut, Y3'teki yerinde
export const MASA = {
  bulut: HUB.zipzip,
  dokunma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 460 } as Nokta,
  gogus: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 520 } as Nokta,
  yaklasma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 400, olcek: 2.2 },
} as const;
export const HASTA_DUGMESI: readonly [number, number] = [340, 320];

// ——— yakın plan (2048 × 1152): baş ekseni x 900
export interface Boynuz { dip: Nokta; uc: Nokta }
export const BOYNUZ: readonly Boynuz[] = [{ dip: { x: 776, y: 201 }, uc: { x: 739, y: 135 } }, { dip: { x: 1024, y: 201 }, uc: { x: 1061, y: 135 } }];
export const YAKIN = {
  agiz: { x: 900, y: 480 } as Nokta, yuz: { x: 900, y: 380 } as Nokta, percem: { x: 900, y: 250 } as Nokta,
  kulak: [{ x: 620, y: 330 }, { x: 1180, y: 330 }] as readonly Nokta[],
  /** masada bal kavanozu (ağzı) ve kâğıt havlu rulosu (askıda) */ kavanoz: { x: 300, y: 760 } as Nokta, kavanozAgzi: { x: 300, y: 650 } as Nokta,
  rulo: { x: 1560, y: 420 } as Nokta, kagitYeri: { x: 1560, y: 760 } as Nokta,
  /** damlaların düştüğü masa yüzü */ masaY: 880,
  /** Kino'nun yakın plandaki köşesi (mezura şakası) */ kino: { sol: 1480, ust: 780 },
} as const;
export const MENZIL = 90;
export const yakin = (p: Nokta, q: Nokta, r = MENZIL): boolean => Math.hypot(p.x - q.x, p.y - q.y) <= r;
/** boynuzun dibinden ucuna t (0…1) noktası */
export const boynuzNoktasi = (b: Boynuz, t: number): Nokta => ({ x: b.dip.x + (b.uc.x - b.dip.x) * t, y: b.dip.y + (b.uc.y - b.dip.y) * t });
/** halkalar: her boynuzda üç halka (t = 0,25 / 0,5 / 0,75); yaşa göre ilk n'i, iki boynuza sırayla dağıtılır */
export const halkalar = (n: number): { boynuz: number; p: Nokta }[] =>
  Array.from({ length: n }, (_, i) => ({ boynuz: i % 2, p: boynuzNoktasi(BOYNUZ[i % 2], [0.3, 0.6, 0.45][Math.floor(i / 2)] ?? 0.5) }));
/** damla sırası: n damla, iki boynuz; art arda en çok iki kez aynı boynuz */
export function damlaSirasi(n: number, rast: () => number): number[] {
  const s: number[] = [];
  for (let i = 0; i < n; i++) { let b = rast() < 0.5 ? 0 : 1; if (i >= 2 && s[i - 1] === b && s[i - 2] === b) b = 1 - b; s.push(b); }
  if (n >= 2 && s.every(v => v === s[0])) s[n - 1] = 1 - s[0];
  return s;
}
export function aciFarki(once: number, simdi: number): number { let d = simdi - once; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }

/** damla düşüş hızı (sahne px/ms) ve tasın yakaladığı yatay pay */
export const DAMLA_HIZI = 0.45, TAS_PAYI = 95;
/** kâğıt havlu: bu kadar çekilince kopar; bundan uzunu "yere yığıldı" şakası */
export const KAGIT_KOPAR = 220, KAGIT_UZUN = 520;
/** fotoğraf: makine yüzün önünde bu kadar ms tutulursa çeker */
export const FOTO_MS = 600;

export type Asama = 'giris' | 'canta' | 'damla' | 'spatula' | 'kagit' | 'cubuk' | 'mezura' | 'baslik' | 'kapak' | 'foto' | 'defter' | 'kutlama' | 'son';
export const ADIMLAR: readonly Asama[] = ['damla', 'spatula', 'kagit', 'cubuk', 'mezura', 'baslik', 'kapak', 'foto'];

export interface Zorluk { damla: number; spatula: number; bastir: number; halka: number; tur: number; }
export const ZORLUK: Record<Yas, Zorluk> = {
  '2-3': { damla: 3, spatula: 2, bastir: 2, halka: 2, tur: 1 },
  '4': { damla: 5, spatula: 2, bastir: 3, halka: 2, tur: 1 },
  '5+': { damla: 7, spatula: 3, bastir: 4, halka: 3, tur: 2 },
};

// ——— aletler (şerit: tas, spatula, pamuklu çubuk, mezura; başlık, kapak ve makine adım geldikçe aynı yuvalara)
export type AletAdi = 'tas' | 'spatula' | 'kagit' | 'cubuk' | 'mezura' | 'baslik' | 'kapak' | 'makine';
export interface AletOlcu { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number]; kaldir?: number; }
export const ALETLER: Readonly<Record<AletAdi, AletOlcu>> = {
  tas: { g: 240, y: 240, tut: [0.5, 0.75], uc: [0.5, 0.3] },
  spatula: { g: 300, y: 300, tut: [0.8, 0.8], uc: [0.2, 0.2] },
  kagit: { g: 220, y: 220, tut: [0.5, 0.8], uc: [0.5, 0.3] },
  cubuk: { g: 240, y: 240, tut: [0.8, 0.8], uc: [0.2, 0.2] },
  mezura: { g: 300, y: 150, tut: [0.8, 0.5], uc: [0.1, 0.5] },
  baslik: { g: 160, y: 160, tut: [0.5, 0.7], uc: [0.5, 0.5] },
  kapak: { g: 200, y: 200, tut: [0.5, 0.5], uc: [0.5, 0.5] },
  makine: { g: 260, y: 260, tut: [0.5, 0.75], uc: [0.5, 0.4] },
};
export const KAPANIS = { parlama: 450, kamera: 430, sevinc: 1100 } as const;

/** Sözler: Bulut (bl-) ve Kino (kb-). İkinci söyleyişler SOZLER_2'de; kayıtlar doktor/araclar/yeni-vaka-ses.mts. */
export const SOZLER = {
  'bl-merhaba': 'Doktor! Boynuzlarım yapış yapış!', 'bl-uzadi': 'Boynuzlarım uzadı mı?', 'bl-tatli': 'Mmm, tatlı!', 'bl-dolandi': 'Kâğıt havlu ayağıma sarıldı! Hi hi!',
  'bl-gidik': 'Hi hi! Gıdıklanıyor!', 'bl-ayni': 'Aynı boy! Uzamamış!', 'bl-kino-kulak': 'Kino\'nun kulağı daha uzun!', 'bl-ponpon': 'Kulağım ponponlu oldu!',
  'bl-cek': 'Peynir! Çek bakalım!', 'bl-son': 'Bir daha bal tabakta!',
  'kb-tabak': 'Bal tabakta yenir, boynuzlar için değil!', 'kb-yapis': 'Aa! Patim yapıştı!', 'kb-ilik': 'Yapışkan bir şey olunca ılık suyla, yavaş yavaş temizleriz.',
} as const;
export type SozAdi = keyof typeof SOZLER;
export const SOZLER_2: Readonly<Record<SozAdi, string>> = {
  'bl-merhaba': 'Doktor! Boynuzlarım bal oldu!', 'bl-uzadi': 'Sence boynuzlarım büyüdü mü?', 'bl-tatli': 'Mmm, bal çok tatlı!', 'bl-dolandi': 'Her yer kâğıt oldu! Hi hi!',
  'bl-gidik': 'Hi hi! Orası gıdıklanıyor!', 'bl-ayni': 'Aynı kalmış! Oh be!', 'bl-kino-kulak': 'Kino, senin kulağın daha uzun!', 'bl-ponpon': 'Ponpon kulak! Hi hi!',
  'bl-cek': 'Gülümsüyorum! Çek!', 'bl-son': 'Bal kavanozda, boynuzlarım tertemiz!',
  'kb-tabak': 'Bal kaşıkla yenir, boynuzla değil!', 'kb-yapis': 'Hi hi! İkimiz de yapıştık!', 'kb-ilik': 'Yapışkanı ılık suyla, sabırla temizleriz.',
};
export const soyleyis = (ad: string, rast: () => number): string => (ad in SOZLER_2 && rast() < 0.5 ? ad + '-2' : ad);
export const SES_ADLARI: readonly string[] = Object.keys(SOZLER).flatMap(a => [a, a + '-2']);
/** Efektler: yeni efekt üretilmez; Doktor kütüphanesinden. */
export const EFEKT = {
  slop: 'y-sapir', pit: 'k-pit', damlaKac: 'l-damla', siyir: 'y-ov', cirt: 'h-cirt', bastir: 'e-pat', yigin: 'kz-pof', gidik: 'e-hihi',
  mezura: 'c-zip', pof: 'kz-pof', tik: 'e-tik', cevir: 'kz-vida', flas: 'd-isilti', cek: 'c-tik', damga: 'd-damga', konfeti: 'kl-patlangic',
} as const;
export const EFEKTLER: readonly string[] = Object.values(EFEKT);

// ——————————————————————————— her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11; vaka-kit/cesit.ts)
/** Oynayışın değişen ayrıntıları; sahnedeki eski sırayla aynı (test kipindeki sabit dizi aynı değerleri verir). Birim testi buradan sınar. */
export function balCesitSec(rast: () => number, damla: number) {
  const baslikRenk = Math.floor(rast() * BASLIK_RENK.length) % BASLIK_RENK.length, desen = Math.floor(rast() * KAGIT_DESEN.length) % KAGIT_DESEN.length;
  const cerceve = Math.floor(rast() * CERCEVE_RENK.length) % CERCEVE_RENK.length;
  const sira = damlaSirasi(damla, rast);
  return { baslikRenk, desen, cerceve, sira };
}

// ——————————————————————————— 5+ düşünme katmanı (vaka-kit/dusunme.ts): "Hangi alet?" — Kino aleti söylemez, derdi anlatır
export const DUSUNME_SOZLER = {
  'kd-bal-soru': "Boynuzlarında kalın bal var, yapış yapış. Neyle yavaşça sıyıralım?",
  'kd-bal-sira-soru': "Boynuz halkalarında hâlâ bal var. Önce ne yapalım?",
  'kd-bal-sira-ipucu': "Önce halkaları temizleyelim; yoksa ölçü şeridi yapış yapış olur!",
  'kd-bal-ipucu': "Balı sıyıran, yassı tahta bir şey lazım!",
} as const;
export const DUSUNME_5: readonly AletSorusu[] = [
  { tur: 'alet', asama: 'spatula', dogru: 'spatula', dogruAdi: 'spatula', yanlislar: ['cubuk', 'mezura'], soru: 'kd-bal-soru', ipucu: 'kd-bal-ipucu' },
  // "Önce hangisi?": ballı boynuz ölçülmez
  { tur: 'sira', asama: 'cubuk', sonra: 'mezura', dogru: 'cubuk', dogruAdi: 'çubuk', yanlislar: ['mezura'], soru: 'kd-bal-sira-soru', ipucu: 'kd-bal-sira-ipucu' },
];
