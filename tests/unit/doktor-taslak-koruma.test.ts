import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// Minik Doktor · geçici çizimler yalnız ?taslak test kipinde (yönetici 26 Kasım). Bekleme odasının geçici çizimleri (ikinci dalganın oda
// kareleri, ikinci pano; node_modules/.doktor/dalga-taslak.mts) output/doktor/klinik-taslak/ altında durur: assets/'e girmez, uygulama
// derlemesine dahil olmaz. Bu test o sınırı korur.
const TASLAK_KLASORU = 'output/doktor/klinik-taslak';
const sahne = readFileSync('doktor/src/klinik/sahne.ts', 'utf8');
const ozet = (f: string) => createHash('sha1').update(readFileSync(f)).digest('hex');

describe('geçici çizimler yalnız ?taslak test kipinde', () => {
  it('taslak kipi yalnız geliştirme sunucusunda açılır (derlenmiş uygulamada import.meta.env.DEV yanlış)', () => {
    expect(sahne).toMatch(/const TASLAK = import\.meta\.env\.DEV && sorgu\.has\('taslak'\);/);
  });
  it('geçici çizimler dosya adresiyle (dize) anılır; derlemeye giren glob yalnız assets/ altını tarar', () => {
    expect(sahne).toContain('`/output/doktor/klinik-taslak/${ad}.png`');
    const globlar = [...sahne.matchAll(/import\.meta\.glob[^(]*\(\s*'([^']+)'/g)].map(m => m[1]);
    expect(globlar.length).toBeGreaterThan(0);
    // görsel ve ses globları yalnız assets/ altını tarar; hiçbir glob (vaka modülleri dahil) taslak klasörüne uzanmaz
    for (const g of globlar) { expect(g, g).not.toMatch(/output|taslak|tests\//); if (/\.(webp|png|mp3)$/.test(g)) expect(g, g).toMatch(/assets\//); }
  });
  it('output/ depoya ve pakete girmez (.gitignore)', () => {
    const yoksay = readFileSync('.gitignore', 'utf8').split(/\r?\n/).map(s => s.trim());
    expect(yoksay.some(s => s === 'output' || s === 'output/' || s === '/output' || s === '/output/'), '.gitignore: output/').toBe(true);
  });
  it('üretici yalnız taslak klasörüne yazar', () => {
    const uretici = 'node_modules/.doktor/dalga-taslak.mts';
    if (!existsSync(uretici)) return;   // yerel araç; depoda yok
    const k = readFileSync(uretici, 'utf8');
    expect(k).toContain(`const OUT = '${TASLAK_KLASORU}';`);
    expect(k).not.toMatch(/toFile\([^)]*assets/);
  });
  it('hiçbir geçici çizim assets/ altına kopyalanmamış (içerik özeti eşleşmez)', () => {
    if (!existsSync(TASLAK_KLASORU)) return;
    const taslak = new Set(readdirSync(TASLAK_KLASORU).filter(f => f.endsWith('.png')).map(f => ozet(`${TASLAK_KLASORU}/${f}`)));
    for (const k of ['assets/doktor/klinik', 'assets/doktor/karne', 'assets/doktor/vaka']) {
      if (!existsSync(k)) continue;
      for (const f of readdirSync(k).filter(x => /\.(png|webp)$/.test(x))) expect(taslak.has(ozet(`${k}/${f}`)), `${k}/${f}`).toBe(false);
    }
  });
});
