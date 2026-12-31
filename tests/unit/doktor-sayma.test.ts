import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { SAYI_EN_COK, SAYI_SOZLERI, sayiSozu, saymaSesleri } from '../../doktor/src/vaka-kit/sayma';
import * as ates from '../../doktor/src/vaka-ates/veri';
import * as boya from '../../doktor/src/vaka-boya/veri';

// Minik Doktor · 5+ sayma ve gözlem (doktor/src/vaka-kit/sayma.ts): Y3 tepsideki buz küplerini, Y4 Mila'nın lekelerini sayar.
// Kino sorar, çocuk her nesneye dokunur, Kino sayar, sonunda toplamı söyler. Ekranda yazı ve rakam yok; sözler kayıtlı.
const EMIR = /(?<!\p{L})(dokun|tıkla|bas|sürükle|şimdi şunu)(?!\p{L})/iu;
const SAYI_ADI = ['bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz'];

describe('5+ sayma: sayı sözleri', () => {
  it('her sayının sözü ayrı adla kayıtlı (Y4 klasörü); adlarda rakam yok (kayıt aracı "-2"yi ikinci söyleyiş sayar)', () => {
    expect(Object.keys(SAYI_SOZLERI)).toHaveLength(SAYI_EN_COK);
    for (let n = 1; n <= SAYI_EN_COK; n++) {
      const ad = sayiSozu(n) as keyof typeof SAYI_SOZLERI;
      expect(ad, `${n}`).not.toMatch(/\d/);
      expect(SAYI_SOZLERI[ad].toLocaleLowerCase('tr'), `${n}`).toContain(SAYI_ADI[n - 1]);
      expect(existsSync(`assets/doktor/boya/ses/${ad}.mp3`), `${ad}.mp3`).toBe(true);
    }
    expect(saymaSesleri([], 4)).toEqual([]);
    expect(saymaSesleri(boya.SAYMA_5, 4)).toEqual([boya.SAYMA_5[0].soru, boya.SAYMA_5[0].son, sayiSozu(1), sayiSozu(2), sayiSozu(3), sayiSozu(4)]);
  });
});

const vakalar = [
  { ad: 'Y3 ateş', m: ates, klasor: 'ates', adet: ates.ZORLUK['5+'].buz, nesne: 'buz küpü' },
  { ad: 'Y4 boya', m: boya, klasor: 'boya', adet: boya.ZORLUK['5+'].leke, nesne: 'leke' },
] as const;
for (const v of vakalar) {
  describe(`5+ sayma: ${v.ad}`, () => {
    it('aşama 5+ akışında; sözler soru ve emirsiz; toplam sözü 5+ nesne sayısını söylüyor; kayıtlar var', () => {
      expect(v.m.SAYMA_5).toHaveLength(1);
      const d = v.m.SAYMA_5[0];
      expect(v.m.asamalar('5+'), d.asama).toContain(d.asama);
      expect(v.adet, 'sayı sözleri yeter').toBeLessThanOrEqual(SAYI_EN_COK);
      const soz = v.m.DUSUNME_SOZLER as Record<string, string>;
      for (const ad of [d.soru, d.son]) {
        expect(ad).toMatch(/^kd-/);
        expect(soz[ad], ad).toBeTruthy();
        expect(soz[ad], ad).not.toMatch(EMIR);
        expect(existsSync(`assets/doktor/${v.klasor}/ses/${ad}.mp3`), `${ad}.mp3`).toBe(true);
      }
      expect(soz[d.soru]).toMatch(/kaç .*\?/i);
      // toplam sözü sayıyı ve nesneyi söyler ("Dört leke!", "Dört buz küpü!")
      const son = soz[d.son].toLocaleLowerCase('tr');
      expect(son.startsWith(SAYI_ADI[v.adet - 1]), son).toBe(true);
      expect(son).toContain(v.nesne);
      // sayma, aynı aşamadaki "Hangi alet?" sorusundan önce gelir (soru sayma bitince açılır): ikisi aynı aşamada olabilir
      expect(v.m.DUSUNME_5.filter(q => q.asama === d.asama).length).toBeLessThanOrEqual(1);
    });
  });
}
