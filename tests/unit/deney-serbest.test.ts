import { describe, expect, it } from 'vitest';
import { ALAN, EN_COK_PARCA, KALIPLAR, SERBEST_NO, acikTurler, serbestBolumu, serbestTemiz, yerlestir, type Yerlesen } from '../../deney/src/parkur/serbest-model';
import { oynatBolum } from '../../deney/src/parkur/motor';

// Deneyler · Serbest Parkur (1.2 planı madde 3): açılan parçalarla boş masada serbest kurma, 3 kayıt yuvası.
const calistir = (y: Yerlesen[]) => { const b = serbestBolumu(y); return oynatBolum(b, b.mekanizmalar.map((m) => m.id)); };

describe('Serbest Parkur', () => {
  it('boş masada top kuleden iner, masada durur: kaçtı (zil çalmaz)', () => {
    expect(calistir([]).sonuc).toBe('kacti');
  });
  it('1. bölümün parçaları aynı yerlere konunca zincir zile kadar gider (kalıplar bölümle aynı)', () => {
    const r = calistir([{ tur: 'rampa', x: 440, y: 360 }, { tur: 'trambolin', x: 690, y: 600 }, { tur: 'huni', x: 920, y: 388 }]);
    expect(r.olaylar.map((o) => o.tur)).toContain('huni-gir');
    expect(r.sonuc).toBe('basari');
  });
  it('tahterevalli de kalıp: rampanın ucundaki bir yere konunca top tahtayı devirir (çocuk deneyerek bulur)', () => {
    let bulundu = 0;
    for (let x = 600; x <= 880; x += 20) for (let y = 470; y <= 540; y += 20) {
      const r = calistir([{ tur: 'rampa', x: 440, y: 360 }, yerlestir('tahterevalli', x, y)]);
      if (r.olaylar.some((o) => o.tur === 'tahta-don')) bulundu++;
    }
    expect(bulundu).toBeGreaterThan(0);
  });
  it('parçalar masanın alanına ve 10 px ızgaraya oturur; masa çizgisini geçmez', () => {
    const y = yerlestir('huni', 2000, 900);
    expect(y.x).toBe(ALAN.x1 - KALIPLAR.huni.w);
    expect(y.y + KALIPLAR.huni.h).toBeLessThanOrEqual(ALAN.y1);
    // Ayaklı parçalar bırakıldığı yükseklikte kalmaz, masaya oturur; duvara vidalı dik rampa asılı kalır.
    expect(yerlestir('takoz', 433, 123)).toEqual({ tur: 'takoz', x: 430, y: 630 });
    expect(yerlestir('rampa', 600, 200).y + KALIPLAR.rampa.h).toBe(ALAN.y1);
    expect(yerlestir('trambolin', 600, 200).y + KALIPLAR.trambolin.h).toBe(ALAN.y1);
    expect(yerlestir('tahterevalli', 600, 200).y).toBe(561);
    expect(yerlestir('rampa-dik', 603, 204)).toEqual({ tur: 'rampa-dik', x: 600, y: 200 });
  });
  it('açık parçalar bitirilen bölümlerden; test kipinde hepsi', () => {
    expect(acikTurler([])).toEqual([]);
    expect(acikTurler([1])).toEqual(['rampa', 'trambolin', 'huni']);
    expect(acikTurler([1, 2, 7]).sort()).toEqual(['huni', 'rampa', 'rampa-dik', 'tahterevalli', 'takoz', 'trambolin']);
    expect(acikTurler([], true)).toHaveLength(6);
  });
  it('bölüm numarası serbest; en çok 8 parça; çekmece boş, hepsi yerinde', () => {
    const b = serbestBolumu(Array.from({ length: 12 }, () => ({ tur: 'takoz' as const, x: 500, y: 630 })));
    expect(b.no).toBe(SERBEST_NO);
    expect(b.mekanizmalar).toHaveLength(EN_COK_PARCA);
    expect(b.eksik).toEqual({ minik: [], dort: [], bes: [] });
  });
  it('kayıt: üç yuva; bozuk girdiler atılır, yerler alana oturtulur', () => {
    const k = serbestTemiz({ yuva: 2, yuvalar: [[{ tur: 'rampa', x: 443, y: 361 }], [{ tur: 'yok', x: 1, y: 1 }], 'x'], calisti: [true] });
    expect(k.yuva).toBe(2);
    expect(k.yuvalar[0]).toEqual([{ tur: 'rampa', x: 440, y: 360 }]);
    expect(k.yuvalar[1]).toEqual([]);
    expect(k.yuvalar[2]).toEqual([]);
    expect(k.calisti).toEqual([true, false, false]);
  });
});
