// Deneyler · Zincirleme Top Parkuru · Çatı Katı dünyası (1.2 planı madde 2: 6 → 24 bölüm; bölüm 19–24; yönetici 25 Kasım).
// İki yeni mekanizma, öbür dünyalarda olmayan, çatı katına özgü:
//  - Sarkaç saat: eski duvar saatinin sarkacının ucunda kepçe. Top kepçeye düşer; saat KURULUYSA (anahtar takılı) sarkaç
//    salınır, en uçta topu bırakır (salınım: enerji yukarı ve aşağı akar). Anahtar yokken sarkaç durur, top kepçede kalır.
//  - İp ve makaralı asansör: tavandaki makaradan geçen ipin bir ucunda sepet, öbür ucunda karşı ağırlık. Ağırlık TAKILIYSA
//    top sepete düşünce sepet yukarı çıkar (ağırlık iner), üst rafa devrilir (makara: ağırlık yönü değiştirir). Ağırlık yokken
//    sepet yerinde kalır.
// Çatı Katı'nda eski parçalar kılık değiştirir: trambolin eski yaylı yatak, kaykay eski paten, huni eski gramofon borusu.
// Eski sandık (fonda, sabit) topun yerde yuvarlanıp kendiliğinden dominolara gitmesini keser: her çekmece parçası gerçekten
// gereklidir (birim testi: tests/unit/deney-parkur-cati.test.ts; Mutfak/Bahçe kalıbı).
// Ölçüler fon pikseli (1672 × 941); Astra'nın Deney-Çatı paketi bu ölçülerle çizilecek (önce tek anahtar kare).
// Bağlama (Matematik/Deney oturumu, bolumler.ts ve sahne.ts): CATI_ILK…CATI_SON ve catiBolumu(no); hareketli parçaların
// görüntüsü gorunum() ile (sarkaç: mil çevresinde açı, sahne rotate(-aci) uygular; çizim aşağı sarkar hâlde; asansör: sepetin
// dikey kayması); yeni olaylar OLAY_CATI. Matematik/Deney oturumu 25 Kasım'da bağladı.
import { atis, n, TOP_R, type Dogru, type Dunya, type Kutu, type Mekanizma, type Nokta, type Top } from './motor';
import { Huni, Kaykay, Trambolin, YuzeyParca } from './mekanizmalar';
import type { Bolum } from './bolumler';

const R = TOP_R;
const FON = { w: 1672, h: 941 } as const;
const ZEMIN_Y = 690;
const K = (x: number, y: number, w: number, h: number): Kutu => ({ x, y, w, h });
const KULE = { platform: [n(80, 300), n(170, 300)] as Dogru, rampa: [n(170, 300), n(430, 350)] as Dogru, topBasi: n(128, 300 - R), itis: 170 };
const doseme = (x0: number, x1: number): Dogru => [n(x0, ZEMIN_Y), n(x1, ZEMIN_Y)];
const dominolar = (ortalar: readonly number[]) => ({ ortalar, w: 44, h: 140, zeminY: ZEMIN_Y });
const UC = [1320, 1400, 1480] as const;
const ZIL = { tur: 'zil' as const, dugme: n(1590, 592), kutu: K(1515, ZEMIN_Y - 108, 150, 110) };
/** Döşemedeki açık kapak (tavan arası deliği): kenarları topu aşağı düşürür. */
const delik = (x0: number, x1: number): Dogru[] => [[n(x0, ZEMIN_Y), n(x0, ZEMIN_Y + 220)], [n(x1, ZEMIN_Y), n(x1, ZEMIN_Y + 220)]];
/** Eski sandık (sabit): döşemede yuvarlanan topu durdurur. */
const sandik = (x: number, w = 130, h = 120): Dogru[] => [[n(x, ZEMIN_Y), n(x, ZEMIN_Y - h)], [n(x, ZEMIN_Y - h), n(x + w, ZEMIN_Y - h)], [n(x + w, ZEMIN_Y - h), n(x + w, ZEMIN_Y)]];

/** Çatı Katı'nın yeni olayları (motor.ts → Olay birliğinde; sahne.ts ses ve Kino tepkisi). */
export const OLAY_CATI = ['sarkac-al', 'sarkac-birak', 'asansor-bin', 'asansor-in'] as const;
const olay = (d: Dunya, tur: (typeof OLAY_CATI)[number]) => d.olay({ tur });
/** Hareketli parçanın görüntüsü (sahne: parçanın çizimine uygulanır). */
export type Gorunum = { aci?: number; mil?: Nokta; dy?: number };

/**
 * Sarkaç saat: mil (saatin içinde) ve kepçe (sarkacın ucu). Durgunken sarkaç solda kilitli; top kepçeye düşünce anahtar
 * takılıysa kilit açılır, sarkaç sağa salınır, en uçta top hedefe atılır; sonra sarkaç yavaşlayarak ortada durur.
 */
export class Sarkac implements Mekanizma {
  aci: number;
  bitti = false;
  private u: { t: number } | null = null;
  private salinim = 0;
  constructor(
    readonly id: string, readonly kutu: Kutu, readonly mil: Nokta, readonly boy: number,
    readonly aciBas: number, readonly aciSon: number, readonly sure: number,
    readonly hedef: Nokta, readonly ucus: number,
    /** Saati kuran parça (anahtar). */
    readonly anahtar: string,
  ) { this.aci = aciBas; }
  /** Kepçenin ortası (topun oturduğu yer: merkez kepçe dibinin R üstünde). */
  kepce(a = this.aci): Nokta { return n(this.mil.x + this.boy * Math.sin(a), this.mil.y + this.boy * Math.cos(a)); }
  yuzeyler(): readonly Dogru[] {
    // Taşırken ve bıraktıktan sonra (sarkaç ortaya dönerken) kepçe yüzey değil: atılan topun yolunu kesmesin.
    if (this.u || this.bitti) return [];
    const c = this.kepce(), y = c.y + 18;
    return [[n(c.x - 62, y - 46), n(c.x - 50, y)], [n(c.x - 50, y), n(c.x + 50, y)], [n(c.x + 50, y), n(c.x + 62, y - 46)]];
  }
  yakala(t: Top, _o: number, d: Dunya) {
    if (this.u || this.bitti || !d.var(this.anahtar)) return false;
    const c = this.kepce();
    if (Math.abs(t.x - c.x) < 52 && t.y > c.y - 90 && t.y < c.y + 20 && t.vy >= -20) {
      this.u = { t: 0 };
      olay(d, 'sarkac-al');
      return true;
    }
    return false;
  }
  tasi(t: Top, h: number, d: Dunya) {
    const u = this.u!;
    u.t += h;
    const s = Math.min(1, u.t / this.sure);
    this.aci = this.aciBas + (this.aciSon - this.aciBas) * (1 - Math.cos(Math.PI * s)) / 2;
    const c = this.kepce();
    t.x = c.x; t.y = c.y + 18 - R; t.vx = 0; t.vy = 0;
    if (s < 1) return false;
    const v = atis(t, this.hedef, this.ucus);
    t.vx = v.vx; t.vy = v.vy;
    this.u = null; this.bitti = true; this.salinim = 0;
    olay(d, 'sarkac-birak');
    return true;
  }
  /** Bıraktıktan sonra sarkaç sönümlü salınımla ortaya iner (yalnız görüntü). */
  adim(h: number) {
    if (!this.bitti) return;
    this.salinim += h;
    this.aci = this.aciSon * Math.exp(-this.salinim * 0.8) * Math.cos(this.salinim * 3.2);
  }
  mesgul() { return !!this.u; }
  gorunum(): Gorunum { return { aci: this.aci, mil: this.mil }; }
  sifirla() { this.aci = this.aciBas; this.bitti = false; this.u = null; this.salinim = 0; }
}

/**
 * İp ve makaralı asansör: sepet aşağıda (ağız sol…sağ, ağız y). Top sepete düşünce karşı ağırlık takılıysa sepet `yukselis`
 * kadar çıkar (ağırlık iner), tepede devrilir, topu `cikis` hızıyla rafa bırakır.
 */
export class Asansor implements Mekanizma {
  k = 0;
  bitti = false;
  private u: { t: number } | null = null;
  constructor(
    readonly id: string, readonly kutu: Kutu,
    readonly agiz: { sol: number; sag: number; y: number }, readonly yukselis: number, readonly sure: number,
    readonly cikis: { vx: number; vy: number },
    /** Karşı ağırlık (ipin öbür ucu). */
    readonly agirlik: string,
  ) {}
  get dy() { return -this.yukselis * this.k; }
  yuzeyler(): readonly Dogru[] {
    // Taşırken ve tepede devrildikten sonra sepet yüzey değil (devrilen sepet topun önünü kesmesin).
    if (this.u || this.bitti) return [];
    const a = this.agiz, y = a.y + this.dy, dip = y + 60;
    return [[n(a.sol, y), n(a.sol, dip)], [n(a.sol, dip), n(a.sag, dip)], [n(a.sag, dip), n(a.sag, y)]];
  }
  yakala(t: Top, _o: number, d: Dunya) {
    if (this.u || this.bitti || !d.var(this.agirlik)) return false;
    const a = this.agiz;
    if (t.x > a.sol + 4 && t.x < a.sag - 4 && t.y > a.y - 10 && t.y < a.y + 62) {
      this.u = { t: 0 };
      olay(d, 'asansor-bin');
      return true;
    }
    return false;
  }
  tasi(t: Top, h: number, d: Dunya) {
    const u = this.u!;
    u.t += h;
    const s = Math.min(1, u.t / this.sure);
    this.k = (1 - Math.cos(Math.PI * s)) / 2;
    t.x = (this.agiz.sol + this.agiz.sag) / 2; t.y = this.agiz.y + 60 - R + this.dy; t.vx = 0; t.vy = 0;
    if (s < 1) return false;
    t.vx = this.cikis.vx; t.vy = this.cikis.vy;
    this.u = null; this.bitti = true;
    olay(d, 'asansor-in');
    return true;
  }
  mesgul() { return !!this.u; }
  gorunum(): Gorunum { return { dy: this.dy }; }
  sifirla() { this.k = 0; this.bitti = false; this.u = null; }
}

export const CATI_ILK = 19;
export const CATI_SON = 24;

// ----- 19 · Sarkaç saat: rampa topu sandığın (x 520…650) üstünden kepçeye atar; sarkaç döşeme kapağının (x 760…1180) üstünden savurur -----
export const C19 = {
  rampa: { kutu: K(440, 356, 260, 120), yuzey: [n(448, 366), n(660, 420)] as Dogru },
  sarkac: { kutu: K(640, 120, 420, 420), mil: n(860, 200), boy: 300, aciBas: -0.5, aciSon: 0.55, sure: 1.0, hedef: n(1290, 600), ucus: 0.7 },
  anahtar: { kutu: K(900, 150, 80, 70) },
};
function sarkacYap(m = C19.sarkac) { return new Sarkac('sarkac', m.kutu, m.mil, m.boy, m.aciBas, m.aciSon, m.sure, m.hedef, m.ucus, 'anahtar'); }
function bolum19(): Bolum {
  const m = C19;
  const rampa = new YuzeyParca('rampa', m.rampa.kutu, [m.rampa.yuzey]);
  const anahtar = new YuzeyParca('anahtar', m.anahtar.kutu, []);
  return {
    no: 19, ad: 'Sallanan saat', yeni: 'sarkac', fon: 'cati-fon-19',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...sandik(520), ...delik(760, 1180)],
    masalar: [doseme(-200, 760), doseme(1180, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [rampa, anahtar, sarkacYap()],
    parcalar: [
      { id: 'rampa', cizim: 'c-rampa', kutu: rampa.kutu, yerlesir: true },
      { id: 'sarkac', cizim: 'c-sarkac-saat', kutu: m.sarkac.kutu, yerlesir: true },
      { id: 'anahtar', cizim: 'c-saat-anahtari', kutu: m.anahtar.kutu, yerlesir: true },
    ],
    eksik: { minik: ['anahtar'], dort: ['rampa', 'anahtar'], bes: ['rampa', 'sarkac', 'anahtar'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 20 · Makaralı asansör: kulenin rampası topu sepete (döşeme kuyusunda, x 520…640) bırakır; sepet rafa (y 300) çıkar,
// top raftan iner, sandığın (x 1150) üstünden değil önünden dominolara -----
export const C20 = {
  asansor: { kutu: K(500, 230, 160, 520), agiz: { sol: 520, sag: 640, y: 560 }, yukselis: 300, sure: 1.1, cikis: { vx: 260, vy: -40 } },
  agirlik: { kutu: K(680, 240, 90, 120) },
  raf: { kutu: K(600, 300, 580, 300), yuzey: [n(600, 322), n(1150, 560)] as Dogru },
  /** Kuyu (asansörün indiği döşeme boşluğu) ve kenarı. */
  kuyu: [[n(500, ZEMIN_Y), n(500, 920)], [n(660, ZEMIN_Y), n(660, 920)]] as Dogru[],
};
function asansorYap(m = C20.asansor) { return new Asansor('asansor', m.kutu, m.agiz, m.yukselis, m.sure, m.cikis, 'agirlik'); }
function bolum20(): Bolum {
  const m = C20;
  const raf = new YuzeyParca('raf', m.raf.kutu, [m.raf.yuzey]);
  const agirlik = new YuzeyParca('agirlik', m.agirlik.kutu, []);
  return {
    no: 20, ad: 'Makaralı asansör', yeni: 'asansor', fon: 'cati-fon-20',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...m.kuyu, ...sandik(250, 120, 140)],
    masalar: [doseme(-200, 500), doseme(660, FON.w + 200)], dusmeY: 900,
    mekanizmalar: [asansorYap(), agirlik, raf],
    parcalar: [
      { id: 'asansor', cizim: 'c-asansor-sepet', kutu: m.asansor.kutu, yerlesir: true },
      { id: 'agirlik', cizim: 'c-karsi-agirlik', kutu: m.agirlik.kutu, yerlesir: true },
      { id: 'raf', cizim: 'c-raf', kutu: m.raf.kutu, yerlesir: true },
    ],
    eksik: { minik: ['agirlik'], dort: ['agirlik', 'raf'], bes: ['asansor', 'agirlik', 'raf'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 21 · Eski yaylı yatak ve sarkaç: kule topu yatağa (x 520…700) düşürür, yatak kepçeye atar; sarkaç kapağın üstünden -----
export const C21 = {
  /** Sarkaç burada daha sağda durur (kepçe x 800): yataktan dik yükselen top kepçenin kenarına alttan çarpmaz. */
  sarkac: { ...C19.sarkac, aciBas: -0.2 },
  yatak: { kutu: K(470, 600, 240, 90), bez: [n(485, 622), n(695, 622)] as Dogru, yanlar: [[n(478, 626), n(478, 690)], [n(702, 626), n(702, 690)]] as Dogru[] },
};
function bolum21(): Bolum {
  const m = C21, s = sarkacYap(m.sarkac);
  const c = s.kepce();
  // Yüksek kavis: top kepçeye yukarıdan, neredeyse dik iner (kepçenin altına çarpmaz).
  const yatak = new Trambolin('trambolin', m.yatak.kutu, m.yatak.bez, m.yatak.yanlar, n(c.x, c.y - 5), 1.0);
  const anahtar = new YuzeyParca('anahtar', C19.anahtar.kutu, []);
  return {
    no: 21, ad: 'Yaylı yatak ve saat', yeni: 'yatak', fon: 'cati-fon-21',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...delik(760, 1180)],
    masalar: [doseme(-200, 760), doseme(1180, FON.w + 200)], dusmeY: 860,
    mekanizmalar: [yatak, anahtar, s],
    parcalar: [
      { id: 'trambolin', cizim: 'c-yayli-yatak', kutu: m.yatak.kutu, yerlesir: true },
      { id: 'sarkac', cizim: 'c-sarkac-saat', kutu: C19.sarkac.kutu, yerlesir: true },
      { id: 'anahtar', cizim: 'c-saat-anahtari', kutu: C19.anahtar.kutu, yerlesir: true },
    ],
    eksik: { minik: ['trambolin'], dort: ['trambolin', 'anahtar'], bes: ['trambolin', 'sarkac', 'anahtar'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 22 · Paten ve asansör: kule topu patene (x 560…760) düşürür; paten sandığa (x 820) çarpar, top sepete (kuyu x 880…1040)
// uçar; sepet rafa çıkar, raf dominolara indirir. Paten yokken top döşemede sandığa takılır. -----
export const C22 = {
  paten: { kutu: K(560, 600, 200, 90), guverte: { y: 642, sol: 12, sag: 188 } },
  sandik: { kutu: K(820, 570, 60, 120), yuzey: [[n(822, ZEMIN_Y), n(822, 600)], [n(822, 600), n(878, 600)]] as Dogru[] },
  ucus: { hedef: n(960, 520), sure: 0.75 },
  // Tepede sepet topu yavaşça rafa döker (raf yokken top kuyuya geri düşer).
  asansor: { kutu: K(880, 230, 160, 520), agiz: { sol: 900, sag: 1020, y: 560 }, yukselis: 300, sure: 1.1, cikis: { vx: 60, vy: -40 } },
  agirlik: { kutu: K(1060, 240, 90, 120) },
  kuyu: [[n(880, ZEMIN_Y), n(880, 920)], [n(1040, ZEMIN_Y), n(1040, 920)]] as Dogru[],
  raf: { kutu: K(940, 300, 340, 280), yuzey: [n(940, 322), n(1270, 560)] as Dogru },
};
function bolum22(): Bolum {
  const m = C22;
  const takoz = new YuzeyParca('takoz', m.sandik.kutu, m.sandik.yuzey);
  const paten = new Kaykay('kaykay', m.paten.kutu, m.paten.guverte, { id: 'takoz', x: 822 }, 880, m.ucus);
  const raf = new YuzeyParca('raf', m.raf.kutu, [m.raf.yuzey]);
  const agirlik = new YuzeyParca('agirlik', m.agirlik.kutu, []);
  return {
    no: 22, ad: 'Paten ve asansör', yeni: 'paten', fon: 'cati-fon-22',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: KULE.itis,
    sabit: [KULE.platform, KULE.rampa, ...m.kuyu],
    masalar: [doseme(-200, 880), doseme(1040, FON.w + 200)], dusmeY: 900,
    mekanizmalar: [takoz, paten, asansorYap(m.asansor), agirlik, raf],
    parcalar: [
      { id: 'kaykay', cizim: 'c-paten', kutu: m.paten.kutu, yerlesir: true },
      { id: 'takoz', cizim: 'c-sandik-kucuk', kutu: m.sandik.kutu, yerlesir: true },
      { id: 'asansor', cizim: 'c-asansor-sepet', kutu: m.asansor.kutu, yerlesir: true },
      { id: 'agirlik', cizim: 'c-karsi-agirlik', kutu: m.agirlik.kutu, yerlesir: true },
      { id: 'raf', cizim: 'c-raf', kutu: m.raf.kutu, yerlesir: true },
    ],
    eksik: { minik: ['agirlik'], dort: ['kaykay', 'agirlik'], bes: ['kaykay', 'takoz', 'agirlik', 'raf'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 23 · Asansör ve sarkaç: sepet topu rafa çıkarır; raf kepçeye indirir; sarkaç kapağın üstünden savurur -----
export const C23 = {
  asansor: { kutu: K(240, 230, 160, 520), agiz: { sol: 260, sag: 380, y: 560 }, yukselis: 300, sure: 1.1, cikis: { vx: 220, vy: -40 } },
  agirlik: { kutu: K(420, 240, 90, 120) },
  kuyu: [[n(240, ZEMIN_Y), n(240, 920)], [n(400, ZEMIN_Y), n(400, 920)]] as Dogru[],
  raf: { kutu: K(330, 300, 400, 200), yuzey: [n(330, 322), n(690, 420)] as Dogru },
  kuleRampasi: [n(170, 300), n(250, 520)] as Dogru,
};
function bolum23(): Bolum {
  const m = C23;
  const raf = new YuzeyParca('raf', m.raf.kutu, [m.raf.yuzey]);
  const agirlik = new YuzeyParca('agirlik', m.agirlik.kutu, []);
  const anahtar = new YuzeyParca('anahtar', C19.anahtar.kutu, []);
  return {
    no: 23, ad: 'Asansör ve saat', yeni: 'sarkac', fon: 'cati-fon-23',
    dunya: FON, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: 90,
    sabit: [KULE.platform, m.kuleRampasi, ...m.kuyu, ...delik(760, 1180)],
    masalar: [doseme(-200, 240), doseme(400, 760), doseme(1180, FON.w + 200)], dusmeY: 900,
    mekanizmalar: [asansorYap(m.asansor), agirlik, raf, anahtar, sarkacYap()],
    parcalar: [
      { id: 'asansor', cizim: 'c-asansor-sepet', kutu: m.asansor.kutu, yerlesir: true },
      { id: 'agirlik', cizim: 'c-karsi-agirlik', kutu: m.agirlik.kutu, yerlesir: true },
      { id: 'raf', cizim: 'c-raf-kisa', kutu: m.raf.kutu, yerlesir: true },
      { id: 'sarkac', cizim: 'c-sarkac-saat', kutu: C19.sarkac.kutu, yerlesir: true },
      { id: 'anahtar', cizim: 'c-saat-anahtari', kutu: C19.anahtar.kutu, yerlesir: true },
    ],
    eksik: { minik: ['agirlik', 'anahtar'], dort: ['agirlik', 'raf', 'anahtar'], bes: ['asansor', 'agirlik', 'raf', 'sarkac', 'anahtar'] },
    dominolar: dominolar(UC), final: ZIL,
  };
}

// ----- 24 · Çatı zinciri (iki ekran, 3344): 23. bölümün asansörü, rafı ve sarkacı; sarkaç topu gramofon borusuna atar, boru
// eski kızağa (uzun oluk) indirir; oluk dominolara ve çatı katı çanına -----
export const C24 = {
  W: 3344,
  sarkac: { ...C19.sarkac, hedef: n(1985, 560), ucus: 1.3 },
  boru: { kutu: K(1900, 500, 180, 190), agiz: { y: 540, sol: 1910, sag: 2060 }, cikis: { y: 612, sol: 1965, sag: 2025 }, kanal: [n(1992, 628), n(2092, 664)] as Dogru, ayak: [n(1960, 640), n(1960, 690)] as Dogru },
  oluk: [n(2090, 664), n(2790, 684)] as Dogru,
  dominolar: [2820, 2900, 2980, 3060] as const,
  can: { tur: 'can' as const, dugme: n(3170, 560), kutu: K(3095, ZEMIN_Y - 160, 150, 160) },
};
function bolum24(): Bolum {
  const m = C24, a = C23, h = m.boru;
  const raf = new YuzeyParca('raf', a.raf.kutu, [a.raf.yuzey]);
  const agirlik = new YuzeyParca('agirlik', a.agirlik.kutu, []);
  const anahtar = new YuzeyParca('anahtar', C19.anahtar.kutu, []);
  const boru = new Huni('huni', h.kutu, h.agiz, h.cikis, h.kanal, h.ayak);
  return {
    no: 24, ad: 'Çatı zinciri', yeni: 'can', fon: 'cati-fon-24',
    dunya: { w: m.W, h: 941 }, zeminY: ZEMIN_Y, topBasi: KULE.topBasi, itis: 90,
    // Boru yokken top kapağın ötesindeki eski halı yığınının (x 1870…2110, çukur) içine düşer.
    sabit: [KULE.platform, a.kuleRampasi, ...a.kuyu, ...delik(760, 1180), m.oluk, ...delik(1870, 2110)],
    masalar: [doseme(-200, 240), doseme(400, 760), doseme(1180, 1870), doseme(2110, m.W + 200)], dusmeY: 900,
    mekanizmalar: [asansorYap(a.asansor), agirlik, raf, anahtar, sarkacYap(m.sarkac), boru],
    parcalar: [
      { id: 'asansor', cizim: 'c-asansor-sepet', kutu: a.asansor.kutu, yerlesir: true },
      { id: 'agirlik', cizim: 'c-karsi-agirlik', kutu: a.agirlik.kutu, yerlesir: true },
      { id: 'raf', cizim: 'c-raf-kisa', kutu: a.raf.kutu, yerlesir: true },
      { id: 'sarkac', cizim: 'c-sarkac-saat', kutu: C19.sarkac.kutu, yerlesir: true },
      { id: 'anahtar', cizim: 'c-saat-anahtari', kutu: C19.anahtar.kutu, yerlesir: true },
      { id: 'huni', cizim: 'c-gramofon-borusu', kutu: h.kutu, yerlesir: true },
    ],
    eksik: { minik: ['agirlik', 'anahtar'], dort: ['agirlik', 'anahtar', 'huni'], bes: ['asansor', 'agirlik', 'raf', 'sarkac', 'anahtar', 'huni'] },
    dominolar: dominolar(m.dominolar), final: m.can,
  };
}

export function catiBolumu(no: number): Bolum {
  switch (no) {
    case 20: return bolum20();
    case 21: return bolum21();
    case 22: return bolum22();
    case 23: return bolum23();
    case 24: return bolum24();
    default: return bolum19();
  }
}
export type { Kaykay };
