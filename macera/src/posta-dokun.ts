import { sure } from '../../src/ui/dom';

/** Hayvan yerinde kalır. Parmağın altında yalnızca pul taşınır. */
export function pulSec(hayvan: HTMLButtonElement, pul: HTMLImageElement, zarf: HTMLButtonElement,
  sinyal: AbortSignal, sec: (ilk?: DOMRect) => void) {
  const ayar = {signal:sinyal};
  let bas: {id:number;x:number;y:number} | null = null;
  function bitir() {
    const id = bas?.id;
    bas = null;
    pul.remove();
    zarf.classList.remove('ustunde');
    if (id !== undefined && hayvan.hasPointerCapture(id)) hayvan.releasePointerCapture(id);
  }
  function ustunde(e: PointerEvent) {
    const r = zarf.getBoundingClientRect();
    return e.clientX >= r.left-12 && e.clientX <= r.right+12 &&
      e.clientY >= r.top-12 && e.clientY <= r.bottom+16;
  }
  sinyal.addEventListener('abort',bitir,{once:true});
  hayvan.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button !== 0 || bas) return;
    bas = {id:e.pointerId,x:e.clientX,y:e.clientY};
    hayvan.setPointerCapture(e.pointerId);
  },ayar);
  hayvan.addEventListener('pointermove',e => {
    if (bas?.id !== e.pointerId) return;
    if (!pul.isConnected) {
      if (Math.hypot(e.clientX-bas.x,e.clientY-bas.y)<9) return;
      zarf.parentElement!.append(pul);
    }
    const alan = pul.parentElement!.getBoundingClientRect();
    pul.style.left = e.clientX-alan.left+'px';
    pul.style.top = e.clientY-alan.top+'px';
    zarf.classList.toggle('ustunde',ustunde(e));
  },ayar);
  hayvan.addEventListener('pointerup',e => {
    if (bas?.id !== e.pointerId) return;
    const ilk = pul.isConnected ? pul.getBoundingClientRect() : undefined;
    const dogruYer = ustunde(e);
    bitir();
    if (!ilk || dogruYer) sec(ilk);
  },ayar);
  for (const tip of ['pointercancel','lostpointercapture'] as const) {
    hayvan.addEventListener(tip,e => {if (e.pointerId === bas?.id) bitir();},ayar);
  }
  hayvan.addEventListener('click',e => { if (!e.detail && !bas) sec(); },ayar);
}

/** Tek bir gönderi için doğrudan hedefe dokunmak da sürüklemek de yeterli. */
export function tasi(nesne: HTMLButtonElement, hedefler: HTMLButtonElement[], sinyal: AbortSignal,
  dene: (hedef: HTMLButtonElement, baslangic: DOMRect) => void, say: () => void) {
  let tutus: { id:number; x:number; y:number; tasindi:boolean } | null = null;
  const ayar = {signal:sinyal};
  const birak = () => {
    const id = tutus?.id;
    tutus = null;
    nesne.style.translate = '';
    nesne.classList.remove('elde');
    for (const el of hedefler) el.classList.remove('ustunde');
    if (id !== undefined && nesne.hasPointerCapture(id)) nesne.releasePointerCapture(id);
  };
  const altinda = (e: PointerEvent) => hedefler.find(el => {
    const r = el.getBoundingClientRect();
    return e.clientX >= r.left - 5 && e.clientX <= r.right + 5 &&
      e.clientY >= r.top - 10 && e.clientY <= r.bottom + 10;
  });
  sinyal.addEventListener('abort',birak,{once:true});
  for (const el of hedefler) el.addEventListener('click', () => {
    if (!tutus) dene(el,nesne.getBoundingClientRect());
  },ayar);
  nesne.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button !== 0 || tutus) return;
    nesne.setPointerCapture(e.pointerId);
    tutus = { id:e.pointerId,x:e.clientX,y:e.clientY,tasindi:false };
  },ayar);
  nesne.addEventListener('pointermove', e => {
    if (tutus?.id !== e.pointerId) return;
    const x = e.clientX - tutus.x, y = e.clientY - tutus.y;
    if (!tutus.tasindi && Math.hypot(x,y) < 6) return;
    tutus.tasindi = true;
    nesne.classList.add('elde');
    nesne.style.translate = x + 'px ' + y + 'px';
    const secim = altinda(e);
    for (const el of hedefler) el.classList.toggle('ustunde',el === secim);
  },ayar);
  nesne.addEventListener('pointerup', e => {
    if (tutus?.id !== e.pointerId) return;
    const ilk = nesne.getBoundingClientRect();
    const hedef = altinda(e);
    const surukle = tutus.tasindi;
    birak();
    if (!surukle) say();
    else if (hedef) dene(hedef,ilk);
    else ucur(nesne,ilk,250);
  },ayar);
  for (const tur of ['pointercancel','lostpointercapture'] as const) {
    nesne.addEventListener(tur,e => { if (tutus?.id === e.pointerId) birak(); },ayar);
  }
  nesne.addEventListener('click',e => { if (!e.detail && !tutus) say(); },ayar);
}

/** Yerine oturan nesne ilk anda eski konumunda ve eski boyunda görünür. */
export function ucur(son: HTMLElement, ilk: DOMRect, ms: number) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = son.getBoundingClientRect();
  if (!r.width || !ilk.width) return;
  const x = ilk.x-r.x+(ilk.width-r.width)/2, y = ilk.y-r.y+(ilk.height-r.height)/2;
  const olcek = ilk.width/r.width;
  son.animate([
    {transform:'translate('+x+'px,'+y+'px) scale('+olcek+')'},
    {transform:'translate('+x*.46+'px,'+(y*.46-28)+'px) scale('+(1+olcek)*.5+') rotate(6deg)'},
    {transform:'none'},
  ],{duration:sure(ms),easing:'ease-in-out'});
}
