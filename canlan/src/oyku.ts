import { cevir } from '../../src/dil/tercih';
import { ornekle, uzunluk } from './puan';
import type { Nokta } from './resimler';
import { YolIzi } from './yol-izi';
import type { Cizgi } from '../../src/ui/tuval';
import semsiye from '../../assets/renkler/semsiye.webp';

const adlar = {
  'sulama-kabi': cevir('Sulama kabı', 'Watering can'),
  semsiye: cevir('Şemsiye', 'Umbrella'),
  anahtar: cevir('Anahtar', 'Key'),
  'el-feneri': cevir('El feneri', 'Flashlight'),
  miknatis: cevir('Mıknatıs', 'Magnet'),
  merdiven: cevir('Merdiven', 'Ladder'),
};

/** İlk karenin içindeki nesneyle ilgili ölçüler. Noktalar yalnız temas ve el ipucu içindir. */
export interface Oyku {
  id: keyof typeof adlar;
  ciz: string;
  yap: string;
  sonuc: string;
  adet: number;
  /** Sürükleme bitmeden gösterilebilen son hazırlık karesi, 1 tabanlı. */
  hazirlik: number;
  /** Çizim için tekil görsel veya nesnenin tamamının göründüğü kare numarası. */
  ornek?: string | number;
  /** Örnekten kâğıda alınacak kare alan (sol, üst, kenar). */
  pencere: [number, number, number];
  /** Parmakla tamamlanacak parçalar, kâğıt üzerinde. */
  izler: Nokta[][];
  /** Tam sahnede tutma bölgesi ve elin nesneden hedefe hareketi. */
  tut: [number, number, number, number];
  yon: [Nokta, Nokta];
  /** Temas için çizimden ölçülen yolun gereken oranı. */
  esik?: number;
  /** Bir sonraki bölümü açan dokunuşlar, dışarıdaki ilk duruş 1. */
  duraklar?: { kare: number; nokta: Nokta }[];
}

export type HazirOyku = Oyku & { ad: string; kareler: string[] };

// İlk duruş yarı boyda (627 × 627) ölçüldü. Bu noktalar hiçbir resme basılmaz.
function olc(en: number, ...noktalar: Nokta[]): Nokta[] {
  return noktalar.map(([x, y]) => [x / en, y / en]);
}

// Yalnız teslim şeridi ve son karesi doğrulanan sahneler bu listeye girer.
const onayli: Oyku[] = [
  {
    id: 'sulama-kabi', adet: 13, hazirlik: 3,
    ciz: cevir('Kabı, kulpu ve boruyu çiz.', 'Trace the can, handle and spout.'),
    yap: cevir('Kabı saksıya doğru eğ.', 'Tip the can toward the pot.'),
    sonuc: cevir('Filiz büyüdü!', 'It grew!'),
    pencere: [0, 0, 354 / 627],
    izler: [
      olc(354, [103, 81], [123, 68], [174, 61], [225, 67], [248, 81], [248, 236], [236, 251],
        [203, 256], [129, 254], [105, 244], [103, 220], [103, 81]),
      olc(354, [111, 72], [85, 61], [60, 66], [40, 82], [29, 108], [28, 142], [40, 174], [64, 198], [99, 210]),
      olc(354, [248, 140], [330, 149], [337, 166], [330, 184], [248, 197]),
    ],
    tut: [0, .04, .56, .44], yon: [[.29, .25], [.49, .65]],
  },
  {
    id: 'semsiye', adet: 15, hazirlik: 6, ornek: semsiye,
    ciz: cevir('Yayı ve kıvrık sapı çiz.', 'Trace the arch and the curved handle.'),
    yap: cevir('Şemsiyeyi yukarıdan aşağı çek.', 'Pull the umbrella down from the top.'),
    sonuc: cevir('Üçü de kuru!', 'All three are dry!'),
    pencere: [0, 0, 1],
    izler: [
      olc(560, [32, 274], [47, 220], [74, 172], [111, 131], [162, 96], [218, 74], [280, 65],
        [340, 74], [397, 95], [448, 130], [485, 172], [513, 220], [527, 274]),
      olc(560, [280, 258], [280, 478], [276, 497], [263, 510], [246, 516], [228, 511], [217, 499], [215, 479]),
    ],
    tut: [.29, 0, .82, .33], yon: [[.57, .09], [.53, .73]],
  },
  {
    id: 'anahtar', adet: 15, hazirlik: 3,
    ciz: cevir('Halkayı, anahtarın sapını ve dişini çiz.', 'Trace the ring, shaft and tooth.'),
    yap: cevir('Halkayı tut, anahtarı kilide tak.', 'Hold the ring and slide the key into the lock.'),
    sonuc: cevir('Sandıktan tavşan çıktı!', 'A bunny popped out!'),
    pencere: [0, 357 / 627, 270 / 627],
    izler: [
      olc(270, [111, 185], [98, 165], [79, 155], [56, 155], [37, 165], [23, 184],
        [20, 204], [26, 225], [45, 243], [65, 249], [86, 245], [103, 232], [114, 212], [111, 185]),
      olc(270, [111, 171], [228, 130]),
      olc(270, [210, 137], [217, 170]),
    ],
    tut: [0, .78, .22, 1], yon: [[134 / 1254, 1117 / 1254], [170 / 1254, 965 / 1254]], esik: .93,
  },
  {
    id: 'merdiven', adet: 17, hazirlik: 2, ornek: 15,
    ciz: cevir('İki uzun çizgi çiz. Dört basamakla birleştir.', 'Draw two long lines. Join them with four rungs.'),
    yap: cevir('Merdiveni dala daya.', 'Lean the ladder against the branch.'),
    sonuc: cevir('Sincap palamudu kaptı!', 'The squirrel got the acorn!'),
    // Başlangıçta sincap alt basamakları örtüyor. 15'te palamudu göstermeden dördü de izlenebilir.
    pencere: [0, 236 / 627, 391 / 627],
    izler: [
      olc(391, [181, 9], [66, 356]), olc(391, [307, 9], [228, 356]),
      olc(391, [174, 30], [302, 30]), olc(391, [145, 115], [283, 115]),
      olc(391, [116, 205], [262, 205]), olc(391, [87, 293], [243, 293]),
    ],
    tut: [.16, .30, .44, .97], yon: [[490 / 1254, 445 / 1254], [640 / 1254, 400 / 1254]], esik: .92,
    duraklar: olc(1254, [320, 1055], [375, 900], [425, 710], [480, 530])
      .map((nokta, i) => ({ kare: 3 + 3 * i, nokta })),
  },
  {
    id: 'miknatis', adet: 18, hazirlik: 6,
    ciz: cevir('Mıknatısın ortasından ters U çiz.', 'Trace an upside-down U along the middle of the magnet.'),
    yap: cevir('Mıknatısı ataşların üstüne götür.', 'Move the magnet over the paper clips.'),
    sonuc: cevir('Ataşlar havalandı!', 'The paper clips lifted up!'),
    pencere: [0, 0, 364 / 627],
    izler: [
      olc(364, [86, 275], [86, 198], [91, 166], [110, 135], [143, 112], [182, 104],
        [220, 111], [253, 133], [272, 164], [278, 195], [278, 275]),
    ],
    tut: [.06, .09, .52, .49], yon: [[365 / 1254, 210 / 1254], [669 / 1254, 210 / 1254]], esik: .94,
  },
  {
    id: 'el-feneri', adet: 12, hazirlik: 4,
    ciz: cevir('Fenerin sapını ve geniş başını çiz.', 'Trace the handle and the wide end of the flashlight.'),
    yap: cevir('Feneri yatağın altına tut.', 'Shine the flashlight under the bed.'),
    sonuc: cevir('Ayıcık buradaymış!', 'There’s the teddy bear!'),
    pencere: [0, 377 / 627, 250 / 627],
    izler: [
      olc(250, [140, 126], [42, 105], [30, 106], [18, 121], [14, 149], [21, 171], [131, 193]),
      olc(250, [166, 111], [203, 118], [215, 129], [220, 152], [215, 192], [200, 216],
        [183, 222], [147, 216], [133, 207], [128, 190], [131, 154], [142, 124], [155, 112], [166, 111]),
    ],
    tut: [0, .74, .38, .99], yon: [[343 / 1254, 1087 / 1254], [540 / 1254, 966 / 1254]], esik: .92,
  },
];

const dosyalar = import.meta.glob<string>('../../assets/canlan/oyku/*/kare-*.webp', {
  eager: true, import: 'default', query: '?url',
});

export function tamDizi(o: Oyku, adresler: Record<string, string>): HazirOyku[] {
  const kareler = Array.from({ length: o.adet }, (_, i) =>
    adresler[`../../assets/canlan/oyku/${o.id}/kare-${String(i + 1).padStart(2, '0')}.webp`]);
  if (kareler.length < 2 || !kareler.every(Boolean) || new Set(kareler).size !== o.adet) return [];
  return [{ ...o, ad: adlar[o.id], kareler }];
}

export const oykuler = onayli.flatMap(o => tamDizi(o, dosyalar));

/** Nokta dokunuşu çizgi sayılmaz. Her parçayı ayrı ölç, geri alındığında kalan izlerden hesapla. */
export function eksikIz(izler: Nokta[][], cizgiler: Cizgi[], tolerans: number): Nokta[] | undefined {
  const parmak = cizgiler.filter(c => !c.silgi && uzunluk(c.noktalar) >= .035)
    .map(c => ({ silgi: false, noktalar: ornekle(c.noktalar, .015) }));
  for (const parca of izler) {
    const yol = ornekle(parca, .015);
    const iz = new YolIzi(yol, tolerans);
    iz.yenidenHesapla(parmak);
    if (iz.oran() < .88) {
      const ilk = iz.dolu.indexOf(0);
      return yol.slice(Math.max(0, ilk - 2));
    }
  }
}

/** Parmağın nesneyi tuttuğu noktayı koru. Ters ya da enine sürüklemek işi bitirmez. */
export function ilerleme([a, b]: Oyku['yon'], ilk: Nokta, son: Nokta, esik = .72): number {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const x = son[0] - ilk[0], y = son[1] - ilk[1];
  const boy = Math.hypot(dx, dy);
  const ileri = (x * dx + y * dy) / boy;
  const sapma = Math.abs(x * dy - y * dx) / boy;
  if (ileri < .035 || sapma > .06 + ileri * .8) return 0;
  return Math.min(1, ileri / (boy * esik));
}
