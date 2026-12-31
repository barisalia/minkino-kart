// Minik Doktor · Y13 "Polly'nin Sakızı" (ikinci dalga; Polly'nin ikinci gelişi). Senaryo: ekip/senaryo/DOKTOR-Y13-SAKIZ.md.
// Sekiz adım, hepsi yakın planda:
//   1 gagadaki sakız balonlarına dokun (pıt) · 2 soğuk kaşığı sakızın üstüne bastırıp tut (sakız sertleşir)
//   3 sakızın kenarını tutup yavaşça çek (hızlı çekilirse lastik gibi uzar, "boing" geri yapışır) · 4 yağ şişesini tüylerdeki
//   sakız parçalarının üstünde tut (bir damla) · 5 bezle parçaları ov · 6 Polly'nin iki yanında sağa sola kaydır: çırp!
//   (çok hızlı → şapka Kino'nun başına uçar) · 7 bezle gagayı küçük dairelerle parlat · 8 elma dilimini gagaya uzat.
// Gizli sürpriz: Polly'nin başına üç dokunuş → papağan şakası: Kino'nun son sözünü tiz sesle tekrarlar.
// Her oynayışta değişen: sakızın rengi, tüylerdeki parçaların yeri, balonların büyüklüğü, elma diliminin rengi.
// Polly Doktor'da kısa İngilizce sözlerle konuşur (DOKTOR-Y5-Y6-PARCALAR 173. satır); Kino Türkçe.
import type { AletSorusu } from '../vaka-kit/dusunme';
import type { Nokta, Yas } from '../vaka/veri';

const dizi = (ad: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i}`);
export const SAKIZ_RENK = ['pembe', 'mavi', 'yesil'] as const;
export const ELMA_RENK = ['yesil', 'kirmizi'] as const;

const poz = dizi('po-yakin', 25);
const masa = dizi('po-masa', 8);
export const SKZ = {
  portre: 'polly-portre', durbun: 'durbun', selam: dizi('kino-selam', 2),
  fon: 'skz-fon', poz, hekim: dizi('hekim', 4),
  bas: {
    kapali: poz[0], kisik: poz[1], kirp: poz[2], konus: poz[3], acik: poz[4], serin: poz[5], urper: poz[6],
    gulen: poz[7],
  },
  lokma: [4, 21, 3, 17, 18, 8, 22, 23, 24, 7].map(i => poz[i]),
  cirp: [16, 9, 15, 12, 14, 11, 13, 19, 10, 20].map(i => poz[i]),
  soy: SAKIZ_RENK.map((_, i) => dizi('soy-' + i, 9)),
  sakiz: SAKIZ_RENK.map((_, i) => dizi('sakiz-' + i, 12)), mat: dizi('sakiz', 3).map(ad => ad + '-mat'),
  balon: dizi('balon', 3), balonPit: dizi('sakiz-pit', 2),
  parca: dizi('parca', 3), parcaYagli: dizi('parca-yag', 3),
  kasik: 'kasik-soguk', yag: 'yag-sise', yagDamla: dizi('yag-damla', 2),
  bez: 'bez', bezIzli: dizi('bez-izli', 3), sapka: 'po-sapka-yamuk', elma: dizi('elma', 2), elmaIsirik: dizi('elma-isirik', 2),
  gelis: SAKIZ_RENK.map((_, i) => masa.slice(0, 3).map(ad => i ? ad + '-renk-' + i : ad)),
  masaSevinc: [masa[3], masa[5]], masaSon: [masa[6], masa[4], masa[7]],
  cikartma: 'cikartma-skz',
} as const;
export const ORTAK_SKZ = { gagaParla: dizi('parilti', 4), damla: dizi('su-damla', 2), konfeti: dizi('konfeti', 6) };
const duz = (x: unknown): string[] => typeof x === 'string' ? [x] : Object.values(x ?? {}).flatMap(duz);
export const SAKIZ_DOSYALAR: readonly string[] = [...new Set(duz(SKZ))];
export const PAYLASILAN: readonly string[] = ['defter-fon', 'damga', 'damga-basili', 'damga-izi', ...duz(ORTAK_SKZ)];

/** Oyun başında seçili sakız ve elma dışındaki renkleri mobil belleğe alma. */
export function sahneDosyalari(renk: number, elma: number): string[] {
  const secilmeyen = new Set<string>();
  for (const grup of [SKZ.gelis, SKZ.sakiz, SKZ.soy, SKZ.mat, SKZ.balon, SKZ.parca, SKZ.parcaYagli, SKZ.bezIzli]) {
    grup.forEach((parca, i) => { if (i !== renk) for (const ad of duz(parca)) secilmeyen.add(ad); });
  }
  for (const grup of [SKZ.elma, SKZ.elmaIsirik]) secilmeyen.add(grup[1 - elma]);
  return SAKIZ_DOSYALAR.filter(ad => !secilmeyen.has(ad));
}

const boyut = (adlar: readonly string[], b: readonly [number, number]) => Object.fromEntries(adlar.map(a => [a, b]));
export const TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  'polly-portre': [440, 440], durbun: [540, 365], ...boyut(SKZ.selam, [650, 634]),
  'skz-fon': [2048, 1152], ...boyut(poz, [1520, 962]), ...boyut(SKZ.hekim, [606, 613]),
  ...boyut(SKZ.soy.flat(), [242, 470]), ...boyut([...SKZ.sakiz.flat(), ...SKZ.mat], [850, 344]),
  ...boyut(SKZ.balon, [160, 160]), ...boyut(SKZ.balonPit, [200, 200]), ...boyut([...SKZ.parca, ...SKZ.parcaYagli], [160, 160]),
  'kasik-soguk': [400, 400], 'yag-sise': [300, 400], ...boyut(SKZ.yagDamla, [100, 160]),
  bez: [400, 400], ...boyut(SKZ.bezIzli, [400, 400]), 'po-sapka-yamuk': [494, 295],
  ...boyut([...SKZ.elma, ...SKZ.elmaIsirik], [300, 300]), ...boyut([...masa, ...SKZ.gelis.flat()], [1000, 940]), 'cikartma-skz': [300, 300],
};
export const OPAK: readonly string[] = [SKZ.fon];
export const KARE_MS = { pit: 85, damla: 85, poz: 1000 / 12, konfeti: 85 } as const;

// 1000 × 940 özgün pozda dürbünün iki askısı arasındaki boşluk.
const polly = { sol: 550, ust: 38, g: 860, y: 808 };
const gogus = { x: 430, y: 500 };
export const MASA = {
  polly,
  gaga: { x: polly.sol + 460, y: polly.ust + 344 },
  gogus: { x: polly.sol + gogus.x, y: polly.ust + gogus.y },
  yildizNoktalari: {
    [SKZ.masaSevinc[0]]: gogus, [SKZ.masaSevinc[1]]: gogus,
    [SKZ.masaSon[0]]: gogus,
    [SKZ.masaSon[1]]: { x: 430, y: 546 }, // Dürbün yukarıda, gaga aşağıda.
    [SKZ.masaSon[2]]: { x: 398, y: 501 }, // El sallarken gövde sola eğiliyor.
  },
  yaklasma: { x: polly.sol + 460, y: polly.ust + 361, olcek: 2.2 },
} as const;
export const HASTA_DUGMESI: readonly [number, number] = [340, 300];

// ——— yakın plan (2048 × 1152): gaga (1000, 470), göğüs tüyleri geniş
export const YAKIN = {
  gaga: { x: 1000, y: 470 } as Nokta, bas: { x: 1000, y: 300 } as Nokta,
  /** sakızın tutulup çekilen kenarı (gaganın altı) */ kenar: { x: 1000, y: 560 } as Nokta,
  /** göğüs tüyleri: sakız parçalarının aday yerleri */ gogus: { x: 1000, y: 760, rx: 320, ry: 170 },
  /** çırpma: Polly'nin iki yanı */ yan: [{ x: 620, y: 650 }, { x: 1380, y: 650 }] as readonly Nokta[],
  /** balonların aday yerleri (gaganın çevresi) */ balon: [{ x: 894, y: 486 }, { x: 1070, y: 534 }, { x: 942, y: 604 }, { x: 1195, y: 447 }] as readonly Nokta[],
} as const;
export const PARCA_ADAYLARI: readonly Nokta[] = [{ x: 766, y: 695 }, { x: 1051, y: 690 }, { x: 749, y: 806 }, { x: 1060, y: 807 }];
export function parcaSec(n: number, rast: () => number): Nokta[] {
  const a = [...PARCA_ADAYLARI];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}
export const yakin = (p: Nokta, q: Nokta, r = 140): boolean => Math.hypot(p.x - q.x, p.y - q.y) <= r;

export type Asama = 'giris' | 'canta' | 'balon' | 'kasik' | 'soy' | 'yag' | 'sil' | 'cirp' | 'parlat' | 'elma' | 'defter' | 'kutlama' | 'son';
export const ADIMLAR: readonly Asama[] = ['balon', 'kasik', 'soy', 'yag', 'sil', 'cirp', 'parlat', 'elma'];

export interface Zorluk { balon: number; kasikMs: number; soyYolu: number; parca: number; silYolu: number; cirp: number; parlat: number; parlatYolu: number; }
export const ZORLUK: Record<Yas, Zorluk> = {
  '2-3': { balon: 2, kasikMs: 700, soyYolu: 180, parca: 2, silYolu: 260, cirp: 3, parlat: 2, parlatYolu: 300 },
  '4': { balon: 3, kasikMs: 1000, soyYolu: 220, parca: 3, silYolu: 320, cirp: 4, parlat: 3, parlatYolu: 360 },
  '5+': { balon: 4, kasikMs: 1300, soyYolu: 260, parca: 4, silYolu: 380, cirp: 5, parlat: 3, parlatYolu: 420 },
};
/** Soyma: parmak hızı (px/ms, kare hızından bağımsız ortalama) bundan büyükse sakız lastik gibi uzar, "boing" geri yapışır. */
export const SOY_HIZI = 1.4;
/** Çırpma: yan değiştirmeler sayılır; çok hızlı çırpma (px/ms) şapkayı uçurur (bir kez). */
export const CIRP_HIZI = 3.2;
/** Yağ: şişe parçanın üstünde bu kadar durunca bir damla düşer. */
export const YAG_MS = 320;

// ——— aletler (şerit: soğuk kaşık, yağ şişesi, bez, elma)
export type AletAdi = 'kasik' | 'yag' | 'bez' | 'elma';
export interface AletOlcu { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number]; kaldir?: number; }
export const ALETLER: Readonly<Record<AletAdi, AletOlcu>> = {
  kasik: { g: 320, y: 320, tut: [0.78, 0.69], uc: [0.2, 0.33] },
  yag: { g: 240, y: 320, tut: [0.5, 0.25], uc: [0.5, 0.97] },
  bez: { g: 300, y: 300, tut: [0.5, 0.5], uc: [0.5, 0.5] },
  elma: { g: 240, y: 240, tut: [0.7, 0.6], uc: [0.3, 0.46] },
};
export const KAPANIS = { parlama: 450, kamera: 430, sevinc: 1100 } as const;

/** Sözler: Polly (pp-, İngilizce) ve Kino (kp-, Türkçe). */
export const SOZLER = {
  'pp-mmh': 'Mmh! Mmh mmh!', 'pp-soguk': 'Brr! Cold!', 'pp-konus': 'I can talk!', 'pp-boing': 'Boing! Oops!', 'pp-elma': 'Apple! Crunch, crunch!', 'pp-son': 'No gum! Apple! Yay!',
  'kp-gaga': 'Gagaya değil, tüylere!', 'kp-elma': 'Sakız yerine çıtır bir elma daha iyi!', 'kp-yavas': 'Yavaş yavaş çekelim.',
} as const;
export type SozAdi = keyof typeof SOZLER;
export const SOZLER_2: Readonly<Record<SozAdi, string>> = {
  'pp-mmh': 'Mmmh! Mmh!', 'pp-soguk': 'Ooh! So cold!', 'pp-konus': 'Hello! I can talk!', 'pp-boing': 'Oops! Boing!', 'pp-elma': 'Yummy apple!', 'pp-son': 'Bye-bye, gum!',
  'kp-gaga': 'Tüylere damlatalım, gagaya değil!', 'kp-elma': 'Elma dilimi sakızdan daha güzel!', 'kp-yavas': 'Yavaşça, yavaşça.',
};
export const soyleyis = (ad: string, rast: () => number): string => (ad in SOZLER_2 && rast() < 0.5 ? ad + '-2' : ad);
export const SES_ADLARI: readonly string[] = Object.keys(SOZLER).flatMap(a => [a, a + '-2']);
/** Efektler: yeni efekt üretilmez; Doktor kütüphanesinden. */
export const EFEKT = {
  pit: 'k-pit', soguk: 'b-brr', cek: 'h-cek', boing: 'c-boing', damla: 'l-damla', sil: 'y-ov', cirp: 'k-cirp', parla: 'd-isilti', krak: 'k-krak', sapka: 'k-sapka',
  damga: 'd-damga', konfeti: 'kl-patlangic',
} as const;
export const EFEKTLER: readonly string[] = Object.values(EFEKT);

// ——————————————————————————— her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11; vaka-kit/cesit.ts)
/** Oynayışın değişen ayrıntıları; sahnedeki eski sırayla aynı (test kipindeki sabit dizi aynı değerleri verir). Birim testi buradan sınar. */
export function sakizCesitSec(rast: () => number, parca: number) {
  const renk = Math.floor(rast() * SAKIZ_RENK.length) % SAKIZ_RENK.length, elmaRenk = rast() < 0.5 ? 0 : 1;
  const parcalar = parcaSec(parca, rast);
  return { renk, elmaRenk, parcalar };
}

// ——————————————————————————— 5+ düşünme katmanı (vaka-kit/dusunme.ts): "Hangi alet?" — Kino aleti söylemez, derdi anlatır
export const DUSUNME_SOZLER = {
  'kd-sakiz-soru': "Gagasına sakız yapışmış. Soğuyunca sertleşir. Neyle soğutalım?",
  'kd-sakiz-sira-soru': "Tüylerde sakız parçaları kaldı. Önce ne yapalım?",
  'kd-sakiz-sira-ipucu': "Önce sakızı bir damlayla kaydıralım; elmayı en sonda yer!",
  'kd-sakiz-ipucu': "Buz gibi, metal bir şey lazım!",
} as const;
export const DUSUNME_5: readonly AletSorusu[] = [
  { tur: 'alet', asama: 'kasik', dogru: 'kasik', dogruAdi: 'kaşık', yanlislar: ['bez', 'elma'], soru: 'kd-sakiz-soru', ipucu: 'kd-sakiz-ipucu' },
  // "Önce hangisi?": yapış yapış gagayla elma yenmez
  { tur: 'sira', asama: 'yag', sonra: 'elma', dogru: 'yag', dogruAdi: 'yağ', yanlislar: ['elma'], soru: 'kd-sakiz-sira-soru', ipucu: 'kd-sakiz-sira-ipucu' },
];
