import { describe, expect, it } from 'vitest';
import { DARBUKA, Heykel, ZIL, boylar } from '../../muzik-odasi/src/heykel';
import type { Yas } from '../../muzik-odasi/src/ritim';

function kur(yas: Yas, usta = false) {
  const h = new Heykel(yas, 0, usta);
  const s = { h, an: 0, canlar: 0, nefes: 0 };
  const ak = (ms: number) => {
    const son = s.an + ms;
    while (s.an < son) { s.an += 16; h.ilerlet(s.an, () => s.canlar++, () => s.nefes++); }
  };
  ak(600);
  const yuru = () => { let n = 0; while (h.bolge === 'yuru' && n < 30) { h.vur(DARBUKA, s.an); ak(560); n++; } ak(600); return n; };
  const zipla = () => { for (let i = 0; i < 5 && h.bolge === 'zipla'; i++) { h.vur(7, s.an); ak(1500); } ak(600); };
  const don = () => { h.ufle(s.an); ak(3000); };
  return Object.assign(s, { ak, yuru, zipla, don });
}
/** Serbest dansa kadar oynanmış oyun. */
function dansta(yas: Yas) {
  const o = kur(yas);
  o.yuru(); o.zipla(); o.ak(400);
  if (yas === '5+') { o.don(); o.h.vur(ZIL, o.an); o.ak(2700); }
  o.ak(1300);
  return o;
}
describe('Müzikli Heykel', () => {
  it.each(['2-3', '4', '5+'] as const)('%s: çalgılar sırayla gelir, dansta dördü de açılır', yas => {
    const o = kur(yas), { h } = o, buyuk = yas === '5+';
    expect(h.acik(0, o.an)).toBe(false);
    expect(h.vur(ZIL, o.an)).toBe('yok');
    expect(o.yuru()).toBeLessThanOrEqual(8);
    expect(h.bolge).toBe('zipla');
    o.zipla();
    expect(o.canlar).toBe(yas === '2-3' ? 2 : 3);
    expect(h.bolge).toBe(buyuk ? 'don' : 'dans');
    if (buyuk) {
      o.don();
      expect([o.nefes, h.bolge]).toEqual([1, 'sersem']);
      o.ak(5000);
      expect(h.bolge).toBe('sersem');
      expect(h.vur(ZIL, o.an)).toBe('dondu');
      o.ak(3000);
      expect(h.bolge).toBe('dans');
    }
    o.ak(1600);
    expect([0, DARBUKA, ZIL].map(n => h.acik(n, o.an))).toEqual([true, true, true]);
    for (const nota of [DARBUKA, 6, 0, DARBUKA].slice(0, h.hedefHeykel)) {
      h.vur(nota, o.an); o.ak(240);
      if (h.heykeller.length === 3) { h.vur(6, o.an); o.ak(100); h.vur(DARBUKA, o.an); o.ak(1700); }
      expect(h.vur(ZIL, o.an)).toBe('dondu'); o.ak(500);
    }
    o.ak(1000);
    expect(h.bolge).toBe('tamam');
  });
  it('kendi dansı on saniyeyi geçmez; müzik bitince Bulut olduğu gibi kalır', () => {
    const o = dansta('4'), { h } = o, bas = o.an;
    while (h.bolge === 'dans' && o.an - bas < 15000) { h.vur(DARBUKA, o.an); o.ak(300); }
    expect(h.bolge).toBe('tamam');
    expect(o.an - bas).toBeLessThanOrEqual(10300);
    expect(h.heykeller).toHaveLength(1);
  });
  it('flüt elindeyken süre biterse ses de kesilir', () => {
    const o = dansta('5+'), { h } = o;
    h.vur(DARBUKA, o.an); o.ak(7700); h.ufle(o.an); o.ak(1000);
    expect([o.nefes, h.tutuyor, !!h.donuk]).toEqual([2, false, true]);
  });
  it('geri oku heykeli olan çocuğun dansını bitirir, heykeli olmayanı odaya bırakır', () => {
    const o = dansta('4'), { h } = o;
    expect(h.bitir()).toBe(false);
    h.vur(6, o.an); o.ak(200); h.vur(ZIL, o.an);
    expect([h.bitir(), h.bolge]).toEqual([true, 'tamam']);
  });
  it('sersem Bulut çizilmiş karelerle döner, ekranda kaymaz', () => {
    const o = kur('5+'), { h } = o;
    o.yuru(); o.zipla(); o.don();
    const x = h.poz(o.an).x, n = new Set<string>();
    for (let i = 0; i < 80; i++) { o.ak(16); expect(h.poz(o.an).x).toBe(x); const p = h.poz(o.an); n.add(p.ad + p.yon); }
    expect([...n].sort()).toEqual(['arka1', 'dur1', 'sersem1', 'yan-1', 'yan1']);
  });
  it('ikinci gelişinde çanlar başka sırayla asılır, duvara bir heykel fazla sığar', () => {
    for (const yas of ['2-3', '4', '5+'] as const) {
      const ilk = kur(yas), sonra = kur(yas, true);
      expect(sonra.h.hedefHeykel).toBe(ilk.h.hedefHeykel + 1);
      expect(sonra.h.dizi).not.toEqual(ilk.h.dizi);
      sonra.yuru(); sonra.zipla();
      expect(sonra.canlar).toBe(sonra.h.dizi.length);
    }
  });
  it('heykelken çıkan ses kıpırdatır ve sessizliği baştan başlatır, ama en çok üç kez', () => {
    const o = kur('5+'), { h } = o;
    o.yuru(); o.zipla(); o.don(); h.vur(ZIL, o.an);
    for (let i = 0; i < 3; i++) { o.ak(1500); expect(h.vur(DARBUKA, o.an)).toBe('gidik'); }
    expect(h.bolge).toBe('heykel');
    o.ak(1200); h.vur(DARBUKA, o.an); o.ak(1400);
    expect(h.bolge).toBe('dans');
  });
  it('hızlı darbuka koşturur, yavaş darbuka yürütür', () => {
    const o = dansta('4'), { h } = o;
    h.vur(DARBUKA, o.an); o.ak(700);
    expect(h.vur(DARBUKA, o.an)).toBe('yuru'); o.ak(250);
    expect(h.vur(DARBUKA, o.an)).toBe('kos');
  });
  it('ince ses daha yükseğe çıkarır, kalın ses yalnız çömeltir', () => {
    const tepe = (no: number) => {
      const o = dansta('4'); let en = 0;
      o.h.vur(no, o.an);
      for (let i = 0; i < 50; i++) { o.ak(16); en = Math.max(en, o.h.h); }
      return en;
    };
    const t = [0, 2, 3, 4, 5, 6, 7].map(tepe);
    expect(t[0]).toBe(0);
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeGreaterThan(t[i - 1]);
    expect(t[6]).toBeLessThanOrEqual(boylar[7]);
  });
  it('dansta zil havadaki pozu dondurur, sonraki ses çözer', () => {
    const o = dansta('4'), { h } = o;
    h.vur(7, o.an); o.ak(150);
    h.vur(ZIL, o.an);
    const { h: yuk } = h.donuk!;
    expect(yuk).toBeGreaterThan(60);
    o.ak(1200);
    expect(h.poz(o.an).h).toBe(yuk);
    h.vur(DARBUKA, o.an);
    expect(h.donuk).toBeUndefined();
    o.ak(900);
    expect(h.h).toBe(0);
  });
  it('flüt yarıda bırakılınca dönüş yarım kalır, üfleme sürünce sersemletir', () => {
    const o = dansta('4'), { h } = o;
    expect(h.ufle(o.an)).toBe(true); o.ak(320); h.birak(o.an);
    const poz = h.poz(o.an);
    expect(['yan', 'arka']).toContain(poz.ad);
    o.ak(4000);
    expect(h.poz(o.an).ad).toBe('dur');
    h.ufle(o.an); o.ak(2000);
    expect(o.nefes).toBe(1);
    expect(h.bolge).toBe('dans');
  });
  it('Bulut’a dokununca gıdıklanır, oyun yerinden oynamaz', () => {
    const o = kur('4'), { h } = o;
    expect(h.dokun(200, 700, 812, o.an)).toBe(false);
    expect(h.dokun(h.x, 600, 812, o.an)).toBe(true);
    expect([h.bolge, h.sayi, h.poz(o.an).ad]).toEqual(['yuru', 0, 'comel']);
  });
  it('dansta Bulut sahneden çıkmaz', () => {
    const o = dansta('2-3'), { h } = o;
    for (let i = 0; i < 40; i++) { h.vur(DARBUKA, o.an); o.ak(200); expect(h.x).toBeGreaterThan(700); expect(h.x).toBeLessThan(1420); }
  });
  it('aynı duruş ikinci kez duvara yazılmaz', () => {
    const o = dansta('4'), { h } = o;
    h.vur(6, o.an); o.ak(200); expect(h.vur(ZIL, o.an)).toBe('dondu'); o.ak(500);
    h.vur(6, o.an); o.ak(200); expect(h.vur(ZIL, o.an)).toBe('ayni');
    expect(h.heykeller).toHaveLength(1);
    o.ak(4000);
    expect(h.bolge).toBe('dans');
  });
  it('sesler birleşir: çömelince yükseğe, koşunca ileri, dönerken havada döner', () => {
    const tepe = (hazir: (o: ReturnType<typeof kur>) => void) => {
      const o = dansta('4'); hazir(o); const x = o.h.x; let en = 0;
      o.h.vur(5, o.an);
      const poz = new Set<string>();
      for (let i = 0; i < 45; i++) { o.ak(16); if (o.h.h > en) en = o.h.h; if (o.h.h > 60) poz.add(o.h.poz(o.an).ad); }
      return { en, yol: Math.abs(o.h.x - x), poz };
    };
    const duz = tepe(() => {});
    expect(tepe(o => { o.h.vur(0, o.an); o.ak(200); }).en).toBeGreaterThan(duz.en * 1.2);
    expect(tepe(o => { o.h.vur(DARBUKA, o.an); o.ak(300); o.h.vur(DARBUKA, o.an); o.ak(250); }).yol).toBeGreaterThan(120);
    expect([...tepe(o => { o.h.ufle(o.an); o.ak(500); o.h.birak(o.an); o.ak(100); }).poz].every(a => ['dur', 'yan', 'arka'].includes(a))).toBe(true);
  });
});
