import { describe, expect, it } from 'vitest';
import { BOLUM_SAYISI, TOPLAM_BOLUM, bolum, yerindekiler } from '../../deney/src/parkur/bolumler';
import { MUTFAK_ILK, MUTFAK_SON } from '../../deney/src/parkur/mutfak';
import { oynatBolum } from '../../deney/src/parkur/motor';

// Deneyler · Top Parkuru · Mutfak dünyası (1.2 planı madde 2; bölüm 7–12). İki yeni mekanizma: tahterevalli ve davlumbaz.
// Oyun Odası'ndaki kural: her bölüm bütün parçalarıyla sonuna kadar gider, her çekmece parçası gereklidir (yokken top kaçar).
const hepsi = (no: number) => bolum(no).mekanizmalar.map((m) => m.id);
const anahtar = (r: ReturnType<typeof oynatBolum>) => r.olaylar.filter((o) => o.tur !== 'sek' && o.tur !== 'sallan').map((o) => o.tur + ('i' in o ? o.i : ''));
const ANAHTAR: Record<number, string[]> = {
  7: ['klank', 'tahta-don', 'domino0', 'domino1', 'domino2', 'domino3', 'zil'],
  8: ['klank', 'davlumbaz-cek', 'davlumbaz-birak', 'domino0', 'domino1', 'domino2', 'zil'],
  9: ['klank', 'huni-gir', 'huni-cik', 'tahta-don', 'domino0', 'domino1', 'domino2', 'zil'],
  10: ['klank', 'kaykay-bin', 'kaykay-dur', 'ucus', 'davlumbaz-cek', 'davlumbaz-birak', 'domino0', 'domino1', 'domino2', 'zil'],
  11: ['klank', 'tahta-don', 'davlumbaz-cek', 'davlumbaz-birak', 'domino0', 'domino1', 'domino2', 'zil'],
  12: ['klank', 'tahta-don', 'davlumbaz-cek', 'davlumbaz-birak', 'huni-gir', 'huni-cik', 'tahta-don', 'domino0', 'domino1', 'domino2', 'domino3', 'zil'],
};

describe('Top parkuru · Mutfak dünyası', () => {
  it('Oyun Odası altı bölüm; Mutfak 7–12; toplam 12; mutfak zinciri iki ekran', () => {
    expect(BOLUM_SAYISI).toBe(6);
    expect([MUTFAK_ILK, MUTFAK_SON]).toEqual([7, 12]);
    expect(TOPLAM_BOLUM).toBeGreaterThanOrEqual(12);
    for (let no = 7; no <= 11; no++) expect(bolum(no).dunya.w).toBe(1672);
    expect(bolum(12).dunya.w).toBe(3344);
    for (let no = 7; no <= 12; no++) { expect(bolum(no).no).toBe(no); expect(bolum(no).fon).toBe('mutfak-fon-' + no); }
  });
  for (let no = 7; no <= 12; no++) {
    it(`${no}. bölüm bütün parçalarıyla sonuna kadar gider; olaylar sırayla; tempo`, () => {
      const r = oynatBolum(bolum(no), hepsi(no));
      expect(r.sonuc).toBe('basari');
      expect(anahtar(r)).toEqual(ANAHTAR[no]);
      expect(r.olaylar.find((o) => o.tur === 'zil')!.t).toBeLessThan(no === 12 ? 9 : 6);
    });
    it(`${no}. bölümde her çekmece parçası gereklidir; yaşların eksik hâli kaçar, tamamlanınca biter`, () => {
      const b = bolum(no);
      for (const e of b.eksik.bes) {
        const r = oynatBolum(bolum(no), hepsi(no).filter((id) => id !== e));
        expect(r.sonuc, no + ': ' + e + ' yokken').toBe('kacti');
        expect(r.dominolar.every((d) => d.durum === 'dik'), no + ': ' + e).toBe(true);
      }
      for (const yas of ['minik', 'dort', 'bes'] as const) {
        expect(oynatBolum(bolum(no), yerindekiler(b, yas)).sonuc, no + ' ' + yas).toBe('kacti');
        expect(oynatBolum(bolum(no), [...yerindekiler(b, yas), ...b.eksik[yas]]).sonuc, no + ' ' + yas + ' tam').toBe('basari');
      }
    });
  }
  it('davlumbaz yalnız tezgâhın üstündeki topu çeker: 10. bölümde takoz yokken tepsi topla boşluğa düşer, davlumbaz çekmez', () => {
    const r = oynatBolum(bolum(10), hepsi(10).filter((id) => id !== 'takoz'));
    expect(r.olaylar.some((o) => o.tur === 'kaykay-dus')).toBe(true);
    expect(r.olaylar.some((o) => o.tur === 'davlumbaz-cek')).toBe(false);
  });
});
