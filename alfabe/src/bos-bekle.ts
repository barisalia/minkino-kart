import { elGoster, elSakla, type ElYeri } from './ipucu-eli';

// Çocuk yönergeyi duyup bir süre hiç dokunmazsa Ceren hatırlatır: üst üste en fazla iki kez,
// ilki 12 sn, ikincisi 16 sn sessizlikten sonra. Arka plandaki sekmede süre saymaz.
// Hedefin kendisi daha erken belirir (14 Aralık, "çocuk nereye dokunacağını bilmeli"): `goster` sessizce, 5 sn sonra ve
// çocuk dokunana kadar 6 sn'de bir çalışır. Ceren'in sözü sıklaşmaz, yalnız dokunulacak yer kendini gösterir.
// `goster` bir yer döndürürse ortak el (ipucu-eli.ts) orada belirir ve çocuk dokunana kadar kalır.
export const HEDEF_SURESI = 5000, HEDEF_ARASI = 6000;
export type Ipucu = HTMLElement | ElYeri | void;
export function bosBekleyici(hatirlat: (kacinci: number) => void, sureler: [number, number] = [12000, 16000], goster?: () => Ipucu) {
  let zaman = 0, hedefZamani = 0, sayi = 0, kapali = false;
  function hedefiKur(sure: number) {
    if (!goster) return;
    hedefZamani = window.setTimeout(() => {
      if (kapali) return;
      if (!document.hidden) { const yer = goster(); if (yer) elGoster(yer instanceof Element ? { nereden: yer } : yer); }
      hedefiKur(HEDEF_ARASI);
    }, sure);
  }
  // Ceren hatırlatırken el yerinde kalır: söz ile el aynı anda aynı işi gösterir.
  let hatirlatiyor = false;
  function saatleriSil() { clearTimeout(zaman); clearTimeout(hedefZamani); }
  function durdur() { if (!hatirlatiyor) elSakla(); saatleriSil(); }
  function kur() {
    saatleriSil();
    if (kapali) return;
    hedefiKur(HEDEF_SURESI);
    if (sayi >= 2) return;
    zaman = window.setTimeout(() => {
      if (kapali) return;
      if (document.hidden) { kur(); return; }
      sayi++;
      hatirlatiyor = true;
      try { hatirlat(sayi); } finally { hatirlatiyor = false; }
    }, sureler[Math.min(sayi, 1)]);
  }
  return {
    /** Ceren sustu ya da çocuk elini çekti: saymaya başla. */
    kur,
    /** Çocuk dokunuyor ya da Ceren konuşuyor: sayma. */
    dur: durdur,
    /** Çocuk ilerledi: hatırlatma hakkı yeniden ikiye çıkar. */
    sifirla: () => { durdur(); sayi = 0; },
    kapat: () => { kapali = true; durdur(); },
  };
}

/** Hedef kendini gösterir: olduğu yerde iki kez hoplar (dokunma yeri değişmez). */
export function hopla(el: HTMLElement) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return el;
  el.animate([{ translate: '0 0' }, { translate: '0 -16px', offset: .3 }, { translate: '0 0', offset: .5 }, { translate: '0 -9px', offset: .72 }, { translate: '0 0' }], { duration: 950, easing: 'ease-out' });
  return el;
}
