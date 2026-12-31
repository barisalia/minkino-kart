import { describe, expect, it } from 'vitest';
import { boyaKacisi } from '../../deney/src/maceralar/sut-kacis';

const BASIK = 0.32;
type N = { x: number; y: number };
const uzak = (a: N, b: N) => Math.hypot(a.x - b.x, (a.y - b.y) / BASIK);
const tabakta = (x: number, y: number) => {
  const u = Math.max(1, Math.hypot((x - 500) / 148, (y - 435) / 37));
  return { x: 500 + (x - 500) / u, y: 435 + (y - 435) / u };
};
const boyalar: Record<string, N[]> = {
  'dokunarak damlatılan': [tabakta(461, 420), tabakta(459, 441), tabakta(543, 427)],
  'aynı yere damlatılan': [tabakta(500, 435), tabakta(500, 435), tabakta(500, 435)],
  'kenara damlatılan': [tabakta(640, 430), tabakta(630, 445), tabakta(645, 420)],
};
const sabunlar: Record<string, N> = { orta: tabakta(485, 432), sağ: tabakta(588, 430), sol: tabakta(360, 435), ön: tabakta(500, 480) };

describe('Süt deneyinde boyalar sabundan kaçar', () => {
  for (const [nasil, d] of Object.entries(boyalar))
    for (const [yer, sabun] of Object.entries(sabunlar))
      it(`${nasil} boyalar, sabun ${yer}da: birbirine binmez, sütten taşmaz`, () => {
        const son = boyaKacisi(d, sabun);
        son.forEach((p, i) => {
          expect(Math.hypot((p.x - 500) / (171 - 56), (p.y - 435) / (47 - 56 * BASIK))).toBeLessThanOrEqual(1.03);
          expect(uzak(p, sabun)).toBeGreaterThan(48);
          if (uzak(d[i], sabun) < 60) expect(uzak(p, sabun)).toBeGreaterThan(uzak(d[i], sabun));
          for (let j = i + 1; j < 3; j++) expect(uzak(p, son[j])).toBeGreaterThan(98);
        });
      });
});
