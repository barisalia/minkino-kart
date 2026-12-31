import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Cümle bandında her sözcük ayrı bir kutudur (yandıkça büyür); aradaki boşluk .ing-bosluk ile verilir. 25 Kasım 2026:
// .28em kalın yuvarlak yazıda harf arasından dar kaldı, hikâye bandı "Kinohasaredballoon" gibi okundu.
const css = readFileSync('ingilizce/src/stil.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const gorsel = readFileSync('ingilizce/src/gorsel.ts', 'utf8');

describe('cümle bandında sözcük arası', () => {
  it('her .ing-bosluk kuralı en az .4em genişlik verir', () => {
    const kurallar = [...css.matchAll(/([^{}]*\.ing-bosluk[^{}]*)\{([^{}]*)\}/g)];
    expect(kurallar.length).toBeGreaterThan(0);
    for (const [, secici, govde] of kurallar) {
      const m = /width:\s*([\d.]+)em/.exec(govde);
      expect(m, secici.trim()).toBeTruthy();
      expect(Number(m![1]), secici.trim()).toBeGreaterThanOrEqual(0.4);
    }
  });

  it('boşluk kutusu sözcük kutusu gibi inline-block (yoksa genişlik işlemez)', () => {
    expect(css).toMatch(/\.ing-bant strong span\{display:inline-block/);
  });

  it('cumleBandi sözcükler arasına boşluk kutusu koyar', () => {
    expect(gorsel).toMatch(/if \(i\) en\.append\(h\('span\.ing-bosluk'/);
  });
});
