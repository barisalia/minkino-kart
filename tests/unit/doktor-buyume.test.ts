// Minik Doktor · büyüyen bekleme odası (doktor/src/klinik/esyalar.ts): yıldız eşikleri, çizimi gelmemiş eşyanın sayılmaması,
// sıradaki eşyanın yıldız ilerlemesi, kayıt ve yerleşim.
import { describe, expect, it } from 'vitest';
import {
  BUYUME_DOSYALAR, BUYUME_EFEKTLERI, BUYUME_SOZLERI, BUYUME_TUVAL, CANTA_ODA, ESIKLER, ESYA, ESYALAR, ESYA_ADLARI, ESYA_DOSYALAR, buyumeOku, buyumeYaz, esyaKareleri, esyaKatmani, gordu,
  gosteriKaresi, gosteriSuresi, kazanilanlar, siradaki, yeniGelenler, yildizEkle, dokunulanEsya, gorunenKutu,
} from '../../doktor/src/klinik/esyalar';
import { KOLTUKLAR, KAPI, hastaKutusu, dokunmaKutusu } from '../../doktor/src/klinik/veri';
import { SAHNE } from '../../doktor/src/vaka/veri';

const hepsi = [...ESYA_ADLARI];

describe('komşu eşyalarda dokunuş', () => {
  const odada = ESYALAR.map(e => e.ad);
  it('hiçbir eşyanın çizimi öbürünün üstüne binmez (bayrak panonun önünden geçer)', () => {
    const K = ESYALAR.filter(e => e.ad !== 'bayrak').map(e => ({ ad: e.ad, k: gorunenKutu(e) }));
    for (const a of K) for (const b of K) if (a.ad < b.ad && !(a.ad === 'pencere' && b.ad === 'saksi')) { // saksı pencerenin eşiğinde durur
      const g = Math.min(a.k.sol + a.k.g, b.k.sol + b.k.g) - Math.max(a.k.sol, b.k.sol), y = Math.min(a.k.ust + a.k.y, b.k.ust + b.k.y) - Math.max(a.k.ust, b.k.ust);
      expect(g > 8 && y > 8, `${a.ad} · ${b.ad}`).toBe(false);
    }
  });
  it('pencerenin her yerine dokununca pencere yanıt verir; lamba ve bayrak kendi çizimlerinde', () => {
    const p = gorunenKutu(ESYA.pencere), l = gorunenKutu(ESYA.lamba), orta = p.sol + p.g / 2;
    for (const y of [p.ust + 4, p.ust + p.y / 2, p.ust + p.y - 4]) for (const v of ['lamba', 'bayrak', 'pencere'] as const) expect(dokunulanEsya({ x: orta, y }, v, odada)).toBe('pencere');
    expect(dokunulanEsya({ x: l.sol + 10, y: l.ust + l.y - 10 }, 'lamba', odada)).toBe('lamba');
    expect(dokunulanEsya({ x: orta, y: p.ust + p.y / 2 }, 'lamba', ['lamba'])).toBe('lamba');
  });
});

describe('büyüyen oda · eşikler', () => {
  it('on iki eşya, her birine bir eşik; eşikler artar', () => {
    expect(ESYALAR).toHaveLength(12);
    expect(ESIKLER).toHaveLength(12);
    for (let i = 1; i < ESIKLER.length; i++) expect(ESIKLER[i]).toBeGreaterThan(ESIKLER[i - 1]);
    expect(ESIKLER[0]).toBe(1);
  });
  it('on vakanın ilk turu sekiz eşya getirir, kalanlar tekrarla gelir', () => {
    expect(kazanilanlar(0, hepsi)).toEqual([]);
    expect(kazanilanlar(1, hepsi)).toEqual(['zurafa']);
    expect(kazanilanlar(10, hepsi)).toHaveLength(8);
    expect(kazanilanlar(20, hepsi)).toEqual(hepsi);
    expect(kazanilanlar(999, hepsi)).toEqual(hepsi);
  });
  it('çizimi gelmemiş eşya sayılmaz: eşikler hazır olanlara sırayla uygulanır', () => {
    const hazir = ['pencere', 'kuzu', 'saat'] as const;
    expect(kazanilanlar(1, hazir)).toEqual(['pencere']);
    expect(kazanilanlar(2, hazir)).toEqual(['pencere', 'kuzu']);
    expect(kazanilanlar(50, hazir)).toEqual(['pencere', 'kuzu', 'saat']);
    expect(kazanilanlar(50, [])).toEqual([]);
  });
  it('sıradaki eşya ve yıldız yuvaları', () => {
    expect(siradaki(0, hepsi)).toEqual({ ad: 'zurafa', gereken: 1, eldeki: 0 });
    expect(siradaki(6, hepsi)).toEqual({ ad: 'saksi', gereken: 2, eldeki: 0 });
    expect(siradaki(7, hepsi)).toEqual({ ad: 'saksi', gereken: 2, eldeki: 1 });
    expect(siradaki(18, hepsi)).toEqual({ ad: 'oyuncak', gereken: 3, eldeki: 1 });
    expect(siradaki(20, hepsi)).toBeNull();
    expect(siradaki(5, ['pencere'])).toBeNull();
    expect(siradaki(0, [])).toBeNull();
    // yuva sayısı en çok üç: gölgenin altına sığar
    for (let y = 0; y < 20; y++) expect(siradaki(y, hepsi)!.gereken).toBeLessThanOrEqual(3);
  });
  it('yeni gelenler: kazanılıp görülmemiş olanlar, sırasıyla', () => {
    expect(yeniGelenler(['zurafa', 'pencere', 'bayrak'], ['pencere'])).toEqual(['zurafa', 'bayrak']);
    expect(yeniGelenler([], ['zurafa'])).toEqual([]);
  });
});

describe('büyüyen oda · kayıt', () => {
  it('boş ya da bozuk kayıt sıfır; 1.2 öncesi oyuncu iyileştirdiği vaka kadar yıldızla başlar', () => {
    expect(buyumeOku(null, 0)).toEqual({ s: 1, yildiz: 0, gorulen: [] });
    expect(buyumeOku('{bozuk', 3)).toEqual({ s: 1, yildiz: 3, gorulen: [] });
    expect(buyumeOku(JSON.stringify({ yildiz: 2 }), 5).yildiz).toBe(5);
    expect(buyumeOku(JSON.stringify({ yildiz: 9 }), 5).yildiz).toBe(9);
    expect(buyumeOku(JSON.stringify({ yildiz: -4.5 }), 0).yildiz).toBe(0);
    expect(buyumeOku(JSON.stringify({ yildiz: 'cok' }), 1).yildiz).toBe(1);
  });
  it('görülenler yalnız bilinen eşyalar, bir kez', () => {
    expect(buyumeOku(JSON.stringify({ yildiz: 4, gorulen: ['zurafa', 'ejderha', 'zurafa', 7, 'kuzu'] }), 0).gorulen).toEqual(['zurafa', 'kuzu']);
  });
  it('yaz ve oku aynı; yıldız ekleme ve görme saf', () => {
    const k = gordu(gordu(yildizEkle(yildizEkle(buyumeOku(null, 0)), 2), 'zurafa'), 'zurafa');
    expect(k).toEqual({ s: 1, yildiz: 3, gorulen: ['zurafa'] });
    expect(buyumeOku(buyumeYaz(k), 0)).toEqual(k);
  });
});

describe('büyüyen oda · yerleşim ve kareler', () => {
  it('her eşya telefonda görünen alanda (x 170–1880) ve sahnenin içinde', () => {
    for (const e of ESYALAR) {
      expect(e.kutu.sol).toBeGreaterThanOrEqual(170);
      expect(e.kutu.sol + e.kutu.g).toBeLessThanOrEqual(1880);
      expect(e.kutu.ust).toBeGreaterThanOrEqual(0);
      expect(e.kutu.ust + e.kutu.y).toBeLessThanOrEqual(SAHNE.y);
    }
  });
  it('kapıya giden yol boş kalır (zemindeki eşyalar)', () => {
    const yol = { sol: KAPI.sol, ust: 600, g: KAPI.g, y: 120 };
    for (const e of ESYALAR.filter(x => x.zemin)) {
      const ust = !(e.kutu.sol + e.kutu.g <= yol.sol || e.kutu.sol >= yol.sol + yol.g || e.kutu.ust + e.kutu.y <= yol.ust || e.kutu.ust >= yol.ust + yol.y);
      expect(ust, e.ad).toBe(false);
    }
  });
  it('zemindeki eşya hastaların dokunma kutularının altında kalmaz (en çok %35 örtüşme)', () => {
    // resim sehpası Mino'nun kuyruğu ile kapı arasında durur; kutular örtüşse de çizimler örtüşmez, kimin dokunulduğunu piksel maskesi seçer
    for (const e of ESYALAR.filter(x => x.zemin && x.ad !== 'sovale')) for (const k of Object.values(KOLTUKLAR)) {
      const d = dokunmaKutusu(k);
      const g = Math.max(0, Math.min(e.kutu.sol + e.kutu.g, d.sol + d.g) - Math.max(e.kutu.sol, d.sol)), y = Math.max(0, Math.min(e.kutu.ust + e.kutu.y, d.ust + d.y) - Math.max(e.kutu.ust, d.ust));
      expect((g * y) / (e.kutu.g * e.kutu.y), e.ad).toBeLessThanOrEqual(0.35);
    }
    expect(hastaKutusu(KOLTUKLAR.lokum).g).toBeGreaterThan(0);
  });
  it('kare adları ve gösteri: her gösteri durgunla biter, kareler sınırda', () => {
    expect(ESYA_DOSYALAR).toHaveLength(ESYALAR.reduce((t, e) => t + e.kare, 0));
    expect(new Set(ESYA_DOSYALAR).size).toBe(ESYA_DOSYALAR.length);
    expect(esyaKareleri('kuzu')).toEqual(['esya-kuzu-0', 'esya-kuzu-1', 'esya-kuzu-2', 'esya-kuzu-3']);
    for (const e of ESYALAR) {
      expect(e.gosteri.at(-1), e.ad).toBe(0);
      for (const i of e.gosteri) { expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(e.kare); }
      expect(new Set(e.gosteri).size, e.ad).toBe(e.kare);                 // her kare gösteride kullanılır
      expect(gosteriSuresi(e)).toBeGreaterThanOrEqual(600);               // 1 sn kuralı: gösteri kısa ama görünür
      expect(gosteriSuresi(e)).toBeLessThanOrEqual(1600);
    }
    const z = ESYA.zurafa;
    expect(gosteriKaresi(z, 0)).toBe(z.gosteri[0]);
    expect(gosteriKaresi(z, z.ms * 2 + 1)).toBe(z.gosteri[2]);
    expect(gosteriKaresi(z, gosteriSuresi(z))).toBeNull();
  });
  it('derinlik: zemindekiler alt kenarına göre, duvardakiler en arkada', () => {
    expect(esyaKatmani(ESYA.zurafa)).toBe(3);
    expect(esyaKatmani(ESYA.ihlamur)).toBe(ESYA.ihlamur.kutu.ust + ESYA.ihlamur.kutu.y);
  });
  it('dev çanta telefonda görünür; sözler ve efektler tanımlı', () => {
    expect(CANTA_ODA.kutu.sol).toBeGreaterThanOrEqual(170);
    expect(CANTA_ODA.kareler).toEqual(['canta-oda-0', 'canta-oda-1']);
    expect(BUYUME_EFEKTLERI).toContain('es-geldi');
    expect(new Set(BUYUME_EFEKTLERI).size).toBe(13);
    for (const s of Object.values(BUYUME_SOZLERI)) expect(s).not.toMatch(/\d/);
  });
});

describe('büyüyen oda · bağlama listesi', () => {
  it('53 çizim ve özgün kaynak tuvalleri', () => {
    expect(BUYUME_DOSYALAR).toHaveLength(53);
    for (const ad of BUYUME_DOSYALAR) expect(BUYUME_TUVAL[ad], ad).toBeDefined();
    for (const ad of esyaKareleri('kuzu')) expect(BUYUME_TUVAL[ad]).toEqual([205, 180]);
    expect(BUYUME_TUVAL['esya-zurafa-2']).toEqual([ESYA.zurafa.kutu.g, ESYA.zurafa.kutu.y]);
  });
});
