// 1.1'deki kayıtlar (sürüm 3): 14 Aralık'ta bazı turlar sıradan çıktı. Çocuk aynı turda kalmalı, bitmemiş oyuncak bitmiş görünmemeli.
import { beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('../../matematik/src/ek-turlar', () => ({ ekAcik: () => true }));
import { KALKAN_YERLER, KAYIT_SURUMU, EK_TURLAR, etkinSira, type Kose, type Yol } from '../../matematik/src/tur-sirasi';
import { kayitOneki, oyuncakBittiMi, oyuncakKaydiCoz } from '../../matematik/src/veli-ozet';

/** 1.1'in (commit 17b09851c) eski turları; ek turlar değişmedi. */
const ESKI: Record<'minik' | 'dort', Record<Kose, number[]>> = {
  minik: { sayi: [0, 2, 16, 4, 1, 17, 8, 5], sekil: [0, 2, 1, 4, 3, 6, 5, 15], olcu: [0, 3, 2, 4, 9, 7], fener: [3, 0, 10, 3, 4, 10] },
  dort: { sayi: [1, 2, 16, 3, 4, 8, 6, 7, 5, 12], sekil: [0, 2, 1, 4, 3, 6, 5, 8, 7, 15], olcu: [0, 3, 2, 8, 6, 7], fener: [3, 4, 10, 7, 8, 14] },
};
const eskiSira = (yol: 'minik' | 'dort', k: Kose) => {
  const e = ESKI[yol][k], ek = EK_TURLAR[yol][k];
  return k === 'sekil' ? [...e.slice(0, -1), ...ek, e.at(-1)!] : [...e, ...ek];
};
const kayit = (adim: number, ek = {}) => JSON.stringify({ adim, yer: 3, secimler: [1, 2], hatira: false, surum: 3, esSayimi: { tur: adim, sayilan: [1] }, ...ek });
const depo = new Map<string, string>();
beforeEach(() => {
  depo.clear();
  vi.stubGlobal('localStorage', { getItem: (a: string) => depo.get(a) ?? null, setItem: (a: string, b: string) => void depo.set(a, b), removeItem: (a: string) => void depo.delete(a) });
  vi.resetModules();
});

describe('Matematik · sürüm 3 kaydı yeni sırada', () => {
  for (const [yol, yas] of [['minik', 3], ['dort', 4]] as [('minik' | 'dort'), number][])
    for (const k of ['sayi', 'sekil', 'olcu', 'fener'] as Kose[])
      it(yol + ' · ' + k + ': aynı turdan ya da kalkan turun ardından sürer; veli sayfası aynı yeri gösterir', async () => {
        const eski = eskiSira(yol, k), yeni = etkinSira(yol as Yol, k);
        for (let a = 0; a <= eski.length; a++) {
          depo.clear();
          depo.set('minkino-matematik-1-yas-aktarildi', '1');
          depo.set(kayitOneki(yol) + k, kayit(a, { hatira: a === eski.length }));
          vi.resetModules();
          vi.doMock('../../src/engine/menu-yas', () => ({ menuYasiOku: () => yas }));
          const { durum } = await import('../../matematik/src/kayit');
          const d = durum[k];
          // Kalan işler: eski sırada kalan turlar, çıkanlar düşülmüş hâlde (hiçbir tur atlanmaz, yinelenmez).
          const kalkan = KALKAN_YERLER[yol][k] ?? [];
          expect(yeni.slice(d.adim), 'adım ' + a).toEqual(eski.filter((_, i) => i >= a && !kalkan.includes(i)));
          expect(d.hatira, 'adım ' + a).toBe(a === eski.length);
          expect([d.yer, d.secimler, d.surum, d.esSayimi]).toEqual([0, [], KAYIT_SURUMU, undefined]);
          const v = oyuncakKaydiCoz(kayit(a, { hatira: a === eski.length }), yol, k);
          expect(v.adim, 'veli ' + a).toBe(d.adim);
          expect(oyuncakBittiMi(k, v, yeni.length)).toBe(a === eski.length);
          // Yeni biçimde yazıldı: ikinci açılışta yeniden kaymaz.
          expect(JSON.parse(depo.get(kayitOneki(yol) + k)!)).toMatchObject({ adim: d.adim, surum: KAYIT_SURUMU });
        }
      });
});
