// Deneyler · Serbest Parkur (1.2 planı madde 3): açılan parçalarla boş masada serbest kurma; 3 kayıt yuvası. Çocuk parçaları
// masanın istediği yerine koyar, kolu çeker, kendi zinciri çalışır. Model DOM'suz (birim testi: tests/unit/deney-serbest.test.ts):
// parça kalıpları (bölümlerdeki aynı parçalar, kendi kutusuna göre), yerleşimden bölüm kurma, kayıt yuvaları.
import { n, TOP_R, type Dogru, type Kutu, type Mekanizma, type Nokta } from './motor';
import { Huni, Tahterevalli, Trambolin, YuzeyParca } from './mekanizmalar';
import type { Bolum, ParcaBilgi } from './bolumler';

const R = TOP_R;
export const SERBEST_NO = 100;
const ZEMIN_Y = 690;
const FON = { w: 1672, h: 941 } as const;
const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
const KULE = { platform: [n(80, 300), n(170, 300)] as Dogru, rampa: [n(170, 300), n(430, 350)] as Dogru, topBasi: n(128, 300 - R), itis: 170 };

export type SerbestTur = 'rampa' | 'rampa-dik' | 'trambolin' | 'huni' | 'takoz' | 'tahterevalli';
export type Yerlesen = { tur: SerbestTur; x: number; y: number };
/**
 * Parça kalıbı: kutunun boyu, çizimi, açıldığı bölüm ve kutunun sol üstüne göre mekanizma kurucusu. `zemin`: masaya basan
 * parçada kutunun üstünden masaya basan yere uzaklık (yönetici 26 Kasım, oturtma: ayaklı parça havada durmaz, bırakılınca
 * masaya oturur). Duvara vidalı dik rampada yok (serbestçe asılır).
 */
type Kalip = { w: number; h: number; cizim: string; bolum: number; zemin?: number; kur: (id: string, o: Nokta) => Mekanizma };
/** Tahterevallinin oklavası (m-tahterevalli-oklava, tahtayla aynı tuval): tahtanın kutusuna göre bu kadar aşağıda, masada yatar. */
export const OKLAVA_DY = 37;
const p = (o: Nokta, x: number, y: number) => n(o.x + x, o.y + y);
/** Kalıplar bölümlerdeki parçaların aynısı (ölçüler o bölümdeki kutusuna göre). */
export const KALIPLAR: Record<SerbestTur, Kalip> = {
  // 1. bölümün rampası: K(440, 360, 240, 330), yüzey (450, 372) → (650, 412).
  rampa: { w: 240, h: 330, cizim: 'parca-rampa', bolum: 1, zemin: 330, kur: (id, o) => new YuzeyParca(id, K(o.x, o.y, 240, 330), [[p(o, 10, 12), p(o, 210, 52)]]) },
  // 2. bölümün dik rampası: K(425, 355, 284, 252), yüzey (448, 366) → (700, 560).
  'rampa-dik': { w: 284, h: 252, cizim: 'k2-rampa', bolum: 2, kur: (id, o) => new YuzeyParca(id, K(o.x, o.y, 284, 252), [[p(o, 23, 11), p(o, 275, 205)]]) },
  // 1. bölümün trambolini: K(690, 602, 240, 90); topu 330 px sağa, 210 px yukarı fırlatır.
  trambolin: {
    w: 240, h: 90, cizim: 'parca-trambolin', bolum: 1, zemin: 90,
    kur: (id, o) => new Trambolin(id, K(o.x, o.y, 240, 90), [p(o, 15, 20), p(o, 225, 20)], [[p(o, 8, 24), p(o, 8, 88)], [p(o, 232, 24), p(o, 232, 88)]], p(o, 330, -210), 0.9),
  },
  // 1. bölümün hunisi: K(920, 388, 230, 302).
  huni: {
    w: 230, h: 302, cizim: 'parca-huni', bolum: 1, zemin: 302,
    kur: (id, o) => new Huni(id, K(o.x, o.y, 230, 302), { y: o.y + 12, sol: o.x + 15, sag: o.x + 185 }, { y: o.y + 172, sol: o.x + 58, sag: o.x + 142 }, [p(o, 65, 202), p(o, 215, 262)], [p(o, 55, 212), p(o, 55, 302)]),
  },
  // 2. bölümün takozu: K(1040, 630, 56, 60).
  takoz: { w: 56, h: 60, cizim: 'k2-takoz', bolum: 2, zemin: 60, kur: (id, o) => new YuzeyParca(id, K(o.x, o.y, 56, 60), [[p(o, 2, 60), p(o, 2, 10)], [p(o, 2, 10), p(o, 54, 10)]]) },
  // 7. bölümün tahterevallisi: K(810, 470, 280, 150), oklava (950, 560). Serbest'te oklava masada yatar (üstü, dönme noktası,
  // y 651), tahtanın alçak ucu masaya değer (çizimin altı kutunun 129 px aşağısında): kutu y 561.
  tahterevalli: { w: 280, h: 150, cizim: 'm-tahterevalli', bolum: 7, zemin: 129, kur: (id, o) => new Tahterevalli(id, K(o.x, o.y, 280, 150), p(o, 140, 90), 140, -0.32, 0.32) },
};
export const TURLER = Object.keys(KALIPLAR) as SerbestTur[];
/** Masada parça konabilen alan (kulenin sağı, dominoların solu; tavan ile masa çizgisi arası). */
export const ALAN = { x0: 430, x1: 1160, y0: 120, y1: ZEMIN_Y } as const;
export const EN_COK_PARCA = 8;
const DOMINO = [1240, 1320, 1400, 1480] as const;

/** Açık parçalar: bitirilen bölümlerin parçaları (test kipinde hepsi). */
export function acikTurler(bitenler: readonly number[], hepsi = false): SerbestTur[] {
  return TURLER.filter((t) => hepsi || bitenler.includes(KALIPLAR[t].bolum));
}
/** Parçayı alanın içine alır, 10 px ızgaraya oturtur (kutunun altı masa çizgisini geçmez); masaya basan parça masaya oturur. */
export function yerlestir(tur: SerbestTur, x: number, y: number): Yerlesen {
  const k = KALIPLAR[tur];
  const sx = Math.round(Math.max(ALAN.x0, Math.min(ALAN.x1 - k.w, x)) / 10) * 10;
  if (k.zemin) return { tur, x: sx, y: ZEMIN_Y - k.zemin };
  const sy = Math.round(Math.max(ALAN.y0, Math.min(ALAN.y1 - k.h, y)) / 10) * 10;
  return { tur, x: sx, y: Math.min(sy, ALAN.y1 - k.h) };
}

/** Yerleşimden bölüm: kule solda, dört domino ve zil sağda; çocuğun bütün parçaları yerinde (çekmece boş). */
export function serbestBolumu(yerlesim: readonly Yerlesen[], fon = 'serbest-fon'): Bolum {
  const mekanizmalar = yerlesim.slice(0, EN_COK_PARCA).map((y, i) => KALIPLAR[y.tur].kur(y.tur + '-' + i, n(y.x, y.y)));
  const parcalar: ParcaBilgi[] = yerlesim.slice(0, EN_COK_PARCA).map((y, i) => ({ id: y.tur + '-' + i, cizim: KALIPLAR[y.tur].cizim, kutu: K(y.x, y.y, KALIPLAR[y.tur].w, KALIPLAR[y.tur].h), yerlesir: true }));
  return {
    no: SERBEST_NO, ad: 'Serbest parkur', yeni: 'serbest', fon,
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa], masalar: [[n(-200, ZEMIN_Y), n(FON.w + 200, ZEMIN_Y)]], dusmeY: 2000,
    mekanizmalar, parcalar,
    eksik: { minik: [], dort: [], bes: [] },
    dominolar: { ortalar: DOMINO, w: 44, h: 140, zeminY: ZEMIN_Y },
    final: { tur: 'zil', dugme: n(1590, 592), kutu: K(1515, ZEMIN_Y - 108, 150, 110) },
  };
}

// ----- Kayıt yuvaları -----
export const SERBEST_ANAHTARI = 'minkino-parkur-serbest-v1';
export type SerbestKayit = { yuva: 0 | 1 | 2; yuvalar: [Yerlesen[], Yerlesen[], Yerlesen[]]; calisti: [boolean, boolean, boolean] };
export const bosSerbest = (): SerbestKayit => ({ yuva: 0, yuvalar: [[], [], []], calisti: [false, false, false] });
export function serbestTemiz(v: unknown): SerbestKayit {
  const k = bosSerbest();
  if (!v || typeof v !== 'object') return k;
  const o = v as Partial<SerbestKayit>;
  if (o.yuva === 0 || o.yuva === 1 || o.yuva === 2) k.yuva = o.yuva;
  if (Array.isArray(o.yuvalar)) for (let i = 0; i < 3; i++) {
    const l = o.yuvalar[i];
    if (Array.isArray(l)) k.yuvalar[i] = l.filter((y): y is Yerlesen => !!y && TURLER.includes((y as Yerlesen).tur) && Number.isFinite((y as Yerlesen).x) && Number.isFinite((y as Yerlesen).y)).slice(0, EN_COK_PARCA).map((y) => yerlestir(y.tur, y.x, y.y));
  }
  if (Array.isArray(o.calisti)) for (let i = 0; i < 3; i++) k.calisti[i] = !!o.calisti[i];
  return k;
}

/** Çalıştırılacak yerleşim (düzenleyici kolu çekince ayarlar; bolum(SERBEST_NO) bunu kurar). */
let etkin: Yerlesen[] = [];
let etkinFon = 'serbest-fon';
export const serbestAyarla = (y: readonly Yerlesen[], fon = 'serbest-fon') => { etkin = [...y]; etkinFon = fon; };
export const serbestYerlesim = (): readonly Yerlesen[] => etkin;
export const serbestFon = () => etkinFon;
