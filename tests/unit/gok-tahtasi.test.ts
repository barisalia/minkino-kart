import { expect, describe, it } from 'vitest';
import { eklenebilir, gecilenYildizlar, gokDefteriniOku, ikizPlani, izgara } from '../../canlan/src/gok-tahtasi';
import type { Nokta } from '../../canlan/src/rota';

describe('Gökyüzüm', () => {
  const g = izgara('plan');
  it('hızlı hareketin geçtiği tüm yıldızları gidiş ve dönüş sırasıyla verir', () => {
    expect(gecilenYildizlar([1,0], [5,4], g)).toEqual([[1,0],[2,1],[3,2],[4,3],[5,4]]);
    expect(gecilenYildizlar([5,4], [1,0], g)).toEqual([[5,4],[4,3],[3,2],[2,1],[1,0]]);
    expect(gecilenYildizlar([0,2], [7,2], g)).toHaveLength(8);
    expect(gecilenYildizlar([7,2], [7,2], g)).toEqual([[7,2]]);
    expect(gecilenYildizlar([3.5,2.5], [3.5,2.5], g)).toEqual([]);
  });
  it('hücre dışı ve ardışık aynı nokta eklenmez, şekil kapanabilir', () => {
    const yol: Nokta[] = [[0,0],[0,1],[1,1]];
    for (const n of [[0,-1],[8,0],[0,5],[1.5,2],[1,1]] as const) expect(eklenebilir(yol, n, g)).toBe(false);
    expect(eklenebilir(yol, [0,0], g)).toBe(true);
  });
  it('bozuk çizim diğer defter sayfalarına sıçramaz', () => {
    const yollar = [[[0,1],[0,1],[2,1],[9,4],['7',2],null],[[-1,0]],[[3,2],[1,2]]];
    expect(gokDefteriniOku(JSON.stringify({ sayfa:2, yollar }), g)).toEqual({
      sayfa: 2, yollar: [[[0,1],[2,1]],[],[[3,2],[1,2]]],
    });
    for (const veri of [null, 'null', '{', '{"sayfa":3,"yollar":"x"}']) {
      expect(gokDefteriniOku(veri, g)).toEqual({ sayfa:0, yollar:[[],[],[]] });
    }
  });
  for (const tur of ['dokun', 'yon', 'plan'] as const) {
    const g = izgara(tur);
    it(tur + ' için çizim ve saklama sınırı aynı', () => {
      const yol = Array.from({ length: 30 }, (_, i) => [i%2, i%3]);
      const kayit = gokDefteriniOku(JSON.stringify({ yollar: [yol] }), g);
      expect(kayit.yollar[0]).toEqual(yol.slice(0, g.sinir));
      expect(eklenebilir(kayit.yollar[0], [2,2], g)).toBe(false);
    });
  }
  for (const tur of ['dokun','yon','plan'] as const) {
    const g = izgara(tur);
    it(tur + ' için çocuğun çizgisini değiştirmeden her çifti bir kez sorar', () => {
      const yol: Nokta[] = [];
      for (let y = 0; y < g.satir; y++) for (let x = 0; x < g.sutun; x++) yol.push([x, y]);
      const ilk = structuredClone(yol);
      const { sorular, yansit, iz, yatay } = ikizPlani(yol, g);
      expect(yol).toEqual(ilk);
      expect(yatay).toBe(false);
      expect(iz.map(yansit)).toEqual(yol);
      expect(sorular).toHaveLength(g.satir - 1);
      const gorulen = new Set<string>();
      for (const { kaynak, hedef } of sorular) {
        expect(hedef).toEqual([g.sutun - 1 - kaynak[0], kaynak[1]]);
        gorulen.add(kaynak.join());
        gorulen.add(hedef.join());
      }
      expect(gorulen.size).toBe(2*sorular.length);
    });
    it(tur + ' için iki ayrı yıldız içeren her çizimin erişilebilir bir eşi var', () => {
      const noktalar: Nokta[] = Array.from({length:g.sutun*g.satir}, (_, i) => [i % g.sutun, Math.floor(i/g.sutun)]);
      const hatalar: Nokta[][] = [];
      for (const a of noktalar) for (const b of noktalar) {
        if (a === b) continue;
        const plan = ikizPlani([a,b,a,b], g);
        if (!plan.sorular.length || plan.sorular.some(({hedef}) => !eklenebilir([],hedef,g))) hatalar.push([a,b]);
      }
      expect(hatalar).toEqual([]);
    });
  }
  it('ortaya çizilen dik çizgide ekseni değiştirir, aynı noktayı iki kez sormaz', () => {
    const { yatay, sorular, iz } = ikizPlani([[2,1],[2,0],[2,2],[2,0]], izgara('dokun'));
    expect(yatay).toBe(true);
    expect(sorular).toEqual([{kaynak:[2,0],hedef:[2,2]}]);
    expect(iz).toEqual([[2,1],[2,2],[2,0],[2,2]]);
  });
});
