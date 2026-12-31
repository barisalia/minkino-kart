import { describe, expect, it } from 'vitest';
import { ALBUM_CIZIMLERI, CIKARTMA_SAYISI, SAYFA_EN_COK, albumDurumu, albumGoruldu, albumKaydiTemiz, sayfaDolulugu, trendekiSusler } from '../../matematik/src/album';
import { EK_TURLAR, SIRALAR } from '../../matematik/src/tur-sirasi';
import type { Kose, OyuncakDurumu } from '../../matematik/src/sayi-treni';

// Matematik · Ödül albümü (matematik/src/album.ts): çıkartmalar bugünkü ilerlemeden türer (eski tezgâh ilerlemesi taşınır).
const o = (adim: number, sonu: number, hatira = false): OyuncakDurumu => ({ adim, sonu, hatira });
const bos = (): Record<Kose, OyuncakDurumu> => ({ sayi: o(0, 10), sekil: o(0, 10), olcu: o(0, 6), fener: o(0, 6) });

describe('Matematik · ödül albümü', () => {
  it('sayfa yuvaları her yaş yolunun en uzun sırasını taşır; toplam ~60 çıkartma', () => {
    for (const y of ['minik', 'dort', 'bes'] as const) for (const k of ['sayi', 'sekil', 'olcu', 'fener'] as const)
      expect(SIRALAR[y][k].length + EK_TURLAR[y][k].length, y + k).toBeLessThanOrEqual(SAYFA_EN_COK[k]);
    expect(CIKARTMA_SAYISI).toBe(58);
    expect(ALBUM_CIZIMLERI.filter((a) => a.startsWith('cikartma-'))).toHaveLength(58);
  });
  it('her bitirilen tur bir çıkartma; hatıra alınmış oyuncağın sayfası tam (yeniden oynarken adım sıfırlansa da)', () => {
    expect(sayfaDolulugu(o(0, 10))).toEqual({ dolu: 0, yuva: 10, tam: false });
    expect(sayfaDolulugu(o(4, 10))).toEqual({ dolu: 4, yuva: 10, tam: false });
    expect(sayfaDolulugu(o(0, 10, true))).toEqual({ dolu: 10, yuva: 10, tam: true });
    expect(sayfaDolulugu(o(3, 12, true)).tam).toBe(true);
  });
  it('taşıma: albüm kaydı yokken eski ilerlemenin bütün çıkartmaları bir kez yeni yapışır, süsü bir kez gelir', () => {
    const d = { ...bos(), sayi: o(0, 10, true), sekil: o(3, 10) };
    const ilk = albumDurumu(d, albumKaydiTemiz(null));
    expect(ilk.toplam).toBe(13);
    expect(ilk.sayfalar.sayi.yeni).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(ilk.sayfalar.sekil.yeni).toEqual([0, 1, 2]);
    expect(ilk.sayfalar.sayi.susYeni).toBe(true);
    expect(trendekiSusler(ilk)).toEqual(['bayrak']);
    const kayit = albumKaydiTemiz(JSON.parse(JSON.stringify(albumGoruldu(ilk))));
    const sonra = albumDurumu(d, kayit);
    expect(sonra.yeniToplam).toBe(0);
    expect(sonra.sayfalar.sayi.susYeni).toBe(false);
    expect(trendekiSusler(sonra)).toEqual(['bayrak']);
    // Bir tur daha: yalnız o çıkartma yeni.
    const bir = albumDurumu({ ...d, sekil: o(4, 10) }, kayit);
    expect(bir.sayfalar.sekil.yeni).toEqual([3]);
    expect(bir.yeniToplam).toBe(1);
  });
  it('bozuk kayıt temizlenir; görülen dolu sayıdan büyükse (yaş yolu kısaldı) yeni çıkartma yok', () => {
    expect(albumKaydiTemiz({ gorulen: { sayi: -3, sekil: 'x' }, susGorulen: { olcu: 1 } })).toEqual({ gorulen: {}, susGorulen: {} });
    const d = albumDurumu({ ...bos(), sayi: o(5, 8) }, { gorulen: { sayi: 9 }, susGorulen: {} });
    expect(d.sayfalar.sayi.yeni).toEqual([]);
  });
  it('dört sayfa dolunca dört süs: bayrak, balon, ışık, vagon boyası', () => {
    const d = albumDurumu({ sayi: o(0, 10, true), sekil: o(0, 10, true), olcu: o(0, 6, true), fener: o(0, 6, true) }, albumKaydiTemiz({}));
    expect(trendekiSusler(d)).toEqual(['bayrak', 'balon', 'isik', 'boya']);
  });
});
