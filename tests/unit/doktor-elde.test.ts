import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// 14 Aralık: çocuk pamuğu 4 saniyeden uzun tutunca ipucu zıplaması pamuğu parmaktan koparıp yerine atıyordu.
describe('eldeki parça parmaktan kopmaz', () => {
  const oku = (f: string) => readFileSync(f, 'utf8');
  it('ipucu merdiveni, kendi sürüklemesiyle gezen parça eldeyken boşta saymaz', () => {
    expect(oku('doktor/src/vaka/sahne.ts')).toMatch(/mesgul: \(\) => !!tutulan \|\| !!kok\.querySelector\('\.vk-elde'\)/);
    expect(oku('doktor/src/vaka/parca.ts')).toContain("classList.add('vk-elde')");
  });
  it.each(['vaka/sahne', 'vaka-kit/iskelet', 'vaka-ates/sahne', 'vaka-boya/sahne'])('%s: zıplama ve sallanma parçanın yerine eklenir, yerini silmez', f => {
    const satirlar = oku(`doktor/src/${f}.ts`).split('\n').filter(s => /const (ziplat|salla|hop) = /.test(s));
    expect(satirlar.length).toBe(3);
    for (const s of satirlar) expect(s).toContain("composite: 'add'");
  });
});
