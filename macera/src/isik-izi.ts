import YILDIZ_BOS from '../../assets/macera/salincak/yildiz-bos.webp?url';
import YILDIZ_DOLU from '../../assets/macera/salincak/yildiz-dolu.webp?url';
import PATI from '../../assets/macera/salincak/pati-izi.webp?url';
import { h } from '../../src/ui/dom';
import './isik-izi.css';

/** Her ışık kaynaktan gelir, yerinde boş bekler; çocuğun her cevabı yalnız bir ışığı doldurur. */
export function isikIzi(adet: number, ad: string, [bos, dolu]: readonly [string, string] = [YILDIZ_BOS, YILDIZ_DOLU]) {
  const resim = (src: string, sinif: string) => h(`img.${sinif}`, { src, alt: '', draggable: 'false' });
  const isiklar = Array.from({ length: adet }, () => h('i', {}, resim(bos, 'bos'), resim(dolu, 'dolu')));
  const el = h('div.mc-isik-izi', { role: 'img', 'aria-label': ad }, ...isiklar, h('img.mc-isik-pati', { src: PATI, alt: '' }));
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function goster(i: number, kaynak: HTMLElement) {
    const isik = isiklar[i];
    if (!isik) return;
    isik.classList.add('gorundu');
    if (sakin) return;
    const a = kaynak.getBoundingClientRect();
    const b = isik.getBoundingClientRect();
    isik.classList.add('uctu');
    isik.animate(
      [
        { transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px, ${a.y + a.height / 2 - b.y - b.height / 2}px) scale(.6)` },
        { transform: 'translate(0,0) scale(1.18)', offset: 0.85 },
        { transform: 'translate(0,0) scale(1)' },
      ],
      { duration: 450, easing: 'ease-out' },
    ).onfinish = () => isik.classList.remove('uctu');
  }
  function yanit(sayi: number) {
    el.dataset.yanit = String(sayi);
    const b = isiklar[sayi - 1];
    if (b) {
      b.classList.add('tam');
      if (!sakin) b.animate([{ scale: '1' }, { scale: '1.3' }, { scale: '1' }], { duration: 280 });
    } else if (!sakin) el.animate([{ transform: 'none' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], { duration: 310 });
  }
  return { el, goster, yanit };
}
