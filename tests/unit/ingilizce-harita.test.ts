import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { UNITELER, uniteBul, type Unite } from '../../ingilizce/src/icerik';
import { kayitCoz } from '../../ingilizce/src/ilerleme';
import {
  HARITA, KAYA, TEK_SIRA, adaKonumu, asama, asamaSozu, bosHarita, haritaCoz, haritaEni, haritaSesMetinleri, kayaYerleri, pollySozu, susSayisi, tekneAdasi,
  yeniAsamalar, samandiralar, yuzusYolu,
} from '../../ingilizce/src/harita-veri';

// İngilizce · canlanan ada haritası (1.2 planı madde 2; yönetici 26 Kasım 2026)
const ciftlik = uniteBul('ciftlik')!, renkler = uniteBul('renkler')!;
const kayit = (dersler: Record<string, number>) => ({ dersler });

describe('Ada haritası · aşamalar', () => {
  it('1. ders sakinleri, 2. ders yapıyı, 3. ders bayramı getirir; Seviye 2–3 dersleri süs ekler', () => {
    expect(asama(kayit({}), ciftlik)).toBe(0);
    expect(asama(kayit({ 'ciftlik-1': 1 }), ciftlik)).toBe(1);
    expect(asama(kayit({ 'ciftlik-1': 2, 'ciftlik-2': 3 }), ciftlik)).toBe(2);
    expect(asama(kayit({ 'ciftlik-1': 1, 'ciftlik-2': 1, 'ciftlik-3': 1 }), ciftlik)).toBe(3);
    expect(susSayisi(kayit({ 'ciftlik-3': 1 }), ciftlik)).toBe(0);
    expect(susSayisi(kayit({ 'ciftlik-4': 1, 'ciftlik-6': 2, 'ciftlik-9': 3 }), ciftlik)).toBe(3);
    // başka adanın dersi bu adayı değiştirmez
    expect(asama(kayit({ 'renkler-1': 3 }), ciftlik)).toBe(0);
  });

  it('eski ilerleme kaybolmaz: haritadan önce kaydedilmiş ilerleme açılışta doğru aşamada (harita kaydı hiç yokken de)', () => {
    // haritadan önceki bir çocuğun kaydı (ders listesi döneminden): Çiftlik'in dokuz dersi bitmiş, Renkler'in ikisi
    const eski = kayitCoz(JSON.stringify({ surum: 1, dersler: { 'ciftlik-1': 3, 'ciftlik-2': 2, 'ciftlik-3': 3, 'ciftlik-4': 1, 'ciftlik-5': 2, 'ciftlik-6': 1, 'ciftlik-7': 1, 'ciftlik-8': 1, 'ciftlik-9': 1, 'renkler-1': 2, 'renkler-2': 1 }, kelimeler: {}, cikartmalar: ['cow'], tekrar: { gun: '', adet: 0 }, gunler: [], tanisildi: true }));
    expect(asama(eski, ciftlik)).toBe(3);
    expect(susSayisi(eski, ciftlik)).toBe(6);
    expect(asama(eski, renkler)).toBe(2);
    expect(asama(eski, uniteBul('sayilar')!)).toBe(0);
    // ilk açılışta (harita kaydı boş) kutlama yağmuru yok: adalar sessizce doğru aşamada
    const simdi = Object.fromEntries(UNITELER.map((u) => [u.id, asama(eski, u)]));
    expect(yeniAsamalar(bosHarita(), simdi)).toEqual([]);
    // sonraki açılışta yalnız aşaması yükselen ada kutlanır
    const sonra = { ...simdi, renkler: 3 as const };
    expect(yeniAsamalar({ surum: 1, gorulen: simdi }, sonra)).toEqual(['renkler']);
    expect(yeniAsamalar({ surum: 1, gorulen: simdi }, simdi)).toEqual([]);
  });

  it('harita kaydı bozuksa ya da yabancı ada içeriyorsa atılır', () => {
    expect(haritaCoz('{')).toEqual(bosHarita());
    expect(haritaCoz(JSON.stringify({ tekne: 'mars', gorulen: { ciftlik: 2, yok: 1, renkler: 7 } }))).toEqual({ surum: 1, gorulen: { ciftlik: 2 } });
    expect(haritaCoz(JSON.stringify({ tekne: 'renkler', gorulen: {} })).tekne).toBe('renkler');
  });
});

describe('Ada haritası · tekne, yol, Polly', () => {
  const gorunen: Unite[] = UNITELER.slice(0, 6);
  it('tekne sıradaki dersin adasında; dersler bittiyse son adada; yeni adaya yol boyunca yüzer', () => {
    expect(tekneAdasi(gorunen, renkler)?.id).toBe('renkler');
    expect(tekneAdasi(gorunen, undefined)?.id).toBe(gorunen[5].id);
    expect(yuzusYolu(gorunen, 'ciftlik', gorunen[3].id)).toEqual(gorunen.slice(0, 4).map((u) => u.id));
    expect(yuzusYolu(gorunen, gorunen[3].id, 'renkler')).toEqual([gorunen[3].id, gorunen[2].id, 'renkler']);
    expect(yuzusYolu(gorunen, 'renkler', 'renkler')).toEqual(['renkler']);
    expect(yuzusYolu(gorunen, undefined, 'renkler')).toEqual(['renkler']);
  });

  it('adalar dalgalı yolda sırayla, üstte ve altta; harita her adaya yer açar; adaların arasında şamandıra durur, adanın üstünde durmaz', () => {
    expect(adaKonumu(0).y).toBe(HARITA.ust);
    expect(adaKonumu(1).y).toBe(HARITA.alt);
    expect(adaKonumu(2).x - adaKonumu(1).x).toBe(HARITA.aralik);
    const n = UNITELER.length;
    expect(adaKonumu(n - 1).x + HARITA.ada / 2).toBeLessThanOrEqual(haritaEni(n));
    expect(adaKonumu(0).x - HARITA.ada / 2).toBeGreaterThanOrEqual(0);
    // ada ve etiketi haritanın içinde (üst ve alt sıra)
    expect(HARITA.ust - HARITA.ada / 1.16 / 2).toBeGreaterThan(0);
    expect(HARITA.alt + HARITA.ada / 1.16 / 2).toBeLessThan(HARITA.boy);
    expect(samandiralar(n)).toHaveLength((n - 1) * 2);
    expect(samandiralar(n, TEK_SIRA)).toHaveLength((n - 1) * 3);
    for (const d of [HARITA, TEK_SIRA]) for (const s of samandiralar(n, d)) for (let i = 0; i < n; i++) {
      const k = adaKonumu(i, d);
      expect(Math.abs(s.x - k.x) > d.ada * 0.42 || Math.abs(s.y - k.y) > d.ada * 0.42, `şamandıra ${Math.round(s.x)} ada ${i} üstünde değil`).toBe(true);
    }
  });

  it('basık ekran düzeni: tek sırada iri adalar birbirine değmez, harita içinde kalır', () => {
    const n = UNITELER.length;
    // adanın sahnesi kutusundan %26 geniş (ada-sahne: left -13%, width 126%)
    expect(TEK_SIRA.aralik).toBeGreaterThan(TEK_SIRA.ada * 1.3);
    expect(TEK_SIRA.ada).toBeGreaterThan(HARITA.ada);
    expect(adaKonumu(n - 1, TEK_SIRA).x + TEK_SIRA.ada / 2).toBeLessThanOrEqual(haritaEni(n, TEK_SIRA));
    for (const y of [TEK_SIRA.ust, TEK_SIRA.alt]) {
      expect(y - TEK_SIRA.ada / 1.16 / 2).toBeGreaterThan(0);
      expect(y + TEK_SIRA.ada / 1.16 / 2).toBeLessThan(TEK_SIRA.boy);
    }
    // iki sıralı düzende komşu adalar farklı sırada; aynı sıradakiler arasında boşluk var
    expect(2 * HARITA.aralik).toBeGreaterThan(HARITA.ada);
  });

  it('kayalar hiçbir adanın ve etiketin altına girmez', () => {
    for (const d of [HARITA, TEK_SIRA]) for (let adet = 1; adet <= 30; adet++) for (const k of kayaYerleri(adet, d)) {
      expect(k.y - KAYA.boy / 2).toBeGreaterThan(80);
      expect(k.y + KAYA.boy / 2).toBeLessThan(d.boy - 40);
      for (let i = 0; i < adet; i++) {
        const a = adaKonumu(i, d), boy = d.ada / 1.16;
        const ayri = Math.abs(a.x - k.x) > (d.ada + KAYA.en) / 2 || k.y - KAYA.boy / 2 > a.y + boy / 2 + 10 || k.y + KAYA.boy / 2 < a.y - boy / 2 - 100;
        expect(ayri, `${adet} ada, ${i}. ada, kaya ${k.x},${k.y}`).toBe(true);
      }
    }
  });

  it('Polly sıradaki dersi söyler: ada ve dersin numarası; hepsi bittiyse bayram', () => {
    expect(pollySozu({ unite: renkler, no: 1 })).toEqual(['en/hr-bak', 'en/hr-u-renkler', 'en/hr-ders-2']);
    expect(pollySozu(null)).toEqual(['en/hr-bitti']);
    expect(asamaSozu(0)).toBeNull();
    expect(asamaSozu(3)).toBe('en/hr-a3');
  });

  it('Polly sözleri: her biri ayrı kayıt, kısa, tekil; her ada ve dokuz ders için; diskte', () => {
    const l = haritaSesMetinleri();
    expect(new Set(l.map((s) => s.id)).size).toBe(l.length);
    expect(new Set(l.map((s) => s.metin)).size).toBe(l.length);
    for (const u of UNITELER) expect(l.some((s) => s.id === `en/hr-u-${u.id}`), u.id).toBe(true);
    for (let i = 1; i <= 9; i++) expect(l.some((s) => s.id === `en/hr-ders-${i}`)).toBe(true);
    for (const s of l) {
      expect(s.kim, s.id).toBe('polly');
      expect(s.metin.split(/\s+/).length, s.id).toBeLessThanOrEqual(7);
      expect(existsSync(`assets/ingilizce/ses/${s.id}.mp3`), s.id).toBe(true);
    }
  });
});
