// Minik Doktor · müzik (doktor/src/muzik.ts): dosya yokken sessiz ve hatasız; düzey kazancı; parça listesi istek dosyasıyla aynı.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DONGULER, HEDEF_RMS, PARCALAR, duzeyKazanci, rmsDb } from '../../doktor/src/muzik-veri';

describe('Doktor müziği', () => {
  it('altı parça; üçü döngü', () => {
    expect(PARCALAR).toHaveLength(6);
    expect(DONGULER).toEqual(['dr-oda', 'dr-muayene', 'dr-serbest']);
  });
  it('düzey: yüksek dosya kısılır, kısık dosya en çok 12 dB yükselir; döngü sözün çok altında', () => {
    expect(duzeyKazanci(-10, HEDEF_RMS.dongu)).toBeCloseTo(0.1, 3);
    expect(duzeyKazanci(-60, HEDEF_RMS.dongu)).toBe(4);
    expect(HEDEF_RMS.dongu).toBeLessThan(HEDEF_RMS.kisa);
    const ton = Float32Array.from({ length: 48000 }, (_, i) => 0.5 * Math.sin(i / 10));
    expect(rmsDb([ton])).toBeCloseTo(20 * Math.log10(0.5 / Math.SQRT2), 0);
  });
  it('istek dosyasında her parçanın adı ve klasörü yazılı', () => {
    const md = readFileSync('ekip/uygulama/1-2/MUZIK-ISTEK-DOKTOR-DENEY.md', 'utf8');
    for (const p of PARCALAR) expect(md, p).toContain(`${p}.mp3`);
    expect(md).toContain('assets/doktor/muzik/');
  });
});
