import { ingilizce } from '../../src/dil/tercih';
import { kuklaSoz } from './ses';
import type { Sayfa } from './sahne';
/** Oyunun kendi sözleri birbirini kesmez. de: öncekiler bitince söyler · yeni: çocuk yeni bir iş yaptı, süren söz söner, bekleyenler düşer · ustune: kısa nida, süren sözü kesmeden üstüne çalar · ardindan: bekleyenler düşer ama süren söz biter, sonra bunu söyler; o ana kadar eskidiyse (gecerli false) hiç söylenmez · simdi: süren sözün adı. */
export function sozSirasi(s: Sayfa): { de(ad: string): Promise<void>; yeni(ad: string): Promise<void>; ustune(ad: string): void; ardindan(ad: string, gecerli?: () => boolean): Promise<void>; simdi(): string } {
  let no = 0, son: Promise<void> = Promise.resolve(), suren: Promise<void> = Promise.resolve(), adi = '';
  const soyle = (ad: string): Promise<void> => { adi = ad; const p = s.anlat(ad).then(() => { if (suren === p) adi = ''; }); suren = p; return p; };
  const de = (ad: string): Promise<void> => { const n = no; son = son.then(() => (n === no ? soyle(ad) : undefined)); return son; };
  return { de, yeni: (ad) => { no++; son = soyle(ad); return son; }, ardindan: (ad, gecerli) => { const n = ++no; son = suren.then(() => (n === no && (gecerli?.() ?? true) ? soyle(ad) : undefined)); return son; }, simdi: () => adi, ustune: (ad) => { if (!s.yasiyor || !s.basladi) return; if (ingilizce()) void de(ad); else void kuklaSoz(ad); } };
}
