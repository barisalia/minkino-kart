// Matematik · Ceren'in Günlük Bilmecesi (1.2 planı madde 5; yönetici 25 Kasım). Her gün 3 kısa soru, çocuğun öğrendiği
// konulardan; akıllı tekrar defterinde zorlanılan sayı ve şekil daha sık gelir. Gün içinde sorular aynıdır (tarih tohum);
// ertesi gün değişir. Art arda günler seri sayar; 3, 7, 14 ve 30 günde rozet. Bilmece bitince o günün sayısı Sayı
// Treni'nde küçük bir sevinç yapar (tren-ana.ts). DOM'suz (birim testi: tests/unit/matematik-gunluk-bilmece.test.ts).
import type { TekrarYolu, ZorKonu } from './akilli-tekrar';

export type BilmeceTuru = 'say' | 'siradaki' | 'sekil' | 'cok';
export type Sekil = 'daire' | 'kare' | 'ucgen' | 'dikdortgen';
export type Soru =
  | { tur: 'say'; cevap: number; secenekler: number[] }
  | { tur: 'siradaki'; once: number; cevap: number; secenekler: number[] }
  | { tur: 'sekil'; cevap: Sekil; secenekler: Sekil[] }
  | { tur: 'cok'; sol: number; sag: number; cevap: 'sol' | 'sag' };

/** Çocuğun öğrendikleri: sayı her zaman (Sayı masası ücretsiz); şekil Şekiller dersi ya da Şekil evi; çokluk Ölçü tezgâhı. */
export type Ogrenilen = { sekil: boolean; olcu: boolean };

/** Yaş yoluna göre sayı aralığı (Sayılar dersiyle aynı: 2–3 yaşta beşe, 4 yaşta sekize, 5+ yaşta ona). */
export const UST: Record<TekrarYolu, number> = { minik: 5, dort: 8, bes: 10 };
export const SEKILLER: readonly Sekil[] = ['daire', 'kare', 'ucgen', 'dikdortgen'];
/** 2–3 yaşta dikdörtgen yok (Şekiller dersi de üç şekille). */
const sekilleri = (yol: TekrarYolu) => (yol === 'minik' ? SEKILLER.slice(0, 3) : SEKILLER);

/** Yerel takvim günü (YYYY-AA-GG); seri ve tohum bununla. */
export function gunAnahtari(t: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
}
/** İki gün anahtarı arasındaki gün farkı (yaz saati kayması yuvarlanır). */
export function gunFarki(a: string, b: string): number {
  const g = (s: string) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((g(b) - g(a)) / 86400000);
}
/** Günün sayısı (1–10): bilmece bitince trende bu sayı sevinir. Her gün bir sonraki, on günde bir döner. */
export function gununSayisi(gun: string): number {
  return (((gunFarki('2026-01-01', gun) % 10) + 10) % 10) + 1;
}

/** Tarihten tohumlanmış küçük rastgele (mulberry32): aynı gün aynı sorular. */
function rastgele(tohum: string) {
  let h = 2166136261;
  for (let i = 0; i < tohum.length; i++) { h ^= tohum.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const karistir = <T>(r: () => number, a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Doğru cevap ve iki yakın çeldirici (aralığın içinde), karışık sırada. */
function secenekler(r: () => number, cevap: number, ust: number): number[] {
  const yakin = [cevap - 1, cevap + 1, cevap - 2, cevap + 2].filter((n) => n >= 1 && n <= ust);
  return karistir(r, [cevap, ...karistir(r, yakin).slice(0, 2)]);
}

/**
 * Günün üç sorusu. Türler öğrenilen konulardan, sırayla farklı (aynı tür art arda gelmez). Zorlanılan sayı varsa sayma ya da
 * sıradaki sorusunun cevabı o sayı (en çok iki soruda); zorlanılan şekil varsa şekil sorusu o şekli sorar.
 */
export function gununSorulari(gun: string, yol: TekrarYolu, ogrenilen: Ogrenilen, zorSayilar: readonly number[], zorKonular: readonly ZorKonu[]): Soru[] {
  const r = rastgele(gun + ':' + yol);
  const ust = UST[yol];
  const turler: BilmeceTuru[] = ['say', 'siradaki'];
  if (ogrenilen.sekil) turler.push('sekil');
  if (ogrenilen.olcu) turler.push('cok');
  // Üç tür: varsa üç farklı tür; yalnız sayı biliniyorsa say, sıradaki, say.
  const sira = karistir(r, [...turler]).slice(0, 3);
  while (sira.length < 3) sira.push(sira.length === 2 ? 'say' : 'siradaki');
  const zorS = zorSayilar.filter((n) => n >= 1 && n <= ust);
  const zorSekil = zorKonular.filter((z) => z.alan === 'sekil' && (sekilleri(yol) as string[]).includes(z.konu)).map((z) => z.konu as Sekil);
  let zorKullanilan = 0;
  const sayiSec = (alt: number) => {
    const aday = zorS.filter((n) => n >= alt);
    if (aday.length && zorKullanilan < 2) { zorKullanilan++; return aday[zorKullanilan - 1] ?? aday[0]; }
    return alt + Math.floor(r() * (ust - alt + 1));
  };
  return sira.map((tur): Soru => {
    if (tur === 'say') { const c = sayiSec(1); return { tur, cevap: c, secenekler: secenekler(r, c, ust) }; }
    if (tur === 'siradaki') { const c = sayiSec(2); return { tur, once: c - 1, cevap: c, secenekler: secenekler(r, c, ust) }; }
    if (tur === 'sekil') {
      const hepsi = sekilleri(yol);
      const c = zorSekil[0] ?? hepsi[Math.floor(r() * hepsi.length)];
      return { tur, cevap: c, secenekler: karistir(r, [c, ...karistir(r, hepsi.filter((s) => s !== c)).slice(0, 2)]) };
    }
    // Çokluk: iki grup arasında en az iki fark (küçükler için gözle seçilir).
    const az = 1 + Math.floor(r() * Math.max(1, ust - 3));
    const cok = Math.min(ust, az + 2 + Math.floor(r() * 2));
    return r() < 0.5 ? { tur: 'cok', sol: cok, sag: az, cevap: 'sol' } : { tur: 'cok', sol: az, sag: cok, cevap: 'sag' };
  });
}

// ----- Seri ve rozetler -----
export type BilmeceKaydi = { son?: string; seri: number; enUzun: number; rozetler: number[]; toplam: number; trende?: string };
export const ROZETLER = [3, 7, 14, 30] as const;
export const BILMECE_ANAHTARI = (yol: TekrarYolu) => 'minkino-matematik-bilmece-' + yol + '-v1';
export const bosKayit = (): BilmeceKaydi => ({ seri: 0, enUzun: 0, rozetler: [], toplam: 0 });
/** Bugün çözüldü mü (bilmece günde bir kez; ikinci gelişte "yarın yeni bilmece"). */
export const bugunCozuldu = (k: BilmeceKaydi, gun: string) => k.son === gun;
/** Seri bugün için ne gösterir: dün çözüldüyse sürüyor, daha eskiyse kırıldı (0). */
export function guncelSeri(k: BilmeceKaydi, gun: string): number {
  if (!k.son) return 0;
  const f = gunFarki(k.son, gun);
  return f === 0 || f === 1 ? k.seri : 0;
}
/** Bilmece bitti: seri bir artar (dün çözüldüyse) ya da 1'den başlar; yeni kazanılan rozet döner. Aynı gün ikinci kez saymaz. */
export function bilmeceBitti(k: BilmeceKaydi, gun: string): { kayit: BilmeceKaydi; yeniRozet?: number } {
  if (k.son === gun) return { kayit: k };
  const seri = guncelSeri(k, gun) + 1;
  const yeniRozet = ROZETLER.find((r) => seri >= r && !k.rozetler.includes(r));
  return {
    kayit: { ...k, son: gun, seri, enUzun: Math.max(k.enUzun, seri), toplam: k.toplam + 1, rozetler: yeniRozet ? [...k.rozetler, yeniRozet] : k.rozetler },
    yeniRozet,
  };
}
/** Trende sevinç: bugün çözüldü ve trende henüz kutlanmadı. */
export const trendeKutlanacak = (k: BilmeceKaydi, gun: string) => k.son === gun && k.trende !== gun;
export function kayitTemiz(v: unknown): BilmeceKaydi {
  const k = bosKayit();
  if (!v || typeof v !== 'object') return k;
  const o = v as Partial<BilmeceKaydi>;
  const gunMu = (s: unknown) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
  if (gunMu(o.son)) k.son = o.son;
  if (gunMu(o.trende)) k.trende = o.trende;
  for (const a of ['seri', 'enUzun', 'toplam'] as const) if (Number.isInteger(o[a]) && (o[a] as number) >= 0) k[a] = o[a] as number;
  if (Array.isArray(o.rozetler)) k.rozetler = o.rozetler.filter((r) => (ROZETLER as readonly number[]).includes(r));
  return k;
}
