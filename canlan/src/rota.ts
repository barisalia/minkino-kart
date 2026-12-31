// Yıldız Rotası. Gökyüzündeki her aralık bir komut. Köşegenler de tam 45°.
// Uzun kenarlar tek bir hamledir. Başlangıca dönen şekillerde son yıldız ilkidir.
import { cevir } from '../../src/dil';
export type Nokta = readonly [number, number];
export type Yon = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Asama = 'dokun' | 'yon' | 'plan';

export const YONLER = [
  ['Yukarı', 'Up'], ['Sağ yukarı', 'Up right'], ['Sağa', 'Right'], ['Sağ aşağı', 'Down right'],
  ['Aşağı', 'Down'], ['Sol aşağı', 'Down left'], ['Sola', 'Left'], ['Sol yukarı', 'Up left'],
] as const;

export function yon(a: Nokta, b: Nokta): Yon {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  if ((!dx && !dy) || (dx && dy && Math.abs(dx) !== Math.abs(dy))) throw Error('Yıldızlar aynı doğrultuda değil');
  if (!dx) return dy < 0 ? 0 : 4;
  if (!dy) return dx < 0 ? 6 : 2;
  return dx > 0 ? (dy < 0 ? 1 : 3) : (dy < 0 ? 7 : 5);
}

// Nota, çizimdeki yüksekliğe bağlı. Aynı yere geri dönen yıldız yine aynı sesi verir.
export function perde(y: number, yukseklik: number) {
  return Math.round(5 * (1 - Math.min(1, Math.max(0, y / Math.max(1, yukseklik)))));
}

export function aci(a: Nokta, b: Nokta) {
  return Math.atan2(b[0] - a[0], a[1] - b[1]) * 180 / Math.PI;
}

export interface Rota {
  ad: string;
  en: string;
  renk: string;
  kayit?: string;
  noktalar: Nokta[];
  komutlar: Yon[];
  genislik: number;
  yukseklik: number;
  kapali: boolean;
}

function sekil(ad: string, en: string, renk: string, noktalar: Nokta[], kayit?: string): Rota {
  const son = noktalar.at(-1)!;
  return {
    ad, en, renk, kayit, noktalar,
    genislik: Math.max(...noktalar.map(p => p[0])),
    yukseklik: Math.max(...noktalar.map(p => p[1])),
    komutlar: noktalar.slice(1).map((p, i) => yon(noktalar[i], p)),
    kapali: son[0] === noktalar[0][0] && son[1] === noktalar[0][1],
  };
}

/** İngilizcede bu adların kaydı yok: orada övgü söylenir. */
const ad = (tr: string) => cevir(tr, 'Harika!');
const ROTALAR = [
  sekil('Merdiven', 'Steps', '#6de7eb', [[0,2],[2,2],[2,0],[4,0]], ad('Merdiven!')),
  sekil('Kare', 'Square', '#fd8aab', [[0,2],[0,0],[2,0],[2,2],[0,2]], 'Kare!'),
  sekil('Üçgen', 'Triangle', '#64d7ff', [[0,2],[2,0],[4,2],[0,2]], 'Üçgen!'),
  sekil('Dağlar', 'Mountains', '#58daa5', [[0,2],[2,0],[3,1],[4,0],[6,2]], ad('Dağlar!')),
  sekil('Ev', 'House', '#ff966a', [[0,4],[0,2],[2,0],[4,2],[4,4],[0,4]], 'Ev!'),
  sekil('Taç', 'Crown', '#ffd055', [[0,2],[0,0],[1,1],[2,0],[3,1],[4,0],[4,2],[0,2]], ad('Bu bir taç!')),
  sekil('Ok', 'Arrow', '#84deff', [[0,1],[2,1],[2,0],[4,2],[2,4],[2,3],[0,3],[0,1]], ad('Bu bir ok!')),
  sekil('Kayık', 'Boat', '#ffa67c', [[0,3],[3,3],[3,0],[6,3],[8,3],[6,5],[2,5],[0,3]], ad('Kayık!')),
  sekil('Kalp', 'Heart', '#ff778b', [[3,5],[0,2],[0,1],[1,0],[2,0],[3,1],[4,0],[5,0],[6,1],[6,2],[3,5]], 'Kalp!'),
  sekil('Balık', 'Fish', '#ffa75a', [[0,2],[2,0],[4,0],[6,2],[8,0],[8,4],[6,2],[4,4],[2,4],[0,2]], 'Balık!'),
  sekil('Ağaç', 'Tree', '#52dfac', [[2,6],[2,4],[0,4],[2,2],[1,2],[3,0],[5,2],[4,2],[6,4],[4,4],[4,6],[2,6]], 'Ağaç!'),
  sekil('Roket', 'Rocket', '#84dafa', [[2,5],[0,7],[0,5],[2,3],[2,1],[3,0],[4,1],[4,3],[6,5],[6,7],[4,5],[2,5]], 'Roket!'),
];

export function asama(yas: number): Asama {
  return yas <= 3 ? 'dokun' : yas === 4 ? 'yon' : 'plan';
}

export function rotalar(tur: Asama): readonly Rota[] {
  return ROTALAR.slice(0, { dokun: 6, yon: 9, plan: 12 }[tur]);
}

export interface Kayit { sira: number; adim: number; biten: number[] }
export function kaydiOku(tur: Asama, veri: string | null): Kayit {
  let k: Partial<Kayit> = {};
  try { k = JSON.parse(veri || '{}') ?? {}; } catch { /* Bozuk yerel kayıtta güvenli başlangıç. */ }
  const tum = rotalar(tur);
  const gecerli = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < tum.length;
  const biten = Array.isArray(k.biten) ? [...new Set(k.biten.filter(gecerli))] : [];
  const sira = gecerli(k.sira) ? k.sira : 0;
  const a = k.adim;
  const adim = typeof a === 'number' && Number.isInteger(a) && a >= 0 && a < tum[sira].komutlar.length ? a : 0;
  return { sira, adim, biten };
}

/** Çocuk kısa parçalar da çalıştırabilir. Her yeni bölümde plan uzunluğu azar azar artar. */
export function kapasite(sira: number, adim: number, tur: Asama): number {
  const kalan = rotalar(tur)[sira].komutlar.length - adim;
  return Math.min(kalan, tur !== 'plan' ? 1 : sira < 2 ? 2 : sira < 6 ? 3 : 4);
}

/** Hata olduğunda yalnız doğru uçulan kısmı koru. Kalanını çocuk yeniden kurar. */
export function ucus(rota: Rota, basla: number, komutlar: readonly Yon[]) {
  let adim = basla;
  for (const komut of komutlar) {
    if (adim >= rota.komutlar.length) break;
    if (rota.komutlar[adim] !== komut) return { adim, hata: komut, bitti: false };
    adim++;
  }
  return { adim, hata: null, bitti: adim === rota.komutlar.length };
}
