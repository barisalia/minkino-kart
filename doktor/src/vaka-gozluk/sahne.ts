import { cevir } from '../../../src/dil/tercih';
import { bekleyenEl, salla } from '../../../matematik/src/bekleyen-el';
import { efekt, sesiUyandir, sesleriYukle, sus } from '../ses';
import { cevirUyarisi } from '../vaka-kit/cevir-uyarisi';
import { GERI_DUGMESI, YENIDEN_DUGMESI } from '../vaka-kit/dugme';
import '../vaka/vaka.css';
import './sahne.css';

const adresler = import.meta.glob<string>('../../../assets/doktor/gozluk/*.webp', {
  eager: true, query: '?url', import: 'default',
});
const kareler = ['basla', 'bulanik', 'cift', 'net'];
const renkler = ['turkuaz', 'mor', 'pembe'];

/** Oda geçişi sırasında dört ayrı sonuç ve kurtçuğun bütün pozları çözülür. */
export async function hazirla() {
  const resimler = new Map<string, HTMLImageElement>();
  await Promise.all(Object.entries(adresler).map(async ([yol, src]) => {
    const im = Object.assign(new Image(), { src, draggable: false, alt: '' });
    await im.decode();
    resimler.set(yol.split('/').pop()!.split('.')[0], im);
  }));
  return (kok: HTMLElement, don: () => void) => baslat(kok, don, resimler);
}

function baslat(kok: HTMLElement, don: () => void, resimler: Map<string, HTMLImageElement>) {
  const resim = (ad: string) => resimler.get(ad)!;
  const dugme = (sinif: string, ad: string) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = sinif;
    d.setAttribute('aria-label', ad);
    return d;
  };
  const geri = dugme('vk-geri', cevir('Geri', 'Back'));
  geri.innerHTML = GERI_DUGMESI;
  const tekrar = dugme('gz-tekrar', cevir('Yeniden dene', 'Try again'));
  tekrar.innerHTML = YENIDEN_DUGMESI;
  const sahne = document.createElement('div');
  sahne.className = 'gz-sahne';
  const kart = document.createElement('div');
  kart.className = 'gz-kart';
  const hedef = document.createElement('div');
  hedef.className = 'gz-hedef';
  const kurt = dugme('gz-kurt', cevir('Kurtçuğu güldür', 'Make the worm laugh'));
  const adlar = [cevir('Turkuaz gözlük', 'Turquoise glasses'), cevir('Mor gözlük', 'Purple glasses'), cevir('Pembe gözlük', 'Pink glasses')];
  const camlar = renkler.map((renk, i) => {
    const d = dugme('gz-cam', adlar[i]);
    d.dataset.cam = renk;
    d.style.left = (25 + 25 * i) + '%';
    d.append(resim(renk));
    return d;
  });
  const masa = document.createElement('div');
  masa.className = 'gz-masa';
  sahne.append(kart, masa, hedef, kurt, ...camlar);
  kok.replaceChildren(sahne, geri, tekrar);
  kok.dataset.oyun = 'gozluk';
  kok.dataset.durum = 'hazir';
  cevirUyarisi(kok);
  sus();
  void sesleriYukle(['e-tik', 'e-cin', 'e-hihi', 'e-pit']);
  let sira = 0, mesgul = false, kapali = false, saat = 0;
  let tutus: { id: number; x: number; y: number; dugme: HTMLButtonElement; tasindi: boolean } | undefined;
  const el = bekleyenEl(kok, () => !mesgul && !tutus && sira < 3 ? { nereden: camlar[sira], nereye: hedef } : null, 2200);
  function goster(adim: number) {
    sira = adim;
    kok.dataset.asama = kareler[adim];
    kart.replaceChildren(resim(kareler[adim]));
    camlar.forEach((d, i) => {
      d.hidden = adim === 3 || i === adim - 1;
      d.classList.toggle('gz-sirada', i === adim);
      d.disabled = adim === 3;
    });
    tekrar.hidden = kurt.hidden = true;
    el.yeniden();
  }
  function cikart() {
    mesgul = true;
    kurt.hidden = false;
    efekt('e-hihi', .65);
    let i = 0;
    function poz() {
      if (kapali) return;
      kurt.replaceChildren(resim('kurt-' + i));
      kurt.dataset.poz = String(i++);
      if (i < 4) saat = window.setTimeout(poz, 1000 / 12);
      else { mesgul = false; tekrar.hidden = false; }
    }
    poz();
  }
  function dene(i: number) {
    if (kapali || mesgul || sira === 3) return;
    if (i !== sira) {
      salla(camlar[i]);
      efekt('e-tik', .38);
      el.simdi();
      return;
    }
    mesgul = true;
    goster(i + 1);
    efekt(i === 2 ? 'e-cin' : 'e-pit', .6, 1 + i * .12);
    if (i === 2) saat = window.setTimeout(cikart, 660);
    else saat = window.setTimeout(() => { mesgul = false; }, 720);
  }
  function birak() {
    if (!tutus) return;
    const { id, dugme } = tutus;
    tutus = undefined;
    dugme.style.translate = '';
    dugme.classList.remove('gz-elde');
    if (dugme.hasPointerCapture(id)) dugme.releasePointerCapture(id);
  }
  camlar.forEach((d, i) => {
    d.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0 || kapali || tutus || mesgul) return;
      sesiUyandir();
      tutus = { id: e.pointerId, x: e.clientX, y: e.clientY, dugme: d, tasindi: false };
      d.setPointerCapture(e.pointerId);
    };
    d.onpointermove = e => {
      if (!tutus || e.pointerId !== tutus.id) return;
      const x = e.clientX - tutus.x, y = e.clientY - tutus.y;
      if (!tutus.tasindi && Math.hypot(x, y) < 9) return;
      tutus.tasindi = true;
      d.classList.add('gz-elde');
      d.style.translate = x + 'px ' + y + 'px';
    };
    d.onpointerup = e => {
      if (!tutus || e.pointerId !== tutus.id) return;
      const dokundu = !tutus.tasindi && Math.hypot(e.clientX - tutus.x, e.clientY - tutus.y) < 12;
      const r = hedef.getBoundingClientRect();
      const yakin = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      birak();
      if (yakin || dokundu) dene(i);
      else el.simdi();
    };
    d.onlostpointercapture = d.onpointercancel = (e: PointerEvent) => {
      if (tutus?.id === e.pointerId) birak();
    };
    d.onclick = e => { if (!e.detail && !tutus) dene(i); };
  });
  const iptal = new AbortController();
  window.addEventListener('resize', birak, { signal: iptal.signal });
  window.addEventListener('blur', birak, { signal: iptal.signal });
  kurt.onclick = () => { if (!mesgul && !kapali) cikart(); };
  tekrar.onclick = () => { if (!mesgul && !kapali) goster(0); };
  geri.onclick = () => {
    if (kapali) return;
    kapali = true;
    clearTimeout(saat);
    birak();
    el.kapat();
    iptal.abort();
    sus();
    don();
  };
  goster(0);
}
