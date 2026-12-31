// Deneyler · Mucit Panosu'nun devreleri (yönetici 26 Kasım: "yaş başına iki düzen bir abonelik oyunu için çok ince"; en az 12).
// Var olan 24 parçayla: depo, vana, su çarkı, borular; pil, şalter, kablolar, ampul, pervane. Her devrenin yeri (depo, çark, pil,
// ampul, pervane hangi karede) ve doğru yolu burada; boşluklar yaşa göre (2–3 yaş 1, 4 yaş 2, 5+ 3; kısa yolda daha az).
// Karışık devre iki aşamalı: su çarkı döner, çarkın dinamosu kabloyla ampulü yakar.
// İlk gün bugünkü iki devre (1: su, 2: ışık); her yeni oyun gününde iki devre daha açılır. Biten devre kayda yazılır (Deney
// Defteri sayfası İngilizce oturumunun defterinde: panoSayfaGirdileri). DOM'suz; birim testi tests/unit/deney-pano-devreler.test.ts.
import { anahtar, type Aci, type Duzen, type Kare, type Parca, type Tur, type Yas } from './devre';

export type Nesneler = {
  /** Depo 2 × 2 (sol üst karesi); çıkışı sağ alt karesinin doğusunda. Vana çıkışın üstünde. */
  depo?: Kare;
  /** Su çarkı 2 × 2 (sol üst karesi). */
  cark?: Kare;
  /** Pil 2 × 1 (sol karesi); artı ucu sağ karesinin doğusunda. */
  pil?: Kare;
  /** Ampul 1 × 2 (üst karesi); kablo alt karesine güneyden girer. */
  ampul?: Kare;
  /** Pervane gövdesi 1 × 1 (kanat üstünde; ampulle birlikte döner). */
  pervane?: Kare;
  /** Işık aşaması çarkın dinamosundan beslenir (pil yok; çark dönmeye devam eder). */
  dinamo?: boolean;
};
export type Asama = { tur: Tur; nesne: Nesneler; kaynak: Duzen['kaynak']; hedef: Duzen['hedef']; yol: (Kare & Parca)[]; salter?: Kare; bosluk?: Partial<Record<Yas, number[]>> };
export type Devre = { id: string; ad: string; asamalar: Asama[] };

const p = (i: number, j: number, tur: 'duz' | 'dirsek', aci: Aci): Kare & Parca => ({ i, j, tur, aci });
const D0 = 0 as const, D90 = 90 as const, D180 = 180 as const, D270 = 270 as const;

/** On iki devre, kolaydan zora (ilk ikisi bugünkü su ve ışık turları, birebir). */
export const DEVRELER: readonly Devre[] = [
  { id: 'su-kisa', ad: 'Kısa su yolu', asamalar: [{
    tur: 'su', nesne: { depo: { i: 0, j: 0 }, cark: { i: 5, j: 2 } }, kaynak: { i: 1, j: 1, yon: 'D' }, hedef: { i: 5, j: 2, giris: 'D' },
    yol: [p(2, 1, 'duz', D0), p(3, 1, 'duz', D0), p(4, 1, 'dirsek', D0), p(4, 2, 'dirsek', D180)],
    bosluk: { minik: [1], dort: [1, 3], bes: [0, 2, 3] },
  }] },
  { id: 'isik-kisa', ad: 'Işık yolu', asamalar: [{
    tur: 'isik', nesne: { pil: { i: 0, j: 3 }, ampul: { i: 5, j: 1 }, pervane: { i: 6, j: 2 } }, kaynak: { i: 1, j: 3, yon: 'D' }, hedef: { i: 5, j: 2, giris: 'K' },
    yol: [p(2, 3, 'duz', D0), p(3, 3, 'duz', D0), p(4, 3, 'duz', D0), p(5, 3, 'dirsek', D90)], salter: { i: 3, j: 3 },
    // Yoldaki sıra şalter karesini (3,3) de sayar: bugünkü düzenin boşlukları (2,3), (4,3), (5,3).
    bosluk: { minik: [2], dort: [0, 3], bes: [0, 2, 3] },
  }] },
  { id: 'su-duz', ad: 'Dümdüz boru', asamalar: [{
    tur: 'su', nesne: { depo: { i: 0, j: 1 }, cark: { i: 5, j: 1 } }, kaynak: { i: 1, j: 2, yon: 'D' }, hedef: { i: 5, j: 2, giris: 'D' },
    yol: [p(2, 2, 'duz', D0), p(3, 2, 'duz', D0), p(4, 2, 'duz', D0)],
  }] },
  { id: 'isik-yakin', ad: 'Yakındaki ampul', asamalar: [{
    tur: 'isik', nesne: { pil: { i: 0, j: 3 }, ampul: { i: 4, j: 1 }, pervane: { i: 5, j: 2 } }, kaynak: { i: 1, j: 3, yon: 'D' }, hedef: { i: 4, j: 2, giris: 'K' },
    yol: [p(2, 3, 'duz', D0), p(3, 3, 'duz', D0), p(4, 3, 'dirsek', D90)], salter: { i: 3, j: 3 },
  }] },
  { id: 'su-asagi', ad: 'Aşağı inen su', asamalar: [{
    tur: 'su', nesne: { depo: { i: 0, j: 0 }, cark: { i: 5, j: 2 } }, kaynak: { i: 1, j: 1, yon: 'D' }, hedef: { i: 5, j: 3, giris: 'D' },
    yol: [p(2, 1, 'dirsek', D0), p(2, 2, 'duz', D90), p(2, 3, 'dirsek', D180), p(3, 3, 'duz', D0), p(4, 3, 'duz', D0)],
  }] },
  { id: 'isik-merdiven', ad: 'Merdiven kablo', asamalar: [{
    tur: 'isik', nesne: { pil: { i: 0, j: 1 }, ampul: { i: 6, j: 0 }, pervane: { i: 5, j: 1 } }, kaynak: { i: 1, j: 1, yon: 'D' }, hedef: { i: 6, j: 1, giris: 'K' },
    yol: [p(2, 1, 'duz', D0), p(3, 1, 'dirsek', D0), p(3, 2, 'dirsek', D180), p(4, 2, 'duz', D0), p(5, 2, 'duz', D0), p(6, 2, 'dirsek', D90)], salter: { i: 2, j: 1 },
  }] },
  { id: 'su-yukari', ad: 'Yukarı tırmanan su', asamalar: [{
    tur: 'su', nesne: { depo: { i: 0, j: 2 }, cark: { i: 5, j: 0 } }, kaynak: { i: 1, j: 3, yon: 'D' }, hedef: { i: 5, j: 1, giris: 'D' },
    yol: [p(2, 3, 'duz', D0), p(3, 3, 'dirsek', D90), p(3, 2, 'duz', D90), p(3, 1, 'dirsek', D270), p(4, 1, 'duz', D0)],
  }] },
  { id: 'isik-dolas', ad: 'Aşağıdan dolaşan kablo', asamalar: [{
    tur: 'isik', nesne: { pil: { i: 0, j: 0 }, ampul: { i: 5, j: 1 }, pervane: { i: 6, j: 2 } }, kaynak: { i: 1, j: 0, yon: 'D' }, hedef: { i: 5, j: 2, giris: 'K' },
    yol: [p(2, 0, 'duz', D0), p(3, 0, 'dirsek', D0), p(3, 1, 'duz', D90), p(3, 2, 'duz', D90), p(3, 3, 'dirsek', D180), p(4, 3, 'duz', D0), p(5, 3, 'dirsek', D90)], salter: { i: 2, j: 0 },
  }] },
  { id: 'su-zikzak', ad: 'Zikzak boru', asamalar: [{
    tur: 'su', nesne: { depo: { i: 0, j: 0 }, cark: { i: 5, j: 0 } }, kaynak: { i: 1, j: 1, yon: 'D' }, hedef: { i: 5, j: 1, giris: 'D' },
    yol: [p(2, 1, 'duz', D0), p(3, 1, 'dirsek', D0), p(3, 2, 'dirsek', D180), p(4, 2, 'dirsek', D90), p(4, 1, 'dirsek', D270)],
  }] },
  { id: 'isik-uzun', ad: 'Uzun kablo', asamalar: [{
    tur: 'isik', nesne: { pil: { i: 0, j: 0 }, ampul: { i: 6, j: 1 }, pervane: { i: 5, j: 2 } }, kaynak: { i: 1, j: 0, yon: 'D' }, hedef: { i: 6, j: 2, giris: 'K' },
    yol: [p(2, 0, 'duz', D0), p(3, 0, 'duz', D0), p(4, 0, 'dirsek', D0), p(4, 1, 'duz', D90), p(4, 2, 'duz', D90), p(4, 3, 'dirsek', D180), p(5, 3, 'duz', D0), p(6, 3, 'dirsek', D90)], salter: { i: 3, j: 0 },
  }] },
  { id: 'su-uzun', ad: 'Uzun su yolu', asamalar: [{
    tur: 'su', nesne: { depo: { i: 0, j: 0 }, cark: { i: 5, j: 0 } }, kaynak: { i: 1, j: 1, yon: 'D' }, hedef: { i: 5, j: 1, giris: 'D' },
    yol: [p(2, 1, 'dirsek', D0), p(2, 2, 'duz', D90), p(2, 3, 'dirsek', D180), p(3, 3, 'duz', D0), p(4, 3, 'dirsek', D90), p(4, 2, 'duz', D90), p(4, 1, 'dirsek', D270)],
  }] },
  // Karışık: depo (0–1, 0–1) → boru → çark (2–3, 2–3) doğudan; ışık aşamasında depo, vana ve dolu borular panoda kalır, su akar
  // (çocuk çarkın neden döndüğünü görür); çarkın dinamosu sağ alt karesinin doğusundan kabloyla ampule (6, 0–1) ve pervaneye.
  { id: 'dinamo', ad: 'Su çarkı ampulü yakar', asamalar: [
    { tur: 'su', nesne: { depo: { i: 0, j: 0 }, cark: { i: 2, j: 2 } }, kaynak: { i: 1, j: 1, yon: 'D' }, hedef: { i: 3, j: 2, giris: 'B' },
      yol: [p(2, 1, 'duz', D0), p(3, 1, 'duz', D0), p(4, 1, 'dirsek', D0), p(4, 2, 'dirsek', D90)] },
    { tur: 'isik', nesne: { cark: { i: 2, j: 2 }, ampul: { i: 6, j: 0 }, pervane: { i: 5, j: 1 }, dinamo: true }, kaynak: { i: 3, j: 3, yon: 'D' }, hedef: { i: 6, j: 1, giris: 'K' },
      yol: [p(4, 3, 'duz', D0), p(5, 3, 'duz', D0), p(6, 3, 'dirsek', D90), p(6, 2, 'duz', D90)], salter: { i: 4, j: 3 } },
  ] },
];

/** Bir nesnenin kapladığı kareler. */
export function nesneKareleri(n: Nesneler): Kare[] {
  const l: Kare[] = [];
  const blok = (k: Kare | undefined, w: number, h: number) => { if (k) for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) l.push({ i: k.i + a, j: k.j + b }); };
  blok(n.depo, 2, 2); blok(n.cark, 2, 2); blok(n.pil, 2, 1); blok(n.ampul, 1, 2); blok(n.pervane, 1, 1);
  return l;
}

/** Yaşa göre boşluklar (yoldaki sıraları; şalter karesi hariç). Açıkça verilmediyse: 2–3 yaş düz bir parça (çevirmesiz), 4 yaş
 * ona bir dirsek eklenir, 5+ bir çevrilmesi gereken parça daha. Yol kısaysa daha az. */
export function bosluklar(a: Asama, yas: Yas): number[] {
  if (a.bosluk?.[yas]) return a.bosluk[yas]!;
  const adaylar = a.yol.map((x, n) => ({ x, n })).filter(({ x }) => !(a.salter && x.i === a.salter.i && x.j === a.salter.j));
  const duz0 = adaylar.find(({ x }) => x.tur === 'duz' && x.aci === 0) ?? adaylar[0];
  const sec: number[] = [duz0.n];
  if (yas !== 'minik') { const dir = adaylar.find(({ x, n }) => x.tur === 'dirsek' && !sec.includes(n)) ?? adaylar.find(({ n }) => !sec.includes(n)); if (dir) sec.push(dir.n); }
  if (yas === 'bes') { const don = adaylar.find(({ x, n }) => x.aci !== 0 && !sec.includes(n)) ?? adaylar.find(({ n }) => !sec.includes(n)); if (don) sec.push(don.n); }
  return sec.sort((x, y) => x - y);
}

/** Aşamanın Duzen'i (devre.ts'in akış kurallarıyla oynanır). */
export function asamaDuzeni(a: Asama, yas: Yas): Duzen & { nesne: Nesneler } {
  const bos = bosluklar(a, yas);
  return {
    tur: a.tur, kaynak: a.kaynak, hedef: a.hedef, dolu: nesneKareleri(a.nesne), nesne: a.nesne,
    sabit: a.yol.filter((_, n) => !bos.includes(n)), bosluk: a.yol.filter((_, n) => bos.includes(n)),
    ...(a.salter ? { salter: a.salter } : {}),
  };
}

// ---------------------------------------------------------------- günlük açılış ve kayıt
export const PANO_ANAHTARI = 'minkino-deney-pano-v1';
export type PanoKaydi = { biten: string[]; gunler: string[] };
export function panoKaydiTemiz(x: unknown): PanoKaydi {
  const o = (x && typeof x === 'object' ? x : {}) as Partial<PanoKaydi>;
  const idler = new Set(DEVRELER.map((d) => d.id));
  return {
    biten: Array.isArray(o.biten) ? [...new Set(o.biten.filter((b): b is string => typeof b === 'string' && idler.has(b)))] : [],
    gunler: Array.isArray(o.gunler) ? o.gunler.filter((g): g is string => typeof g === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(g)).slice(-30) : [],
  };
}
/** Açık devre sayısı: ilk gün 2, her yeni oyun gününde 2 daha (bugün de sayılır). */
export const acikSayisi = (k: PanoKaydi, bugun: string) => Math.min(DEVRELER.length, 2 * (new Set([...k.gunler, bugun]).size));
/** Bugünün oturumu: açık ve henüz bitmemiş ilk iki devre; ikiden azsa en son açılanlarla (yeniden oynama) tamamlanır. */
export function oturumDevreleri(k: PanoKaydi, bugun: string): Devre[] {
  const acik = DEVRELER.slice(0, acikSayisi(k, bugun));
  const yeni = acik.filter((d) => !k.biten.includes(d.id));
  const l = yeni.slice(0, 2);
  for (const d of [...acik].reverse()) { if (l.length >= 2) break; if (!l.includes(d)) l.push(d); }
  return l.sort((a, b) => DEVRELER.indexOf(a) - DEVRELER.indexOf(b));
}
export const gunuIsle = (k: PanoKaydi, bugun: string): PanoKaydi => (k.gunler.includes(bugun) ? k : { ...k, gunler: [...k.gunler, bugun].slice(-30) });
export const devreBitti = (k: PanoKaydi, id: string): PanoKaydi => (k.biten.includes(id) ? k : { ...k, biten: [...k.biten, id] });

/** Deney Defteri için (İngilizce oturumunun defteri okur): biten devrelerin sayfaları, devre sırasıyla. */
export function panoSayfaGirdileri(k: PanoKaydi): { id: string; ad: string; tur: Tur | 'karisik'; dolu: boolean }[] {
  return DEVRELER.map((d) => ({ id: 'pano-' + d.id, ad: d.ad, tur: d.asamalar.length > 1 ? 'karisik' as const : d.asamalar[0].tur, dolu: k.biten.includes(d.id) }));
}
/** Yardımcı: yolu doğru parçalarla doldurulmuş panonun yerleşenleri (testler ve test kancası). */
export const dogruYerlesim = (d: Duzen) => new Map(d.bosluk.map((b) => [anahtar(b), { tur: b.tur, aci: b.aci } as Parca]));
