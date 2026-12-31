import { menuYasiOku } from '../../src/engine/menu-yas';
import { ESKI_SON, KAYIT_SURUMU, SIRALAR, adimiTasi, etkinSira, kalkanlariDus, surum2Tasi, type Kose, type Yol } from './tur-sirasi';
import { ekAcik } from './ek-turlar';
export type { Kose } from './tur-sirasi';
export const koseler: Kose[] = ['sayi', 'sekil', 'olcu', 'fener'];
export const adlar: Record<Kose, string> = {
  sayi: 'Sayı masası',
  sekil: 'Şekil evi',
  olcu: 'Ölçü tezgâhı',
  fener: 'Fener tiyatrosu',
};
export let minik = false;
export let dortYas = false;
let onek = '';
const yol = (): Yol => (minik ? 'minik' : dortYas ? 'dort' : 'bes');
/** Oyuncağın oynanan sırası: eski turlar ve çizimi, sesi tamam ek turlar (tur-sirasi.ts → etkinSira; ek-turlar.ts). */
const siralar = new Map<string, number[]>();
export const sira = (k: Kose, y: Yol = yol()) => {
  const a = y + k;
  if (!siralar.has(a)) siralar.set(a, etkinSira(y, k, ekAcik));
  return siralar.get(a)!;
};
/** Oyuncağın hatırasına kadar tur sayısı (yaşa göre). */
export const sonu = (k: Kose) => sira(k).length;
// Küçük masalarda miktar, ince motor yükü ve hatırlanacak adım sayısı ayrı ilerler; her tür en çok iki kez gelir.
export const turNumarasi = (k: Kose, adim: number) => sira(k)[Math.min(adim, sonu(k) - 1)];
export type Tur = {
  adim: number;
  yer: number;
  secimler: number[];
  hatira: boolean;
  boncukHazir?: boolean;
  tarif?: number;
  kuleTamam?: boolean;
  misketiGecti?: boolean;
  gezginBulunan?: number[];
  yaprakAdimi?: {tur:number; basilan:number; kendi:boolean};
  esSayimi?: {tur:number; sayilan:number[]};
  esAcikKarti?: {tur:number; kart:number};
  boyAtolyesi?: {tur:number; basladi:boolean; tahta:number};
  kasedekiler?: {tur:number; sol:number; sag:number};
  grafikMeyveleri?: {tur:number; dizilen:number[]};
  fenerMotifi?: {tur:number;secimler:number[]};
  cizim?: { satir: number; nokta: number };
  tekrar?: number;
  /** Uzun açıklayan övgüsü söylenmiş tur türleri (bu oynayışta; yeniden oynayışta sıfırlanır). */
  anlatilan?: string[];
  /** Hızlı Gözler turunun soru adetleri (akıllı tekrar öne almış olabilir) ve öne alınan zor sayılar; tur bitince silinir. */
  plan?: number[];
  planZor?: number[];
  /** Kayıt düzeni: yoksa eski 16 turluk kayıttır (tur-sirasi.ts → KAYIT_SURUMU). */
  surum?: number;
};
const bos = (): Tur => ({ adim: 0, yer: 0, secimler: [], hatira: false, surum: KAYIT_SURUMU });
/** Eski ya da sınırı aşan kaydı yeni sıraya taşır: oran korunur, yarım tur baştan açılır (ara hareketler başka işe aitti). */
function tasi(k: Kose, v: Tur, eskiSon: number): Tur {
  // Sürüm 1 (eski 16 turluk sıra): oran yalnız eski turların sırasına göre alınır, sonra o eski turun etkin sıradaki yerine
  // gidilir (sürüm 2 gibi). Ek turlar orana girmez: Astra'nın çizimleri geldikçe aynı kayıt başka tura kaymaz.
  const { adim, hatira } = v.surum === undefined
    ? (({ adim: a, hatira: h }) => surum2Tasi(yol(), k, a, h, sira(k)))(adimiTasi(v.adim, v.hatira === true, eskiSon, SIRALAR[yol()][k].length))
    : adimiTasi(v.adim, v.hatira, eskiSon, sonu(k));
  const yeni: Tur = { ...v, adim, hatira, yer: 0, secimler: [], surum: KAYIT_SURUMU };
  // Yarım turun ara bilgileri silinir (eski sürümlerin tekne/sipariş/araba/örüntü bayrakları da).
  for (const ara of ['tekne', 'siparis', 'araba', 'tarif', 'cizim', 'boncukHazir', 'oruntuGiris', 'plan', 'planZor']) delete (yeni as Record<string, unknown>)[ara];
  return yeni;
}

function oku(k: Kose): Tur {
  try {
    const v = JSON.parse(localStorage.getItem(onek + k) || 'null');
    if (
      v &&
      Number.isInteger(v.adim) &&
      v.adim >= 0 &&
      v.adim <= Math.max(ESKI_SON, sonu(k) + 2) &&
      Number.isInteger(v.yer) &&
      v.yer >= 0 &&
      v.yer <= 10 &&
      Array.isArray(v.secimler) &&
      // Üç ölçütlü sınıflama 18 seçim tutar (derinlik.ts).
      v.secimler.length <= 24 &&
      v.secimler.every((n: unknown) => Number.isInteger(n) && Number(n) >= 0 && Number(n) <= 10)
    ) {
      const { tangramlar, tangramFinal, ...ham } = v;
      // Sürüm 2 (ek turlardan önceki sıra): eski turlar aynı sırada, çocuk kaldığı turdan sürer; bitirmişse yeni turlara geçer.
      // Sürüm 3: 14 Aralık'ta kalkan turlar düşülür. Turların içi de değiştiği için ikisinde de yarım tur baştan açılır.
      if (ham.surum === 2 || ham.surum === 3) {
        const a = kalkanlariDus(yol(), k, ham.adim);
        const t2 = ham.surum === 2 ? surum2Tasi(yol(), k, a, ham.hatira === true, sira(k)) : { adim: Math.min(a, sonu(k)), hatira: ham.hatira === true };
        Object.assign(ham, { adim: t2.adim, hatira: t2.hatira, surum: KAYIT_SURUMU, yer: 0, secimler: [] });
        for (const ara of ['tarif', 'cizim', 'boncukHazir', 'plan', 'planZor', 'kasedekiler', 'grafikMeyveleri', 'fenerMotifi', 'boyAtolyesi', 'esSayimi', 'esAcikKarti', 'yaprakAdimi']) delete (ham as Record<string, unknown>)[ara];
      }
      const tur = ham.surum === KAYIT_SURUMU && ham.adim <= sonu(k) ? ham : tasi(k, ham, ham.surum === KAYIT_SURUMU ? ham.adim : ESKI_SON);
      const bulunan = tangramFinal === 'baykus' ? [0, 1, 2, 3, 4, 5, 6]
        : tur.gezginBulunan ?? tangramlar?.gezgin?.bulunan;
      return {
        ...tur,
        kasedekiler:k==='sayi'&&tur.kasedekiler?.tur===tur.adim&&
          [tur.kasedekiler.sol,tur.kasedekiler.sag].every(n=>Number.isInteger(n)&&n>=0&&n<=10)?tur.kasedekiler:undefined,
        grafikMeyveleri:k==='olcu'&&tur.grafikMeyveleri?.tur===tur.adim&&Array.isArray(tur.grafikMeyveleri.dizilen)?
          {tur:tur.adim,dizilen:[...new Set<number>(tur.grafikMeyveleri.dizilen.filter((n:unknown)=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<18))]}:undefined,
        fenerMotifi:k==='fener'&&tur.fenerMotifi?.tur===tur.adim&&Array.isArray(tur.fenerMotifi.secimler)&&
          tur.fenerMotifi.secimler.length<=6&&tur.fenerMotifi.secimler.every((n:unknown)=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<4)?
          {tur:tur.adim,secimler:tur.fenerMotifi.secimler}:undefined,
        boyAtolyesi:k==='olcu'&&tur.boyAtolyesi?.tur===tur.adim&&Number.isInteger(tur.boyAtolyesi.tahta)
          &&tur.boyAtolyesi.tahta>=0&&tur.boyAtolyesi.tahta<=6?
          {tur:tur.adim,basladi:tur.boyAtolyesi.basladi===true,tahta:tur.boyAtolyesi.tahta}:undefined,
        esSayimi:k==='fener'&&tur.esSayimi?.tur===tur.adim&&Array.isArray(tur.esSayimi.sayilan)?
          {tur:tur.adim,sayilan:[...new Set<number>(tur.esSayimi.sayilan.filter((n:unknown)=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<4))]}:undefined,
        esAcikKarti:k==='fener' && tur.esAcikKarti?.tur===tur.adim &&
          Number.isInteger(tur.esAcikKarti.kart) && tur.esAcikKarti.kart>=0 && tur.esAcikKarti.kart<8 ?
          {tur:tur.adim,kart:tur.esAcikKarti.kart}:undefined,
        yaprakAdimi:k==='olcu'&&tur.yaprakAdimi?.tur===tur.adim&&Number.isInteger(tur.yaprakAdimi.basilan)
          &&tur.yaprakAdimi.basilan>=0&&tur.yaprakAdimi.basilan<=6&&typeof tur.yaprakAdimi.kendi==='boolean'?tur.yaprakAdimi:undefined,
        gezginBulunan: k === 'sekil' && Array.isArray(bulunan)
          ? [...new Set<number>(bulunan.filter((i: number) => Number.isInteger(i) && i >= 0 && i <= 6))]
          : undefined,
        tarif: [0, 1, 2].includes(tur.tarif) ? tur.tarif : undefined,
        tekrar: Number.isSafeInteger(v.tekrar) && v.tekrar >= 0 ? v.tekrar % 60 : 0,
        anlatilan: Array.isArray(v.anlatilan) ? v.anlatilan.filter((x: unknown) => typeof x === 'string').slice(0, 20) : undefined,
        hatira: tur.hatira === true || tur.adim === sonu(k),
      };
    }
  } catch {}
  return bos();
}
export const durum = {} as Record<Kose, Tur>;
export function seviyeyiYukle() {
  const yas = menuYasiOku();
  minik = yas !== null && yas < 4;
  dortYas = yas === 4;
  const yeni = minik ? 'minkino-matematik-1-minik-' : dortYas ? 'minkino-matematik-1-dort-' : 'minkino-matematik-1-';
  if (onek !== yeni) {
    onek = yeni;
    for (const k of koseler) {
      durum[k] = oku(k);
      // Eski düzenden taşınan kayıt hemen yeni biçimde yazılır (bir sonraki açılış aynı yerden sürsün).
      try {
        const ham = localStorage.getItem(onek + k);
        const v = ham && JSON.parse(ham);
        if (v && (v.surum !== KAYIT_SURUMU || v.adim !== durum[k].adim)) kaydet(k);
      } catch {}
    }
  }
  // İlk yükseltmede eski tek yoldaki bitmiş turları, seçili yaşın yoluna aktar.
  // Ara hareketler farklı sorulara ait olabileceği için yeni tur baştan açılır.
  if (yas === null) return;
  try {
    const aktarim = 'minkino-matematik-1-yas-aktarildi';
    if (localStorage.getItem(aktarim)) return;
    if (minik || dortYas) {
      for (const k of koseler) {
        if (localStorage.getItem(onek + k)) continue;
        const eski = JSON.parse(localStorage.getItem('minkino-matematik-1-' + k) || 'null');
        const eskiSon = eski?.surum === KAYIT_SURUMU || eski?.surum === 3 ? sira(k, 'bes').length : eski?.surum === 2 ? etkinSira('bes', k, (n) => n < 100).length : ESKI_SON;
        if (!Number.isInteger(eski?.adim) || eski.adim < 0 || eski.adim > eskiSon) continue;
        durum[k] = { ...bos(), ...adimiTasi(eski.adim, eski.hatira === true, eskiSon, sonu(k)) };
        kaydet(k);
      }
    }
    localStorage.setItem(aktarim, '1');
  } catch {}

}
seviyeyiYukle();
export function kaydet(k: Kose) {
  try {
    localStorage.setItem(onek + k, JSON.stringify(durum[k]));
  } catch {}
}
export function sifirla(k: Kose) {
  durum[k] = { ...bos(), hatira: durum[k].hatira, tekrar: ((durum[k].tekrar ?? 0) + 1) % 60 };
  kaydet(k);
}
