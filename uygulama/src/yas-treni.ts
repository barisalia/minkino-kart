import { h } from '../../src/ui/dom';

// Yaş treni. Sabit yerleşim ve tekerler ayrı katmanlarda, pozlar aynı pati çizgisine oturur.
const trenCizimleri = import.meta.glob<string>('../../assets/uygulama/yas-treni/*.webp',
  { eager: true, query: '?url', import: 'default' });
function trenParcasi(ad: string, sinif: string) {
  return h(`img.${sinif}`, {
    src: trenCizimleri['../../assets/uygulama/yas-treni/' + ad + '.webp'],
    alt: '', draggable: 'false', decoding: 'async',
  });
}

/** Yaş düğmesi trende seçilen yolcuyu gösterir. */
export const yasDostu = (yas: number) => trenParcasi('p' + yas + '-0', 'ym-yas-dost');

export function yasTreni(kartlar: HTMLButtonElement[]) {
  const azalt = matchMedia('(prefers-reduced-motion: reduce)');
  const duman = [0, 1, 2].map(i => trenParcasi('duman-' + i, 'yt-buhar'));
  duman.forEach((r, i) => { r.hidden = i !== 0; });
  const pozlar = kartlar.map((kart, i) => {
    const yas = i + 2;
    kart.dataset.yas = String(yas);
    const kareler = Array.from({ length: 6 }, (_, j) => {
      const kare = trenParcasi('p' + yas + '-' + j, 'yt-poz');
      kare.hidden = j !== 0;
      kare.dataset.poz = String(j);
      return kare;
    });
    const dost = h('span.yt-dost', { 'aria-hidden': 'true' }, ...kareler);
    const govde = h('span.yt-govde', { 'aria-hidden': 'true' },
      dost, trenParcasi(i ? 'v' + yas : 'lokomotif', 'yt-panel'));
    if (i === 0) govde.append(h('span.yt-duman', {}, ...duman));
    kart.append(govde, trenParcasi('teker', 'yt-teker.yt-sol'), trenParcasi('teker', 'yt-teker.yt-sag'));
    if (i) kart.prepend(trenParcasi('bag', 'yt-bag'));
    return kareler;
  });
  const dizi = h('div.ym-yas-kartlar', {}, ...kartlar);
  const yol = h('div.yt-yol', {}, dizi);
  const sahne = h('div.yt-sahne', {}, trenParcasi('fon', 'yt-fon'), trenParcasi('dikey', 'yt-dikey'),
    trenParcasi('ray', 'yt-ray.yt-ilk'), trenParcasi('ray', 'yt-ray.yt-ikinci'), yol);
  const tekerler = [...sahne.querySelectorAll<HTMLElement>('.yt-teker')];
  const resimler = [...sahne.querySelectorAll('img')];
  const denetim = new AbortController();
  const { signal } = denetim;
  let secilen = -1, sira = 0, zaman = 0, bitis = 0, buhar = 0;
  let gelis: Animation[] = [];
  function poz(i: number, no: number) {
    pozlar[i].forEach((kare, j) => { kare.hidden = no !== j; });
  }
  function oynat(i: number, kareler: number[], bitti?: () => void) {
    let j = 0;
    function adim() {
      if (signal.aborted || azalt.matches) return;
      poz(i, kareler[j++]);
      if (j < kareler.length) zaman = window.setTimeout(adim, 90);
      else bitti?.();
    }
    adim();
  }
  function bekle() {
    if (signal.aborted || secilen >= 0 || azalt.matches || document.hidden) return;
    const i = sira++ % kartlar.length;
    oynat(i, [1, 2, 3, 2, 1, 0], () => { zaman = window.setTimeout(bekle, 1250); });
  }
  function hareket() {
    clearTimeout(zaman);
    clearInterval(buhar);
    if (secilen < 0) pozlar.forEach((_, i) => poz(i, 0));
    if (azalt.matches || document.hidden) {
      gelis.forEach(a => a.cancel());
      return;
    }
    let k = 0;
    buhar = window.setInterval(() => {
      k = (k + 1) % 9;
      duman.forEach((r, i) => { r.hidden = i !== Math.floor(k / 3); });
    }, 95);
    if (secilen < 0) zaman = window.setTimeout(bekle, 1430);
  }
  function gel() {
    if (!azalt.matches) {
      const ayar = { duration: 1290, easing: 'cubic-bezier(.16,.5,.23,1)' };
      gelis = [dizi.animate([{ transform: 'translateX(104vw)' }, { transform: 'translateX(0)' }], ayar),
        ...tekerler.map(t => t.animate([{ rotate: '6turn' }, { rotate: '0turn' }], ayar))];
    }
    hareket();
    azalt.addEventListener('change', hareket, { signal });
    document.addEventListener('visibilitychange', hareket, { signal });
    // Parmağın altında vagon kaçmasın, iptal edilen dokunuşta geliş sürsün.
    dizi.addEventListener('pointerdown', () => {
      gelis.forEach(a => { if (a.playState === 'running') a.pause(); });
    }, { signal });
    const sur = () => gelis.forEach(a => { if (a.playState === 'paused') a.play(); });
    window.addEventListener('pointerup', sur, { signal });
    window.addEventListener('pointercancel', sur, { signal });
  }
  function kalk(i: number, bitti: () => void) {
    secilen = i;
    clearTimeout(zaman);
    pozlar.forEach((_, j) => poz(j, 0));
    if (azalt.matches) { bitti(); return; }
    const kart = kartlar[i];
    kart.classList.add('yt-secildi');
    oynat(i, [4, 5, 3, 1, 0]);
    const ayar = { delay: 255, duration: 665, easing: 'cubic-bezier(.63,0,.86,.5)', fill: 'forwards' as const };
    yol.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-110vw)' }], ayar);
    for (const t of tekerler) t.animate([{ rotate: '0turn' }, { rotate: '-6turn' }], ayar);
    bitis = window.setTimeout(bitti, 930);
  }
  function kapat() {
    denetim.abort();
    clearTimeout(bitis);
    clearTimeout(zaman);
    clearInterval(buhar);
    gelis.forEach(a => a.cancel());
  }
  return { sahne, gel, kalk, kapat, hazir: () => Promise.all(resimler.map(r => r.decode())) };
}

