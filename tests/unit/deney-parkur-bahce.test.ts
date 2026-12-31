import { describe, expect, it } from 'vitest';
import { BOLUM_SAYISI, TOPLAM_BOLUM, bolum, yerindekiler } from '../../deney/src/parkur/bolumler';
import { BAHCE_ILK, BAHCE_SON } from '../../deney/src/parkur/bahce';
import { oynatBolum } from '../../deney/src/parkur/motor';

// Deneyler · Top Parkuru · Bahçe dünyası (1.2 planı madde 2; bölüm 13–18). İki yeni mekanizma: teleferik ve fıskiye (hortumla).
// Mutfak'taki kural: her bölüm bütün parçalarıyla sonuna kadar gider, her çekmece parçası gereklidir (yokken top kaçar).
const hepsi = (no: number) => bolum(no).mekanizmalar.map((m) => m.id);
const anahtar = (r: ReturnType<typeof oynatBolum>) => r.olaylar.filter((o) => o.tur !== 'sek' && o.tur !== 'sallan').map((o) => o.tur + ('i' in o ? o.i : ''));
const ANAHTAR: Record<number, string[]> = {
  13: ['klank', 'teleferik-bin', 'teleferik-in', 'domino0', 'domino1', 'domino2', 'zil'],
  14: ['klank', 'fiskiye', 'domino0', 'domino1', 'domino2', 'zil'],
  15: ['klank', 'kaykay-bin', 'kaykay-dur', 'ucus', 'teleferik-bin', 'teleferik-in', 'domino0', 'domino1', 'domino2', 'zil'],
  16: ['klank', 'fiskiye', 'teleferik-bin', 'teleferik-in', 'domino0', 'domino1', 'domino2', 'zil'],
  17: ['klank', 'huni-gir', 'huni-cik', 'fiskiye', 'domino0', 'domino1', 'domino2', 'zil'],
  18: ['klank', 'kaykay-bin', 'kaykay-dur', 'ucus', 'teleferik-bin', 'teleferik-in', 'fiskiye', 'huni-gir', 'huni-cik', 'domino0', 'domino1', 'domino2', 'domino3', 'zil'],
};

describe('Top parkuru · Bahçe dünyası', () => {
  it('Bahçe 13–18; toplam 18 bölüm; bahçe zinciri iki ekran', () => {
    expect(BOLUM_SAYISI).toBe(6);
    expect([BAHCE_ILK, BAHCE_SON]).toEqual([13, 18]);
    expect(TOPLAM_BOLUM).toBeGreaterThanOrEqual(18);
    for (let no = 13; no <= 17; no++) expect(bolum(no).dunya.w).toBe(1672);
    expect(bolum(18).dunya.w).toBe(3344);
    for (let no = 13; no <= 18; no++) { expect(bolum(no).no).toBe(no); expect(bolum(no).fon).toBe('bahce-fon-' + no); }
  });
  for (let no = 13; no <= 18; no++) {
    it(`${no}. bölüm bütün parçalarıyla sonuna kadar gider; olaylar sırayla; tempo`, () => {
      const r = oynatBolum(bolum(no), hepsi(no));
      expect(r.sonuc).toBe('basari');
      expect(anahtar(r)).toEqual(ANAHTAR[no]);
      expect(r.olaylar.find((o) => o.tur === 'zil')!.t).toBeLessThan(no === 18 ? 11 : 6);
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
  it('fıskiye hortumsuz su vermez: top tablada kalır; hortum takılınca aynı yerden fırlar', () => {
    const r = oynatBolum(bolum(14), hepsi(14).filter((id) => id !== 'hortum'));
    expect(r.olaylar.some((o) => o.tur === 'fiskiye')).toBe(false);
    expect(r.sonuc).toBe('kacti');
  });
});
