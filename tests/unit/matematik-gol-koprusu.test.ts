import { describe, expect, it, vi } from 'vitest';
vi.mock('../../matematik/src/gol-konseri', () => ({ golResmi: (ad: string) => ad }));
vi.mock('../../matematik/src/gol-ritim', () => ({ oyuncular: ['kurbaga', 'ordek', 'baykus'] }));
import { kopruBoyu, kopruDizisi, kopruKaydi, kopruSecenekleri } from '../../matematik/src/gol-koprusu';

const gruplar = ['minik', 'dort', 'buyuk'] as const;
describe('Göl köprüsü', () => {
  it('her adımda yalnız bir taş uyar ve yan yana yüzler hep değişir', () => {
    for (const grup of gruplar) for (let tur = 0; tur < 40; tur++) for (let yolcu = 0; yolcu < 3; yolcu++) {
      const dizi = kopruDizisi(grup, tur, yolcu);
      expect(dizi).toHaveLength(kopruBoyu(grup) + 1);
      dizi.slice(1).forEach((n, i) => expect(n).not.toBe(dizi[i]));
      for (let adim = 0; adim < kopruBoyu(grup) - 1; adim++) {
        const s = kopruSecenekleri(grup, tur, yolcu, adim), aranan = dizi[adim + 1];
        const uyan = s.taslar.filter(t => t.includes(aranan));
        expect(uyan).toHaveLength(1);
        expect(s.taslar[s.dogru]).toBe(uyan[0]);
        expect(uyan[0]).toContain(dizi[adim + 2]);
        for (const t of s.taslar) for (const n of t) {expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(7);}
      }
    }
  });
  it('bozuk kayıt ilk köprüden başlar, geçerli kayıt sürer', () => {
    expect(kopruKaydi('{"tur":1,"yolcu":7,"adim":0}', 'dort')).toEqual({tur: 0, yolcu: 0, adim: 0});
    expect(kopruKaydi('bozuk', 'dort')).toEqual({tur: 0, yolcu: 0, adim: 0});
    expect(kopruKaydi('{"tur":2,"yolcu":1,"adim":3}', 'dort')).toEqual({tur: 2, yolcu: 1, adim: 3});
  });
});
