import { describe, expect, it } from 'vitest';
import {
  ALETLER, BENEK_ADAYLARI, DUSUNME_5, KARE_MS, KATLAMA_KOSELERI, KATLAMA_YARICAP, MASA_POZLARI,
  PLN, PLN_DOSYALAR, TEMAS, TUVAL, YAKIN, ZORLUK, damlaYeri, polenCesitSec, tulumdaMi, yakin,
} from '../../doktor/src/vaka-polen/veri';

describe('Y16 · Polen yakın planı', () => {
  it('şişenin ucunu iki göz için ayrı ve gözden uzakta tutar', () => {
    [810, 1100].forEach((x, i) => {
      for (const y of [115, 295]) for (const dx of [-60, 60]) expect(damlaYeri({ x: x + dx, y })).toBe(i);
      for (const y of [114, 296, 415]) expect(damlaYeri({ x, y })).toBe(-1);
      expect(damlaYeri({ x: x + 61, y: 215 })).toBe(-1);
    });
  });
  it('burun şakası hiçbir gözle örtüşmez', () => {
    for (const x of [925, 955, 985]) for (const y of [97, 215, 357]) expect(damlaYeri({ x, y })).toBe('burun');
    for (const x of [924, 986]) expect(damlaYeri({ x, y: 215 })).toBe(-1);
    expect(damlaYeri(YAKIN.burun)).toBe(-1);
  });
  it('maskeyi iki gözün ortasına oturtur, bıyık ayrı kalır', () => {
    const [sol, sag] = YAKIN.goz;
    expect(YAKIN.gozOrta).toEqual({ x: (sol.x + sag.x) / 2, y: sol.y });
    expect(yakin(YAKIN.burunAlti, YAKIN.gozOrta, TEMAS.gozluk + TEMAS.biyik)).toBe(false);
    expect(yakin(YAKIN.burunAlti, YAKIN.gozOrta, TEMAS.maske)).toBe(false);
  });
  it('puar hedefleri ayrıdır ve tulumda değildir', () => {
    BENEK_ADAYLARI.forEach((p, i) => {
      expect(tulumdaMi(p)).toBe(false);
      expect(p.y + 35).toBeLessThan(YAKIN.masaY);
      for (const q of [...YAKIN.goz, ...BENEK_ADAYLARI.slice(i + 1)]) expect(yakin(p, q, 2 * TEMAS.puar)).toBe(false);
    });
    expect(tulumdaMi({ x: 945, y: 897 })).toBe(true);
    expect(tulumdaMi({ x: 945, y: 898 })).toBe(false);
  });
  it.each(['2-3', '4', '5+'] as const)('%s yaşta seçim ve katlama', yas => {
    const z = ZORLUK[yas];
    const s = polenCesitSec(() => 0.5, z.benek);
    expect(new Set(s.benekler).size).toBe(z.benek);
    expect(PLN.gozlukTakili[s.gozlukRenk]).toBe('gozluk-takili-mavi');
    expect(PLN.lale[s.kagitRenk]).toBe('kagit-lale-pembe');
    expect(z.katla).toBe(yas === '2-3' ? 2 : 3);
    for (const k of KATLAMA_KOSELERI.slice(0, z.katla)) {
      expect(YAKIN.kagitYeri.y + k.y * 0.8 + 55).toBeLessThan(YAKIN.masaY);
      expect(Math.hypot(k.x, k.y) * 0.8).toBeGreaterThan(KATLAMA_YARICAP);
    }
  });
  it('sap ve uç masa üstünde kalır, alet çıpaları tuval içindedir', () => {
    expect(YAKIN.laleUc.y).toBeLessThan(YAKIN.laleBas.y);
    expect(YAKIN.laleBas.y).toBeLessThan(YAKIN.laleSap.y);
    expect(YAKIN.laleSap.y).toBeLessThan(YAKIN.masaY);
    expect(YAKIN.vazo.y).toBeLessThan(YAKIN.vazoTaban.y);
    for (const a of Object.values(ALETLER)) for (const n of [...a.tut, ...a.uc]) expect(n >= 0 && n <= 1).toBe(true);
  });
  it('5+ yanlış aletleri doğru seçenekten ayırır', () => {
    expect(DUSUNME_5).toMatchObject([
      { asama: 'damla', dogru: 'sise', yanlislar: ['puar', 'rulo'] },
      { asama: 'vazo', dogru: 'demet', yanlislar: ['puar'] },
    ]);
  });
  it('beş ayrı kapanış adı, saniyede 12 poz ve eksiksiz tuval tanımı', () => {
    expect(new Set(MASA_POZLARI).size).toBe(5);
    expect(MASA_POZLARI).toEqual([...PLN.masaSevinc, ...PLN.masaSon]);
    for (const ms of Object.values(KARE_MS)) expect(ms * 12).toBeCloseTo(1000);
    expect(Object.keys(TUVAL).sort()).toEqual([...PLN_DOSYALAR].sort());
    for (const ad of MASA_POZLARI) expect(TUVAL[ad]).toEqual([1000, 940]);
  });
});
