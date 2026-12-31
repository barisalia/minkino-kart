// Minik Doktor · sevinç dansı ve poz hizası (doktor/src/vaka/a1.ts): reklam çekiminde bulunan "uçan kareler" geri gelmesin.
import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hizaliNokta, sonPozSirasi } from '../../doktor/src/vaka-kit/hiza';
import { ZIPLAMA_KARELERI } from '../../doktor/src/vaka/etki';
import { ZIPLAMA_MS, ziplamaKaresi } from '../../doktor/src/vaka/veri';
import { A1, DANS_ADIMLARI, DANS_BILEK, DANS_GOGUS, DANS_KAYMA, DANS_TURU, KARE_HIZASI, dansAni, gelisZiplayisi } from '../../doktor/src/vaka/a1';

describe('sevinç dansı', () => {
  it('her kareye bilek, göğüs ve kayma ölçüsü var; adımlar yalnız var olan kareleri kullanır', () => {
    for (const l of [DANS_BILEK, DANS_GOGUS, DANS_KAYMA]) expect(l).toHaveLength(A1.dans.length);
    for (const a of DANS_ADIMLARI) { expect(a.kare).toBeLessThan(A1.dans.length); expect(a.ms).toBeGreaterThanOrEqual(220); }
  });
  it('hareket akar: boy, yükseklik ve açı bir karede (1/60 sn) sıçramaz; poz gövde çömelmişken değişir', () => {
    let once = dansAni(0);
    for (let t = 1000 / 60; t < DANS_TURU * 2.2; t += 1000 / 60) {
      const p = dansAni(t);
      expect(Math.abs(p.boy - once.boy), `boy ${t}`).toBeLessThan(0.035);
      expect(Math.abs(p.y - once.y), `y ${t}`).toBeLessThan(22);
      expect(Math.abs(p.aci - once.aci), `açı ${t}`).toBeLessThan(0.6);
      if (p.kare !== once.kare) expect(Math.max(p.boy, once.boy)).toBeLessThan(0.96);
      once = p;
    }
  });
  it('sıçrayış yerden başlar, yere iner', () => {
    const bas = DANS_ADIMLARI[0].ms, z = DANS_ADIMLARI[1];
    expect(dansAni(bas + 1).y).toBeGreaterThan(-3); expect(dansAni(bas + z.ms / 2).y).toBeCloseTo(-z.zipla!, 0); expect(dansAni(bas + z.ms + 1).y).toBe(0);
  });
});
describe('yakın plandaki yüzler', () => {
  it('küçük çizilmiş beş ifade ana yüze oturtulur', () => {
    for (const a of [A1.yuz.gozkisik, A1.yuz.oh, A1.yuz.gulme, A1.yuz.merak, A1.yuz.utangac]) { expect(KARE_HIZASI[a].olcek).toBeGreaterThan(1); expect(KARE_HIZASI[a].y).toBeLessThan(0); }
    expect(KARE_HIZASI[A1.yuz.kirp]).toBeUndefined();
  });
});
describe('geliş zıplayışı', () => {
  it('çömelme ve iniş karesi yerde, yalnız zıplama karesi havada; boy ve yükseklik akar', () => {
    let once = gelisZiplayisi(0);
    for (let k = 0; k <= 1.0001; k += 1 / 29) {
      const z = gelisZiplayisi(Math.min(1, k));
      if (z.kare !== 1) expect(z.y).toBeCloseTo(0, 5);
      expect(Math.abs(z.boy - once.boy)).toBeLessThan(0.02); expect(Math.abs(z.y - once.y)).toBeLessThan(40);
      once = z;
    }
    expect(gelisZiplayisi(1).yol).toBe(1); expect(gelisZiplayisi(1).boy).toBeCloseTo(1, 5);
  });
});
describe('bütün vakalar: poz hizası ve kutlama zıplayışı', () => {
  it('tablodaki her ad gerçek bir çizimdir; düzeltmeler küçüktür', () => {
    const klasorler = readdirSync('assets/doktor');
    for (const [ad, z] of Object.entries(KARE_HIZASI)) {
      expect(ad.includes('/') ? existsSync(`assets/doktor/${ad}.webp`) : klasorler.some(k => existsSync(`assets/doktor/${k}/${ad}.webp`)), ad).toBe(true);
      expect(Math.abs(z.olcek - 1), ad).toBeLessThanOrEqual(0.15);
    }
  });
  it('aynı ad iki klasörde varsa tabloda klasörüyle yazılır', () => {
    const klasorler = readdirSync('assets/doktor');
    for (const ad of Object.keys(KARE_HIZASI).filter(a => !a.includes('/'))) expect(klasorler.filter(k => existsSync(`assets/doktor/${k}/${ad}.webp`)), ad).toHaveLength(1);
  });
  it('göğüsteki yıldız hizalanan pozla birlikte kayar', () => {
    expect(hizaliNokta('bilinmeyen', { x: 5, y: 6 }, { g: 1000, y: 940 })).toEqual({ x: 5, y: 6 });
    const p = hizaliNokta('pamuk-sevinc-0', { x: 500, y: 470 }, { g: 1000, y: 940 }); expect(p.x).toBeCloseTo(500, 0); expect(p.y).toBeCloseTo(454.8, 0);
  });
  it('zıplarken poz, gövde çömelmişken değişir; son pozlar acele etmez', () => {
    const comelme = ZIPLAMA_KARELERI.filter(k => String(k.transform).includes('.93')).map(k => k.offset as number);
    expect(comelme).toHaveLength(2);
    for (const o of comelme) expect(ziplamaKaresi(ZIPLAMA_MS * (o - 0.02))).not.toBe(ziplamaKaresi(ZIPLAMA_MS * (o + 0.02)));
    expect(sonPozSirasi(0, 2)).toBe(0); expect(sonPozSirasi(950, 2)).toBe(1); expect(sonPozSirasi(1850, 2)).toBe(0);
  });
});
