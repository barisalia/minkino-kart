// Minik Doktor · Y11 "Zıpzıp'ın Hıçkırığı" (doktor/src/vaka-hickirik/veri.ts): saf hesaplar ve parça listesi.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ACELE_MS, ADIMLAR, ARALIK_CARPANI, BALON_HIZI, BALON_YOLU, FISS_MS, HIK, HIK_DOSYALAR, OPAK, PAYLASILAN, RITIMLER, TUVAL, YAKIN, YUDUM_MS, ZORLUK,
  EFEKTLER, SES_ADLARI, SOZLER, SOZLER_2, soyleyis, agizdaMi, balonAdimi, balonKaresi, burundaMi, gizliDokunus, gogusteMi, karindaMi, kupaKaresi, ritimSec, sonrakiHik, suAdimi, suBaslangici,
} from '../../doktor/src/vaka-hickirik/veri';

const tohumlu = (t: number) => () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648;

describe('parçalar', () => {
  it('her çizimin tuvali var, adlar tek; yakın baş kareleri tam sahne, fon opak', () => {
    expect(new Set(HIK_DOSYALAR).size).toBe(HIK_DOSYALAR.length);
    for (const ad of HIK_DOSYALAR) expect(TUVAL[ad], ad).toBeTruthy();
    for (const ad of Object.values(HIK.bas)) expect(TUVAL[ad]).toEqual([2048, 1152]);
    expect(OPAK).toEqual([HIK.fon]);
    // Dikenli Pati'den aynen kullanılanlar pakette değil (ikinci kez çizilmez)
    for (const ad of PAYLASILAN) expect(HIK_DOSYALAR).not.toContain(ad);
  });
  it('sekiz adım; yaş büyüdükçe iş artar', () => {
    expect(ADIMLAR).toHaveLength(8);
    const k = (y: '2-3' | '4' | '5+') => ZORLUK[y];
    for (const a of ['yakala', 'baloncuk', 'yudum', 'nefes', 'gidik', 'sonDinle'] as const) {
      expect(k('2-3')[a]).toBeLessThanOrEqual(k('4')[a]); expect(k('4')[a]).toBeLessThanOrEqual(k('5+')[a]);
    }
  });
  it('yerler onay sahnesinin ölçüsünde: ağız (860, 520), karın (860, 760 civarı), göğüs ağzın altında', () => {
    expect(YAKIN.agiz).toEqual({ x: 860, y: 520 });
    expect(agizdaMi(YAKIN.agiz)).toBe(true); expect(burundaMi(YAKIN.burun)).toBe(true);
    expect(gogusteMi({ x: 860, y: 640 })).toBe(true); expect(gogusteMi(YAKIN.agiz)).toBe(false);
    expect(karindaMi({ x: 860, y: 790 })).toBe(true); expect(karindaMi(YAKIN.agiz)).toBe(false); expect(karindaMi({ x: 860, y: 625 })).toBe(false);
    // alet şeridi ve Kino'nun köşesi sakin: baloncuklar başın sağ üstünden çıkar
    expect(YAKIN.balonCikis.x).toBeGreaterThan(860); expect(YAKIN.balonCikis.y).toBeLessThan(YAKIN.agiz.y);
  });
});

describe('hıçkırık saati', () => {
  it('ritim oynayıştan oynayışa değişir; adımlar ilerledikçe seyrekleşir, son dinlemede ve defterde hiç yok', () => {
    const gorulen = new Set<string>();
    for (let t = 1; t <= 40; t++) { const r = ritimSec(tohumlu(t)); expect(RITIMLER).toContain(r.aralik); gorulen.add(`${r.aralik}/${r.tini}`); }
    expect(gorulen.size).toBeGreaterThanOrEqual(4);
    expect(ARALIK_CARPANI.gidik!).toBeGreaterThan(ARALIK_CARPANI.dinle!);
    const r = { aralik: 2000, tini: 0 };
    expect(sonrakiHik(r, 'sondinle', Math.random)).toBeNull(); expect(sonrakiHik(r, 'defter', Math.random)).toBeNull();
    const d = sonrakiHik(r, 'dinle', () => 0.5)!; expect(d).toBeGreaterThan(1600); expect(d).toBeLessThan(2400);
  });
});

describe('su', () => {
  it('ağızda kısa durunca bir yudum; çıkıp gelmeden ikincisi yok', () => {
    let s = suBaslangici(), an = 10_000;
    let r = suAdimi(s, true, YUDUM_MS, an); expect(r.olay).toBe('yudum'); s = r.s; expect(s.yudum).toBe(1);
    r = suAdimi(s, true, 100, an + 100); expect(r.olay).toBe('yok'); s = r.s;
    s = suAdimi(s, false, 16, an + 900).s;
    r = suAdimi(s, true, YUDUM_MS, an + 900 + YUDUM_MS); expect(r.olay).toBe('yudum'); expect(r.s.yudum).toBe(2);
  });
  it('çok çabuk yeniden içirilirse "acele" (hık-hık): yudum sayılmaz', () => {
    let s = suBaslangici();
    s = suAdimi(s, true, YUDUM_MS, 5000).s; s = suAdimi(s, false, 16, 5010).s;
    const r = suAdimi(s, true, YUDUM_MS, 5000 + ACELE_MS - 50);
    expect(r.olay).toBe('acele'); expect(r.s.yudum).toBe(1);
  });
  it('çok uzun ağızda kalırsa bir kez "fışş"', () => {
    let s = suBaslangici(); let fiss = 0;
    for (let t = 0; t < FISS_MS + 600; t += 50) { const r = suAdimi(s, true, 50, 1000 + t); s = r.s; if (r.olay === 'fiss') fiss++; }
    expect(fiss).toBe(1);
  });
  it('kupa içtikçe boşalır', () => {
    expect([0, 1, 2, 3].map(n => kupaKaresi(n, 3))).toEqual([0, 1, 2, 3]);
  });
});

describe('balon', () => {
  it('yavaş yukarı gidince dolar; hızlı giderse kaçar', () => {
    let b = { dolu: 0 };
    for (let i = 0; i < 100 && b.dolu < 1; i++) { const r = balonAdimi(b, 12, 0.6); expect(r.kacti).toBe(false); b = r.b; }
    expect(b.dolu).toBe(1); expect(balonKaresi(b.dolu)).toBe(2);
    expect(balonAdimi({ dolu: 0.5 }, 40, BALON_HIZI + 0.5).kacti).toBe(true);
    expect(balonAdimi({ dolu: 0.5 }, -30, 0).b.dolu).toBe(0.5);          // aşağı gitmek söndürmez
    expect(BALON_YOLU).toBeGreaterThan(200);
  });
});

describe('Kino\'nun gizli hıçkırığı', () => {
  it('kısa sürede üç dokunuş tetikler; yavaşı tetiklemez', () => {
    let a: number[] = [];
    for (const t of [0, 400]) { const g = gizliDokunus(a, t); a = g.anlar; expect(g.tetik).toBe(false); }
    expect(gizliDokunus(a, 800).tetik).toBe(true);
    let b: number[] = [];
    for (const t of [0, 1600, 3200]) { const g = gizliDokunus(b, t); b = g.anlar; expect(g.tetik).toBe(false); }
  });
});

describe('sesler', () => {
  it('her sözün iki söyleyişi kayıtlı; efektler Doktor kütüphanesinden (yeni efekt yok)', () => {
    expect(Object.keys(SOZLER_2).sort()).toEqual(Object.keys(SOZLER).sort());
    expect(SES_ADLARI).toHaveLength(Object.keys(SOZLER).length * 2);
    for (const ad of SES_ADLARI) expect(existsSync(`assets/doktor/hickirik/ses/${ad}.mp3`), ad).toBe(true);
    const klasorler = ['klinik', 'karin', 'bocek', 'kuzu', 'cingirak', 'hapsu', 'kanat', 'ates', 'boya', 'dis', 'vaka'];
    for (const ad of EFEKTLER) expect(klasorler.some(k => existsSync(`assets/doktor/${k}/ses/${ad}.mp3`)), ad).toBe(true);
    // söz başına en çok üç kısa cümle (KULLANICI-KURALLARI, 16 Kasım); "Hık!", "Hi hi!", "Lık!" gibi ünlemler cümle sayılmaz
    const unlem = /^\s*(hık|hi|gulp|oh+|aa+|hap|hapşuu)([\s,-]+(hık|hi|gulp))*\s*$/i;
    for (const m of [...Object.values(SOZLER), ...Object.values(SOZLER_2)]) expect(m.split(/[.!?…]+/).filter(x => x.trim() && !unlem.test(x)).length, m).toBeLessThanOrEqual(3);
  });
  it('söyleyiş rastgele ilki ya da ikincisi', () => {
    expect(soyleyis('zh-gitti', () => 0.1)).toBe('zh-gitti-2'); expect(soyleyis('zh-gitti', () => 0.9)).toBe('zh-gitti');
  });
});
