import { describe, expect, it } from 'vitest';
import { daireIzi, ornekYol } from '../../doktor/src/vaka-kit/ornek';
import { tiniPlani } from '../../doktor/src/vaka-kit/tini';

describe('Kino hareketi gösterirken', () => {
  it('yıldız kısa ve uzun parçaları aynı hızla geçer, iki uçta durur', () => {
    const yol = ornekYol([{ x: 0, y: 10 }, { x: 10, y: 10 }, { x: 40, y: 10 }]);
    expect(yol.map(k => k.offset)).toEqual([0, 0.12, 0.3, 0.84, 1]);
    expect(yol[0].transform).toEqual(yol[1].transform);
    expect(yol[3].transform).toEqual(yol[4].transform);
    expect(yol[0].opacity).toBe(0);
    expect(yol[4].opacity).toBe(0);
  });
  it('aynı noktaya iki kez dokunmayı sürükleme olarak göstermez', () => {
    const p = { x: 22, y: 20 };
    expect(ornekYol([p, p])).toEqual([]);
    expect(ornekYol([])).toEqual([]);
  });
  it('dairesel bir hareketin sonunda başlangıç noktasına geri gelir', () => {
    const d = daireIzi({ x: 60, y: 90 }, 40, 20);
    expect(d[0]).toEqual({ x: 100, y: 90 });
    expect(d[4].y).toBeCloseTo(110);
    expect(d.at(-1)!.x).toBeCloseTo(d[0].x);
    expect(d.at(-1)!.y).toBeCloseTo(d[0].y);
  });
});

describe('İlerleme sesi', () => {
  it('altı hastanın sesi ayırt edilir, her basamakta incelir ve sonda biraz daha uzun duyulur', () => {
    const vakalar = ['karin', 'bocek', 'kanat', 'kuzu', 'cingirak', 'hickirik'];
    expect(new Set(vakalar.map(v => tiniPlani(v, 0).hz)).size).toBe(vakalar.length);
    for (const vaka of vakalar) {
      const planlar = [0, 0.25, 0.5, 0.75, 1].map(p => tiniPlani(vaka, p));
      for (let i = 1; i < planlar.length; i++) expect(planlar[i].hz).toBeGreaterThan(planlar[i - 1].hz);
      expect(planlar[4].sure).toBeGreaterThan(planlar[3].sure);
      expect(tiniPlani(vaka, NaN)).toEqual(planlar[0]);
      expect(tiniPlani(vaka, 1.1)).toEqual(planlar[4]);
    }
  });
});
