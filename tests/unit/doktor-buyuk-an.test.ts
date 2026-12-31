import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { BUYUK_AN, MADALYA_KUTU, PANO, SOZLER, buyukAnSuresi } from '../../doktor/src/klinik/veri';
import { SAHNE } from '../../doktor/src/vaka/veri';

// Minik Doktor · büyük an (doktor/src/klinik/veri.ts BUYUK_AN): ilk pano dolunca oyunun en büyük ödülü, tek bir 6–8 sn'lik yay:
// kutlama → Altın Doktor rozeti → panoda kalıcı madalya → karneye altın yıldız → ikinci pano. Müzik dr-pano (Barış'tan gelince çalar).
describe('büyük an', () => {
  it('toplam 6–8 sn; adımlar sırayla ve birbirine binmeden', () => {
    expect(buyukAnSuresi()).toBeGreaterThanOrEqual(6000);
    expect(buyukAnSuresi()).toBeLessThanOrEqual(8000);
    expect(BUYUK_AN.rozet + BUYUK_AN.rozetSure).toBeLessThanOrEqual(BUYUK_AN.madalya);
    expect(BUYUK_AN.madalya + BUYUK_AN.madalyaSure).toBeLessThanOrEqual(BUYUK_AN.karne);
    expect(BUYUK_AN.karne + BUYUK_AN.karneSure).toBeLessThanOrEqual(BUYUK_AN.pano);
  });
  it('Kino\'nun üç sözü kayıtlı ve kısa cümleler', () => {
    for (const ad of ['kl-buyuk', 'kl-altin', 'kl-pano-yeni'] as const) {
      expect(SOZLER[ad], ad).toBeTruthy();
      expect(SOZLER[ad].split(' ').length, ad).toBeLessThanOrEqual(6);
      expect(existsSync(`assets/doktor/klinik/ses/${ad}.mp3`), `${ad}.mp3`).toBe(true);
    }
  });
  it('madalya panonun köşesinden sarkar, sahnede ve iPad\'in görünen eninde (x 190–1858)', () => {
    expect(MADALYA_KUTU.ust).toBeLessThanOrEqual(PANO.ust + PANO.y);
    expect(MADALYA_KUTU.sol).toBeGreaterThanOrEqual(PANO.sol);
    expect(MADALYA_KUTU.sol).toBeLessThan(PANO.sol + PANO.g);
    expect(MADALYA_KUTU.sol + MADALYA_KUTU.g).toBeLessThanOrEqual(1858);
    expect(MADALYA_KUTU.ust + MADALYA_KUTU.y).toBeLessThan(SAHNE.y / 2);
  });
});
