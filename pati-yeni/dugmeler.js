// Düğme çizimleri: uygulamanın ortak canlı takımı (src/ui/ortak-dugme.ts).
import {CIZIM,ISARET} from '../src/ui/ortak-dugme';
import {canliDugmeleriBagla} from '../src/ui/canli-dugme';

canliDugmeleriBagla();
/** Yuvarlak düğmenin içi: gövde, kontur ve gölge çizimdedir. */
export const cizili=ad=>`<span class="ikon">${CIZIM[ad]}</span>`;
/** Düğmesiz işaret: yazılı düğmenin içi ve kart rozetleri. */
export const isaret=ad=>ISARET[ad];
