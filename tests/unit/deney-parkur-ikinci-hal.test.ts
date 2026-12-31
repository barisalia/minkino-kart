import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bolum, yerindekiler } from '../../deney/src/parkur/bolumler';
import { IKINCI_HALLER, ikinciHalBolumu, ikinciHalMi, ikinciHalNo, tabanNo, yeniTurVar, yildizYakala } from '../../deney/src/parkur/ikinci-hal';
import { Motor, oynatBolum, type Nokta } from '../../deney/src/parkur/motor';
import type { Yay } from '../../deney/src/parkur/mekanizmalar';

// Deneyler · Top Parkuru · Oyun Odası'nın ikinci hâlleri (1.2 Deneyler planı madde 5; yönetici 25 Kasım 2026).
// Mutfak'taki kural: her ikinci hâl bütün parçalarıyla sonuna kadar gider, her çekmece parçası gereklidir (yokken top kaçar),
// yaşların eksik hâli kaçar, tamamlanınca biter; yol üstündeki gizli yıldızlar çözümde toplanır.
const hepsi = (no: number) => ikinciHalBolumu(no).mekanizmalar.map((m) => m.id);
const yayGucu = (b: ReturnType<typeof ikinciHalBolumu>, yas: 'minik' | 'dort' | 'bes') => (m: Motor) => {
  const y = m.b.mekanizmalar.find((x) => x.id === 'yay') as Yay | undefined;
  if (y && b.yayGucu) y.guc = b.yayGucu[yas];
};

/** Çözümün top yolu ve yolda toplanan yıldızlar */
function cozum(no: number) {
  const b = ikinciHalBolumu(no);
  const m = new Motor(b, hepsi(no));
  m.sifirla(); m.baslat();
  const alinan = new Set<number>();
  for (let i = 0; i < 60 * 20 && !m.sonuc; i++) {
    m.adim(1 / 60);
    for (const k of yildizYakala(m.top, b.ikinci.yildizlar, alinan)) alinan.add(k);
  }
  return { sonuc: m.sonuc, alinan, zaman: m.zaman };
}

describe('Top parkuru · Oyun Odası ikinci hâlleri', () => {
  it('altı ilk hâlin her birinin ikinci hâli var; numara 100 + ilk hâl; fon ve sabitler ilk hâlin', () => {
    expect(Object.keys(IKINCI_HALLER).map(Number)).toEqual([1, 2, 3, 4, 5, 6]);
    for (let no = 1; no <= 6; no++) {
      const b = ikinciHalBolumu(no);
      expect(b.no).toBe(ikinciHalNo(no));
      expect(ikinciHalMi(b.no) && tabanNo(b.no) === no).toBe(true);
      // Serbest Parkur bölüm 100'ü kullanır: ikinci hâl sayılmaz
      expect(ikinciHalMi(100)).toBe(false);
      expect(b.fon).toBe(bolum(no).fon);
      expect(b.sabit).toEqual(bolum(no).sabit);
      expect(b.ikinci.ipucu.split(/\s+/).length).toBeLessThanOrEqual(10);
    }
  });

  for (let no = 1; no <= 6; no++) {
    it(`${no}. bölümün ikinci hâli bütün parçalarıyla sonuna kadar gider ve yolu ilk hâlden farklı`, () => {
      const r = oynatBolum(ikinciHalBolumu(no), hepsi(no));
      expect(r.sonuc).toBe('basari');
      expect(r.olaylar.some((o) => o.tur === 'zil' || o.tur === 'can')).toBe(true);
      const parcalar = (b: { parcalar: readonly { id: string; cizim: string; kutu: unknown; yerlesir: boolean }[] }) => JSON.stringify(b.parcalar);
      if (no !== 6) expect(parcalar(ikinciHalBolumu(no))).not.toBe(parcalar(bolum(no)));
    });

    it(`${no}. bölümün ikinci hâlinde her çekmece parçası gereklidir; yaşların eksik hâli kaçar, tamamlanınca biter`, () => {
      const b = ikinciHalBolumu(no);
      for (const e of b.eksik.bes) {
        const r = oynatBolum(ikinciHalBolumu(no), hepsi(no).filter((id) => id !== e));
        expect(r.sonuc, `${no}: ${e} yokken`).toBe('kacti');
      }
      for (const yas of ['minik', 'dort', 'bes'] as const) {
        const bb = ikinciHalBolumu(no);
        expect(oynatBolum(bb, yerindekiler(bb, yas), 20, yayGucu(bb, yas)).sonuc, `${no} ${yas}`).toBe('kacti');
        // 3. bölümün beş yaşı: yay az gerili gelir, çocuk ortaya getirir (ilk hâldeki gibi)
        const tam = ikinciHalBolumu(no);
        expect(oynatBolum(tam, [...yerindekiler(tam, yas), ...tam.eksik[yas]]).sonuc, `${no} ${yas} tam`).toBe('basari');
      }
      // çekmecedeki her parça yerleşir bir parça ve çizimi var
      for (const id of new Set([...b.eksik.minik, ...b.eksik.dort, ...b.eksik.bes])) {
        const p = b.parcalar.find((x) => x.id === id);
        expect(p?.yerlesir, `${no}: ${id}`).toBe(true);
        expect(existsSync(`assets/deney/parkur/${p!.cizim}.webp`), p!.cizim).toBe(true);
      }
    });

    it(`${no}. bölümün ikinci hâlinde gizli yıldızların hepsi çözümün yolunda toplanır`, () => {
      const r = cozum(no);
      expect(r.sonuc).toBe('basari');
      expect(r.alinan.size).toBe(IKINCI_HALLER[no].yildizlar.length);
    });
  }

  it('3. bölümün ikinci hâlinde yay az ya da çok gerilirse top potaya girmez', () => {
    for (const guc of [1, 3] as const) {
      const b = ikinciHalBolumu(3);
      const r = oynatBolum(b, hepsi(3), 20, (m) => { (m.b.mekanizmalar.find((x) => x.id === 'yay') as Yay).guc = guc; });
      expect(r.sonuc, `germe ${guc}`).toBe('kacti');
    }
  });

  it('yıldız yalnız top yanından geçince bir kez toplanır; "yeni tur" işareti ilk hâl bitip ikinci bitmeyince', () => {
    const y: Nokta[] = [{ x: 100, y: 100 }, { x: 400, y: 100 }];
    expect(yildizYakala({ x: 120, y: 110 }, y, new Set())).toEqual([0]);
    expect(yildizYakala({ x: 120, y: 110 }, y, new Set([0]))).toEqual([]);
    expect(yildizYakala({ x: 250, y: 100 }, y, new Set())).toEqual([]);
    expect(yeniTurVar(2, [1, 2])).toBe(true);
    expect(yeniTurVar(2, [1, 2, 102])).toBe(false);
    expect(yeniTurVar(3, [1, 2])).toBe(false);
  });
});
