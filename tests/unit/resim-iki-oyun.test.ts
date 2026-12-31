import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANA_BOYALAR, karisimBul, type KarisimId } from '../../resim/src/boya-karistir/renkler';
import { ayniIlerle, ayniSur, bosAyni, bosMasa, ESKI, KAGITLAR, kaydet, KAYIT, masaOyna, oku, ORNEKLER, ornekRenkleri, tarif, tarifIpucu, type Masa } from '../../resim/src/iki-oyun';

const firca = (m: Masa) => karisimBul(m.firca)?.id;
const yap = (m: Masa, ...l: string[]) => { for (const a of l) masaOyna(m, a); return firca(m); };

describe('Resim masası', () => {
  it('kavanoz fırçayı hemen doldurur, karıştırmak isteğe bağlıdır', () => {
    const m = bosMasa();
    for (const b of ANA_BOYALAR) expect(yap(m, b)).toBe(b);
    expect(yap(bosMasa(), 'kirmizi', 'sari')).toBe('sari');
    expect(yap(bosMasa(), 'kirmizi', 'sari', 'karistir')).toBe('turuncu');
  });
  it('kâğıda sürdükten sonra eski damla yeni renge karışmaz', () => {
    const m = bosMasa();
    yap(m, 'kirmizi'); m.taze = true;
    expect(yap(m, 'sari', 'karistir')).toBe('sari');
    m.taze = true;
    expect(yap(m, 'sari', 'mavi', 'karistir')).toBe('yesil');
  });
  it('hiçbir sırada tıkanmaz: üç damladan sonra kâse baştan başlar', () => {
    const m = bosMasa();
    yap(m, 'kirmizi', 'sari', 'mavi');
    expect(m.kase).toHaveLength(3);
    expect(yap(m, 'beyaz')).toBe('beyaz');
    expect(m.kase).toEqual(['beyaz']);
  });
  it('yalnız karışımlar çanağa girer, aynısı iki kez girmez, beşincisi en eskinin yerine geçer', () => {
    const m = bosMasa();
    yap(m, 'mavi', 'karistir'); expect(m.canaklar).toEqual([]);
    for (const [a, b] of [['kirmizi', 'sari'], ['sari', 'kirmizi'], ['sari', 'mavi'], ['kirmizi', 'mavi'], ['kirmizi', 'beyaz'], ['mavi', 'beyaz']]) { m.taze = true; yap(m, a, b, 'karistir'); }
    expect(m.canaklar.map(c => karisimBul(c)!.id)).toEqual(['gok_mavisi', 'yesil', 'mor', 'pembe']);
    expect(yap(m, 'canak1')).toBe('yesil');
    expect(masaOyna(m, 'yika')).toBe('degisti');
    expect(m.firca).toEqual([]);
    expect(masaOyna(m, 'yika')).toBe('bos');
    expect(m.canaklar).toHaveLength(4);
  });
});

describe('Örnekler', () => {
  const canli: Record<string, string[]> = { kelebek: ['solUst', 'ust', 'solAlt', 'alt', 'govde'], bulut: ['ust', 'alt'], kurbaga: ['sirt', 'bacak', 'karin'], salyangoz: ['kabuk', 'iz', 'bas'] };
  it('her örneğin adları kendi boyama kalıbında vardır, beyaz istenmez, iki tur ayrıdır', () => {
    for (const ad of ORNEKLER) for (const buyuk of [false, true]) {
      const yerler = canli[ad] ?? Object.keys(JSON.parse(readFileSync(`assets/resim/boya-karistir/bahce/${ad}.json`, 'utf8')));
      for (const tur of [0, 1]) {
        const h = ornekRenkleri(ad, buyuk, tur);
        for (const [yer, id] of Object.entries(h)) {
          expect(yerler, ad).toContain(yer);
          expect(id).not.toBe('beyaz');
          if (!buyuk) expect(tarif(id).length, ad + id).toBeLessThanOrEqual(2);
        }
      }
      expect(ornekRenkleri(ad, buyuk, 0)).not.toEqual(ornekRenkleri(ad, buyuk, 1));
      expect(KAGITLAR).toContain(ad);
    }
  });
  it('ipucunu izleyen her çocuk, masanın her hâlinden istenen renge ulaşır', () => {
    const renkler = new Set<KarisimId>(ORNEKLER.flatMap(a => [0, 1].flatMap(t => [false, true].flatMap(b => Object.values(ornekRenkleri(a, b, t))))));
    for (const id of renkler) for (const once of [[], ['mavi'], ['kirmizi', 'beyaz'], ['sari', 'sari', 'mavi'], ['kirmizi', 'sari', 'karistir']]) for (const taze of [false, true]) {
      const m = bosMasa(); yap(m, ...once); m.taze = taze;
      for (let i = 0; i < 8 && tarifIpucu(m, id); i++) expect(masaOyna(m, tarifIpucu(m, id))).toBe('degisti');
      expect(firca(m), id + once).toBe(id);
    }
  });
});

describe('Aynısını Yap', () => {
  it('yanlış renk sürülebilir, kayda girmez; sıra serbesttir; doğruyla biter', () => {
    const a = bosAyni(), h = ornekRenkleri('kelebek', false, 0);
    expect(ayniSur(a, false, 'ust', 'mavi')).toBe('yanlis');
    expect(ayniSur(a, false, 'ust', 'sari')).toBe('yanlis');
    expect([a.hata, a.yer, a.boya]).toEqual([2, 'ust', {}]);
    expect(ayniSur(a, false, 'govde', 'kirmizi')).toBe('yanlis');
    expect(a.hata).toBe(1);
    const yerler = Object.keys(h).reverse();
    yerler.forEach((y, i) => expect(ayniSur(a, false, y, h[y])).toBe(i === yerler.length - 1 ? 'bitti' : 'dogru'));
    expect(ayniSur(a, false, 'ust', 'mavi')).toBe('hazir');
  });
  it('örnekte beyaz kalan yer boyanınca da yanlıştır', () => {
    const a = bosAyni(); a.sira = ORNEKLER.indexOf('cicek');
    expect(ayniSur(a, false, 'gok', 'mavi')).toBe('yanlis');
  });
  it('sekiz örnek birer kez gelir, sonra yeni renklerle baştan başlar', () => {
    const a = bosAyni(); a.biten[1] = true;
    const gelen = [];
    for (;;) { gelen.push(ORNEKLER[a.sira]); if (ayniIlerle(a)) break; }
    expect(gelen).toEqual(ORNEKLER.filter(x => x !== 'cicek'));
    expect([a.tur, a.sira, a.biten.some(Boolean)]).toEqual([1, 0, false]);
  });
});

describe('Kayıt', () => {
  const depo = new Map<string, string>();
  beforeEach(() => { depo.clear(); vi.stubGlobal('localStorage', { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => depo.set(k, v) }); });
  afterEach(() => vi.unstubAllGlobals());
  it('eski oyunun kaydı bozulmaz: biten kâğıtlar biter, boş kâğıttaki resim yerinde kalır', () => {
    const eski = JSON.stringify({ tamam: [true, false, true, false], serbest: 'abc' });
    depo.set(ESKI, eski);
    const k = oku(false);
    expect(k.ozgur.serbest).toBe('abc');
    expect(ORNEKLER.filter((_, i) => k.ayni.biten[i])).toEqual(['kelebek', 'cicek', 'kurbaga', 'golet']);
    expect(ORNEKLER[k.ayni.sira]).toBe('bulut');
    kaydet(k);
    expect(depo.get(ESKI)).toBe(eski);
    expect(oku(false)).toEqual(k);
  });
  it('hepsi bitmiş eski kayıt ikinci turdan başlar', () => {
    depo.set(ESKI, JSON.stringify({ tamam: [true, true, true, true], serbest: 'x' }));
    expect(oku(true).ayni).toEqual({ ...bosAyni(), tur: 1 });
  });
  it('yarım boyama geri gelir; yaş değişince yalnız yarım örnek sıfırlanır', () => {
    const k = oku(false);
    k.ozgur.boya.cicek = { '#2': 'turuncu', '#3': 'mavi' }; k.ayni.boya = { ust: 'kirmizi' }; k.ayni.sira = 0;
    kaydet(k);
    expect(oku(false)).toEqual(k);
    const b = oku(true);
    expect(b.ozgur.boya.cicek).toEqual({ '#2': 'turuncu', '#3': 'mavi' });
    expect(b.ayni.boya).toEqual({});
  });
  it('bozuk kayıt oyunu durdurmaz', () => {
    for (const v of ['{"a":', '{}', '5', JSON.stringify({ ...oku(false), masa: { ...bosMasa(), firca: ['yok'] } })]) {
      depo.set(KAYIT, v); expect(oku(false).ayni).toEqual(bosAyni());
    }
  });
});
