import type { Asama, Nokta } from './rota';

export interface Desen {
  tr: string;
  en: string;
  // İlk ve son yıldız aynanın üzerindedir. Diğerlerinin x'i eksene uzaklıktır.
  yol: Nokta[];
}

const desen = (tr: string, en: string, ...yol: Nokta[]): Desen => ({ tr, en, yol });
const kolay = [
  desen('Uçurtma', 'Kite', [0,0],[1,1],[0,2]),
  desen('Üçgen', 'Triangle', [0,0],[2,2],[0,2]),
  desen('Kare', 'Square', [0,0],[1,0],[1,2],[0,2]),
  desen('Çatı', 'Roof', [0,0],[2,1],[2,2],[0,2]),
];
const orta = [
  desen('Tekne', 'Boat', [0,1],[3,1],[2,3],[0,3]),
  desen('Altıgen', 'Hexagon', [0,0],[2,1],[2,2],[0,3]),
  desen('Ok', 'Arrow', [0,0],[3,2],[1,2],[1,3],[0,3]),
  desen('Ev', 'House', [0,0],[3,1],[2,1],[2,3],[0,3]),
  desen('Taç', 'Crown', [0,0],[1,1],[3,0],[2,3],[0,3]),
  desen('Kristal', 'Crystal', [0,0],[2,0],[3,1],[0,3]),
];
const ileri = [
  desen('Kum saati', 'Hourglass', [0,0],[3,0],[1,2],[3,4],[0,4]),
  desen('Kalp', 'Heart', [0,1],[1,0],[2,0],[3,1],[3,2],[0,4]),
  desen('Elmas', 'Diamond', [0,0],[2,0],[3,1],[2,3],[0,4]),
  desen('Kelebek', 'Butterfly', [0,1],[2,0],[3,0],[2,2],[3,4],[1,4],[0,3]),
  desen('Çam', 'Pine tree', [0,0],[2,2],[1,2],[3,3],[1,3],[1,4],[0,4]),
  desen('Roket', 'Rocket', [0,0],[1,1],[1,2],[2,3],[2,4],[1,3],[0,3]),
  desen('Yıldız', 'Star', [0,0],[1,1],[3,1],[2,2],[2,4],[0,3]),
  desen('Kale', 'Castle', [0,1],[1,1],[1,0],[2,0],[2,1],[3,1],[3,4],[0,4]),
];

export function aynaDefteri(tur: Asama) {
  if (tur === 'dokun') return { yarim: 2, yukseklik: 2, desenler: kolay };
  return { yarim: 3, yukseklik: tur === 'yon' ? 3 : 4, desenler: tur === 'yon' ? orta : ileri };
}

// Sol yarı üstten alta, sağ yarı alttan üste. Eksen uçlarında tek nota çalar.
export function cevre(d: Desen, yarim: number): Nokta[] {
  const sol = d.yol.map(([x, y]): Nokta => [yarim - x, y]);
  const sag = d.yol.slice(0, -1).reverse().map(([x, y]): Nokta => [yarim + x, y]);
  return [...sol, ...sag];
}

export function aynaKaydi(ham: string | null, desenler: Desen[]) {
  const bulunan = new Set<string>();
  let sira = 0;
  if (ham && ham.length <= 1024) {
    try {
      const v = JSON.parse(ham);
      if (Number.isInteger(v?.sira) && v.sira >= 0 && v.sira < desenler.length) {
        sira = v.sira;
        if (Array.isArray(v.bulunan)) {
          for (const p of desenler[sira].yol.slice(1,-1)) {
            if (v.bulunan.includes(p.join(','))) bulunan.add(p.join(','));
          }
        }
      }
    } catch { /* Geçersiz kayıt diğer oyunların ilerlemesine dokunmaz. */ }
  }
  return { sira, bulunan };
}
