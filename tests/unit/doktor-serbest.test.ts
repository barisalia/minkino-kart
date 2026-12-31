// Minik Doktor · serbest muayene (doktor/src/serbest/veri.ts): bölge bulma, alet tepkileri, rastgele ufaklar, yerleşim, çizim listesi.
import { describe, expect, it } from 'vitest';
import {
  ALETLER, ALMA_YARICAPI, BOLGELER, BOLMELER, BOLME_BOYU, GORUNEN_HASTALAR, HASTALAR, HASTA_KUTU, KINO_KUTU, PORTRELER, PORTRE_BOYU, POZLAR, SERBEST, SERBEST_DOSYALAR, SERBEST_SOZLERI, SERBEST_TUVAL,
  TEPKI, UFAK_BOYU, alir, bekleKaresi, bolgeBul, tepki, ufaklariDagit,
} from '../../doktor/src/serbest/veri';
import { SAHNE } from '../../doktor/src/vaka/veri';

/** sabit tohumlu üreteç (testler tekrarlanabilir) */
const uretec = (t: number) => () => { t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
const nokta = (b: keyof typeof BOLGELER, u = 0.5, v = 0.5) => { const k = BOLGELER[b]; return { x: HASTA_KUTU.sol + (k.sol + k.g * u) * HASTA_KUTU.g, y: HASTA_KUTU.ust + (k.ust + k.y * v) * HASTA_KUTU.y }; };

describe('serbest muayene · bölgeler ve tepkiler', () => {
  it('bölge bulma: ağız yüzün içinde önce gelir; hastanın dışı null', () => {
    expect(bolgeBul(nokta('agiz'))).toBe('agiz');
    expect(bolgeBul(nokta('yuz', 0.1, 0.2))).toBe('yuz');
    expect(bolgeBul(nokta('bas'))).toBe('bas');
    expect(bolgeBul(nokta('pati', 0.05, 0.8))).toBe('pati');
    expect(bolgeBul({ x: HASTA_KUTU.sol - 50, y: 300 })).toBeNull();
    expect(bolgeBul({ x: 1000, y: HASTA_KUTU.ust + HASTA_KUTU.y + 40 })).toBeNull();
  });
  it('her aletin tepkisi var ve tepki pozu tanımlı', () => {
    for (const a of ALETLER) {
      expect(POZLAR).toContain(TEPKI[a].poz);
      expect(TEPKI[a].ms).toBeGreaterThanOrEqual(600);
      expect(TEPKI[a].ms).toBeLessThanOrEqual(1800);
    }
  });
  it('bölgeye göre ince ayar: fırça ağızda "aaa", patide gıdık; stetoskop göğüste kalp, başta merak', () => {
    expect(tepki('firca', 'agiz').poz).toBe('ac');
    expect(tepki('firca', 'pati').poz).toBe('gidik');
    expect(tepki('stetoskop', 'govde').poz).toBe('kalp');
    expect(tepki('stetoskop', 'bas').poz).toBe('merak');
    expect(tepki('stetoskop', 'bas').etki).toBeUndefined();
    expect(tepki('buz', 'pati').poz).toBe('serin');
  });
});

describe('serbest muayene · ufaklar', () => {
  it('her gelişte 1–3 ufak, hastanın üstünde, üst üste binmez', () => {
    const sayilar = new Set<number>();
    for (let t = 1; t < 200; t++) {
      const u = ufaklariDagit(uretec(t));
      sayilar.add(u.length);
      expect(u.length).toBeGreaterThanOrEqual(1); expect(u.length).toBeLessThanOrEqual(3);
      for (const x of u) expect(bolgeBul(x.p), JSON.stringify(x)).not.toBeNull();
      for (let i = 0; i < u.length; i++) for (let j = i + 1; j < u.length; j++) expect(Math.hypot(u[i].p.x - u[j].p.x, u[i].p.y - u[j].p.y)).toBeGreaterThanOrEqual(UFAK_BOYU);
    }
    expect([...sayilar].sort()).toEqual([1, 2, 3]);
  });
  it('yaprak başta, kırıntı yüzde, tüy gövde ya da patide', () => {
    for (let t = 1; t < 120; t++) for (const x of ufaklariDagit(uretec(t))) {
      const b = bolgeBul(x.p);
      if (x.tur === 'yaprak') expect(b).toBe('bas');
      if (x.tur === 'kirinti') expect(['yuz', 'agiz']).toContain(b);
      if (x.tur === 'tuy') expect(['govde', 'pati']).toContain(b);
    }
  });
  it('aynı hasta ikinci gelişte başka yer görür (rastgele)', () => {
    expect(ufaklariDagit(uretec(3))).not.toEqual(ufaklariDagit(uretec(4)));
  });
  it('cımbız hepsini alır; sünger kırıntıyı, havlu tüyü; öbür aletler hiçbirini', () => {
    for (const u of ['yaprak', 'tuy', 'kirinti'] as const) expect(alir('cimbiz', u)).toBe(true);
    expect(alir('sunger', 'kirinti')).toBe(true); expect(alir('sunger', 'yaprak')).toBe(false);
    expect(alir('havlu', 'tuy')).toBe(true); expect(alir('havlu', 'kirinti')).toBe(false);
    expect(alir('stetoskop', 'yaprak')).toBe(false);
    expect(ALMA_YARICAPI).toBeGreaterThanOrEqual(UFAK_BOYU * 0.7);   // küçük parmak da alabilsin
  });
});

describe('serbest muayene · yerleşim', () => {
  const kutu = (p: { x: number; y: number }, g: number, y: number) => ({ sol: p.x - g / 2, ust: p.y - y / 2, g, y });
  const ortusur = (a: { sol: number; ust: number; g: number; y: number }, b: typeof a) => !(a.sol + a.g <= b.sol || b.sol + b.g <= a.sol || a.ust + a.y <= b.ust || b.ust + b.y <= a.ust);
  it('on iki bölme iki sıra altışar, birbirine binmez, sahnede', () => {
    const k = ALETLER.map(a => kutu(BOLMELER[a], BOLME_BOYU.g, BOLME_BOYU.y));
    for (let i = 0; i < k.length; i++) {
      expect(k[i].sol).toBeGreaterThanOrEqual(0); expect(k[i].sol + k[i].g).toBeLessThanOrEqual(SAHNE.g); expect(k[i].ust + k[i].y).toBeLessThanOrEqual(SAHNE.y);
      for (let j = i + 1; j < k.length; j++) expect(ortusur(k[i], k[j]), `${ALETLER[i]}/${ALETLER[j]}`).toBe(false);
    }
    expect(new Set(ALETLER.map(a => BOLMELER[a].y)).size).toBe(2);
  });
  it('portreler solda dikey, geri düğmesinin altında, bölmelere ve hastaya binmez; 64 pt üstü', () => {
    expect(Object.keys(PORTRELER)).toEqual([...GORUNEN_HASTALAR]);   // Pamuk seçilemez
    const k = GORUNEN_HASTALAR.map(h => kutu(PORTRELER[h], PORTRE_BOYU, PORTRE_BOYU));
    for (const p of k) {
      expect(p.ust).toBeGreaterThanOrEqual(100);
      expect(p.ust + p.y).toBeLessThanOrEqual(SAHNE.y);
      expect(ortusur(p, HASTA_KUTU)).toBe(false);
      for (const a of ALETLER) expect(ortusur(p, kutu(BOLMELER[a], BOLME_BOYU.g, BOLME_BOYU.y))).toBe(false);
    }
    for (let i = 1; i < k.length; i++) expect(k[i].ust).toBeGreaterThanOrEqual(k[i - 1].ust + k[i - 1].y);
    // iPhone yatay (844 × 390): sahne ölçeği 390/1152; portre en az 40 pt (sütun hızlı seçim, bölmeler 64 pt üstü)
    const s = Math.min(844 / SAHNE.g, 390 / SAHNE.y);
    expect(PORTRE_BOYU * s).toBeGreaterThanOrEqual(40);
    expect(Math.min(BOLME_BOYU.g, BOLME_BOYU.y) * s).toBeGreaterThanOrEqual(64);
  });
  it('Kino ile hasta yan yana, çanta hastayı örtmez', () => {
    expect(KINO_KUTU.sol).toBeGreaterThanOrEqual(HASTA_KUTU.sol + HASTA_KUTU.g * 0.9);
    const ustSira = Math.min(...ALETLER.map(a => BOLMELER[a].y - BOLME_BOYU.y / 2));
    expect(ustSira).toBeGreaterThanOrEqual(HASTA_KUTU.ust + HASTA_KUTU.y * 0.9);
  });
});

describe('serbest muayene · çizimler ve sesler', () => {
  it('çizim listesi: tekrar yok, her hastanın dokuz pozu ve portresi, her aletin iki el karesi', () => {
    expect(new Set(SERBEST_DOSYALAR).size).toBe(SERBEST_DOSYALAR.length);
    expect(SERBEST_DOSYALAR).toHaveLength(3 + 12 * 3 + 7 * 10 + 5 + 3 + 4 + 3 + 1);
    expect(SERBEST.hasta.mila.kalp).toBe('sb-mila-kalp');
    expect(SERBEST.el.firca).toEqual(['sb-el-firca-0', 'sb-el-firca-1']);
  });
  it('göz kırpma kısa ve seyrek; hastalar aynı anda kırpmaz', () => {
    let bir = 0;
    for (let t = 0; t < 32000; t += 20) bir += bekleKaresi('mila', t);
    expect(bir / 1600).toBeLessThan(0.1); expect(bir).toBeGreaterThan(0);
    expect(HASTALAR.map(h => bekleKaresi(h, 0))).not.toEqual(HASTALAR.map(() => 1));
  });
  it('sözlerde rakam yok', () => { for (const s of Object.values(SERBEST_SOZLERI)) expect(s).not.toMatch(/\d/); });
});

describe('serbest muayene · bağlama listesi', () => {
  it('125 çizimin hepsinin tuvali var', () => {
    expect(SERBEST_DOSYALAR).toHaveLength(125);
    for (const ad of SERBEST_DOSYALAR) expect(SERBEST_TUVAL[ad], ad).toBeDefined();
    expect(SERBEST_TUVAL['sb-polly-kalp']).toEqual([700, 620]);
  });
});
