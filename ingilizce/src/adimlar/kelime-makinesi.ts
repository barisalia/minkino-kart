import { h } from '../../../src/ui/dom';
import type { Ifade } from '../icerik2';
import { gorselCiz } from '../gorsel';
import { cizim, dugme } from '../kit';
import { resim } from '../varlik';
import type { Yasam } from './ortak';
import './kelime-makinesi.css';

/** Sayılar dersinde çocuk sözleri dizdikçe kendi cümlesinin resimli pullarını basar. */
export function kelimeMakinesi(serit: HTMLElement, tekrar: () => void, ipucu: () => void) {
  const govde = h('div.ing-makine-govde', {}, cizim('oyun/kelime-makinesi/govde'), serit);
  const yuvalar = h('div.ing-makine-hucreler');
  const tepsi = h('div.ing-makine-tepsi', {}, cizim('oyun/tepsi'), yuvalar);
  const baslik = h('h2.ing-makine-baslik', {}, 'Kelime Makinesi');
  const kol = dugme('ing-makine-kol', 'Sıradaki kelime parçasını dinle', ipucu,
    h('span.ing-makine-kol-yuvasi'), h('span.ing-makine-kol-omzu', {}, h('i')));
  govde.append(baslik, kol);
  const siparis = dugme('ing-makine-siparis', 'Resme dokun ve cümleyi dinle', tekrar);
  const kok = h('div.ing-makine', {}, govde, tepsi, siparis);
  let pullar: HTMLElement[] = [];

  function hazirla(ifade: Ifade) {
    const adet = ifade.g.adet!;
    siparis.replaceChildren(gorselCiz(ifade.g));
    kol.disabled = false;
    pullar = [];
    yuvalar.replaceChildren();
    for (let i = 0; i < adet; i++) {
      const pul = h('span.ing-makine-pul', {}, cizim('kelime/' + ifade.g.k!));
      const yer = h('span.ing-makine-hucre', {}, pul);
      yer.style.left = (14.6 + (i % 4) * 23.4) + '%';
      yer.style.top = (i < 4 ? 27 : 73) + '%';
      yuvalar.append(yer);
      pullar.push(pul);
    }
    tepsi.setAttribute('aria-label', ifade.tr);
    kok.dataset.durum = 'bekliyor';
  }
  async function bas(y: Yasam) {
    kok.dataset.durum = 'basiyor';
    kol.disabled = true;
    const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const kutu = govde.getBoundingClientRect();
    const cikis = { x: kutu.x + kutu.width * .935, y:kutu.y + kutu.height * .69 };
    for (const pul of pullar) {
      if (!y.acik) return false;
      const hedef = pul.getBoundingClientRect();
      const x = cikis.x - hedef.x - hedef.width / 2, yy = cikis.y - hedef.y - hedef.height / 2;
      pul.classList.add('basildi');
      if (!sakin) {
        const anim = pul.animate([
          { transform: 'translate('+x+'px,'+yy+'px) scale(.4)', opacity: .4 },
          { transform: 'translate('+x*.46+'px,'+(yy*.5-hedef.height*.38)+'px) scale(.88)', opacity: 1, offset:.5 },
          { transform: 'none', opacity: 1 },
        ], { duration: 340, easing:'ease-out' });
        y.kapaninca(() => anim.cancel());
      }
      if (!(await y.dur(sakin ? 90 : 220))) return false;
    }
    if (!(await y.dur(160))) return false;
    kok.dataset.durum = 'hazir';
    return true;
  }
  return { kok, hazirla, bas, fon: resim('oyun/kelime-makinesi/atolye')! };
}

export const makineyeUygun = (f: Ifade) => !!f.g.k && !!f.g.adet && f.g.adet <= 8 && !!resim('kelime/' + f.g.k);
