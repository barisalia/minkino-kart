// Minik Doktor · Y14 "Pamuk'un Kontrol Günü" (ikinci dalga; Pamuk'un ikinci gelişi). Senaryo: ekip/senaryo/DOKTOR-Y14-KONTROL.md.
// Pamuk hasta değil; oyunun duygusu sevinç. Sekiz adım, hepsi yakın planda (Pamuk ayakta, tam boy); her adımda gerçek bir el hareketi:
//   1 kaldırdığı patiye dokun (beşlik) · 2 boy cetvelinin işaretini aşağı sürükleyip başının tepesine indir · 3 Pamuk'un üstünde
//   yukarı kaydır (zıplat) · 4 stetoskobu göğsüne sürükleyip tut (hızlı kalp yavaşlar) · 5 kauçuk çekici iki dizine dokundur
//   · 6 çubuklu oyuncağı gözlerinin önünde sağa sola gezdir · 7 sol ya da sağda beliren zile dokun (kulak dikilir) · 8 madalyayı
//   göğsüne sürükle; ardından defter (çıkartma ve damga).
// Komik yanlış hamleler (cezasız): burna dokunma → hapşıracak gibi olur, gelmez; işaret perçeme bastırılır → perçem kabarıp iter; aşağı kaydırma →
// çömelir, kıkırdar; stetoskop Kino'ya → Kino'nun kalbi atar; çekiç dirseğe → pati kendiliğinden kalkar; oyuncak çok hızlı → başı döner.
// Gizli sürpriz: Kino'ya üç dokunuş → Kino beşlik ister, Pamuk çakar.
// Her oynayışta değişen: takip oyuncağı, madalyanın rengi, zillerin yan sırası, beşlik patisinin yeri.
// Saf veri ve hesap: DOM yok.
import type { AletSorusu } from '../vaka-kit/dusunme';
import { HUB, type Nokta, type Yas } from '../vaka/veri';

const dizi = (ad: string, n: number): string[] => Array.from({ length: n }, (_, i) => `${ad}-${i}`);
export const OYUNCAKLAR = ['kelebek', 'balon', 'yildiz'] as const;
export const MADALYA_RENK = ['altin', 'mavi', 'pembe'] as const;

/** Paketin çizimleri (assets/doktor/kontrol/<ad>.webp). */
export const KON = {
  fon: 'kon-fon',
  /** yakın planda tam boy Pamuk (ayakta, aynı yer ve boy); her poz ayrı tam kare */
  govde: {
    bekle0: 'pm-ayakta-0', bekle1: 'pm-ayakta-1', kirp: 'pm-kirp', gulen: 'pm-gulen', kikir: 'pm-kikir', cak: 'pm-cak', hap: 'pm-hap',
    tuyEzik: 'pm-tuy-ezik', tuyKabar: 'pm-tuy-kabar', comel: 'pm-comel', havada: 'pm-havada', nefes0: 'pm-nefes-0', nefes1: 'pm-nefes-1', sakin: 'pm-sakin',
    tekmeSol: 'pm-tekme-sol', tekmeSag: 'pm-tekme-sag', dirsek: 'pm-dirsek', gozSol: 'pm-goz-sol', gozOrta: 'pm-goz-orta', gozSag: 'pm-goz-sag', sersem: 'pm-sersem',
    kulakSol: 'pm-kulak-sol', kulakSag: 'pm-kulak-sag', gurur: 'pm-gurur',
  },
  /** boy cetvelinin kayan işareti ve oturduğu yerdeki parıltı (cetvel fonda) */
  isaret: 'boy-isaret', boyParilti: 'boy-parilti',
  steto: 'kon-steto', kalp: dizi('kalp-atis', 3),
  cekic: 'refleks-cekic', cekicVur: 'refleks-cekic-vur', tik: 'diz-tik',
  takip: OYUNCAKLAR.map(o => 'takip-' + o), sersemYildiz: dizi('sersem-yildiz', 2),
  zil: 'kulak-zil', zilCal: dizi('kulak-zil-cal', 2), sesHalka: dizi('ses-halka', 2),
  madalya: MADALYA_RENK.map(r => 'madalya-' + r), madalyaGogus: MADALYA_RENK.map(r => 'madalya-gogus-' + r),
  yildiz: dizi('cak-yildiz', 2),
  masaBekle: ['pm-masa-bekle-0', 'pm-masa-bekle-1'], masaKirp: 'pm-masa-kirp', masaSevinc: ['pm-masa-sevinc-0', 'pm-masa-sevinc-1'],
  masaSon: ['pm-masa-son-0', 'pm-masa-son-1', 'pm-masa-son-2'],
  kinoCak: 'kino-cak', kinoKalp: 'kino-kalp',
  cikartma: 'cikartma-kon', konfeti: dizi('konfeti-kon', 2),
} as const;
const duz = (x: unknown): string[] => (typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(duz) : x && typeof x === 'object' ? Object.values(x).flatMap(duz) : []);
export const KON_DOSYALAR: readonly string[] = duz(KON);
/** Dikenli Pati'den aynen kullanılanlar (assets/doktor/vaka/): defter sayfası ve damga. */
export const PAYLASILAN: readonly string[] = ['defter-fon', 'damga', 'damga-basili', 'damga-izi'];

const boyut = (adlar: readonly string[], b: readonly [number, number]) => Object.fromEntries(adlar.map(a => [a, b]));
export const TUVAL: Readonly<Record<string, readonly [number, number]>> = {
  'kon-fon': [2048, 1152], ...boyut(Object.values(KON.govde), [2048, 1152]),
  'boy-isaret': [300, 160], 'boy-parilti': [400, 200],
  'kon-steto': [600, 600], ...boyut(KON.kalp, [300, 300]),
  'refleks-cekic': [400, 400], 'refleks-cekic-vur': [400, 400], 'diz-tik': [200, 200],
  ...boyut(KON.takip, [300, 500]), ...boyut(KON.sersemYildiz, [400, 200]),
  'kulak-zil': [300, 300], ...boyut(KON.zilCal, [300, 300]), ...boyut(KON.sesHalka, [400, 400]),
  ...boyut(KON.madalya, [300, 300]), ...boyut(KON.madalyaGogus, [2048, 1152]), ...boyut(KON.yildiz, [240, 240]),
  ...boyut([...KON.masaBekle, KON.masaKirp, ...KON.masaSevinc, ...KON.masaSon], [1000, 940]),
  'kino-cak': [640, 620], 'kino-kalp': [640, 620], 'cikartma-kon': [300, 300], ...boyut(KON.konfeti, [400, 400]),
};
export const OPAK: readonly string[] = [KON.fon];
export const KARE_MS = { kalp: 120, cal: 110, halka: 150, yildiz: 130, sersem: 140, konfeti: 160, zipla: 120 } as const;

// ——— masa: Pamuk, Y5'teki yerinde
export const MASA = {
  pamuk: HUB.zipzip,
  dokunma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 480 } as Nokta,
  gogus: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 520 } as Nokta,
  yaklasma: { x: HUB.zipzip.sol + 560, y: HUB.zipzip.ust + 440, olcek: 2.1 },
} as const;
export const HASTA_DUGMESI: readonly [number, number] = [340, 320];

// ——— yakın plan (2048 × 1152): Pamuk ayakta, gövde ekseni x 900; perçemin tepesi y 300, ayaklar y 920
export const YAKIN = {
  percem: { x: 900, y: 300 } as Nokta, bas: { x: 900, y: 420 } as Nokta, burun: { x: 900, y: 470 } as Nokta, goz: { x: 900, y: 430 } as Nokta,
  gogus: { x: 900, y: 640 } as Nokta,
  diz: [{ x: 820, y: 800 }, { x: 980, y: 800 }] as readonly Nokta[],
  dirsek: [{ x: 700, y: 640 }, { x: 1100, y: 640 }] as readonly Nokta[],
  /** beşlik patisinin üç yeri: alçak, yüksek, yan (her oynayışta sıra değişir) */
  cak: [{ x: 1120, y: 760 }, { x: 1130, y: 380 }, { x: 660, y: 560 }] as readonly Nokta[],
  /** zıplatma alanı (Pamuk'un gövdesi) */ govde: { sol: 680, ust: 280, g: 440, y: 660 },
  /** kulak testinde zillerin yeri: sol ve sağ */ zil: [{ x: 420, y: 400 }, { x: 1380, y: 400 }] as readonly Nokta[],
  /** Kino'nun yakın plandaki köşesi (stetoskop şakası) */ kino: { sol: 1480, ust: 780 },
} as const;
/** boy cetveli: işaret rayda x 560, y 140…420 arasında kayar; perçemin tepesi BOY_HEDEF */
export const CETVEL = { x: 560, ust: 140, alt: 420, baslangic: 170 } as const;
export const BOY_HEDEF = 300;
/** işaret hedefin bu kadar yakınında bırakılırsa oturur; daha aşağı bastırılırsa perçem ezilir */
export const BOY_PAY = { ust: 45, alt: 22, ezik: 40 } as const;
export const boyDurumu = (y: number): 'yukarida' | 'tamam' | 'ezik' => (y > BOY_HEDEF + BOY_PAY.ezik ? 'ezik' : y >= BOY_HEDEF - BOY_PAY.ust ? 'tamam' : 'yukarida');
export const MENZIL = 140;
export const yakin = (p: Nokta, q: Nokta, r = MENZIL): boolean => Math.hypot(p.x - q.x, p.y - q.y) <= r;

/** zıplatma: en az bu kadar yukarı kaydırma bir zıplayış; aşağı bu kadar kaydırma "çömel" şakası */
export const ZIPLA_YOLU = 110;
/** zıplama yüksekliği (sahne px): kaydırma yolundan, sınırlı */
export const ziplamaBoyu = (yol: number): number => Math.round(Math.min(260, Math.max(90, yol * 0.9)));
/** kalp: atışlar arası süre (ms), kademe 0 (hızlı) … 3 (sakin) */
export const KALP_ARASI = [260, 380, 520, 760] as const;
/** göz takibi: oyuncak bu x'in solunda/sağında ise gözler o yana bakar; bu hızın üstü (px/ms) "baş döndü" */
export const GOZ_SINIR = { sol: 780, sag: 1020 } as const;
export const TAKIP_HIZI = 2.6;
export const gozYonu = (x: number): 'sol' | 'orta' | 'sag' => (x < GOZ_SINIR.sol ? 'sol' : x > GOZ_SINIR.sag ? 'sag' : 'orta');

export type Asama = 'giris' | 'canta' | 'cak' | 'boy' | 'zipla' | 'kalp' | 'refleks' | 'goz' | 'kulak' | 'bravo' | 'defter' | 'kutlama' | 'son';
export const ADIMLAR: readonly Asama[] = ['cak', 'boy', 'zipla', 'kalp', 'refleks', 'goz', 'kulak', 'bravo'];

export interface Zorluk { cak: number; zipla: number; kalpMs: number; goz: number; zil: number; }
export const ZORLUK: Record<Yas, Zorluk> = {
  '2-3': { cak: 1, zipla: 2, kalpMs: 1200, goz: 2, zil: 2 },
  '4': { cak: 2, zipla: 3, kalpMs: 1600, goz: 3, zil: 3 },
  '5+': { cak: 3, zipla: 4, kalpMs: 2000, goz: 4, zil: 4 },
};

/** karıştırma: Fisher–Yates (rast verilir; test kipinde sabit tohum) */
export function karistir<T>(a: readonly T[], rast: () => number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
/** kulak testi: n zilin yanları (0 sol, 1 sağ); iki yan da en az bir kez, art arda en çok iki kez aynı yan */
export function zilSirasi(n: number, rast: () => number): number[] {
  const s: number[] = [];
  for (let i = 0; i < n; i++) {
    let y = rast() < 0.5 ? 0 : 1;
    if (i >= 2 && s[i - 1] === y && s[i - 2] === y) y = 1 - y;
    s.push(y);
  }
  if (n >= 2 && s.every(v => v === s[0])) s[n - 1] = 1 - s[0];
  return s;
}

// ——— gizli sürpriz
export const GIZLI_PENCERE = 1500;

// ——— aletler (şerit: stetoskop, çekiç, takip oyuncağı, madalya)
export type AletAdi = 'steto' | 'cekic' | 'takip' | 'madalya';
export interface AletOlcu { g: number; y: number; tut: readonly [number, number]; uc: readonly [number, number]; kaldir?: number; }
export const ALETLER: Readonly<Record<AletAdi, AletOlcu>> = {
  steto: { g: 340, y: 340, tut: [0.3, 0.2], uc: [0.72, 0.82] },
  cekic: { g: 300, y: 300, tut: [0.75, 0.8], uc: [0.25, 0.2] },
  takip: { g: 200, y: 330, tut: [0.5, 0.92], uc: [0.5, 0.2], kaldir: 60 },
  madalya: { g: 240, y: 240, tut: [0.5, 0.2], uc: [0.5, 0.55] },
};
export const KAPANIS = { parlama: 450, kamera: 430, sevinc: 1100 } as const;

/** Sözler: Pamuk (pk-) ve Kino (kt-). Her birinin ikinci söyleyişi SOZLER_2'de; kayıtlar doktor/araclar/yeni-vaka-ses.mts. */
export const SOZLER = {
  'pk-merhaba': 'Merhaba doktor! Bugün hiç hasta değilim!', 'pk-cak': 'Çak bir beşlik!', 'pk-hap': 'Ha… haa… Yok! Bugün hapşırık yok!',
  'pk-tuy': 'Tüylerim! Onlar da benim!', 'pk-asagi': 'Aşağı değil, yukarı! Hi hi!', 'pk-hop': 'Hoppa!', 'pk-kalp': 'Kalbim pıt pıt ediyor!',
  'pk-dirsek': 'Patim kendi kendine kalktı!', 'pk-sersem': 'Başım döndü! Hi hi!', 'pk-zil': 'Duydum! Şuradan!', 'pk-saglikliyim': 'Sağlıklıyım! Yaşasın!',
  'pk-son': 'Yine gelirim, sadece merhaba demeye!',
  'kt-boy': 'Ne kadar uzamışsın!', 'kt-kalp': 'Koşunca kalp hızlanır, dinlenince yavaşlar.', 'kt-cak': 'Bana da bir beşlik!',
  'kt-mesaj': 'Sağlıklıyken de doktora uğrarız, merhaba deriz.',
} as const;
export type SozAdi = keyof typeof SOZLER;
export const SOZLER_2: Readonly<Record<SozAdi, string>> = {
  'pk-merhaba': 'Doktor! Ben kontrole geldim!', 'pk-cak': 'Beşlik çakalım mı?', 'pk-hap': 'Aa… aaa… Gelmedi! Hi hi!',
  'pk-tuy': 'Perçemim ezilmesin!', 'pk-asagi': 'Hi hi! Yukarı zıplıyorum ben!', 'pk-hop': 'Hop hop!', 'pk-kalp': 'Kalbim hızlı hızlı atıyor!',
  'pk-dirsek': 'Hi hi! Patim havaya uçtu!', 'pk-sersem': 'Her yer dönüyor! Hi hi!', 'pk-zil': 'Buradan geldi ses!', 'pk-saglikliyim': 'Ben sapasağlamım!',
  'pk-son': 'Hoşça kal doktor! Yine gelirim!',
  'kt-boy': 'Kocaman olmuşsun!', 'kt-kalp': 'Zıplayınca hızlanır, dinlenince yavaşlar.', 'kt-cak': 'Ben de beşlik isterim!',
  'kt-mesaj': 'Hasta olmasak da doktora uğrayıp merhaba deriz.',
};
export const soyleyis = (ad: string, rast: () => number): string => (ad in SOZLER_2 && rast() < 0.5 ? ad + '-2' : ad);
export const SES_ADLARI: readonly string[] = Object.keys(SOZLER).flatMap(a => [a, a + '-2']);
/** Efektler: yeni efekt üretilmez; Doktor kütüphanesinden (assets/doktor/<vaka>/ses/). */
export const EFEKT = {
  cak: 'e-pat', hap: 'g-snif', kay: 'e-surt', oturdu: 'd-isilti', pof: 'kz-pof', zipla: 'e-zipla', in: 'g-pat', comel: 'e-pof',
  kalp: 'g-gum', steto: 'g-steto', tik: 'c-tik', tekme: 'c-yay', boing: 'c-boing', vizz: 'u-vizz', sersem: 'c-yuvarlan',
  zil: 'e2-zil', kulak: 'u-flap', madalya: 'e-cin', damga: 'd-damga', konfeti: 'kl-patlangic',
} as const;
export const EFEKTLER: readonly string[] = Object.values(EFEKT);

// ——————————————————————————— her oynayışta değişen ayrıntı (DOKTOR-PLAN madde 11; vaka-kit/cesit.ts)
/** Oynayışın değişen ayrıntıları; sahnedeki eski sırayla aynı (test kipindeki sabit dizi aynı değerleri verir). Birim testi buradan sınar. */
export function kontrolCesitSec(rast: () => number, cak: number, zil: number) {
  const oyuncak = Math.floor(rast() * OYUNCAKLAR.length) % OYUNCAKLAR.length, madalya = Math.floor(rast() * MADALYA_RENK.length) % MADALYA_RENK.length;
  const cakYerleri = karistir(YAKIN.cak, rast).slice(0, cak);
  const zilYanlari = zilSirasi(zil, rast);
  return { oyuncak, madalya, cakYerleri, zilYanlari };
}

// ——————————————————————————— 5+ düşünme katmanı (vaka-kit/dusunme.ts): "Hangi alet?" — Kino aleti söylemez, derdi anlatır
export const DUSUNME_SOZLER = {
  'kd-kontrol-soru': "Dizine hafifçe vurunca bacak hop diye kalkar. Neyle vuralım?",
  'kd-kontrol-sira-soru': "Madalya parlıyor ama kontrol bitmedi. Önce ne yapalım?",
  'kd-kontrol-sira-ipucu': "Önce kalbini dinleyelim; madalya en sonda!",
  'kd-kontrol-ipucu': "Lastik uçlu, tık tık vuran bir alet lazım!",
} as const;
export const DUSUNME_5: readonly AletSorusu[] = [
  { tur: 'alet', asama: 'refleks', dogru: 'cekic', dogruAdi: 'çekiç', yanlislar: ['steto', 'takip'], soru: 'kd-kontrol-soru', ipucu: 'kd-kontrol-ipucu' },
  // "Önce hangisi?": madalya kontrolden sonra
  { tur: 'sira', asama: 'kalp', sonra: 'bravo', dogru: 'steto', dogruAdi: 'stetoskop', yanlislar: ['madalya'], soru: 'kd-kontrol-sira-soru', ipucu: 'kd-kontrol-sira-ipucu' },
];
