import './bekleyen-el.css';
import el from '../../assets/ingilizce/ui/el.webp?url';

/** Elin göstereceği yer. nereye varsa el nesneyi oraya taşır gibi gider, yoksa üstüne dokunur. */
export type ElYeri = {nereden: Element | null | undefined; nereye?: Element | null};

/**
 * Bekleyen çocuğa yapılacak tek işi gösteren el. Matematik oyunlarının hepsinde aynı.
 * Çocuk dokununca hemen çekilir, sahne durulunca yeniden gelir.
 */
export function bekleyenEl(sahne: HTMLElement, yer: () => ElYeri | null | undefined, sure = 3000) {
  const resim = new Image();
  resim.className = 'bekleyen-el'; resim.alt = ''; resim.draggable = false; resim.src = el; resim.hidden = true;
  sahne.append(resim);
  let saat = 0, kapali = false, durak = false, hareket: Animation | undefined;
  function sakla() {hareket?.cancel(); hareket = undefined; resim.hidden = true;}
  function goster() {
    sakla();
    if (kapali || durak) return;
    const y = yer(), a = y?.nereden?.getBoundingClientRect();
    if (!a?.width) {saat = window.setTimeout(goster, 400); return;}
    const s = sahne.getBoundingClientRect(), b = y?.nereye?.getBoundingClientRect();
    resim.hidden = false;
    const en = resim.getBoundingClientRect().width;
    // Parmağın ucu çizimin %42'sinde ve çizim eninin %30'u aşağısında.
    const konum = (r: DOMRect) => (r.left + r.width / 2 - s.left - en * .42) + 'px ' + (r.top + r.height * .72 - s.top - en * .3) + 'px';
    const ilk = konum(a);
    const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (b?.width) hareket = resim.animate([
      {translate: ilk, opacity: 0}, {translate: ilk, opacity: 1, offset: .12}, {translate: ilk, offset: .28},
      {translate: konum(b), opacity: 1, offset: .78}, {translate: konum(b), opacity: 0},
    ], {duration: azHareket ? 4200 : 2100, easing: 'ease-in-out', fill: 'both'});
    else hareket = resim.animate([
      {translate: ilk, scale: '1'}, {translate: ilk, scale: '.88', offset: .35}, {translate: ilk, scale: '1', offset: .7}, {translate: ilk, scale: '1'},
    ], {duration: azHareket ? 4000 : 1000, easing: 'ease-in-out', fill: 'both'});
    hareket.onfinish = goster;
  }
  function kur(ms = sure) {clearTimeout(saat); sakla(); if (!kapali && !durak) saat = window.setTimeout(goster, ms);}
  const dokunus = () => kur();
  sahne.addEventListener('pointerdown', dokunus, true);
  sahne.addEventListener('pointerup', dokunus, true);
  sahne.addEventListener('keydown', dokunus, true);
  kur();
  return {
    /** Yeni adım başladı: beklemeyi baştan say. */
    yeniden: () => kur(),
    /** Yanlıştan sonra ya da ipucu istenince hemen göster. */
    simdi: () => kur(0),
    duraklat(b: boolean) {durak = b; clearTimeout(saat); sakla(); if (!b) kur();},
    kapat() {kapali = true; clearTimeout(saat); sakla(); resim.remove();
      sahne.removeEventListener('pointerdown', dokunus, true); sahne.removeEventListener('pointerup', dokunus, true); sahne.removeEventListener('keydown', dokunus, true);},
  };
}
/** Yanlış seçim sessiz kalmaz: nesne hafifçe sallanır. */
export function salla(oge: Element | null | undefined) {
  if (!oge || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  oge.animate([{rotate: '0deg'}, {rotate: '-5deg'}, {rotate: '5deg'}, {rotate: '-3deg'}, {rotate: '0deg'}], {duration: 420, easing: 'ease-in-out'});
}
