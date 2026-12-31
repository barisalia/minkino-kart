import { karistir } from '../../src/ui/dom';
import { cevir } from '../../src/dil';

export const dostlar = ['inek', 'koyun', 'ordek'] as const;
export type Dost = typeof dostlar[number];
export const yiyecekler = ['elma', 'armut', 'muz'] as const;
export type Meyve = typeof yiyecekler[number];
export const ad = {
  inek: cevir('İnek', 'Cow'), koyun: cevir('Koyun','Sheep'), ordek: cevir('Ördek','Duck'),
  elma: cevir('Elma','Apple'), armut: cevir('Armut','Pear'), muz: cevir('Muz','Banana'),
};
export const cagri = { inek: cevir('Möö!', 'Moo!'), koyun: cevir('Meee!', 'Baa!'), ordek: cevir('Vak vak!', 'Quack quack!') };

export function postaPlani(yas: number, rnd = Math.random) {
  const adet = yas < 4 ? 2 : 3;
  const alicilar = karistir([...dostlar], rnd).slice(0, adet);
  const piknik = karistir([...yiyecekler], rnd);
  // Her arkadaşın evi ve meyvesi tur boyunca aynı. Büyükler kalpleri farklı dizilişte sayar.
  const evler = karistir(alicilar.slice(), rnd);
  const kapilar = karistir(adet === 2 ? [1,2] : [1,2,3], rnd);
  const mektuplar = alicilar.map((dost, i) => ({
    dost, meyve: piknik[i], sayi: kapilar[evler.indexOf(dost)],
  }));
  return { alicilar, kapilar, mektuplar, farkliDiz: yas >= 5, hafiza: yas >= 6 };
}
