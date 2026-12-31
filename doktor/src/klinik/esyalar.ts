// Minik Doktor · büyüyen bekleme odası (1.2, Barış'ın seçimi "Eşyalarla büyüyen oda", ekip/doktor/1-2/k1-oda-dolar.png).
// Her biten vaka (yeniden oynanan da) bir yıldız bırakır. Yıldızlar biriktikçe odaya sırayla on iki canlı eşya gelir; her biri
// dokununca kendi küçük gösterisini yapar (zürafa boynunu uzatır, Kuzu meler, balık takla atar…). Ceza yok, kayıp yok.
// Sıradaki eşya yerinde soluk bir gölge olarak durur, altında kaç yıldız kaldığı yıldız simgeleriyle görünür (rakam yok).
// Çizimi gelmemiş eşya sırada yok sayılır: çocuk hiç görünmeyen bir eşyayı "kazanmaz". Çizimi sonradan gelen ama yıldızı zaten
// yeten eşya, odaya ilk girişte "yeni eşya geldi" gösterisiyle gelir. Saf veri ve hesap; DOM yok, birim testleri buradan sınar.
// Çizimler Astra'dan (Paket Doktor-1.2-B; yerler onaylanan anahtar kareden, ekip/doktor/1-2/anahtar-oda.png).
import type { Kutu } from '../vaka/veri';

export const ESYA_ADLARI = ['zurafa', 'pencere', 'bayrak', 'kuzu', 'akvaryum', 'ihlamur', 'saksi', 'saat', 'balon', 'sovale', 'lamba', 'oyuncak'] as const;
export type EsyaAdi = (typeof ESYA_ADLARI)[number];

export interface Esya {
  ad: EsyaAdi;
  /** sahne pikseli (2048 × 1152); çizim farklı boydaysa kaynak tuvali ayrıca belirtilir */
  kutu: Kutu;
  tuval?: readonly [number, number];
  /** kare sayısı: 0 durgun, 1… gösteri */
  kare: number;
  /** gösterinin kare sırası (durgunla biter) ve kare süresi */
  gosteri: readonly number[];
  ms: number;
  /** yerde duran eşya hastalarla derinlik sırasına girer (alt kenarı); duvardaki ve tavandaki hep arkada */
  zemin: boolean;
  /** gösterinin efekti (assets/doktor/klinik/ses/) */
  ses: string;
  /** odada boşta, ara sıra kendiliğinden küçük bir kıpırtı (gösterinin ilk karesi, kısa) */
  kipirti: boolean;
}

// Yerler onaylanan anahtar kareden ölçüldü (ekip/doktor/1-2/anahtar-oda.png, yönetici onayı 25 Kasım 03:54); gösterinin payı
// (zürafanın boynu, oyuncağın fırlaması, buharın kalbi) tuvale katıldı. Hepsi telefonda görünen alanda (x 170–1880).
export const ESYALAR: readonly Esya[] = [
  { ad: 'zurafa', kutu: { sol: 555, ust: 0, g: 215, y: 340 }, kare: 4, gosteri: [1, 2, 3, 3, 2, 1, 0], ms: 120, zemin: false, ses: 'es-zurafa', kipirti: true },
  { ad: 'pencere', kutu: { sol: 1305, ust: 50, g: 225, y: 230 }, kare: 5, gosteri: [1, 2, 3, 4, 3, 4, 2, 1, 0], ms: 130, zemin: false, ses: 'es-pencere', kipirti: true },
  { ad: 'bayrak', kutu: { sol: 503, ust: 0, g: 1040, y: 76 }, kare: 3, gosteri: [1, 2, 1, 2, 1, 0], ms: 140, zemin: false, ses: 'es-bayrak', kipirti: true },
  // Sepetin alt çizgisi dört pozda da 159/180. Mor rafın üstünde y381'e
  // basar, ayıcığın kolu ve diş posterinin alt kenarı açıkta kalır.
  { ad: 'kuzu', tuval: [205, 180], kutu: { sol: 1616, ust: 270, g: 143, y: 126 }, kare: 4, gosteri: [1, 2, 3, 2, 3, 1, 0], ms: 150, zemin: false, ses: 'es-kuzu', kipirti: false },
  { ad: 'akvaryum', kutu: { sol: 335, ust: 208, g: 180, y: 230 }, kare: 5, gosteri: [1, 2, 3, 4, 2, 1, 0], ms: 110, zemin: false, ses: 'es-akvaryum', kipirti: true },
  { ad: 'ihlamur', tuval: [195, 290], kutu: { sol: 1135, ust: 855, g: 145, y: 215 }, kare: 4, gosteri: [1, 2, 3, 2, 3, 1, 0], ms: 160, zemin: true, ses: 'es-ihlamur', kipirti: true },
  // Saksı pencerenin eşiğinde durur; tezgâhta sabunla lavabonun önünü kapatıyordu (31 Aralık).
  { ad: 'saksi', kutu: { sol: 1322, ust: 155, g: 98, y: 109 }, kare: 4, gosteri: [1, 2, 3, 3, 2, 1, 0], ms: 150, zemin: false, ses: 'es-saksi', kipirti: false },
  { ad: 'saat', kutu: { sol: 445, ust: 83, g: 155, y: 164 }, kare: 4, gosteri: [1, 2, 3, 1, 2, 3, 0], ms: 90, zemin: false, ses: 'es-saat', kipirti: false },
  { ad: 'balon', kutu: { sol: 1675, ust: 340, g: 190, y: 260 }, kare: 4, gosteri: [1, 2, 3, 3, 2, 1, 0], ms: 170, zemin: false, ses: 'es-balon', kipirti: true },
  { ad: 'sovale', kutu: { sol: 636, ust: 537, g: 124, y: 162 }, kare: 5, gosteri: [1, 2, 3, 4, 4, 0], ms: 140, zemin: true, ses: 'es-sovale', kipirti: false },
  { ad: 'lamba', kutu: { sol: 1439, ust: 202, g: 185, y: 230 }, kare: 4, gosteri: [1, 2, 3, 3, 3, 2, 1, 0], ms: 150, zemin: false, ses: 'es-lamba', kipirti: false },
  { ad: 'oyuncak', kutu: { sol: 752, ust: 749, g: 185, y: 290 }, kare: 5, gosteri: [1, 2, 3, 4, 3, 4, 2, 1, 0], ms: 110, zemin: true, ses: 'es-oyuncak', kipirti: false },
];
/** durgun çizimin dolu kısmı (x0, y0, x1, y1) ve tuvali; görünmez düğmeler 190 piksele büyüdüğü için komşular örtüşür */
const DOLU: Readonly<Record<EsyaAdi, readonly [number, number, number, number, number, number]>> = {
  zurafa: [37, 62, 177, 319, 215, 340], pencere: [20, 26, 204, 209, 225, 230], bayrak: [37, 10, 981, 64, 1020, 75], kuzu: [22, 20, 181, 159, 205, 180],
  akvaryum: [20, 64, 159, 209, 180, 230], ihlamur: [20, 112, 174, 269, 195, 290], saksi: [20, 20, 154, 174, 175, 195], saat: [20, 25, 159, 169, 180, 190],
  balon: [30, 61, 160, 239, 190, 260], sovale: [21, 20, 158, 214, 180, 235], lamba: [57, 67, 127, 209, 185, 230], oyuncak: [20, 130, 164, 269, 185, 290],
};
/** eşyanın ekranda görünen kutusu (sahne pikseli) */
export function gorunenKutu(e: Esya): Kutu {
  const [x0, y0, x1, y1, g, y] = DOLU[e.ad], sx = e.kutu.g / g, sy = e.kutu.y / y;
  return { sol: e.kutu.sol + x0 * sx, ust: e.kutu.ust + y0 * sy, g: (x1 - x0) * sx, y: (y1 - y0) * sy };
}
/** dokunulan eşya: parmak başka bir eşyanın çiziminin üstündeyse o; değilse düğmesine dokunulan */
export function dokunulanEsya(p: { x: number; y: number }, vurulan: EsyaAdi, odada: readonly EsyaAdi[]): EsyaAdi {
  const ustunde = (a: EsyaAdi) => { const k = gorunenKutu(ESYA[a]); return p.x >= k.sol && p.x <= k.sol + k.g && p.y >= k.ust && p.y <= k.ust + k.y; };
  // üst üste duran eşyalardan küçüğü öndedir (pencere eşiğindeki saksı)
  const alan = (a: EsyaAdi) => { const k = gorunenKutu(ESYA[a]); return k.g * k.y; };
  return ustunde(vurulan) ? vurulan : odada.filter(a => a !== vurulan && ustunde(a)).sort((a, b) => alan(a) - alan(b))[0] ?? vurulan;
}
export const ESYA: Readonly<Record<EsyaAdi, Esya>> = Object.fromEntries(ESYALAR.map(e => [e.ad, e])) as Record<EsyaAdi, Esya>;
export const esyaKaresi = (ad: EsyaAdi, i: number): string => `esya-${ad}-${i}`;
export const esyaKareleri = (ad: EsyaAdi): string[] => Array.from({ length: ESYA[ad].kare }, (_, i) => esyaKaresi(ad, i));
export const ESYA_DOSYALAR: readonly string[] = ESYA_ADLARI.flatMap(esyaKareleri);

// Bağlama paketinin dosya sırası değişmez. Oynatıcı, ek pozları ana çizimlerin arasına alır.
const GECISLER: Partial<Record<EsyaAdi, readonly number[]>> = {
  zurafa: [4, 1, 5, 2, 6, 3, 7, 0],
  kuzu: [4, 1, 5, 2, 6, 3, 7, 0],
  akvaryum: [5, 1, 6, 2, 7, 3, 8, 4, 0],
  ihlamur: [4, 1, 5, 6, 2, 3, 7, 0],
  oyuncak: [1, 5, 2, 6, 3, 7, 4, 0],
};
export const odaGosterisi = (ad: EsyaAdi) => {
  const e = ESYA[ad], kareler = esyaKareleri(ad), sira = GECISLER[ad];
  if (!sira) return { kareler, tanim: e };
  for (let i = e.kare; i <= Math.max(...sira); i++) kareler.push(`esya-${ad}-ara-${i - e.kare}`);
  return { kareler, tanim: { ...e, kare: kareler.length, gosteri: sira, ms: 90 } };
};
/** serbest muayeneye giden dev çanta (odada sol ön köşe, yerde): durgun ve parıldayan iki kare */
export const CANTA_ODA = { kareler: ['canta-oda-0', 'canta-oda-1'] as const, kutu: { sol: 170, ust: 925, g: 200, y: 205 } as Kutu };
/** yeni eşya geldiğinde ve eşya gösterisinde efektler; Kino'nun sözleri */
export const BUYUME_EFEKTLERI = ['es-geldi', ...ESYALAR.map(e => e.ses)] as const;
export const BUYUME_SOZLERI = {
  'kl-esya-geldi': 'Bak, odamıza yeni bir şey geldi!',
  'kl-esya-yildiz': 'Bir hasta daha iyileştir, yeni eşya gelsin!',
  'kl-canta': 'Kocaman çantayı açalım mı? İstediğin arkadaşını muayene et!',
  'kl-pano-2': 'Yaşasın, yepyeni bir pano! Arkadaşlarımız yeni dertlerle geliyor.',
} as const;

// ——————————————————————————— yıldız eşikleri: n. eşya, toplam bu kadar yıldızda gelir. İlk eşyalar sık (her vakada bir),
// sonrakiler seyrek (yeniden oynamaya değer kılar). On vakanın ilk turu sekiz eşya getirir, kalan dördü tekrarlarla.
export const ESIKLER: readonly number[] = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 17, 20];

/** kazanılmış eşyalar (sırasıyla): yalnız çizimi tamam olanlar sayılır, eşikler bu sıraya uygulanır */
export function kazanilanlar(yildiz: number, hazir: readonly EsyaAdi[]): EsyaAdi[] {
  const sirali = ESYA_ADLARI.filter(a => hazir.includes(a));
  return sirali.filter((_, i) => i < ESIKLER.length && yildiz >= ESIKLER[i]);
}
/** sıradaki eşya ve yıldız ilerlemesi (gölgenin altındaki yıldızlar): gereken = bu eşya için toplam, eldeki = biriken */
export function siradaki(yildiz: number, hazir: readonly EsyaAdi[]): { ad: EsyaAdi; gereken: number; eldeki: number } | null {
  const sirali = ESYA_ADLARI.filter(a => hazir.includes(a));
  const i = kazanilanlar(yildiz, hazir).length;
  if (i >= sirali.length || i >= ESIKLER.length) return null;
  const once = i === 0 ? 0 : ESIKLER[i - 1];
  return { ad: sirali[i], gereken: ESIKLER[i] - once, eldeki: Math.max(0, Math.min(ESIKLER[i] - once, yildiz - once)) };
}
/** kazanılmış ama çocuğun henüz gelişini görmediği eşyalar (gösteriyle gelecek) */
export const yeniGelenler = (kazanilan: readonly EsyaAdi[], gorulen: readonly EsyaAdi[]): EsyaAdi[] => kazanilan.filter(a => !gorulen.includes(a));

// ——————————————————————————— kayıt (vaka kaydından ayrı anahtar: eski kayıt bozulmaz)
export const BUYUME_ANAHTARI = 'minkino-doktor-klinik-v1';
export interface BuyumeKaydi { s: 1; yildiz: number; gorulen: EsyaAdi[]; }
const esyaMi = (x: unknown): x is EsyaAdi => typeof x === 'string' && (ESYA_ADLARI as readonly string[]).includes(x);
/** bozuk kayıt boş sayılır. 1.2 öncesi oynayan çocuk: iyileştirdiği vaka sayısı kadar yıldızla başlar (emeği kaybolmaz) */
export function buyumeOku(metin: string | null, iyilesenSayisi: number): BuyumeKaydi {
  let yildiz = 0, gorulen: EsyaAdi[] = [];
  try {
    const v = JSON.parse(metin ?? '') as { yildiz?: unknown; gorulen?: unknown };
    if (typeof v?.yildiz === 'number' && Number.isFinite(v.yildiz)) yildiz = Math.max(0, Math.floor(v.yildiz));
    if (Array.isArray(v?.gorulen)) gorulen = [...new Set(v.gorulen.filter(esyaMi))];
  } catch { /* boş */ }
  return { s: 1, yildiz: Math.max(yildiz, iyilesenSayisi), gorulen };
}
export const buyumeYaz = (k: BuyumeKaydi): string => JSON.stringify({ s: 1, yildiz: k.yildiz, gorulen: k.gorulen });
export const yildizEkle = (k: BuyumeKaydi, n = 1): BuyumeKaydi => ({ ...k, yildiz: k.yildiz + n });
export const gordu = (k: BuyumeKaydi, a: EsyaAdi): BuyumeKaydi => (k.gorulen.includes(a) ? k : { ...k, gorulen: [...k.gorulen, a] });
/** eşyanın derinlik sırası: zemindekiler alt kenarına göre hastaların arasına girer; duvardakiler fonun hemen üstünde */
export const esyaKatmani = (e: Esya): number => (e.zemin ? Math.round(e.kutu.ust + e.kutu.y) : 3);
/** gösterinin o anki karesi (t: gösterinin başından ms); bitince null */
export function gosteriKaresi(e: Esya, t: number): number | null {
  const i = Math.floor(Math.max(0, t) / e.ms);
  return i < e.gosteri.length ? e.gosteri[i] : null;
}
/** gösterinin süresi */
export const gosteriSuresi = (e: Esya): number => e.gosteri.length * e.ms;

// ——————————————————————————— bağlama aracı için (doktor/araclar-vaka/bagla.mts oda): Paket Doktor-1.2-B'nin 53 çizimi ve tuvalleri
export const BUYUME_DOSYALAR: readonly string[] = [...ESYA_DOSYALAR, ...CANTA_ODA.kareler];
export const BUYUME_TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  ...Object.fromEntries(ESYALAR.flatMap(e => esyaKareleri(e.ad).map(ad => [ad, e.tuval ?? [e.kutu.g, e.kutu.y] as const]))),
  ...Object.fromEntries(CANTA_ODA.kareler.map(ad => [ad, [CANTA_ODA.kutu.g, CANTA_ODA.kutu.y] as const])),
};
export const BUYUME_OPAK: readonly string[] = [];

// ——————————————————————————— fonun eşyaları (canlı bekleme odası, yönetici 26 Kasım)
// Bekleme odasının fonuna çizili eşyalar dokununca tepki verir: kısa ses ve ışıltı; Astra'nın kareleri (oda-<ad>-0…3, kutu boyunda,
// fonun o parçasının tam üstüne oturur; 0 fonla birebir) gelince 4 karelik kısa oynayış. Büyüyen eşyaların (ESYALAR) düğmeleri üstte
// kalır: aynı yerdeyse onlar yanıt verir. Kutular klinik-fon'dan ölçüldü (sahne pikseli).
/** kutu: dokunma ve ışıltı alanı; kare: çizimin fondaki yeri (hareket kutudan taşıyorsa daha geniş) */
export interface FonEsyasi { ad: string; kutu: Kutu; kare?: Kutu; ses: string; hiz?: number; gosteri: readonly number[]; ms: number }
export const FON_ESYALARI: readonly FonEsyasi[] = [
  { ad: 'dolap', kutu: { sol: 66, ust: 94, g: 398, y: 149 }, kare: { sol: 40, ust: 79, g: 440, y: 180 }, ses: 'e-cit', gosteri: [1, 2, 3, 2, 1, 0], ms: 120 },
  { ad: 'kutular', kutu: { sol: 138, ust: 20, g: 246, y: 72 }, kare: { sol: 110, ust: 0, g: 286, y: 95 }, ses: 'e-pat', hiz: 1.2, gosteri: [1, 2, 2, 3, 0], ms: 110 },
  { ad: 'bitki', kutu: { sol: 0, ust: 250, g: 175, y: 184 }, kare: { sol: 0, ust: 244, g: 193, y: 202 }, ses: 'es-saksi', hiz: 1.1, gosteri: [1, 2, 3, 2, 1, 0], ms: 130 },
  { ad: 'sabun', kutu: { sol: 243, ust: 278, g: 75, y: 122 }, kare: { sol: 215, ust: 240, g: 145, y: 216 }, ses: 'sb-kopuk', gosteri: [1, 2, 3, 0], ms: 120 },
  { ad: 'kavanoz', kutu: { sol: 362, ust: 290, g: 106, y: 125 }, ses: 'sb-al', gosteri: [1, 2, 1, 0], ms: 120 },
  { ad: 'lavabo', kutu: { sol: 177, ust: 400, g: 180, y: 55 }, kare: { sol: 166, ust: 325, g: 200, y: 130 }, ses: 'a-sap', gosteri: [1, 2, 3, 2, 0], ms: 120 },
  { ad: 'cekmece', kutu: { sol: 60, ust: 484, g: 184, y: 169 }, kare: { sol: 26, ust: 478, g: 232, y: 194 }, ses: 'e-cit', hiz: 0.9, gosteri: [1, 2, 2, 3, 0], ms: 130 },
  { ad: 'dis-posteri', kutu: { sol: 1526, ust: 70, g: 215, y: 206 }, kare: { sol: 1494, ust: 42, g: 278, y: 260 }, ses: 'sb-fircala', gosteri: [1, 2, 3, 2, 1, 0], ms: 120 },
  { ad: 'pati-posteri', kutu: { sol: 1807, ust: 87, g: 180, y: 157 }, kare: { sol: 1779, ust: 57, g: 238, y: 207 }, ses: 'sb-hop', gosteri: [1, 2, 2, 3, 0], ms: 120 },
  { ad: 'ayicik', kutu: { sol: 1746, ust: 246, g: 148, y: 153 }, ses: 'es-oyuncak', hiz: 1.15, gosteri: [1, 2, 3, 2, 1, 0], ms: 130 },
  { ad: 'kitaplar', kutu: { sol: 1644, ust: 430, g: 168, y: 102 }, kare: { sol: 1625, ust: 410, g: 206, y: 136 }, ses: 'e-pat', hiz: 0.85, gosteri: [1, 2, 3, 0], ms: 130 },
  { ad: 'saklama-kutusu', kutu: { sol: 1828, ust: 456, g: 133, y: 82 }, kare: { sol: 1813, ust: 405, g: 167, y: 141 }, ses: 'e-cit', hiz: 1.1, gosteri: [1, 2, 2, 3, 0], ms: 120 },
];
export const fonEsyaKareleri = (ad: string): string[] => [0, 1, 2, 3].map(i => `oda-${ad}-${i}`);
/** fon eşyalarının kareleri (bağlama aracı: bagla.mts k1f): tuval eşyanın kutusu boyunda, saydam */
export const FON_ESYA_DOSYALAR: readonly string[] = FON_ESYALARI.flatMap(f => fonEsyaKareleri(f.ad));
export const FON_ESYA_TUVAL: Readonly<Record<string, readonly [number, number]>> = Object.fromEntries(FON_ESYALARI.flatMap(f => fonEsyaKareleri(f.ad).map(ad => [ad, [(f.kare ?? f.kutu).g, (f.kare ?? f.kutu).y] as const])));
export const FON_ESYA_OPAK: readonly string[] = [];
