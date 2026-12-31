import { describe, expect, it } from 'vitest';
import { DILIM, YUVA_ORANI, defterOlc } from '../../src/ui/album-yerlesim';

describe('albüm defteri', () => {
  for (const [W, H] of [[820, 316], [640, 300], [366, 660], [366, 420], [1150, 700], [744, 860], [520, 330]])
    for (const adet of [10, 16, 17, 19, 22, 29])
      it(`${W}x${H}, ${adet} kart: bütün kartlar yaprağın içinde`, () => {
        const o = defterOlc(W, H, adet);
        expect(o.en).toBeLessThanOrEqual(W);
        expect(o.boy).toBeLessThanOrEqual(H + 1);
        // halkalar tam sayıda, çizim oranı aynı
        expect(o.boy).toBeCloseTo((DILIM.ust + DILIM.alt + o.halka * DILIM.aralik) * o.olcek, -1);
        expect(o.ic.sol).toBeGreaterThan(186 * o.olcek);
        expect(o.sutun * o.yuva + (o.sutun - 1) * o.ara).toBeLessThanOrEqual(o.en - o.ic.sol - o.ic.sag + 0.01);
        expect(o.sira * o.yuva * YUVA_ORANI + (o.sira - 1) * o.ara).toBeLessThanOrEqual(o.boy - o.ic.ust - o.ic.alt + 0.01);
        expect(o.sayfa * o.sutun * o.sira).toBeGreaterThanOrEqual(adet);
        expect(o.yuva).toBeGreaterThanOrEqual(60);
      });
});
