// Dikenli Pati · her oynayışta değişen ayrıntı (1.2 planı): dikenlerin yeri ve mikropların hangi lekede saklandığı.
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { DIKENLER, DIKEN_ADAYLARI, DIKEN_ARASI, MIKROPLAR, SOZLER, SOZ_CESITLERI, dikenSec, mikropKaristir, sozSec } from '../../doktor/src/vaka/veri';
import { A1_SOZLER } from '../../doktor/src/vaka/a1';

/** tekrarlanabilir rastgele */
const tohumlu = (t: number) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648;

describe('dikenSec', () => {
  it('istenen sayıda, aralar en az DIKEN_ARASI, hepsi aday, soldan sağa', () => {
    for (let t = 1; t <= 200; t++) for (const n of [2, 3]) {
      const d = dikenSec(n, tohumlu(t));
      expect(d).toHaveLength(n);
      for (const x of d) expect(DIKEN_ADAYLARI).toContain(x);
      for (let i = 1; i < d.length; i++) { expect(d[i].x).toBeGreaterThanOrEqual(d[i - 1].x); expect(d[i].x - d[i - 1].x).toBeGreaterThanOrEqual(DIKEN_ARASI); }
    }
  });
  it('oyundan oyuna değişir: 50 oynayışta en az 5 farklı yerleşim', () => {
    const gorulen = new Set<string>();
    for (let t = 1; t <= 50; t++) gorulen.add(dikenSec(3, tohumlu(t)).map(d => d.x).join(','));
    expect(gorulen.size).toBeGreaterThanOrEqual(5);
  });
  it('adaylar kolun üstünde, sargı aralığında, yıldızın ve yastığın dışında', () => {
    for (const d of DIKEN_ADAYLARI) {
      expect(d.x).toBeGreaterThanOrEqual(680); expect(d.x).toBeLessThanOrEqual(960);
      expect(d.y).toBeGreaterThan(437); expect(d.y).toBeLessThan(500);
      // dikenin gövdesi (150 px) fondaki yıldıza (x 773…809, y 350…400) değmez
      const r = (d.aci * Math.PI) / 180;
      for (let k = 0; k <= 1; k += 0.1) { const x = d.x + Math.cos(r) * 150 * k, y = d.y + Math.sin(r) * 150 * k; expect(x >= 773 && x <= 809 && y >= 350 && y <= 400, `${d.x}`).toBe(false); }
    }
    expect(DIKEN_ADAYLARI.slice(0, DIKENLER.length)).toEqual(DIKENLER);
  });
});

describe('mikropKaristir', () => {
  it('yerler aynı, yüzler bir permütasyon; oyundan oyuna değişir', () => {
    const gorulen = new Set<string>();
    for (let t = 1; t <= 40; t++) {
      const m = mikropKaristir(MIKROPLAR, tohumlu(t));
      expect(m.map(x => [x.x, x.y, x.boy])).toEqual(MIKROPLAR.map(x => [x.x, x.y, x.boy]));
      expect([...m.map(x => x.ad)].sort()).toEqual([...MIKROPLAR.map(x => x.ad)].sort());
      gorulen.add(m.map(x => x.ad).join(','));
    }
    expect(gorulen.size).toBeGreaterThanOrEqual(4);
  });
});

describe('söz çeşitleri', () => {
  it('her eşin metni ve kaydı var; asıl söz tabloda', () => {
    for (const [asil, es] of Object.entries(SOZ_CESITLERI.esler)) {
      expect(asil in SOZLER || asil in A1_SOZLER, asil).toBe(true);
      expect(SOZ_CESITLERI.metinler[es], es).toBeTruthy();
      expect(existsSync(`assets/doktor/vaka/ses/${es}.mp3`), es).toBe(true);
    }
  });
  it('rastgele ilki ya da eşi; eşi olmayan söz değişmez', () => {
    expect(sozSec('z-ay', () => 0.1)).toBe('z-ay-2');
    expect(sozSec('z-ay', () => 0.9)).toBe('z-ay');
    expect(sozSec('z-kikir', () => 0.1)).toBe('z-kikir');
  });
});
