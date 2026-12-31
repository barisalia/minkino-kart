/**
 * Yeni açılan sayfanın düğmeleri bu kadar ms dokunuş almaz: karta çift dokunan çocuğun ikinci dokunuşu sayfayı hemen
 * kapatmasın, satın almayı başlatmasın. Test modunda da kısalmaz (gerçek süre).
 */
export const DOKUNUS_KORUMASI_MS = 700;
/** Çocuk durmadan dokunuyorsa sayfa, dokunuşlar bu kadar kesilince açılır (ms) */
const DURMA_MS = 400;
/** Koruma en çok bu kadar sürer (ms): büyük bekletilmez */
const KORUMA_EN_COK_MS = 3000;

/**
 * Yeni açılan sayfayı (`el`, sınıfı "yeni": düğmeleri dokunuş almaz) koruma süresince kapalı tutar. Süre içinde gelen her
 * dokunuş korumayı biraz uzatır: karta tak tak basmayı sürdüren çocuk altına gelen satın alma düğmesine basmış olmaz.
 */
export function dokunusKorumasi(el: HTMLElement): void {
  const basla = performance.now();
  let bitis = basla + DOKUNUS_KORUMASI_MS;
  const uzat = () => (bitis = Math.min(basla + KORUMA_EN_COK_MS, Math.max(bitis, performance.now() + DURMA_MS)));
  const bak = () => {
    const kalan = bitis - performance.now();
    if (kalan > 0) return void window.setTimeout(bak, kalan);
    el.removeEventListener('pointerdown', uzat);
    el.classList.remove('yeni');
  };
  el.addEventListener('pointerdown', uzat);
  window.setTimeout(bak, DOKUNUS_KORUMASI_MS);
}

/** Kilitli karta art arda dokunan çocuk aynı cümleyi dinlemez: en çok bu aralıkla bir söylenir (ms) */
export const KILIT_SES_ARALIGI = 20_000;

/** Cümle şimdi söylensin mi (saf; birim testi için) */
export function kilitSesiSoylensinMi(simdi: number, son: number, aralik = KILIT_SES_ARALIGI): boolean {
  return simdi - son >= aralik;
}
