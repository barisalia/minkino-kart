import { expect, it } from 'vitest';
import {
  aynaMerkezi,
  perdeIzi,
  prizmaCam,
  prizmaTayfi,
  prizmaYolu,
} from '../../deney/src/maceralar/prizma-isigi';

it('aynadan gelen ışın her ayarda camın gerçek sol ve sağ kenarlarına değer', () => {
  const { x, y, en, boy } = prizmaCam;
  const perdeIzleri: number[] = [];
  for (let adim = -48; adim <= 48; adim++) {
    const egim = (adim / 100) * (adim < 0 ? 0.62 : 0.26);
    const { giris, cikis, disAci } = prizmaYolu(egim);
    const yerel = ([px, py]: [number, number]) => [
      (px - x) * Math.cos(egim) + (py - y) * Math.sin(egim),
      -(px - x) * Math.sin(egim) + (py - y) * Math.cos(egim),
    ];
    for (const [nokta, yon] of [
      [giris, -1],
      [cikis, 1],
    ] as const) {
      const [dx, dy] = yerel(nokta);
      expect(dy).toBeGreaterThanOrEqual(-boy / 2);
      expect(dy).toBeLessThanOrEqual(boy / 2);
      expect(dx).toBeCloseTo((((yon * (dy + boy / 2)) / boy) * en) / 2, 6);
    }
    expect(Math.atan2(giris[1] - aynaMerkezi[1], giris[0] - aynaMerkezi[0])).toBeCloseTo(-0.72);
    perdeIzleri.push(cikis[1] + (707 - cikis[0]) * Math.tan(disAci));
  }
  expect(perdeIzleri.every((y, i) => Number.isFinite(y) && (!i || y > perdeIzleri[i - 1]))).toBe(true);
  expect(perdeIzleri[48]).toBeCloseTo(316, -1);
  expect(perdeIzleri.at(-1)! - perdeIzleri[0]).toBeGreaterThan(60);
});

it('kırmızı ile morun sırası bütün dönüşlerde korunur; yeşil ışın iki işaretin arasına gelir', () => {
  for (let derece = -48; derece <= 48; derece++) {
    const egim = (derece / 100) * (derece < 0 ? 0.62 : 0.26);
    const { sinirlar, orta } = prizmaTayfi(egim);
    expect(sinirlar).toHaveLength(7);
    expect(sinirlar.every((s, i) => Number.isFinite(s.y) && (!i || s.y > sinirlar[i - 1].y))).toBe(true);
    expect(sinirlar[3].y).toBeCloseTo(orta, 8);
  }
  expect(Math.abs(prizmaTayfi(0).orta - perdeIzi.orta)).toBeLessThan(perdeIzi.tolerans);
  expect(prizmaTayfi(-0.42 * 0.62).orta).toBeLessThan(perdeIzi.orta - 2 * perdeIzi.tolerans);
});
