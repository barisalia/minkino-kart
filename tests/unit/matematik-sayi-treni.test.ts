import { describe, expect, it } from 'vitest';
import { KOSELER, binenSayisi, istasyonDurumu, siradakineKalan, turlar, yeniBinenler, yeniOyunVar } from '../../matematik/src/sayi-treni';

// Matematik · Sayı Treni (1.2 ana ekranı): ödül döngüsü, sayıların trene binmesi.
describe('Sayı Treni · ödül döngüsü', () => {
  it('başta yalnız 1 trende; yol bitince 10 sayının hepsi', () => {
    expect(binenSayisi(0, 54)).toBe(1);
    expect(binenSayisi(54, 54)).toBe(10);
    expect(binenSayisi(80, 54)).toBe(10);
  });
  it('sayılar yol boyunca eşit aralıkla, sırayla biner (geri gitmez, atlamaz)', () => {
    let once = 1;
    for (let b = 0; b <= 54; b++) {
      const n = binenSayisi(b, 54);
      expect(n === once || n === once + 1, 'tur ' + b).toBe(true);
      once = n;
    }
    // 54 turda dokuz biniş: her biri 6 turda bir
    expect([6, 12, 18, 54].map((b) => binenSayisi(b, 54))).toEqual([2, 3, 4, 10]);
  });
  it('sıradaki sayıya kalan tur doğru; 10 bindiyse 0', () => {
    expect(siradakineKalan(0, 54)).toBe(6);
    expect(siradakineKalan(5, 54)).toBe(1);
    expect(siradakineKalan(6, 54)).toBe(6);
    expect(siradakineKalan(54, 54)).toBe(0);
  });
  it('turlar: bitirilen oyuncak sonuna kadar sayılır, yarım olan adımı kadar', () => {
    const d = { sayi: { adim: 3, sonu: 12, hatira: false }, sekil: { adim: 0, sonu: 11, hatira: true }, olcu: { adim: 0, sonu: 9, hatira: false }, fener: { adim: 20, sonu: 10, hatira: false } };
    expect(turlar(d)).toEqual({ biten: 3 + 11 + 0 + 10, toplam: 42 });
  });
  it('istasyon ilk turdan sonra kurulur, oyuncak bitince tamam', () => {
    expect(istasyonDurumu({ adim: 0, sonu: 10, hatira: false })).toBe('kurulmamis');
    expect(istasyonDurumu({ adim: 2, sonu: 10, hatira: false })).toBe('kuruluyor');
    expect(istasyonDurumu({ adim: 0, sonu: 10, hatira: true })).toBe('tamam');
  });
  it('yeni binenler son görülenden sonrası; ilk gelişte 1 zaten trende', () => {
    expect(yeniBinenler(0, 1)).toEqual([]);
    expect(yeniBinenler(1, 3)).toEqual([2, 3]);
    expect(yeniBinenler(5, 5)).toEqual([]);
  });
});

// Yönetici 25 Kasım (menüye açma şartı 4–5): tezgâhta oynamış çocuğun ilerlemesi trende kaybolmaz. Tren, tezgâhın kullandığı
// aynı kayıttan (her oyuncağın adim ve hatira bilgisi) okur; yıldızlar tamam istasyonlara, açılmış oyunlar kurulu istasyonlara,
// bitirilen turlar trendeki sayılara, "Yeni" rozeti istasyon parıltısına karşılık gelir.
describe('Sayı Treni · eski tezgâh kaydından geçiş', () => {
  // Tezgâhın kaydı (minkino-matematik-<yol>-<köşe>): adim, hatira. sonu yaş yolundaki tur sayısı.
  const eski = {
    sayi: { adim: 12, sonu: 12, hatira: true }, // yıldızlı (bitmiş)
    sekil: { adim: 4, sonu: 10, hatira: false }, // açılmış, yarıda
    olcu: { adim: 0, sonu: 8, hatira: false }, // hiç açılmamış
    fener: { adim: 3, sonu: 9, hatira: true }, // bitmiş, sonra yeni turlar eklenmiş ("Yeni" rozeti)
  } as const;
  const tezgahYildizi = (k: keyof typeof eski) => eski[k].hatira;
  const tezgahYeni = (k: keyof typeof eski) => eski[k].hatira && eski[k].adim > 0 && eski[k].adim < eski[k].sonu;

  it('yıldızlı oyuncak tamam (bayraklı), açılmış oyuncak kurulu, hiç açılmamış iskele', () => {
    for (const k of KOSELER) {
      const d = istasyonDurumu(eski[k]);
      if (tezgahYildizi(k)) expect(d).toBe('tamam');
      else if (eski[k].adim > 0) expect(d).toBe('kuruluyor');
      else expect(d).toBe('kurulmamis');
    }
  });
  it('tezgâhtaki "Yeni" rozeti trende o istasyonun parıltısı; yalnız orada', () => {
    for (const k of KOSELER) expect(yeniOyunVar(eski[k])).toBe(tezgahYeni(k));
    expect(KOSELER.filter((k) => yeniOyunVar(eski[k]))).toEqual(['fener']);
  });
  it('bitirilen turlar trendeki sayılara döner: hiç oynamamış 1, yarıda olan arada, hepsini bitiren 10', () => {
    const { biten, toplam } = turlar(eski);
    expect(biten).toBe(12 + 4 + 0 + 9);
    expect(binenSayisi(biten, toplam)).toBe(1 + Math.floor((9 * biten) / toplam));
    const hic = turlar({ sayi: { adim: 0, sonu: 12, hatira: false }, sekil: { adim: 0, sonu: 10, hatira: false }, olcu: { adim: 0, sonu: 8, hatira: false }, fener: { adim: 0, sonu: 9, hatira: false } });
    expect(binenSayisi(hic.biten, hic.toplam)).toBe(1);
    const hepsi = turlar({ sayi: { adim: 0, sonu: 12, hatira: true }, sekil: { adim: 0, sonu: 10, hatira: true }, olcu: { adim: 0, sonu: 8, hatira: true }, fener: { adim: 0, sonu: 9, hatira: true } });
    expect(binenSayisi(hepsi.biten, hepsi.toplam)).toBe(10);
  });
  it('trene ilk gelişte (görülen kaydı yok) kazanılmış bütün sayılar bir kez biner, ikinci gelişte yinelenmez', () => {
    const { biten, toplam } = turlar(eski);
    const binen = binenSayisi(biten, toplam);
    expect(yeniBinenler(1, binen)).toEqual(Array.from({ length: binen - 1 }, (_, i) => i + 2));
    expect(yeniBinenler(binen, binen)).toEqual([]);
  });
});
