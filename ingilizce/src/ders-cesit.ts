/**
 * Tekrarı kırma (1.2 planı, madde 5; yönetici 25 Kasım 2026). Saf mantık; birim testi tests/unit/ingilizce-ders-cesit.test.ts.
 *
 * 1. Her adanın kendi ders sırası: Seviye 1'in yedi kelime oyunu (Bul, Balon, Obur'u Besle, Kino'ya Öğret, Şakacı Polly,
 *    Ne Eksik?, Eşleştir) her adada üç derse başka bir sırayla dağılır. Her ders bir "bulma" oyunuyla (Bul, Balon, Besle)
 *    açılır; Kino'ya Öğret ile Şakacı Polly (ikisi de resim + Yes / No) aynı derste olmaz. Seviye 2–3'te Hangisi? / Doğru mu?,
 *    Cümle Kur / Polly'nin Postası, Cümle Hafızası / adanın oyunu ve Masal Oyunu / Sıraya Diz adaya göre yer değiştirir.
 *    Çiftlik (ilk ada) bugünkü sırada kalır; komşu iki adanın aynı numaralı dersi aynı sırada akmaz.
 * 2. Isınma her derste başka bir oyunla gelir: o dersin oyunlarında olmayan ve bir önceki ısınmadan farklı bir oyun.
 *    Sorulan kelimeler vadesi gelenler arasından döner; bir önceki ısınmanın kelimesi üst üste sorulmaz.
 */
import { UNITELER } from './icerik';

// ---------------------------------------------------------------- Seviye 1: adanın oyun sırası

export type BulmaOyunu = 'bul' | 'balon' | 'besle';
export type DigerOyun = 'ogret' | 'sasirt' | 'eksik' | 'eslestir';
export type KelimeOyunu = BulmaOyunu | DigerOyun;

export const BULMA_OYUNLARI: readonly BulmaOyunu[] = ['bul', 'balon', 'besle'];
export const DIGER_OYUNLAR: readonly DigerOyun[] = ['ogret', 'sasirt', 'eksik', 'eslestir'];

/** Seviye 1'in üç dersinde oyunlar: her ders bir bulma oyunuyla açılır (1. ders 2, 2. ders 3, şenlik 2 oyun) */
export interface Seviye1Sirasi {
  d0: [BulmaOyunu, DigerOyun];
  d1: [BulmaOyunu, DigerOyun, DigerOyun];
  d2: [BulmaOyunu, DigerOyun];
}

/** Çiftlik'in (ve bugüne kadar bütün adaların) sırası */
export const OLCU_SIRASI: Seviye1Sirasi = { d0: ['bul', 'ogret'], d1: ['balon', 'sasirt', 'eksik'], d2: ['besle', 'eslestir'] };

const anahtar = (s: Seviye1Sirasi) => `${s.d0.join(',')}|${s.d1.join(',')}|${s.d2.join(',')}`;

function permutasyonlar<T>(a: readonly T[]): T[][] {
  if (a.length <= 1) return [a.slice()];
  return a.flatMap((x, i) => permutasyonlar([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}

/** Kurallara uyan bütün sıralar (120): Kino'ya Öğret ile Şakacı Polly aynı derste değil */
export function tumSiralar(): Seviye1Sirasi[] {
  const sonuc: Seviye1Sirasi[] = [];
  for (const [f0, f1, f2] of permutasyonlar(BULMA_OYUNLARI)) {
    for (const [o0, o2, a, b] of permutasyonlar(DIGER_OYUNLAR)) {
      const d1Diger = [a, b];
      if (d1Diger.includes('ogret') && d1Diger.includes('sasirt')) continue;
      sonuc.push({ d0: [f0, o0], d1: [f1, a, b], d2: [f2, o2] });
    }
  }
  // tekrarsız (permütasyonlar zaten tekil; a/b iki sırası ayrı sayılır)
  return [...new Map(sonuc.map((s) => [anahtar(s), s])).values()];
}

const ayni = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * 24 adanın sırası (dizinle aynı uzunlukta). İlk ada ölçü sırasındadır; sonraki her ada, kullanılmamış bir sıra alır ve
 * üç dersinin her biri bir önceki adanın aynı dersinden farklıdır. Seçim sabittir (her açılışta aynı ada aynı sırayı alır).
 */
export function adaSiralari(adet: number): Seviye1Sirasi[] {
  const hepsi = tumSiralar();
  // sabit karıştırma: aynı tohum, aynı dağılım
  let n = 20261125;
  const rnd = () => { n = (n * 1103515245 + 12345) % 2147483648; return n / 2147483648; };
  const havuz = hepsi.slice();
  for (let i = havuz.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [havuz[i], havuz[j]] = [havuz[j], havuz[i]]; }
  const secilen: Seviye1Sirasi[] = [OLCU_SIRASI];
  const kullanilan = new Set([anahtar(OLCU_SIRASI)]);
  while (secilen.length < adet) {
    const onceki = secilen[secilen.length - 1];
    const aday = havuz.find((s) => !kullanilan.has(anahtar(s)) && !ayni(s.d0, onceki.d0) && !ayni(s.d1, onceki.d1) && !ayni(s.d2, onceki.d2))
      ?? havuz.find((s) => !kullanilan.has(anahtar(s)))!;
    kullanilan.add(anahtar(aday));
    secilen.push(aday);
  }
  return secilen;
}

const SIRALAR = adaSiralari(UNITELER.length);
const adaDizini = (uniteId: string) => Math.max(0, UNITELER.findIndex((u) => u.id === uniteId));

/** Adanın Seviye 1 sırası (bilinmeyen ada ölçü sırasını alır) */
export const seviye1Sirasi = (uniteId: string): Seviye1Sirasi => SIRALAR[adaDizini(uniteId)] ?? OLCU_SIRASI;

// ---------------------------------------------------------------- Seviye 2–3: adaya göre yer değiştiren oyunlar

export interface UstSira {
  /** 4. ve 5. dersin dinleme oyunu (Hangisi? = tarif, Doğru mu? = dogrumu) ve kurma oyunu (Cümle Kur = kur, Posta = posta) */
  d3: ['tarif' | 'dogrumu', 'kur' | 'posta'];
  d4: ['tarif' | 'dogrumu', 'kur' | 'posta'];
  /** 6. derste Cümle Hafızası önce mi, adanın oyunu mu */
  hafizaOnce: boolean;
  /** 9. derste Masal Oyunu önce mi, Sıraya Diz mi */
  masalOyunuOnce: boolean;
}

const UST_DORTLU: readonly [UstSira['d3'], UstSira['d4']][] = [
  [['tarif', 'kur'], ['dogrumu', 'posta']],
  [['dogrumu', 'kur'], ['tarif', 'posta']],
  [['tarif', 'posta'], ['dogrumu', 'kur']],
  [['dogrumu', 'posta'], ['tarif', 'kur']],
];

export function ustSira(uniteId: string): UstSira {
  const i = adaDizini(uniteId);
  const [d3, d4] = UST_DORTLU[i % UST_DORTLU.length];
  return { d3, d4, hafizaOnce: i % 2 === 0, masalOyunuOnce: i % 2 === 0 };
}

// ---------------------------------------------------------------- ısınma

export type IsinmaOyunu = 'bul' | 'balon' | 'ogret' | 'besle' | 'eksik' | 'sasirt';
export const ISINMA_OYUNLARI: readonly IsinmaOyunu[] = ['bul', 'balon', 'ogret', 'besle', 'eksik', 'sasirt'];

/** Dersteki adımın ısınmada hangi oyunla aynı işi yaptığı (Ovala, Bul'un sahneli hâlidir) */
const AYNI_IS: Record<string, IsinmaOyunu> = { bul: 'bul', ovala: 'bul', balon: 'balon', besle: 'besle', ogret: 'ogret', eksik: 'eksik', sasirt: 'sasirt' };

/**
 * Isınmanın oyun sırası: dersin oyunlarında olmayan ve bir önceki ısınmadan farklı oyunlar, `sayac`tan başlayarak döner.
 * İlk eleman seçilir; içeriği kurulamazsa (ör. hareket kelimelerinde şaka yok) sıradaki denenir.
 */
export function isinmaAdaylari(dersTipleri: readonly string[], onceki: string | undefined, sayac: number): IsinmaOyunu[] {
  const dersteki = new Set(dersTipleri.map((t) => AYNI_IS[t]).filter(Boolean));
  const n = ISINMA_OYUNLARI.length;
  const basla = ((Math.floor(sayac) % n) + n) % n;
  const sira = Array.from({ length: n }, (_, i) => ISINMA_OYUNLARI[(basla + i) % n]);
  const uygun = sira.filter((o) => !dersteki.has(o) && o !== onceki);
  // her şey dersteyse yine de bir önceki ısınmadan farklı olan seçilir
  return uygun.length ? uygun : sira.filter((o) => o !== onceki);
}

/**
 * Isınma kelimeleri: `adaylar` öncelik sırasıyla (vadesi gelenler önde). Bir önceki ısınmanın kelimeleri üst üste
 * sorulmaz; yeni kelime kalmadıysa ısınma bu derste kısalır ya da hiç olmaz (aynı soru iki derste art arda gelmesin).
 */
export function isinmaKelimeleri(adaylar: readonly string[], onceki: readonly string[], adet = 2): string[] {
  const dun = new Set(onceki);
  return adaylar.filter((id) => !dun.has(id)).slice(0, adet);
}

export interface IsinmaGecmisi {
  /** son ısınmanın oyunu */
  oyun?: string;
  /** son ısınmada sorulan kelimeler */
  kelimeler: string[];
  /** kaçıncı ısınma (oyun sırası buradan döner) */
  sayac: number;
}

export const ISINMA_ANAHTARI = 'minkino-ingilizce-isinma-v1';

export function isinmaCoz(ham: string | null | undefined): IsinmaGecmisi {
  try {
    const o = JSON.parse(ham ?? '{}') as Partial<IsinmaGecmisi>;
    return {
      oyun: typeof o.oyun === 'string' ? o.oyun : undefined,
      kelimeler: Array.isArray(o.kelimeler) ? o.kelimeler.filter((x): x is string => typeof x === 'string').slice(0, 6) : [],
      sayac: Number.isInteger(o.sayac) && (o.sayac as number) >= 0 ? (o.sayac as number) : 0,
    };
  } catch { return { kelimeler: [], sayac: 0 }; }
}

export function isinmaOku(): IsinmaGecmisi {
  try { return isinmaCoz(localStorage.getItem(ISINMA_ANAHTARI)); } catch { return { kelimeler: [], sayac: 0 }; }
}

export function isinmaYaz(g: IsinmaGecmisi): void {
  try { localStorage.setItem(ISINMA_ANAHTARI, JSON.stringify(g)); } catch { /* özel pencere: ısınma yine döner, yalnız hatırlanmaz */ }
}
