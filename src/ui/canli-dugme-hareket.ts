/**
 * Canlı düğmelerin hareketleri: her düğme anlamına uyan kısa bir iş yapar. Ev, geri ve dinle Barış'ın onayladığı
 * hareketlerin aynısıdır (ekip/uygulama/ikon-canli/canli-dugme.js), sayıları değiştirilmez.
 * Kurallar (tests/unit/canli-dugme.test.ts hesaplayarak denetler): her hareket bütün parçaları, basışta ezilen işareti de,
 * yerine bırakarak biter; işaret düğme yüzünün dışına taşıp kesilmez (oklar bilerek çıkar); uçan yıldız işaretin üstüne binmez.
 */
import tablo from './canli-dugme-tablo.json';

export type CanliTur = keyof typeof tablo;
export type Kare = Keyframe;
/** Uçan küçük çizimler. Yıldız pembedir: krem işarete ve krem çerçeveye karışmaz. */
export type UcanAd = 'kalp' | 'nota' | 'bulut' | 'yildiz';

/** Hareketin gördüğü düğme: parçalar, oynatma ve dışarı uçan küçük çizimler. */
export interface Oynatan {
  isaret: Element;
  kapak: Element;
  parca(ad: string): Element;
  oyna(el: Element, kareler: Kare[], sure: number, gecikme?: number, yumus?: string): void;
  ucur(ad: UcanAd, u: Ucus): void;
  sonra(ms: number, is: () => void): void;
}
export interface Ucus { x: number; y: number; boy: number; gx: number; gy: number; don?: number; sure?: number; gecikme?: number }
export const UCUS_SURE = 1100;
/** Uçan parçanın yolu: büyüyerek çıkar, hafif sallanarak süzülür, sönerek kaybolur */
export function ucusKareleri({ gx, gy, don = 0 }: Ucus): Kare[] {
  return [...Array(13).keys()].map((i) => {
    const t = i / 12, s = t < 0.25 ? 0.15 + 0.95 * Math.sin((t / 0.25) * Math.PI / 2) : 1.1 - 0.1 * Math.min(1, (t - 0.25) * 4);
    return {
      transform: `translate(${gx * t + Math.sin(t * Math.PI * 2) * 28}%,${gy * (1 - (1 - t) ** 1.7)}%) rotate(${don * Math.sin(t * Math.PI * 1.5)}deg) scale(${s})`,
      opacity: t < 0.08 ? t / 0.08 : t > 0.7 ? (1 - t) / 0.3 : 1, easing: 'linear',
    };
  });
}
export interface Hareket {
  /** İşaretin dönme ve büyüme ekseni (kendi kutusunun yüzdesi) */
  eksen?: string;
  /** Hareket sırasında gereken, dururken görünmeyen parçalar (arkadan öne) */
  ek?: string[];
  /** Basılınca; toplam süreyi (ms) döndürür */
  goster(o: Oynatan): number;
  /** Kimse dokunmazken, seyrek ve küçük */
  bosta(o: Oynatan): number;
  /** Aynı düğmenin öbür hâlinden buna geçiş (ses açık / kapalı, oynat / duraklat) */
  gecis?(o: Oynatan): number;
}

/** Sönümlü yay: her düğme aynı oyuncak gibi yaylanır */
const yay = (sonum: number, tur: number) => {
  let s = 'linear(0';
  for (let i = 1; i < 40; i++) {
    const t = i / 40;
    s += ',' + (1 - Math.exp(-sonum * t) * Math.cos(tur * 2 * Math.PI * t)).toFixed(4);
  }
  return s + ',1)';
};
export const YAY = yay(6, 1.6);
export const YUMUSAK = yay(7, 1);
export const YEDEK = 'cubic-bezier(.34,1.56,.64,1)';
export const CIK = 'cubic-bezier(.2,.8,.3,1)';
const GIR = 'cubic-bezier(.6,0,.9,.4)';
export const AKIS = 'cubic-bezier(.45,0,.55,1)';

export const T = (x = 0, y = 0, sx = 1, sy = sx, d = 0): Kare => ({ transform: `translate(${x}%,${y}%) rotate(${d}deg) scale(${sx},${sy})` });
/** Basılı işaretin duruşu: bütün hareketler buradan başlar */
export const EZIK = T(0, 0, 1.07, 0.88);
const an = (k: Kare, offset: number, easing?: string): Kare => (easing ? { ...k, offset, easing } : { ...k, offset });

/**
 * Hareketi başlatır. `duran`: işaretin o anki duruşu (basılıyken ezik, yeniden basışta yarı yolda); 'none' ise yerinde.
 * İşaret hareketine oradan başlar, sıçramaz. Yalnız alt parçaları oynatan hareketlerde (duraklat, menü) ezik işaret yaylanıp yerine döner.
 */
export function oynatHareket(o: Oynatan, is: (o: Oynatan) => number, duran = 'none'): number {
  let oynadi = duran === 'none';
  const sure = is({
    isaret: o.isaret, kapak: o.kapak, parca: (ad) => o.parca(ad), ucur: (ad, u) => o.ucur(ad, u), sonra: (ms, f) => o.sonra(ms, f),
    oyna(el, kareler, ms, gecikme, yumus) {
      if (el === o.isaret && !oynadi) { oynadi = true; kareler = [{ ...kareler[0], transform: duran }, ...kareler.slice(1)]; }
      o.oyna(el, kareler, ms, gecikme, yumus);
    },
  });
  if (oynadi) return sure;
  o.oyna(o.isaret, [{ transform: duran }, T()], 500, 0, YAY);
  return Math.max(sure, 500);
}

/** Kapı menteşesinden döner: daralan ön yüz, yarıda yandan görünen kapıya geçer */
function kapiAc(o: Oynatan, gecikme: number, acik: number): void {
  const S = gecikme + acik + 420, p = (ms: number) => ms / S, ac = gecikme + 130, ka = gecikme + acik;
  o.oyna(o.parca('kapi'), [
    { transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: p(gecikme), easing: 'ease-in' },
    { transform: 'scaleX(.5)', opacity: 1, offset: p(ac), easing: 'steps(1,end)' }, { transform: 'scaleX(.5)', opacity: 0, offset: p(ac + 1), easing: 'steps(1,end)' },
    { transform: 'scaleX(.5)', opacity: 1, offset: p(ka), easing: YAY }, { transform: 'none', opacity: 1 }], S);
  o.oyna(o.parca('kapi-acik'), [
    { transform: 'none', opacity: 0, easing: 'steps(1,end)' }, { transform: 'scaleX(1)', opacity: 1, offset: p(ac), easing: 'ease-out' },
    { transform: 'scaleX(.62)', opacity: 1, offset: p(ac + 110) }, { transform: 'scaleX(.72)', opacity: 1, offset: p(ac + 220) },
    { transform: 'scaleX(.72)', opacity: 1, offset: p(ka - 110), easing: 'ease-in' }, { transform: 'scaleX(1)', opacity: 1, offset: p(ka) },
    { transform: 'none', opacity: 0, offset: p(ka + 1) }, { transform: 'none', opacity: 0 }], S);
}

const kinoYuzu = (o: Oynatan, n: number) => [0, 1, 2, 3].forEach((i) => { (o.parca('kino-' + i) as HTMLElement).style.opacity = i === n ? '1' : '0'; });

/** Yıldızlar işaretin çevresindeki boş yüzden doğar, dışarı süzülür. Açılar saat yönünde, 0 tepe. */
const yildizlar = (o: Oynatan, acilar: number[], boy: number, gecikme = 0, sure = 850) =>
  acilar.forEach((a, i) => {
    const x = Math.sin((a * Math.PI) / 180), y = -Math.cos((a * Math.PI) / 180);
    o.ucur('yildiz', { x: 364 + 255 * x, y: 364 + 255 * y, boy: boy * (i % 2 ? 0.84 : 1), gx: 85 * x, gy: 85 * y, don: i % 2 ? 26 : -26, sure: sure + i * 50, gecikme: gecikme + i * 35 });
  });
/** Kalp ve benzeri: (x, y) noktasından yelpaze gibi */
const sac = (o: Oynatan, ad: UcanAd, nerede: [number, number, number, number][], boy: number, gecikme = 0, sure = 850) =>
  nerede.forEach(([x, y, gx, gy], i) => o.ucur(ad, { x, y, boy: boy * (i % 2 ? 0.82 : 1), gx, gy, don: i % 2 ? 26 : -26, sure: sure + i * 60, gecikme: gecikme + i * 35 }));

/** Geri okunun hareketi; yon=1 ise aynadaki eşi (ileri) */
function okFirla(o: Oynatan, yon: 1 | -1): number {
  const y = -yon;
  o.oyna(o.isaret, [T(0, 0, 1.05, 0.9), an(T(13 * y, 0, 0.8, 1.14), 0.13, GIR), an(T(-150 * y, 0, 1.35, 0.78), 0.3, 'steps(1,end)'), an(T(140 * y, 0, 1.28, 0.82), 0.31),
    an(T(-6 * y, 0, 1.08, 0.95), 0.58), an(T(3 * y, 0, 0.95, 1.04), 0.74), an(T(-1 * y, 0, 1.01, 0.99), 0.88), T()], 1150);
  [0, 1].forEach((i) => o.oyna(o.parca('toz' + i), [
    { transform: `translate(${(i ? 34 : 14) * y}%,${i ? 14 : -10}%) scale(.08)`, opacity: 0 },
    { transform: `translate(${(i ? 38 : 16) * y}%,${i ? 12 : -12}%) scale(${i ? 0.44 : 0.34})`, opacity: 1, offset: 0.35, easing: CIK },
    { transform: `translate(${(i ? 52 : 26) * y}%,${i ? 8 : -18}%) scale(.12)`, opacity: 0 }], 560, 200 + i * 70));
  return 1200;
}
const okBosta = (o: Oynatan, y: 1 | -1): number => {
  o.oyna(o.isaret, [T(), T(9 * y, 0, 1.08, 0.95), T(-3 * y, 0, 0.96, 1.03), T(9 * y, 0, 1.08, 0.95), T()], 1250, 0, YAY);
  return 1250;
};

/** Hoparlör n kez vurur, dalgalar yayılır, notalar uçar */
function hoparlorCal(o: Oynatan, n = 3): number {
  const S = 430, sira = [...Array(n).keys()];
  o.oyna(o.isaret, [...sira.flatMap((i) => [an(T(0, 0, 1.02, 0.96), i / (n + 1)), an(T(2, 0, 1.16, 1.12, -3), (i + 0.4) / (n + 1), CIK)]), an(T(0, 0, 0.97, 1.03), n / (n + 1)), T()], S * (n + 1), 0, YAY);
  ['dalga1', 'dalga2'].forEach((ad, j) => o.oyna(o.parca(ad), [
    ...sira.flatMap((i): Kare[] => [{ transform: 'scale(.45)', opacity: 0, offset: i / (n + 1) }, { transform: 'scale(1)', opacity: 1, offset: (i + 0.38) / (n + 1), easing: CIK }, { transform: 'scale(1.16)', opacity: 0, offset: (i + 0.96) / (n + 1) }]),
    { transform: 'scale(.6)', opacity: 0, offset: n / (n + 1) }, { transform: 'none', opacity: 1 }], S * (n + 1), 60 + j * 95, YAY));
  [[115, 150, 16], [-150, 215, -18], [-10, 245, 14]].slice(0, n).forEach(([gx, gy, don], i) =>
    o.ucur('nota', { x: [545, 455, 520][i], y: [455, 500, 480][i], boy: 128, gx, gy, don, sure: 1250, gecikme: 120 + i * 300 }));
  return S * (n + 1) + 200;
}

const dinle: Hareket = {
  goster: (o) => hoparlorCal(o),
  bosta(o) {
    o.oyna(o.isaret, [T(), T(0, 0, 1.08, 1.06, -2), T(0, 0, 0.99), T(0, 0, 1.08, 1.06, -2), T()], 1050, 0, YUMUSAK);
    ['dalga1', 'dalga2'].forEach((ad, j) => o.oyna(o.parca(ad), [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 1050, 90 + j * 80, YUMUSAK));
    return 1230;
  },
};
/** Açık ve sessiz hâlde hoparlörün yeri 72 px farklı (kendi eninin yüzde 25,35'i) */
const KAY = 25.35;

/** Yerinde hafif eğilip doğrulma: boştaki ortak hayat belirtisi */
const egil = (o: Oynatan, d = 6): number => { o.oyna(o.isaret, [T(), T(0, -1, 1.04, 1.04, -d), T(0, 0, 1.03, 1.03, d), T()], 900, 0, YUMUSAK); return 900; };
const nabiz = (o: Oynatan, b = 1.08): number => { o.oyna(o.isaret, [T(), T(0, 0, b), T(0, 0, 0.99), T(0, 0, b), T()], 1050, 0, YUMUSAK); return 1050; };

/** Zıpla, geril, damga gibi bas: kapak vuruşu hisseder */
function damga(o: Oynatan, sonrasi: () => void): number {
  o.oyna(o.isaret, [EZIK, an(T(0, -9, 1.04, 1.12, -6), 0.2, 'ease-in'), an(T(0, 5, 1.16, 0.82), 0.36, CIK), an(T(0, -4, 0.95, 1.07), 0.52), an(T(0, 1, 1.03, 0.98), 0.7), T()], 1000);
  o.sonra(350, () => { o.oyna(o.kapak, [{ transform: 'none' }, { transform: 'translateY(4.2%) scale(1.01,.988)', offset: 0.14, easing: YAY }, { transform: 'none' }], 620); sonrasi(); });
  return 1000;
}

// Uç, hazır mavi izin üzerinde soldan sağa yürür. Maske 512'lik katmanın sağından kırpar.
function boyaCek(o: Oynatan): number {
  const sure = 940;
  const iz = (sag: number): Kare => ({ ...T(), clipPath: `inset(0 ${sag}% 0 0)` });
  o.oyna(o.parca('ozgur-iz'), [
    iz(0), an(iz(45), 0.04), an(iz(68), 0.28, 'linear'),
    an(iz(45), 0.93), iz(0),
  ], sure);
  o.oyna(o.parca('ozgur-firca'), [
    T(), an(T(-78, -6), 0.28, 'linear'), an(T(-56, -11), 0.44, 'linear'),
    an(T(-36, -5), 0.59, 'linear'), an(T(-15, 3), 0.76, 'ease-out'), an(T(), 0.93), T(),
  ], sure);
  return sure;
}

// Her kanadın gövdeye değen kenarı sabit kalır. İki kelebeğin gövde ve antenleri oynamaz.
function kanatCirp(o: Oynatan, bos = false): number {
  const sure = bos ? 670 : 840;
  for (const n of [1, 2]) for (const yan of ['sol', 'sag']) {
    const daralt = (en: number) => T((yan === 'sol' ? 50 : -50) * (1 - en), 0, en, 1);
    const pozlar = bos ? [T(), daralt(.66), T()] : [T(), daralt(.43), T(), daralt(.53), T()];
    o.oyna(o.parca(`ayni-${yan}-${n}`), pozlar, sure);
  }
  return sure;
}

export const HAREKET: Record<CanliTur, Hareket> = {
  ozgur: { goster: boyaCek, bosta: boyaCek },
  ayni: { goster: kanatCirp, bosta: o => kanatCirp(o, true) },
  ev: {
    ek: ['kapi-acik', 'kino-0', 'kino-1', 'kino-2', 'kino-3'],
    goster(o) {
      kinoYuzu(o, 1);
      kapiAc(o, 150, 1560);
      o.oyna(o.isaret, [EZIK, an(T(0, -3, 0.94, 1.08), 0.07), an(T(0, 7.5, 0.66), 0.19), an(T(0, 7.5, 0.66), 0.7, YAY), T()], 2100);
      // Kino evin arkasında küçücük bekler, büyüyerek çatının üstünden bakar, sonra yine evin arkasına girer
      const g = (k: Kare, offset?: number, easing?: string): Kare => ({ ...k, opacity: 1, ...(offset === undefined ? {} : { offset }), ...(easing ? { easing } : {}) });
      o.oyna(o.parca('kino'), [g(T(3, 2, 0.24), undefined, CIK), g(T(3, -2, 0.98, 1.07), 0.17), g(T(3, 1, 1.03, 0.97), 0.25), g(T(3, 0, 1), 0.32), g(T(3, 0, 1.02, 0.98, -5), 0.43),
        g(T(3, 0, 1, 1.01, 5), 0.55), g(T(3, 0), 0.66), g(T(3, 0, 1.03, 1.03), 0.72, GIR), g(T(3, 2, 0.24), 0.86), { ...T(3, 2, 0.24), opacity: 0 }], 1750, 130);
      o.sonra(360, () => kinoYuzu(o, 3)); o.sonra(860, () => kinoYuzu(o, 2)); o.sonra(990, () => kinoYuzu(o, 3)); o.sonra(1300, () => kinoYuzu(o, 0));
      [[165, 300, -90, 330], [560, 270, 95, 520], [190, 250, -60, 760]].forEach(([x, y, gx, g2], i) => o.ucur('kalp', { x, y, boy: i === 1 ? 125 : 108, gx, gy: -150, don: i % 2 ? 16 : -16, sure: 1050, gecikme: g2 }));
      return 2200;
    },
    bosta(o) {
      o.ucur('bulut', { x: 505, y: 205, boy: 105, gx: 35, gy: -120, don: 8, sure: 1500 });
      o.oyna(o.isaret, [T(), T(0, 0.6, 1.03, 0.97), T(0, -0.6, 0.98, 1.03), T()], 700, 0, YUMUSAK);
      kapiAc(o, 250, 720);
      return 1520;
    },
  },
  geri: { goster: (o) => okFirla(o, -1), bosta: (o) => okBosta(o, -1) },
  ileri: { goster: (o) => okFirla(o, 1), bosta: (o) => okBosta(o, 1) },
  // Sayfa okları pembedir: yeşil geri ekrandan çıkarır, pembe ok yalnız sayfa çevirir
  onceki: { goster: (o) => okFirla(o, -1), bosta: (o) => okBosta(o, -1) },
  sonraki: { goster: (o) => okFirla(o, 1), bosta: (o) => okBosta(o, 1) },
  dinle,
  sesAcik: {
    ...dinle,
    ek: ['cubuk'],
    // Çubuk geri çekilip yukarı fırlar, hoparlör yerine kayar, sesi geri gelir
    gecis(o) {
      o.oyna(o.parca('cubuk'), [{ ...T(0, 0), opacity: 1 }, { ...T(-7, 7, 0.96), opacity: 1, offset: 0.3, easing: GIR }, { ...T(120, -120), opacity: 1, offset: 0.97, easing: 'steps(1,end)' }, { ...T(0, 0), opacity: 0 }], 430);
      o.oyna(o.isaret, [T(KAY, 0, 1.05, 0.93), an(T(KAY, 0, 0.93, 1.06), 0.24), an(T(-4, 0, 1.12, 1.08, -3), 0.5), an(T(1, 0, 0.98, 1.02), 0.72), T()], 1000, 60);
      ['dalga1', 'dalga2'].forEach((ad, j) => o.oyna(o.parca(ad), [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.16)', opacity: 1, offset: 0.45, easing: CIK }, { transform: 'none', opacity: 1 }], 620, 480 + j * 110, YUMUSAK));
      o.ucur('nota', { x: 540, y: 440, boy: 128, gx: 100, gy: 200, don: 16, sure: 1100, gecikme: 520 });
      return 1660;
    },
  },
  sesKapali: {
    ek: ['dalga2', 'dalga1'],
    // Dalgalar hoparlöre çekilir, hoparlör ortaya gelir, çubuk aşağıdan kayıp üstüne oturur
    gecis(o) {
      ['dalga2', 'dalga1'].forEach((ad, j) => o.oyna(o.parca(ad), [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.25, easing: GIR }, { transform: 'scale(.35)', opacity: 0, offset: 0.99 }, { transform: 'none', opacity: 0 }], 260, j * 50));
      o.oyna(o.isaret, [T(-KAY, 0, 1.05, 0.93), an(T(-KAY, 0, 0.97, 1.03), 0.18), an(T(2, 0, 1.03, 0.98), 0.42), an(T(0, 0), 0.5), an(T(1, 1.5, 0.94, 0.93, 4), 0.6), an(T(0, 0, 1.03, 1.02, -2), 0.78), T()], 950);
      o.oyna(o.parca('cubuk'), [{ ...T(-125, 125), opacity: 1, easing: CIK }, { ...T(5, -5, 1.03), opacity: 1, offset: 0.55 }, { ...T(-2, 2), opacity: 1, offset: 0.78 }, { ...T(), opacity: 1 }], 560, 330);
      return 960;
    },
    // Ses kapalı kalırsa: hoparlör ses vermeye çalışır, çubuk bırakmaz
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(-2, 0, 1.08, 1.06, -4), 0.25), an(T(2, 0, 0.96, 0.97, 4), 0.45), an(T(-1, 0, 1.03, 1.03, -2), 0.66), T()], 760);
      o.oyna(o.parca('cubuk'), [T(), an(T(-3, 3, 1.03), 0.3), an(T(2, -2), 0.55), T()], 760);
      return 760;
    },
    bosta(o) { o.oyna(o.parca('cubuk'), [T(), T(-3, 3), T(2, -2), T()], 800, 0, YUMUSAK); return 800; },
  },
  kapat: {
    eksen: '50% 47%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.9, 0.9, -28), 0.16, 'cubic-bezier(.5,0,.3,1)'), an(T(0, 0, 1.12, 1.12, 384), 0.58), an(T(0, 0, 0.97, 0.97, 353), 0.76), an(T(0, 0, 1.01, 1.01, 362), 0.9), T(0, 0, 1, 1, 360)], 880);
      return 880;
    },
    bosta: (o) => egil(o, 9),
  },
  onay: {
    goster(o) {
      damga(o, () => yildizlar(o, [-55, 55, 0, 122, -122], 116));
      return 1600;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 2, 1.06, 0.92), T(0, -7, 0.97, 1.06, -4), T()], 850, 0, YAY); return 850; },
  },
  yeniden: {
    eksen: '49.5% 49.5%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.95, 0.95, -38), 0.18, 'cubic-bezier(.5,0,.25,1)'), an(T(0, 0, 1.07, 1.07, 378), 0.7), an(T(0, 0, 0.99, 0.99, 354), 0.85), T(0, 0, 1, 1, 360)], 1050);
      return 1050;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 1, 1, -16), T(0, 0, 1.03, 1.03, 14), T()], 950, 0, YUMUSAK); return 950; },
  },
  silgi: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(-14, 4, 1.03, 0.95, -7), 0.16), an(T(14, 4, 1.03, 0.95, 5), 0.32), an(T(-13, 4, 1.03, 0.95, -6), 0.48), an(T(10, 3, 1.02, 0.97, 4), 0.64), an(T(-2, -5, 0.98, 1.04, -2), 0.82), T()], 1100);
      [[215, 505, -120, 40], [520, 500, 120, 30], [230, 515, -90, 65], [500, 515, 80, 70]].forEach(([x, y, gx, gy], i) => o.ucur('bulut', { x, y, boy: i > 1 ? 62 : 84, gx, gy, sure: 520, gecikme: 150 + i * 165 }));
      return 1180;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(-7, 1), T(7, 1), T(-4, 0), T()], 900, 0, YUMUSAK); return 900; },
  },
  geriSil: {
    goster: (o) => HAREKET.silgi.goster(o),
    bosta: (o) => HAREKET.silgi.bosta(o),
  },
  duraklat: {
    goster(o) {
      ['duraklat-1', 'duraklat-2'].forEach((ad, i) => o.oyna(o.parca(ad), [T(), an(T(0, -13, 0.94, 1.1), 0.24), an(T(0, 3, 1.12, 0.88), 0.46), an(T(0, -4, 0.97, 1.04), 0.64), T()], 720, i * 130));
      return 860;
    },
    bosta(o) { ['duraklat-1', 'duraklat-2'].forEach((ad, i) => o.oyna(o.parca(ad), [T(), T(0, -5, 0.98, 1.03), T()], 620, i * 160, YUMUSAK)); return 780; },
    gecis(o) {
      ['duraklat-1', 'duraklat-2'].forEach((ad, i) => o.oyna(o.parca(ad), [T(i ? -40 : 40, 0, 0.3, 0.7), an(T(i ? 5 : -5, -6, 1.06, 1.08), 0.42, CIK), T()], 640, i * 60, YAY));
      return 700;
    },
  },
  buyutec: {
    eksen: '42% 42%',
    goster(o) {
      const r = 15, n = 8, tur = [...Array(n).keys()].map((i) => { const a = (i / n) * 2 * Math.PI; return an(T(-Math.sin(a) * r, (Math.cos(a) - 1) * r * 0.9 + 6, 1.1, 1.1, -Math.sin(a) * 7), 0.1 + 0.66 * (i / n), 'linear'); });
      o.oyna(o.isaret, [EZIK, ...tur, an(T(0, 6, 1.1), 0.76), an(T(0, -3, 0.97, 1.03), 0.9), T()], 1200);
      yildizlar(o, [36], 124, 820, 900);
      return 1740;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(-6, -2, 1.04), T(0, -6, 1.04), T(6, -2, 1.04), T()], 1100, 0, YUMUSAK); return 1100; },
  },
  oynat: {
    eksen: '42% 50%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(-15, 0, 0.82, 1.12), 0.18, GIR), an(T(17, 0, 1.18, 0.88), 0.36, CIK), an(T(-5, 0, 0.95, 1.05), 0.58), an(T(2, 0, 1.03, 0.98), 0.78), T()], 950);
      [[215, 330, -110, -30], [205, 410, -140, 35]].forEach(([x, y, gx, gy], i) => o.ucur('bulut', { x, y, boy: i ? 100 : 80, gx, gy, sure: 560, gecikme: 230 + i * 60 }));
      return 980;
    },
    bosta: (o) => okBosta(o, 1),
    gecis(o) { o.oyna(o.isaret, [T(-10, 0, 0.35, 0.8), an(T(12, 0, 1.16, 0.95), 0.4, CIK), T()], 700, 0, YAY); return 700; },
  },
  geriAl: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(3, 0, 0.95, 0.95, 34), 0.18, 'cubic-bezier(.5,0,.25,1)'), an(T(0, 0, 1.07, 1.07, -378), 0.7), an(T(0, 0, 0.99, 0.99, -354), 0.85), T(0, 0, 1, 1, -360)], 1050);
      return 1050;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 1, 1, 12), T(-3, 0, 1.03, 1.03, -14), T()], 950, 0, YUMUSAK); return 950; },
  },
  arti: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -3, 0.84, 0.84, -14), 0.16), an(T(0, -2, 1.3, 1.3, 8), 0.4, CIK), an(T(0, 0, 0.93, 0.93, -4), 0.62), an(T(0, 0, 1.04), 0.8), T()], 820);
      yildizlar(o, [-45, 45], 100, 180, 760);
      return 1080;
    },
    bosta: (o) => nabiz(o),
  },
  eksi: {
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, 0, 1.2, 0.8), 0.18), an(T(0, 0, 0.62, 1.12), 0.42, CIK), an(T(0, 0, 1.12, 0.92), 0.64), an(T(0, 0, 0.97, 1.03), 0.82), T()], 820); return 820; },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 0.9, 1.03), T(0, 0, 1.05, 0.98), T()], 850, 0, YUMUSAK); return 850; },
  },
  kilit: {
    eksen: '50% 70%',
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(-3, 0, 1.03, 1.03, -13), 0.16), an(T(3, 0, 1.03, 1.03, 12), 0.32), an(T(-2, 0, 1.02, 1.02, -9), 0.48), an(T(2, 0, 1.01, 1.01, 6), 0.64), an(T(0, 0, 1, 1, -3), 0.8), T()], 850); return 850; },
    bosta: (o) => egil(o, 5),
  },
  anahtar: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(-4, 0, 1.04, 1.04, -14), 0.16), an(T(3, -3, 1.12, 1.12, 62), 0.4), an(T(3, -3, 1.12, 1.12, 62), 0.55), an(T(0, 0, 0.98, 0.98, -8), 0.78), T()], 1050);
      yildizlar(o, [42, -138], 100, 420, 700);
      return 1240;
    },
    bosta: (o) => egil(o, 10),
  },
  yildiz: {
    eksen: '50% 53%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -4, 0.86, 0.86, -22), 0.16, 'cubic-bezier(.5,0,.3,1)'), an(T(0, -7, 1.2, 1.2, 366), 0.56), an(T(0, 2, 0.95, 0.95, 357), 0.76), T(0, 0, 1, 1, 360)], 980);
      yildizlar(o, [-32, 108, 36, -108], 108, 370);
      return 1480;
    },
    bosta: (o) => nabiz(o, 1.1),
  },
  kalp: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 1.24, 1.2), 0.18, CIK), an(T(0, 0, 0.94), 0.34), an(T(0, 0, 1.28, 1.25), 0.52, CIK), an(T(0, 0, 0.95), 0.72), an(T(0, 0, 1.03), 0.86), T()], 1050);
      sac(o, 'kalp', [[230, 250, -90, -140], [505, 245, 95, -145], [364, 200, 10, -165]], 112, 220, 950);
      return 1420;
    },
    bosta: (o) => nabiz(o, 1.1),
  },
  album: {
    eksen: '50% 60%',
    // Kitap kapanır gibi daralır, açılırken yıldızı uçurur
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.4, 1.08), 0.26, 'ease-out'), an(T(0, -3, 1.18, 0.96), 0.5, CIK), an(T(0, 1, 0.95, 1.03), 0.72), T()], 900);
      yildizlar(o, [-24, 28], 104, 290, 850);
      return 1290;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 0.9, 1.03), T(0, 0, 1.05, 0.98), T()], 900, 0, YUMUSAK); return 900; },
  },
  kamera: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 1.13, 1.13), 0.24, CIK), an(T(0, 3, 1.1, 0.84), 0.38), an(T(0, -3, 0.96, 1.07), 0.58), an(T(0, 1, 1.02, 0.99), 0.78), T()], 850);
      yildizlar(o, [38], 150, 290, 620);
      return 980;
    },
    bosta: (o) => egil(o, 5),
  },
  nota: {
    eksen: '50% 85%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(-3, -5, 1.05, 1.05, -15), 0.2), an(T(3, 0, 1.03, 0.98, 13), 0.4), an(T(-2, -4, 1.04, 1.04, -10), 0.6), an(T(1, 0, 1, 1, 5), 0.8), T()], 1150);
      [[520, 260, 115, -130], [215, 270, -110, -140], [345, 185, -30, -150]].forEach(([x, y, gx, gy], i) => o.ucur('nota', { x, y, boy: 122, gx, gy, don: i % 2 ? -16 : 16, sure: 1050, gecikme: 140 + i * 210 }));
      return 1610;
    },
    bosta: (o) => egil(o, 7),
  },
  mikrofon: {
    eksen: '50% 80%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -3, 1.1, 1.12, -9), 0.2, CIK), an(T(0, 0, 0.98), 0.36), an(T(0, -3, 1.1, 1.12, 9), 0.54, CIK), an(T(0, 0, 0.98), 0.72), T()], 1050);
      [[500, 250, 110, -110], [230, 250, -110, -110]].forEach(([x, y, gx, gy], i) => o.ucur('nota', { x, y, boy: 118, gx, gy, don: i ? -14 : 14, sure: 950, gecikme: 160 + i * 340 }));
      return 1450;
    },
    bosta: (o) => nabiz(o, 1.06),
  },
  ebeveyn: {
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.97, 0.97, -20), 0.16), an(T(0, 0, 1.06, 1.06, 190), 0.5, AKIS), an(T(0, 0, 1.04, 1.04, 370), 0.8), T(0, 0, 1, 1, 360)], 1200); return 1200; },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 1, 1, 24), T(0, 0, 1, 1, -4), T()], 1000, 0, YUMUSAK); return 1000; },
  },
  dil: {
    // Küre kendi çevresinde döner gibi iki kez daralıp açılır
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, -4, 0.55, 1.05, -6), 0.2), an(T(0, -5, 1.08, 1.02, 4), 0.38), an(T(0, -3, 0.62, 1.04, -4), 0.56), an(T(0, 0, 1.08, 0.97, 2), 0.76), T()], 1100); return 1100; },
    bosta: (o) => egil(o, 8),
  },
  gizlilik: {
    goster(o) { return damga(o, () => yildizlar(o, [-52, 52], 100, 0, 600)) + 60; },
    bosta: (o) => nabiz(o, 1.06),
  },
  mesaj: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -16, 1, 1.08, -9), 0.22), an(T(0, 3, 1.1, 0.88), 0.42), an(T(0, -7, 0.98, 1.04, 6), 0.6), an(T(0, 1, 1.04, 0.96), 0.78), T()], 950);
      sac(o, 'kalp', [[364, 235, 15, -165]], 116, 260, 900);
      return 1180;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, -6, 1, 1.02, -4), T(0, 1, 1.03, 0.97), T()], 850, 0, YUMUSAK); return 850; },
  },
  tac: {
    eksen: '50% 90%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -26, 0.96, 1.1, -11), 0.26), an(T(0, 3, 1.13, 0.84), 0.48), an(T(0, -6, 0.97, 1.05, 4), 0.66), an(T(0, 1, 1.02, 0.98), 0.82), T()], 1000);
      yildizlar(o, [-34, 34, 0], 112, 380, 820);
      return 1420;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, -6, 0.99, 1.03, -5), T(0, 1, 1.04, 0.96), T()], 900, 0, YUMUSAK); return 900; },
  },
  goz: {
    // İki kez göz kırpar
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, 0, 1.08, 1.14), 0.2, 'ease-in'), an(T(0, 2, 1.06, 0.3), 0.32, 'ease-out'), an(T(0, 0, 1.03, 1.08), 0.46, 'ease-in'), an(T(0, 2, 1.05, 0.3), 0.58, 'ease-out'), an(T(0, 0, 0.99, 1.06), 0.76), T()], 1050); return 1050; },
    bosta(o) { o.oyna(o.isaret, [T(), an(T(0, 0, 1.02, 1.04), 0.4, 'ease-in'), an(T(0, 2, 1.05, 0.3), 0.6, 'ease-out'), T()], 620); return 620; },
  },
  ipucu: {
    eksen: '50% 85%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -5, 1.22, 1.22, -7), 0.26, CIK), an(T(0, 0, 0.96, 0.96, 4), 0.46), an(T(0, -2, 1.09, 1.09, -3), 0.64), T()], 950);
      yildizlar(o, [-68, 68, -112, 112], 104, 190, 760);
      return 1240;
    },
    bosta: (o) => nabiz(o, 1.09),
  },
  konus: {
    eksen: '35% 85%',
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, -3, 1.16, 1.16, -5), 0.2, CIK), an(T(0, 0, 0.94), 0.38), an(T(0, -3, 1.13, 1.13, 5), 0.56, CIK), an(T(0, 0, 0.98), 0.76), T()], 950); return 950; },
    bosta: (o) => nabiz(o, 1.07),
  },
  kalem: {
    eksen: '30% 80%',
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(-7, 3, 1.03, 1.03, -6), 0.16), an(T(0, -3, 1.03, 1.03, 5), 0.3), an(T(3, 4, 1.03, 1.03, -5), 0.44), an(T(8, -3, 1.03, 1.03, 5), 0.58), an(T(9, 3, 1.03, 1.03, -3), 0.7), an(T(-2, -2, 0.99, 1.02), 0.86), T()], 1150); return 1150; },
    bosta(o) { o.oyna(o.isaret, [T(), T(-3, 1, 1, 1, -4), T(3, -1, 1, 1, 4), T()], 900, 0, YUMUSAK); return 900; },
  },
  cop: {
    eksen: '50% 92%',
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, 0, 1.14, 0.8), 0.14), an(T(0, -13, 0.94, 1.12, -5), 0.32), an(T(0, 0, 1.12, 0.86, 3), 0.52), an(T(0, -3, 0.98, 1.04, -2), 0.72), T()], 900); return 900; },
    bosta: (o) => egil(o, 4),
  },
  paylas: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 7, 1.08, 0.86), 0.16, GIR), an(T(0, -10, 0.94, 1.12), 0.36, CIK), an(T(0, 4, 1.07, 0.93), 0.6), an(T(0, -1, 0.99, 1.02), 0.8), T()], 920);
      yildizlar(o, [-42, 42], 100, 270, 720);
      return 1130;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, -6, 0.98, 1.04), T(0, 1, 1.03, 0.98), T()], 850, 0, YUMUSAK); return 850; },
  },
  menu: {
    // Çizgiler sırayla kayıp yerine oturur
    goster(o) { [1, 2, 3].forEach((n) => o.oyna(o.parca('menu-' + n), [T(), an(T(-9, 0, 0.92, 1.12), 0.2), an(T(8, 0, 1.1, 0.88), 0.45), an(T(-2, 0, 0.98, 1.04), 0.68), T()], 680, (n - 1) * 110)); return 910; },
    bosta(o) { [1, 2, 3].forEach((n) => o.oyna(o.parca('menu-' + n), [T(), T(4, 0, 1.03, 0.97), T()], 600, (n - 1) * 130, YUMUSAK)); return 880; },
  },
  // Üstü çizili mikrofon konuşmak ister, çubuk bırakmaz
  mikrofonKapali: {
    eksen: '50% 80%',
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(-2, 0, 1.04, 1.04, -10), 0.18), an(T(2, 0, 1.02, 1.02, 9), 0.36), an(T(-1, 0, 1.01, 1.01, -6), 0.54), an(T(0, 0, 1, 1, 3), 0.74), T()], 850); return 850; },
    bosta: (o) => egil(o, 5),
  },
  // Kulak iki kez kabarır: duydum
  kulak: {
    eksen: '40% 60%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -2, 1.2, 1.16, -10), 0.2, CIK), an(T(0, 0, 0.95, 0.97, 3), 0.38), an(T(0, -2, 1.16, 1.13, -7), 0.56, CIK), an(T(0, 0, 0.98, 1, 2), 0.76), T()], 1050);
      o.ucur('nota', { x: 560, y: 300, boy: 112, gx: 70, gy: -110, don: 16, sure: 950, gecikme: 200 });
      return 1150;
    },
    bosta: (o) => nabiz(o, 1.08),
  },
  // Ayna sağa sola döner, camı parlar
  ayna: {
    eksen: '50% 50%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.72, 1.04, -6), 0.2), an(T(0, -2, 1.12, 1.08, 8), 0.42, CIK), an(T(0, 0, 0.94, 1.02, -5), 0.62), an(T(0, 0, 1.03, 1, 2), 0.8), T()], 1000);
      yildizlar(o, [70, -112], 104, 330, 780);
      return 1240;
    },
    bosta: (o) => egil(o, 7),
  },
  // Ay beşik gibi sallanır
  ay: {
    eksen: '45% 50%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 1.06, 1.06, -18), 0.22), an(T(0, 0, 1.06, 1.06, 15), 0.46), an(T(0, 0, 1.02, 1.02, -9), 0.66), an(T(0, 0, 1, 1, 4), 0.84), T()], 1300);
      yildizlar(o, [-48, 150], 100, 260, 850);
      return 1300;
    },
    bosta: (o) => egil(o, 7),
  },
  // Kaplumbağa ağır ağır iki adım gider, döner gelir
  kaplumbaga: {
    eksen: '50% 90%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(-3, 0, 1.03, 0.98, -4), 0.16), an(T(1, -3, 0.98, 1.05, 4), 0.34), an(T(5, 0, 1.04, 0.95, -3), 0.52), an(T(8, -3, 0.98, 1.04, 4), 0.68), an(T(3, 0, 1.02, 0.98, -1), 0.86), T()], 1700);
      return 1700;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(2, 0, 1.03, 0.97, -3), T(4, -2, 0.98, 1.03, 3), T()], 1300, 0, YUMUSAK); return 1300; },
  },
  // Kırık çizgi yay gibi gerilir, uçtan uca dalgalanır
  birlestir: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.8, 1.2), 0.2), an(T(0, 0, 1.1, 0.84, -4), 0.42, CIK), an(T(0, 0, 0.94, 1.08, 3), 0.62), an(T(0, 0, 1.03, 0.97), 0.8), T()], 950);
      yildizlar(o, [0, 180], 108, 300, 760);
      return 1180;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 0.94, 1.08), T(0, 0, 1.04, 0.95), T()], 900, 0, YUMUSAK); return 900; },
  },
  // Kart döner: arkası gibi incelir, açılır
  hafiza: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -5, 0.12, 1.06), 0.24, 'ease-out'), an(T(0, -5, 1.12, 1.04, -4), 0.46), an(T(0, -2, 0.2, 1.04), 0.6, 'ease-out'), an(T(0, 0, 1.08, 0.98, 3), 0.8), T()], 1150);
      sac(o, 'kalp', [[150, 270, -60, -110], [580, 270, 60, -110]], 104, 420, 850);
      return 1390;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 0.82, 1.03), T(0, 0, 1.05, 0.99), T()], 900, 0, YUMUSAK); return 900; },
  },
  // Üç nokta sırayla zıplar
  ucNokta: {
    goster(o) { [1, 2, 3].forEach((n) => o.oyna(o.parca('ucNokta-' + n), [T(), an(T(0, -55, 0.94, 1.1), 0.28, 'ease-in'), an(T(0, 6, 1.12, 0.86), 0.52), an(T(0, -8, 0.98, 1.04), 0.72), T()], 700, (n - 1) * 120)); return 950; },
    bosta(o) { [1, 2, 3].forEach((n) => o.oyna(o.parca('ucNokta-' + n), [T(), T(0, -18, 0.98, 1.05), T()], 620, (n - 1) * 140, YUMUSAK)); return 920; },
  },
  dongu: {
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.95, 0.95, -30), 0.16, 'cubic-bezier(.5,0,.25,1)'), an(T(0, 0, 1.06, 1.06, 376), 0.72), an(T(0, 0, 0.99, 0.99, 355), 0.86), T(0, 0, 1, 1, 360)], 1150); return 1150; },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 1, 1, -14), T(0, 0, 1.03, 1.03, 14), T()], 950, 0, YUMUSAK); return 950; },
  },
  // Tık tak
  metronom: {
    eksen: '50% 92%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 1, 1.03, -10), 0.16), an(T(0, 0, 1, 1.03, 10), 0.36), an(T(0, 0, 1, 1.02, -8), 0.56), an(T(0, 0, 1, 1.01, 6), 0.76), T()], 1300);
      return 1300;
    },
    bosta: (o) => egil(o, 5),
  },
  plak: {
    eksen: '50% 47%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.96, 0.96, -20), 0.14, 'cubic-bezier(.5,0,.3,1)'), an(T(0, 0, 1.05, 1.05, 372), 0.72), an(T(0, 0, 0.99, 0.99, 357), 0.87), T(0, 0, 1, 1, 360)], 1300);
      [[560, 230, 90, -110], [170, 240, -90, -110]].forEach(([x, y, gx, gy], i) => o.ucur('nota', { x, y, boy: 112, gx, gy, don: i ? -16 : 16, sure: 950, gecikme: 260 + i * 260 }));
      return 1500;
    },
    bosta: (o) => egil(o, 9),
  },
  // Şşş: eğilir, bir an durur
  sus: {
    eksen: '50% 60%',
    goster(o) { o.oyna(o.isaret, [EZIK, an(T(0, -2, 1.08, 1.08, -8), 0.2, CIK), an(T(0, -2, 1.08, 1.08, -7), 0.56), an(T(0, 0, 0.98, 0.99, 3), 0.78), T()], 1200); return 1200; },
    bosta: (o) => egil(o, 5),
  },
  dukkan: {
    eksen: '50% 95%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 0.92, 1.14), 0.2), an(T(0, 0, 1.1, 0.88), 0.4), an(T(0, 0, 0.96, 1.06), 0.6), an(T(0, 0, 1.02, 0.98), 0.8), T()], 950);
      sac(o, 'kalp', [[150, 215, -50, -110], [575, 215, 50, -110]], 100, 200, 900);
      return 1220;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 0.97, 1.05), T(0, 0, 1.03, 0.97), T()], 850, 0, YUMUSAK); return 850; },
  },
  // Duş başlığı silkelenir, köpük kabarcıkları çıkar
  dus: {
    eksen: '70% 15%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 1, 1.02, -9), 0.18), an(T(0, 0, 1, 1.02, 8), 0.36), an(T(0, 0, 1, 1.01, -6), 0.54), an(T(0, 0, 1, 1, 4), 0.74), T()], 1050);
      [[190, 520, -60, 40], [520, 520, 60, 40]].forEach(([x, y, gx, gy], i) => o.ucur('bulut', { x, y, boy: i ? 84 : 100, gx, gy, sure: 640, gecikme: 180 + i * 170 }));
      return 1070;
    },
    bosta: (o) => egil(o, 5),
  },
  mama: {
    eksen: '50% 92%',
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, -14, 0.96, 1.08, -7), 0.22), an(T(0, 2, 1.08, 0.86, 3), 0.44), an(T(0, -6, 0.98, 1.05, 4), 0.62), an(T(0, 1, 1.03, 0.97), 0.8), T()], 950);
      sac(o, 'kalp', [[364, 200, 12, -130]], 116, 240, 900);
      return 1160;
    },
    bosta(o) { o.oyna(o.isaret, [T(), T(0, 0, 1, 1.02, -4), T(0, 0, 1, 1.02, 4), T()], 900, 0, YUMUSAK); return 900; },
  },
  palet: {
    goster(o) {
      o.oyna(o.isaret, [EZIK, an(T(0, 0, 1.05, 1.05, -20), 0.22), an(T(0, 0, 1.09, 1.09, 16), 0.46), an(T(0, 0, 0.98, 0.98, -8), 0.68), an(T(0, 0, 1.01, 1.01, 3), 0.84), T()], 1050);
      yildizlar(o, [88, -150], 100, 320, 780);
      return 1230;
    },
    bosta: (o) => egil(o, 8),
  },
};
