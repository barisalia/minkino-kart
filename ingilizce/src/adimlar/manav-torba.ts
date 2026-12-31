import { h } from '../../../src/ui/dom';
import { cizim } from '../kit';

/** Aynı tezgâhta satıcı ve müşteri turlarının alışveriş torbası. */
export function manavTorbasi() {
  const torba = h('div.ing-manav-torba', { role: 'img', 'aria-label': 'Boş alışveriş torbası' });
  const ic = h('div.ing-manav-urunler');
  const alinan: string[] = [];
  torba.append(cizim('oyun/manav/torba-arka', 'ing-manav-kat')!, ic, cizim('oyun/manav/torba-on', 'ing-manav-kat')!);

  function koy(ad: string, kaynak: DOMRect, fark = { x: 0, y: 0 }) {
    const meyve = cizim('kelime/' + ad)!;
    ic.append(meyve);
    const son = meyve.getBoundingClientRect();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      meyve.animate([
        { transform: 'translate(' + (kaynak.x + fark.x - son.x) + 'px,' + (kaynak.y + fark.y - son.y) + 'px) scale(1.6)' },
        { transform: 'translate(0,-20px)' }, { transform: 'none' }
      ], { duration: 560, easing: 'ease-in-out' });
    }
    alinan.push(ad);
    torba.setAttribute('aria-label', 'Alışveriş torbası, ' + alinan.join(', '));
  }
  return { torba, koy };
}
