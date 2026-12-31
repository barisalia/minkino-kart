import { describe, expect, it } from 'vitest';
import { yerindekiler } from '../../deney/src/parkur/bolumler';
import { CATI_ILK, CATI_SON, OLAY_CATI, Sarkac, Asansor, catiBolumu } from '../../deney/src/parkur/cati';
import { oynatBolum } from '../../deney/src/parkur/motor';

// Deneyler · Top Parkuru · Çatı Katı dünyası (bölüm 19–24; deney/src/parkur/cati.ts). İki yeni mekanizma: sarkaç saat (anahtarla
// kurulur) ve ip-makaralı asansör (karşı ağırlıkla). Mutfak/Bahçe kuralı: her bölüm bütün parçalarıyla sonuna kadar gider, her
// çekmece parçası gereklidir (yokken top kaçar, domino devrilmez); her yaşın eksik hâli kaçar, tamamlanınca biter.
const hepsi = (no: number) => catiBolumu(no).mekanizmalar.map((m) => m.id);
const anahtar = (r: ReturnType<typeof oynatBolum>) => r.olaylar.filter((o) => o.tur !== 'sek' && o.tur !== 'sallan').map((o) => o.tur + ('i' in o ? (o as { i: number }).i : ''));
const D = (n: number) => Array.from({ length: n }, (_, i) => 'domino' + i);
const ANAHTAR: Record<number, string[]> = {
  19: ['klank', 'sarkac-al', 'sarkac-birak', ...D(3), 'zil'],
  20: ['klank', 'asansor-bin', 'asansor-in', ...D(3), 'zil'],
  21: ['klank', 'boing', 'sarkac-al', 'sarkac-birak', ...D(3), 'zil'],
  22: ['klank', 'kaykay-bin', 'kaykay-dur', 'ucus', 'asansor-bin', 'asansor-in', ...D(3), 'zil'],
  23: ['klank', 'asansor-bin', 'asansor-in', 'sarkac-al', 'sarkac-birak', ...D(3), 'zil'],
  24: ['klank', 'asansor-bin', 'asansor-in', 'sarkac-al', 'sarkac-birak', 'huni-gir', 'huni-cik', ...D(4), 'can'],
};

describe('Top parkuru · Çatı Katı dünyası', () => {
  it('Çatı 19–24; çatı zinciri iki ekran, sonda çan; fonlar ve yeni olaylar', () => {
    expect([CATI_ILK, CATI_SON]).toEqual([19, 24]);
    for (let no = 19; no <= 23; no++) expect(catiBolumu(no).dunya.w).toBe(1672);
    expect(catiBolumu(24).dunya.w).toBe(3344);
    expect(catiBolumu(24).final.tur).toBe('can');
    for (let no = 19; no <= 24; no++) { expect(catiBolumu(no).no).toBe(no); expect(catiBolumu(no).fon).toBe('cati-fon-' + no); }
    expect(OLAY_CATI).toEqual(['sarkac-al', 'sarkac-birak', 'asansor-bin', 'asansor-in']);
  });
  for (let no = 19; no <= 24; no++) {
    it(`${no}. bölüm bütün parçalarıyla sonuna kadar gider; olaylar sırayla; tempo`, () => {
      const r = oynatBolum(catiBolumu(no), hepsi(no));
      expect(r.sonuc).toBe('basari');
      expect(anahtar(r)).toEqual(ANAHTAR[no]);
      expect(r.olaylar.find((o) => o.tur === 'zil' || o.tur === 'can')!.t).toBeLessThan(no === 24 ? 11 : 6);
    });
    it(`${no}. bölümde her çekmece parçası gereklidir; yaşların eksik hâli kaçar, tamamlanınca biter`, () => {
      const b = catiBolumu(no);
      for (const e of b.eksik.bes) {
        const r = oynatBolum(catiBolumu(no), hepsi(no).filter((id) => id !== e));
        expect(r.sonuc, no + ': ' + e + ' yokken').toBe('kacti');
        expect(r.dominolar.every((d) => d.durum === 'dik'), no + ': ' + e).toBe(true);
      }
      for (const yas of ['minik', 'dort', 'bes'] as const) {
        expect(oynatBolum(catiBolumu(no), yerindekiler(b, yas)).sonuc, no + ' ' + yas).toBe('kacti');
        expect(oynatBolum(catiBolumu(no), [...yerindekiler(b, yas), ...b.eksik[yas]]).sonuc, no + ' ' + yas + ' tam').toBe('basari');
      }
      // Çekmecedeki her parça bölümün parçası, her yerleşir parça bir mekanizma.
      const ids = new Set(hepsi(no));
      for (const p of b.parcalar) expect(ids.has(p.id), no + ' ' + p.id).toBe(true);
    });
  }
  it('anahtarsız saat salınmaz: top kepçede kalır; karşı ağırlıksız asansör kalkmaz', () => {
    const s = oynatBolum(catiBolumu(19), hepsi(19).filter((id) => id !== 'anahtar'));
    expect(s.olaylar.some((o) => o.tur === 'sarkac-al')).toBe(false);
    const a = oynatBolum(catiBolumu(20), hepsi(20).filter((id) => id !== 'agirlik'));
    expect(a.olaylar.some((o) => o.tur === 'asansor-bin')).toBe(false);
  });
  it('hareketli parçaların görüntüsü: sarkaç açısı mil çevresinde, asansör sepeti yukarı', () => {
    const b = catiBolumu(23);
    oynatBolum(b, hepsi(23));
    const sarkac = b.mekanizmalar.find((m) => m.id === 'sarkac') as Sarkac;
    const asansor = b.mekanizmalar.find((m) => m.id === 'asansor') as Asansor;
    expect(sarkac.bitti).toBe(true);
    expect(typeof sarkac.gorunum().aci).toBe('number');
    expect(sarkac.gorunum().mil).toEqual(sarkac.mil);
    expect(asansor.gorunum().dy).toBe(-asansor.yukselis);
  });
});
