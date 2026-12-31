import { describe, expect, it } from 'vitest';
import { ROZETLER, UST, bilmeceBitti, bosKayit, bugunCozuldu, gunAnahtari, gunFarki, gununSayisi, gununSorulari, guncelSeri, kayitTemiz, trendeKutlanacak, type Soru } from '../../matematik/src/gunluk-bilmece';

// Matematik · Ceren'in Günlük Bilmecesi (1.2 planı madde 5): günün soruları, akıllı tekrar, seri ve rozet, trende sevinç.
const hepsi = { sekil: true, olcu: true };

describe('Günlük Bilmece · sorular', () => {
  it('her gün üç soru; aynı gün aynı, ertesi gün farklı', () => {
    const a = gununSorulari('2026-11-25', 'bes', hepsi, [], []);
    expect(a).toHaveLength(3);
    expect(gununSorulari('2026-11-25', 'bes', hepsi, [], [])).toEqual(a);
    const gunler = ['2026-11-26', '2026-11-27', '2026-11-28'].map((g) => JSON.stringify(gununSorulari(g, 'bes', hepsi, [], [])));
    expect(gunler.some((g) => g !== JSON.stringify(a))).toBe(true);
  });
  it('yalnız öğrenilen konulardan: şekil ve ölçü öğrenilmeden yalnız sayı soruları; öğrenilince üç ayrı tür', () => {
    for (let g = 1; g <= 20; g++) {
      const gun = '2026-12-' + String(g).padStart(2, '0');
      expect(gununSorulari(gun, 'dort', { sekil: false, olcu: false }, [], []).every((s) => s.tur === 'say' || s.tur === 'siradaki')).toBe(true);
      expect(new Set(gununSorulari(gun, 'dort', hepsi, [], []).map((s) => s.tur)).size).toBe(3);
    }
  });
  it('cevaplar yaşın aralığında, seçeneklerde doğru cevap bir kez ve üç seçenek', () => {
    for (const yol of ['minik', 'dort', 'bes'] as const)
      for (let g = 1; g <= 28; g++) {
        for (const s of gununSorulari('2027-02-' + String(g).padStart(2, '0'), yol, hepsi, [], []) as Soru[]) {
          if (s.tur === 'say' || s.tur === 'siradaki') {
            expect(s.cevap).toBeGreaterThanOrEqual(1);
            expect(s.cevap).toBeLessThanOrEqual(UST[yol]);
            expect(s.secenekler.filter((x) => x === s.cevap)).toHaveLength(1);
            expect(new Set(s.secenekler).size).toBe(s.secenekler.length);
            expect(s.secenekler.every((x) => x >= 1 && x <= UST[yol])).toBe(true);
          }
          if (s.tur === 'siradaki') expect(s.cevap).toBe(s.once + 1);
          if (s.tur === 'sekil') { expect(s.secenekler).toContain(s.cevap); expect(s.secenekler).toHaveLength(3); if (yol === 'minik') expect(s.secenekler).not.toContain('dikdortgen'); }
          if (s.tur === 'cok') { expect(Math.abs(s.sol - s.sag)).toBeGreaterThanOrEqual(2); expect(s.cevap).toBe(s.sol > s.sag ? 'sol' : 'sag'); expect(Math.max(s.sol, s.sag)).toBeLessThanOrEqual(UST[yol]); }
        }
      }
  });
  it('akıllı tekrar: zorlanılan sayı ve şekil daha sık sorulur', () => {
    let sayiZor = 0, sayiNormal = 0, sekilZor = 0;
    for (let g = 1; g <= 30; g++) {
      const gun = '2027-03-' + String(g).padStart(2, '0');
      const zor = gununSorulari(gun, 'bes', hepsi, [7], [{ alan: 'sekil', konu: 'ucgen' }]);
      const normal = gununSorulari(gun, 'bes', hepsi, [], []);
      const yedi = (l: Soru[]) => l.filter((s) => (s.tur === 'say' || s.tur === 'siradaki') && s.cevap === 7).length;
      sayiZor += yedi(zor); sayiNormal += yedi(normal);
      sekilZor += zor.filter((s) => s.tur === 'sekil' && s.cevap === 'ucgen').length + 0;
      for (const s of zor) if (s.tur === 'sekil') expect(s.cevap).toBe('ucgen');
    }
    expect(sayiZor).toBeGreaterThan(sayiNormal * 2);
    expect(sekilZor).toBeGreaterThan(0);
  });
});

describe('Günlük Bilmece · seri ve rozet', () => {
  it('art arda günler seri sayar; bir gün atlanınca seri 1\'den başlar; aynı gün iki kez saymaz', () => {
    let k = bosKayit();
    k = bilmeceBitti(k, '2026-11-25').kayit;
    expect(k.seri).toBe(1);
    expect(bilmeceBitti(k, '2026-11-25').kayit).toBe(k);
    k = bilmeceBitti(k, '2026-11-26').kayit;
    expect(k.seri).toBe(2);
    expect(guncelSeri(k, '2026-11-27')).toBe(2);
    expect(guncelSeri(k, '2026-11-28')).toBe(0);
    k = bilmeceBitti(k, '2026-11-28').kayit;
    expect(k.seri).toBe(1);
    expect(k.enUzun).toBe(2);
    expect(k.toplam).toBe(3);
    expect(bugunCozuldu(k, '2026-11-28')).toBe(true);
  });
  it('3, 7, 14 ve 30 günde rozet, her biri bir kez', () => {
    let k = bosKayit();
    const kazanilan: number[] = [];
    for (let i = 0; i < 31; i++) {
      const gun = gunAnahtari(new Date(2026, 11, 1 + i));
      const s = bilmeceBitti(k, gun);
      k = s.kayit;
      if (s.yeniRozet) kazanilan.push(s.yeniRozet);
    }
    expect(kazanilan).toEqual([...ROZETLER]);
    expect(k.rozetler).toEqual([...ROZETLER]);
  });
  it('ay ve yıl dönümünde seri sürer (31 Aralık → 1 Ocak)', () => {
    expect(gunFarki('2026-12-31', '2027-01-01')).toBe(1);
    const k = bilmeceBitti(bilmeceBitti(bosKayit(), '2026-12-31').kayit, '2027-01-01').kayit;
    expect(k.seri).toBe(2);
  });
  it('bozuk kayıt temizlenir', () => {
    expect(kayitTemiz({ son: 'dün', seri: -3, rozetler: [5, 7] })).toEqual({ seri: 0, enUzun: 0, toplam: 0, rozetler: [7] });
  });
});

describe('Günlük Bilmece · trende sevinç', () => {
  it('bilmece bitince günün sayısı (1–10) trende bir kez sevinir', () => {
    const gun = '2026-11-25';
    expect(gununSayisi(gun)).toBeGreaterThanOrEqual(1);
    expect(gununSayisi(gun)).toBeLessThanOrEqual(10);
    expect(gununSayisi('2026-11-26')).toBe((gununSayisi(gun) % 10) + 1);
    const k = bilmeceBitti(bosKayit(), gun).kayit;
    expect(trendeKutlanacak(k, gun)).toBe(true);
    expect(trendeKutlanacak({ ...k, trende: gun }, gun)).toBe(false);
    expect(trendeKutlanacak(bosKayit(), gun)).toBe(false);
  });
});
