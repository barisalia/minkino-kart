import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { karakterCumleleri, normal } from '../../src/audio/cumleler';
import manifest from '../../public/ses/manifest.json';
import posta from '../../macera/src/posta.ts?raw';
import dogumgunu from '../../macera/src/dogumgunu.ts?raw';
import tren from '../../macera/src/posta-tren.ts?raw';

const kc = karakterCumleleri();
const kayitlar = manifest.karakterler as Record<string, { dosyalar: Record<string, string> }>;

describe('Sesli Maceralar sesleri', () => {
  it('Posta kodundaki her Türkçe cümle Ceren listesinde', () => {
    const cumleler = [posta, tren].flatMap((k) => [...k.matchAll(/anlat\((?:cevir\()?'([^']+)'/g)].map((x) => normal(x[1])));
    expect(cumleler.length).toBeGreaterThan(5);
    for (const c of cumleler) expect(kc.nehir).toContain(c);
  });

  it('Doğum Günü: yeni adlı her cümle kayıt listesinde', () => {
    const harita = (kod: string, ad: string) => [...kod.slice(kod.indexOf(`const ${ad}`)).split('};')[0].matchAll(/:\s(?:"([^"]+)"|'([^']+)'),/g)].map((x) => x[1] ?? x[2]);
    const parti = harita(dogumgunu, 'DG_TR_AD');
    expect(parti.length).toBe(10); // konukların adını sayan cümle yeni kaydını bekliyor (18 Ocak)
    for (const c of parti) expect(kc.nehir).toContain(normal(c));
  });

  it('Mino, Ceren, Anne ve Mila cümlelerinin hepsinin kendi sesiyle kaydı var', () => {
    for (const k of ['mino', 'nehir', 'anne', 'lokumun-arkadasi'])
      for (const c of kc[k]) {
        const f = kayitlar[k]?.dosyalar[c];
        expect(f, `${k}: ${c}`).toBeTruthy();
        expect(existsSync(`public/ses/${f}`), f).toBe(true);
      }
  });
});
