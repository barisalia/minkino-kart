// Türkçe 1.2 · Günlük sürpriz: "günün sözcüğü" (yönetici onayı, 25 Kasım; TURKCE-PLAN.md D). Ceren'in tekrarından ayrı:
// tekrar zorlanılan harfi getirir, sürpriz keşif ve sevinç getirir.
// - Her gün Ceren'in tahtasında bir sözcük: bütün harfleri çocuğun bitirdiği harflerden, resmi olan havuz sözcüğü
//   (sozcuk-havuzu.ts, yaşa göre). Gün içinde değişmez (ilk görüldüğü an kaydedilir).
// - Aynı sözcük 20 gün içinde yeniden gelmez (uygun sözcük kalmazsa en eski görülen gelir).
// - Günde bir sürpriz; kaçırılan gün birikmez (yalnız bugünün sözcüğü oynanır).
// - Bitince sürpriz rafına sıradaki eşya gelir (surpriz-raf-veri.ts, 20 eşya; raf dolunca kutudan raftaki eşyalardan biri çıkar).
// Yalnız bu cihazda tutulur.
import { gunFarki } from './tekrar-kurali';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';

export const SURPRIZ_ANAHTARI = 'minkino-alfabe-surpriz-v1';
export const TEKRAR_YASAGI = 20;
export type SurprizKaydi = { gunler: Record<string, { id: string; tamam?: boolean }>; esyalar: string[]; davet?: string };
export type SozcukAdayi = { id: string; ad: string };

/** Sözcüğün harfleri (Türkçe büyük harf), yalnız harf olanlar. */
export const harfleri = (ad: string) => [...ad.toLocaleUpperCase('tr')].filter((h) => /\p{L}/u.test(h));

/** Tahtadaki yuva sıraları: dört harfe kadar tek sıra; uzun sözcük ortaya en yakın hece yerinden ikiye ayrılır (BA-LON, ARA-BA). */
export function yuvaSiralari(heceler: readonly string[], n: number): number[] {
  if (n < 5) return [n];
  let bas = 0;
  const yerler = heceler.map((h) => (bas += harfleri(h).length));
  if (bas !== n || yerler.length < 2) return [Math.ceil(n / 2), Math.floor(n / 2)];
  const ilk = yerler.slice(0, -1).reduce((a, b) => (Math.abs(b - n / 2) < Math.abs(a - n / 2) ? b : a));
  return [ilk, n - ilk];
}

/** Bütün harfleri bitmiş, 2–6 harfli sözcükler (en çok 8 taş: telefonda tek sıraya sığar) (bitenHarfler: büyük harfler). */
export function uygunSozcukler<T extends SozcukAdayi>(sozcukler: readonly T[], bitenHarfler: readonly string[]): T[] {
  const biten = new Set(bitenHarfler);
  return sozcukler.filter((s) => { const h = harfleri(s.ad); return h.length >= 2 && h.length <= 6 && h.length === [...s.ad].length && h.every((x) => biten.has(x)); });
}

/** Günün sözcüğü: bugün kaydedildiyse o; yoksa son 20 günde görülmemiş uygunlardan güne bağlı bir seçim. */
export function gununSozcugu<T extends SozcukAdayi>(o: { sozcukler: readonly T[]; bitenHarfler: readonly string[]; kayit: SurprizKaydi; bugun: string }): T | undefined {
  const uygun = uygunSozcukler(o.sozcukler, o.bitenHarfler);
  const bugunku = o.kayit.gunler[o.bugun];
  if (bugunku) return o.sozcukler.find((s) => s.id === bugunku.id);
  if (!uygun.length) return undefined;
  const sonGorulme = (id: string) => Object.entries(o.kayit.gunler).filter(([, g]) => g.id === id).map(([gun]) => gun).sort().at(-1);
  const yeni = uygun.filter((s) => { const g = sonGorulme(s.id); return !g || gunFarki(g, o.bugun) >= TEKRAR_YASAGI; });
  const havuz = yeni.length ? yeni : [...uygun].sort((a, b) => (sonGorulme(a.id) ?? '').localeCompare(sonGorulme(b.id) ?? '')).slice(0, 1);
  // Güne bağlı karıştırma: aynı gün aynı seçim, ardışık günler sırayla değil.
  let h = 0; for (const c of o.bugun) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return havuz[h % havuz.length];
}

/** Bugünün sürprizi oynanacak mı: sözcük var ve bugün bitmedi. */
export const surprizBekliyor = (k: SurprizKaydi, bugun: string) => !!k.gunler[bugun] && !k.gunler[bugun].tamam;

export function surprizOku(): SurprizKaydi {
  try {
    const k = JSON.parse(dersKaydiniOku(SURPRIZ_ANAHTARI) || 'null');
    if (k && typeof k === 'object' && k.gunler && typeof k.gunler === 'object')
      return { gunler: k.gunler, esyalar: Array.isArray(k.esyalar) ? k.esyalar.filter((e: unknown) => typeof e === 'string') : [], davet: typeof k.davet === 'string' ? k.davet : undefined };
  } catch { /* bozuk kayıt: baştan */ }
  return { gunler: {}, esyalar: [] };
}
function yaz(k: SurprizKaydi, bugun: string) {
  // 40 günden eski günler silinir (20 günlük tekrar yasağına yeter).
  k.gunler = Object.fromEntries(Object.entries(k.gunler).filter(([gun]) => gunFarki(gun, bugun) < 40));
  dersKaydiniYaz(SURPRIZ_ANAHTARI, JSON.stringify(k));
}
/** Günün sözcüğünü kaydeder (gün içinde sabit kalsın). */
export function gununSozcuguYaz(id: string, bugun: string) {
  const k = surprizOku();
  if (!k.gunler[bugun]) { k.gunler[bugun] = { id }; yaz(k, bugun); }
}
/** Sürpriz bitti: gün tamam, rafa sıradaki eşya (raf doluysa yok). Gelen eşyanın kimliği döner. */
export function surprizBittiYaz(bugun: string, sira: readonly string[]): string | undefined {
  const k = surprizOku(), g = k.gunler[bugun];
  if (!g || g.tamam) return undefined;
  g.tamam = true;
  const esya = sira.find((e) => !k.esyalar.includes(e));
  if (esya) k.esyalar.push(esya);
  yaz(k, bugun);
  return esya;
}
/** Raf doluyken kutudan çıkan eşya: güne bağlı, ardışık günlerde sırayla. */
export const doluRafEsyasi = (bugun: string, sira: readonly string[]) => sira[((gunFarki('2026-01-01', bugun) % sira.length) + sira.length) % sira.length];
/** Ceren tahtadaki sürprize bugün çağırdı mı (günde bir kez). */
export function surprizDavetEdilsinMi(bugun: string) {
  const k = surprizOku();
  if (k.davet === bugun) return false;
  k.davet = bugun; yaz(k, bugun);
  return true;
}
