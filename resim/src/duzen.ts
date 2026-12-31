/** Resimlerin boyanan parçaları: hangi bölge hangi parçadır, hangi parça canlının hangi renk kanalına gider. */
/** Kâğıda çizili resimler. Her birinin çizgisi ve 1–5 bölgeli haritası var. */
export type ResimAdi = 'kelebek' | 'kurbaga' | 'bulut' | 'salyangoz' | 'bukalemun';

/** Canlının üç renk kanalı ve kâğıttaki bölgeleri. */
const KANAL: Readonly<Record<ResimAdi, readonly (readonly number[])[]>> = { kelebek: [[1, 2], [3, 4], [5]], kurbaga: [[1], [2, 3, 4], [5]], bulut: [[1, 3], [2, 4], [5]], salyangoz: [[1], [3], [2, 4]], bukalemun: [[1]] };
/** Hazır gelen yarının sınırı (kâğıt tuvalinde): resimler ortadan, kelebeğin gövdesi boynundan, salyangoz enine bölünür. */
const ORTA = 376, BOYUN = 442, KABUK = 473;
/** 5–6 yaşta hazır boyalı gelen yerler `HAZIR + kanal` numarasını alır. */
export const HAZIR = 100;

export interface Duzen {
  /** Parça → canlının renk kanalı. */
  readonly kanal: readonly number[];
  /** Kâğıt katlanınca üst üste gelen parçalar (yalnız kelebek). */
  readonly ciftler: readonly (readonly [number, number])[];
  /** Haritadaki bir noktanın parçası; -1 boyanmaz. */
  readonly parca: (bolge: number, x: number, y: number) => number;
  /** Büyük parçada (bütün kâğıt) fırça geniştir, az sürüş yeter. */
  readonly genis?: boolean;
}
/** `yarim`: 5–6 yaşta resmin bir yarısı istenen renklerde gelir, öbür yarısını çocuk boyar. */
export function duzen(ad: ResimAdi, yarim: boolean): Duzen {
  if (ad === 'bukalemun') return { kanal: [0], ciftler: [], genis: true, parca: (b) => (b === 1 ? 0 : b ? HAZIR : -1) }; // çocuk arkasını boyar; bukalemunun altı o uyanınca dolar
  const k = (b: number) => KANAL[ad].findIndex((l) => l.includes(b));
  if (!yarim) return ad === 'kelebek' ? { kanal: [0, 0, 1, 1, 2], ciftler: [[0, 1], [2, 3]], parca: (b) => b - 1 } : { kanal: [0, 1, 2], ciftler: [], parca: k };
  return { kanal: [0, 1, 2], ciftler: [], parca: (b, x, y) => (b ? (ad === 'salyangoz' ? y < KABUK : ad === 'kelebek' && b === 5 ? y < BOYUN : x < ORTA) ? HAZIR + k(b) : k(b) : -1) };
}
