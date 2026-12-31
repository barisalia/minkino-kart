import { describe, expect, it } from 'vitest';
import { HIZ, olc } from '../../scripts/ses-olc';

/** [başlangıç ms, bitiş ms, genlik] parçalarından kayıt kurar */
function kayit(toplamMs: number, ...parcalar: [number, number, number][]): Float32Array {
  const x = new Float32Array(Math.round(HIZ * toplamMs / 1000));
  for (const [a, b, g] of parcalar) for (let i = Math.round(HIZ * a / 1000); i < HIZ * b / 1000; i++) x[i] = g * Math.sin(i * 0.12);
  return x;
}
const sonMs = (x: Float32Array) => Math.round(olc(x).son / HIZ * 1000);

describe('konuşma sonu', () => {
  it('dosya sonundaki yalıtılmış tık konuşma sayılmaz', () => {
    const x = kayit(1720, [100, 1450, 0.3], [1690, 1700, 0.12]);
    expect(sonMs(x)).toBeLessThanOrEqual(1455);
    expect(olc(x).enUzunSusmaMs).toBe(0);
  });
  it('sözcük sonundaki kısa patlama (box, hat) yerinde kalır', () => {
    expect(sonMs(kayit(1500, [100, 900, 0.3], [980, 1005, 0.05]))).toBeGreaterThanOrEqual(1000); // yakın ve ardında sessizlik var
    expect(sonMs(kayit(1030, [100, 900, 0.3], [980, 1005, 0.05]))).toBeGreaterThanOrEqual(1000); // dosya sonuna dayanıyor ama konuşmaya yakın
  });
  it('duraklamadan sonra gelen kısa sözcük kesilmez', () => {
    expect(sonMs(kayit(1500, [100, 900, 0.3], [1200, 1460, 0.3]))).toBeGreaterThanOrEqual(1455);
  });
});
