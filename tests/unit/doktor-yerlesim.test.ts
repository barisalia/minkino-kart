// Minik Doktor · vakaların hizalı yerleşimi ve şerit simgeleri (doktor/src/vaka-kit/yerlesim.ts).
import { describe, expect, it } from 'vitest';
import { ALT_GORUNUR, SIMGE_DUGME, SIMGE_HEDEF, UZUN_FON_KUTU, UZUN_PAY, altaYasliOlcek, hizaliOlcek, simgeOlcegi, tutmaKaldir, uzunFonAdi } from '../../doktor/src/vaka-kit/yerlesim';
import { SAHNE } from '../../doktor/src/vaka/veri';

describe('telefonda tek tutma payı', () => {
  const orta = { g: 200, y: 200, tut: [0.5, 0.5], uc: [0.5, 0.5] } as const, sapli = { g: 396, y: 396, tut: [0.5, 0.8], uc: [0.5, 0.3] } as const;
  it('telefonda ucu parmağın üstünde duran her alet aynı payda; iPad’de vakanın payı sürer', () => {
    const s = 390 / SAHNE.y;
    for (const k of [-80, 0, 20, 30, 40, 50, 60]) expect(tutmaKaldir(s, orta, k === -80 ? 0 : k)).toBeCloseTo(22 / s, 5);
    expect(tutmaKaldir(s, orta, 70)).toBe(70); expect(tutmaKaldir(s, sapli, 14)).toBe(14);
    expect(tutmaKaldir(0.52, orta, 20)).toBe(20);
  });
});

describe('hizalı yerleşim', () => {
  it('iPad 4:3: alta yaslı, alt kenar ekranın altında, yanlardan en çok (2048 − ALT_GORUNUR)/2 kırpılır', () => {
    const o = altaYasliOlcek(1024, 768);
    expect(o.ust + SAHNE.y * o.s).toBeCloseTo(768, 5);
    expect(o.ust).toBeGreaterThan(0);
    expect(-o.sol / o.s).toBeCloseTo((SAHNE.g - ALT_GORUNUR) / 2, 5);
  });
  it('geniş telefon: değişmez (yükseklik dolu, yanlarda pay)', () => {
    const o = altaYasliOlcek(844, 390);
    expect(o.s).toBeCloseTo(390 / SAHNE.y, 6);
    expect(o.ust).toBeCloseTo(0, 6);
    expect(o.sol).toBeGreaterThan(0);
  });
  it("'ust' hiza: sahne üstte, pay altta; şerit ve Kino o pay kadar iner; 'alt' tersi", () => {
    const a = hizaliOlcek(1024, 768, 'alt'), u = hizaliOlcek(1024, 768, 'ust');
    expect(u.ust).toBe(0); expect(u.ustPay).toBe(0); expect(u.altPay).toBeCloseTo(a.ustPay, 6);
    expect(a.altPay).toBe(0);
    expect(a.kirp).toBeCloseTo(u.kirp, 6);
    expect(hizaliOlcek(844, 390).kirp).toBe(0);
  });
  it('uzun fon üst payı her zaman örter (4:3 dahil)', () => {
    for (const [en, boy] of [[1024, 768], [1180, 820], [1366, 1024], [2048, 1536]] as const) expect(hizaliOlcek(en, boy).ustPay).toBeLessThanOrEqual(UZUN_PAY);
    expect(UZUN_FON_KUTU).toEqual({ sol: 0, ust: -UZUN_PAY, g: 2048, y: 1536 });
    expect(uzunFonAdi('ates-fon')).toBe('ates-fon-uzun');
  });
});

describe('şerit simgeleri', () => {
  it('dolu kutu hedefe sığar; uzun ince alet yatırılınca büyür', () => {
    const dik = { tuval: [600, 600] as const, dolu: [211, 8, 388, 559] as const };
    const yatik = { ...dik, aci: -72 };
    expect(simgeOlcegi(yatik)).toBeGreaterThan(simgeOlcegi(dik) * 1.5);
    const k = simgeOlcegi(yatik), w = 177 * k, h = 551 * k, a = (72 * Math.PI) / 180;
    expect(w * Math.cos(a) + h * Math.sin(a)).toBeLessThanOrEqual(SIMGE_HEDEF.g + 0.01);
    expect(w * Math.sin(a) + h * Math.cos(a)).toBeLessThanOrEqual(SIMGE_HEDEF.y + 0.01);
  });
  it('dokunma kutusu telefonda en az 64 pt', () => {
    expect(Math.min(SIMGE_DUGME.g, SIMGE_DUGME.y) * (390 / SAHNE.y)).toBeGreaterThanOrEqual(64);
  });
});

describe('ince alet eğik yatar', () => {
  it('dik ince çubuk −65°, yatık ince −18°, tıknaz alet düz; eğik çubuk yuvayı uzunlamasına doldurur', async () => {
    const { inceAci, simgeOlcegi, SIMGE_HEDEF } = await import('../../doktor/src/vaka-kit/yerlesim');
    expect(inceAci(40, 560)).toBe(-65);
    expect(inceAci(560, 120)).toBe(-18);
    expect(inceAci(300, 300)).toBe(0);
    expect(inceAci(200, 400)).toBe(0);
    expect(inceAci(200, 500)).toBe(0);   // sprey şişesi dik kalır
    const cubuk = { tuval: [600, 600] as const, dolu: [280, 20, 320, 580] as const, aci: -65 };
    const k = simgeOlcegi(cubuk, SIMGE_HEDEF);
    // eğik çubuğun yuvadaki görünen uzunluğu yuva eninin yarısından fazla (dik dururken boyu kadardı, yani 172)
    expect(560 * k * Math.cos((25 * Math.PI) / 180)).toBeGreaterThan(SIMGE_HEDEF.g / 2);
  });
});
