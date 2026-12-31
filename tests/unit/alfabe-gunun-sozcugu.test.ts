import { existsSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SURPRIZ_ANAHTARI, doluRafEsyasi, gununSozcugu, gununSozcuguYaz, harfleri, surprizBekliyor, surprizBittiYaz, surprizOku, uygunSozcukler, yuvaSiralari, type SurprizKaydi } from '../../alfabe/src/gunun-sozcugu';
import { RAF_OLCU, SURPRIZ_CIZIMLERI, SURPRIZ_ESYALARI, SURPRIZ_SIRASI, SURPRIZ_YERLERI } from '../../alfabe/src/surpriz-raf-veri';
import { ESYALAR } from '../../alfabe/src/oda-esyalari';

// Günlük sürpriz (alfabe/src/gunun-sozcugu.ts): günün sözcüğü bitirilen harflerden, 20 gün tekrar yok, günde bir.
const S = [
  { id: 'nane', ad: 'nane' }, { id: 'tane', ad: 'tane' }, { id: 'ana', ad: 'ana' }, { id: 'at', ad: 'at' },
  { id: 'kedi', ad: 'kedi' }, { id: 'ip', ad: 'ip' }, { id: 'limonata', ad: 'limonata' }, { id: 'a', ad: 'a' },
];
const BITEN = ['A', 'N', 'E', 'T', 'İ', 'L', 'O', 'M'];
const bos = (): SurprizKaydi => ({ gunler: {}, esyalar: [] });

describe('Günün sözcüğü', () => {
  it('harfler Türkçe büyük harfle (i → İ)', () => {
    expect(harfleri('ip')).toEqual(['İ', 'P']);
    expect(harfleri('ılık')).toEqual(['I', 'L', 'I', 'K']);
  });
  it('yalnız bütün harfleri bitmiş, 2–6 harfli sözcükler', () => {
    expect(uygunSozcukler(S, BITEN).map((s) => s.id)).toEqual(['nane', 'tane', 'ana', 'at']);
  });
  it('gün içinde sabit; kaydedilmiş gün o sözcüğü verir', () => {
    const a = gununSozcugu({ sozcukler: S, bitenHarfler: BITEN, kayit: bos(), bugun: '2026-11-25' });
    expect(gununSozcugu({ sozcukler: S, bitenHarfler: BITEN, kayit: bos(), bugun: '2026-11-25' })).toBe(a);
    expect(gununSozcugu({ sozcukler: S, bitenHarfler: BITEN, kayit: { gunler: { '2026-11-25': { id: 'at' } }, esyalar: [] }, bugun: '2026-11-25' })!.id).toBe('at');
  });
  it('20 gün içinde görülen sözcük gelmez; hepsi görüldüyse en eski görülen', () => {
    const k: SurprizKaydi = { gunler: { '2026-11-20': { id: 'nane', tamam: true }, '2026-11-21': { id: 'tane', tamam: true }, '2026-11-22': { id: 'ana' } }, esyalar: [] };
    expect(gununSozcugu({ sozcukler: S, bitenHarfler: BITEN, kayit: k, bugun: '2026-11-25' })!.id).toBe('at');
    k.gunler['2026-11-23'] = { id: 'at' };
    expect(gununSozcugu({ sozcukler: S, bitenHarfler: BITEN, kayit: k, bugun: '2026-11-25' })!.id).toBe('nane');
    expect(gununSozcugu({ sozcukler: S, bitenHarfler: BITEN, kayit: k, bugun: '2026-12-20' })).toBeDefined();
  });
  it('uygun sözcük yoksa sürpriz yok', () => {
    expect(gununSozcugu({ sozcukler: S, bitenHarfler: ['A'], kayit: bos(), bugun: '2026-11-25' })).toBeUndefined();
  });
  it('günde bir; kaçırılan gün birikmez (yalnız bugün bekler)', () => {
    const k: SurprizKaydi = { gunler: { '2026-11-23': { id: 'nane' }, '2026-11-25': { id: 'at', tamam: true } }, esyalar: [] };
    expect(surprizBekliyor(k, '2026-11-25')).toBe(false);
    expect(surprizBekliyor(k, '2026-11-26')).toBe(false);
    expect(surprizBekliyor({ ...k, gunler: { ...k.gunler, '2026-11-26': { id: 'ana' } } }, '2026-11-26')).toBe(true);
  });
});

describe('Sürpriz rafı', () => {
  it('20 eşya, harf eşyalarıyla çakışmaz, çizim adları tam', () => {
    expect(SURPRIZ_ESYALARI).toHaveLength(20);
    const harfEsyasi = new Set(ESYALAR.map((e) => e.ad.toLocaleLowerCase('tr')));
    for (const e of SURPRIZ_ESYALARI) expect(harfEsyasi.has(e.ad.toLocaleLowerCase('tr')), e.ad).toBe(false);
    expect(SURPRIZ_CIZIMLERI).toHaveLength(21);
    expect(new Set(Object.values(SURPRIZ_YERLERI).map((p) => p.x + ',' + p.y)).size).toBe(20);
  });
  it('bütün çizimler ve adı söylenen eşyaların kayıtları depoda', () => {
    for (const c of SURPRIZ_CIZIMLERI) expect(existsSync('assets/alfabe/surpriz/' + c + '.webp'), c).toBe(true);
    for (const e of SURPRIZ_ESYALARI) if (e.ses) expect(existsSync('assets/alfabe/ses/' + e.ses + '.mp3'), e.ses).toBe(true);
  });
  it('gözler raf çizimindeki ölçülerde: ilk eşya sol üstte, sonuncu sağ altta', () => {
    const px = (id: string) => [Math.round((SURPRIZ_YERLERI[id].x * RAF_OLCU.en) / 100), Math.round((SURPRIZ_YERLERI[id].y * RAF_OLCU.boy) / 100)];
    expect(px(SURPRIZ_SIRASI[0])).toEqual([347, 277]);
    expect(px(SURPRIZ_SIRASI[7])).toEqual([836, 468]);
    expect(px(SURPRIZ_SIRASI[10])).toEqual([347, 659]);
    expect(px(SURPRIZ_SIRASI[19])).toEqual([1325, 852]);
  });
});

describe('Sürpriz kaydı (bu cihazda)', () => {
  let depo: Map<string, string>;
  beforeEach(() => {
    depo = new Map();
    vi.stubGlobal('localStorage', { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => { depo.set(k, String(v)); }, removeItem: (k: string) => { depo.delete(k); } });
  });
  afterEach(() => vi.unstubAllGlobals());
  const gun = (n: number) => new Date(Date.UTC(2026, 11, 25 + n)).toISOString().slice(0, 10);
  const oyna = (n: number) => { gununSozcuguYaz('at', gun(n)); return surprizBittiYaz(gun(n), SURPRIZ_SIRASI); };

  it('bir günde bir eşya: ikinci bitiş yeni eşya vermez, ertesi gün sıradaki gelir', () => {
    expect(oyna(0)).toBe('kar-kuresi');
    expect(oyna(0)).toBeUndefined();
    expect(surprizOku().esyalar).toEqual(['kar-kuresi']);
    expect(surprizBekliyor(surprizOku(), gun(0))).toBe(false);
    expect(oyna(1)).toBe('oyuncak-ayi');
  });
  it('sözcük seçilmeden ya da bitmeden eşya gelmez', () => {
    expect(surprizBittiYaz(gun(0), SURPRIZ_SIRASI)).toBeUndefined();
    gununSozcuguYaz('at', gun(0));
    expect(surprizOku().esyalar).toEqual([]);
    expect(surprizBekliyor(surprizOku(), gun(0))).toBe(true);
  });
  it('kazanılan kaybolmaz: her okuma depodan gelir, 40 günden eski günler silinse de eşyalar kalır', () => {
    oyna(0); oyna(1);
    oyna(90);
    expect(Object.keys(surprizOku().gunler)).toEqual([gun(90)]);
    expect(surprizOku().esyalar).toEqual(['kar-kuresi', 'oyuncak-ayi', 'deniz-kabugu']);
    expect(JSON.parse(depo.get(SURPRIZ_ANAHTARI)!).esyalar).toHaveLength(3);
  });
  it('20 günde raf sırayla dolar; sonrasında bozulmaz, kutudan raftaki eşyalar sırayla çıkar', () => {
    for (let n = 0; n < 20; n++) expect(oyna(n)).toBe(SURPRIZ_SIRASI[n]);
    for (let n = 20; n < 45; n++) {
      expect(oyna(n)).toBeUndefined();
      expect(surprizBekliyor(surprizOku(), gun(n))).toBe(false);
      expect(surprizOku().esyalar).toEqual(SURPRIZ_SIRASI);
    }
    expect(new Set(Array.from({ length: 20 }, (_, n) => doluRafEsyasi(gun(20 + n), SURPRIZ_SIRASI))).size).toBe(20);
    expect(SURPRIZ_SIRASI).toContain(doluRafEsyasi('2025-03-01', SURPRIZ_SIRASI));
  });
  it('bozuk kayıt oyunu düşürmez', () => {
    depo.set(SURPRIZ_ANAHTARI, '{bozuk');
    expect(surprizOku()).toEqual({ gunler: {}, esyalar: [] });
    expect(oyna(0)).toBe('kar-kuresi');
  });
});

it('tahtadaki yuvalar: dört harfe kadar tek sıra, uzun sözcük ortaya en yakın hece yerinden iki sıra', () => {
  expect(yuvaSiralari(['at'], 2)).toEqual([2]);
  expect(yuvaSiralari(['ke', 'di'], 4)).toEqual([4]);
  expect(yuvaSiralari(['ba', 'lon'], 5)).toEqual([2, 3]);
  expect(yuvaSiralari(['a', 'ra', 'ba'], 5)).toEqual([3, 2]);
  expect(yuvaSiralari(['yıl', 'dız'], 6)).toEqual([3, 3]);
  // Hecesi eksik ya da tek heceli uzun sözcük de iki sıraya sığar.
  expect(yuvaSiralari([], 5)).toEqual([3, 2]);
});
