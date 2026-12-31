/** Uygulamanın ortak çizilmiş düğmeleri (assets/ortak/dugme): kutu, gölge ve simge çizimin kendisinde. */
import ev from '../../assets/ortak/dugme/ev.webp?url';
import album from '../../assets/ortak/dugme/album.webp?url';
import geri from '../../assets/ortak/dugme/geri.webp?url';
import geriAl from '../../assets/ortak/dugme/geri-al.webp?url';
import kamera from '../../assets/ortak/dugme/kamera.webp?url';
import nota from '../../assets/ortak/dugme/nota.webp?url';
import oynat from '../../assets/ortak/dugme/oynat.webp?url';
import yenidenDene from '../../assets/ortak/dugme/yeniden-dene.webp?url';
import yenidenDinle from '../../assets/ortak/dugme/yeniden-dinle.webp?url';
import { efekt } from '../../src/audio/efekt';
import { h } from '../../src/ui/dom';
import G from '../../content/giysin.json';
import type { Mevsim } from './model';
import { resim } from './resimler';

const CIZIM = { ev, album, geri, geriAl, kamera, nota, oynat, yenidenDene, yenidenDinle };
export type DugmeCizimi = keyof typeof CIZIM;

export const dugmeResmi = (ad: DugmeCizimi) => h('img', { src: CIZIM[ad], alt: '', draggable: 'false' });

/** Köşedeki çizilmiş düğme (geri, ev) */
export function cizimDugme(ad: DugmeCizimi, etiket: string, tik: () => void): HTMLButtonElement {
  const b = h('button.gy-cizim-dugme', { type: 'button', 'aria-label': etiket }, dugmeResmi(ad));
  b.addEventListener('click', () => {
    efekt.dokunma();
    tik();
  });
  return b;
}

/** Mevsimin ağacı yuvarlak pencerede: okuma bilmeyen çocuk sıradaki mevsimi resimden tanır */
export const mevsimAgaci = (m: Mevsim) =>
  h('span.gy-son-agac', {}, h('img', { src: resim(`pencere-${m}-on`), alt: '', draggable: 'false' }));

export const mevsimAdi = (m: Mevsim): string => G.yazi[m];

/** Son ekranda ilk gösterilirken boş kalmasınlar diye önceden yüklenir. */
export function dugmeleriYukle(m?: Mevsim): void {
  for (const src of [...Object.values(CIZIM), ...(m ? [resim(`pencere-${m}-on`)] : [])]) new Image().src = src;
}
