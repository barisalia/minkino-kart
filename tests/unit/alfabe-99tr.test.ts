import { describe, it, expect } from 'vitest';
import dersler from '../../alfabe/src/harfler.json';
import { golEkleri, kesifTuslari, MIKNATIS_IKINCI, yerDegistir } from '../../alfabe/src/miknatis-ikinci';

describe('Türkçe 5+ seçimleri', () => {
  it('29 ders ve ikinci sözcüklerinde gerçek parçadan çeldirici yapmaz', () => {
    for (const {word, units, id} of dersler) {
      const hece = (word.match(/[aeıioöuü]/g) ?? []).length > 1;
      const ornekler: [string[], boolean][] = [[hece ? units : [...word], hece]];
      if (MIKNATIS_IKINCI[id]) ornekler.push([[...MIKNATIS_IKINCI[id]], false]);
      for (const [parcalar, heceli] of ornekler) {
        const ek = golEkleri(parcalar,heceli);
        expect(new Set(ek).size).toBe(4);
        expect(ek.every(h => !parcalar.includes(h) && (heceli ? h.length > 1 : h.length === 1))).toBe(true);
      }
    }
  });

  it('ilk ve ikinci sözcükte tek doğru tuş sunar, Ğ ve Türkçe I / İ ayrımını korur', () => {
    for (const [ad,hedef] of [...dersler.map(d => [d.example,d.lower]), ['At','a'], ['Ayva','a'], ['Ütü','ü'], ['Yoğurt','ğ'], ['Oyuncak ayı','o']]) {
      for (const tur of [1,2]) {
        const tuslar = kesifTuslari(ad,hedef,tur);
        expect(new Set(tuslar).size).toBe(2+tur);
        expect(tuslar.filter(x => x===hedef)).toHaveLength(1);
        for (const [i,h] of tuslar.entries()) if (h !== hedef) {
          const yeni = yerDegistir(tuslar,x=>x===hedef,i);
          expect(yeni[i]).not.toBe(hedef);
          expect(yeni.indexOf(hedef)).not.toBe(tuslar.indexOf(hedef));
          expect([...yeni].sort()).toEqual([...tuslar].sort());
        }
      }
    }
  });

  it('mum, ağaç, şişe ve ütüde eş parçalar kaybolmaz, dokunulan yanlış yer doğru olmaz', () => {
    for (const ad of ['mum','ağaç','şişe','ütü']) {
      const dizi=[...ad,...golEkleri([...ad],false)].slice(0,5);
      for (const [i,h] of dizi.entries()) if (h!==ad[0]) {
        const yeni = yerDegistir(dizi,x=>x===ad[0],i);
        expect(yeni[i]).not.toBe(ad[0]);
        expect(yeni.filter(x=>x===ad[0])).toHaveLength(2);
        expect(yeni.every((x,j)=>x!==ad[0]||dizi[j]!==x)).toBe(true);
      }
    }
  });
});
