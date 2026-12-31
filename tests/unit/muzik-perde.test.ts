import { describe, expect, it } from 'vitest';
import { SahnePerdesi, elIsi, nefesAraligi, saka, tinilar, yer, type Tini } from '../../muzik-odasi/src/perde';
import type { Yas } from '../../muzik-odasi/src/ritim';

const kur = (yas: Yas = '4', tekrar = 0) => {
  const h = new SahnePerdesi(yas, tekrar, 0), calan: Tini[] = [], sozler: string[] = [];
  let an = 0;
  const ilerle = (ms: number) => { for (const son = an + ms; an < son; an += 16) { h.nefesSur(an); h.ilerlet(an, ses => calan.push(ses), s => sozler.push(s)); } };
  const bekle = (b: SahnePerdesi['bolge']) => { for (let i = 0; h.bolge !== b && i < 1500; i++) ilerle(16); expect(h.bolge).toBe(b); };
  const cek = () => { h.bas(0); h.tasi(80); return h.birak(an); };
  const sec = (ad: Tini) => h.sec(h.liste.indexOf(ad), an);
  const cal = () => { for (let i = 0; h.bolge === 'cevap'; i++) { h.cal(h.hedefler[i % h.hedefler.length], an); ilerle(200); } };
  /** Turun çalgılarını sırayla bulur, perdeyi açar, çalar. */
  const oyna = () => { for (const t of h.hedefler) { bekle('tahmin'); sec(t); } cek(); bekle('cevap'); cal(); };
  return { oyna, h, calan, sozler, ilerle, bekle, cek, sec, cal, an: () => an };
};

describe('Perde Arkası', () => {
  it('önce ses gelir: perde kapalıyken çalar, sonra çocuğa sorulur', () => {
    const { h, calan, bekle, an } = kur();
    expect(h.bolge).toBe('dinle');
    bekle('tahmin');
    expect(calan).toEqual(['bas', 'bas', 'bas']);
    expect(h.aciklik(an(), false)).toBe(0);
  });
  it('doğru seçimden sonra perdeyi çocuk açar; çektiği kadar aralanır', () => {
    const { h, ilerle, bekle, cek, sec, an } = kur();
    bekle('tahmin');
    expect(sec('bas')).toBe('buldu');
    ilerle(6000);
    expect(h.bolge).toBe('cek');
    h.bas(0); h.tasi(28);
    expect(h.aciklik(an(), false)).toBeCloseTo(.16);
    expect(h.birak(an())).toBe(false);
    ilerle(400);
    expect(h.aciklik(an(), false)).toBe(0);
    expect(cek()).toBe(true);
    expect(h.bolge).toBe('aciliyor');
  });
  it('yanlış çalgı Zıpzıp’a gider, perde kapalı kalır, içerideki yeniden çalar', () => {
    const { h, calan, bekle, sec, an } = kur();
    bekle('tahmin');
    expect(sec('flut')).toBe('burun');
    expect(h.ters).toBe('flut');
    expect(h.aciklik(an() + 400, false)).toBe(0);
    bekle('tahmin');
    expect(calan).toHaveLength(6);
  });
  it('seçmeden önce ipi çeken sesi bir daha duyar', () => {
    const { h, bekle, cek } = kur();
    bekle('tahmin');
    expect(cek()).toBe(true);
    expect(h.bolge).toBe('dinle');
  });
  it('bekleyen çocuğa ses yeniden gelir, sonra doğru çalgı gösterilir', () => {
    const { h, calan, bekle, ilerle, an } = kur();
    bekle('tahmin'); expect(h.ipucu(an(), false)).toBeUndefined();
    ilerle(13500);
    expect(calan).toHaveLength(9);
    expect(h.ipucu(an(), false)).toBe('bas');
  });
  it('ikinci yanlışta çalgı Zıpzıp’ta kalır, aynı şaka dönüp durmaz', () => {
    const { h, bekle, sec, sozler } = kur();
    bekle('tahmin'); sec('flut'); bekle('dinle'); bekle('tahmin');
    expect(h.takildi).toBe(false);
    expect(sec('flut')).toBe('burun'); bekle('dinle'); bekle('tahmin');
    expect(sozler).toContain('perde-takildi');
    expect(sec('flut')).toBe('bekle');
    expect(sec('bas')).toBe('buldu');
  });
  it('perdeyi hiç çekmeyen çocuk takılmaz: ses yinelenir, söz gelir, perde açılır', () => {
    const { calan, bekle, ilerle, sec, sozler } = kur();
    bekle('tahmin'); sec('bas'); ilerle(9000);
    expect(calan).toHaveLength(6);
    expect(sozler.at(-1)).toBe('perde-ip');
    bekle('cevap'); ilerle(200);
    expect(sozler.at(-1)).toBe('perde-vur');
    const once = calan.length; ilerle(8500);
    expect(calan).toHaveLength(once + 3);
  });
  it('şaka süresi içinde çalgı yerine döner', () => {
    expect(saka.vurus.at(-1)!).toBeLessThan(saka.don);
    expect(saka.don + 300).toBeLessThanOrEqual(saka.sure);
  });
  it.each([['2-3', ['tek', 'iki', 'iki'], [2, 3, 3]], ['4', ['tek', 'iki', 'iki'], [2, 3, 3]], ['5+', ['tek', 'iki', 'sustu'], [3, 3, 3]]] as const)(
    '%s yaşta üç turun işi ayrıdır, beş arkadaş da çıkar, oyun biter', (yas, tipler, secenek) => {
      for (let tekrar = 0; tekrar < 4; tekrar++) {
        const o = kur(yas, tekrar), cikan = new Set<Tini>(), aranan: Tini[] = [];
        for (let i = 0; i < 3; i++) {
          expect(o.h.tur).toBe(i);
          expect(o.h.tip).toBe(tipler[i]);
          expect(new Set(o.h.liste).size).toBe(secenek[i]);
          for (const t of o.h.hedefler) expect(o.h.liste).toContain(t);
          o.h.kadro.forEach(t => cikan.add(t)); aranan.push(...o.h.hedefler);
          o.oyna();
          expect(o.h.bolge).toBe('alkis');
          if (i < 2) o.bekle('dinle');
        }
        o.bekle('bitti');
        expect(cikan.size).toBe(5);
        expect(new Set(aranan).size).toBe(aranan.length);
      }
    });
  it('iki çalgı üst üste binmez, vuruş sayıları ayrıdır; bulunan tek başına bir kez daha çalar', () => {
    for (const yas of ['2-3', '4', '5+'] as const) for (let tekrar = 0; tekrar < 4; tekrar++) {
      const o = kur(yas, tekrar); o.oyna(); o.bekle('dinle');
      const olay = o.h.olaylar, [a, b] = o.h.hedefler;
      expect(olay.filter(x => x.ses === a).length).not.toBe(olay.filter(x => x.ses === b).length);
      for (const x of olay) for (const y of olay) if (x.ses !== y.ses) expect(Math.abs(x.an - y.an)).toBeGreaterThanOrEqual(200);
      o.bekle('tahmin');
      const once = o.calan.length;
      expect(o.sec(b)).toBe('bulundu');
      expect(o.sec(a)).toBe('bekle');
      o.bekle('tahmin');
      expect(o.calan.slice(once)).toEqual([b, b, b]);
      expect(o.sec(b)).toBe('bekle');
      o.ilerle(100); expect(o.sozler).toContain('perde-kalan');
      expect(o.sec(a)).toBe('buldu');
    }
  });
  it('biri bulunduktan sonraki yanlış, bulunanı geri almaz; küçüğe kalan tek başına çalar', () => {
    const o = kur('2-3'); o.oyna(); o.bekle('dinle'); o.bekle('tahmin');
    const [a, b] = o.h.hedefler; o.sec(a); o.bekle('tahmin');
    const once = o.calan.length;
    expect(o.sec(o.h.liste.find(t => !o.h.hedefler.includes(t))!)).toBe('burun');
    o.bekle('tahmin');
    expect(o.h.bulunan[a]).toBeDefined();
    expect(o.calan.slice(once)).toEqual([b, b, b]);
  });
  it('Kim sustu: üçü iki kez döner, sonra yalnız biri susar', () => {
    for (let tekrar = 0; tekrar < 4; tekrar++) {
      const o = kur('5+', tekrar); o.oyna(); o.bekle('dinle'); o.oyna(); o.bekle('dinle');
      const olay = o.h.olaylar, susan = o.h.hedefler[0], son = olay.filter(x => x.ses === susan).at(-1)!.an;
      expect(new Set(olay.filter(x => x.an <= son).map(x => x.ses)).size).toBe(3);
      const sonra = olay.filter(x => x.an > son + 700);
      expect(new Set(sonra.map(x => x.ses)).size).toBe(2);
      expect(sonra.length).toBeGreaterThanOrEqual(5);
      o.bekle('tahmin'); expect(o.sozler).toContain('perde-sustu');
      expect(o.sec(o.h.kadro.find(t => t !== o.h.hedefler[0])!)).toBe('burun');
      o.bekle('tahmin'); expect(o.sec(o.h.hedefler[0])).toBe('buldu');
    }
  });
  it('üç çalgı yan yana sığar, ipe ve Zıpzıp’a değmez', () => {
    const { h } = kur('5+');
    expect(h.x(0) - 172).toBeGreaterThan(500);
    expect(h.x(2) + 172).toBeLessThan(yer.ip + 10);
  });
  it('her çalgının el işi başkadır', () => {
    expect(new Set(tinilar.map(t => elIsi[t])).size).toBe(5);
  });
  it('flüt basılı tutulunca sürer, parmak kalkınca susar', () => {
    const o = kur('4', 2);
    o.bekle('tahmin'); expect(o.h.hedefler[0]).toBe('flut');
    o.sec('flut'); o.cek(); o.bekle('cevap');
    expect(o.h.ufle(o.an())).toBe(true);
    o.ilerle(nefesAraligi + 40); expect(o.h.yanit).toBe(2);
    expect(o.h.kare('flut', o.an())).toBe(1);
    o.h.nefesBirak(); o.ilerle(2000);
    expect(o.h.yanit).toBe(2); expect(o.h.kare('flut', o.an())).toBe(0);
    o.h.ufle(o.an()); o.ilerle(nefesAraligi + 40);
    expect(o.h.bolge).toBe('alkis'); expect(o.h.nefes).toBe(-1);
  });
});
