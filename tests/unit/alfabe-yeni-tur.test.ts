import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import dersler from '../../alfabe/src/harfler.json';
import { kutuTurlari, type KutuKarti } from '../../alfabe/src/harf-kutusu-kartlari';
import { MIKNATIS_IKINCI } from '../../alfabe/src/miknatis-ikinci';
import { kelimeResmi } from '../../alfabe/src/kelime-resmi';
import { havuzDersKartlari } from '../../alfabe/src/sozcuk-havuzu';

// Yeni tur (TURKCE-PLAN.md D): biten harfe dönen çocuk her adımda başka içerik görür.
const ders = (u: string) => dersler.find((d) => d.upper === u)!;
const kart = (ad: string): KutuKarti => ({ id: 'havuz-' + ad, ad, gorsel: '', ses: '' });

describe('Keşfet yeni tur', () => {
  it('iki sözcüğün ikisi de örnek kartın ve ilk turun ikinci sözcüğünün dışında (aday yeterse)', () => {
    const a = ders('A'), havuz = [kart('Arı'), kart('Ayva')];
    for (const gun of [0, 1, 2, 3]) {
      const ilk = kutuTurlari(a, 3, Math.random, havuz, gun).map((t) => t.hedef.ad);
      const yeni = kutuTurlari(a, 3, Math.random, havuz, gun, true).map((t) => t.hedef.ad);
      expect(yeni).toHaveLength(2);
      expect(yeni).not.toContain(a.example);
      expect(yeni).not.toContain(ilk[1]);
    }
  });
  it('Ç yeni turunda çilek yok (çilek yalnız ilk turun eski örneği)', () => {
    for (const yas of ['2-3', '4', '5+'] as const) for (const gun of [0, 1, 2, 3, 4, 5]) expect(kutuTurlari(ders('Ç'), 3, Math.random, havuzDersKartlari('Ç', yas), gun, true).map((t) => t.hedef.ad.toLocaleLowerCase('tr'))).not.toContain('çilek');
  });
  it('aday ikiden azsa ilk turla aynı', () => {
    const g = ders('Ğ');
    expect(kutuTurlari(g, 3, Math.random, [], 0, true).map((t) => t.hedef.ad)).toEqual(kutuTurlari(g, 3, Math.random, [], 0).map((t) => t.hedef.ad));
  });
});

describe('Mıknatıslar yeni tur sözcükleri', () => {
  it('resmi var, en çok 4 harf, dersin sözcüğünden başka, harfi içerir, Ceren kayıtları var', () => {
    for (const [id, s] of Object.entries(MIKNATIS_IKINCI)) {
      const d = dersler.find((x) => x.id === id)!;
      expect(kelimeResmi(s), s).toBeTruthy();
      expect([...s].length, s).toBeLessThanOrEqual(4);
      expect(s, s).not.toBe(d.word);
      expect(s.includes(d.lower), s).toBe(true);
      for (const k of ['mik-hedef-2-' + id, 'mik-birlesti-2-' + id]) expect(existsSync('assets/alfabe/ses/' + k + '.mp3'), k).toBe(true);
    }
    expect(Object.keys(MIKNATIS_IKINCI)).toHaveLength(12);
  });
  it('yeni tur karşılaması ve oda eşyalarının kayıtları var', () => {
    for (let i = 0; i < 4; i++) expect(existsSync('assets/alfabe/ses/tur2-giris-' + i + '.mp3')).toBe(true);
  });
});
