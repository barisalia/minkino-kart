import { describe, expect, it } from 'vitest';
import { CanliTren, dostlar, type Dost, type Haber, type Ses } from '../../muzik-odasi/src/tren';
import type { Yas } from '../../muzik-odasi/src/ritim';

function kur(yas: Yas, ters = false) {
  const h = new CanliTren(yas, 0, ters);
  const s = { an: 0, haber: [] as Haber[], sesler: [] as Ses[] };
  const ak = (ms: number) => {
    const son = s.an + ms;
    while (s.an < son) { s.an += 16; h.ilerlet(s.an, a => s.haber.push(a), l => s.sesler.push(...l)); }
  };
  let no: 0 | 1 = 0;
  /** Çocuk iki çanı sırayla, hep aynı aralıkla çalar. */
  const cal = (ara: number | (() => number), dur: () => boolean, enCok = 90000) => {
    const son = s.an + enCok;
    while (!dur() && s.an < son) {
      const l = h.vur(no, s.an); no = no ? 0 : 1;
      if (l) s.sesler.push(...l);
      ak(typeof ara === 'number' ? ara : ara());
    }
    return s.an < son;
  };
  const bin = (d: Dost) => { ak(700); const oldu = h.bindir(d, s.an); ak(1100); return oldu; };
  /** Tabelaların istediği hızda çalan çocuk. */
  const uygun = () => h.inekYaninda ? 720 : h.tepede ? 230 : 400;
  return { h, s, ak, cal, bin, uygun };
}

describe('Çanlı Tren', () => {
  it.each(['2-3', '4', '5+'] as const)('%s: tabelaya uyan çocuk ineği uyandırmadan, kaymadan son durağa varır', yas => {
    for (const ters of [false, true]) {
      const o = kur(yas, ters), { h, s } = o;
      expect(o.bin('tef')).toBe(true);
      expect(h.bolge).toBe('sur');
      expect(o.cal(o.uygun, () => h.bolge === 'sec')).toBe(true);
      expect(o.bin('bas')).toBe(true);
      expect(o.cal(o.uygun, () => h.bolge === 'alkis')).toBe(true);
      o.ak(1700);
      expect(h.bolge).toBe('bitti');
      expect(h.inek).toBe('uyur');
      expect(s.haber).not.toContain('kaydi');
      expect(s.haber).toContain('uyudu');
      expect(h.binen).toHaveLength(3);
      // Bir tur bir dakikayı biraz geçer, uzamaz.
      expect(s.an).toBeLessThan(75000);
      expect(s.an).toBeGreaterThan(28000);
    }
  });
  it('treni yalnız çocuğun vuruşu yürütür, hızı vuruş hızıdır', () => {
    const yavas = kur('4'), hizli = kur('4');
    yavas.bin('bas'); hizli.bin('bas');
    yavas.ak(2500);
    expect(yavas.h.yer).toBe(0);
    yavas.cal(700, () => false, 3500); hizli.cal(350, () => false, 3500);
    expect(hizli.h.yer).toBeGreaterThan(yavas.h.yer * 1.6);
    hizli.ak(2000);
    const yer = hizli.h.yer; hizli.ak(1000);
    expect(hizli.h.yer).toBeCloseTo(yer, 0);
  });
  it('ineğin yanında hızlı çalınca inek uyanır, trene biner ve ezgiye katılır; oyun yine biter', () => {
    const o = kur('4'), { h, s } = o;
    o.bin('darbuka');
    expect(o.cal(200, () => h.inek === 'trende')).toBe(true);
    expect(s.haber).toContain('uyandi');
    s.sesler.length = 0;
    o.cal(250, () => h.bolge === 'sec');
    expect(s.sesler.some(v => v.calgi === 'inek')).toBe(true);
    o.bin('tef');
    expect(o.cal(220, () => h.bolge === 'alkis')).toBe(true);
    expect(s.haber).not.toContain('uyudu');
  });
  it('tepede yavaş çalan geri kayar; hep yavaş çalan da sonunda çıkar', () => {
    const o = kur('4', true), { h, s } = o;
    o.bin('bas');
    expect(o.cal(700, () => s.haber.includes('kaydi'))).toBe(true);
    expect(h.yer).toBeLessThan(h.tepe);
    expect(o.cal(700, () => h.tepeBitti, 60000)).toBe(true);
    expect(s.haber.filter(a => a === 'kaydi').length).toBeLessThanOrEqual(2);
  });
  it('yalnız trende olan arkadaş çalar; iki çana birden basmak tek adımdır', () => {
    const o = kur('4'), { h, s } = o;
    expect(h.vur(0, 100)).toBeUndefined();
    o.bin('tef');
    expect(h.bindir('bas', s.an)).toBe(false);
    s.sesler.length = 0;
    o.cal(400, () => h.yer > 700);
    expect(new Set(s.sesler.map(v => v.calgi))).toEqual(new Set(['tef']));
    const say = h.say; h.vur(0, s.an); h.vur(1, s.an + 20);
    expect(h.say).toBe(say + 1);
  });
  it('bekleyen çocuğa sırayla gösterir', () => {
    const o = kur('2-3'), { h, s } = o;
    o.ak(1400);
    const gorulen = new Set<Dost>();
    for (let i = 0; i < 60; i++) { o.ak(100); const d = h.ipucu(s.an)?.dost; if (d) gorulen.add(d); }
    expect([...gorulen].sort()).toEqual([...dostlar].sort());
    o.bin('bas'); o.ak(1500);
    expect(h.ipucu(s.an)?.can).toBeDefined();
  });
});
