import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { belirginFarklar, farkliAlanlar, farkliKur, tohumlu, type Rast } from '../../doktor/src/vaka-kit/cesit';
import { ZORLUK as Z3, CESIT_SOZLERI as S3, atesCesitSabit, atesCesitSec } from '../../doktor/src/vaka-ates/veri';
import { ZORLUK as Z4, CESIT_SOZLERI as S4, BALONCUKLAR, boyaCesitSabit, boyaCesitSec } from '../../doktor/src/vaka-boya/veri';

// Minik Doktor · Y3 ve Y4 her oynayışta değişir (yönetici 26 Kasım; Harf'ın doktor-cesit.test.ts'iyle aynı ölçü, vaka-kit/cesit.ts
// belirginFarklar). Y3 ve Y4 kit dışı: kendi alanlarıyla en az 4 belirgin fark.
type Yas = '2-3' | '4' | '5+';
const YASLAR: readonly Yas[] = ['2-3', '4', '5+'];
const VAKALAR: Record<string, (y: Yas) => (r: Rast) => Record<string, unknown>> = {
  'Y3 Bulut’un ateşi': y => r => ({ ...atesCesitSec(r, y) }),
  'Y4 Mila’nın boyası': y => r => ({ ...boyaCesitSec(r, y) }),
};

describe('Y3 ve Y4: her oynayış öncekinden en az 4 belirgin farklı', () => {
  for (const [ad, f] of Object.entries(VAKALAR)) {
    it(`${ad}: üç yaşta, 80 rastgele önceki oynayışın hepsine göre en az 4 belirgin fark`, () => {
      for (const y of YASLAR) {
        const kur = f(y);
        for (let t = 0; t < 80; t++) {
          const onceki = kur(tohumlu(7000 + t)), yeni = farkliKur(kur, tohumlu(300 + t), onceki, 4);
          expect(belirginFarklar(onceki, yeni).length, `${ad} ${y} · ${belirginFarklar(onceki, yeni).join(', ')}`).toBeGreaterThanOrEqual(4);
        }
        expect(farkliKur(kur, tohumlu(7), null, 4)).toEqual(kur(tohumlu(7)));
        expect(farkliAlanlar(kur(tohumlu(7)), kur(tohumlu(7)))).toEqual([]);
      }
    });
  }
});

describe('Y3 ve Y4 seçimleri oyunun kurallarına uyar', () => {
  it('Y3: küp dizilişi yuvaların bir sırası; kaçan küp yoksa ya da torbaya konanlardan biri; sabit kurulum bugünkü oynayış', () => {
    for (const y of YASLAR) for (let t = 0; t < 40; t++) {
      const c = atesCesitSec(tohumlu(t), y), n = Z3[y].buz;
      expect([...c.kupDizilisi].sort()).toEqual(Array.from({ length: n }, (_, i) => i));
      expect(c.kacanKup).toBeGreaterThanOrEqual(-1); expect(c.kacanKup).toBeLessThan(n);
    }
    expect(atesCesitSabit('5+')).toEqual({ kupDizilisi: [0, 1, 2, 3], kacanKup: -1, giris: 'b-sicak', brr: 'b-brr', bitis: 'b-ferah', kinoSakasi: 'k-ates-kino' });
  });
  it('Y4: baloncuk sayısı yaşın sayısı ya da bir fazlası, yerler havuzdan ve ayrı; sabit kurulum bugünkü oynayış', () => {
    for (const y of YASLAR) for (let t = 0; t < 40; t++) {
      const c = boyaCesitSec(tohumlu(t), y), n = c.baloncuklar.length;
      expect(n === Z4[y].baloncuk || n === Z4[y].baloncuk + 1, `${y} ${n}`).toBe(true);
      for (const p of c.baloncuklar) expect(BALONCUKLAR).toContainEqual(p);
      expect(new Set(c.baloncuklar.map(p => `${p.x},${p.y}`)).size).toBe(n);
    }
    expect(boyaCesitSabit('5+').baloncuklar).toEqual(BALONCUKLAR.slice(0, Z4['5+'].baloncuk));
  });
  it('sözlerin ikinci söyleyişleri kayıtlı', () => {
    for (const ad of Object.keys(S3)) expect(existsSync(`assets/doktor/ates/ses/${ad}.mp3`), ad).toBe(true);
    for (const ad of Object.keys(S4)) expect(existsSync(`assets/doktor/boya/ses/${ad}.mp3`), ad).toBe(true);
  });
});
