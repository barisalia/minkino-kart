import { describe, it, expect } from 'vitest';
import { SERIT_ALT_PAY, seritKaldir, seritKesimi } from '../../doktor/src/vaka-kit/yerlesim';
import { SERIT_YUVALARI, SERIT_YUVA_BOYU } from '../../doktor/src/vaka/veri';

// Kit vakalarında alet şeridi: boş yuva kalmaz (şerit kullanılan yuva sayısına daralır), şerit ekranın altından kesilmez.
describe('alet şeridi', () => {
  it('kesim, son dolu yuvanın sağ kenarıyla sonraki yuvanın sol kenarı arasında', () => {
    for (const n of [1, 2, 3]) {
      const k = seritKesimi(n), [x] = SERIT_YUVALARI[n - 1], [y] = SERIT_YUVALARI[n];
      expect(k).toBeGreaterThan(x + SERIT_YUVA_BOYU[0] / 2);
      expect(k).toBeLessThan(y - SERIT_YUVA_BOYU[0] / 2);
    }
  });
  it('yerlesim.ts yuva x değerleri vaka/veri.ts ile aynı', () => { expect([219, 573, 926, 1281]).toEqual(SERIT_YUVALARI.map(y => y[0])); });
  it('şeridin ve aletlerin alt ucu iPad ve telefonda kenardan en az 12 px içeride', () => {
    for (const s of [0.5, 0.412, 0.375, 1]) {
      const alt = 1146 - seritKaldir(s);           // sahnede en alt nokta (şerit + yuvadaki alet)
      expect((1152 - alt) * s).toBeGreaterThanOrEqual(SERIT_ALT_PAY - 0.01);
    }
    expect(seritKaldir(10)).toBe(0);
  });
});
