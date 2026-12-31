/**
 * Kitapçı sokağının verisi: her kitap kendi dükkânının vitrininde durur. Yeni kitap KITAPLIK'a bir satırla gelir;
 * dükkânı, tabelası, durağı ve ilerlemesi kendiliğinden kurulur. Kapağı assets/etkinlik/raf/<kitap>.webp'dir.
 */
import gelen from './sokak.json';

export type KitapAd = `y${number}-${string}`;
/** Katmanın, kitap canlanınca yaptığı hareket (sayfa.css, .kapak-kat). */
export type KapakHareketi = 'dur' | 'yuksel' | 'zipla' | 'nefes' | 'damla' | 'yan' | 'don' | 'saklan' | 'dokun' | 'tasi' | 'kavis' | 'uzan' | 'yuvarlan' | 'gec';
/** Kapağın bir katmanı: ön yüzün tamamını kaplayan, aynı tuvalde çizilmiş saydam resim. Listede önce gelen arkada durur. */
export interface KapakKat { resim: string; hareket: KapakHareketi; /** Bir gidiş geliş (ms); kapak yaklaşık 3 sn oynar, sonra dinlenir. */ sure?: number; /** Kaç kez. */ kac?: number; /** Hareketin boyu (1: olağan). */ boy?: number; /** Dönme noktası, ör. '50% 90%'. */ mil?: string }
export type Renk = 'yesil' | 'sari' | 'turuncu' | 'mavi' | 'kirmizi';
/** katmanlar: canlanan kapak; yoksa kapak tek resim olarak durur. oyunlar: okunuş sırasıyla klasör adları. */
export interface KitapBilgi { kitap: KitapAd; yas: number; renk: Renk; oyunlar: string; katmanlar?: KapakKat[] }
/** Kapağın katmanları, arkadan öne. Birbirini tutan parçalar (Mino ile ayakkabı) aynı hareketi aynı sürede yapar, ayrılmaz. Yazı hep üstte ve durgundur. */
const kat = (kitap: KitapAd, ...l: [ad: string, hareket: KapakHareketi, sure?: number, boy?: number, mil?: string, kac?: number][]): KapakKat[] =>
  [...l, ['yazi', 'dur'] as const].map(([ad, hareket, sure, boy, mil, kac]) => ({ resim: `${kitap}-${ad}`, hareket, sure, boy, mil, kac }));
export const KITAPLIK: KitapBilgi[] = [
  { kitap: 'y2-baslangic', yas: 2, renk: 'turuncu', oyunlar: 'yik ayak kay kucak birikinti cek limon',
    katmanlar: kat('y2-baslangic', ['arka', 'dur'], ['lokum', 'dur'], ['kule', 'yan', 1500, .6, '40% 94%', 2], ['kova', 'yan', 1500, 1.6, '57% 40%', 2], ['kino', 'nefes', 1500, 1, , 2], ['bulut', 'zipla', 1500, .8, , 2]) },
  { kitap: 'y2-tatli', yas: 2, renk: 'mavi', oyunlar: 'battaniye pompa soy baloncuk pati tunel salla giyin',
    katmanlar: kat('y2-tatli', ['arka', 'dur'], ['dino', 'zipla', 1500, .7, , 2], ['bulut', 'zipla', 1500, 1.1, , 2], ['kino', 'nefes', 1500, 1, , 2], ['balon', 'yuksel', 3000, .8]) },
  { kitap: 'y3-baslangic', yas: 3, renk: 'yesil', oyunlar: 'hayvan sakla gidik otur teker yumurta nereye ufle hava acik ses iyigece',
    katmanlar: kat('y3-baslangic', ['arka', 'dur'], ['zipzip', 'zipla', 1500, 1, , 2], ['lokum', 'zipla', 1500, 1.4, , 2], ['sandik', 'dur'], ['kino', 'yan', 1500, 1, '50% 96%', 2]) },
  { kitap: 'y3-tatli', yas: 3, renk: 'mavi', oyunlar: 'su cee kukla file uyku erit tahter kime',
    katmanlar: kat('y3-tatli', ['arka', 'dur'], ['ordek', 'yan', 1500, 1, '57% 56%', 2], ['bulut', 'nefes', 1500, 1, , 2], ['mino', 'yuksel', 3000, .4], ['kino', 'yuksel', 3000, .4], ['lokum', 'yan', 1500, 1, '52% 95%', 2]) },
  { kitap: 'y3-usta', yas: 3, renk: 'kirmizi', oyunlar: 'once ters cam hamur katla basamak buyutec civciv',
    katmanlar: kat('y3-usta', ['arka', 'dur'], ['mino', 'zipla', 1500, .7, , 2], ['lokum', 'yan', 1500, 1, '27% 76%', 2], ['masa', 'dur']) },
  { kitap: 'y4-baslangic', yas: 4, renk: 'sari', oyunlar: 'saklambac mama kirk mutfak devecuce kayak cop golge matruska duygu gece kelebek koro pasta',
    katmanlar: kat('y4-baslangic', ['arka', 'dur'], ['agac', 'dur'], ['bulut', 'saklan', 3000], ['tirtil', 'yan', 1500, 1, '50% 93%', 2], ['mino', 'zipla', 1500, 1, , 2], ['ayakkabi', 'zipla', 1500, 1, , 2], ['lokum', 'yan', 1500, 1, '50% 93%', 2], ['pasta', 'tasi', 1500, 1, '54% 48%', 2]) },
  { kitap: 'y4-tatli', yas: 4, renk: 'mavi', oyunlar: 'perde bilet seyir yagmur semsiye selam elma kartopu',
    katmanlar: kat('y4-tatli', ['arka', 'dur']) },
  { kitap: 'y5-baslangic', yas: 5, renk: 'turuncu', oyunlar: 'esya kargo kumiz ucurtma sapka meslek yol berber buka gunes ucan bulut duvar vazo',
    katmanlar: kat('y5-baslangic', ['arka', 'dur'], ['sapka', 'dur'], ['degnek', 'dokun', 1500, 1, '28.5% 60.5%', 2], ['kino', 'dur'], ['zipzip', 'dur'], ['ucurtma', 'yuksel', 3000, 1, '55% 60%'], ['mino', 'yuksel', 3000, 1, '55% 60%'], ['ordek', 'zipla', 1500, 1, , 2]) },
  { kitap: 'y5-tatli', yas: 5, renk: 'mavi', oyunlar: 'foto yilan kopru film harfa hirsiz saat kafiye kilim karga esit miknatis itfaiye kurbaga',
    katmanlar: kat('y5-tatli', ['arka', 'dur'], ['kurbaga', 'zipla', 1500, .7, , 2], ['kopru', 'dur'], ['mino', 'zipla', 3000, .7], ['zipzip', 'uzan', 3000, 1, '74% 80%'], ['top', 'kavis', 3000]) },
  { kitap: 'y5-usta', yas: 5, renk: 'kirmizi', oyunlar: 'kedi tangram robot hece ada boru pazar ayna makine kizak bremen nehir disli cadir',
    katmanlar: kat('y5-usta', ['arka', 'dur'], ['makine', 'dur'], ['disli', 'don', 1500, 1, '36.4% 57%', 2], ['kino', 'don', 1500, -.68, '15% 94%', 2], ['bilye', 'yuvarlan', 3000], ['kova', 'dokun', 3000, -1, '61% 51%'], ['boru', 'dur'], ['su', 'damla', 1500, 1, , 2], ['bulut', 'nefes', 1500, 1, , 2], ['robot', 'gec', 3000], ['kedi', 'gec', 3000]) },
];
export const KITAPLAR = KITAPLIK.map((k) => k.kitap);
export const oyunlari = (ad: KitapAd): string[] => KITAPLIK.find((k) => k.kitap === ad)!.oyunlar.split(' ');
const TUR: Record<string, string> = { baslangic: 'Başlangıç', tatli: 'Tatlı Adımlar', usta: 'Minik Ustalar' };
const titles: Record<string, string> = { baslangic: 'Getting Started', tatli: 'Little Steps', usta: 'Little Experts' };
export const bookTitle = (id: string): string => titles[id.split('-')[1]];
export const okunusu = ({ kitap, yas }: KitapBilgi): string => `${yas} yaş ${TUR[kitap.split('-')[1]] ?? ''}`.trim();

/** Sokağın gelmiş çizimleri (assets/etkinlik/sokak). Listeyi kur.py yazar; listede olmayan parça hiç çağrılmaz. */
export const sokakta = (ad: string): boolean => (gelen as string[]).includes(ad);

export interface Yer { x: number; y: number; w: number; h: number }
/** Bir dükkânın ölçüleri (sahne 2720×1530). Vitrin camı çizimde saydamdır; içi ve kitap arkasında durur. */
export const DUKKAN = {
  en: 1200, boy: 1530,
  vitrin: { x: 50, y: 560, w: 910, h: 640 } as Yer,
  /** Kitabın orta çizgisi, bastığı yer, eni. */
  kitap: { orta: 505, yer: 1160, en: 740 },
  /** Açık kapı: kemeri kapalı kapının üstünü örter, kanadı vitrin pervazına taşar, kitaba değmez. */
  kapi: { x: 895, y: 693, w: 292, h: 772 } as Yer, cingirak: { x: 1010, y: 522, w: 144, h: 180 } as Yer,
  tabela: { x: 340, y: 212, w: 520, h: 170 } as Yer, /** Tabeladaki yaş yazısının boyu. */ yazi: 112, kilit: { x: 832, y: 226, w: 142, h: 142 } as Yer,
};
/** Kitap çiziminin (assets/etkinlik/raf/<kitap>.webp) tuvali ve kapağın oturduğu ön yüz. */
export const GOVDE = { w: 2200, h: 1560, on: { x: 130, y: 40, w: 2000, h: 1380 } as Yer };

/** Kayan üç katmanın hızı: dükkânlar parmakla birebir gider. */
export const HIZ = { gok: .3, dukkan: 1, on: 1.35 };
/** Yan yana döşenen çizimler. */
export const DOSEME = { gok: { resim: 'gok', y: 0, w: 2720, h: 900 }, /** Dükkânın alt çizgisinin altına birkaç nokta girer. */ yol: { resim: 'yol', y: 1396, w: 2400, h: 220 } };
/**
 * Önden hızlı geçen eşyalar. Her durağa sırayla biri düşer; o durakta x, ekranın solundaki dükkânın içinde kaçıncı noktada
 * durduğudur (1200: iki dükkânın birleştiği duvar). Hepsi vitrinin altında, kapı ile sağdaki dükkânın çiçek kasası arasında kalır: alçak
 * telefon ekranında da çiçeğin, kitabın, oyuncak rafının ve kapı kolunun üstüne binmez.
 */
export interface OnEsya { resim: string; x: number; w: number; h: number }
export const ONDEKILER: OnEsya[][] = [[{ resim: 'on-kedi', x: 1318, w: 240, h: 189 }], [{ resim: 'on-bisiklet', x: 1310, w: 350, h: 239 }], []];

/** V: sahnenin ekranda görünen eni, n: dükkân sayısı. x: dükkânların sol kenarı, durak: kaydırmanın durduğu yerler. */
export interface Duzen { x: number[]; durak: number[]; son: number }
export function duzen(V: number, n: number): Duzen {
  const en = DUKKAN.en, { orta, en: ke } = DUKKAN.kitap, son = Math.max(0, n * en - V), bas = Math.max(0, (V - n * en) / 2), x = Array.from({ length: n }, (_, i) => bas + i * en);
  // Tablet: iki dükkân bütün sığmaz ama iki kitap sığar. Her durakta yan yana iki kitap ortalanır; son durakta da hiçbiri kenardan kesilmez.
  const artan = V - en - ke; if (n > 1 && artan >= 40 && V < 2 * en) { const durak = x.slice(0, -1).map((q) => q + Math.max(0, orta - ke / 2 - artan / 2)); return { x, son: durak[durak.length - 1], durak }; }
  // Sona çok yakın durak, kitabı bir önceki durakta zaten tam görünüyorsa atlanır: sokak iki kez kıpırdayıp takılmış gibi olmasın.
  const sag = orta + ke / 2, gerek = (i: number): boolean => i * en < son && (i === 0 || i * en < son - en * .3 || en + sag > V);
  return { x, son, durak: [...x.map((_, i) => i).filter(gerek).map((i) => i * en), son] };
}
/** Öndeki eşyanın kendi katmanındaki orta noktası: durağında tam yerine denk gelir. */
export const onYeri = (durak: number, x: number): number => Math.round(durak / DUKKAN.en) * DUKKAN.en + x - durak + durak * HIZ.on;
