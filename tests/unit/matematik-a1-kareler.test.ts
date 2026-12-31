import { describe, expect, it } from 'vitest';
import { kareVar, kareleri } from '../../matematik/src/a1-kareler';

// Matematik · A1 kare bağlayıcısı (a1-kareler.ts): bir resmin kareleri ad kuralıyla çözülür; kare yoksa boş döner ve hiçbir
// şey bağlanmaz. Kural sahte bir dosya listesiyle sınanır: Astra kare koydukça (ya da kusurlu kare geri alındıkça) test değişmez.
const liste = (...adlar: string[]) => new Map(adlar.map((a) => [a, '/' + a + '.webp']));

describe('A1 kare bağlayıcısı', () => {
  it('mevcut resimler ada çözülür (klasör yoluyla)', () => {
    expect(kareVar('iki-kase/lokum-kase-0')).toBe(true);
    expect(kareVar('ceren/rakam-1')).toBe(true);
    expect(kareVar('yok/boyle-bir-resim')).toBe(false);
  });
  it('kare yoksa bütün alanlar boş (oyun bugünkü gibi sürer)', () => {
    expect(kareleri('iki-kase/lokum-kase-0', liste('iki-kase/lokum-kase-0'))).toEqual({ goz: undefined, sevinc: undefined, saskin: undefined, hop: [], bos: [] });
  });
  it('tek kareler kendi adıyla bağlanır', () => {
    const k = kareleri('a/b', liste('a/b', 'a/b-goz', 'a/b-saskin'));
    expect(k.goz).toBe('/a/b-goz.webp');
    expect(k.saskin).toBe('/a/b-saskin.webp');
    expect(k.sevinc).toBeUndefined();
  });
  it('dizi kareleri ancak hepsi varsa kullanılır', () => {
    expect(kareleri('a/b', liste('a/b-hop-0', 'a/b-hop-1')).hop).toEqual([]);
    expect(kareleri('a/b', liste('a/b-hop-0', 'a/b-hop-1', 'a/b-hop-2')).hop).toEqual(['/a/b-hop-0.webp', '/a/b-hop-1.webp', '/a/b-hop-2.webp']);
    expect(kareleri('a/b', liste('a/b-bos-0')).bos).toEqual([]);
  });
});
