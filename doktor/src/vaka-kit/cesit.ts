// Minik Doktor · her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11: "aynı vaka ikinci kez birebir aynı geçmez").
// Her vaka, oynayışın değişen ayrıntılarını tek bir saf işlevde seçer (veri.ts → `cesitSec(rast, yas)`): lekelerin ve mikropların
// yeri ve sayısı, hastanın giriş sözü ve tepki pozu, Kino'nun şakası, gizli sürprizin yeri, eşyanın rengi… Sahne yalnız bu seçimi
// uygular. Böylece "iki oynayış en az dört yerde farklı" birim testle ölçülür (tests/unit/doktor-cesit.test.ts).
// Rastgele kaynak: oyunda Math.random; test kipinde sabit tohum (akış testleri tekrarlanabilir); ?tohum=N ile seçilen tohum.
import { TEST_MODU } from '../../../src/ui/dom';

export type Rast = () => number;

/** tohumlu rastgele (mulberry32): aynı tohum aynı diziyi verir */
export function tohumlu(tohum: number): Rast {
  let t = tohum >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** oynayışın rastgele kaynağı: ?tohum=N varsa o; test kipinde vakanın sabit tohumu; oyunda Math.random */
export function oynayisRast(testTohumu: number): Rast {
  const q = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('tohum');
  if (q !== null && Number.isFinite(Number(q))) return tohumlu(Number(q));
  return TEST_MODU ? tohumlu(testTohumu) : Math.random;
}

/** dizinin içinden bir öğe */
export const sec = <T>(a: readonly T[], r: Rast): T => a[Math.floor(r() * a.length) % a.length];
/** Fisher–Yates karıştırma (kopya) */
export function karistir<T>(a: readonly T[], r: Rast): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
/** [a, b] aralığında tam sayı */
export const aralik = (a: number, b: number, r: Rast): number => a + Math.floor(r() * (b - a + 1));
/** bir noktayı ±kayma kadar oynatır (yuvarlanmış) */
export const oynat = (p: { x: number; y: number }, kayma: number, r: Rast) => ({ x: Math.round(p.x + (r() * 2 - 1) * kayma), y: Math.round(p.y + (r() * 2 - 1) * kayma) });

/** iki seçimde farklı olan alanlar (JSON karşılaştırması) */
export function farkliAlanlar(a: Record<string, unknown>, b: Record<string, unknown>): string[] {
  return Object.keys({ ...a, ...b }).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
}

// ——————————————————————————— belirgin fark ölçüsü (Yönetici 26 Kasım: "iki oynayış arasında en az 4 belirgin fark")
/** çocuğun fark etmediği alanlar: animasyon fazları, birkaç piksellik geliş kayması, ±%5 tempo */
export const BELIRSIZ_ALANLAR: readonly string[] = ['beklemeFazi', 'kinoFazi', 'kutlamaFazi', 'gelisKaymasi', 'tempo'];
/** yer farkının belirgin sayıldığı en küçük uzaklık (sahne pikseli; iPad'de ≈ 30 pt) */
export const BELIRGIN_UZAKLIK = 60;
const noktaMi = (v: unknown): v is { x: number; y: number } => !!v && typeof v === 'object' && typeof (v as { x?: unknown }).x === 'number' && typeof (v as { y?: unknown }).y === 'number';
const uzaklik = (p: { x: number; y: number }, q: { x: number; y: number }) => Math.hypot(p.x - q.x, p.y - q.y);
/** iki yer listesi belirgin farklı mı: ilk yer ya da kümenin bir üyesi en az BELIRGIN_UZAKLIK kadar başka yerde */
function yerlerBelirgin(a: readonly { x: number; y: number }[], b: readonly { x: number; y: number }[]): boolean {
  if (a.length !== b.length) return true;
  if (!a.length) return false;
  if (uzaklik(a[0], b[0]) >= BELIRGIN_UZAKLIK) return true;
  const yakini = (p: { x: number; y: number }, l: readonly { x: number; y: number }[]) => Math.min(...l.map(q => uzaklik(p, q)));
  return a.some(p => yakini(p, b) >= BELIRGIN_UZAKLIK) || b.some(q => yakini(q, a) >= BELIRGIN_UZAKLIK);
}
/** iki kurulumun çocuğun fark edeceği alanları: fazlar sayılmaz; yerler ancak BELIRGIN_UZAKLIK'tan çok kayınca; hıçkırık ritmi
 *  ancak tını değişir ya da aralık 300 ms'den çok kayarsa; öbür her değişiklik (sıra, renk, sayı, seçim) belirgin */
export function belirginFarklar(a: Record<string, unknown>, b: Record<string, unknown>): string[] {
  return farkliAlanlar(a, b).filter(k => {
    if (BELIRSIZ_ALANLAR.includes(k)) return false;
    const x = a[k], y = b[k];
    if (noktaMi(x) && noktaMi(y)) return uzaklik(x, y) >= BELIRGIN_UZAKLIK;
    if (Array.isArray(x) && Array.isArray(y) && x.every(noktaMi) && y.every(noktaMi)) return yerlerBelirgin(x, y);
    if (k === 'ritim' && x && y && typeof x === 'object' && typeof y === 'object' && 'aralik' in x && 'aralik' in y) {
      const r1 = x as { aralik: number; tini?: unknown }, r2 = y as { aralik: number; tini?: unknown };
      return r1.tini !== r2.tini || Math.abs(r1.aralik - r2.aralik) >= 300;
    }
    return true;
  });
}

/** ?tohum=N verildi mi (test kipinde de çeşitli oynayış istenir) */
export const tohumVerildi = (): boolean => typeof location !== 'undefined' && new URLSearchParams(location.search).has('tohum');
/** çeşit seçilsin mi: oyunda hep; test kipinde yalnız ?tohum ile (yoksa akış testleri için sabit seçim) */
export const cesitli = (): boolean => !TEST_MODU || tohumVerildi();

/** Kitteki bütün vakalarda ortak değişen ayrıntı: çantadaki dört aletin yuva düzeni, hastanın bekleme pozunun ve Kino'nun masadaki pozunun başlangıç fazı. */
export interface KitCesit { cantaSirasi: number[]; beklemeFazi: number; kinoFazi: number; }
export const KIT_CESIT_SABIT: KitCesit = { cantaSirasi: [0, 1, 2, 3], beklemeFazi: 0, kinoFazi: 0 };
export function kitCesitSec(r: Rast): KitCesit {
  return { cantaSirasi: karistir([0, 1, 2, 3], r), beklemeFazi: aralik(0, 20, r) * 100, kinoFazi: aralik(0, 20, r) * 100 };
}

// ——————————————————————————— önceki oynayıştan farklı seçim (madde 11, ölçü: belirginFarklar)
// Rastgele seçim tek başına 4 belirgin farkı güvenceye almaz (iki seçenekli renk yarı yarıya aynı gelir). Bu yüzden oyunda her vaka
// son kurulumunu saklar; yeni oynayışta aynı rastgele kaynaktan adaylar çekilir ve önceki kurulumdan en az `enAz` belirgin farklı
// olan ilki alınır (hiçbiri tutmazsa en çok fark edeni). Test kipinde saklama yok: ?tohum ile kurulum tekrarlanabilir kalır.

/** öncekine göre en az `enAz` belirgin farklı kurulum (yoksa en çok fark eden aday); önceki yoksa ilk aday */
export function farkliKur<T extends object>(kur: (r: Rast) => T, r: Rast, onceki: object | null, enAz: number, deneme = 160): T {
  let en: T | null = null, enFark = -1;
  for (let i = 0; i < deneme; i++) {
    const aday = kur(r);
    if (!onceki) return aday;
    const n = belirginFarklar(onceki as Record<string, unknown>, aday as Record<string, unknown>).length;
    if (n >= enAz) return aday;
    if (n > enFark) { en = aday; enFark = n; }
  }
  return en!;
}
const CESIT_ANAHTARI = 'minkino-doktor-cesit-v1';
function kayitlar(): Record<string, Record<string, unknown>> {
  try { return JSON.parse(localStorage.getItem(CESIT_ANAHTARI) ?? '{}') as Record<string, Record<string, unknown>>; } catch { return {}; }
}
/** oyunda: önceki oynayışın kurulumu (yoksa ya da test kipinde null) */
export function oncekiKurulum(ad: string): Record<string, unknown> | null { return TEST_MODU ? null : (kayitlar()[ad] ?? null); }
function kurulumuSakla(ad: string, k: object): void {
  if (TEST_MODU) return;
  try { const h = kayitlar(); h[ad] = k as Record<string, unknown>; localStorage.setItem(CESIT_ANAHTARI, JSON.stringify(h)); } catch { /* özel pencere vb.: çeşit yine rastgele */ }
}
/** vakanın bu oynayışının kurulumu: öncekinden en az `enAz` belirgin farklı seçer ve saklar. `ad` vaka ve parça başına ayrı. */
export function cesitKur<T extends object>(ad: string, kur: (r: Rast) => T, r: Rast, enAz: number): T {
  const k = farkliKur(kur, r, oncekiKurulum(ad), enAz);
  kurulumuSakla(ad, k);
  return k;
}
