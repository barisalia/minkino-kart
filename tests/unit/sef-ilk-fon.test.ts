import { afterAll, describe, expect, it, vi } from 'vitest';
import { anaFiyonklar, esFiyonklar, esSoslu } from '../../sef/src/makarna-porsiyonu';

describe('Tarif açılırken fonun kenar şeridi', () => {
  afterAll(() => vi.unstubAllGlobals());
  // Adres yerine tek harf dönerse kenarlar önden hazırlanmaz, tablette boş renk şeridi görünür.
  it('ilk sahnenin fon dosyasından önden hazırlanır', async () => {
    // Sayfa yüklenmemiş sayılır: yükleyici hiçbir resmi istemeye başlamaz.
    vi.stubGlobal('document', { readyState: 'loading' });vi.stubGlobal('addEventListener', () => {});
    const { ilkFon } = await import('../../sef/src/onyukleme');
    for (const [tarif, fon] of [['durum', 'tahta'], ['menemen', 'tahta'], ['makarna', 'tezgah'], ['tavuk', 'ocak'], ['krep', 'hazirlik']] as const)
      expect(ilkFon(tarif)).toMatch(new RegExp('/' + fon + '\\.webp'));
  }, 40_000); // Bütün çizim adresleri tek tek çözülür.
});

describe('Makarna porsiyonu', () => {
  it('üç ana fiyonk ve eşleriyle dolu bir tabaktır', () => {
    expect(anaFiyonklar).toHaveLength(3);
    expect(anaFiyonklar.length + esFiyonklar.length).toBe(9);
    // Her çatalda üstteki fiyonkla birlikte altındaki ikisi biter.
    for (const i of [0, 1, 2]) expect(esFiyonklar.filter(f => f.es === i)).toHaveLength(2);
  });
  it('tek fiyonk soslanınca öbürleri sade kalır', () => {
    expect([0, 1, 3, 6].some(esSoslu)).toBe(false);
    expect(esSoslu(7)).toBe(true);
    expect(esSoslu()).toBe(true);
  });
});
