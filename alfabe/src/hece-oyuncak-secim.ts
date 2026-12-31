// Hece Evleri, "Yutan Evler"in saf kuralları ve verisi (tests/unit/alfabe-hece-oyuncak-secim.test.ts sınar).
// Harf küpü + obur ev = hece = trenin parçası. Aynı K küpü A evinde kalenin, E evinde kedinin önünü çıkarır.
// Yanlış yok: ev verilen harfle ne okuyorsa onu çıkarır (yarı oyuncak / nesne / boş). Ekran: hece-oyuncak.ts.
// Ses kimlikleri assets/alfabe/ses/ içindedir; öbür ses ve çizim yolları assets/ altında, uzantısız yazılır.
import veri from './hece-evleri-veri.json';
import { acikHeceSesi } from './posta-kutusu-secim';
import type { HavuzSozcugu } from './sozcuk-havuzu';

export type Seviye = 'kolay' | 'zor';
export type OyuncakId = 'kale' | 'kedi' | 'kuzu' | 'gemi' | 'deve' | 'fare' | 'balina';
export type Vagon = 'on' | 'orta' | 'arka';
/** Bir evden çıkan şey hangi sahnede: bölümün kendisi ya da Karışık Sokak. */
export type Yer = OyuncakId | 'sokak';

export const UNSUZLER: readonly string[] = veri.unsuzler;
export const UNLULER: readonly string[] = veri.unluler;
/** Evin çizim numarası: ev-1 (a) … ev-8 (ü); kapi-N aynı sırada. */
export const evNo = (unlu: string) => UNLULER.indexOf(unlu) + 1;
/** Eve dokununca söylediği kendi sesi. */
export const EV_SESI: Readonly<Record<string, string>> = { a: '01-model', e: '06-model', i: '12-model', o: '18-model', u: '25-model', 'ü': '26-model' };

// --- Oyuncaklar ---
export type Parca = { cizim: string; oyuncak: OyuncakId; vagon: Vagon; harf: string; unlu: string };
export type Oyuncak = { id: OyuncakId; parcalar: readonly Parca[]; sozcuk: string; ses: string; ters?: string };
const CIZIM = 'alfabe/hece-oyuncak/';
function oyuncak(id: OyuncakId, sozcuk: string, ses: string, heceler: readonly string[], ters?: string): Oyuncak {
  const yerler: Vagon[] = heceler.length === 3 ? ['on', 'orta', 'arka'] : ['on', 'arka'];
  return { id, sozcuk, ses, ters, parcalar: heceler.map((h, i) => ({ cizim: CIZIM + id + '-' + yerler[i], oyuncak: id, vagon: yerler[i], harf: h[0], unlu: h[1] })) };
}
/** sozcuk: Ceren'in ad kaydı; ses: tren sokaktan çıkarken oyuncağın sesi (kalede oyunSesi('korna')); ters: ters dizilince okunan kayıt.
 *  Ters kaydı yalnız gemi ve farede: kedi ters dizilince başka anlamlı söz çıkıyor (hece-koprusu-secim.ts → KOPRU_DISI). */
export const OYUNCAKLAR: Readonly<Record<OyuncakId, Oyuncak>> = {
  kale: oyuncak('kale', 'cumle-soz-kale', 'korna', ['ka', 'le']),
  kedi: oyuncak('kedi', '14-label', 'ingilizce/ses/efekt/cat', ['ke', 'di']),
  kuzu: oyuncak('kuzu', 'cumle-soz-kuzu', 'ingilizce/ses/efekt/sheep', ['ku', 'zu']),
  gemi: oyuncak('gemi', '08-label', 'ingilizce/ses/efekt/boat', ['ge', 'mi'], 'kopru-ters-mige'),
  deve: oyuncak('deve', 'obur-kart-deve', 'ingilizce/ses/efekt/camel', ['de', 've']),
  fare: oyuncak('fare', 'pano-ad-fare', 'ingilizce/ses/efekt/mouse', ['fa', 're'], 'kopru-ters-refa'),
  balina: oyuncak('balina', 'aile-66-2', 'ingilizce/ses/efekt/whale', ['ba', 'li', 'na']),
};
export const OYUNCAK_SIRASI: readonly OyuncakId[] = ['kale', 'kedi', 'kuzu', 'gemi', 'deve', 'fare', 'balina'];

// --- Harf + ev = ne çıkar ---
export type Cikan = { hece: string; heceSesi: string } & (
  | { tur: 'parca'; parca: Parca }
  | { tur: 'nesne'; ad: string; cizim: string; adSesi: string }
  | { tur: 'bos' });
type Nesne = readonly [ad: string, cizim: string, adSesi: string];
/** Yarı oyuncak olmayan ama bir nesnenin ilk hecesi olan heceler. Burada da olmayan hece boştur: ev geğirir. */
export const NESNELER: Readonly<Record<string, Nesne>> = {
  ki: ['Kiraz', 'meyveler/kiraz', 'pano-ad-kiraz'],
  la: ['Lale', 'alfabe/obur-kartlar/lale', 'obur-kart-lale'],
  li: ['Limon', 'meyveler/limon', '15-label'],
  lo: ['Lolipop', 'alfabe/kelime/lolipop', 'pano-ad-lolipop'],
  da: ['Davul', 'alfabe/oda/davul', 'oda-davul'],
  'zü': ['Zürafa', 'alfabe/29', '29-label'],
  gi: ['Gitar', 'alfabe/kelime/gitar', 'obur-kart-gitar'],
  ma: ['Masa', 'alfabe/kelime/masa', 'kutu-ad-masa'],
  va: ['Vazo', 'alfabe/oda/vazo', 'oda-vazo'],
  fe: ['Fener', 'alfabe/oda/fener', 'kutu-ad-fener'],
  ra: ['Raket', 'alfabe/21', '21-label'],
  ro: ['Robot', 'alfabe/kelime/robot', 'pano-ad-robot'],
  bo: ['Boya paleti', 'alfabe/surpriz/boya-paleti', 'surpriz-ad-boya-paleti'],
  no: ['Nota', 'alfabe/kelime/nota', 'obur-kart-nota'],
};
const IKI_PARCALI = OYUNCAK_SIRASI.filter(o => o !== 'balina').flatMap(o => OYUNCAKLAR[o].parcalar);

/** Küpü bu eve yedirince çıkan. Balinanın parçaları yalnız kendi bölümünde çıkar; başka yerde "li" limondur. */
export function neCikar(harf: string, unlu: string, yer: Yer): Cikan {
  const hece = harf + unlu, ortak = { hece, heceSesi: acikHeceSesi(harf, unlu) };
  const parcalar = yer === 'balina' ? [...OYUNCAKLAR.balina.parcalar, ...IKI_PARCALI] : IKI_PARCALI;
  const parca = parcalar.find(p => p.harf === harf && p.unlu === unlu);
  if (parca) return { ...ortak, tur: 'parca', parca };
  const n = NESNELER[hece];
  return n ? { ...ortak, tur: 'nesne', ad: n[0], cizim: n[1], adSesi: n[2] } : { ...ortak, tur: 'bos' };
}
/** Ev çiğnedikten sonra okunanlar: hece, nesnede adı da. */
export const cikanSesleri = (c: Cikan) => (c.tur === 'nesne' ? [c.heceSesi, c.adSesi] : [c.heceSesi]);

// --- Bölümler ---
/** yer: küpün üstünde durduğu vagon; null ise yerde bekler, çocuk `konur` içindeki vagonlardan birini seçer. */
export type Kup = { harf: string; yer: Vagon | null; konur: readonly Vagon[]; fazla?: boolean };
/** Son parçayı ağızdan çıkarma işi. ses 'tokTok' ise kod sesi, öbürleri assets yolu. */
export type CikarmaIsi = { is: 'cek' | 'gidikla' | 'cal' | 'yakala' | 'salla' | 'kos' | 'bastir'; ses: string };
export type Bolum = {
  id: OyuncakId; seviye: Seviye;
  /** Soldan sağa evler (ünlüleri). */
  evler: readonly string[];
  /** Hangi parçalar birlikte yutulur: her dizi bir aşama. Kolay kalede önce arka, tren gezerken ön. */
  asamalar: readonly (readonly Vagon[])[];
  kupler: readonly Kup[];
  /** İlk küpte aranan parçanın ucu ağızdan sarkar (yalnız kolay kale). */
  ucSarkar: boolean;
  /** Her parçadan sonra evler yer değiştirir (yalnız kolay fare). */
  evlerGezer: boolean;
  cikarma: CikarmaIsi;
};
const E = 'alfabe/resimde-bul-3/efekt/';
export const EFEKT = {
  al: E + 'al', lap: E + 'lap', tukur: E + 'tukur', gegir: E + 'gegir', pof: E + 'pof', tik: E + 'tik', boing: E + 'boing', hop: E + 'hop', su: E + 'su',
  kikir: 'doktor/zipzip-diz/ses/z1-kikir', evGuler: 'doktor/vaka/ses/e-hihi', hickirik: 'doktor/klinik/ses/kl-hik',
} as const;
const CIKARMA: Readonly<Record<OyuncakId, CikarmaIsi>> = {
  kale: { is: 'cek', ses: EFEKT.pof }, kedi: { is: 'gidikla', ses: EFEKT.evGuler }, kuzu: { is: 'cal', ses: 'tokTok' },
  gemi: { is: 'yakala', ses: EFEKT.hickirik }, deve: { is: 'salla', ses: EFEKT.boing }, fare: { is: 'kos', ses: EFEKT.hop },
  balina: { is: 'bastir', ses: EFEKT.su },
};
/** Her çıkarma işi üç dokunuşla da biter; bu kadar süre yapılmazsa ev parçayı kendisi bırakır. */
export const DOKUNUS_YETER = 3;
export const KENDI_BIRAKIR_MS = 8000;
/** Son çıkan parça işle çıkar, öncekiler kolayca tükürülür. cikan: şimdiye kadar çıkan doğru parça sayısı. */
export const isleCikar = (b: Bolum, cikan: number) => cikan === OYUNCAKLAR[b.id].parcalar.length - 1;

const EVLER: Readonly<Record<OyuncakId, readonly string[]>> = {
  kale: ['a', 'e', 'i'], kedi: ['a', 'e', 'i'], kuzu: ['a', 'u', 'e'], gemi: ['a', 'e', 'i'],
  deve: ['a', 'e', 'i'], fare: ['a', 'e', 'o'], balina: ['a', 'i', 'o'],
};
function bolum(id: OyuncakId, seviye: Seviye, ek: Partial<Bolum> = {}): Bolum {
  const p = OYUNCAKLAR[id].parcalar;
  return { id, seviye, evler: EVLER[id], asamalar: [p.map(x => x.vagon)], ucSarkar: false, evlerGezer: false, cikarma: CIKARMA[id],
    kupler: p.map(x => ({ harf: x.harf, yer: x.vagon, konur: [x.vagon] })), ...ek };
}
const yerde = (harf: string, konur: readonly Vagon[] = ['on', 'arka']): Kup => ({ harf, yer: null, konur });
export const BOLUMLER: Readonly<Record<Seviye, readonly Bolum[]>> = {
  kolay: [
    bolum('kale', 'kolay', { asamalar: [['arka'], ['on']], ucSarkar: true }),
    bolum('kedi', 'kolay', { asamalar: [['on'], ['arka']] }),
    bolum('kuzu', 'kolay'),
    bolum('gemi', 'kolay'),
    bolum('deve', 'kolay'),
    bolum('fare', 'kolay', { evlerGezer: true }),
  ],
  zor: [
    bolum('kale', 'zor'),
    bolum('kedi', 'zor'),
    bolum('kuzu', 'zor', { evler: ['u', 'ü', 'e'] }),
    bolum('gemi', 'zor', { kupler: [yerde('m'), yerde('g')] }),
    // Fazla K yalnız öne konur: D ile yan yana arkaya geçerse başka anlamlı söz çıkıyor. Ön için D mi K mı, çocuk bulur.
    bolum('deve', 'zor', { kupler: [{ ...yerde('k', ['on']), fazla: true }, yerde('v', ['arka']), yerde('d', ['on'])] }),
    bolum('fare', 'zor', { kupler: [yerde('r'), yerde('f')] }),
    bolum('balina', 'zor'),
  ],
};
export const bolumBul = (seviye: Seviye, id: string) => BOLUMLER[seviye].find(b => b.id === id);
/** Evlerin o andaki dizilişi: gezen evlerde her parçadan sonra bir kayar, hiçbir ev yerinde kalmaz. */
export function evDizilisi(b: Bolum, cikan: number): string[] {
  const n = b.evlerGezer ? cikan % b.evler.length : 0;
  return n ? [...b.evler.slice(-n), ...b.evler.slice(0, -n)] : [...b.evler];
}
/** Bölümün ekranda isteyebileceği bütün çizimler (yanlış evden çıkanlar dahil): biri eksikse bölüm açılmaz. */
export function bolumCizimleri(b: Bolum): string[] {
  const liste = [...sahneCizimleri(b.evler), ...OYUNCAKLAR[b.id].parcalar.map(p => p.cizim)];
  for (const k of b.kupler) for (const v of b.evler) liste.push(...cikanCizimi(neCikar(k.harf, v, b.id)));
  return [...new Set(liste)];
}
const cikanCizimi = (c: Cikan) => (c.tur === 'parca' ? [c.parca.cizim] : c.tur === 'nesne' ? [c.cizim] : []);

// --- Aranan hece ve yardım ---
/** Hoparlörün ve yardımın aradığı parça: çocuk küp tutuyorsa o küpünki, yoksa ilk eksik.
 *  eksik: parçası daha evden çıkmamış vagonlar. Boş vagonlar DEĞİL: yerdeki küplerde gemi önü arkaya konmuşsa ön boş durur ama aranan 'mi'dir. */
export function arananParca(b: Bolum, eksik: readonly Vagon[], tutulan?: string): Parca | undefined {
  const adaylar = OYUNCAKLAR[b.id].parcalar.filter(p => eksik.includes(p.vagon));
  return adaylar.find(p => p.harf === tutulan) ?? adaylar[0];
}
export const parcaHecesi = (p: Parca) => p.harf + p.unlu;
export const parcaSesi = (p: Parca) => acikHeceSesi(p.harf, p.unlu);
/** Kolayda aranan hece. Zorda sözcük, ikinci basışta heceleri (basis 1'den başlar). */
export function hoparlorSesleri(b: Bolum, eksik: readonly Vagon[], basis: number, tutulan?: string): string[] {
  const o = OYUNCAKLAR[b.id];
  if (b.seviye === 'zor') return basis % 2 ? [o.sozcuk] : o.parcalar.map(parcaSesi);
  const p = arananParca(b, eksik, tutulan);
  return p ? [parcaSesi(p)] : [o.sozcuk];
}
/** Yardım basamağı: 1 heceyi söyle, 2 doğru ev sallansın, 3 parçanın ucu görünsün. Doğru parça çıkınca sayı sıfırlanır. */
export type Yardim = { basamak: 0 | 1 | 2 | 3; sesler: string[]; evSallanir: boolean; ucGorunur: boolean };
export function yardim(yanlis: number, aranan: Parca): Yardim {
  const basamak = Math.max(0, Math.min(3, Math.floor(yanlis))) as Yardim['basamak'];
  return { basamak, sesler: basamak === 0 ? [] : basamak === 2 ? ['ev-ipucu'] : [parcaSesi(aranan)], evSallanir: basamak >= 2, ucGorunur: basamak >= 3 };
}
/** Sessizlikte: önce küp hoplar ve el yolu gösterir, sonra hece yeniden okunur. */
export const KUP_HOPLAR_MS = 5000;
export const TEKRAR_OKU_MS = 10000;
export const tekrarSesleri = (aranan: Parca) => ['hece-kulak-tekrar', parcaSesi(aranan)];
/** Yalnız ilk girişte (hece-evleri kaydındaki `tanitildi`). */
export const TANITIM_SESI = 'ev-kart';
export const OVGULER: readonly string[] = ['good', 'ev-dogru-1', 'bul-tek-bitti'];
export const ovgu = (n: number) => OVGULER[n % OVGULER.length];

// --- Kurulan trenin okunuşu ---
/** Yan yana hızlı okununca ya da yazılınca hoş olmayan ya da başka anlama gelen çiftler. Hepsinde bir nesne var:
 *  bunlarda nesnenin hecesi değil adı okunur ("de" + "Limon."), heceler de bitişik yazılmaz. */
export const AYRI_OKUNAN: ReadonlySet<string> = new Set(['keli', 'kuli', 'kuma', 'gidi', 'deli']);
export type Okunus = { sonuc: 'dogru' | 'ters' | 'melez'; oyuncak?: OyuncakId; sesler: string[]; bitisik: boolean };
/** Takılmış vagonlar soldan sağa. Doğruysa heceler ve sözcük, tersse tek nefeslik kayıt, değilse yalnız heceler. */
export function treniOku(dizi: readonly Cikan[]): Okunus {
  const parcalar = dizi.map(c => (c.tur === 'parca' ? c.parca : undefined));
  const o = parcalar[0] && OYUNCAKLAR[parcalar[0].oyuncak];
  if (o && dizi.length === o.parcalar.length && parcalar.every(p => p?.oyuncak === o.id)) {
    const cizimler = parcalar.map(p => p!.cizim), dogru = o.parcalar.map(p => p.cizim);
    if (cizimler.every((c, i) => c === dogru[i])) return { sonuc: 'dogru', oyuncak: o.id, sesler: [...dizi.map(c => c.heceSesi), o.sozcuk], bitisik: true };
    if (o.ters && cizimler.every((c, i) => c === dogru[dogru.length - 1 - i])) return { sonuc: 'ters', oyuncak: o.id, sesler: [o.ters], bitisik: true };
  }
  const ayri = dizi.some((c, i) => i > 0 && AYRI_OKUNAN.has(dizi[i - 1].hece + c.hece));
  return { sonuc: 'melez', sesler: dizi.map(c => (ayri && c.tur === 'nesne' ? c.adSesi : c.heceSesi)), bitisik: !ayri };
}

// --- Karışık Sokak: yanlışı yok, çocuk kendi melezini kurar ---
export const SOKAK_EVLERI: readonly string[] = ['a', 'e', 'i', 'u'];
export const SOKAK_ON: readonly string[] = ['k', 'g', 'f', 'd'];
export const SOKAK_ARKA: readonly string[] = ['l', 'm', 'd', 'r', 'v', 'z'];
export type HarfAcikMi = (harf: string) => boolean;
export const sokakKupleri = (acik: HarfAcikMi) => ({ on: SOKAK_ON.filter(acik), arka: SOKAK_ARKA.filter(acik) });
/** Vagondaki küpe dokununca sıradaki açık harf. */
export const siradakiHarf = (liste: readonly string[], harf: string) => liste[(liste.indexOf(harf) + 1) % liste.length] ?? harf;
export const ON_YARILAR = IKI_PARCALI.filter(p => p.vagon === 'on');
export const ARKA_YARILAR = IKI_PARCALI.filter(p => p.vagon === 'arka');
/** 6 ön × 6 arka yarının 36 birleşimi. Tek tek okundu, kaba söz yok; liste değişirse test durdurur. */
export const MELEZ_HECELER: readonly string[] = ON_YARILAR.flatMap(o => ARKA_YARILAR.map(a => parcaHecesi(o) + parcaHecesi(a)));

/** Zorda üç turda bir Zıpzıp melez ister (iki hece söylenir). Uymak zorunlu değil. Bütün oyuncak ve son melez istenmez. */
export function melezIstegi(tur: number, seviye: Seviye, acik: HarfAcikMi, sonMelez = '', rastgele = Math.random): readonly [Parca, Parca] | undefined {
  if (seviye !== 'zor' || tur % 3 !== 2) return;
  const cift = ON_YARILAR.filter(p => acik(p.harf)).flatMap(o => ARKA_YARILAR.filter(p => acik(p.harf)).map(a => [o, a] as const))
    .filter(([o, a]) => o.oyuncak !== a.oyuncak && melezAdi(parcaHecesi(o), parcaHecesi(a)) !== sonMelez);
  return cift[Math.floor(rastgele() * cift.length)];
}

// --- Konuk küp ---
export const KONUK_SIRASI: readonly string[] = ['n', 't', 's', 'y', 'c', 'ş', 'p', 'h', 'ç', 'j', 'b'];
/** Konuk harf bu kadar farklı hecesi okununca bitmiş sayılır. */
export const KONUK_HECE = 2;
export const konukBitti = (harf: string, heceler: readonly string[]) => new Set(heceler.filter(h => h[0] === harf)).size >= KONUK_HECE;
/** Bu turun konuğu: son konuktan sonraki, açık ve bitmemiş ilk harf; hepsi bittiyse açıklar sırayla döner. */
export function siradakiKonuk(heceler: readonly string[], acik: HarfAcikMi, sonKonuk?: string): string | undefined {
  const bas = sonKonuk ? KONUK_SIRASI.indexOf(sonKonuk) + 1 : 0;
  const sira = [...KONUK_SIRASI.slice(bas), ...KONUK_SIRASI.slice(0, bas)].filter(acik);
  return sira.find(h => !konukBitti(h, heceler)) ?? sira[0];
}
/** Konuk küpten çıkan: ilk hecesi tam bu hece olan ilk resimli sözcük (resimliSozcukler()), yoksa boş.
 *  Hece yalnız küp yutulunca okunur; tren okunurken okunmaz, trenin heceleriyle yan yana yazılmaz ("ke", "va" + "şe" ayıp söz olur). gorsel hazır adrestir, neCikar'daki gibi yol değildir. */
export type KonukSozcugu = Pick<HavuzSozcugu, 'ad' | 'gorsel' | 'ses' | 'heceler'>;
export function konukCikar(harf: string, unlu: string, sozcukler: readonly KonukSozcugu[]): { hece: string; sesler: string[]; nesne?: { ad: string; gorsel: string } } {
  const hece = harf + unlu, ses = acikHeceSesi(harf, unlu);
  const s = sozcukler.find(x => x.heceler[0] === hece);
  return s ? { hece, sesler: [ses, s.ses], nesne: { ad: s.ad, gorsel: s.gorsel } } : { hece, sesler: [ses] };
}

// --- Kayıt ---
/** dersKaydiniOku / dersKaydiniYaz ile kullanılır; yaş eki oradan gelir. */
export const KAYIT_ANAHTARI = 'minkino-hece-oyuncak-v1';
/** bolum: biten oyuncaklar; heceler: okunan konuk heceleri ("na"); sonMelez: "ke-ve" gibi, yoksa "". */
export type OyuncakKaydi = { bolum: string[]; heceler: string[]; sonMelez: string };
export const melezAdi = (on: string, arka: string) => on + '-' + arka;
/** Kayıttaki melezin iki parçası; tanınmıyorsa undefined. */
export function melezCoz(ad: string): readonly [Cikan, Cikan] | undefined {
  const [on, arka, ...fazla] = ad.split('-');
  if (fazla.length || on?.length !== 2 || arka?.length !== 2) return;
  if (!SOKAK_ON.includes(on[0]) || !SOKAK_ARKA.includes(arka[0]) || !SOKAK_EVLERI.includes(on[1]) || !SOKAK_EVLERI.includes(arka[1])) return;
  const cift = [neCikar(on[0], on[1], 'sokak'), neCikar(arka[0], arka[1], 'sokak')] as const;
  return cift.some(c => c.tur === 'bos') ? undefined : cift;
}
const KONUK_HECELERI = KONUK_SIRASI.flatMap(h => SOKAK_EVLERI.map(v => h + v));
/** Kayıt metnini temizler: bozuk ya da tanınmayan her şey atılır, sıra düzelir. */
export function kaydiCoz(metin: string | null | undefined): OyuncakKaydi {
  let ham: Partial<Record<keyof OyuncakKaydi, unknown>> | null = null;
  try { ham = JSON.parse(metin || 'null'); } catch { /* Okunamayan kayıtta baştan başlanır. */ }
  if (!ham || typeof ham !== 'object') ham = {};
  const { bolum: b, heceler: h, sonMelez: m } = ham;
  return {
    bolum: Array.isArray(b) ? OYUNCAK_SIRASI.filter(o => b.includes(o)) : [],
    heceler: Array.isArray(h) ? KONUK_HECELERI.filter(x => h.includes(x)) : [],
    sonMelez: typeof m === 'string' && melezCoz(m) ? m : '',
  };
}
export const bolumBitir = (k: OyuncakKaydi, id: OyuncakId): OyuncakKaydi => ({ ...k, bolum: OYUNCAK_SIRASI.filter(o => o === id || k.bolum.includes(o)) });
export const konukOkundu = (k: OyuncakKaydi, hece: string): OyuncakKaydi => ({ ...k, heceler: KONUK_HECELERI.filter(h => h === hece || k.heceler.includes(h)) });
/** Eski minkino-hece-evleri-v1 kaydının `biten` listesine katkı: biten oyuncakların ünsüzleri ve biten konuklar eklenir,
 *  eski ilerleme hiç silinmez. Veli özeti ve Ceren'in Sınıfı bu listeyi okur. */
export function bitenHarfler(eskiBiten: readonly string[], k: OyuncakKaydi): string[] {
  const yeni = new Set(eskiBiten);
  for (const o of OYUNCAK_SIRASI) if (k.bolum.includes(o)) for (const p of OYUNCAKLAR[o].parcalar) yeni.add(p.harf);
  for (const h of KONUK_SIRASI) if (konukBitti(h, k.heceler)) yeni.add(h);
  return UNSUZLER.filter(u => yeni.has(u));
}

// --- Kilit (tablo src/engine/erisim.ts'te: N, T, L, K ücretsiz) ---
const BELIRTEC: Readonly<Record<string, string>> = { 'ç': 'cc', 'ş': 'ss' };
export const harfKilidi = (harf: string) => 'alfabe/hece-evleri-' + (BELIRTEC[harf] ?? harf);
/** Harf açık mı. Önceden ücretsiz olan M'ye bu cihazda başlamış çocukta M açık kalır. kilitli: erisim.ts → kilitli. */
export const harfAcikMi = (kilitli: (id: string) => boolean, eski: { biten: readonly string[]; son: string }): HarfAcikMi =>
  harf => (harf === 'm' && (eski.biten.includes('m') || eski.son === 'm')) || !kilitli(harfKilidi(harf));
/** Bölümün ilk kapalı ünsüzü: erisimVarMi(harfKilidi(…)) bununla çağrılır. Yoksa bölüm açıktır. */
export const kapaliHarf = (b: Bolum, acik: HarfAcikMi) => [...new Set([...OYUNCAKLAR[b.id].parcalar.map(p => p.harf), ...b.kupler.map(k => k.harf)])].find(h => !acik(h));

/** Tur başında sokakta duran trenler: sıradaki oyuncak (kapalıysa kilit rozetiyle) ve kale bitince Karışık Sokak.
 *  Hepsi bitince son oynanandan sonraki gelir. */
export function turTrenleri(seviye: Seviye, k: OyuncakKaydi, acik: HarfAcikMi, sonOynanan?: string): { bolum: Bolum; kapali?: string; sokak: boolean } {
  const liste = BOLUMLER[seviye];
  const b = liste.find(x => !k.bolum.includes(x.id)) ?? liste[(liste.findIndex(x => x.id === sonOynanan) + 1) % liste.length];
  return { bolum: b, kapali: kapaliHarf(b, acik), sokak: k.bolum.includes('kale') };
}

// --- Çizimler ---
/** Yeni istenecek çizimler (assets/alfabe/hece-oyuncak/). */
export const YENI_CIZIMLER: readonly string[] = ['vagon', 'kup', 'zipzip-biner', 'zipzip-biner-guler'].map(a => CIZIM + a)
  .concat(OYUNCAK_SIRASI.flatMap(o => OYUNCAKLAR[o].parcalar.map(p => p.cizim)));
/** Her sahnede gereken hazır çizimler; evlerinki sahneCizimleri'nde. */
export const HAZIR_CIZIMLER: readonly string[] = ['alfabe/obur/goz-bebegi', 'matematik/dolmus/ip', 'matematik/dolmus/teker', 'matematik/dolmus/fon-2'];
/** Bölümde de sokakta da gerekenler: vagon, küp, Zıpzıp, hazır çizimler ve bu evlerin kapı kareleri. */
export const sahneCizimleri = (evler: readonly string[]): string[] => [...YENI_CIZIMLER.slice(0, 4), ...HAZIR_CIZIMLER,
  ...evler.map(evNo).flatMap(n => ['ev-' + n, 'kapi-' + n, 'kapi-' + n + '-yari', 'kapi-' + n + '-acik']).map(a => 'alfabe/hece-evleri/' + a)];
/** Karışık Sokak'ın açık küplerle isteyebileceği bütün çizimler (ücretsizde kuzu-on da gerekir): biri eksikse sokak açılmaz.
 *  Konuk resimleri uygulamada hazırdır, burada sayılmaz. */
export function sokakCizimleri(acik: HarfAcikMi): string[] {
  const { on, arka } = sokakKupleri(acik);
  return [...new Set([...sahneCizimleri(SOKAK_EVLERI), ...[...on, ...arka].flatMap(h => SOKAK_EVLERI.flatMap(v => cikanCizimi(neCikar(h, v, 'sokak'))))])];
}
