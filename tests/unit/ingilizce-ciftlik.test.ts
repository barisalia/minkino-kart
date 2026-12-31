import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HAYVAN_DERSI_1 } from '../../ingilizce/src/icerik';
import {
  BOSTA_EN_COK, CIFTLIK_HAYVANLARI, YEMLER, bostaAdimi, bosCiftlik, ciftlikCoz, ciftlikSesMetinleri, cumleler, gunuAc, hepsiBittiMi,
  istekBitir, istekSec, istekYemi, karsilarMi, ogrenilenler, ver, type CiftlikKaydi,
} from '../../ingilizce/src/ciftlik-veri';

// İngilizce · Kino'nun Çiftliği (1.2 planı madde 3; yönetici 25 Kasım 2026)

/** tekrarlanabilir rastgele (mulberry32) */
const tohum = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gun = (i: number) => new Date(Date.UTC(2026, 10, 1) + i * 86_400_000).toISOString().slice(0, 10);
const hepsi = CIFTLIK_HAYVANLARI.map((x) => x.id);

describe("Kino'nun Çiftliği · hayvanlar ve yemler", () => {
  it('kanıt: tek alan, 1. hayvan dersinin 12 hayvanı; her birinin kendi yemi ve onu öğreten ders', () => {
    expect([...hepsi].sort()).toEqual([...HAYVAN_DERSI_1].sort());
    for (const h of CIFTLIK_HAYVANLARI) {
      expect(h.alan).toBe('ciftlik');
      expect(YEMLER.find((y) => y.id === h.yem)?.tur, h.id).toBe('yem');
      expect(h.ders).toEqual({ uniteId: 'ciftlik', no: 0 });
      // yer alanın içinde
      expect(h.yer[0] - h.yer[2] / 4 >= 0 && h.yer[0] + h.yer[2] / 4 <= 100 && h.yer[1] <= 100, h.id).toBe(true);
    }
  });

  it('derinlik tek kuralla: üç sıra (arka yukarıda, ön aşağıda); boy = iriliği × sıranın derinliği; aynı iriler arkada küçük görünür', () => {
    const sira = (y: number) => (y < 70 ? 'arka' : y < 90 ? 'orta' : 'on');
    const ayaklar = [...new Set(CIFTLIK_HAYVANLARI.map((h) => h.yer[1]))].sort((a, b) => a - b);
    expect(ayaklar).toHaveLength(3);
    const carpan = { arka: 0.8, orta: 0.9, on: 1 } as const;
    const iri = { cow: 30, horse: 33, donkey: 28, goat: 24, sheep: 24, dog: 22, cat: 19, chicken: 19, duck: 18, rabbit: 17, mouse: 14, bird: 14 } as Record<string, number>;
    for (const h of CIFTLIK_HAYVANLARI) expect(h.yer[2], h.id).toBeCloseTo(iri[h.id] * carpan[sira(h.yer[1])], 1);
    // aynı irilikteki keçi (arka) ve koyun (orta): arkadaki küçük
    const boy = (id: string) => CIFTLIK_HAYVANLARI.find((h) => h.id === id)!.yer[2];
    expect(boy('goat')).toBeLessThan(boy('sheep'));
  });

  it('hayvan dersi bitince 12 hayvan çiftliğe taşınır; çıkartması olan tek hayvan da taşınır', () => {
    expect(ogrenilenler({ cikartmalar: [], dersler: {} })).toEqual([]);
    expect(ogrenilenler({ cikartmalar: ['cow', 'apple'], dersler: {} })).toEqual(['cow']);
    expect(ogrenilenler({ cikartmalar: [], dersler: { 'ciftlik-1': 2 } })).toHaveLength(12);
  });

  it('besle: kendi yemi yenir, su içilir, topla oynanır; başka yem reddedilir', () => {
    expect(ver('rabbit', 'carrot')).toBe('yedi');
    expect(ver('rabbit', 'bone')).toBe('ret');
    expect(ver('dog', 'bone')).toBe('yedi');
    expect(ver('cat', 'grass')).toBe('ret');
    expect(ver('cow', 'water')).toBe('icti');
    expect(ver('mouse', 'ball')).toBe('oynadi');
    // her hayvan en az sekiz yemi reddeder (komik ret çoğu yemde görülür)
    for (const h of CIFTLIK_HAYVANLARI) expect(YEMLER.filter((y) => ver(h.id, y.id) === 'ret').length, h.id).toBeGreaterThanOrEqual(7);
    expect(cumleler('rabbit').yedi).toBe('The rabbit eats a carrot.');
    expect(cumleler('cow').gece).toBe('Good night, cow!');
  });
});

describe("Kino'nun Çiftliği · günün istekleri", () => {
  it('her gün 2–3 hayvanın isteği; hayvanlar farklı; isteği karşılayan yem doğru', () => {
    const r = tohum(7);
    for (let i = 0; i < 200; i++) {
      const l = istekSec(hepsi, [], r);
      expect(l.length).toBeGreaterThanOrEqual(2);
      expect(l.length).toBeLessThanOrEqual(3);
      expect(new Set(l.map((x) => x.hayvan)).size).toBe(l.length);
    }
    expect(istekYemi({ hayvan: 'dog', tur: 'ac' })).toBe('bone');
    expect(istekYemi({ hayvan: 'dog', tur: 'susamis' })).toBe('water');
    expect(karsilarMi({ hayvan: 'cat', tur: 'oyun' }, 'ball')).toBe(true);
    expect(karsilarMi({ hayvan: 'cat', tur: 'ac' }, 'water')).toBe(false);
  });

  it('aynı istek (aynı hayvanın aynı isteği) üst üste iki gün gelmez: 12, 3, 2 ve 1 hayvanla 365 gün', () => {
    for (const [ogrenilen, s] of [[hepsi, 1], [hepsi.slice(0, 3), 2], [hepsi.slice(0, 2), 3], [hepsi.slice(0, 1), 4]] as const) {
      const r = tohum(s);
      let k: CiftlikKaydi = bosCiftlik();
      let dun: string[] = [];
      for (let i = 0; i < 365; i++) {
        k = gunuAc(k, gun(i), ogrenilen, r);
        const bugun = k.istekler.map((x) => `${x.hayvan}:${x.tur}`);
        expect(bugun.length, `${ogrenilen.length} hayvan, gün ${i}`).toBe(Math.min(ogrenilen.length, bugun.length));
        if (ogrenilen.length >= 2) expect(bugun.length).toBeGreaterThanOrEqual(2);
        for (const x of bugun) expect(dun, `gün ${i}: ${x}`).not.toContain(x);
        dun = bugun;
      }
    }
  });

  it('12 hayvanla dünkü istekli hayvan ertesi gün dinlenir; aynı gün yeniden açılınca istekler korunur', () => {
    const r = tohum(11);
    let k = gunuAc(bosCiftlik(), gun(0), hepsi, r);
    for (let i = 1; i < 120; i++) {
      const dun = new Set(k.istekler.map((x) => x.hayvan));
      const ayniGun = gunuAc(k, gun(i - 1), hepsi, r);
      expect(ayniGun).toBe(k);
      k = gunuAc(k, gun(i), hepsi, r);
      for (const x of k.istekler) expect(dun.has(x.hayvan), `gün ${i}`).toBe(false);
    }
  });

  it('istek karşılanınca bir yıldız; ikinci kez yıldız yok; hepsi bitince gün tamam', () => {
    let k = gunuAc(bosCiftlik(), gun(0), hepsi, tohum(3));
    const ilk = k.istekler[0].hayvan;
    const a = istekBitir(k, ilk);
    expect(a.yildiz).toBe(true);
    expect(a.kayit.yildiz).toBe(1);
    expect(istekBitir(a.kayit, ilk).yildiz).toBe(false);
    k = a.kayit;
    for (const x of k.istekler) k = istekBitir(k, x.hayvan).kayit;
    expect(hepsiBittiMi(k)).toBe(true);
    expect(k.yildiz).toBe(k.istekler.length);
  });

  it('hiç hayvan öğrenilmemişse istek yok; ilk hayvanlar aynı gün gelince istekler kurulur', () => {
    let k = gunuAc(bosCiftlik(), gun(0), [], tohum(1));
    expect(k.istekler).toEqual([]);
    k = gunuAc(k, gun(0), hepsi, tohum(1));
    expect(k.istekler.length).toBeGreaterThanOrEqual(2);
  });

  it('bozuk ya da yabancı kayıt atılır', () => {
    expect(ciftlikCoz('{')).toEqual(bosCiftlik());
    const k = ciftlikCoz(JSON.stringify({ gun: '2026-11-25', istekler: [{ hayvan: 'cow', tur: 'ac', bitti: true }, { hayvan: 'lion', tur: 'ac' }, { hayvan: 'cat', tur: 'uyku' }], yildiz: -4 }));
    expect(k.istekler).toEqual([{ hayvan: 'cow', tur: 'ac', bitti: true }]);
    expect(k.yildiz).toBe(0);
  });
});

describe("Kino'nun Çiftliği · boşta canlılık", () => {
  it("ekranda 1 sn'den uzun hareketsiz an yok; aynı hayvan art arda iki kez kıpırdamaz (10 dakikalık benzetim)", () => {
    const r = tohum(5);
    let t = 0, onceki: string | undefined;
    const kipirdayan = new Set<string>();
    while (t < 600_000) {
      const a = bostaAdimi(hepsi, onceki, r)!;
      expect(a.bekle).toBeLessThan(1000);
      expect(a.bekle).toBeLessThanOrEqual(BOSTA_EN_COK);
      expect(a.hayvan).not.toBe(onceki);
      kipirdayan.add(a.hayvan);
      onceki = a.hayvan;
      t += a.bekle;
    }
    expect(kipirdayan.size).toBe(12);
    // tek hayvan varken de kıpırdar
    expect(bostaAdimi(['cow'], 'cow', r)?.hayvan).toBe('cow');
    expect(bostaAdimi([], undefined, r)).toBeNull();
  });
});

describe("Kino'nun Çiftliği · sözler", () => {
  it('her cümle ayrı kayıt, kısa, kimlikler tekil; Polly İngilizce, Kino Türkçe; kayıtlar diskte', () => {
    const l = ciftlikSesMetinleri();
    expect(new Set(l.map((s) => s.id)).size).toBe(l.length);
    expect(l.length).toBe(12 * 7 + 8 + 1 + 9);
    for (const s of l) {
      expect(s.kim, s.id).toBe(s.id.startsWith('tr/kino-') ? 'kino' : 'polly');
      expect(s.metin.split(/\s+/).length, s.id).toBeLessThanOrEqual(8);
      expect(existsSync(`assets/ingilizce/ses/${s.id}.mp3`), s.id).toBe(true);
    }
  });
});
