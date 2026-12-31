// Deneyler · Zincirleme Top Parkuru · Bahçe dünyası (1.2 planı madde 2: 6 → 24 bölüm; bölüm 13–18). İki yeni mekanizma:
// teleferik (ağaç evinden göletin karşısına ipte kayan sepet) ve fıskiye (hortumla gelen su topu çitin üstünden atar). Bahçe'de
// kaykay el arabası, huni sulama hunisi kılığında. Her yerleşir parça gerçekten gereklidir (birim testi:
// tests/unit/deney-parkur-bahce.test.ts). Ölçüler fon pikseli (1672 × 941); Astra'nın Deney-Bahçe paketiyle birebir.
// 13 · Teleferik: rampa topu ağaç evinin rafından sepete bırakır, sepet göletin üstünden kayar.
// 14 · Fıskiye: rampa topu fıskiyenin tablasına bırakır; hortum takılıysa su topu çitin üstünden dominolara atar.
// 15 · El arabası ve teleferik: el arabası topu ağaç evinin dibine taşır, taşa çarpar; top sepete uçar.
// 16 · Fıskiye ve teleferik: fıskiye topu ağaç evinin rafına atar, sepet göletin üstünden indirir.
// 17 · Sulama hunisi ve fıskiye: huni topu fıskiyenin tablasına bırakır.
// 18 · Bahçe zinciri: hepsi bir arada, iki ekran; sonda bahçe zili.
import { n, TOP_R, type Dogru, type Kutu } from './motor';
import { Fiskiye, Huni, Kaykay, Teleferik, YuzeyParca } from './mekanizmalar';
import type { Bolum } from './bolumler';

const R = TOP_R;
const FON = { w: 1672, h: 941 } as const;
const ZEMIN_Y = 690;
const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
const KULE = { platform: [n(80, 300), n(170, 300)] as Dogru, rampa: [n(170, 300), n(430, 350)] as Dogru, topBasi: n(128, 300 - R), itis: 170 };
const cim = (x0: number, x1: number): Dogru => [n(x0, ZEMIN_Y), n(x1, ZEMIN_Y)];
const dominolar = (ortalar: readonly number[]) => ({ ortalar, w: 44, h: 140, zeminY: ZEMIN_Y });
const UC = [1320, 1400, 1480] as const;
const ZIL = { tur: 'zil' as const, dugme: n(1590, 592), kutu: K(1515, ZEMIN_Y - 108, 150, 110) };
/** Gölet (çimde çukur): kenarları topu suya düşürür. */
const golet = (x0: number, x1: number): Dogru[] => [[n(x0, ZEMIN_Y), n(x0, ZEMIN_Y + 220)], [n(x1, ZEMIN_Y), n(x1, ZEMIN_Y + 220)]];

export const BAHCE_ILK = 13;
export const BAHCE_SON = 18;

// ----- 13 · Teleferik: gölet x 880…1240; ağaç evinin rafı x 700…760 (y 420); ip (810, 455) → (1268, 610) -----
export const B13 = {
  rampa: { kutu: K(440, 356, 330, 90), yuzey: [n(448, 366), n(700, 420)] as Dogru },
  raf: [n(700, 420), n(760, 428)] as Dogru,
  teleferik: { kutu: K(760, 380, 540, 290), agiz: { sol: 765, sag: 860, y: 440 }, ust: n(812, 470), alt: n(1268, 612) },
};
function bolum13(): Bolum {
  const rampa = new YuzeyParca('rampa', B13.rampa.kutu, [B13.rampa.yuzey]);
  const t = B13.teleferik;
  const tel = new Teleferik('teleferik', t.kutu, t.agiz, t.ust, t.alt, 1.1, { vx: 300, vy: 0 });
  return {
    no: 13, ad: 'Teleferik', yeni: 'teleferik', fon: 'bahce-fon-13',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, B13.raf, ...golet(880, 1240)],
    masalar: [cim(-200, 880), cim(1240, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [rampa, tel],
    parcalar: [
      { id: 'rampa', cizim: 'b-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'teleferik', cizim: 'b-teleferik-sepet', kutu: t.kutu, yerlesir: true },
    ],
    eksik: { minik: ['teleferik'], dort: ['rampa', 'teleferik'], bes: ['rampa', 'teleferik'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 14 · Fıskiye: tabla x 760…880 (dip y 640, çimden yükseltilmiş taş); çit x 1040 (y 520…690); hortum musluktan fıskiyeye -----
export const B14 = {
  rampa: { kutu: K(440, 356, 300, 200), yuzey: [n(448, 366), n(720, 520)] as Dogru },
  fiskiye: { kutu: K(740, 560, 160, 130), tabla: { sol: 760, sag: 880, dip: 640 }, hedef: n(1270, 600), sure: 0.95 },
  hortum: { kutu: K(560, 600, 220, 90) },
  /** Fıskiyenin taş ayağı (fonda) ve çit. */
  ayak: [[n(770, 640), n(770, ZEMIN_Y)], [n(870, 640), n(870, ZEMIN_Y)]] as Dogru[],
  cit: [[n(1040, ZEMIN_Y), n(1040, 520)], [n(1040, 520), n(1060, 520)], [n(1060, 520), n(1060, ZEMIN_Y)]] as Dogru[],
};
function bolum14(): Bolum {
  const m = B14;
  const rampa = new YuzeyParca('rampa', m.rampa.kutu, [m.rampa.yuzey]);
  const f = new Fiskiye('fiskiye', m.fiskiye.kutu, m.fiskiye.tabla, m.fiskiye.hedef, m.fiskiye.sure, 'hortum');
  const hortum = new YuzeyParca('hortum', m.hortum.kutu, []);
  return {
    no: 14, ad: 'Fıskiye', yeni: 'fiskiye', fon: 'bahce-fon-14',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...m.ayak, ...m.cit],
    masalar: [cim(-200, FON.w + 200)], dusmeY: 2000,
    mekanizmalar: [rampa, hortum, f],
    parcalar: [
      { id: 'rampa', cizim: 'b-rampa-uzun', kutu: rampa.kutu, yerlesir: true },
      { id: 'hortum', cizim: 'b-hortum', kutu: m.hortum.kutu, yerlesir: true },
      { id: 'fiskiye', cizim: 'b-fiskiye', kutu: m.fiskiye.kutu, yerlesir: true },
    ],
    eksik: { minik: ['hortum'], dort: ['hortum', 'fiskiye'], bes: ['rampa', 'hortum', 'fiskiye'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 15 · El arabası ve teleferik: kulenin attığı top el arabasına (x 600…800, güverte y 642) düşer; araba taşa (x 850)
// çarpar, top sepete uçar; sepet 16. bölümdeki gibi göletin (x 960…1240) üstünden kayar -----
export const B15 = {
  araba: { kutu: K(600, 600, 200, 90), guverte: { y: 642, sol: 12, sag: 188 } },
  tas: { kutu: K(850, 630, 56, 60), yuzey: [[n(852, 690), n(852, 640)], [n(852, 640), n(904, 640)]] as Dogru[] },
  ucus: { hedef: n(905, 440), sure: 0.9 },
};
function bolum15(): Bolum {
  const m = B15, t = B16.teleferik;
  const tas = new YuzeyParca('takoz', m.tas.kutu, m.tas.yuzey);
  const araba = new Kaykay('kaykay', m.araba.kutu, m.araba.guverte, { id: 'takoz', x: 852 }, 960, m.ucus);
  const tel = new Teleferik('teleferik', t.kutu, t.agiz, t.ust, t.alt, 1.0, { vx: 300, vy: 0 });
  return {
    no: 15, ad: 'El arabası ve teleferik', yeni: 'el-arabasi', fon: 'bahce-fon-15',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...golet(960, 1240)],
    masalar: [cim(-200, 960), cim(1240, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [tas, araba, tel],
    parcalar: [
      { id: 'kaykay', cizim: 'b-el-arabasi', kutu: m.araba.kutu, yerlesir: true },
      { id: 'takoz', cizim: 'b-tas', kutu: m.tas.kutu, yerlesir: true },
      { id: 'teleferik', cizim: 'b-teleferik-sepet', kutu: t.kutu, yerlesir: true },
    ],
    eksik: { minik: ['teleferik'], dort: ['kaykay', 'teleferik'], bes: ['kaykay', 'takoz', 'teleferik'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 16 · Fıskiye ve teleferik: kulenin attığı top fıskiyenin tablasına düşer (x 600…740); su onu sepete atar; gölet x 960…1240 -----
export const B16 = {
  fiskiye: { kutu: K(590, 560, 160, 130), tabla: { sol: 600, sag: 740, dip: 640 }, hedef: n(905, 468), sure: 0.8 },
  hortum: { kutu: K(400, 600, 200, 90) },
  ayak: [[n(612, 640), n(612, ZEMIN_Y)], [n(728, 640), n(728, ZEMIN_Y)]] as Dogru[],
  teleferik: { kutu: K(850, 380, 450, 290), agiz: { sol: 858, sag: 952, y: 440 }, ust: n(905, 470), alt: n(1268, 612) },
};
function bolum16(): Bolum {
  const m = B16, t = m.teleferik;
  const f = new Fiskiye('fiskiye', m.fiskiye.kutu, m.fiskiye.tabla, m.fiskiye.hedef, m.fiskiye.sure, 'hortum');
  const hortum = new YuzeyParca('hortum', m.hortum.kutu, []);
  const tel = new Teleferik('teleferik', t.kutu, t.agiz, t.ust, t.alt, 1.0, { vx: 300, vy: 0 });
  return {
    no: 16, ad: 'Fıskiye ve teleferik', yeni: 'fiskiye', fon: 'bahce-fon-16',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...m.ayak, ...golet(960, 1240)],
    masalar: [cim(-200, 960), cim(1240, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [hortum, f, tel],
    parcalar: [
      { id: 'hortum', cizim: 'b-hortum', kutu: m.hortum.kutu, yerlesir: true },
      { id: 'fiskiye', cizim: 'b-fiskiye', kutu: m.fiskiye.kutu, yerlesir: true },
      { id: 'teleferik', cizim: 'b-teleferik-sepet', kutu: t.kutu, yerlesir: true },
    ],
    eksik: { minik: ['hortum'], dort: ['hortum', 'teleferik'], bes: ['hortum', 'fiskiye', 'teleferik'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 17 · Sulama hunisi ve fıskiye: rampa → huni (x 840…990) → oluk → fıskiye (x 1000…1120) → çitin (x 1180) üstünden -----
export const B17 = {
  rampa: { kutu: K(440, 360, 240, 330), yuzey: [n(450, 372), n(650, 412)] as Dogru },
  huni: { kutu: K(830, 500, 180, 190), agiz: { y: 540, sol: 840, sag: 990 }, cikis: { y: 612, sol: 895, sag: 955 }, kanal: [n(922, 628), n(1000, 660)] as Dogru, ayak: [n(890, 640), n(890, 690)] as Dogru },
  kenar: [[n(960, ZEMIN_Y), n(960, 656)], [n(960, 656), n(985, 656)]] as Dogru[],
  fiskiye: { kutu: K(990, 560, 150, 130), tabla: { sol: 1000, sag: 1120, dip: 680 }, hedef: n(1290, 600), sure: 0.8 },
  hortum: { kutu: K(1100, 600, 180, 90) },
  cit: [[n(1180, ZEMIN_Y), n(1180, 540)], [n(1180, 540), n(1196, 540)], [n(1196, 540), n(1196, ZEMIN_Y)]] as Dogru[],
};
function bolum17(): Bolum {
  const m = B17, h = m.huni;
  const rampa = new YuzeyParca('rampa', m.rampa.kutu, [m.rampa.yuzey]);
  const huni = new Huni('huni', h.kutu, h.agiz, h.cikis, h.kanal, h.ayak);
  const f = new Fiskiye('fiskiye', m.fiskiye.kutu, m.fiskiye.tabla, m.fiskiye.hedef, m.fiskiye.sure, 'hortum');
  const hortum = new YuzeyParca('hortum', m.hortum.kutu, []);
  return {
    no: 17, ad: 'Sulama hunisi ve fıskiye', yeni: 'sulama-hunisi', fon: 'bahce-fon-17',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...m.kenar, ...m.cit],
    masalar: [cim(-200, FON.w + 200)], dusmeY: 2000,
    mekanizmalar: [rampa, huni, hortum, f],
    parcalar: [
      { id: 'rampa', cizim: 'b-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'huni', cizim: 'b-sulama-hunisi', kutu: h.kutu, yerlesir: true },
      { id: 'hortum', cizim: 'b-hortum', kutu: m.hortum.kutu, yerlesir: true },
      { id: 'fiskiye', cizim: 'b-fiskiye', kutu: m.fiskiye.kutu, yerlesir: true },
    ],
    eksik: { minik: ['hortum'], dort: ['huni', 'hortum'], bes: ['rampa', 'huni', 'hortum', 'fiskiye'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 18 · Bahçe zinciri (iki ekran, 3344): 15. bölümün el arabası, taşı ve teleferiği; sepet göletin karşısında topu
// fıskiyenin tablasına bırakır; su topu çitin üstünden sulama hunisine atar; huni uzun oluktan dominolara ve bahçe ziline -----
export const B18 = {
  W: 3344,
  teleferik: { kutu: K(850, 380, 520, 290), agiz: { sol: 858, sag: 952, y: 440 }, ust: n(905, 470), alt: n(1320, 600) },
  fiskiye: { kutu: K(1270, 560, 160, 130), tabla: { sol: 1280, sag: 1400, dip: 680 }, hedef: n(1985, 548), sure: 1.1 },
  hortum: { kutu: K(1420, 600, 200, 90) },
  cit: [[n(1640, ZEMIN_Y), n(1640, 470)], [n(1640, 470), n(1660, 470)], [n(1660, 470), n(1660, ZEMIN_Y)]] as Dogru[],
  huni: { kutu: K(1900, 500, 180, 190), agiz: { y: 540, sol: 1910, sag: 2060 }, cikis: { y: 612, sol: 1965, sag: 2025 }, kanal: [n(1992, 628), n(2092, 664)] as Dogru, ayak: [n(1960, 640), n(1960, 690)] as Dogru },
  /** Uzun bahçe oluğu (fonda): hunisinin oluğundan dominolara. */
  oluk: [n(2090, 664), n(2790, 684)] as Dogru,
  dominolar: [2820, 2900, 2980, 3060] as const,
  zil: { tur: 'zil' as const, dugme: n(3170, 592), kutu: K(3095, ZEMIN_Y - 108, 150, 110) },
};
function bolum18(): Bolum {
  const m = B18, t = m.teleferik, h = m.huni, a = B15;
  const tas = new YuzeyParca('takoz', a.tas.kutu, a.tas.yuzey);
  const araba = new Kaykay('kaykay', a.araba.kutu, a.araba.guverte, { id: 'takoz', x: 852 }, 960, a.ucus);
  const tel = new Teleferik('teleferik', t.kutu, t.agiz, t.ust, t.alt, 1.0, { vx: 0, vy: 0 });
  const f = new Fiskiye('fiskiye', m.fiskiye.kutu, m.fiskiye.tabla, m.fiskiye.hedef, m.fiskiye.sure, 'hortum');
  const hortum = new YuzeyParca('hortum', m.hortum.kutu, []);
  const huni = new Huni('huni', h.kutu, h.agiz, h.cikis, h.kanal, h.ayak);
  return {
    no: 18, ad: 'Bahçe zinciri', yeni: 'zil', fon: 'bahce-fon-18',
    dunya: { w: m.W, h: 941 }, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    // Çitin arkasında çiçek tarhı (x 1870…2110, çukur): huni yokken top suyun ucundan tarhın içine düşer.
    sabit: [KULE.platform, KULE.rampa, ...golet(960, 1240), ...m.cit, m.oluk, ...golet(1870, 2110)],
    masalar: [cim(-200, 960), cim(1240, 1870), cim(2110, m.W + 200)], dusmeY: 860,
    mekanizmalar: [tas, araba, tel, hortum, f, huni],
    parcalar: [
      { id: 'kaykay', cizim: 'b-el-arabasi', kutu: a.araba.kutu, yerlesir: true },
      { id: 'takoz', cizim: 'b-tas', kutu: a.tas.kutu, yerlesir: true },
      { id: 'teleferik', cizim: 'b-teleferik-sepet', kutu: t.kutu, yerlesir: true },
      { id: 'hortum', cizim: 'b-hortum', kutu: m.hortum.kutu, yerlesir: true },
      { id: 'fiskiye', cizim: 'b-fiskiye', kutu: m.fiskiye.kutu, yerlesir: true },
      { id: 'huni', cizim: 'b-sulama-hunisi', kutu: h.kutu, yerlesir: true },
    ],
    eksik: { minik: ['teleferik', 'hortum'], dort: ['kaykay', 'teleferik', 'hortum'], bes: ['kaykay', 'takoz', 'teleferik', 'hortum', 'fiskiye', 'huni'] },
    dominolar: dominolar(m.dominolar), final: m.zil,
  };
}

export function bahceBolumu(no: number): Bolum {
  switch (no) {
    case 14: return bolum14();
    case 15: return bolum15();
    case 16: return bolum16();
    case 17: return bolum17();
    case 18: return bolum18();
    default: return bolum13();
  }
}
export type { Huni, Kaykay };
