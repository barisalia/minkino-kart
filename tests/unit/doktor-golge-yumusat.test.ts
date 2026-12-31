import { describe, expect, it } from 'vitest';
import { yumusat } from '../../doktor/src/vaka/etki';

// Oturma gölgesinin yumuşatması hızlandı (25 Aralık); görüntüsü değişmemeli: eski dokuz komşulu hesapla karşılaştırılır.
function eski(b: Float32Array, g: number, y: number): Float32Array {
  const a = new Float32Array(b.length);
  for (let yy = 0; yy < y; yy++) for (let xx = 0; xx < g; xx++) {
    let t = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = xx + i, Y = yy + j; if (X >= 0 && Y >= 0 && X < g && Y < y) t += b[Y * g + X]; }
    a[yy * g + xx] = t / 9;
  }
  return a;
}
describe('oturma gölgesi', () => {
  it('hızlı yumuşatma eskisiyle aynı sonucu verir', () => {
    const g = 61, y = 47;
    let a: Float32Array = Float32Array.from({ length: g * y }, (_, i) => (i * 7919) % 256), b = a;
    for (let t = 0; t < 2; t++) {
      a = eski(a, g, y); b = yumusat(b, g, y);
      expect(Math.max(...a.map((v, i) => Math.abs(v - b[i])))).toBeLessThan(0.001);
    }
  });
});
