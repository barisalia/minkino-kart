/**
 * Kino'nun Çiftliği (1.2 planı madde 3; yönetici 25 Kasım 2026) · DOM'suz veri. Birim testi: tests/unit/ingilizce-ciftlik.test.ts.
 *
 * Ana ekranda sınıfın büyük penceresinden görünen bahçe: çocuğun derste tanıştığı hayvanlar buraya taşınır. İlk kanıt tek alan
 * (çiftlik) ve 1. hayvan dersinin 12 hayvanı; öbür beş alan (gölet, orman, savan, deniz kenarı, yavru yuvası) çizimleri
 * gelince aynı veriyle eklenir.
 *   - Hayvana dokununca bugünkü zıplama kareleri, kendi sesi ve adı.
 *   - Besle: her hayvanın tek yemi var; çocuk yemi sürükler, Polly cümleyi söyler ("The rabbit eats a carrot."); yanlış yem
 *     komik reddedilir (hayvan başını çevirir, yem geri seker). Su ve top her hayvana uyar.
 *   - Uyut: ay düğmesi; dokunulan hayvan uyur, Polly "Good night, cow!" der.
 *   - Gün gün: her gün 2–3 hayvanın bir isteği olur (aç, susamış, oynamak istiyor); karşılanınca yıldız. Aynı istek
 *     (aynı hayvanın aynı isteği) üst üste iki gün gelmez.
 *   - Eksik hayvan gölge durur; dokununca Kino onu öğreten derse götürür.
 *   - Boşta 1 sn'den uzun hareketsizlik yok: her hayvan sürekli nefes alır, ayrıca 0,45–0,9 sn arayla biri kıpırdar.
 * Kayıt: minkino-ingilizce-ciftlik-v1 (bugünün istekleri, bir önceki günün istekleri, yıldız).
 */
import { HAYVAN_DERSI_1, kelimeBul, type Kelime, type SesMetni } from './icerik';
import type { Kayit } from './ilerleme';

// ---------------------------------------------------------------- yemler

export interface Yem {
  id: string;
  en: string;
  tr: string;
  /** Polly'nin cümlesindeki hâli: "The rabbit eats a carrot." */
  cumlede: string;
  tur: 'yem' | 'su' | 'oyuncak';
  /** kelimenin İngilizce kaydı (sepette dokununca adı); kelimesi olmayan yemin kendi kaydı en/cf-y-<id> */
  ses: string;
}

const y = (id: string, en: string, tr: string, cumlede: string, tur: Yem['tur'] = 'yem', ses = `en/w-${id}`): Yem => ({ id, en, tr, cumlede, tur, ses });

export const YEMLER: readonly Yem[] = [
  y('grass', 'grass', 'ot', 'grass'),
  y('leaf', 'leaf', 'yaprak', 'leaves'),
  y('apple', 'apple', 'elma', 'an apple'),
  y('carrot', 'carrot', 'havuç', 'a carrot'),
  y('fish', 'fish', 'balık', 'fish'),
  y('bone', 'bone', 'kemik', 'a bone', 'yem', 'en/cf-y-bone'),
  y('cheese', 'cheese', 'peynir', 'cheese'),
  y('corn', 'corn', 'mısır', 'corn'),
  y('worm', 'worm', 'solucan', 'a worm'),
  y('water', 'water', 'su', 'water', 'su'),
  y('ball', 'ball', 'top', 'the ball', 'oyuncak'),
];
export const yemBul = (id: string): Yem | undefined => YEMLER.find((x) => x.id === id);

// ---------------------------------------------------------------- hayvanlar

export type Alan = 'ciftlik' | 'golet' | 'orman' | 'savan' | 'deniz' | 'yuva';

export interface CiftlikHayvani {
  id: string;
  alan: Alan;
  /** tek yemi (YEMLER) */
  yem: string;
  /** onu öğreten ders (eksikse gölgeye dokununca buraya gidilir) */
  ders: { uniteId: string; no: 0 | 1 | 2 };
  /** alandaki yeri: x ortası ve ayak çizgisi (alanın yüzdesi), boy (alanın yüksekliğinin yüzdesi) */
  yer: readonly [x: number, ayak: number, boy: number];
}

const ch = (id: string, yem: string, yer: CiftlikHayvani['yer']): CiftlikHayvani => ({ id, alan: 'ciftlik', yem, ders: { uniteId: 'ciftlik', no: 0 }, yer });

/**
 * 1. hayvan dersinin 12 hayvanı (HAYVAN_DERSI_1): arka sırada iriler, önde küçükler. Boy tek kuralla (26 Kasım, oturtma):
 * hayvanın gerçek iriliği × sıranın derinliği (arka 0,8 · orta 0,9 · ön 1). Ayak çizgisi sıranın zemini; çizimin görünen
 * ayakları oraya oturur (ekranlar/ciftlik.ts → ayaklariOturt).
 */
const SIRA = { arka: [66, 0.8], orta: [82, 0.9], on: [97, 1] } as const;
const IRI: Record<string, number> = { cow: 30, horse: 33, donkey: 28, goat: 24, sheep: 24, dog: 22, cat: 19, chicken: 19, duck: 18, rabbit: 17, mouse: 14, bird: 14 };
const yerlestir = (id: string, yem: string, x: number, sira: keyof typeof SIRA): CiftlikHayvani =>
  ch(id, yem, [x, SIRA[sira][0], Math.round(IRI[id] * SIRA[sira][1] * 10) / 10]);
export const CIFTLIK_HAYVANLARI: readonly CiftlikHayvani[] = [
  yerlestir('cow', 'grass', 29, 'arka'),
  yerlestir('horse', 'apple', 49, 'arka'),
  yerlestir('donkey', 'carrot', 68, 'arka'),
  yerlestir('goat', 'leaf', 86, 'arka'),
  yerlestir('sheep', 'grass', 24, 'orta'),
  yerlestir('dog', 'bone', 42, 'orta'),
  yerlestir('cat', 'fish', 60, 'orta'),
  yerlestir('chicken', 'corn', 78, 'orta'),
  yerlestir('duck', 'corn', 32, 'on'),
  yerlestir('rabbit', 'carrot', 50, 'on'),
  yerlestir('mouse', 'cheese', 68, 'on'),
  yerlestir('bird', 'worm', 86, 'on'),
];
export const ciftlikHayvani = (id: string): CiftlikHayvani | undefined => CIFTLIK_HAYVANLARI.find((x) => x.id === id);
export const ciftlikKelimesi = (h: CiftlikHayvani): Kelime | undefined => kelimeBul(h.id);

/** Hayvan öğrenildi mi: çıkartması var ya da onu öğreten ders bitti (dersin çıkartma vermeyen hayvanları da sayılır) */
export function ogrenildiMi(k: Pick<Kayit, 'cikartmalar' | 'dersler'>, h: CiftlikHayvani): boolean {
  return k.cikartmalar.includes(h.id) || (k.dersler[`${h.ders.uniteId}-${h.ders.no + 1}`] ?? 0) > 0;
}
export const ogrenilenler = (k: Pick<Kayit, 'cikartmalar' | 'dersler'>): string[] => CIFTLIK_HAYVANLARI.filter((h) => ogrenildiMi(k, h)).map((h) => h.id);

// ---------------------------------------------------------------- besleme

export type Sonuc = 'yedi' | 'icti' | 'oynadi' | 'ret';

/** Yemi hayvana verince: kendi yemi yenir, su içilir, topla oynanır; başka yem komik reddedilir */
export function ver(hayvanId: string, yemId: string): Sonuc {
  const h = ciftlikHayvani(hayvanId), yem = yemBul(yemId);
  if (!h || !yem) return 'ret';
  if (yem.tur === 'su') return 'icti';
  if (yem.tur === 'oyuncak') return 'oynadi';
  return yem.id === h.yem ? 'yedi' : 'ret';
}

// ---------------------------------------------------------------- günün istekleri

export type IstekTuru = 'ac' | 'susamis' | 'oyun';
export const ISTEK_TURLERI: readonly IstekTuru[] = ['ac', 'susamis', 'oyun'];
export interface Istek { hayvan: string; tur: IstekTuru; bitti: boolean }

/** İsteği karşılayan yem: aç → kendi yemi, susamış → su, oyun → top */
export const istekYemi = (i: Pick<Istek, 'hayvan' | 'tur'>): string => (i.tur === 'susamis' ? 'water' : i.tur === 'oyun' ? 'ball' : ciftlikHayvani(i.hayvan)?.yem ?? '');
export const karsilarMi = (i: Pick<Istek, 'hayvan' | 'tur'>, yemId: string): boolean => istekYemi(i) === yemId;

export interface CiftlikKaydi {
  surum: 1;
  /** bugünün damgası ('2026-11-25'); istekler bu güne ait */
  gun: string;
  istekler: Istek[];
  /** bir önceki açılış gününün istekleri (aynı istek üst üste gelmesin) */
  onceki: { hayvan: string; tur: IstekTuru }[];
  /** isteklerden toplanan yıldız */
  yildiz: number;
  /** Kino'nun ilk karşılaması yapıldı mı */
  tanisildi: boolean;
}
export const CIFTLIK_ANAHTARI = 'minkino-ingilizce-ciftlik-v1';
export const bosCiftlik = (): CiftlikKaydi => ({ surum: 1, gun: '', istekler: [], onceki: [], yildiz: 0, tanisildi: false });

type Rnd = () => number;
function karistir<T>(l: readonly T[], rnd: Rnd): T[] {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/**
 * Bir günün istekleri: öğrenilmiş hayvanlardan 2–3'ü (az hayvan varsa o kadar), her hayvana bir istek. Dünün isteği olan
 * hayvan mümkünse bugün dinlenir; seçilen hayvan dünkü isteğini bugün tekrarlamaz; günün istekleri mümkünse farklı türdendir.
 */
export function istekSec(ogrenilen: readonly string[], onceki: readonly { hayvan: string; tur: IstekTuru }[], rnd: Rnd = Math.random): Istek[] {
  const hayvanlar = ogrenilen.filter((id) => ciftlikHayvani(id));
  if (!hayvanlar.length) return [];
  const adet = hayvanlar.length < 3 ? hayvanlar.length : 2 + (rnd() < 0.5 ? 1 : 0);
  const dun = new Set(onceki.map((x) => x.hayvan));
  const sira = [...karistir(hayvanlar.filter((id) => !dun.has(id)), rnd), ...karistir(hayvanlar.filter((id) => dun.has(id)), rnd)];
  const secilen = sira.slice(0, adet);
  const kullanilan = new Set<IstekTuru>();
  return secilen.map((hayvan) => {
    const yasak = new Set(onceki.filter((x) => x.hayvan === hayvan).map((x) => x.tur));
    const uygun = ISTEK_TURLERI.filter((t) => !yasak.has(t));
    const taze = uygun.filter((t) => !kullanilan.has(t));
    const havuz = taze.length ? taze : uygun;
    const tur = havuz[Math.floor(rnd() * havuz.length)];
    kullanilan.add(tur);
    return { hayvan, tur, bitti: false };
  });
}

/** Açılışta günü kurar: aynı gün yeniden açılınca istekler korunur; yeni günde dünkü istekler "önceki" olur */
export function gunuAc(k: CiftlikKaydi, bugun: string, ogrenilen: readonly string[], rnd: Rnd = Math.random): CiftlikKaydi {
  if (k.gun === bugun) {
    // gün içinde yeni hayvan öğrenildiyse ve hiç istek yoksa (ilk hayvanlar bugün geldi) istekler şimdi kurulur
    if (k.istekler.length || !ogrenilen.length) return k;
    return { ...k, istekler: istekSec(ogrenilen, k.onceki, rnd) };
  }
  const onceki = k.istekler.length ? k.istekler.map(({ hayvan, tur }) => ({ hayvan, tur })) : k.onceki;
  return { ...k, gun: bugun, onceki, istekler: istekSec(ogrenilen, onceki, rnd) };
}

/** İstek karşılandı: istek biter, bir yıldız gelir (karşılanmış istek ikinci kez yıldız vermez) */
export function istekBitir(k: CiftlikKaydi, hayvan: string): { kayit: CiftlikKaydi; yildiz: boolean } {
  const i = k.istekler.findIndex((x) => x.hayvan === hayvan && !x.bitti);
  if (i < 0) return { kayit: k, yildiz: false };
  const istekler = k.istekler.map((x, j) => (j === i ? { ...x, bitti: true } : x));
  return { kayit: { ...k, istekler, yildiz: k.yildiz + 1 }, yildiz: true };
}

export const bekleyenIstek = (k: CiftlikKaydi, hayvan: string): Istek | undefined => k.istekler.find((x) => x.hayvan === hayvan && !x.bitti);
export const hepsiBittiMi = (k: CiftlikKaydi): boolean => k.istekler.length > 0 && k.istekler.every((x) => x.bitti);

const sayi = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(9999, Math.round(v))) : 0);
const turMu = (v: unknown): v is IstekTuru => typeof v === 'string' && (ISTEK_TURLERI as readonly string[]).includes(v);

export function ciftlikCoz(ham: string | null | undefined): CiftlikKaydi {
  try {
    const v = JSON.parse(ham ?? '') as Partial<CiftlikKaydi>;
    if (!v || typeof v !== 'object') return bosCiftlik();
    const istekler = (Array.isArray(v.istekler) ? v.istekler : [])
      .filter((x): x is Istek => !!x && typeof x === 'object' && !!ciftlikHayvani(String(x.hayvan)) && turMu(x.tur))
      .map((x) => ({ hayvan: x.hayvan, tur: x.tur, bitti: x.bitti === true }));
    const onceki = (Array.isArray(v.onceki) ? v.onceki : [])
      .filter((x): x is { hayvan: string; tur: IstekTuru } => !!x && typeof x === 'object' && !!ciftlikHayvani(String(x.hayvan)) && turMu(x.tur))
      .map((x) => ({ hayvan: x.hayvan, tur: x.tur }));
    return { surum: 1, gun: typeof v.gun === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.gun) ? v.gun : '', istekler, onceki, yildiz: sayi(v.yildiz), tanisildi: v.tanisildi === true };
  } catch { return bosCiftlik(); }
}

export function ciftlikOku(): CiftlikKaydi {
  try { return ciftlikCoz(localStorage.getItem(CIFTLIK_ANAHTARI)); } catch { return bosCiftlik(); }
}
export function ciftlikYaz(k: CiftlikKaydi): void {
  try { localStorage.setItem(CIFTLIK_ANAHTARI, JSON.stringify(k)); } catch { /* kayıt kapalı: çiftlik yine oynanır */ }
}

// ---------------------------------------------------------------- boşta canlılık

/**
 * Boşta canlılık: her hayvanın sürekli nefesi (CSS) üstüne, 0,45–0,9 sn arayla bir hayvan kıpırdar (kulak, zıplama,
 * kafa sallama). Aynı hayvan art arda iki kez seçilmez. Ekranda 1 sn'den uzun hareketsiz an kalmaz.
 */
export type BostaHareket = 'kipir' | 'hopla' | 'salla' | 'don';
export const BOSTA_HAREKETLERI: readonly BostaHareket[] = ['kipir', 'hopla', 'salla', 'don'];
export const BOSTA_EN_AZ = 450, BOSTA_EN_COK = 900;

export function bostaAdimi(hayvanlar: readonly string[], onceki: string | undefined, rnd: Rnd = Math.random): { bekle: number; hayvan: string; hareket: BostaHareket } | null {
  if (!hayvanlar.length) return null;
  const aday = hayvanlar.length > 1 ? hayvanlar.filter((x) => x !== onceki) : hayvanlar;
  return {
    bekle: Math.round(BOSTA_EN_AZ + rnd() * (BOSTA_EN_COK - BOSTA_EN_AZ)),
    hayvan: aday[Math.floor(rnd() * aday.length)],
    hareket: BOSTA_HAREKETLERI[Math.floor(rnd() * BOSTA_HAREKETLERI.length)],
  };
}

// ---------------------------------------------------------------- sözler (her cümle ayrı kayıt)

const hece = (m: string) => Math.max(1, m.split(/\s+/).reduce((t, w) => t + Math.max(1, (w.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length), 0));
const TR_HECE = (m: string) => Math.max(1, (m.toLocaleLowerCase('tr').match(/[aeıioöuü]/g) ?? []).length);
const ad = (id: string) => kelimeBul(id)?.en ?? id;
const buyuk = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Polly'nin hayvan cümleleri */
export const cumleler = (id: string) => {
  const h = ciftlikHayvani(id)!;
  const yem = yemBul(h.yem)!;
  const a = ad(id);
  return {
    ac: `The ${a} is hungry!`,
    susamis: `The ${a} is thirsty!`,
    oyun: `The ${a} wants to play!`,
    yedi: `The ${a} eats ${yem.cumlede}.`,
    icti: `The ${a} drinks water.`,
    oynadi: `The ${a} plays with the ball.`,
    gece: `Good night, ${a}!`,
  };
};
export type CumleTuru = keyof ReturnType<typeof cumleler>;
const KISA: Record<CumleTuru, string> = { ac: 'ac', susamis: 'sus', oyun: 'oyn', yedi: 'yer', icti: 'icer', oynadi: 'oynar', gece: 'gn' };
/** en/cf-<kısa>-<hayvan>: "en/cf-yer-rabbit" → "The rabbit eats a carrot." */
export const cumleSesi = (id: string, tur: CumleTuru): string => `en/cf-${KISA[tur]}-${id}`;

/** Polly'nin genel sözleri (İngilizce) */
export const POLLY_CIFTLIK: Record<string, string> = {
  'hos': 'Welcome to the farm!',
  'hayir-0': 'Oh no! Not that one!',
  'hayir-1': 'Hmm, no! Try again!',
  'hayir-2': 'Yuck! Try another one!',
  'gece': 'Good night, everyone!',
  'sabah': 'Good morning, farm!',
  'yildiz': 'Well done! A star for you!',
  'hepsi': 'Everyone is happy today!',
};
export const RET_SESLERI = ['en/cf-hayir-0', 'en/cf-hayir-1', 'en/cf-hayir-2'] as const;

/** Kino'nun sözleri (Türkçe, kendi klonu) */
export const KINO_CIFTLIK: Record<string, string> = {
  'hos': 'Benim çiftliğime hoş geldin!',
  'bos': 'Çiftliğim bomboş! Derste hayvanlarla tanışalım mı?',
  'istek': 'Bak! Bazı hayvanların bir isteği var.',
  'sepet': 'Sepetten yem seç, hayvana götür!',
  'golge': 'Bu hayvanı henüz tanımıyoruz. Hadi derste tanışalım!',
  'gece': 'Hayvanlar uykulu. Hepsine iyi geceler de!',
  'bitti': 'Yaşasın! Bugün herkes mutlu!',
  'yarin': 'Yarın yeni istekler gelecek!',
  'uyudu': 'Sessiz olalım, hepsi uyudu.',
};

export function ciftlikSesMetinleri(): SesMetni[] {
  const l: SesMetni[] = [];
  const en = (id: string, metin: string): SesMetni => ({ id, kim: 'polly', dil: 'en', metin, hece: hece(metin) });
  for (const h of CIFTLIK_HAYVANLARI) {
    const c = cumleler(h.id);
    for (const t of Object.keys(c) as CumleTuru[]) l.push(en(cumleSesi(h.id, t), c[t]));
  }
  for (const [k, m] of Object.entries(POLLY_CIFTLIK)) l.push(en(`en/cf-${k}`, m));
  for (const yem of YEMLER) if (yem.ses.startsWith('en/cf-')) l.push(en(yem.ses, `${buyuk(yem.en)}.`));
  for (const [k, m] of Object.entries(KINO_CIFTLIK)) l.push({ id: `tr/kino-cf-${k}`, kim: 'kino', dil: 'tr', metin: m, hece: TR_HECE(m) });
  return l;
}

/** Kanıt: 12 hayvan 1. hayvan dersinin hayvanlarıdır */
export const KANIT_HAYVANLARI = HAYVAN_DERSI_1;
