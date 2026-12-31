import { describe, expect, it } from 'vitest';
import { delikler } from '../../resim/src/delikler';

/** Yavaş ama açık yol: bütün kâğıdın kenarından içeri yürünür. */
function yavas(no: Int16Array, W: number, H: number, p: number, es: number) {
  const dis = new Set<number>(), yigin: number[] = [];
  const gir = (x: number, y: number) => { const n = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || dis.has(n) || no[n] === p || no[n] === es) return; dis.add(n); yigin.push(n); };
  for (let x = 0; x < W; x++) { gir(x, 0); gir(x, H - 1); }
  for (let y = 0; y < H; y++) { gir(0, y); gir(W - 1, y); }
  while (yigin.length) { const n = yigin.pop()!, x = n % W, y = Math.floor(n / W); gir(x - 1, y); gir(x + 1, y); gir(x, y - 1); gir(x, y + 1); }
  return [...no.keys()].filter((n) => !dis.has(n) && no[n] !== p && no[n] !== es);
}

describe('Boya Karıştır · parçanın içindeki boyasız noktalar', () => {
  it('kutuda yürümek, bütün kâğıtta yürümekle aynı sonucu verir', () => {
    let t = 7; const r = () => (t = (t * 48271) % 2147483647) / 2147483647;
    for (let k = 0; k < 400; k++) {
      const W = 3 + Math.floor(r() * 12), H = 3 + Math.floor(r() * 12), sik = 0.2 + r() * 0.7;
      const no = Int16Array.from({ length: W * H }, () => (r() < sik ? (r() < 0.7 ? 0 : 100) : r() < 0.5 ? -1 : 1));
      for (const [p, es] of [[0, 100], [1, 101], [5, 105]]) expect([...delikler(no, W, H, p, es)]).toEqual(yavas(no, W, H, p, es));
    }
  });
});
