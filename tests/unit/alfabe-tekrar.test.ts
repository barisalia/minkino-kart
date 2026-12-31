import { describe, expect, it } from 'vitest';
import { TEKRAR_ESIGI, gunFarki, tekrarHarfi, type TekrarKaydi } from '../../alfabe/src/tekrar-kurali';

// Ceren'in tekrarı (alfabe/src/tekrar-kurali.ts): en çok zorlanılan biten harf, iki gün sonra, günde bir.
const kur = (yanlis: Record<string, number>, harfler: TekrarKaydi['harfler'] = {}, ek: Partial<Parameters<typeof tekrarHarfi>[0]> = {}) =>
  tekrarHarfi({ biten: ['01', '17', '06', '24'], bekleyen: [], yanlis, kayit: { harfler }, bugun: '2026-11-25', ...ek });

describe('Ceren’in tekrarı', () => {
  it('gün farkı ay ve yıl sınırında doğru', () => {
    expect(gunFarki('2026-11-23', '2026-11-25')).toBe(2);
    expect(gunFarki('2026-11-30', '2026-12-01')).toBe(1);
    expect(gunFarki('2026-12-31', '2027-01-02')).toBe(2);
  });
  it('en çok zorlanılan biten harf; eşitlikte öğrenme sırasında önce olan', () => {
    expect(kur({ '06': 4, '17': 6 })).toBe('17');
    expect(kur({ '06': 4, '17': 4 })).toBe('17');
  });
  it('eşiğin altı, bitmemiş ve albüm kartı bekleyen harf gelmez', () => {
    expect(kur({ '06': TEKRAR_ESIGI - 1 })).toBeUndefined();
    expect(kur({ '12': 9 })).toBeUndefined();
    expect(kur({ '06': 5 }, {}, { bekleyen: ['06'] })).toBeUndefined();
  });
  it('bitişten ya da son tekrardan en az iki gün sonra', () => {
    expect(kur({ '06': 5 }, { '06': { bitis: '2026-11-24' } })).toBeUndefined();
    expect(kur({ '06': 5 }, { '06': { bitis: '2026-11-23' } })).toBe('06');
    expect(kur({ '06': 9 }, { '06': { bitis: '2026-11-01', son: '2026-11-24', taban: 2 } })).toBeUndefined();
  });
  it('tekrardan sonra harf ancak yeniden zorlanırsa döner (taban)', () => {
    expect(kur({ '06': 7 }, { '06': { son: '2026-11-20', taban: 5 } })).toBeUndefined();
    expect(kur({ '06': 8 }, { '06': { son: '2026-11-20', taban: 5 } })).toBe('06');
  });
  it('zorlanılan harf yoksa iki gün önce biten, hiç tekrar edilmemiş en eski harf bir kez döner', () => {
    expect(kur({}, { '01': { bitis: '2026-11-23' }, '17': { bitis: '2026-11-23' }, '06': { bitis: '2026-11-24' } })).toBe('01');
    expect(kur({}, { '01': { bitis: '2026-11-23', son: '2026-11-24', taban: 0 }, '17': { bitis: '2026-11-23' } }, { bugun: '2026-11-26' })).toBe('17');
    // Bitişi henüz iki gün olmayan harf beklemez; zorlanılan harf önce gelir.
    expect(kur({}, { '01': { bitis: '2026-11-24' } })).toBeUndefined();
    expect(kur({ '06': 5 }, { '01': { bitis: '2026-11-20' }, '06': { bitis: '2026-11-22' } })).toBe('06');
  });
  it('günde en çok bir tekrar', () => {
    expect(kur({ '06': 5, '17': 5 }, { '24': { son: '2026-11-25', taban: 0 } })).toBeUndefined();
  });
});
