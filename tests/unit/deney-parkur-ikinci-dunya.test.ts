import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bolum, yerindekiler } from '../../deney/src/parkur/bolumler';
import { DUNYA_IKINCI } from '../../deney/src/parkur/ikinci-hal-dunya';
import { IKINCI_HALLER, TUM_IKINCI_HALLER, ikinciHalBolumu, ikinciHalMi, ikinciHalNo, tabanNo, yeniTurVar, yildizYakala } from '../../deney/src/parkur/ikinci-hal';
import { Motor, oynatBolum } from '../../deney/src/parkur/motor';
import { Kaykay, YuzeyParca } from '../../deney/src/parkur/mekanizmalar';
import { M10 } from '../../deney/src/parkur/mutfak';

// Deneyler · Top Parkuru · Mutfak, Bahçe ve Çatı Katı'nın ikinci hâlleri (ikinci-hal-dunya.ts; yönetici 26 Kasım 2026). Oyun Odası ve
// Mutfak kuralı: her ikinci hâl bütün parçalarıyla sonuna kadar gider (zil/çan), her çekmece parçası gereklidir (yokken top kaçar,
// domino devrilmez), yaşların eksik hâli kaçar, tamamlanınca biter; gizli yıldızlar topun yolunda (motorla adım adım).
const TABANLAR = [10, 11, 12, 14, 17, 18, 20, 22, 24] as const;
const YILDIZ_AVI = [12, 18, 24];
const hepsi = (t: number) => ikinciHalBolumu(t).mekanizmalar.map((m) => m.id);
const anahtar = (r: ReturnType<typeof oynatBolum>) => r.olaylar.filter((o) => o.tur !== 'sek' && o.tur !== 'sallan').map((o) => o.tur + ('i' in o ? (o as { i: number }).i : ''));
const D = (k: number) => Array.from({ length: k }, (_, i) => 'domino' + i);
/** Yeni yolların olay sırası (yıldız avı: ilk hâlin zinciriyle aynı, ayrıca denetlenir) */
const ANAHTAR: Record<number, string[]> = {
  10: ['klank', 'davlumbaz-cek', 'davlumbaz-birak', ...D(3), 'zil'],
  11: ['klank', 'kaykay-bin', 'kaykay-dur', 'ucus', 'tahta-don', 'davlumbaz-cek', 'davlumbaz-birak', ...D(3), 'zil'],
  14: ['klank', 'kaykay-bin', 'kaykay-dur', 'ucus', 'fiskiye', ...D(3), 'zil'],
  17: ['klank', 'fiskiye', ...D(3), 'zil'],
  20: ['klank', 'asansor-bin', 'asansor-in', 'kaykay-bin', 'kaykay-dur', 'ucus', ...D(3), 'zil'],
  22: ['klank', 'boing', 'asansor-bin', 'asansor-in', ...D(3), 'zil'],
};
/** Dünyanın ilk hâllerindeki parça çizimleri (ikinci hâl yalnız bunları kullanır) */
const dunyaCizimleri = (ilk: number) => new Set(Array.from({ length: 6 }, (_, i) => bolum(ilk + i).parcalar.map((p) => p.cizim)).flat());
const dunyaIlki = (t: number) => (t <= 12 ? 7 : t <= 18 ? 13 : 19);

/** Çözümün top yolu boyunca toplanan yıldızlar (sahnedeki gibi her karede yildizYakala) */
function cozum(t: number) {
  const b = ikinciHalBolumu(t);
  const m = new Motor(b, hepsi(t));
  m.sifirla(); m.baslat();
  const alinan = new Set<number>();
  const sira: number[] = [];
  for (let i = 0; i < 60 * 20 && !m.sonuc; i++) {
    m.adim(1 / 60);
    for (const k of yildizYakala(m.top, b.ikinci.yildizlar, alinan)) { alinan.add(k); sira.push(k); }
  }
  return { sonuc: m.sonuc, alinan, sira };
}

describe('Top parkuru · Mutfak, Bahçe ve Çatı Katı ikinci hâlleri', () => {
  it('her dünyada iki ikinci hâl ve son bölümde yıldız avı; numara 100 + ilk hâl; Oyun Odası 101–106 aynen', () => {
    expect(Object.keys(DUNYA_IKINCI).map(Number)).toEqual([...TABANLAR]);
    expect(Object.keys(IKINCI_HALLER).map(Number)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(Object.keys(TUM_IKINCI_HALLER).map(Number)).toEqual([1, 2, 3, 4, 5, 6, ...TABANLAR]);
    for (const [ilk, son] of [[7, 12], [13, 18], [19, 24]]) {
      const dunya = TABANLAR.filter((t) => t >= ilk && t <= son);
      expect(dunya.length, `${ilk}–${son}`).toBe(3);
      expect(dunya.filter((t) => DUNYA_IKINCI[t].tur === 'yildiz')).toEqual([son]);
    }
    for (let no = 101; no <= 106; no++) expect(ikinciHalMi(no)).toBe(true);
    // Serbest Parkur 100'dür; ikinci hâli olmayan bölümün 100 fazlası da ikinci hâl değil
    for (const no of [100, 107, 108, 109, 113, 115, 116, 119, 121, 123, 125]) expect(ikinciHalMi(no), String(no)).toBe(false);
    expect('ikinci' in bolum(100)).toBe(false);
  });

  for (const t of TABANLAR) {
    it(`${t}. bölümün ikinci hâli ilk hâlin odasında: fon, sabitler, dominolar ve final aynı; bolum(${100 + t}) onu verir`, () => {
      const b = ikinciHalBolumu(t), ilk = bolum(t);
      expect(b.no).toBe(ikinciHalNo(t));
      expect(ikinciHalMi(b.no) && tabanNo(b.no) === t).toBe(true);
      expect(b.ad).toBe(`${ilk.ad} · ${DUNYA_IKINCI[t].ad}`);
      expect(b.ikinci.taban).toBe(t);
      for (const k of ['fon', 'dunya', 'zeminY', 'topBasi', 'itis', 'sabit', 'masalar', 'dusmeY', 'dominolar', 'final'] as const) expect(b[k], k).toEqual(ilk[k]);
      const bagli = bolum(100 + t);
      expect(bagli.no).toBe(100 + t);
      expect('ikinci' in bagli).toBe(true);
      // Ceren'in ipucu kısa (3–5 yaş): en çok on sözcük
      const ipucu = b.ikinci.ipucu;
      expect(ipucu.split(/\s+/).length).toBeLessThanOrEqual(10);
      expect(ipucu.length).toBeGreaterThan(10);
      // Yıldız avında zincir aynı, öbürlerinde parçalar başka
      const p = (x: { parcalar: readonly unknown[] }) => JSON.stringify(x.parcalar);
      if (YILDIZ_AVI.includes(t)) { expect(p(b)).toBe(p(ilk)); expect(b.eksik).toEqual(ilk.eksik); expect(b.ikinci.yildizlar).toHaveLength(3); }
      else { expect(p(b)).not.toBe(p(ilk)); expect(b.ikinci.yildizlar).toHaveLength(1); }
    });

    it(`${t}. bölümün ikinci hâli bütün parçalarıyla sonuna kadar gider; olaylar sırayla; tempo`, () => {
      const r = oynatBolum(ikinciHalBolumu(t), hepsi(t));
      expect(r.sonuc).toBe('basari');
      const sira = YILDIZ_AVI.includes(t) ? anahtar(oynatBolum(bolum(t), bolum(t).mekanizmalar.map((m) => m.id))) : ANAHTAR[t];
      expect(anahtar(r)).toEqual(sira);
      expect(r.olaylar.find((o) => o.tur === 'zil' || o.tur === 'can')!.t).toBeLessThan(YILDIZ_AVI.includes(t) ? 11 : 6);
    });

    it(`${t}. bölümün ikinci hâlinde her çekmece parçası gereklidir; yaşların eksik hâli kaçar, tamamlanınca biter`, () => {
      const b = ikinciHalBolumu(t);
      for (const e of b.eksik.bes) {
        const r = oynatBolum(ikinciHalBolumu(t), hepsi(t).filter((id) => id !== e));
        expect(r.sonuc, `${t}: ${e} yokken`).toBe('kacti');
        expect(r.dominolar.every((d) => d.durum === 'dik'), `${t}: ${e} yokken domino`).toBe(true);
      }
      for (const yas of ['minik', 'dort', 'bes'] as const) {
        const bb = ikinciHalBolumu(t);
        expect(oynatBolum(bb, yerindekiler(bb, yas)).sonuc, `${t} ${yas}`).toBe('kacti');
        const tam = ikinciHalBolumu(t);
        expect(oynatBolum(tam, [...yerindekiler(tam, yas), ...tam.eksik[yas]]).sonuc, `${t} ${yas} tam`).toBe('basari');
      }
      // Her parça bir mekanizma; çekmecedeki parça yerleşir, hiç çekmeceye girmeyen sabit gelir
      const ids = new Set(hepsi(t));
      const cekmece = new Set([...b.eksik.minik, ...b.eksik.dort, ...b.eksik.bes]);
      for (const p of b.parcalar) {
        expect(ids.has(p.id), `${t}: ${p.id}`).toBe(true);
        if (cekmece.has(p.id)) expect(p.yerlesir, `${t}: ${p.id}`).toBe(true);
      }
      for (const id of cekmece) expect(b.parcalar.some((p) => p.id === id), `${t}: ${id}`).toBe(true);
    });

    it(`${t}. bölümün ikinci hâli yalnız kendi dünyasının çizimlerini kullanır`, () => {
      const ad = dunyaCizimleri(dunyaIlki(t));
      for (const p of ikinciHalBolumu(t).parcalar) {
        expect(ad.has(p.cizim), `${t}: ${p.cizim}`).toBe(true);
        // Mutfak ve Bahçe'nin parça çizimleri geldi; Çatı Katı'nınki Astra'da (adlar ilk hâllerinkiyle aynı)
        if (t < 19) expect(existsSync(`assets/deney/parkur/${p.cizim}.webp`), p.cizim).toBe(true);
      }
    });

    it(`${t}. bölümün ikinci hâlinde gizli yıldızların hepsi çözümün yolunda, sırayla toplanır`, () => {
      const r = cozum(t);
      expect(r.sonuc).toBe('basari');
      expect(r.alinan.size).toBe(DUNYA_IKINCI[t].yildizlar.length);
      // Yıldız avında yıldızlar yolun başından sonuna yayılır: top onları dizideki sırayla alır
      expect(r.sira).toEqual(DUNYA_IKINCI[t].yildizlar.map((_, i) => i));
    });
  }

  it('10: tepsi yerine uzun rampa gerekir; ilk hâlin kısa rampasıyla top tezgâhta yavaşlar, boşluğa düşer', () => {
    const b = ikinciHalBolumu(10);
    const kisa = new YuzeyParca('rampa', M10.rampa.kutu, [M10.rampa.yuzey]);
    const bb = { ...b, mekanizmalar: [kisa, ...b.mekanizmalar.filter((m) => m.id !== 'rampa')] };
    const r = oynatBolum(bb, hepsi(10));
    expect(r.sonuc).toBe('kacti');
    expect(r.top.y).toBeGreaterThan(b.zeminY);
    expect(r.olaylar.some((o) => o.tur === 'davlumbaz-cek')).toBe(false);
  });

  it('11: takoz yokken tepsi topla boşluğa düşer, tahta dönmez', () => {
    const r = oynatBolum(ikinciHalBolumu(11), hepsi(11).filter((id) => id !== 'takoz'));
    expect(r.olaylar.some((o) => o.tur === 'kaykay-dus')).toBe(true);
    expect(r.olaylar.some((o) => o.tur === 'tahta-don')).toBe(false);
  });

  it('14: el arabası fıskiyenin taş ayağına çarpıp durur; fıskiye yokken top ayağın içine düşer', () => {
    const b = ikinciHalBolumu(14);
    oynatBolum(b, hepsi(14));
    const araba = b.mekanizmalar.find((m) => m.id === 'kaykay') as Kaykay;
    expect(araba.durum).toBe('durdu');
    expect(araba.kutu.x + araba.x + araba.kutu.w).toBeCloseTo(770, 0);
    const r = oynatBolum(ikinciHalBolumu(14), hepsi(14).filter((id) => id !== 'fiskiye'));
    expect(r.top.x).toBeGreaterThan(770);
    expect(r.top.x).toBeLessThan(870);
  });

  it('"yeni tur" işareti dünyaların ikinci hâllerinde de: ilk hâl bitip ikinci bitmeyince', () => {
    expect(yeniTurVar(11, [11])).toBe(true);
    expect(yeniTurVar(11, [11, 111])).toBe(false);
    expect(yeniTurVar(24, [23])).toBe(false);
    // ikinci hâli olmayan bölüm
    expect(yeniTurVar(13, [13])).toBe(false);
  });
});
