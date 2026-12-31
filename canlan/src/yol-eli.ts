import elResmi from '../../assets/ortak/dugme/el.webp';
import { h } from '../../src/ui/dom';
import { ortakEl } from '../../src/ui/yol-eli';

/** Kâğıdın üstünde yolu çizen parmak: bütün ekranlardaki aynı el çizimi. */
export const elCizimi = () => h('img.cc-el-resim', { src: elResmi, alt: '', draggable: false });

/** Ekrana göre sıradaki doğru yer; listede ilk görünen kazanır. Kâğıt üstündeki yolu çizim ekranı kendi gösterir. */
const SIRA = [
  '.cc-muze-kapat',
  '.cc-oyna',
  '.yas-kart[data-yas="4"]',
  '.cc-resim:has(.cc-kart-yildiz[aria-label^="0 "])',
  '.cc-resim',
  '.cc-ciz[data-yeter] .cc-bitti.hazir',
  '.cc-boya-yeri',
  '.cc-canlandir',
  '.cc-sonuc-dugmeler .vurgu',
  '.cc-muze-hadi',
  '.cc-muze-cerceve:not(.bos)',
  '.yr-bitti .yr-devam',
  '.yr-sil.yr-bekliyor',
  '.yr-firla.yr-bekliyor',
  '.yr-yon.yr-oneri',
  '[data-tur="dokun"] .yr-hedef',
];

/** Gökyüzüm ve Yıldız Aynası: kendi ipuçlarının parlattığı yıldız, bitince sıradaki düğme */
const ATOLYE = ['.yr-bekliyor', '.ya-parla', '.gy-oneri', '.ya-ekran .ya-ileri'];

export const yolEli = (kok: HTMLElement) =>
  ortakEl(kok, {
    // Premium sayfası açıkken el çıkmaz
    sira: () => (kok.querySelector('.ab-perde') ? null : kok.querySelector('.gy-ekran,.gy-ag,.ya-ekran') ? ATOLYE : SIRA),
    tepkili: '.cc-kagit,.cc-sahne,.yr-gok',
  });
