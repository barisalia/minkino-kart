import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import {
  BOLUMLER, BOS_DIZI, CIG_EFEKTI, DERTLER, DIZ_SESI, DONUSUMLER, HICKIRIK, TEKRAR_SESI,
  bolumBitti, bolumBul, bolumCizimleri, bolumSozcukleri, cizimDosyasi, dizAl, dizKoy, efektDosyasi, gordu, harfKoy, harfSesi, ilkDizilis,
  kayitOku, kayitYaz, parlayanDizi, parlayanHarf, pisme, sesDosyasi, sozcukMu, tamMi, topSesi, verilenToplar, yedir,
  type Seviye, type Tepsi,
} from '../../alfabe/src/harf-firini-bolum';

// Harf Kurabiyesi: saf kurallar (alfabe/src/harf-firini-bolum.ts).
const SEVIYELER: Seviye[] = ['kolay', 'zor'];
const hepsi = SEVIYELER.flatMap(s => BOLUMLER[s].flatMap((b, i) => b.tepsiler.map((t, j) => ({ s, no: i + 1, j, t, b }))));
const tepsi = (s: Seviye, no: number, j = 0) => BOLUMLER[s][no - 1].tepsiler[j];
const sirala = (a: Iterable<string>) => [...a].sort();

/** Tepside çocuğun görebileceği bütün yazılar, yarım olanlar da. */
function gorunenler(t: Tepsi) {
  const g = new Set<string>();
  const gez = (d: string) => { if (g.has(d)) return; g.add(d); verilenToplar(t, d).forEach(h => gez(harfKoy(t, d, h))); };
  gez(ilkDizilis(t));
  const diz = (d: string) => { if (g.has(d)) return; g.add(d); t.diz?.forEach(h => [0, 1, 2].forEach(i => diz(dizKoy(t, d, h, i)))); };
  if (t.diz) diz(BOS_DIZI);
  return g;
}

describe('Harf Kurabiyesi bölümleri', () => {
  it('iki seviyede altışar bölüm var, her tepsi çözülebilir', () => {
    for (const s of SEVIYELER) expect(BOLUMLER[s]).toHaveLength(6);
    for (const { t } of hepsi) for (const c of t.cozen) expect(gorunenler(t)).toContain(c);
  });

  it('çıkabilen her tam diziliş tek tek bakılmış listede', () => {
    const tam = new Set(hepsi.flatMap(({ t }) => [...gorunenler(t)].filter(tamMi)));
    expect(sirala(tam)).toEqual(sirala(['MUM', 'KUM', 'KUŞ', 'MUZ', 'FİL', 'ZİL', 'PİL', 'ZUM', 'LİP', 'İPL', 'İLP', 'LPİ']));
    for (const yok of ['MUŞ', 'LİF', 'PLİ', 'KUZ']) expect(tam).not.toContain(yok);
  });

  it('yan yana duran toplar da bakılmış listede; M ile K kısaltması çıkmaz', () => {
    const siralar = new Set(hepsi.flatMap(({ t }) => [t.toplar, ...Object.values(t.sonra ?? {}), t.diz ?? []]).map(x => x.join('')).filter(Boolean));
    expect(sirala(siralar)).toEqual(sirala(['KM', 'KMZ', 'FZ', 'FZP', 'ŞM', 'PZ', 'MZ', 'ZM', 'P', 'M', 'LPİ']));
  });

  it('her bölüm oynanınca biter: her yanlıştan sonra da çözüme yol var', () => {
    for (const s of SEVIYELER) BOLUMLER[s].forEach((b, i) => {
      // Durum: tepsi, yazı, diziyor mu, önceki dönüşüm. Bütün yollar gezilir.
      type Durum = [number, string, boolean, number];
      const yaz = (d: Durum) => d.join('|'), komsu = new Map<string, string[]>();
      const basla = (j: number, n: number): Durum => [j, ilkDizilis(b.tepsiler[j]), false, n];
      const gez = (d: Durum) => {
        if (komsu.has(yaz(d))) return;
        const [j, y, diz, n] = d, t = b.tepsiler[j], sonraki: Durum[] = [], cikis: string[] = [];
        komsu.set(yaz(d), cikis);
        if (diz) for (const g of [0, 1, 2]) { sonraki.push([j, dizAl(y, g), true, n]); for (const h of t.diz!) sonraki.push([j, dizKoy(t, y, h, g), true, n]); }
        else for (const h of verilenToplar(t, y)) sonraki.push([j, harfKoy(t, y, h), false, n]);
        if (tamMi(y) && t.diz && !diz) sonraki.push([j, BOS_DIZI, true, n]);
        else if (tamMi(y)) {
          const r = yedir(b, j, y, 'altin', n);
          if (r.sonra === 'ileri') cikis.push('SON');
          else if (r.sonra === 'harf') sonraki.push([j, t.kalip, false, n]);
          else if (r.sonra === 'diz') sonraki.push([j, BOS_DIZI, true, n]);
          else if (r.sonra === 'tepsi' && b.duzen === 'zincir') sonraki.push(basla(j + 1, n));
          else if (r.sonra === 'tepsi') b.tepsiler.forEach((_, k) => sonraki.push(basla(k, n + 1)));
          else throw new Error('altın pişen yeniden fırına girmez');
        }
        for (const x of sonraki) { cikis.push(yaz(x)); gez(x); }
      };
      if (b.duzen === 'sec') b.tepsiler.forEach((_, k) => gez(basla(k, 0))); else gez(basla(0, 0));
      const biten = new Set(['SON']);
      for (let once = 0; once !== biten.size;) { once = biten.size; for (const [d, c] of komsu) if (c.some(x => biten.has(x))) biten.add(d); }
      expect([...komsu.keys()].filter(d => !biten.has(d)), s + ' ' + (i + 1)).toEqual([]);
    });
  });

  it('kolayda tek harf eksik ve her top gerçek sözcük yapar', () => {
    for (const { t } of hepsi.filter(x => x.s === 'kolay')) {
      expect(t.kalip.split('_')).toHaveLength(2);
      for (const h of t.toplar) expect(sozcukMu(harfKoy(t, t.kalip, h))).toBe(true);
    }
  });

  it('son bölümde yedi dönüşümün hepsi açık', () => {
    for (const s of SEVIYELER) expect(sirala(bolumSozcukleri(BOLUMLER[s][5]))).toEqual(sirala(Object.keys(DONUSUMLER)));
  });
});

describe('Harf Kurabiyesi dosyaları', () => {
  it('bütün sesler var', () => {
    const sesler = [HICKIRIK.ses, TEKRAR_SESI, ...Object.values(DIZ_SESI), ...Object.values(DERTLER).flatMap(d => d.ses ?? []),
      ...Object.values(DONUSUMLER).flatMap(d => [d.ses, d.son, d.ek ?? d.ses])];
    expect(sesler.filter(id => !existsSync(sesDosyasi(id)))).toEqual([]);
    const efektler = [HICKIRIK.efekt, CIG_EFEKTI, ...Object.values(DONUSUMLER).flatMap(d => d.efekt)];
    expect(efektler.filter(id => !existsSync(efektDosyasi(id)))).toEqual([]);
  });

  it('verilen her topun sesi var', () => {
    for (const { s, t } of hepsi) for (const d of gorunenler(t)) for (const h of verilenToplar(t, d)) {
      if (harfKoy(t, d, h) === d) continue;
      const id = topSesi(s, t, d, h);
      expect(id, s + ' ' + d + ' ' + h).toBeTruthy();
      expect(existsSync(sesDosyasi(id!)), id).toBe(true);
      const yapilan = harfSesi(t, d, h);
      expect(yapilan, d + ' ' + h).toBeTruthy();
      expect(existsSync(sesDosyasi(yapilan!)), yapilan).toBe(true);
    }
  });

  it('bütün çizimler var', () => {
    const cizimler = [...Object.values(DERTLER), ...Object.values(DONUSUMLER)].flatMap(x => x.cizim);
    expect(cizimler.filter(y => !existsSync(cizimDosyasi(y)))).toEqual([]);
  });
});

describe('Harf Kurabiyesi tepsisi', () => {
  it('kolayda top sözcüğü, zorda yalnız başlangıcı ya da son harfi söyler', () => {
    expect(topSesi('kolay', tepsi('kolay', 1), '_UM', 'M')).toBe('pano-ad-mum');
    expect(topSesi('kolay', tepsi('kolay', 3), 'KU_', 'Ş')).toBe('pano-ad-kus');
    expect(topSesi('zor', tepsi('zor', 1), '_UM', 'Z')).toBe('ev-z-u');
    expect(topSesi('zor', tepsi('zor', 2), 'PİL', 'Z')).toBe('ev-z-i');
    expect(topSesi('zor', tepsi('zor', 4), '_U_', 'M')).toBe('ev-m-u');
    expect(topSesi('zor', tepsi('zor', 4), 'MU_', 'M')).toBe('ev-m-e');
    expect(topSesi('zor', tepsi('zor', 4), 'MU_', 'Ş')).toBeUndefined();
    // Harf yapılınca kolayda da başlangıcı duyulur.
    expect(harfSesi(tepsi('kolay', 1), '_UM', 'M')).toBe('ev-m-u');
    expect(harfSesi(tepsi('kolay', 3), 'KU_', 'Ş')).toBe('ev-ss-e');
  });

  it('zor 2: hazır PİL olduğu gibi çözer, harfi de değişir', () => {
    const b = BOLUMLER.zor[1], t = b.tepsiler[0];
    expect(ilkDizilis(t)).toBe('PİL');
    expect(yedir(b, 0, 'PİL', 'altin')).toMatchObject({ cozdu: true, sonra: 'ileri' });
    expect(harfKoy(t, 'PİL', 'F')).toBe('FİL');
    expect(verilenToplar(t, 'FİL')).toEqual([]);
  });

  it('zor 3: harfler serbest dizilir ama PLİ hiçbir yoldan çıkmaz', () => {
    const t = tepsi('zor', 3);
    expect(dizKoy(t, dizKoy(t, dizKoy(t, BOS_DIZI, 'L', 0), 'İ', 1), 'P', 2)).toBe('LİP');
    expect(dizKoy(t, 'P__', 'L', 1)).toBe('P_L');
    expect(dizKoy(t, 'P__', 'İ', 2)).toBe('Pİ_');
    expect(dizKoy(t, '_L_', 'İ', 2)).toBe('İL_');
    expect(dizKoy(t, 'P__', 'P', 1)).toBe('P__');
    expect(dizKoy(t, 'P__', 'L', 0)).toBe('P__');
    expect(dizAl('LİP', 1)).toBe('L_P');
    expect(sirala([...gorunenler(t)].filter(tamMi))).toEqual(sirala(['PİL', 'LİP', 'İPL', 'İLP', 'LPİ']));
    // Dolu diziden harf alıp yeniden koymak da PLİ'ye götürmez.
    for (const d of ['PİL', 'LİP', 'İPL', 'İLP', 'LPİ']) for (const g of [0, 1, 2]) for (const h of t.diz!) for (const y of [0, 1, 2]) expect(dizKoy(t, dizAl(d, g), h, y)).not.toBe('PLİ');
  });

  it('zor 4: ikinci toplar ilk harfe göre değişir, MUŞ yapılamaz', () => {
    const t = tepsi('zor', 4);
    expect(sirala(verilenToplar(t, harfKoy(t, '_U_', 'K')))).toEqual(sirala(['Ş', 'M']));
    expect(sirala(verilenToplar(t, harfKoy(t, '_U_', 'M')))).toEqual(sirala(['Z', 'M']));
    expect(harfKoy(t, 'MU_', 'Ş')).toBe('MU_');
  });

  it('iki kez boşa gidince doğru harf parlar', () => {
    expect(parlayanHarf(tepsi('zor', 1), '_UM', 1)).toBeUndefined();
    expect(parlayanHarf(tepsi('zor', 1), '_UM', 2)).toBe('M');
    expect(parlayanHarf(tepsi('zor', 4), '_U_', 2)).toBe('K');
    expect(parlayanHarf(tepsi('zor', 4), 'KU_', 2)).toBe('Ş');
    expect(parlayanHarf(tepsi('zor', 4), 'MU_', 2)).toBeUndefined();
    expect(parlayanDizi(tepsi('zor', 3), BOS_DIZI, 2)).toEqual({ is: 'koy', harf: 'P', goz: 0 });
    expect(parlayanDizi(tepsi('zor', 3), 'Pİ_', 2)).toEqual({ is: 'koy', harf: 'L', goz: 2 });
    expect(parlayanDizi(tepsi('zor', 3), '_L_', 2)).toEqual({ is: 'al', harf: 'L', goz: 1 });
    expect(parlayanDizi(tepsi('zor', 3), 'PİL', 2)).toBeUndefined();
  });

  it('dizme yardımını izleyen çocuk her dizilişten PİL yapar', () => {
    const t = tepsi('zor', 3);
    for (const bas of [...gorunenler(t)].filter(d => d !== t.kalip)) {
      let d = bas;
      for (let i = 0; i < 6; i++) { const y = parlayanDizi(t, d, 2); if (y) d = y.is === 'al' ? dizAl(d, y.goz) : dizKoy(t, d, y.harf, y.goz); }
      expect(d, bas).toBe('PİL');
    }
  });
});

describe('Harf Kurabiyesi fırını ve sonucu', () => {
  it('çiğ, altın, yanık', () => {
    expect([pisme(2.3, true), pisme(2.4, true), pisme(7.5, true), pisme(7.7, true)]).toEqual(['cig', 'altin', 'altin', 'yanik']);
    expect(pisme(60, false)).toBe('altin');
    expect([pisme(1.4, true, true), pisme(1.5, true, true), pisme(6.8, true, true)]).toEqual(['cig', 'altin', 'yanik']);
  });

  it('çiğ ve yanık yeniden pişer, bozuk diziliş hıçkırtır, işe yaramayan sözcük tam oynar', () => {
    const b = BOLUMLER.zor[0];
    expect(yedir(b, 0, 'MUM', 'cig')).toEqual({ olay: 'cig', sozcuk: 'MUM', cozdu: false, sonra: 'firin' });
    expect(yedir(b, 0, 'MUM', 'yanik')).toMatchObject({ olay: 'yanik', sonra: 'firin' });
    expect(yedir(b, 0, 'ZUM', 'altin')).toEqual({ olay: 'hicki', cozdu: false, sonra: 'harf' });
    // Zor 3'te P yeniden çekilmez, yalnız dizme baştan başlar.
    expect(yedir(BOLUMLER.zor[2], 0, 'LİP', 'altin')).toEqual({ olay: 'hicki', cozdu: false, sonra: 'diz' });
    expect(yedir(b, 0, 'KUM', 'altin')).toEqual({ olay: 'donusum', sozcuk: 'KUM', cozdu: false, sonra: 'harf' });
    expect(yedir(b, 0, 'MUM', 'altin')).toEqual({ olay: 'donusum', sozcuk: 'MUM', cozdu: true, sonra: 'ileri' });
  });

  it('zor 5 zincir: mumdan sonra KU_ tepsisi gelir, kuşla biter', () => {
    const b = BOLUMLER.zor[4];
    expect(ilkDizilis(b.tepsiler[0])).toBe('KUM');
    expect(yedir(b, 0, 'KUM', 'altin')).toMatchObject({ cozdu: false, sonra: 'harf' });
    expect(yedir(b, 0, 'MUM', 'altin').sonra).toBe('tepsi');
    expect(yedir(b, 1, 'KUŞ', 'altin').sonra).toBe('ileri');
  });

  it('altıncı bölümde ikinci dönüşümden sonra ileri gelir', () => {
    for (const s of SEVIYELER) {
      const b = BOLUMLER[s][5];
      expect(yedir(b, 0, 'FİL', 'altin', 0).sonra).toBe('tepsi');
      expect(yedir(b, 1, 'KUM', 'altin', 1).sonra).toBe('ileri');
      expect(yedir(b, 0, 'FİL', 'cig', 1).sonra).toBe('firin');
    }
  });
});

describe('Harf Kurabiyesi sırası ve kaydı', () => {
  it('altıdan sonra başa döner, eşyanın yeri değişir', () => {
    expect(bolumBul('kolay', 0)).toMatchObject({ sira: 0, no: 1, yer: 0 });
    expect(bolumBul('kolay', 6)).toMatchObject({ sira: 6, no: 1, yer: 1 });
    expect(bolumBul('zor', 0)?.yer).toBe(1);
    const son = bolumBul('kolay', 5)!;
    expect(bolumBul('kolay', bolumBitti(kayitOku(null), son).bolum)?.no).toBe(1);
  });

  it('çizimi gelmeyen bölüm atlanır', () => {
    const var_ = (y: string) => !/-(kus|muz|fil|zil|pil)$/.test(y);
    expect(bolumBul('kolay', 1, var_)).toMatchObject({ sira: 6, no: 1 });
    expect(bolumBul('kolay', 0, () => false)).toBeUndefined();
    expect(bolumCizimleri(BOLUMLER.kolay[2])).toContain('alfabe/kurabiye/zipzip-kus');
  });

  it('kayıt bozuksa baştan, sağlam alan korunur', () => {
    const bos = { bolum: 0, gorulen: [] };
    for (const y of [null, undefined, '', '{', 'null', '3', '"a"', '[]', '{"bolum":-1}', '{"bolum":1.5}', '{"bolum":"2"}', '{"gorulen":"MUM"}']) expect(kayitOku(y)).toEqual(bos);
    // İlk oynanır parçanın kaydında yalnız bolum vardı.
    expect(kayitOku('{"bolum":3}')).toEqual({ bolum: 3, gorulen: [] });
    expect(kayitOku('{"bolum":-4,"gorulen":["MUM","MUM","MUŞ",7,"toString","FİL"]}')).toEqual({ bolum: 0, gorulen: ['MUM', 'FİL'] });
    expect(kayitOku('{"bolum":9007199254740991}').bolum).toBeLessThan(12);
    const k = gordu(gordu(kayitOku(null), 'KUŞ'), 'KUŞ');
    expect(kayitOku(kayitYaz(k))).toEqual({ bolum: 0, gorulen: ['KUŞ'] });
  });
});
