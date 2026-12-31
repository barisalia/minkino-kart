import { karistir, type Rnd, type Yas } from '../plan';

const SESLER = ['cow', 'duck', 'sheep', 'cat', 'dog', 'horse'] as const;
export const kutuSesiVar = (id: string) => SESLER.some(ses => ses === id);
export interface KutuTuru { hedef: string; hayvanlar: string[]; kutudanBul: boolean }
export interface KutuOyunu { tip: 'seslikutu'; turlar: KutuTuru[] }

/** Önce sese bir resim bulur. Sonra adı duyup kutuların içindeki hayvanları seslerinden ayırır. */
export function kutuPlani(yas: Yas, rnd: Rnd = Math.random, ilkHayvan?: string): KutuOyunu {
  const adet = yas === '2-3' ? 3 : yas === '4' ? 4 : 5;
  const havuz = karistir(SESLER, rnd);
  const ilk = havuz.findIndex(id => id === ilkHayvan);
  if (ilk > 0) havuz.unshift(...havuz.splice(ilk, 1));
  const hedefler = havuz.slice(0, adet);
  return { tip: 'seslikutu', turlar: hedefler.map((hedef, i) => {
    const diger = karistir(SESLER.filter(id => id !== hedef), rnd).slice(0, yas === '2-3' ? 1 : 2);
    return { hedef, hayvanlar: karistir([hedef, ...diger], rnd), kutudanBul: yas !== '2-3' && i > 0 };
  }) };
}
