import { describe, expect, it } from 'vitest';
import { albumEkle, karOku, karYasi, ornek, secenekler, siradaki, TOPLAR, type Parca } from '../../giysin/src/kar-veri';

describe('Kardan Arkadaş', () => {
  it('2–3, 4 ve 5+ yaş için aynı kaydı başka zorlukta kullanmaz', () => {
    expect([2, 3, 4, 5, 6, 7, null].map(karYasi)).toEqual([3, 3, 4, 5, 5, 5, 3]);
  });
  for (const yas of [3, 4, 5] as const) {
    it(yas + ' yaşta her turun cevabı eldeki parçalar arasında ve her iki şapka da geçerli', () => {
      for (let tur = 0; tur < 12; tur++) {
        expect(ornek(yas, tur)).toHaveLength(yas - 1);
        expect(ornek(yas, tur)).not.toEqual(ornek(yas, tur + 1));
        for (const sapka of ['bere', 'sapka'] as const) {
          const adimlar: Parca[] = [];
          for (const id of [...TOPLAR, 'dal', 'atki', 'havuc', ...ornek(yas, tur), sapka] as const) {
            expect(secenekler(yas, tur, adimlar)).toContain(id);
            expect(siradaki(yas, tur, adimlar)).toContain(id);
            expect(albumEkle(yas, { tur, adimlar }).tur).toBe(tur);
            adimlar.push(id);
          }
          expect(secenekler(yas, tur, adimlar)).toEqual([]);
          const son = albumEkle(yas, { tur, adimlar });
          expect(son).toEqual({ tur: tur + 1, fotograf: adimlar, adimlar: [] });
          expect(karOku(yas, son)).toEqual(son);
          expect(albumEkle(yas, son)).toEqual(son);
        }
      }
    });
    it(yas + ' yaşta yarım turu saklar, bozuk parçadan sonraya veya eksik fotoğrafa güvenmez', () => {
      const adimlar: Parca[] = [...TOPLAR, 'havuc', 'dal'];
      expect(karOku(yas, { tur: 2, adimlar: [...adimlar, 'dal', 'atki'], fotograf: adimlar })).toEqual({ tur: 2, adimlar });
      expect(karOku(yas, { tur: NaN, adimlar: ['orta'] })).toEqual({ tur: 0, adimlar: [] });
      expect(karOku(yas, null)).toEqual({ tur: 0, adimlar: [] });
    });
  }
  it.each([3, 4, 5] as const)('%i yaşında kuşun eksiksiz ezgisini yalnız ait olduğu fotoğrafla saklar', (yas) => {
    const adimlar: Parca[] = [...TOPLAR, 'atki', 'dal', 'havuc', ...ornek(yas, 0), 'bere'];
    const foto = albumEkle(yas, { tur: 0, adimlar });
    const ezgi = ornek(yas, 0).reverse();
    const okunan = karOku(yas, { ...foto, ezgi });
    expect(okunan.ezgi).toEqual(ezgi);
    expect(okunan.ezgi).not.toBe(ezgi);
    expect(karOku(yas, { ...foto, ezgi: ezgi.slice(1) })).toEqual(foto);
    expect(karOku(yas, { ...foto, ezgi: new Array(ezgi.length) })).toEqual(foto);
    expect(karOku(yas, { ...foto, ezgi: ['yanlis', ...ezgi.slice(1)] } as unknown as typeof okunan)).toEqual(foto);
    expect(karOku(yas, { tur: 0, adimlar: [], ezgi }).ezgi).toBeUndefined();
    expect(karOku(yas, { ...okunan, adimlar: ['buyuk'] }).ezgi).toEqual(ezgi);
    expect(albumEkle(yas, { ...okunan, adimlar: [...adimlar.slice(0, 6), ...ornek(yas, 1), 'sapka'] }).ezgi).toBeUndefined();
  });
});
