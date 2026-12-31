import { describe, expect, it } from 'vitest';
import { TUM_KELIMELER, UNITELER, dersKelimeleri, kelimeBul, yeniKelimeler, type DersNo } from '../../ingilizce/src/icerik';
import { beslePlani, bulmaSirasi, dersPlani, karisir, soruUret, type Yas } from '../../ingilizce/src/plan';
import { OBUR_RENKLERI, acRenk, donusum, govdeBoya, oburaUygun, pozSec, renkKaristir, sayiTopla, sofraGorunenleri, sofraKur, sofraSonuclari, sonucu, soruSonucu, yedir, type Hal } from '../../ingilizce/src/adimlar/obur-donusum';

const w = (id: string) => kelimeBul(id)!;
const ac: Hal = { renk: 'white', adet: 1 };

describe("Obur ne yerse o olur", () => {
  it('renk boyar, sayı çoğaltır; görünür karşılığı olmayan sözcük oyuna girmez', () => {
    expect(donusum(w('blue'))).toEqual({ tur: 'renk', renk: 'blue' });
    expect(donusum(w('carrot'))).toEqual({ tur: 'renk', renk: 'orange' });
    expect(donusum(w('seven'))).toEqual({ tur: 'sayi', adet: 7 });
    expect(donusum(w('twelve'))?.adet).toBe(12);
    for (const id of ['one', 'big', 'frog', 'cow', 'mom', 'car', 'jump', 'nose', 'teddy-bear', 'chair']) expect(oburaUygun(w(id)), id).toBe(false);
    for (const r of TUM_KELIMELER.filter((k) => k.tur === 'renk')) expect(donusum(r)?.renk, r.id).toBe(r.id);
  });
  it('her adada: Obur sorusu yalnız uygun sözcükle kurulur, seçenekler Obur\'u ayrı ayrı şeye çevirir, aç rengi hiçbirine benzemez', () => {
    let besleli = 0, sofrali = 0;
    for (const unite of UNITELER) for (const no of [0, 1, 2] as DersNo[]) for (const yas of ['2-3', '4', '5+'] as Yas[]) {
      const bilinen = UNITELER.slice(0, UNITELER.indexOf(unite)).flatMap((u) => u.kelimeler);
      for (const a of dersPlani({ unite, no, yas, bilinen, isinma: bilinen.slice(-2), ilk: false })) {
        const b = a.tip === 'tekrar' && a.oyun?.tip === 'besle' ? a.oyun : 'yedek' in a && a.yedek?.tip === 'besle' ? a.yedek : a;
        if (b.tip !== 'besle') continue;
        besleli++;
        for (const q of b.sorular) {
          expect(q.secenekler.every(oburaUygun), `${unite.id} ${no}`).toBe(true);
          expect(new Set(q.secenekler.map(sonucu)).size).toBe(q.secenekler.length);
          expect(q.secenekler.map((k) => donusum(k)!.renk)).not.toContain(acRenk(q.secenekler));
        }
        // bir oyunda aynı sonuç iki kez görülmez: sorular ayrı, sofranın bütün yolları da sorulardan ayrı
        const sorulan = b.sorular.map((q) => soruSonucu(q.hedef));
        expect(new Set(sorulan).size, `${unite.id} ${no} ${yas}`).toBe(sorulan.length);
        if (b.sofra) {
          sofrali++;
          expect(b.sofra.length).toBeLessThanOrEqual(3); expect(b.sofra.length).toBeGreaterThanOrEqual(2);
          const g = sofraGorunenleri(b.sofra, yas === '5+');
          expect(g, `${unite.id} ${no} ${yas}`).not.toBeNull();
          for (const x of sorulan) expect(g!.has(x), `${unite.id} ${no} ${yas} ${x}`).toBe(false);
        }
      }
    }
    expect(besleli).toBeGreaterThan(10); expect(sofrali).toBeGreaterThan(10);
  });
  it('Obur dersi olmayan adada bulma oyunu art arda iki derste aynı olmaz', () => {
    const obur: string[] = [];
    for (const u of UNITELER) {
      const s = bulmaSirasi(u);
      expect(s[0], u.id).not.toBe(s[1]); expect(s[1], u.id).not.toBe(s[2]);
      const no = s.indexOf('besle');
      if (no >= 0) { obur.push(u.id); expect((no === 2 ? dersKelimeleri(u, 2) : yeniKelimeler(u, no as DersNo)).filter(oburaUygun).length).toBeGreaterThanOrEqual(3); }
    }
    expect(obur).toEqual(expect.arrayContaining(['renkler', 'sayilar', 'meyve', 'hava']));
    expect(obur).not.toContain('ciftlik');
    expect(beslePlani(['cow', 'duck', 'cat'].map(w), [], [], '4', Math.random)).toBeNull();
  });
  it('sofrada 5+ yaş iki özelliği birleştirir, küçükler tek özellikle oynar', () => {
    expect(renkKaristir('red', 'yellow')).toBe('orange');
    expect(renkKaristir('pink', 'black')).toBe('black');
    expect(sayiTopla(2, 3)).toBe(5);
    expect(sayiTopla(11, 3)).toBe(3);
    const o = (yenen: string[], birlestir: boolean) => ({ taban: 'white' as const, birlestir, yenen: yenen.map(w) });
    let h = yedir(ac, w('blue'), o([], true));
    h = yedir(h, w('yellow'), o(['blue'], true)); expect(h.renk).toBe('green');
    h = yedir(h, w('three'), o(['blue', 'yellow'], true)); expect(h).toEqual({ renk: 'green', adet: 3 });
    // yiyecek boyaları karışmaz: domatesten sonra havuç yiyen turuncu olur
    expect(yedir(yedir(ac, w('tomato'), o([], true)), w('carrot'), o(['tomato'], true)).renk).toBe('orange');
    expect(yedir(h, w('red'), o(['three'], false))).toEqual({ renk: 'red', adet: 1 });
    const renkler = ['pink', 'red', 'green', 'black', 'blue', 'yellow'].map(w), sayilar = ['five', 'six', 'seven', 'eight'].map(w), kucuk = ['two', 'three', 'four'].map(w);
    for (let i = 0; i < 20; i++) {
      const k = sofraKur(renkler, '4', kucuk);
      expect(k.hedefler.length + k.sofra!.length).toBe(6); expect(k.sofra!.every((x) => x.tur === 'renk')).toBe(true);
      const r = sofraKur(renkler, '5+', [...renkler, ...kucuk]).sofra!;
      expect(r.map((x) => donusum(x)!.tur).sort()).toEqual(['renk', 'renk', 'sayi']);
      const n = sofraKur(sayilar, '5+', [...kucuk, ...renkler]);
      expect(n.sofra!.map((x) => donusum(x)!.tur).sort()).toEqual(['renk', 'sayi', 'sayi']);
      expect(n.hedefler.length).toBeGreaterThanOrEqual(3);
    }
    // aynı renge boyayan iki sözcük tek oyunda sorulmaz
    const b = beslePlani(['apple', 'cherry', 'banana', 'pear'].map(w), [], ['blue', 'pink'].map(w), '4', Math.random, { bilinen: [] })!;
    expect(new Set(b.sorular.map((q) => soruSonucu(q.hedef))).size).toBe(3); expect(b.sorular).toHaveLength(3); expect(b.sofra).toBeUndefined();
  });
  it('sofrada çıkabilecek her rengin ve toplamın cümlesi önceden istenir', () => {
    expect(sofraSonuclari(['red', 'yellow', 'blue'].map(w)).map((k) => k.id)).toEqual(expect.arrayContaining(['red', 'yellow', 'blue', 'orange', 'green', 'purple', 'brown']));
    expect(sofraSonuclari(['two', 'three', 'four'].map(w)).map((k) => k.id)).toEqual(expect.arrayContaining(['five', 'six', 'seven', 'nine']));
  });
  it('üç Obur yan yanayken aynı pozda donup kalmaz', () => {
    let ucuAyni = 0, hepsiAyri = 0;
    for (let t = 700; t < 9700; t += 50) { for (const d of ['tok', 'ac'] as const) { const p = new Set([0, 1, 2].map((i) => pozSec(d, t, i, 3))); if (p.size === 1) ucuAyni++; if (p.size === 3) hepsiAyri++; } }
    expect(ucuAyni).toBe(0); expect(hepsiAyri).toBeGreaterThan(60);
    expect(pozSec('eksi', 100)).toBe('eksi'); expect(pozSec('eksi', 350)).toBe('bekle'); expect(pozSec('eksi', 600)).toBe('eksi');
  });
  it('iki sırada (5–12 Obur) öndekinin eli arkadakinin ağzına girmez: arkadakiler ağzını açmaz, karnını ovan poz yok, öndekiler sırayla kol açar', () => {
    for (let adet = 5; adet <= 12; adet++) for (const d of ['ac', 'tok'] as const) {
      const on = Math.ceil(adet / 2), acan = new Set<number>();
      for (let t = 0; t < 9700; t += 50) {
        const p = Array.from({ length: adet }, (_, i) => pozSec(d, t, i, adet));
        expect(p, `${adet} ${d} ${t}`).not.toContain('tok');
        expect(p.slice(on).every((x) => x === 'bekle'), `${adet} ${d} ${t}`).toBe(true);
        expect(new Set(p).size, `${adet} ${d} ${t}`).toBe(2);
        p.forEach((x, i) => { if (x === 'ac') acan.add(i); });
      }
      expect(acan.size).toBe(on);
    }
    expect(pozSec('bekle', 100, 1, 7)).toBe('bekle');
  });
  it('boyama yalnız kırmızı gövdeyi değiştirir; karın, kontur, göz ve dil aynı kalır', () => {
    // 1 × 6: gövde, karın, kontur, göz, dil, boynuz
    const d = new Uint8ClampedArray([247, 82, 76, 255, 255, 232, 151, 255, 20, 12, 12, 255, 255, 255, 255, 255, 253, 115, 146, 255, 255, 187, 45, 255]);
    const once = [...d];
    govdeBoya(d, OBUR_RENKLERI.blue, 6);
    expect([...d.slice(0, 3)]).toEqual([...OBUR_RENKLERI.blue]);
    for (let i = 4; i < 24; i++) expect(Math.abs(d[i] - once[i]), `bayt ${i}`).toBeLessThanOrEqual(12);
  });
});

describe('aynı resimde görünen sözcükler', () => {
  it('uçurtma sorulurken üstünde uçurtma olan yapboz seçenek olmaz', () => {
    expect(karisir('puzzle', 'kite')).toBe(true);
    const havuz = ['puzzle', 'ball', 'doll', 'robot'].map(w);
    for (let i = 0; i < 40; i++) expect(soruUret(w('kite'), havuz, [], 4, Math.random).secenekler.map((k) => k.id)).not.toContain('puzzle');
  });
});
