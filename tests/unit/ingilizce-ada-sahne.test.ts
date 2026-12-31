import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Dersler ekranı (adalar): ada sahnesindeki sakin resimleri (tavuk, koyun, Kino…) çizimin kendisidir; hiçbir CSS kuralı
// onlara zemin, çerçeve ya da boy vermemeli. 25 Kasım 2026: iki kareli sakinlere verilen "ing-kareli" sınıfı başka bir
// ekranın krem kartıyla çakıştı, Farm ve Colors adaları iPad'de üst üste binen krem kutulara dönüştü.
const KOK = 'ingilizce/src';
const cssDosyalari = (dizin: string): string[] => readdirSync(dizin, { withFileTypes: true }).flatMap((d) =>
  d.isDirectory() ? cssDosyalari(`${dizin}/${d.name}`) : d.name.endsWith('.css') ? [`${dizin}/${d.name}`] : []);

/** CSS'i (seçici, bildirimler) çiftlerine böler; @media/@container içleri de açılır, @keyframes atlanır */
function kurallar(css: string): { secici: string; govde: string }[] {
  const temiz = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const sonuc: { secici: string; govde: string }[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(temiz))) sonuc.push({ secici: m[1].replace(/^.*@[^{]*$/s, '').trim(), govde: m[2] });
  return sonuc.filter((k) => k.secici && !k.secici.startsWith('@'));
}

/** adalar.ts'te sakin resmine verilen sabit sınıflar (ing-p-<ad> dışındakiler) */
function sakinSiniflari(): string[] {
  const kod = readFileSync(`${KOK}/ekranlar/adalar.ts`, 'utf8');
  const satir = kod.split('\n').find((s) => s.includes('img.className') && s.includes('ing-ada-sakin'));
  expect(satir, 'sakin sınıf satırı').toBeTruthy();
  return [...satir!.matchAll(/\bing-[a-z0-9-]+\b/g)].map((x) => x[0]).filter((s) => s !== 'ing-p-');
}

describe('ada sahnesi sakinleri', () => {
  const siniflar = sakinSiniflari();
  const tum = cssDosyalari(KOK).flatMap((f) => kurallar(readFileSync(f, 'utf8')).map((k) => ({ ...k, dosya: f })));

  it('sakin sınıfları bilinen adlar: ing-ada-sakin ve iki kare işareti', () => {
    expect(siniflar).toContain('ing-ada-sakin');
    expect(siniflar).toContain('ing-ada-iki-kare');
    expect(siniflar).not.toContain('ing-kareli');
  });

  it('hiçbir kural sakin resmine zemin, çerçeve ya da boy vermez', () => {
    const KUTU = /(^|;)\s*(background(-color)?|border(-[a-z]+)?|width|height|aspect-ratio|padding|box-shadow)\s*:/;
    const bozan = tum.flatMap(({ secici, govde, dosya }) => secici.split(',').map((s) => s.trim())
      .filter((s) => {
        // yalnız sakin resminin kendisini seçen kurallar (son bileşik seçicide sakin sınıfı geçer)
        const son = s.split(/[\s>+~]+/).pop() ?? '';
        return siniflar.some((c) => new RegExp(`\\.${c}(?![\\w-])`).test(son));
      })
      .filter(() => KUTU.test(govde))
      .map((s) => `${dosya}: ${s}`));
    expect(bozan).toEqual([]);
  });
});
