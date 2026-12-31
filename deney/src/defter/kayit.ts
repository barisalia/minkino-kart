/**
 * Deneyler · Deney Defteri (1.2 planı madde 9; yönetici 25 Kasım 2026) · kayıt ve sayfalar (DOM'suz).
 * Birim testi: tests/unit/deney-defter.test.ts.
 *
 * Her bitirilen parkur bölümü ve her deney deftere bir sayfa ekler. Sayfada Ceren'in bilim cümlesi ve çocuğun sonucu durur:
 * kaç yıldız, hangi yolu kurdu (yerleştirdiği parçalar). Parkur bölümü bitince parkur `parkurSayfasi(...)` çağırır
 * (Matematik/Deney oturumu bağlar); çağrı gelmemiş eski kayıtlarda bölüm yine sayfa olur (bir yıldız, yol boş).
 * Okunan öbür kayıtlar (yalnız okunur): minkino-parkur-v1 (biten bölümler), minkino-volkan-v1 (yapılan renkler).
 */
import PARKUR_SOZLERI from '../parkur/sozler.json';
import CATI_SOZLERI from '../parkur/cati-sozler.json';
import { TUM_IKINCI_HALLER, ikinciHalNo } from '../parkur/ikinci-hal';
import { TOPLAM_BOLUM, bolum } from '../parkur/bolumler';

export const DEFTER_ANAHTARI = 'minkino-deney-defter-v1';

export interface ParkurSonucu {
  bolum: number;
  yildiz: 1 | 2 | 3;
  /** çocuğun yerleştirdiği parçaların çizim adları (ör. 'parca-trambolin') */
  yerlesen: string[];
  /** bu kurulumda top kaç kez kaçtı (0 = ilk denemede) */
  deneme: number;
  /** bölümün sonunda çalan zil ('zil' ya da mega zincirde 'can'); yalnız `true` gizli zil sayılır (henüz yok) */
  zil: boolean | 'zil' | 'can';
}
export interface DefterKaydi { parkur: Record<number, ParkurSonucu> }

const sayi = (x: unknown, alt: number, ust: number, yoksa: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(alt, Math.min(ust, Math.round(x))) : yoksa);

export function defterCoz(ham: string | null | undefined): DefterKaydi {
  const k: DefterKaydi = { parkur: {} };
  let o: unknown;
  try { o = JSON.parse(ham ?? '{}'); } catch { return k; }
  const p = (o as { parkur?: Record<string, Partial<ParkurSonucu>> } | null)?.parkur;
  if (!p || typeof p !== 'object') return k;
  for (const [no, v] of Object.entries(p)) {
    const bolum = Number(no);
    if (!Number.isInteger(bolum) || bolum < 1 || bolum > 199 || !v || typeof v !== 'object') continue;
    k.parkur[bolum] = {
      bolum, yildiz: sayi(v.yildiz, 1, 3, 1) as 1 | 2 | 3,
      yerlesen: Array.isArray(v.yerlesen) ? v.yerlesen.filter((x): x is string => typeof x === 'string').slice(0, 12) : [],
      deneme: sayi(v.deneme, 0, 999, 0), zil: v.zil === true || v.zil === 'zil' || v.zil === 'can' ? v.zil : false,
    };
  }
  return k;
}

/** Bölüm sonucunu deftere işler: en iyi yıldız kalır; yol ve deneme o en iyi koşunun */
export function parkurSonucuEkle(k: DefterKaydi, s: ParkurSonucu): DefterKaydi {
  const eski = k.parkur[s.bolum];
  const yeni = !eski || s.yildiz >= eski.yildiz ? s : eski;
  return { parkur: { ...k.parkur, [s.bolum]: yeni } };
}

/** Parkurun bölüm sonu çağrısı (Matematik/Deney bağlar): sonucu cihaza yazar */
export function parkurSayfasi(s: ParkurSonucu): void {
  try { localStorage.setItem(DEFTER_ANAHTARI, JSON.stringify(parkurSonucuEkle(defterCoz(localStorage.getItem(DEFTER_ANAHTARI)), s))); } catch { /* kayıt kapalı */ }
}

// ---------------------------------------------------------------- sayfalar

export interface Sayfa {
  id: string;
  tur: 'parkur' | 'volkan' | 'masa' | 'pano' | 'volkan-renk' | 'macera';
  /** Volkan karışım sayfası: köpüğün boyası (Volkan'ın BOYA rengi) */
  boya?: string;
  baslik: string;
  /** sayfanın resmi (assets/deney/parkur/<resim>.webp) */
  resim: string;
  /** resim yoksa (Mutfak'ın tarif kartı gelmeden) bölümün yeni parçası */
  yedekResim?: string;
  bilim: { metin: string; ses: string };
  dolu: boolean;
  yildiz: 0 | 1 | 2 | 3;
  /** kurulan yol: yerleştirilen parçaların çizimleri */
  yol: string[];
  /** volkan: yapılan renkler */
  renkler: string[];
  /** Ceren'in Deney Masası: deney kaç kez yapıldı (her hâl ayrı sayılır) */
  kez?: number;
  /** Ceren'in Deney Masası: deneyin ikinci hâli (sayfası deneyin sayfasının hemen arkasında; çıkartmada sade iki nokta işareti) */
  hal?: 2;
}
/** Ceren'in Deney Masası'ndan gelen sayfa (deney/src/ceren/defter.ts → masaSayfalari) */
export interface MasaGirdisi { id: string; hal?: 1 | 2; ad: string; bilim: string; ses: string; cikartma: string; kez: number }

/** Parkurun sözleri: Oyun Odası, Mutfak, Bahçe (sozler.json) ve Çatı Katı (cati-sozler.json; c-bilim-19…24) */
const PARKUR_SOZ = { ...(PARKUR_SOZLERI as Record<string, string>), ...(CATI_SOZLERI as Record<string, string>) };
/**
 * Bölümler: Oyun Odası (1–6), Mutfak (7–12) ve Bahçe (13–18; Matematik/Deney oturumu, 25 Kasım). `resim` tarif kartı; Mutfak'ın tarif kartı
 * yoksa bölümün yeni parçası (`yedek`). Bilim cümlesi parkurun kendi sözüyse (c-bilim-N) o, değilse defterin (df-c-bilim-N).
 */
export const PARKUR_BOLUMLERI: readonly { no: number; ad: string; yedek?: string }[] = [
  { no: 1, ad: 'Trambolin' }, { no: 2, ad: 'Kaykay' }, { no: 3, ad: 'Yay ve pota' },
  { no: 4, ad: 'Su değirmeni' }, { no: 5, ad: 'Körük ve balon' }, { no: 6, ad: 'Mega zincir' },
  { no: 7, ad: 'Kesme tahtası', yedek: 'm-tahterevalli' }, { no: 8, ad: 'Pervane', yedek: 'm-davlumbaz-pervane' },
  { no: 9, ad: 'Süzgeç ve tahta', yedek: 'm-suzgec' }, { no: 10, ad: 'Tepsi ve pervane', yedek: 'm-tepsi' },
  { no: 11, ad: 'Tahta ve pervane', yedek: 'm-tahterevalli' }, { no: 12, ad: 'Mutfak zinciri', yedek: 'm-davlumbaz-pervane' },
  // Bahçe (13–18; Matematik/Deney oturumu, 25 Kasım): bilim cümleleri parkurun kendi sözleri (c-bilim-13…18)
  { no: 13, ad: 'Teleferik', yedek: 'b-teleferik-sepet' }, { no: 14, ad: 'Fıskiye', yedek: 'b-fiskiye' },
  { no: 15, ad: 'El arabası ve teleferik', yedek: 'b-el-arabasi' }, { no: 16, ad: 'Fıskiye ve teleferik', yedek: 'b-fiskiye' },
  { no: 17, ad: 'Sulama hunisi ve fıskiye', yedek: 'b-sulama-hunisi' }, { no: 18, ad: 'Bahçe zinciri', yedek: 'b-teleferik-sepet' },
];
/**
 * 18'den sonraki dünyalar (Çatı Katı 19–24, Türkçe oturumu kuruyor): adı, yeni parçası ve fonu parkurun kendi bölüm verisinden.
 * Bölüm `bolumler.ts`'e girdiği an defterde sayfası çıkar; bilim cümlesi parkurun c-bilim-N sözü.
 */
export function bolumListesi(): readonly { no: number; ad: string; yedek?: string }[] {
  const ek: { no: number; ad: string; yedek?: string }[] = [];
  for (let no = PARKUR_BOLUMLERI.length + 1; no <= TOPLAM_BOLUM; no++) {
    try {
      const b = bolum(no);
      if (b.no !== no) continue;
      ek.push({ no, ad: b.ad, yedek: b.parcalar.find((p) => p.yerlesir)?.cizim });
    } catch { /* bölüm henüz kurulmadı */ }
  }
  return [...PARKUR_BOLUMLERI, ...ek];
}
/** Bölümün fonunun adı (Mutfak, Bahçe, Çatı Katı: fon gelince sayfa boş da olsa görünür) */
export function bolumFonu(no: number): string | undefined {
  try { const b = bolum(no); return b.no === no ? b.fon : undefined; } catch { return undefined; }
}
/** Oyun Odası'nın ilk bölümü (Oyun Odası'nın son bölümü 6) */
export const ODA_SON = 6;
export const BILIM_1 = 'Trambolin esnedi, topu yukarı fırlattı!';
/** Mutfak bölümlerinin bilim cümleleri (parkurun kendi sözü gelirse o öncelikli) */
export const BILIM_MUTFAK: Readonly<Record<number, string>> = {
  7: 'Tahtanın bir ucu inince öbür ucu kalktı!',
  8: 'Pervanenin rüzgârı topu yukarı çekti!',
  9: 'Süzgeç topu tahtaya bıraktı, tahta devrildi!',
  10: 'Tepsi durdu ama top uçmaya devam etti!',
  11: 'Tahta topu indirdi, pervane onu yukarı çekti!',
  12: 'Mutfaktaki bütün zincir çalıştı!',
};
export function bilimCumlesi(no: number): { metin: string; ses: string } {
  const parkurun = PARKUR_SOZ[`c-bilim-${no}`];
  if (parkurun) return { metin: parkurun, ses: `c-bilim-${no}` };
  if (no === 1) return { metin: BILIM_1, ses: 'df-c-bilim-1' };
  return { metin: BILIM_MUTFAK[no] ?? '', ses: `df-c-bilim-${no}` };
}
export const VOLKAN_BILIM = { metin: 'Karbonat sirkeyle buluşunca köpük taştı!', ses: 'df-c-volkan' };

/**
 * Mucit Panosu (deney/src/pano; 26 Kasım 2026): biten her devre bir sayfa. Girdiler panonun kendi işlevinden
 * (devreler.ts → panoSayfaGirdileri). Resim: su devresinde su çarkı, ışık ve karışık devrede yanan ampul (assets/deney/pano).
 */
export type PanoTuru = 'su' | 'isik' | 'karisik';
export interface PanoGirdisi { id: string; ad: string; tur: PanoTuru; dolu: boolean }
export const PANO_BILIM: Record<PanoTuru, { metin: string; ses: string }> = {
  su: { metin: 'Su borudan aktı, çarkı döndürdü!', ses: 'df-c-pano-su' },
  isik: { metin: 'Kablo bağlanınca ampul yandı!', ses: 'df-c-pano-isik' },
  karisik: { metin: 'Dönen çark elektrik üretti, ampul yandı!', ses: 'df-c-pano-karisik' },
};
export const PANO_RESMI: Record<PanoTuru, string> = { su: 'su-carki', isik: 'ampul-yanik', karisik: 'ampul-yanik' };

export interface SayfaGirdisi {
  bitenBolumler: readonly number[];
  defter: DefterKaydi;
  /** minkino-volkan-v1: yapılan renkler (en eskiden yeniye) */
  volkanRenkleri: readonly string[];
  /** Volkan istasyonu oynanabiliyor mu (çizimleri geldi mi); değilse sayfası hiç görünmez */
  volkanVar: boolean;
  /** Mutfak bölümü oynanabiliyor mu (çizimleri geldi mi); yoksa bitmemiş Mutfak sayfası görünmez. Yoksa yalnız Oyun Odası */
  bolumVar?: (no: number) => boolean;
  /** Ceren'in Deney Masası'nda bitirilen deneyler (masa sırasıyla); her biri bir sayfa */
  masa?: readonly MasaGirdisi[];
  /** Mucit Panosu'nun devreleri (devre sırasıyla): bitenler sayfa, ardından sıradaki tek devre boş sayfa (merak için) */
  pano?: readonly PanoGirdisi[];
  /**
   * Köpüren Volkan'ın karışım sayfaları (deney/src/volkan/karisim.ts → volkanSayfaGirdileri): yapılan her karışım dolu,
   * ardından sıradaki ara renk boş. Genel Volkan sayfasının arkasında gelir.
   */
  volkanRenk?: readonly { id: string; renk: string; ad: string; bilim: string; ses: string; dolu: boolean; boya: string }[];
}

/** Defterin sayfaları: parkur bölümleri (bitenler dolu, kalanlar boş), Ceren'in Deney Masası deneyleri, Mucit Panosu devreleri, sonra Volkan */
export function sayfalar(g: SayfaGirdisi): Sayfa[] {
  const biten = new Set(g.bitenBolumler);
  const l: Sayfa[] = bolumListesi().filter(({ no }) => no <= ODA_SON || biten.has(no) || !!g.defter.parkur[no] || !!g.bolumVar?.(no)).map(({ no, ad, yedek }): Sayfa => {
    const s = g.defter.parkur[no];
    const dolu = biten.has(no) || !!s;
    return {
      id: `parkur-${no}`, tur: 'parkur', baslik: ad, resim: `tarif-${no}`, ...(yedek ? { yedekResim: yedek } : {}), bilim: bilimCumlesi(no), dolu,
      yildiz: dolu ? (s?.yildiz ?? 1) : 0, yol: dolu ? [...(s?.yerlesen ?? [])] : [], renkler: [],
    };
  }).flatMap((sayfa): Sayfa[] => {
    // ikinci hâl (Oyun Odası 1–6; Mutfak, Bahçe ve Çatı'nın seçili bölümleri): ilk hâl bitince açılır, kendi sayfası ilkinin arkasında
    const taban = Number(sayfa.id.slice('parkur-'.length));
    const ikinci = TUM_IKINCI_HALLER[taban];
    if (!ikinci) return [sayfa];
    const no = ikinciHalNo(taban), s = g.defter.parkur[no];
    const dolu = biten.has(no) || !!s;
    if (!sayfa.dolu && !dolu) return [sayfa];
    return [sayfa, {
      ...sayfa, id: `parkur-${no}`, baslik: `${sayfa.baslik}: ${ikinci.ad}`, dolu,
      yildiz: dolu ? (s?.yildiz ?? 1) : 0, yol: dolu ? [...(s?.yerlesen ?? [])] : [],
    } as Sayfa];
  });
  for (const m of g.masa ?? []) {
    // ikinci hâl kendi sayfası: kimliği deneyin kimliği + hâl (masa-buz-2)
    const ikinci = m.hal === 2;
    l.push({ id: ikinci ? `masa-${m.id}-2` : `masa-${m.id}`, tur: 'masa', baslik: m.ad, resim: m.cikartma, bilim: { metin: m.bilim, ses: m.ses }, dolu: true, yildiz: 0, yol: [], renkler: [], kez: m.kez, ...(ikinci ? { hal: 2 as const } : {}) });
  }
  const pano = g.pano ?? [];
  const siradaki = pano.find((x) => !x.dolu);
  for (const x of pano) {
    if (!x.dolu && x !== siradaki) continue;
    // sıradaki boş sayfa yalnız en az bir devre bittiyse (panoyu hiç açmamış çocuğa boş sayfa gösterilmez)
    if (!x.dolu && !pano.some((y) => y.dolu)) continue;
    l.push({ id: x.id, tur: 'pano', baslik: x.ad, resim: PANO_RESMI[x.tur], bilim: PANO_BILIM[x.tur], dolu: x.dolu, yildiz: 0, yol: [], renkler: [] });
  }
  if (g.volkanVar) {
    const renkler = [...new Set(g.volkanRenkleri)];
    l.push({ id: 'volkan', tur: 'volkan', baslik: 'Köpüren Renk Volkanı', resim: 'volkan', bilim: VOLKAN_BILIM, dolu: renkler.length > 0, yildiz: 0, yol: [], renkler });
  }
  // her karışım kendi sayfası (resim: Volkan'ın çıkartması, köpüğü o renge boyalı)
  for (const v of g.volkanRenk ?? []) {
    l.push({ id: v.id, tur: 'volkan-renk', baslik: v.ad, resim: 'cikartma', bilim: { metin: v.bilim, ses: v.ses }, dolu: v.dolu, yildiz: 0, yol: [], renkler: [], boya: v.boya });
  }
  return l;
}

/** Açılışta gösterilecek sayfa: en son dolan (yoksa ilk sayfa) */
export function acilisSayfasi(l: readonly Sayfa[]): number {
  let son = 0;
  l.forEach((s, i) => { if (s.dolu) son = i; });
  return son;
}
