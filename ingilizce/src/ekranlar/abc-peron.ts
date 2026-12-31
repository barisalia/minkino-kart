// Alphabet Train'in peronu (23 Aralık 2026): dört arkadaş treni bekler, yük sorusunda yüke bakar, yük konunca sevinir.
// Çizimler Barış'ın onayladığı dijital kitap pozlarıdır. Hangi pozun göründüğünü abc-peron.css ekranın hâlinden seçer.
import { h } from '../../../src/ui/dom';
import { resim } from '../varlik';
import './abc-peron.css';

const YOLCULAR = ['mino', 'kino', 'lokum', 'zipzip'] as const;
const HALLER = ['bekler', 'bakar', 'sevinir'] as const;

export interface Peron { kadro: HTMLElement; istasyon: HTMLElement | null; sevin(ms?: number): void; birak(): void }

export function peronKur(alan: HTMLElement): Peron {
  const cizim = (ad: string, sinif: string) => {
    const adres = resim(`abc/peron-${ad}`);
    return adres ? h(`img.${sinif}`, { src: adres, alt: '', draggable: 'false' }) : null;
  };
  const kadro = h('div.ing-peron-kadro', { 'aria-hidden': 'true' }, ...YOLCULAR.map((kim) => {
    const kutu = h('span.ing-peron-yolcu', {}, cizim('golge', 'ing-peron-golge'), h('span.ing-peron-govde', {}, ...HALLER.map((hal) => cizim(`${kim}-${hal}`, `ing-peron-${hal}`))));
    kutu.dataset.kim = kim;
    return kutu;
  }));
  let zaman = 0;
  return {
    kadro,
    istasyon: cizim('istasyon', 'ing-peron-istasyon'),
    sevin(ms = 1900) {
      clearTimeout(zaman);
      alan.classList.add('ing-peron-sevinc');
      zaman = window.setTimeout(() => alan.classList.remove('ing-peron-sevinc'), ms);
    },
    birak() { clearTimeout(zaman); },
  };
}
