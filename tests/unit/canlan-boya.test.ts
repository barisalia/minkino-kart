import { describe, expect, it } from 'vitest';
import { BOYA_EN_COK, boyaBolgesi, boyalariSadelestir, boyaCozunurlugu, BOYUT, cizgiMaskesi, poligonMaskesi, sihirliBoya, tasir, tumAlanlar, type Cizgi } from '../../canlan/src/boya';
import { parcalaraBol, puanla } from '../../canlan/src/puan';
import { daire, RESIMLER, resim, type Nokta } from '../../canlan/src/resimler';
import { SUS } from '../../canlan/src/susler';

const BIR = { s: 1, tx: 0, ty: 0 };
const cz = (n: Nokta[], kalinlik = 0.025): Cizgi => ({ n, kalinlik });
const alan = (m: Uint8Array) => m.reduce((a, v) => a + v, 0) / m.length;

describe('Çiz Canlansın: boyama', () => {
  it('kapalı şeklin içine dokununca yalnızca içi boyanır', () => {
    const r = resim('top')!;
    const b = boyaBolgesi(r, [cz(daire(0.5, 0.5, 0.3))], BIR, [0.5, 0.5])!;
    expect(b.parca).toBe('top');
    // π·0.3² ≈ 0.283; çizginin altına kadar uzanır ama dışarı taşmaz
    expect(alan(b.maske)).toBeGreaterThan(0.24);
    expect(alan(b.maske)).toBeLessThan(0.32);
  });

  it('küçük boşluk bırakılmış (tam kapanmamış) şekil yine taşmadan boyanır', () => {
    const r = resim('top')!;
    const acik = daire(0.5, 0.5, 0.3).slice(0, -2); // uçlar arasında ~0.06'lık boşluk yerine kısa bir aralık
    const b = boyaBolgesi(r, [cz(acik)], BIR, [0.5, 0.5])!;
    expect(alan(b.maske)).toBeLessThan(0.32);
  });

  it('büyük boşlukta boya taşarsa şablon şekli boyanır', () => {
    const r = resim('top')!;
    const yarim = daire(0.5, 0.5, 0.3).slice(0, 18); // yarım daire
    const b = boyaBolgesi(r, [cz(yarim)], BIR, [0.5, 0.5])!;
    expect(b.parca).toBe('top');
    expect(alan(b.maske)).toBeGreaterThan(0.2);
    expect(alan(b.maske)).toBeLessThan(0.32);
  });

  it('resmin dışına dokunmak boyamaz', () => {
    const r = resim('top')!;
    expect(boyaBolgesi(r, [cz(daire(0.5, 0.5, 0.3))], BIR, [0.05, 0.05])).toBeNull();
  });

  it('evde kapıya dokununca kapı, duvara dokununca duvar boyanır', () => {
    const r = resim('ev')!;
    const c = r.cizgiler.map((x) => cz(x.n));
    expect(boyaBolgesi(r, c, BIR, [0.5, 0.78])!.parca).toBe('kapi');
    expect(boyaBolgesi(r, c, BIR, [0.33, 0.75])!.parca).toBe('duvar');
    expect(boyaBolgesi(r, c, BIR, [0.5, 0.4])!.parca).toBe('cati');
  });

  it('başka yerde küçük çizilmiş resimde de doğru parça bulunur (hizalamayla)', () => {
    const r = resim('balik')!;
    const cocuk = r.cizgiler.map((x) => x.n.map(([a, b]): Nokta => [a * 0.6 + 0.3, b * 0.6 + 0.35]));
    const p = puanla(r, cocuk, 'kopya', 5);
    const kuyruk: Nokta = [0.17 * 0.6 + 0.3, 0.5 * 0.6 + 0.35];
    expect(boyaBolgesi(r, cocuk.map((n) => cz(n, 0.02)), p.donusum, kuyruk)!.parca).toBe('kuyruk');
  });

  it('sihirli boya her resimde önerilen renkli bütün alanları boyar', () => {
    for (const r of RESIMLER) {
      const renkli = tumAlanlar(r).filter(([p]) => SUS[r.id].boya[p]);
      const b = sihirliBoya(r, r.cizgiler.map((x) => cz(x.n)), BIR);
      expect(b.length, r.id).toBe(renkli.length);
      for (const x of b) expect(alan(x.maske), `${r.id} ${x.parca}`).toBeGreaterThan(0.001);
    }
  });

  it('arkadaki çizgi öndeki parçayı bölmez: tekerlek ve kulak bütün boyanır', () => {
    for (const [id, parca] of [['araba', 'teker1'], ['araba', 'teker2'], ['kopek', 'sol_kulak'], ['kopek', 'sag_kulak']]) {
      const r = resim(id)!;
      const n = r.cizgiler.map((x) => x.n);
      const b = sihirliBoya(r, n.map((x) => cz(x)), BIR, BOYUT, parcalaraBol(r, n, BIR)).find((x) => x.parca === parca)!;
      const sekil = poligonMaskesi(tumAlanlar(r).find(([p]) => p === parca)![1]);
      // parçanın kendi konturunun altı sayılmaz
      cizgiMaskesi(r.cizgiler.filter((x) => x.parca === parca).map((x) => cz(x.n)), 0.004).forEach((v, i) => { if (v) sekil[i] = 0; });
      const boyali = sekil.reduce((a, v, i) => a + (v && b.maske[i] ? 1 : 0), 0);
      expect(boyali / sekil.reduce((a, v) => a + v, 0), `${id} ${parca}`).toBeGreaterThan(0.93);
    }
  });

  it('iki bıyığın arası gibi dar yerler boyasız kalmaz, göz beyaz kalır', () => {
    const r = resim('kedi')!;
    const n = r.cizgiler.map((x) => cz(x.n));
    const b = sihirliBoya(r, n, BIR);
    const cizgi = cizgiMaskesi(n, 0);
    const dis = tasir(cizgi, 0.001, 0.001)!.maske;
    const bos = dis.reduce((a, v, i) => a + (!v && !cizgi[i] && !b.some((x) => x.maske[i]) ? 1 : 0), 0) / dis.length;
    expect(bos).toBeGreaterThan(0);
    expect(bos).toBeLessThan(0.004);
  });

  it('her resmin süsü ve boya bilgisi var, süsler var olan parçalara bağlı', () => {
    for (const r of RESIMLER) {
      const g = SUS[r.id];
      expect(g, r.id).toBeTruthy();
      const parcalar = new Set(r.cizgiler.map((c) => c.parca));
      for (const s of g.sus) expect(parcalar.has(s.parca), `${r.id}: ${s.parca}`).toBe(true);
      for (const p of Object.keys(g.boya)) expect(parcalar.has(p), `${r.id}: ${p}`).toBe(true);
    }
  });
});

describe('Çiz Canlansın: boya resminin çözünürlüğü', () => {
  it('ekrandaki boy × cihaz piksel oranı; en az maske ızgarası, en çok 1536', () => {
    expect(boyaCozunurlugu(380, 3)).toBe(1144);
    expect(boyaCozunurlugu(600, 3)).toBe(BOYA_EN_COK);
    expect(boyaCozunurlugu(300, 2)).toBe(600);
    expect(boyaCozunurlugu(120, 1)).toBe(BOYUT);
    expect(boyaCozunurlugu(Number.NaN, 2)).toBe(BOYUT);
    expect(BOYA_EN_COK).toBeLessThanOrEqual(1536);
  });
});

describe('Çiz Canlansın: müze boyası sadeleşir', () => {
  const m = (...i: number[]) => {
    const a = new Uint8Array(8);
    for (const k of i) a[k] = 1;
    return a;
  };
  it('görünen her piksel aynı renkte kalır; çok dokunuş az kayda iner', () => {
    const boyalar = [
      { parca: 'govde', renk: 'sari', maske: m(0, 1, 2, 3, 4, 5) },
      ...Array.from({ length: 30 }, (_, i) => ({ parca: 'goz', renk: i % 2 ? 'mavi' : 'kirmizi', maske: m(i % 8) })),
      { parca: 'govde', renk: 'mavi', maske: m(4, 5, 6) },
      { parca: 'govde', renk: 'sari', maske: m(7) },
    ];
    const s = boyalariSadelestir(boyalar);
    const renk = (liste: { parca: string; renk: string; maske: Uint8Array }[], parca: string, i: number) => {
      let r: string | undefined;
      for (const b of liste) if (b.parca === parca && b.maske[i]) r = b.renk;
      return r;
    };
    for (const parca of ['govde', 'goz']) for (let i = 0; i < 8; i++) expect(renk(s, parca, i), `${parca} ${i}`).toBe(renk(boyalar, parca, i));
    expect(s.length).toBeLessThanOrEqual(4);
  });
});
