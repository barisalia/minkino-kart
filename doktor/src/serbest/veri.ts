// Minik Doktor · serbest muayene: dev doktor çantası (1.2; ekip/doktor/1-2/k2-dev-canta.png, yöneticinin seçimi). Hedef yok, yanlış
// yok: çocuk soldaki sütundan bir hasta seçer, açık dev çantanın on iki bölmesinden aleti alıp hastaya götürür, hasta tepki verir.
// Her gelişte hastanın üstünde birkaç ufak şey (yaprak, tüy, kırıntı) rastgele yerde durur: cımbız ve sünger onları alır; hepsi
// alınınca Kino alkışlar. Bant, konduğu yere yapışır ve hasta değişene dek kalır (desenler sırayla değişir).
// Toca'nın çekirdeği, bizim his ve kalitemizle. Saf veri ve hesap; DOM yok, birim testleri buradan sınar.
// Çizimler Astra'dan (Paket Doktor-1.2-C; yerler onaylanan anahtar kareden, ekip/doktor/1-2/anahtar-canta.png).
import { GORUNEN_HASTALAR as ODADAKILER, HASTALAR as BUTUN_HASTALAR, type HastaAdi } from '../klinik/veri';
import type { Kutu, Nokta } from '../vaka/veri';

/** Serbest muayenede on pozu çizilmiş hastalar. Arda Öğretmen'in sedyedeki pozları yok; çizimi gelince bu süzgeç kalkar. */
const pozuVar = (h: HastaAdi) => h !== 'arda';
export const HASTALAR: readonly HastaAdi[] = BUTUN_HASTALAR.filter(pozuVar);
export const GORUNEN_HASTALAR: readonly HastaAdi[] = ODADAKILER.filter(pozuVar);

export const ALETLER = ['stetoskop', 'termometre', 'buyutec', 'sabun', 'sunger', 'havlu', 'buz', 'yelpaze', 'firca', 'ayna', 'bant', 'cimbiz'] as const;
/** Ekran okuyucuya söylenen adlar. */
export const ALET_ADI: Readonly<Record<(typeof ALETLER)[number], string>> = { stetoskop: 'Stetoskop', termometre: 'Termometre', buyutec: 'Büyüteç', sabun: 'Sabun', sunger: 'Sünger', havlu: 'Havlu', buz: 'Buz', yelpaze: 'Yelpaze', firca: 'Fırça', ayna: 'Ayna', bant: 'Yara bandı', cimbiz: 'Cımbız' };
export type AletAdi = (typeof ALETLER)[number];
/** hastanın tepki pozları (her hastanın aynı tuvalde; baş, kulak ve göz yeri bütün pozlarda aynı) */
export const POZLAR = ['bekle-0', 'bekle-1', 'gidik', 'serin', 'ruzgar', 'ac', 'merak', 'mutlu', 'kalp'] as const;
export type Poz = (typeof POZLAR)[number];
/** hastanın bölgeleri: aletin değdiği yer tepkiyi inceltir (fırça ağza, stetoskop göğse…) */
export type Bolge = 'bas' | 'yuz' | 'agiz' | 'govde' | 'pati';

export interface Tepki {
  poz: Poz;
  /** pozda kalma süresi */ ms: number;
  ses: string;
  /** ek görüntü: kabarcık, kalp atışı, yıldız */ etki?: 'kabarcik' | 'kalp' | 'yildiz' | 'serin' | 'ruzgar';
}
/** aletin genel tepkisi; bölgeye göre değişenler ayrıca */
export const TEPKI: Readonly<Record<AletAdi, Tepki>> = {
  stetoskop: { poz: 'kalp', ms: 1600, ses: 'sb-kalp', etki: 'kalp' },
  termometre: { poz: 'merak', ms: 1400, ses: 'sb-bip' },
  buyutec: { poz: 'merak', ms: 1100, ses: 'sb-hmm' },
  sabun: { poz: 'gidik', ms: 1000, ses: 'sb-kopuk', etki: 'kabarcik' },
  sunger: { poz: 'gidik', ms: 900, ses: 'sb-sunger' },
  havlu: { poz: 'mutlu', ms: 900, ses: 'sb-havlu' },
  buz: { poz: 'serin', ms: 1200, ses: 'sb-brr', etki: 'serin' },
  yelpaze: { poz: 'ruzgar', ms: 1200, ses: 'sb-ruzgar', etki: 'ruzgar' },
  firca: { poz: 'ac', ms: 1100, ses: 'sb-fircala' },
  ayna: { poz: 'mutlu', ms: 1200, ses: 'sb-ayna', etki: 'yildiz' },
  bant: { poz: 'mutlu', ms: 1000, ses: 'sb-bant', etki: 'yildiz' },
  cimbiz: { poz: 'gidik', ms: 800, ses: 'sb-cimbiz' },
};
/** aletin değdiği bölgeye göre ince ayar: fırça ağız dışında gıdıklar, stetoskop başta "merak" eder… */
export function tepki(alet: AletAdi, bolge: Bolge): Tepki {
  const t = TEPKI[alet];
  if (alet === 'firca' && bolge !== 'agiz' && bolge !== 'yuz') return { ...t, poz: 'gidik', ses: 'sb-hihi' };
  if (alet === 'stetoskop' && bolge !== 'govde') return { ...t, poz: 'merak', ses: 'sb-hmm', etki: undefined };
  if (alet === 'buyutec' && bolge === 'pati') return { ...t, poz: 'gidik', ses: 'sb-hihi' };
  return t;
}

// ——————————————————————————— yerleşim (sahne pikseli, 2048 × 1152): onaylanan anahtar kareden ölçüldü
// (ekip/doktor/1-2/anahtar-canta.png, yönetici onayı 25 Kasım 03:54)
export const HASTA_TUVAL = [700, 620] as const;
/** hasta sedyede oturur; tuvalin alt kısmı (y ~530'dan aşağısı) çantanın arkasında kalır */
export const HASTA_KUTU: Kutu = { sol: 650, ust: 0, g: HASTA_TUVAL[0], y: HASTA_TUVAL[1] };
/** hastanın bölgeleri (hasta tuvali içinde, oranla): bütün hastalarda aynı yerleşim (brief: baş, kulak, göz yeri sabit).
 *  Anahtar karedeki Zıpzıp'tan: kulaklar üst %20, iri yüz %20–48, ağız ~%37, gövde %48–74, ayaklar %62–86 */
export const BOLGELER: Readonly<Record<Bolge, Kutu>> = {
  bas: { sol: 0.3, ust: 0, g: 0.4, y: 0.2 },
  yuz: { sol: 0.32, ust: 0.2, g: 0.36, y: 0.28 },
  agiz: { sol: 0.43, ust: 0.33, g: 0.14, y: 0.08 },
  govde: { sol: 0.34, ust: 0.48, g: 0.32, y: 0.26 },
  pati: { sol: 0.24, ust: 0.62, g: 0.52, y: 0.24 },
};
/** hasta tuvalindeki bir noktanın bölgesi (öncelik: ağız → yüz → baş → pati → gövde); dışındaysa null */
export function bolgeBul(p: Nokta): Bolge | null {
  const u = (p.x - HASTA_KUTU.sol) / HASTA_KUTU.g, v = (p.y - HASTA_KUTU.ust) / HASTA_KUTU.y;
  if (u < 0.08 || u > 0.92 || v < 0 || v > 0.95) return null;
  for (const b of ['agiz', 'yuz', 'bas', 'pati', 'govde'] as const) {
    const k = BOLGELER[b];
    if (u >= k.sol && u <= k.sol + k.g && v >= k.ust && v <= k.ust + k.y) return b;
  }
  return 'govde';
}
/** çantanın on iki bölmesi: iki sıra, altışar (ortaları). Çanta hafif perspektifte: alt sıra iki yana biraz açılır */
export const BOLME_BOYU = { g: 236, y: 190 } as const;
const UST_X = [483, 748, 999, 1250, 1500, 1746] as const, ALT_X = [456, 734, 997, 1254, 1509, 1777] as const;
export const BOLMELER: Readonly<Record<AletAdi, Nokta>> = Object.fromEntries(ALETLER.map((a, i) => [a, i < 6 ? { x: UST_X[i], y: 662 } : { x: ALT_X[i - 6], y: 878 }])) as Record<AletAdi, Nokta>;
/** soldaki hasta seçme sütunu (yuvarlak portreler, ortaları) */
export const PORTRE_BOYU = 124;
/** yalnız görünen hastalar (klinik/veri.ts); sütun yedi portrelik yerin ortasında */
export const PORTRELER = Object.fromEntries(GORUNEN_HASTALAR.map((h, i) => [h, { x: 233, y: 648 + (i - (GORUNEN_HASTALAR.length - 1) / 2) * 135 }])) as Readonly<Record<HastaAdi, Nokta>>;
export const KINO_TUVAL = [420, 520] as const;
/** Kino çantanın arkasında durur: çizimin düz kesik beli (tuvalde y 496) çantanın üst kenarının (y 520) ~60 px altında kalır, havada kesik görünmez */
export const KINO_KUTU: Kutu = { sol: 1320, ust: 84, g: KINO_TUVAL[0], y: KINO_TUVAL[1] };

// ——————————————————————————— çizimler (assets/doktor/serbest/<ad>.webp)
export const UFAKLAR = ['yaprak', 'tuy', 'kirinti'] as const;
export type Ufak = (typeof UFAKLAR)[number];
export const BANTLAR = ['yildiz', 'kalp', 'pati', 'gokkusagi'] as const;
export const SERBEST = {
  /** oda, komodin, pencere ve sedye (opak) */ fon: 'sb-fon',
  /** açık dev çanta ve bölmeleri (saydam, ekranın altı) */ canta: 'sb-canta',
  /** çarşafın ön katmanı: hastanın belini örter */ carsaf: 'sb-carsaf',
  alet: Object.fromEntries(ALETLER.map(a => [a, `sb-alet-${a}`])) as Readonly<Record<AletAdi, string>>,
  /** elde tutulan alet, iki karelik kullanım (fırçalama, yelpazeleme…) */
  el: Object.fromEntries(ALETLER.map(a => [a, [`sb-el-${a}-0`, `sb-el-${a}-1`] as const])) as Readonly<Record<AletAdi, readonly [string, string]>>,
  hasta: Object.fromEntries(HASTALAR.map(h => [h, Object.fromEntries(POZLAR.map(p => [p, `sb-${h}-${p}`]))])) as Readonly<Record<HastaAdi, Readonly<Record<Poz, string>>>>,
  /** Arda'nınki sağlık karnesi için */
  portre: Object.fromEntries(BUTUN_HASTALAR.map(h => [h, `sb-portre-${h}`])) as Readonly<Record<HastaAdi, string>>,
  kino: { bekle: ['sb-kino-bekle-0', 'sb-kino-bekle-1'] as const, goster: 'sb-kino-goster', sevin: 'sb-kino-sevin', alkis: 'sb-kino-alkis' },
  kabarcik: ['sb-kabarcik-0', 'sb-kabarcik-1', 'sb-kabarcik-2'] as const,
  bant: Object.fromEntries(BANTLAR.map(b => [b, `sb-bant-${b}`])) as Readonly<Record<(typeof BANTLAR)[number], string>>,
  ufak: Object.fromEntries(UFAKLAR.map(u => [u, `sb-ufak-${u}`])) as Readonly<Record<Ufak, string>>,
  kalp: 'sb-kalp',
} as const;
export const SERBEST_DOSYALAR: readonly string[] = [
  SERBEST.fon, SERBEST.canta, SERBEST.carsaf,
  ...ALETLER.flatMap(a => [SERBEST.alet[a], ...SERBEST.el[a]]),
  ...HASTALAR.flatMap(h => [...POZLAR.map(p => SERBEST.hasta[h][p]), SERBEST.portre[h]]),
  ...SERBEST.kino.bekle, SERBEST.kino.goster, SERBEST.kino.sevin, SERBEST.kino.alkis,
  ...SERBEST.kabarcik, ...BANTLAR.map(b => SERBEST.bant[b]), ...UFAKLAR.map(u => SERBEST.ufak[u]), SERBEST.kalp,
];

// ——————————————————————————— her gelişte rastgele ufaklar
export const UFAK_BOYU = 110;
export interface UfakYer { tur: Ufak; p: Nokta; }
/** hastanın üstüne 1–3 ufak şey (sahne pikseli): yaprak başta, tüy gövdede ya da patide, kırıntı yüzde; üst üste binmez.
 *  rnd: [0,1) üreteci (testte sabit). Aynı hasta ikinci gelişte başka yer ve sayı görür. */
export function ufaklariDagit(rnd: () => number): UfakYer[] {
  const sayi = 1 + Math.floor(rnd() * 3), sonuc: UfakYer[] = [];
  const yerler: Readonly<Record<Ufak, Bolge[]>> = { yaprak: ['bas'], tuy: ['govde', 'pati'], kirinti: ['yuz'] };
  /** kırıntı gözün üstüne binmesin (telefon denetimi, 26 Kasım: tilkinin gözünü örtüyordu): yanakların dış yanı, gözlerin altı.
   *  Gözler bütün pozlarda tuvalin x 0,38–0,66, y 0,26–0,40 aralığında. */
  const YANAKLAR: readonly Kutu[] = [{ sol: 0.34, ust: 0.40, g: 0.07, y: 0.05 }, { sol: 0.59, ust: 0.40, g: 0.07, y: 0.05 }];
  const turler = [...UFAKLAR].sort(() => rnd() - 0.5);
  for (let i = 0; i < 40 && sonuc.length < sayi; i++) {
    const tur = turler[sonuc.length % turler.length];
    const bolgeler = yerler[tur], b = tur === 'kirinti' ? YANAKLAR[Math.floor(rnd() * YANAKLAR.length)] : BOLGELER[bolgeler[Math.floor(rnd() * bolgeler.length)]];
    const p = { x: HASTA_KUTU.sol + (b.sol + b.g * (0.2 + rnd() * 0.6)) * HASTA_KUTU.g, y: HASTA_KUTU.ust + (b.ust + b.y * (0.25 + rnd() * 0.5)) * HASTA_KUTU.y };
    if (sonuc.some(s => Math.hypot(s.p.x - p.x, s.p.y - p.y) < UFAK_BOYU)) continue;
    sonuc.push({ tur, p });
  }
  return sonuc;
}
/** alet bu ufağı alır mı: cımbız hepsini, sünger kırıntıyı, havlu tüyü */
export const alir = (alet: AletAdi, u: Ufak): boolean => alet === 'cimbiz' || (alet === 'sunger' && u === 'kirinti') || (alet === 'havlu' && u === 'tuy');
/** aletin ucu ufağa bu kadar yakınsa alınır (sahne pikseli) */
export const ALMA_YARICAPI = 90;

// ——————————————————————————— ses
export const SERBEST_EFEKTLERI = ['sb-kalp', 'sb-bip', 'sb-hmm', 'sb-kopuk', 'sb-sunger', 'sb-havlu', 'sb-brr', 'sb-ruzgar', 'sb-fircala', 'sb-ayna', 'sb-bant', 'sb-cimbiz', 'sb-hihi', 'sb-al', 'sb-hop'] as const;
export const SERBEST_SOZLERI = {
  'sb-hosgeldin': 'Dev çanta açık! Bir alet al, arkadaşına götür.',
  'sb-temiz': 'Tertemiz oldu! Harika doktor!',
  'sb-sec': 'Başka bir arkadaşını seçmek ister misin?',
} as const;
/** ilk açılışta seçili hasta; sonra son seçilen hatırlanır (oturum boyunca) */
export const ILK_HASTA: HastaAdi = 'zipzip';
/** hastanın boşta göz kırpma döngüsü: çoğunlukla 0, kısa 1 */
export const bekleKaresi = (h: HastaAdi, an: number): 0 | 1 => ((an + HASTALAR.indexOf(h) * 410) % 3200) < 180 ? 1 : 0;

// ——————————————————————————— bağlama aracı için (doktor/araclar-vaka/bagla.mts canta): Paket Doktor-1.2-C'nin tuvalleri
const tuvaller = (adlar: readonly string[], b: readonly [number, number]) => adlar.map(a => [a, b] as const);
export const SERBEST_TUVAL: Readonly<Record<string, readonly [number, number]>> = Object.fromEntries([
  ...tuvaller([SERBEST.fon, SERBEST.canta], [2048, 1152]), ...tuvaller([SERBEST.carsaf], HASTA_TUVAL), ...tuvaller([SERBEST.kalp], [150, 150]),
  ...tuvaller(SERBEST.kabarcik, [120, 120]), ...tuvaller(ALETLER.map(a => SERBEST.alet[a]), [236, 186]), ...tuvaller(ALETLER.flatMap(a => SERBEST.el[a]), [260, 260]),
  ...tuvaller(HASTALAR.flatMap(h => POZLAR.map(p => SERBEST.hasta[h][p])), HASTA_TUVAL), ...tuvaller(HASTALAR.map(h => SERBEST.portre[h]), [248, 248]),
  ...tuvaller([...SERBEST.kino.bekle, SERBEST.kino.goster, SERBEST.kino.sevin, SERBEST.kino.alkis], KINO_TUVAL),
  ...tuvaller(BANTLAR.map(b => SERBEST.bant[b]), [150, 150]), ...tuvaller(UFAKLAR.map(u => SERBEST.ufak[u]), [UFAK_BOYU, UFAK_BOYU]),
]);
export const SERBEST_OPAK: readonly string[] = [SERBEST.fon];
