import { karistir, type Rnd, type Yas } from '../plan';

export interface HayvanAilesi { buyuk: string; yavru: string }
export const AILELER: readonly HayvanAilesi[] = [
  { buyuk:'cat', yavru:'kitten' }, { buyuk:'dog', yavru:'puppy' },
  { buyuk:'sheep', yavru:'lamb' }, { buyuk:'horse', yavru:'foal' },
  { buyuk:'cow', yavru:'calf' }, { buyuk:'duck', yavru:'duckling' },
  { buyuk:'chicken', yavru:'chick' },
];
export interface AileTuru { yolcu: string; hedef: string; secimler: string[] }
export interface AileSeferi { tip: 'yavru'; aileler: HayvanAilesi[]; turlar: AileTuru[] }

export function aileSeferi(yas: Yas, gecmis: readonly string[] = [], rnd: Rnd = Math.random, ilkAile?: string): AileSeferi {
  const adet = yas === '2-3' ? 2 : yas === '4' ? 3 : 4;
  const secilen = AILELER.find(x => x.buyuk === ilkAile);
  const diger = karistir(AILELER.filter(x => x !== secilen), rnd)
    .sort((a, b) => gecmis.indexOf(a.buyuk) - gecmis.indexOf(b.buyuk));
  const aileler = (secilen ? [secilen, ...diger] : diger).slice(0, adet);
  const sira = secilen ? [secilen, ...karistir(aileler.slice(1), rnd)] : karistir(aileler, rnd);
  const turlar = sira.map((a, i) => {
    const ters = yas === '5+' && i % 2 === 1;
    const hedef = ters ? a.yavru : a.buyuk;
    const rakip = karistir(aileler.filter(x => x !== a), rnd).slice(0, yas === '2-3' ? 1 : 2);
    return { yolcu: ters ? a.buyuk : a.yavru, hedef,
      secimler: karistir([hedef, ...rakip.map(x => ters ? x.yavru : x.buyuk)], rnd) };
  });
  return { tip:'yavru', aileler, turlar };
}
