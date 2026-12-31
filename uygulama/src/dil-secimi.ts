import { cevir, dilSec, ingilizce, type Dil } from '../../src/dil';
import { h, svg } from '../../src/ui/dom';
import { ISARET } from '../../src/ui/ortak-dugme';

/** İlk girişte yaş seçmeden de bulunabilen dil düğmesi: seçili dil yeşil ve dünya küreli, öteki pembe. Satır başında küre varsa düğmede tekrarlanmaz (kure=false). */
export function dilDugmesi(kure = true) {
  const sec = (dil: Dil, ad: string) => {
    const secili = ingilizce() === (dil === 'en');
    return h(`button.od-genis${secili ? '' : '.od-pembe'}`, { type: 'button', lang: dil, 'aria-pressed': String(secili), onclick: () => dilSec(dil) },
      kure && secili && svg(ISARET.dil), h('span', {}, ad));
  };
  return h('div.ym-dil', { role: 'group', 'aria-label': cevir('Dil', 'Language'), translate: 'no' },
    sec('tr', 'Türkçe'), sec('en', 'English'));
}
