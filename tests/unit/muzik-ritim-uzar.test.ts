import { expect, test } from 'vitest';
import { ezgiler, ritimler, type Yas } from '../../muzik-odasi/src/ritim';
import { Nefes } from '../../muzik-odasi/src/nefes';

const YASLAR: Yas[] = ['2-3', '4', '5+'];
test('her tur öncekinin devamıdır, uzar ve sekiz vuruşu geçmez', () => {
  for (const yas of YASLAR) for (let tur = 0; tur < 8; tur++) for (const uret of [ritimler, ezgiler]) {
    const l = uret(yas, tur);
    expect(l).toHaveLength(tur ? 5 : 4);
    l.forEach((d, i) => {
      if (i) { expect(d.length).toBeGreaterThan(l[i - 1].length); expect(d.slice(0, l[i - 1].length)).toEqual(l[i - 1]); }
      expect(d.length).toBeLessThanOrEqual(8);
      d.forEach((v, j) => { expect(v.ses).toBeGreaterThanOrEqual(0); if (j) expect(v.an).toBeGreaterThan(d[j - 1].an); });
    });
  }
});
test('blokflüt ezgisi turdan tura uzar', () => {
  for (const yas of YASLAR) {
    const { dizi } = new Nefes(yas, 0);
    dizi.slice(1).forEach((d, i) => expect(d.slice(0, dizi[i].length)).toEqual(dizi[i]));
    expect(dizi).toHaveLength(4);
  }
});
