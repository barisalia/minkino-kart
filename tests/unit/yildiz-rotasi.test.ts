import { describe, expect, it } from 'vitest';
import { aci, perde, asama, kapasite, kaydiOku, rotalar, ucus, yon, type Yon } from '../../canlan/src/rota';

describe('Yıldız Rotası', () => {
  it('gökyüzü ekran koordinatlarında sekiz yönü ayırt eder', () => {
    const noktalar = [[2,0],[4,0],[4,2],[4,4],[2,4],[0,4],[0,2],[0,0]] as const;
    expect(noktalar.map(p => yon([2,2], p))).toEqual([0,1,2,3,4,5,6,7]);
    expect(() => yon([0,0], [0,0])).toThrow();
    expect(() => yon([0,0], [3,1])).toThrow();
  });

  it('ezgi çizilen rotanın yüksekliğini ve gerçek uçuş açısını izler', () => {
    expect([5,4,3,2,1,0].map(y => perde(y,5))).toEqual([0,1,2,3,4,5]);
    for (const r of rotalar('plan')) {
      const notalar = r.noktalar.map(p => perde(p[1], r.yukseklik));
      expect(Math.min(...notalar)).toBe(0);
      expect(Math.max(...notalar)).toBe(5);
      if (r.kapali) expect(notalar.at(-1)).toBe(notalar[0]);
      r.komutlar.forEach((y, i) => {
        expect((aci(r.noktalar[i], r.noktalar[i+1]) + 360) % 360).toBe(y * 45);
      });
    }
  });

  for (const yas of [2,3,4,5,6]) {
    const tur = asama(yas);
    const tum = rotalar(tur);
    it(yas + ' yaşta bütün rotalar kısa planlarla biter', () => {
      expect(tum).toHaveLength(yas <= 3 ? 6 : yas === 4 ? 9 : 12);
      for (const [sira, r] of tum.entries()) {
        let adim = 0;
        while (adim < r.komutlar.length) {
          const adet = kapasite(sira, adim, tur);
          expect(adet).toBeGreaterThan(0);
          expect(adet).toBeLessThanOrEqual(yas <= 4 ? 1 : 4);
          const g = ucus(r, adim, r.komutlar.slice(adim, adim + adet));
          expect(g.hata).toBeNull();
          expect(g.adim).toBe(adim + adet);
          adim = g.adim;
          expect(g.bitti).toBe(adim === r.komutlar.length);
        }
      }
    });
  }

  it('ilk, ara ve son komut hatasında önceki adımlar kalır ve kaldığı yerden bitebilir', () => {
    for (const r of rotalar('plan')) {
      r.komutlar.forEach((y, i) => {
        const hata = ((y + 4) % 8) as Yon;
        const komutlar = [...r.komutlar]; komutlar[i] = hata;
        expect(ucus(r, 0, komutlar)).toEqual({ adim: i, hata, bitti: false });
        expect(ucus(r, i, r.komutlar.slice(i)).bitti).toBe(true);
      });
    }
  });

  it('bozuk ya da başka yaştan kalan kayıt ekrandan taşmaz', () => {
    for (const veri of [null, '{', 'null', '7', '{"sira":99,"adim":-1,"biten":false}'])
      expect(kaydiOku('dokun', veri)).toEqual({ sira: 0, adim: 0, biten: [] });
    expect(kaydiOku('yon', '{"sira":3,"adim":2,"biten":[0,1,1,8,9,-1,2.5]}')).toEqual({ sira: 3, adim: 2, biten: [0,1,8] });
  });
});
