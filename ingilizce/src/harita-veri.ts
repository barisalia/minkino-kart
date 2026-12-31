/**
 * Canlanan ada haritası (1.2 planı madde 2; yönetici 26 Kasım 2026) · DOM'suz veri. Birim testi: tests/unit/ingilizce-harita.test.ts.
 *
 * Dersler ekranı ada kartı listesi yerine bir deniz haritasıdır: adalar dalgalı kesik bir yolun üstünde sırayla durur, Kino'nun
 * teknesi şimdiki adaya yanaşmıştır. Her ada üç aşamada canlanır (Seviye 1'in üç dersi):
 *   1. ders bitince sakinleri gelir · 2. ders bitince bir şey kurulur · 3. ders (şenlik) bitince ada bayram eder.
 * Seviye 2 ve 3'ün (cümle, konuşma) her biten dersi adaya küçük bir süs ekler (en çok altı).
 * Aşama kayıttan hesaplanır (minkino-ingilizce-v1 → dersler): eski ilerleme kaybolmaz, açılışta doğru aşamada görünür.
 * Harita kaydı (minkino-ingilizce-harita-v1) yalnız gösterim içindir: teknenin son durduğu ada (yeni adaya yüzüş) ve her adanın
 * en son görülen aşaması (yeni aşama ilk görüldüğünde kutlanır).
 */
import { UNITELER, dersKimligi, type DersNo, type SesMetni, type Unite } from './icerik';
import type { Kayit } from './ilerleme';

export type Asama = 0 | 1 | 2 | 3;
type DersKaydi = Pick<Kayit, 'dersler'>;
const bitti = (k: DersKaydi, u: Unite, no: number) => (k.dersler[dersKimligi(u, no as DersNo)] ?? 0) > 0;

/** Adanın aşaması: Seviye 1'in (ders 1–3) biten ders sayısı */
export function asama(k: DersKaydi, u: Unite): Asama {
  return ([0, 1, 2].filter((no) => bitti(k, u, no)).length) as Asama;
}
/** Seviye 2 ve 3'ün (ders 4–9) biten dersleri: her biri bir süs */
export function susSayisi(k: DersKaydi, u: Unite): number {
  return [3, 4, 5, 6, 7, 8].filter((no) => bitti(k, u, no)).length;
}
/** Süslerin sırası (geçici çizimler: kelime resimleri; Astra'nın harita/sus-<ad> çizimleri gelince onlar) */
export const SUSLER = ['balloon', 'flower', 'star', 'kite', 'rainbow', 'sun'] as const;

// ---------------------------------------------------------------- konum

/** Harita düzeni: yükseklik 1000 birim; her ada bir sütun, sırayla üstte ve altta (dalgalı yol) */
export interface Duzen { boy: number; bas: number; aralik: number; ust: number; alt: number; ada: number }
export const HARITA: Duzen = { boy: 1000, bas: 300, aralik: 330, ust: 390, alt: 725, ada: 300 };
/** Basık ekran (yatay telefon): adalar tek sırada ve iri (iki sırada etiketler adadan büyük kalıyordu); yol hafif dalgalı */
export const TEK_SIRA: Duzen = { boy: 1000, bas: 340, aralik: 590, ust: 520, alt: 590, ada: 420 };
export const haritaEni = (adet: number, d: Duzen = HARITA) => d.bas * 2 + Math.max(0, adet - 1) * d.aralik;
export function adaKonumu(i: number, d: Duzen = HARITA): { x: number; y: number } {
  return { x: d.bas + i * d.aralik, y: i % 2 ? d.alt : d.ust };
}
/** Kaya çizimlerinin haritadaki eni ve boyu (birim) */
export const KAYA = { en: 200, boy: 103 } as const;
/** Kayalar her üç sütunda bir, adaların boş bıraktığı suda durur: iki sıralıda üst adanın altında ya da alt adanın üstünde, tek sırada hep altta */
export function kayaYerleri(adet: number, d: Duzen = HARITA): { x: number; y: number; no: 1 | 2 }[] {
  const l: { x: number; y: number; no: 1 | 2 }[] = [];
  for (let i = 0; i < adet; i += 3) {
    const ustte = d === HARITA && i % 2 === 1;
    l.push({ x: adaKonumu(i, d).x + (i % 2 ? 20 : -20), y: ustte ? 150 : d === HARITA ? 870 : 895, no: i % 2 ? 2 : 1 });
  }
  return l;
}
/** İki komşu adanın arasındaki şamandıralar: adaların kıyısı arasında kalan suda, iki sıralıda iki, tek sırada üç tane (yol çizgisi yerine) */
export function samandiralar(adet: number, dz: Duzen = HARITA): { x: number; y: number }[] {
  const l: { x: number; y: number }[] = [];
  for (let i = 1; i < adet; i++) {
    const a = adaKonumu(i - 1, dz), b = adaKonumu(i, dz);
    for (const t of dz === HARITA ? [0.44, 0.53] : [0.41, 0.5, 0.59]) l.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + (t === 0.5 ? 10 : 0) });
  }
  return l;
}

// ---------------------------------------------------------------- tekne

/** Teknenin durduğu ada: sıradaki dersin adası; dersler bittiyse en son ada */
export function tekneAdasi(gorunen: readonly Unite[], siradaki: Unite | undefined): Unite | undefined {
  if (siradaki && gorunen.includes(siradaki)) return siradaki;
  return gorunen[gorunen.length - 1];
}
/** Tekne bir adadan ötekine yüzerken uğradığı adalar (ileri ya da geri, başı ve sonu dahil) */
export function yuzusYolu(gorunen: readonly Unite[], onceki: string | undefined, simdi: string | undefined): string[] {
  const ids = gorunen.map((u) => u.id);
  const a = onceki ? ids.indexOf(onceki) : -1, b = simdi ? ids.indexOf(simdi) : -1;
  if (a < 0 || b < 0 || a === b) return b >= 0 ? [ids[b]] : [];
  const adim = a < b ? 1 : -1;
  const l: string[] = [];
  for (let i = a; i !== b + adim; i += adim) l.push(ids[i]);
  return l;
}

// ---------------------------------------------------------------- Polly

/** Polly'nin söyleyeceği ada adı (birkaç ünitenin İngilizce adı kısaltılır) */
const SOYLENEN: Record<string, string> = { vucudum: 'Body Parts', meyve: 'Fruit and Veggies', sayilar2: 'More Numbers and Colors' };
const adaAdi = (u: Unite) => SOYLENEN[u.id] ?? u.en;
const RAKAM = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

/** Polly'ye dokununca: dürbünle bakar ve sıradaki dersi söyler ("Next island: Farm!" + "Lesson two!"); hepsi bittiyse bayram */
export function pollySozu(siradaki: { unite: Unite; no: DersNo } | null): string[] {
  if (!siradaki) return ['en/hr-bitti'];
  return ['en/hr-bak', `en/hr-u-${siradaki.unite.id}`, `en/hr-ders-${siradaki.no + 1}`];
}
/** Yeni aşama ilk kez görülünce Polly'nin sevinci */
export const asamaSozu = (a: Asama): string | null => (a ? `en/hr-a${a}` : null);

export const POLLY_HARITA: Record<string, string> = {
  'bak': 'I can see the next island!',
  'bitti': 'Hooray! Every island is happy!',
  'yakinda': 'Coming soon!',
  'vardik': 'Land ho! We are here!',
  'a1': 'New friends are here!',
  'a2': 'Look! Something new!',
  'a3': "It's a party!",
};

const hece = (m: string) => Math.max(1, m.split(/\s+/).reduce((t, w) => t + Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length), 0));
export function haritaSesMetinleri(): SesMetni[] {
  const en = (id: string, metin: string): SesMetni => ({ id, kim: 'polly', dil: 'en', metin, hece: hece(metin) });
  return [
    ...Object.entries(POLLY_HARITA).map(([k, m]) => en(`en/hr-${k}`, m)),
    ...UNITELER.map((u) => en(`en/hr-u-${u.id}`, `Next island: ${adaAdi(u)}!`)),
    ...RAKAM.map((r, i) => en(`en/hr-ders-${i + 1}`, `Lesson ${r}!`)),
  ];
}

// ---------------------------------------------------------------- harita kaydı (yalnız gösterim)

export interface HaritaKaydi { surum: 1; tekne?: string; gorulen: Record<string, Asama> }
export const HARITA_ANAHTARI = 'minkino-ingilizce-harita-v1';
export const bosHarita = (): HaritaKaydi => ({ surum: 1, gorulen: {} });
export function haritaCoz(ham: string | null | undefined): HaritaKaydi {
  try {
    const v = JSON.parse(ham ?? '') as Partial<HaritaKaydi>;
    if (!v || typeof v !== 'object') return bosHarita();
    const gorulen: Record<string, Asama> = {};
    for (const [id, a] of Object.entries(v.gorulen ?? {})) if (UNITELER.some((u) => u.id === id) && (a === 0 || a === 1 || a === 2 || a === 3)) gorulen[id] = a;
    const tekne = typeof v.tekne === 'string' && UNITELER.some((u) => u.id === v.tekne) ? v.tekne : undefined;
    return { surum: 1, gorulen, ...(tekne ? { tekne } : {}) };
  } catch { return bosHarita(); }
}
/**
 * Açılışta hangi adalar yeni bir aşamaya geçti (kutlanacak): görülen aşamadan büyükse. Haritayı ilk kez açan çocuk (eski
 * kayıtla gelen) adalarını kutlamasız, doğru aşamada görür.
 */
export function yeniAsamalar(h: HaritaKaydi, simdi: Record<string, Asama>): string[] {
  if (!Object.keys(h.gorulen).length) return [];
  return Object.entries(simdi).filter(([id, a]) => a > (h.gorulen[id] ?? 0)).map(([id]) => id);
}
export function haritaOku(): HaritaKaydi { try { return haritaCoz(localStorage.getItem(HARITA_ANAHTARI)); } catch { return bosHarita(); } }
export function haritaYaz(h: HaritaKaydi): void { try { localStorage.setItem(HARITA_ANAHTARI, JSON.stringify(h)); } catch { /* kayıt kapalı */ } }
