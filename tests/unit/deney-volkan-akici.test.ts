import { describe, expect, it } from 'vitest';
import { readdirSync } from 'node:fs';
import { BASLAR, KOPUK_KUTU, KOPUK_TUVAL, basaOturt, kutuyaOturt, yayla, type Dolu } from '../../deney/src/volkan/akici';

const cizimler = readdirSync('assets/deney/volkan').map((f) => f.replace('.webp', ''));

describe('Volkan: kareler arası akıcı geçiş', () => {
  it('her karakter pozunun baş noktası ve her köpük karesinin kutusu yazılı', () => {
    expect(cizimler.filter((a) => /^(kino|lokum)-/.test(a) && !BASLAR[a])).toEqual([]);
    expect(cizimler.filter((a) => a.startsWith('kopuk-') && !KOPUK_KUTU[a.slice(6)])).toEqual([]);
  });
  it('poz değişince baş eski yerinde başlar, bel tezgâhtan kopmaz', () => {
    const adlar = Object.keys(BASLAR).filter((a) => a.startsWith('kino-'));
    for (const eski of adlar) for (const yeni of adlar) {
      const a = BASLAR[yeni], h = BASLAR[eski], d = basaOturt(a, h, 540);
      expect(540 - d.sy * (540 - a.y) + d.dy).toBeCloseTo(h.y, 4);
      expect(a.x + d.egim * d.sy * (540 - a.y)).toBeCloseTo(h.x, 4);
      expect(d.dy).toBeGreaterThanOrEqual(-1e-6);
    }
  });
  it('köpük karesi verilen kutuya tam oturur', () => {
    const b: Dolu = [200, 120, 700, 640];
    for (const k of Object.values(KOPUK_KUTU)) {
      const d = kutuyaOturt(k, b);
      expect(k[0] * d.sx + (d.tx / 100) * KOPUK_TUVAL.w).toBeCloseTo(b[0], 4);
      expect(k[3] * d.sy + (d.ty / 100) * KOPUK_TUVAL.h).toBeCloseTo(b[3], 4);
    }
  });
  it('yay hedefe varır; sekme arkada kalıp uzun adım gelse de patlamaz', () => {
    const y = { x: 0, v: 0 };
    for (let i = 0; i < 120; i++) yayla(y, 100, 1 / 60, 17, 0.5);
    expect(y.x).toBeCloseTo(100, 1);
    yayla(y, -50, 30, 26, 0.8);
    expect(Math.abs(y.x)).toBeLessThan(300);
  });
});
