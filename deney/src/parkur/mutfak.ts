// Deneyler · Zincirleme Top Parkuru · Mutfak dünyası (1.2 planı madde 2: 6 → 24 bölüm, önce Mutfak; bölüm 7–12). İki yeni
// mekanizma: tahterevalli (oklava üstünde kesme tahtası) ve davlumbaz (ocak davlumbazının pervanesi topu borudan yukarı çeker).
// Oyun Odası'ndaki gibi her yerleşir parça gerçekten gereklidir (birim testi: tests/unit/deney-parkur-mutfak.test.ts). Ölçüler
// fon pikseli (1672 × 941); Astra'nın Mutfak paketiyle birebir (CLAUDE-ASTRA-MESAJLAR.md, ekip/deney/parkur-mutfak/).
//  7 · Kesme tahtası: rampa topu iki tezgâhın arasındaki tahterevalliye bırakır, tahta devrilir, top karşı tezgâha iner.
//  8 · Davlumbaz: top ocağın önüne yuvarlanır, davlumbaz onu borudan çeker, raftan kızağa bırakır.
//  9 · Huni ve tahta: rampa → huni → tahterevalli.
// 10 · Tepsi ve davlumbaz: tepsi (kaykay) topu ocağa taşır, takoza çarpar, top davlumbazın ağzına uçar.
// 11 · Tahta ve davlumbaz: tahterevalli topu ocağın önüne indirir, davlumbaz çeker.
// 12 · Mutfak zinciri: hepsi bir arada, sonda büyük mutfak zili.
import { n, TOP_R, type Dogru, type Kutu } from './motor';
import { Davlumbaz, Huni, Kaykay, Tahterevalli, YuzeyParca } from './mekanizmalar';
import type { Bolum } from './bolumler';

const R = TOP_R;
const FON = { w: 1672, h: 941 } as const;
const ZEMIN_Y = 690;
const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
/** Başlangıç kulesi Oyun Odası'yla aynı yerde (mutfakta baharat rafı kılığında; kol aynı). */
const KULE = { platform: [n(80, 300), n(170, 300)] as Dogru, rampa: [n(170, 300), n(430, 350)] as Dogru, topBasi: n(128, 300 - R), itis: 170 };
const masa = (x0: number, x1: number): Dogru => [n(x0, ZEMIN_Y), n(x1, ZEMIN_Y)];
const dominolar = (ortalar: readonly number[]) => ({ ortalar, w: 44, h: 140, zeminY: ZEMIN_Y });
const DORT = [1240, 1320, 1400, 1480] as const;
const UC = [1320, 1400, 1480] as const;
const ZIL = { tur: 'zil' as const, dugme: n(1590, 592), kutu: K(1515, ZEMIN_Y - 108, 150, 110) };
/** İki tezgâh arasındaki boşluğun kenarları (topu boşluğa düşürür). */
const bosluk = (x0: number, x1: number): Dogru[] => [[n(x0, ZEMIN_Y), n(x0, ZEMIN_Y + 220)], [n(x1, ZEMIN_Y), n(x1, ZEMIN_Y + 220)]];

export const MUTFAK_ILK = 7;
export const MUTFAK_SON = 12;

// ----- 7 · Kesme tahtası: tezgâh boşluğu x 790…1110; tahta oklavada (950, 560) -----
export const M7 = {
  rampa: { kutu: K(440, 356, 330, 150), yuzey: [n(448, 366), n(760, 470)] as Dogru },
  tahta: { kutu: K(810, 470, 280, 150), pivot: n(950, 560), yari: 140, a0: -0.32, a1: 0.32 },
  /** Karşı tezgâhta kesme tahtası rafı: tahtanın ucundan dominolara iner (fonda çizili). */
  kizak: [n(1078, 616), n(1215, 672)] as Dogru,
};
function bolum7(): Bolum {
  const rampa = new YuzeyParca('rampa', M7.rampa.kutu, [M7.rampa.yuzey]);
  const t = M7.tahta;
  const tahta = new Tahterevalli('tahterevalli', t.kutu, t.pivot, t.yari, t.a0, t.a1);
  return {
    no: 7, ad: 'Kesme tahtası', yeni: 'tahterevalli', fon: 'mutfak-fon-7',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, M7.kizak, ...bosluk(790, 1110)],
    masalar: [masa(-200, 790), masa(1110, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [rampa, tahta],
    parcalar: [
      { id: 'rampa', cizim: 'm-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'tahterevalli', cizim: 'm-tahterevalli', kutu: t.kutu, yerlesir: true },
    ],
    eksik: { minik: ['tahterevalli'], dort: ['rampa', 'tahterevalli'], bes: ['rampa', 'tahterevalli'] },
    dominolar: dominolar(DORT), final: ZIL,
  };
}

// ----- 8 · Davlumbaz: ocak x 940…1100; davlumbaz ağzı x 950…1080; boru yukarı çıkar, raftan kızağa -----
export const M8 = {
  rampa: { kutu: K(440, 356, 450, 260), yuzey: [n(448, 366), n(880, 600)] as Dogru },
  davlumbaz: { kutu: K(920, 120, 260, 260), agiz: { sol: 950, sag: 1080, y: 640 } },
  boru: [n(1015, 640), n(1015, 220), n(1110, 165), n(1180, 165)],
  /** Raf ve kızak (fonda): borunun ağzından dominolara iner. */
  kizak: [n(1170, 200), n(1300, 684)] as Dogru,
  /** Ocağın önündeki basamak: rampa yokken top ona çarpıp durur; rampa topu basamağın üstünden ocağa atar. */
  basamak: [[n(900, ZEMIN_Y), n(900, 645)], [n(900, 645), n(935, 645)], [n(935, 645), n(935, ZEMIN_Y)]] as Dogru[],
  /** Ocağın arka duvarı: pervane yokken top burada durur. */
  duvar: [n(1105, ZEMIN_Y), n(1105, 540)] as Dogru,
};
function bolum8(): Bolum {
  const rampa = new YuzeyParca('rampa', M8.rampa.kutu, [M8.rampa.yuzey]);
  const d = new Davlumbaz('davlumbaz', M8.davlumbaz.kutu, M8.davlumbaz.agiz, M8.boru, { vx: 160, vy: 0 });
  return {
    no: 8, ad: 'Pervane', yeni: 'davlumbaz', fon: 'mutfak-fon-8',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, M8.kizak, M8.duvar, ...M8.basamak],
    masalar: [masa(-200, FON.w + 200)], dusmeY: 2000,
    mekanizmalar: [rampa, d],
    parcalar: [
      { id: 'rampa', cizim: 'm-rampa-uzun', kutu: rampa.kutu, yerlesir: true },
      { id: 'davlumbaz', cizim: 'm-davlumbaz-pervane', kutu: M8.davlumbaz.kutu, yerlesir: true },
    ],
    eksik: { minik: ['davlumbaz'], dort: ['rampa', 'davlumbaz'], bes: ['rampa', 'davlumbaz'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 9 · Süzgeç ve tahta: rampa topu tezgâhtaki süzgece atar; süzgeç onu boşluğun üstündeki tahterevalliye bırakır; boşluk x 990…1260 -----
export const M9 = {
  rampa: { kutu: K(440, 360, 240, 330), yuzey: [n(450, 372), n(650, 412)] as Dogru },
  huni: { kutu: K(830, 500, 180, 190), agiz: { y: 540, sol: 840, sag: 990 }, cikis: { y: 612, sol: 895, sag: 955 }, kanal: [n(922, 628), n(1000, 672)] as Dogru, ayak: [n(890, 640), n(890, 690)] as Dogru },
  /** Tezgâhın ucundaki alçak kenar (fonda): süzgeç yokken yuvarlanan top ona dayanır; süzgecin oluğu üstünden geçer. */
  kenar: [[n(960, ZEMIN_Y), n(960, 656)], [n(960, 656), n(988, 656)]] as Dogru[],
  tahta: { kutu: K(985, 580, 280, 150), pivot: n(1120, 650), yari: 140, a0: -0.32, a1: 0.32 },
};
function bolum9(): Bolum {
  const rampa = new YuzeyParca('rampa', M9.rampa.kutu, [M9.rampa.yuzey]);
  const h = M9.huni, t = M9.tahta;
  const huni = new Huni('huni', h.kutu, h.agiz, h.cikis, h.kanal, h.ayak);
  const tahta = new Tahterevalli('tahterevalli', t.kutu, t.pivot, t.yari, t.a0, t.a1, 520);
  return {
    no: 9, ad: 'Süzgeç ve tahta', yeni: 'suzgec', fon: 'mutfak-fon-9',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...M9.kenar, ...bosluk(990, 1260)],
    masalar: [masa(-200, 990), masa(1260, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [rampa, huni, tahta],
    parcalar: [
      { id: 'rampa', cizim: 'm-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'huni', cizim: 'm-suzgec', kutu: h.kutu, yerlesir: true },
      { id: 'tahterevalli', cizim: 'm-tahterevalli', kutu: t.kutu, yerlesir: true },
    ],
    eksik: { minik: ['tahterevalli'], dort: ['huni', 'tahterevalli'], bes: ['rampa', 'huni', 'tahterevalli'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 10 · Tepsi ve davlumbaz: tepsi (kaykay) topu taşır, takoza çarpar; top boşluğun üstünden ocağın önüne uçar, davlumbaz
// çeker, borunun ağzından kızağa. İki tezgâh x …1100 ve 1200…; davlumbaz ağzı x 1205…1315 -----
export const M10 = {
  masaA: 1100, masaB: 1200,
  rampa: { kutu: K(440, 356, 280, 210), yuzey: [n(448, 366), n(700, 560)] as Dogru },
  tepsi: { kutu: K(700, 600, 200, 90), guverte: { y: 642, sol: 12, sag: 188 } },
  takoz: { kutu: K(1040, 630, 56, 60), yuzey: [[n(1042, 690), n(1042, 640)], [n(1042, 640), n(1094, 640)]] as Dogru[] },
  ucus: { hedef: n(1240, 640), sure: 0.5 },
  davlumbaz: { kutu: K(1180, 120, 220, 260), agiz: { sol: 1205, sag: 1315, y: 630 } },
  boru: [n(1262, 640), n(1262, 250)],
  kizak: [n(1250, 285), n(1352, 684)] as Dogru,
  duvar: [n(1330, ZEMIN_Y), n(1330, 615)] as Dogru,
};
function bolum10(): Bolum {
  const m = M10;
  const rampa = new YuzeyParca('rampa', m.rampa.kutu, [m.rampa.yuzey]);
  const takoz = new YuzeyParca('takoz', m.takoz.kutu, m.takoz.yuzey);
  const tepsi = new Kaykay('kaykay', m.tepsi.kutu, m.tepsi.guverte, { id: 'takoz', x: 1042 }, m.masaA, m.ucus);
  const d = new Davlumbaz('davlumbaz', m.davlumbaz.kutu, m.davlumbaz.agiz, m.boru, { vx: 90, vy: 0 });
  return {
    no: 10, ad: 'Tepsi ve pervane', yeni: 'tepsi', fon: 'mutfak-fon-10',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, m.kizak, m.duvar, [n(m.masaA, ZEMIN_Y), n(m.masaA, ZEMIN_Y + 200)], [n(m.masaB, ZEMIN_Y), n(m.masaB, ZEMIN_Y + 200)]],
    masalar: [masa(-200, m.masaA), masa(m.masaB, FON.w + 200)], dusmeY: 840,
    mekanizmalar: [rampa, takoz, tepsi, d],
    parcalar: [
      { id: 'rampa', cizim: 'm-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'kaykay', cizim: 'm-tepsi', kutu: m.tepsi.kutu, yerlesir: true },
      { id: 'takoz', cizim: 'm-takoz', kutu: takoz.kutu, yerlesir: true },
      { id: 'davlumbaz', cizim: 'm-davlumbaz-pervane', kutu: m.davlumbaz.kutu, yerlesir: true },
    ],
    eksik: { minik: ['davlumbaz'], dort: ['kaykay', 'davlumbaz'], bes: ['kaykay', 'takoz', 'davlumbaz'] },
    dominolar: dominolar([1395, 1445, 1495]), final: ZIL,
  };
}

// ----- 11 · Tahta ve davlumbaz: 7. bölümün tahtası topu karşı tezgâha indirir; tezgâhta davlumbazın ağzı x 1125…1235 -----
export const M11 = {
  davlumbaz: { kutu: K(1100, 120, 220, 260), agiz: { sol: 1125, sag: 1235, y: 630 } },
  boru: [n(1185, 640), n(1185, 250)],
  kizak: [n(1172, 285), n(1296, 684)] as Dogru,
  duvar: [n(1265, ZEMIN_Y), n(1265, 615)] as Dogru,
};
function bolum11(): Bolum {
  const rampa = new YuzeyParca('rampa', M7.rampa.kutu, [M7.rampa.yuzey]);
  const t = M7.tahta;
  const tahta = new Tahterevalli('tahterevalli', t.kutu, t.pivot, t.yari, t.a0, t.a1);
  const d = new Davlumbaz('davlumbaz', M11.davlumbaz.kutu, M11.davlumbaz.agiz, M11.boru, { vx: 90, vy: 0 });
  return {
    no: 11, ad: 'Tahta ve pervane', yeni: 'davlumbaz', fon: 'mutfak-fon-11',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, M11.kizak, M11.duvar, ...bosluk(790, 1110)],
    masalar: [masa(-200, 790), masa(1110, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [rampa, tahta, d],
    parcalar: [
      { id: 'rampa', cizim: 'm-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'tahterevalli', cizim: 'm-tahterevalli', kutu: t.kutu, yerlesir: true },
      { id: 'davlumbaz', cizim: 'm-davlumbaz-pervane', kutu: M11.davlumbaz.kutu, yerlesir: true },
    ],
    eksik: { minik: ['davlumbaz'], dort: ['tahterevalli', 'davlumbaz'], bes: ['rampa', 'tahterevalli', 'davlumbaz'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 12 · Mutfak zinciri (iki ekran, 3344): 11. bölümün tahtası ve davlumbazı; davlumbazın borusu tavan boyunca ikinci
// ekrana uzanır, topu süzgece bırakır; süzgeç ikinci tahterevalliye, o da dominolara ve büyük mutfak ziline -----
export const M12 = {
  W: 3344,
  davlumbaz: { kutu: K(1100, 120, 220, 260), agiz: { sol: 1125, sag: 1235, y: 630 } },
  boru: [n(1185, 640), n(1185, 230), n(1240, 175), n(2410, 175), n(2415, 300)],
  duvar: [n(1265, ZEMIN_Y), n(1265, 560)] as Dogru,
  huni: { kutu: K(2330, 500, 180, 190), agiz: { y: 540, sol: 2340, sag: 2490 }, cikis: { y: 612, sol: 2395, sag: 2455 }, kanal: [n(2422, 628), n(2500, 672)] as Dogru, ayak: [n(2390, 640), n(2390, 690)] as Dogru },
  tahta2: { kutu: K(2485, 580, 280, 150), pivot: n(2620, 650), yari: 140, a0: -0.32, a1: 0.32 },
  dominolar: [2820, 2900, 2980, 3060] as const,
  zil: { tur: 'zil' as const, dugme: n(3170, 592), kutu: K(3095, ZEMIN_Y - 108, 150, 110) },
};
function bolum12(): Bolum {
  const m = M12;
  const rampa = new YuzeyParca('rampa', M7.rampa.kutu, [M7.rampa.yuzey]);
  const t = M7.tahta, t2 = m.tahta2, h = m.huni;
  const tahta = new Tahterevalli('tahterevalli', t.kutu, t.pivot, t.yari, t.a0, t.a1);
  const d = new Davlumbaz('davlumbaz', m.davlumbaz.kutu, m.davlumbaz.agiz, m.boru, { vx: 0, vy: 0 }, 900);
  const huni = new Huni('huni', h.kutu, h.agiz, h.cikis, h.kanal, h.ayak);
  const tahta2 = new Tahterevalli('tahterevalli-2', t2.kutu, t2.pivot, t2.yari, t2.a0, t2.a1, 520);
  return {
    no: 12, ad: 'Mutfak zinciri', yeni: 'zil', fon: 'mutfak-fon-12',
    dunya: { w: m.W, h: 941 }, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, m.duvar, ...bosluk(790, 1110), ...bosluk(2490, 2760)],
    masalar: [masa(-200, 790), masa(1110, 2490), masa(2760, m.W + 200)], dusmeY: 860,
    mekanizmalar: [rampa, tahta, d, huni, tahta2],
    parcalar: [
      { id: 'rampa', cizim: 'm-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'tahterevalli', cizim: 'm-tahterevalli', kutu: t.kutu, yerlesir: true },
      { id: 'davlumbaz', cizim: 'm-davlumbaz-pervane', kutu: m.davlumbaz.kutu, yerlesir: true },
      { id: 'huni', cizim: 'm-suzgec', kutu: h.kutu, yerlesir: true },
      { id: 'tahterevalli-2', cizim: 'm-tahterevalli', kutu: t2.kutu, yerlesir: true },
    ],
    eksik: { minik: ['davlumbaz', 'tahterevalli-2'], dort: ['tahterevalli', 'davlumbaz', 'huni'], bes: ['rampa', 'tahterevalli', 'davlumbaz', 'huni', 'tahterevalli-2'] },
    dominolar: dominolar(m.dominolar), final: m.zil,
  };
}

export function mutfakBolumu(no: number): Bolum {
  switch (no) {
    case 8: return bolum8();
    case 9: return bolum9();
    case 10: return bolum10();
    case 11: return bolum11();
    case 12: return bolum12();
    default: return bolum7();
  }
}
// İleride kullanılacak mekanizmalar (9–12): Huni, Kaykay.
export type { Huni, Kaykay };
