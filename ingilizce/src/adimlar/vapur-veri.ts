import { karistir, type Adim, type Yas } from '../plan';
import type { Kayit } from '../ilerleme';

export interface VapurSeferi {
  iskele: string[];
  bilet: string[];
}

const CIFTLIK = ['duck', 'cat', 'dog', 'rabbit', 'sheep', 'goat', 'chicken', 'cow'];
const ORMAN = ['fox', 'frog', 'owl', 'bear', 'squirrel', 'hedgehog'];

/** İskele değişse de tanışılan yolcular geri gelir. Son seferin iki bileti önceki duraklardan tanıdıktır. */
function vapurSeferleri(yas: Yas, kayit: Kayit, rnd: () => number = Math.random): VapurSeferi[] {
  const havuz = karistir(yas === '5+' ? [...CIFTLIK, ...ORMAN] : CIFTLIK, rnd);
  // Daha önce karıştırılan bir adı, sonraki yolculukta yeni sözcüklerle birlikte çalış.
  const tekrar = havuz.find(id => {
    const kayitli = kayit.kelimeler[id];
    return kayitli && kayitli.yanlis > 0 && kayitli.kutu < 3;
  });
  if (tekrar) havuz.unshift(...havuz.splice(havuz.indexOf(tekrar), 1));
  const [a, b, c, d, e, f] = havuz;
  const sefer = (iskele: string[], bilet: string[]): VapurSeferi => ({ iskele: karistir(iskele, rnd), bilet });
  if (yas === '2-3') return [sefer([a,b], [a]), sefer([c,b], [c]), sefer([a,c], [c,a])];
  if (yas === '4') return [sefer([a,b,c], [a]), sefer([b,d,e], [d,b]), sefer([a,b,e], [b,a])];
  return [sefer([a,b,c,d], [a,b]), sefer([d,e,f,c], [e,c]), sefer([e,a,c,f], [c,a,e])];
}

export function vapurPlani(yas: Yas, kayit: Kayit, rnd: () => number = Math.random): Extract<Adim, { tip: 'vapur' }> {
  const seferler = vapurSeferleri(yas, kayit, rnd);
  const sonBilet = seferler[seferler.length - 1].bilet;
  return { tip: 'vapur', seferler, piknikSorulari: karistir(sonBilet, rnd).slice(0, yas === '5+' ? 2 : 1) };
}
