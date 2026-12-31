/** Canlıların kare aralıkları [ilk, son, kare/sn] ve tuvaldeki yer noktası. Kaynağı: ekip/resim/canlilar/KARELER.md */
export type KareliAd = 'kurbaga' | 'bulut' | 'salyangoz' | 'bukalemun';
type Klip = readonly [number, number, number];
export interface KareBilgisi {
  /** Yere basan (bulutta ortadaki) nokta, klip tuvalinde. */
  readonly merkez: readonly [number, number];
  /** Çizim sağa bakıyorsa -1, sola bakıyorsa 1, öne bakıyorsa 0 (çevrilmez). */
  readonly bakis: 1 | -1 | 0;
  readonly bekle: Klip;
  /** Boyanırken kâğıtta: yalnız gözünü kırpar, kâğıttan taşacak kadar şişmez. */
  readonly sakin?: Klip;
  /** Çömelme, havalanma, konma, doğrulma kareleri. */
  readonly zipla?: readonly [number, number, number, number];
  readonly yuru?: Klip;
  readonly ozel?: Klip;
  /** Çizgisi üst üste binen, oynarken atlanan kareler. */
  readonly atla?: readonly number[];
  /** Gövde duruyor, yalnız göz kapanıyor: çocuğun boyası bu karelerde yerinden oynamaz. */
  readonly kirp?: readonly number[];
  /** Kâğıttaki çizimin yeri: yer noktası ve genişlik (kâğıt tuvalinde). */
  readonly kagit: { readonly x: number; readonly y: number; readonly w: number };
}
export const KARELER: Partial<Record<KareliAd, KareBilgisi>> = {
  kurbaga: { merkez: [270, 610], bakis: 0, bekle: [0, 21, 12], zipla: [22, 32, 50, 59], kirp: [16, 17, 18], kagit: { x: 375, y: 773.7, w: 722.4 } },
  bulut: { merkez: [270, 246], bakis: 0, bekle: [0, 33, 12], sakin: [22, 33, 12], ozel: [34, 73, 12], kirp: [27, 28, 29, 30, 31, 32], kagit: { x: 380, y: 476.5, w: 720 } },
  salyangoz: { merkez: [344, 356], bakis: 1, bekle: [0, 36, 12], yuru: [37, 57, 12], kirp: [16, 17, 18, 33, 34, 35], kagit: { x: 379.7, y: 705.1, w: 800 } },
  bukalemun: { merkez: [377, 430], bakis: 1, bekle: [0, 37, 12], ozel: [141, 168, 12], yuru: [126, 140, 12], atla: [49, 56], kagit: { x: 380.1, y: 689.6, w: 648 } },
};
/** Bukalemunun öbür kareleri: dil [ağız açılır, tam açık, yutkunur], saklandığını sanması [ilk, tek gözünü araladığı, son], hapşırması [ilk, patladığı, son]; dil parçalarının ölçüleri (`cikis`: ucun ağızdan ilk göründüğü uzaklık, klip pikselinde; daha yakını yanağa taşar; `yassi`: değen ucun kısalığı). */
export const BUKALEMUN = {
  dilKare: [38, 44, 68], saklan: [69, 85, 90], hapsir: [91, 114, 125],
  dil: { w: 1600, h: 160, uc: 400, ucH: 400, bag: 198, kalin: 0.42, cikis: 78, kok: 110, yassi: 93 },
} as const;
/** Salyangoz kabuğuna kaçar: gözleri büyür, büzülür, yalnız kabuğu kalır, iki gözüyle bakar, çıkar. [kare, ms] */
export const KABUK: readonly (readonly [number, number])[] = [[59, 170], [60, 80], [61, 80], [62, 80], [63, 90], [64, 620], [65, 640], [64, 110], [63, 90], [62, 80], [61, 80], [60, 80], [59, 120]];
