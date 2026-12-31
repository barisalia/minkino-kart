import { describe, expect, it } from 'vitest';
import { bolum } from '../../deney/src/parkur/bolumler';
import { oynatBolum } from '../../deney/src/parkur/motor';

// Deneyler · Top Parkuru: İngilizce oturumunun ikinci hâlleri (ikinci-hal.ts) parkur bölüm listesine bağlı: bolum(101…106)
// ikinci hâli verir, sahne ilk hâlin odasında oynatır. 100 Serbest Parkur'dur, ikinci hâl değil.
describe('Top parkuru · ikinci hâller bağlı', () => {
  for (let taban = 1; taban <= 6; taban++) {
    it(`bolum(${100 + taban}) ikinci hâli verir ve bütün parçalarıyla zile gider`, () => {
      const b = bolum(100 + taban);
      expect(b.no).toBe(100 + taban);
      expect('ikinci' in b).toBe(true);
      expect(b.fon).toBe(bolum(taban).fon);
      const r = oynatBolum(b, b.mekanizmalar.map((m) => m.id));
      expect(r.sonuc).toBe('basari');
    });
  }
  it('Serbest Parkur (100) ikinci hâl sayılmaz', () => {
    expect('ikinci' in bolum(100)).toBe(false);
  });
});
