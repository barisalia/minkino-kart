import { describe, expect, it } from 'vitest';
import { aynaDefteri, aynaKaydi, cevre } from '../../canlan/src/ayna-veri';
import { perde } from '../../canlan/src/rota';

for (const tur of ['dokun', 'yon', 'plan'] as const) {
  const { desenler, yarim, yukseklik } = aynaDefteri(tur);
  describe('Yıldız Aynası · ' + tur, () => {
    for (const d of desenler) {
      it(d.tr + ' kapalı, eksene göre simetrik ve her iki yanda aynı notaları veriyor', () => {
        const yol = cevre(d,yarim);
        const son = yol.length - 1;
        expect(yol[0]).toEqual(yol[son]);
        expect(son).toBe(2 * (d.yol.length - 1));
        expect(new Set(yol.slice(0,-1).map(p => p.join(','))).size).toBe(son);
        for (const [i, [x, y]] of yol.entries()) {
          expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true);
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(2*yarim);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(yukseklik);
          expect(yol[son-i]).toEqual([2*yarim-x, y]);
          expect(perde(y,yukseklik)).toBe(perde(yol[son-i][1],yukseklik));
        }
        const anahtar = d.yol.slice(1,-1).map(p => p.join(','));
        expect(anahtar.every(s => !s.startsWith('0,'))).toBe(true);
        const sira = desenler.indexOf(d);
        const v = aynaKaydi(JSON.stringify({ sira, bulunan: ['0,1', ...anahtar, '3,17', anahtar[0]] }), desenler);
        expect(v.sira).toBe(sira);
        expect([...v.bulunan]).toEqual(anahtar);
      });
    }
    it('geçersiz veya başka bir seviyenin kaydı ilerleme yazmaz', () => {
      for (const deger of [null,'','abc','{"sira":-1}', '{"sira":9,"bulunan":["2,2"]}', ' '.repeat(2000)]) {
        expect(aynaKaydi(deger, desenler)).toEqual({ sira:0, bulunan:new Set() });
      }
    });
  });
}
