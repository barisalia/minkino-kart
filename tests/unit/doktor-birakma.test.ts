import { describe, expect, it } from 'vitest';
import { hedefeYakin, kisaDokunus } from '../../doktor/src/vaka-kit/birakma';

describe('Minik Doktor · alet yardımı', () => {
  it('kısa dokunmayı alır, basılı tutmayı ve geri dönmüş sürüklemeyi almaz', () => {
    expect(kisaDokunus(450, 14)).toBe(true);
    expect(kisaDokunus(451, 2)).toBe(false);
    expect(kisaDokunus(100, 150)).toBe(false);
  });
  it('işin birden fazla olası temas noktasını ayrı değerlendirir', () => {
    const yol = [{ x: 420, y: 660 }, { x: 1200, y: 660 }];
    expect(hedefeYakin({ x: 1390, y: 660 }, yol)).toBe(true);
    expect(hedefeYakin({ x: 810, y: 660 }, yol)).toBe(false);
    expect(hedefeYakin({ x: 120, y: 100 }, yol)).toBe(false);
    expect(hedefeYakin(yol[0], [])).toBe(false);
  });
});
