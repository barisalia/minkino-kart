import { h, sure } from '../ui/dom';
import { kartCanlandir } from '../ui/kart';
import { azHareket } from '../ui/hareket';
import type { Soru } from '../engine/types';
import './bil-bakalim.css';

const resimler = import.meta.glob<string>('../../assets/bil-bakalim/*.webp', {
  query: '?url', import: 'default', eager: true,
});
export function resim(ad: string) {
  return resimler['../../assets/bil-bakalim/' + ad + '.webp'];
}

// Kartın kimliğine bağlı kal. Eşleme gölgelerini, sayı gruplarını ve boy farklarını koru.
export function kartResmi(el: HTMLElement) {
  const img = el.querySelector<HTMLImageElement>('.kart-ic > img.kart-resim');
  const ad = el.dataset.kart;
  if (!img || !ad || !el.classList.contains('bicim-normal') || el.classList.contains('olcekli')) return;
  if (['kedi', 'elma', 'araba', 'kus', 'fil', 'kaplumbaga'].includes(ad)) img.src = resim(ad);
}

export function kinoKur() {
  const el = h('div.bil-kino', { 'aria-hidden': 'true' });
  const poz = h('img', { src: resim('soru'), alt: '', draggable: 'false' });
  el.append(poz);
  // İlk dokunuştan önce tur boyunca kullanılacak tepkileri bir kez hazırla.
  for (const ad of ['dogru', 'yanlis', 'tekrar', 'evet', 'kus-uc', 'fil-uc']) {
    const im = new Image();
    im.src = resim(ad);
  }
  let saat = 0;
  let geriAl: (() => void) | undefined;
  let ucus = false;
  function sifirla() {
    clearTimeout(saat);
    geriAl?.();
    geriAl = undefined;
    poz.src = resim('soru');
  }
  function tepki(ad: 'dogru' | 'yanlis', hedef: HTMLElement | null, ms: number) {
    sifirla();
    poz.src = resim(ad);
    if (hedef) {
      const kart = hedef.dataset.kart;
      const img = hedef.querySelector<HTMLImageElement>('.kart-ic > img.kart-resim');
      const ozel = ucus && (ad === 'dogru' ? kart === 'kus' : kart === 'fil');
      const once = img?.src;
      hedef.classList.add('bil-' + ad);
      if (ozel && img) img.src = resim(kart + '-uc');
      else {
        kartCanlandir(hedef, ad === 'dogru' ? 2 : 1);
        if (img && !azHareket()) img.animate(
          [{ translate: '0 0' }, { translate: '0 -6%' }, { translate: '0 0' }],
          { duration: 340, easing: 'ease-out' },
        );
      }
      geriAl = () => {
        hedef.classList.remove('bil-' + ad);
        if (ozel && img && once) img.src = once;
      };
    }
    if (ms) saat = window.setTimeout(sifirla, sure(ms));
  }
  return {
    el, sifirla, tepki,
    hazirla(s: Soru) {
      sifirla();
      ucus = s.tip === 'BUL' && s.kartlar.includes('kus') && /uçar|can fly|flies/i.test(s.soru_metni);
    },
    patiNoktasi() {
      const r = poz.getBoundingClientRect();
      return { x: r.left + r.width * .78, y: r.top + r.height * .75 };
    },
  };
}

export function metniSigdir(balon: HTMLElement, yazi: HTMLElement) {
  const sigdir = () => {
    if (!yazi.isConnected || !balon.clientHeight) return;
    yazi.style.fontSize = '';
    let px = parseFloat(getComputedStyle(yazi).fontSize);
    const sinir = balon.clientHeight * .78;
    while (px > 13 && (yazi.scrollHeight > sinir || yazi.scrollWidth > yazi.clientWidth + 1)) {
      px -= 1;
      yazi.style.fontSize = px + 'px';
    }
  };
  const ro = new ResizeObserver(sigdir);
  ro.observe(balon);
  void document.fonts.ready.then(sigdir);
  sigdir();
  return () => ro.disconnect();
}
