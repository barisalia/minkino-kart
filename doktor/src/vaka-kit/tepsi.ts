import { SERIT_YUVALARI } from '../vaka/veri';
import './tepsi.css';

// Tepsinin gövdesi, sapı, mandalları ve bölmeleri tek çizimdir (Astra, 24 Aralık). Her göz sayısının kendi çizimi var; Pamuk Kuzu ile
// Çıngırak'ta turuncu dikişli sepet, Çıngırak'ın yakınında onun dar hâli. Çizim 2 kat ölçektedir: 3000 × 560 → 1500 × 280 sahne pikseli.
const GOVDELER = Object.fromEntries(Object.entries(import.meta.glob<string>('../../../assets/doktor/tepsi/*.webp', { eager: true, query: '?url', import: 'default' }))
  .map(([yol, adres]) => [yol.slice(yol.lastIndexOf('/') + 1, -5), adres]));
export type TepsiTuru = 'tepsi' | 'sepet' | 'sepet-dar';
/** sepetle gelen hastalar */
export const tepsiTuru = (oyun: string): TepsiTuru => oyun === 'kuzu' || oyun === 'cingirak' ? 'sepet' : 'tepsi';

// Siluet için ayrıca resim çizilmez. Aletin gerçek şeffaf kenarı, açısı ve
// yerleşimi kullanılır. Böylece örneğin bardak beze dönüşünce kalıp da değişir.
function kalip(kap: HTMLElement, alet?: HTMLElement) {
  const resim = alet instanceof HTMLImageElement ? alet : alet?.querySelector('img');
  if (!alet || !resim?.src || kap.dataset.kaynak === resim.src) return;
  kap.dataset.kaynak = resim.src;
  const iz = document.createElement('span');
  iz.className = 'dr-iz';
  iz.style.width = alet.style.width;
  iz.style.height = alet.style.height;
  const ic = document.createElement('span');
  if (alet !== resim && resim.style.left) {
    const { left, top, width, height, transformOrigin, transform, rotate } = resim.style;
    Object.assign(ic.style, { left, top, width, height, transformOrigin, transform, rotate });
  }
  // düğmenin dört deliği kapalı sayılır; yoksa pembe hat deliklerin içinde de görünür
  const delik = /dugme-goz/.test(resim.src) ? ', radial-gradient(circle closest-side, #000 48%, transparent 49%)' : '';
  ic.style.maskImage = 'url(' + JSON.stringify(resim.src) + ')' + delik;
  iz.append(ic);
  kap.replaceChildren(iz);
}

export function tepsiyiKur(serit: HTMLElement, adet = 4, tur: TepsiTuru = 'tepsi') {
  if (!adet) return;
  const govde = document.createElement('div');
  govde.className = 'dr-tepsi';
  govde.setAttribute('aria-hidden', 'true');
  const cizim = document.createElement('img');
  cizim.className = 'dr-govde'; cizim.alt = ''; cizim.draggable = false; cizim.decoding = 'sync';
  cizim.src = GOVDELER[tur === 'sepet-dar' ? tur : tur + '-' + Math.max(2, adet)];
  govde.append(cizim);
  const bolmeler = SERIT_YUVALARI.slice(0, adet).map(([x]) => {
    const kap = document.createElement('i');
    kap.style.left = (x - 160) + 'px';
    govde.append(kap);
    return kap;
  });
  serit.prepend(govde);
  const dok = serit.classList.contains('vk-dok');
  const dugmeler = [...serit.querySelectorAll<HTMLElement>(dok ? ':scope > .vk-dok-aleti' : ':scope > .vk-yuva-aleti')];
  const gruplar = bolmeler.map(() => [] as HTMLElement[]);
  for (const d of dugmeler) {
    const en = parseFloat(d.style.width), boy = parseFloat(d.style.height);
    const x = parseFloat(d.style.left) + en / 2;
    const i = SERIT_YUVALARI.findIndex(([u]) => Math.abs(u - x) < 2);
    if (!gruplar[i]) continue;
    gruplar[i].push(d);
    if (!dok) continue;
    d.style.setProperty('--dok-en', Math.max(0, (332 - en) / 2) + 'px');
    d.style.setProperty('--dok-boy', Math.max(0, (208 - boy) / 2) + 'px');
  }
  const guncelle = () => gruplar.forEach((grup, i) => {
    const secim = grup.find(d => d.classList.contains('vk-soru-secenek'));
    const acik = secim ?? grup.find(d => !d.hidden && !d.matches('.vk-dok-sakli,.vk-dok-paylas,.us-kullanildi'));
    // Kit biten aleti soluk olarak yerinde bırakır. Aynı yuvaya sonradan
    // kaşık veya torba geldiyse altta eski aletin kalıbı görünmemeli.
    // Özel şeritte (Bulut/Mila) gizlenen alet tamamen ayrılır. Örneğin buz
    // torbası komodine gidince son kalıbı koru, eski bardağa geri dönme.
    const iz = acik ?? (serit.classList.contains('vk-dok-kendi') ? undefined :
      grup.find(d => !d.matches('.vk-dok-sakli,.vk-dok-paylas')));
    kalip(bolmeler[i], iz);
    if (!dok) return;
    bolmeler[i].classList.toggle('dr-oncelik', !secim && !!acik?.matches('.vk-sirada.dr-tercih'));
    const durum = acik?.matches('.vk-kalkti') ? 'elde' : secim ? 'secim' :
      acik?.matches('.vk-sirada') ? 'hazir' : acik ? 'bekle' :
      grup.some(d => d.dataset.bitti || d.classList.contains('us-kullanildi')) ? 'bitti' : 'sonra';
    if (bolmeler[i].dataset.hal !== durum) bolmeler[i].dataset.hal = durum;
  });
  guncelle();
  const izle = new MutationObserver(guncelle);
  for (const d of dugmeler) izle.observe(d, { attributes: true, subtree: true, attributeFilter: ['hidden', 'class', 'data-bitti', 'src'] });
}

function merkez(k: DOMRect) {
  return { x: k.left + k.width / 2, y: k.top + k.height / 2 };
}

/** Çantayı açınca ister eşyayı tutup kalıbına bırak, ister tek dokunuşla
 * yerleştir. Hastayı seçmek hemen devam eder, hiçbir eşleme zorunlu değil.
 * Kaynak sırası görünümde karışsa da hedeften gelen dizin değişmez. */
export function cantayiTepsiyeBagla(serit: HTMLElement, kaynaklar: HTMLElement[], yildiz: HTMLElement,
  baslat: () => void, sure: (ms: number) => number, signal: AbortSignal, yerlesti: (i: number) => boolean) {
  const hub = serit.closest<HTMLElement>('.vk-hub')!;
  const aletler = Array.from(serit.querySelectorAll<HTMLElement>(':scope > .vk-yuva-aleti'));
  const odulYeri = aletler.indexOf(yildiz);
  aletler.splice(odulYeri, 1);
  const gozler = [...serit.querySelectorAll<HTMLElement>('.dr-tepsi i')];
  const sayi = Math.min(gozler.length, kaynaklar.length, aletler.length);
  const odulPaylasiliyor = sayi > odulYeri;
  const sakin = matchMedia('(prefers-reduced-motion: reduce)');
  const dolu = new Set<number>();
  let acik = false;
  type Tutus = { i: number; id: number; x: number; y: number; hedef: ReturnType<typeof merkez>; oran: number; suruklendi: boolean };
  let tutus: Tutus | undefined;
  for (let i = 0; i < sayi; i++) {
    aletler[i].hidden = false;
    aletler[i].classList.add('dr-kalip');
    gozler[i].dataset.hal = 'bos';
  }
  if (odulPaylasiliyor) yildiz.hidden = true;
  // Aletler dizilirken hastanın ya da lavabonun halkası görünmez: ekranda tek iş vardır (tepsi.css → dr-diziliyor). İpucunu
  // vakanın ipucu merdiveni verir (siradaki).
  const isaretle = () => hub.classList.toggle('dr-diziliyor', acik && dolu.size < sayi);
  const yerles = (i: number) => {
    dolu.add(i);
    kaynaklar[i].style.visibility = 'hidden';
    aletler[i].classList.remove('dr-kalip');
    gozler[i].dataset.hal = 'dolu';
    isaretle();
    if (yerlesti(i)) gozler.forEach((g, n) => g.classList.toggle('dr-oncelik', n === i));
  };
  const kaydir = (t: Tutus, x: number, y: number) =>
    ((x - t.hedef.x) / t.oran) + 'px ' + ((y - t.hedef.y) / t.oran) + 'px';
  const bitir = (e?: PointerEvent) => {
    const t = tutus;
    if (!t || (e && t.id !== e.pointerId)) return;
    tutus = undefined;
    const i = t.i, a = aletler[i], k = kaynaklar[i], goz = gozler[i];
    const b = goz.getBoundingClientRect(), ilk = merkez(k.getBoundingClientRect());
    const birakti = e?.type === 'pointerup';
    const kisa = birakti && !t.suruklendi && Math.hypot(e.clientX - t.x, e.clientY - t.y) <= 9;
    const dogru = kisa || (birakti && e.clientX >= b.left - 5 && e.clientX <= b.right + 5 &&
      e.clientY >= b.top - 16 && e.clientY <= b.bottom + 14);
    const bas = t.suruklendi ? a.style.translate : kaydir(t, ilk.x, ilk.y);
    a.style.removeProperty('translate');
    a.classList.remove('dr-tasiniyor');
    if (dogru) yerles(i);
    else {
      goz.dataset.hal = 'bos';
      a.classList.add('dr-kalip');
      k.style.visibility = '';
      if (birakti && !sakin.matches) goz.animate([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: sure(470) });
    }
    if (!birakti || sakin.matches) return;
    if (dogru) {
      a.animate([
        { translate: bas, scale: kisa ? .76 : 1 },
        { translate: '0 0', scale: .91, offset: .78 },
        { translate: '0 0', scale: 1 },
      ], { duration: sure(kisa ? 340 : 195), easing: 'ease-out' });
    } else if (t.suruklendi) {
      k.animate([{ translate: ((e.clientX - ilk.x) / t.oran) + 'px ' + ((e.clientY - ilk.y - 18) / t.oran) + 'px' }, {}],
        { duration: sure(275), easing: 'ease-out' });
    }
  };
  const basla = (i: number, e: PointerEvent) => {
    const a = aletler[i];
    const h = a.getBoundingClientRect();
    if (!h.width || !a.offsetWidth || kaynaklar[i].hidden) return;
    e.stopPropagation();
    e.preventDefault();
    hub.setPointerCapture(e.pointerId);
    tutus = { i, id:e.pointerId, x:e.clientX, y:e.clientY, hedef:merkez(h), oran:h.width / a.offsetWidth, suruklendi:false };
    gozler[i].dataset.hal = 'hedef';
  };
  hub.addEventListener('pointerdown', e => {
    if (!acik) return;
    if (tutus || e.button !== 0 || !e.isPrimary) { e.stopPropagation(); return; }
    let enYakin = -1, uzaklik = Infinity;
    const seritte = serit.contains(e.target as Node);
    for (let i = 0; i < sayi; i++) {
      if (dolu.has(i) || kaynaklar[i].hidden) continue;
      const k = (seritte ? gozler[i] : kaynaklar[i]).getBoundingClientRect();
      const { x, y } = merkez(k);
      const dx = Math.abs(x - e.clientX), dy = Math.abs(y - e.clientY);
      if (dx <= Math.max(23, k.width * .55) && dy <= Math.max(23, k.height * .58) && dx + dy < uzaklik) {
        enYakin = i; uzaklik = dx + dy;
      }
    }
    if (enYakin >= 0) basla(enYakin, e);
  }, { capture:true });
  serit.addEventListener('pointerdown', e => {
    if (!tutus && e.button === 0 && e.isPrimary) baslat();
  });
  hub.addEventListener('pointermove', e => {
    const t = tutus;
    if (!t || t.id !== e.pointerId || (!t.suruklendi && Math.hypot(t.x - e.clientX, t.y - e.clientY) <= 9)) return;
    const a = aletler[t.i];
    if (!t.suruklendi) {
      t.suruklendi = true;
      kaynaklar[t.i].style.visibility = 'hidden';
      a.classList.remove('dr-kalip');
      a.classList.add('dr-tasiniyor');
    }
    a.style.translate = kaydir(t, e.clientX, e.clientY - 18);
  });
  hub.addEventListener('pointerup', bitir);
  hub.addEventListener('pointercancel', bitir);
  hub.addEventListener('lostpointercapture', bitir);
  window.addEventListener('blur', () => bitir(), { signal });
  signal.addEventListener('abort', () => bitir(), { once:true });
  return {
    ac() { acik = true; isaretle(); },
    /** sıradaki alet ve tepsideki yeri; hepsi dizildiyse null */
    siradaki(): { kaynak: HTMLElement; goz: HTMLElement } | null {
      if (!acik || tutus) return null;
      for (let i = 0; i < sayi; i++) if (!dolu.has(i) && !kaynaklar[i].hidden) return { kaynak: kaynaklar[i], goz: gozler[i] };
      return null;
    },
    diziliyor: () => acik && dolu.size < sayi,
    // Hasta seçimi tüm hazırlığı atlayabilir. Yalnız çocuğun bizzat
    // yerleştirdiği eşyalar tercihtir. Son sahnede yıldızın yeri korunur.
    kapat() {
      acik = false; isaretle();
      bitir();
      for (let i = 0; i < sayi; i++) {
        aletler[i].classList.remove('dr-kalip');
        kaynaklar[i].style.visibility = 'hidden';
        delete gozler[i].dataset.hal;
        gozler[i].classList.remove('dr-oncelik');
      }
      if (odulPaylasiliyor) { aletler[odulYeri].hidden = true; yildiz.hidden = false; }
    },
  };
}
