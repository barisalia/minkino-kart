/**
 * Resim dersinin iki oyunu, saf mantık (DOM yok).
 * ÖZGÜR: her renk her yere, yanlış yok. AYNISINI YAP: örnek resmin bölge renklerini çocuk kendi bulur.
 */
import { ANA_BOYALAR, EN_COK_DAMLA, KARISIM_TABLOSU, karisimBul, renkBilgisi, type AnaBoya, type KarisimId } from './boya-karistir/renkler';

type Boya = AnaBoya[];
export type Renkler = Record<string, KarisimId>;

// ------------------------------------------------------------------ masa: kavanoz, kâse, çanak, fırça

export interface Masa {
  kase: Boya; karisti: boolean; firca: Boya; canaklar: Boya[];
  /** Kâğıda sürüldü: sıradaki kavanoz kâseyi baştan başlatır, eski boya yeni renge karışmaz. */
  taze: boolean;
  /** Dört çanak dolunca sıradaki karışım bunun yerine konur. */
  yer: number;
}
export const CANAK = 4;
export const bosMasa = (): Masa => ({ kase: [], karisti: false, firca: [], canaklar: [], taze: false, yer: 0 });

/** Kavanoz fırçayı hemen doldurur ve kâseye bir damla bırakır. Karıştırmak isteğe bağlıdır. */
export function masaOyna(m: Masa, eylem: string): 'bos' | 'degisti' {
  if (ANA_BOYALAR.includes(eylem as AnaBoya)) {
    if (m.taze || m.kase.length >= EN_COK_DAMLA) m.kase = [];
    m.taze = false; m.karisti = false;
    m.kase.push(eylem as AnaBoya);
    m.firca = [eylem as AnaBoya];
    return 'degisti';
  }
  if (eylem === 'karistir') {
    if (!m.kase.length) return 'bos';
    m.karisti = true; m.taze = false;
    m.firca = [...m.kase];
    const id = karisimBul(m.kase)!.id;
    if (new Set(m.kase).size > 1 && !m.canaklar.some(c => karisimBul(c)?.id === id)) {
      if (m.canaklar.length < CANAK) m.canaklar.push([...m.kase]);
      else { m.canaklar[m.yer] = [...m.kase]; m.yer = (m.yer + 1) % CANAK; }
    }
    return 'degisti';
  }
  if (eylem === 'yika') {
    if (!m.kase.length && !m.firca.length) return 'bos';
    m.kase = []; m.firca = []; m.karisti = m.taze = false;
    return 'degisti';
  }
  const c = /^canak([0-3])$/.exec(eylem), b = c && m.canaklar[+c[1]];
  if (!b) return 'bos';
  m.firca = [...b];
  return 'degisti';
}

/** Rengin en kısa tarifi. */
export function tarif(id: KarisimId): Boya {
  return Object.keys(KARISIM_TABLOSU).filter(k => KARISIM_TABLOSU[k].id === id)
    .map(k => k.split('+') as Boya).sort((a, b) => a.length - b.length)[0];
}
/** Aynısını Yap'ta üst üste yanılınca sıradaki tek adım; fırça hazırsa boş. */
export function tarifIpucu(m: Masa, hedef: KarisimId): string {
  if (karisimBul(m.firca)?.id === hedef) return '';
  const t = tarif(hedef);
  if (t.length === 1) return t[0];
  const i = m.canaklar.findIndex(c => karisimBul(c)?.id === hedef);
  if (i >= 0) return 'canak' + i;
  const kase = m.taze ? [] : m.kase;
  if (karisimBul(kase)?.id === hedef) return 'karistir';
  const kalan = [...t];
  for (const b of kase) { const n = kalan.indexOf(b); if (n < 0) return kase.length >= EN_COK_DAMLA ? t[0] : 'yika'; kalan.splice(n, 1); }
  return kalan[0];
}

// ------------------------------------------------------------------ kâğıtlar ve örnekler

export const CANLILAR = ['kelebek', 'bulut', 'kurbaga', 'salyangoz'] as const;
/** Özgür'de elden geçen kâğıtlar: ilki bomboş, parmakla çizilir. */
export const KAGITLAR = ['bos', 'cicek', 'kelebek', 'gok', 'kurbaga', 'cayir', 'salyangoz', 'golet', 'bulut'] as const;
export type KagitAdi = (typeof KAGITLAR)[number];
export type Canlanan = (typeof CANLILAR)[number];
export const canliMi = (ad: string): ad is Canlanan => CANLILAR.includes(ad as Canlanan);

/** Aynısını Yap'ın sırası; kolaydan zora. */
export const ORNEKLER = ['kelebek', 'cicek', 'bulut', 'gok', 'kurbaga', 'salyangoz', 'golet', 'cayir'] as const;
export type OrnekAdi = (typeof ORNEKLER)[number];

const kelebek = (ust: KarisimId, alt: KarisimId, govde: KarisimId): Renkler => ({ solUst: ust, ust, solAlt: alt, alt, govde });
const cicek = (tac: KarisimId, gobek: KarisimId, sol: KarisimId, sag: KarisimId, yaprak: KarisimId, yaprakSag = yaprak): Renkler =>
  ({ tac, gobek, goncaSol: sol, goncaSag: sag, sap: yaprak, yaprakSol: yaprak, yaprakSag });
const bulut = (ust: KarisimId, alt: KarisimId): Renkler => ({ ust, alt });
const gok = (...s: KarisimId[]): Renkler => Object.fromEntries(s.map((id, i) => ['serit' + (i + 1), id]));
const tepe = (gunes: KarisimId, golge: KarisimId): Renkler => ({ solGunes: gunes, sagGunes: gunes, solGolge: golge, sagGolge: golge });
const kurbaga = (sirt: KarisimId, bacak: KarisimId, karin: KarisimId): Renkler => ({ sirt, bacak, karin });
const salyangoz = (kabuk: KarisimId, iz: KarisimId, bas: KarisimId): Renkler => ({ kabuk, iz, bas });
const golet = (h: KarisimId[], yaprak: KarisimId, saz: KarisimId): Renkler => ({ halka1: h[0], halka2: h[1], halka3: h[2], halka4: h[3], yaprak, saz });
const cayir = (sol: KarisimId, sag: KarisimId, sap: KarisimId, cimen: KarisimId, benek?: KarisimId): Renkler =>
  ({ solSapka: sol, sagSapka: sag, solSap: sap, sagSap: sap, cimen, ...(benek && { solBenek: benek, sagBenek: benek }) });

/** [2-4 yaş, 5-6 yaş] × [ilk tur, ikinci tur]. Küçükte en çok iki damlalık renk vardır; adı geçmeyen yer örnekte beyazdır. */
const TABLO: Record<OrnekAdi, readonly (readonly [Renkler, Renkler])[]> = {
  kelebek: [[kelebek('kirmizi', 'sari', 'mavi'), kelebek('mavi', 'kirmizi', 'sari')],
    [kelebek('turuncu', 'sari', 'mor'), kelebek('gok_mavisi', 'pembe', 'mor')]],
  cicek: [[cicek('kirmizi', 'sari', 'kirmizi', 'kirmizi', 'yesil'), cicek('mor', 'sari', 'mor', 'mor', 'yesil')],
    [cicek('pembe', 'acik_turuncu', 'kirmizi', 'mor', 'yesil', 'fistik_yesili'), cicek('lila', 'sari', 'mor', 'koyu_turuncu', 'yesil', 'turkuaz')]],
  bulut: [[bulut('gok_mavisi', 'pembe'), bulut('pembe', 'limon')],
    [bulut('bulut_mavisi', 'buz_mavisi'), bulut('gul_pembesi', 'acik_pembe')]],
  gok: [[gok('kirmizi', 'turuncu', 'sari', 'yesil', 'mavi', 'mor'), gok('mor', 'mavi', 'yesil', 'sari', 'turuncu', 'kirmizi')],
    [{ ...gok('kirmizi', 'turuncu', 'sari', 'yesil', 'mavi', 'mor'), ...tepe('nane', 'yesil') },
      { ...gok('pembe', 'seftali', 'limon', 'nane', 'gok_mavisi', 'lila'), ...tepe('fistik_yesili', 'yesil') }]],
  kurbaga: [[kurbaga('yesil', 'yesil', 'limon'), kurbaga('gok_mavisi', 'gok_mavisi', 'sari')],
    [kurbaga('fistik_yesili', 'yesil', 'limon'), kurbaga('turkuaz', 'nane', 'gunes_sarisi')]],
  salyangoz: [[salyangoz('mor', 'sari', 'yesil'), salyangoz('kirmizi', 'turuncu', 'sari')],
    [salyangoz('erik_moru', 'lila', 'seftali'), salyangoz('turkuaz', 'limon', 'acik_turuncu')]],
  golet: [[golet(['mavi', 'gok_mavisi', 'mavi', 'gok_mavisi'], 'yesil', 'turuncu'), golet(['gok_mavisi', 'mavi', 'gok_mavisi', 'mavi'], 'yesil', 'mor')],
    [golet(['buz_mavisi', 'gok_mavisi', 'bulut_mavisi', 'mavi'], 'yesil', 'koyu_turuncu'), golet(['mavi', 'bulut_mavisi', 'gok_mavisi', 'buz_mavisi'], 'fistik_yesili', 'erik_moru')]],
  cayir: [[cayir('kirmizi', 'mor', 'limon', 'yesil'), cayir('turuncu', 'pembe', 'limon', 'yesil')],
    [cayir('kirmizi', 'koyu_turuncu', 'seftali', 'fistik_yesili', 'limon'), cayir('koyu_mor', 'erik_moru', 'acik_pembe', 'nane', 'sari')]],
};
export const ornekRenkleri = (ad: OrnekAdi, buyuk: boolean, tur: number): Renkler => TABLO[ad][+buyuk][tur % 2];

// ------------------------------------------------------------------ Aynısını Yap

export interface Ayni { sira: number; tur: number; biten: boolean[]; boya: Renkler; yer: string; hata: number }
export const bosAyni = (): Ayni => ({ sira: 0, tur: 0, biten: ORNEKLER.map(() => false), boya: {}, yer: '', hata: 0 });

/** Fırçayı bölgeye sürer. Yanlış renk kayda girmez: ekranda görünür, tepkiden sonra akıp silinir. */
export function ayniSur(a: Ayni, buyuk: boolean, yer: string, id: KarisimId): 'hazir' | 'yanlis' | 'dogru' | 'bitti' {
  const h = ornekRenkleri(ORNEKLER[a.sira], buyuk, a.tur);
  if (a.boya[yer]) return 'hazir';
  if (h[yer] !== id) {
    a.hata = a.yer === yer ? a.hata + 1 : 1;
    a.yer = yer;
    return 'yanlis';
  }
  a.boya[yer] = id; a.yer = ''; a.hata = 0;
  return Object.keys(h).every(k => a.boya[k]) ? 'bitti' : 'dogru';
}
/** Sıradaki bitmemiş örnek; hepsi bittiyse yeni renklerle baştan (true döner). */
export function ayniIlerle(a: Ayni): boolean {
  a.biten[a.sira] = true;
  a.boya = {}; a.yer = ''; a.hata = 0;
  const hepsi = a.biten.every(Boolean);
  if (hepsi) { a.tur++; a.biten = ORNEKLER.map(() => false); a.sira = 0; return true; }
  do a.sira = (a.sira + 1) % ORNEKLER.length; while (a.biten[a.sira]);
  return false;
}

// ------------------------------------------------------------------ kayıt

export interface IkiOyun { buyuk: boolean; masa: Masa; ozgur: { sayfa: number; boya: Record<string, Renkler>; serbest: string }; ayni: Ayni }
export const KAYIT = 'minkino-resim-iki-oyun-v1';
/** On iki bölümlük eski oyunun kaydı. Yalnız okunur, silinmez ve değiştirilmez. */
export const ESKI = 'minkino-resim-bolum-v1';
/** Eski dört kâğıtta (çiçek, gök, gölet, çayır) bitirilen iş, aynı resimlerin örneğini bitmiş sayar. */
const ESKI_KAGIT: readonly (readonly OrnekAdi[])[] = [['cicek', 'kelebek'], ['gok', 'bulut'], ['golet', 'kurbaga'], ['cayir', 'salyangoz']];

const nesne = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const renkler = (v: unknown): v is Renkler => nesne(v) && Object.values(v).every(id => !!renkBilgisi(id as KarisimId)?.hex);
const boya = (v: unknown): v is Boya => Array.isArray(v) && (!v.length || !!karisimBul(v as Boya));
const sayi = (v: unknown, son: number) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < son;

function eskiden(buyuk: boolean): IkiOyun {
  const k: IkiOyun = { buyuk, masa: bosMasa(), ozgur: { sayfa: 0, boya: {}, serbest: 'ilk' }, ayni: bosAyni() };
  try {
    const e = JSON.parse(localStorage.getItem(ESKI) ?? 'null');
    if (!nesne(e)) return k;
    if (typeof e.serbest === 'string') k.ozgur.serbest = e.serbest; // boş kâğıda çizdiği resim yerinde kalır
    if (Array.isArray(e.tamam)) ESKI_KAGIT.forEach((l, i) => { if ((e.tamam as unknown[])[i] === true) for (const ad of l) k.ayni.biten[ORNEKLER.indexOf(ad)] = true; });
    const a = k.ayni;
    if (a.biten.every(Boolean)) { a.tur = 1; a.biten = ORNEKLER.map(() => false); }
    a.sira = a.biten.indexOf(false);
  } catch { /* bozuk eski kayıt oyunu durdurmaz */ }
  return k;
}
export function oku(buyuk: boolean): IkiOyun {
  try {
    const k = JSON.parse(localStorage.getItem(KAYIT) ?? 'null') as IkiOyun | null;
    if (!k) return eskiden(buyuk);
    const { masa: m, ozgur: o, ayni: a } = k;
    if (![m.kase, m.firca, ...m.canaklar].every(boya) || m.canaklar.length > CANAK || !sayi(m.yer, CANAK)
      || !sayi(o.sayfa, KAGITLAR.length) || !nesne(o.boya) || !Object.values(o.boya).every(renkler) || typeof o.serbest !== 'string'
      || !sayi(a.sira, ORNEKLER.length) || !sayi(a.tur, 1e6) || a.biten.length !== ORNEKLER.length || a.biten[a.sira] || !renkler(a.boya) || !sayi(a.hata, 1e6))
      return eskiden(buyuk);
    if (k.buyuk !== buyuk) { k.buyuk = buyuk; Object.assign(a, { boya: {}, yer: '', hata: 0 }); } // örneğin renkleri yaşa göre değişir
    return k;
  } catch { return eskiden(buyuk); }
}
export function kaydet(k: IkiOyun) {
  try { localStorage.setItem(KAYIT, JSON.stringify(k)); } catch { /* Depolama kapalıyken oturum sürer. */ }
}
