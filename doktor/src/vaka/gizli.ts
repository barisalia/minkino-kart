// Minik Doktor · iskeletli vakaların ortak gizli sürprizi (1.2 planı: her vakada bir gizli sürpriz). Yakın plandaki Kino'ya
// kısa sürede üç kez dokunan çocuk ödüllendirilir: Kino kendi çevresinde bir tur döner, yıldızlar saçılır, sonra hasta kendine
// özgü bir şakayla karşılık verir (vakanın `tepki`si). Yeni çizim gerekmez; görev değildir, kurcalayana kahkaha.
import { YAKIN } from './veri';
import type { Iskelet } from '../vaka-kit/iskelet';

export const GIZLI_PENCERE = 1500;
/** üç dokunuş GIZLI_PENCERE içinde mi */
export function gizliSay(anlar: readonly number[], an: number): { anlar: number[]; tetik: boolean } {
  const yeni = [...anlar.filter(t => an - t <= GIZLI_PENCERE), an];
  return yeni.length >= 3 ? { anlar: [], tetik: true } : { anlar: yeni, tetik: false };
}

/**
 * Kurar. `tepki`: hastanın karşılığı (turdan sonra). Kapalı aşamalar: giriş, çanta, kutlama ve son.
 * `hedef`: üç dokunuşun yapılacağı öğe (vakaya özgü tetik: Y6 şapka, Y8 Kuzu, Y10 çıngıraklı top); verilmezse yakın plandaki Kino.
 * Çocuk her vakada aynı numarayı ezberlemesin (yönetici, 25 Kasım).
 */
export function gizliKino(I: Iskelet, tepki: () => void, hedef?: () => HTMLElement | null, kapali: readonly string[] = ['giris', 'canta', 'kutlama', 'son']): { sayi: () => number } {
  let anlar: number[] = [], mesgul = false, sayi = 0;
  const k = YAKIN.kino;
  // kökte dinlenir: Kino'nun kendisi dokunmayı geçirir (pointer-events: none) ve iPad'de sahnenin dışına, alt paya kayabilir
  I.kok.addEventListener('pointerdown', e => {
    const h = hedef ? hedef() : I.kinoYakin;
    if (mesgul || !h || h.hidden || kapali.includes(I.asama()) || I.tutulan()) return;
    // ekrandaki öğenin kutusu (hiza 'ust' vakalarda şerit ve Kino alt paya kaydırılır; sahne koordinatı tutmaz)
    const r = h.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    const g = gizliSay(anlar, performance.now()); anlar = g.anlar;
    if (!g.tetik) return;
    mesgul = true; sayi++;
    h.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '-12deg', translate: '0 -40px', offset: 0.3 }, { rotate: '200deg', translate: '0 -70px', offset: 0.6 }, { rotate: '360deg', translate: '0 0' }], { duration: I.yas === '2-3' ? 900 : 800, easing: 'ease-in-out' });
    I.ses('e-vuu', 0.6, 1.3); setTimeout(() => I.ses('e-cin', 0.6, 1.4), 600);
    const m = { x: k.sol + k.g / 2, y: k.ust + k.y * 0.35 };
    I.parilti(m, 260); I.yildizSac(m, 7);
    setTimeout(() => { if (I.calisiyor()) { I.kinoTepki('sevin', 900, 26); tepki(); } mesgul = false; }, 950);
  }, { signal: I.iptal });
  return { sayi: () => sayi };
}
