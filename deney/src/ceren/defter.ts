// Ceren'in Deney Masası → Deney Defteri arayüzü (DOM'suz). Defteri İngilizce oturumu kuruyor (deney/src/defter/): her bitirilen
// masa deneyi deftere bir sayfa ekler. Sayfada deneyin adı, çıkartması, Ceren'in bilim cümlesi (yazı ve kayıt) ve kaç kez yapıldığı.
// Kayıt: localStorage 'minkino-ceren-masa-v1' = { "<deney>": <bitirme sayısı> } (main.ts yazar).
// İkinci hâller (batar-yüzer, buz, renkler) ayrı sayılır: 'minkino-ceren-masa-hal2-v1' aynı biçimde; her biri kendi sayfasını açar.
import sozlerEski from '../sozler.json';
import sozlerYeni from './sozler.json';
import { DENEY_ADI } from '../deney-mantik';
import { DENEY_SIRASI, IKINCI_HALLI, type MasaDeneyi } from './kurallar';

export const MASA_SON_SAYFA = 'minkino-ceren-son-sayfa-v1';
export const MASA_ANAHTARI = 'minkino-ceren-masa-v1';
export const MASA_HAL2_ANAHTARI = 'minkino-ceren-masa-hal2-v1';
/** Her deneyin sayfası: bilim cümlesinin kaydı (assets/deney/ses ya da assets/deney/ceren/ses) ve çıkartma çizimi (assets/deney/ceren). */
export const MASA_SAYFASI: Record<MasaDeneyi, { ses: string; cikartma: string }> = {
  'batar-yuzer': { ses: 'by-agir', cikartma: 'by-cikartma' },
  buz: { ses: 'bz-sonuc', cikartma: 'bz-cikartma' },
  renkler: { ses: 'rk-iki-renk', cikartma: 'rk-cikartma' },
  miknatis: { ses: 'mk-sonuc', cikartma: 'mk-cikartma' },
  golge: { ses: 'gl-neden', cikartma: 'gl-cikartma' },
  tohum: { ses: 'th-neden', cikartma: 'th-cikartma' },
  rampa: { ses: 'rp-sonuc', cikartma: 'rp-cikartma' },
  muzik: { ses: 'mz-sonuc', cikartma: 'mz-cikartma' },
};
/** İkinci hâllerin sayfası: kendi adı ve bilim cümlesi; çıkartma deneyin çıkartması. */
export const HAL2_SAYFASI: Partial<Record<MasaDeneyi, { ad: string; ses: string }>> = {
  'batar-yuzer': { ad: 'Önce tahmin et, sonra dene', ses: 'cm-by2-bilim' },
  buz: { ad: 'Buz yarışı: tuz ve ılık su', ses: 'cm-bz2-sonuc' },
  renkler: { ad: 'Üç bardak, bir sürpriz renk', ses: 'cm-rk2-sonuc' },
};
const metin = (id: string) => (sozlerEski as Record<string, string>)[id] ?? (sozlerYeni as Record<string, string>)[id] ?? '';
export type MasaSayfasi = { id: MasaDeneyi; hal: 1 | 2; ad: string; bilim: string; ses: string; cikartma: string; kez: number };
/** Deftere girecek masa sayfaları (bitirilenler, masa sırasıyla). ham: localStorage'daki MASA_ANAHTARI değeri. */
/** hal2Ham: MASA_HAL2_ANAHTARI değeri; verilirse ikinci hâl sayfası deneyin sayfasının hemen arkasına gelir. */
export function masaSayfalari(ham: string | null | undefined, hal2Ham?: string | null): MasaSayfasi[] {
  const coz = (h: string | null | undefined): Record<string, unknown> => { try { const k = JSON.parse(h ?? '{}'); return k && typeof k === 'object' ? k : {}; } catch { return {}; } };
  const k = coz(ham), k2 = coz(hal2Ham);
  const sayi = (o: Record<string, unknown>, id: string) => (Number.isSafeInteger(o[id]) && (o[id] as number) > 0 ? o[id] as number : 0);
  return DENEY_SIRASI.flatMap((id): MasaSayfasi[] => {
    const s: MasaSayfasi[] = [];
    if (sayi(k, id)) s.push({ id, hal: 1, ad: DENEY_ADI[id], bilim: metin(MASA_SAYFASI[id].ses), ses: MASA_SAYFASI[id].ses, cikartma: MASA_SAYFASI[id].cikartma, kez: sayi(k, id) });
    const h2 = HAL2_SAYFASI[id];
    if (h2 && IKINCI_HALLI.includes(id) && sayi(k2, id)) s.push({ id, hal: 2, ad: h2.ad, bilim: metin(h2.ses), ses: h2.ses, cikartma: MASA_SAYFASI[id].cikartma, kez: sayi(k2, id) });
    return s;
  });
}

// Eski kayıt biçiminde ilk sayaç tüm gelişler, ikinci bunların alt kümesi.
// Birinci sayfada sadece o şeklin kaç kez oynandığını gösterirken ayır.
// Ortak ilerleme bilgisi ve öneri sistemi toplam sayıyı kullanmaya devam eder.
export function gozlemSayisi(s:MasaSayfasi,hepsi:MasaSayfasi[]):number{
  const ikinci=s.hal===1?hepsi.find(x=>x.id===s.id&&x.hal===2)?.kez??0:0;
  return ikinci<s.kez?s.kez-ikinci:s.kez;
}
