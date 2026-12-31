import { h } from '../../src/ui/dom';
import { cevir } from '../../src/dil';
import type { Dost } from './posta-plan';

const dosyalar = import.meta.glob<string>([
  '../../assets/macera-posta/*.webp',
  '../../assets/matematik/tren/{tren-lokomotif,tren-vagonlar,tren-teker-*,tren-biyel-*,tren-vagon-teker-*,tren-buhar-*}.webp',
  '../../assets/ingilizce/abc/tren-ray.webp',
  '../../assets/alfabe/kelime/agac.webp',
  '../../assets/matematik/{elma,armut}.webp',
  '../../assets/etkinlik/kafiye/muz.webp',
  '../../assets/matematik/yeni-sekiller/kalp.webp',
  '../../assets/hazirlik/kres/{yesil-canta-yuru-*,kino-selam-yesil-*,kino-dans-*,masal-zarf}.webp',
  '../../assets/alfabe/posta-kutusu/zarf.webp',
  '../../assets/ingilizce/kapak/ahir-*.webp',
  '../../assets/sef/piknik/{ortu,sepet}.webp',
], {eager:true,query:'?url',import:'default'});

const adresler = new Map(Object.entries(dosyalar).map(([yol, adres]) => [yol.split('/').pop()!.slice(0,-5), adres]));
export function adres(ad: string) {
  const url = adresler.get(ad);
  if (!url) throw new Error('Posta görseli eksik ' + ad);
  return url;
}
export const resim = (ad: string, sinif = '') => h('img',{class:sinif,src:adres(ad),alt:'',draggable:'false'});
export const tus = (sinif: string, etiket: string, ...ic: HTMLElement[]) =>
  h('button',{class:sinif,'aria-label':etiket,type:'button'},...ic);

export function kalpler(sayi: number, ucgen = false) {
  return h('span', {class:'ps-kalpler' + (ucgen && sayi === 3 ? ' ucgen' : '')},
    ...Array.from({length:sayi}, () => resim('kalp')));
}

export function ahir(sayi: number) {
  const ev = tus('ps-ev', cevir(sayi+' kalpli kapı',sayi === 1 ? 'Door with 1 heart' : 'Door with '+sayi+' hearts'),
    resim('ahir-govde','ps-ahirsirt'),
    h('span.ps-kapilar',{},resim('ahir-kapi-sol'),resim('ahir-kapi-sag')),kalpler(sayi));
  ev.dataset.kapi = String(sayi);
  return ev;
}

const zaman = {
  inek:[95,142,438,162,105,470],
  koyun:[78,128,335,145,112,530],
  ordek:[65,88,183,94,106,475],
  'yesil-canta-yuru':[101,83,95,114,103,85,92,115],
  'kino-selam-yesil':[260,130,112,225,147,1020],
  'kino-dans':[203,133,212,128,204,137,216,132],
};
export type Hareket = keyof typeof zaman;
export function oyuncular(omur: AbortSignal) {
  const onbellek = new Map<string,HTMLImageElement>();
  const oynayan = new Map<HTMLImageElement,number>();
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function dur(el: HTMLImageElement) {
    window.clearTimeout(oynayan.get(el));
    oynayan.delete(el);
  }
  function kapat() { for (const el of oynayan.keys()) dur(el); }
  omur.addEventListener('abort', kapat, {once:true});
  function oyna(el: HTMLImageElement, kim: Hareket, dongu = false, goz = false) {
    dur(el);
    if (omur.aborted) return;
    const seri = zaman[kim].map((ms,i) => {
      const ad = kim+'-'+i;
      if (!onbellek.has(ad)) onbellek.set(ad,resim(ad));
      return {ms, url:onbellek.get(ad)!.src};
    });
    let hedef = performance.now();
    function goster(i: number) {
      if (omur.aborted || !el.isConnected) return dur(el);
      el.src = seri[i].url;
      const son = i === seri.length-1;
      if (sakin || (son && !dongu)) return dur(el);
      const ms = goz && i === 0 ? 2200 + Math.random()*1800 : seri[i].ms;
      hedef = Math.max(hedef+ms,performance.now()+ms*.7);
      oynayan.set(el,window.setTimeout(() => goster(son ? 0 : goz && i === 0 ? 4 : i+1),hedef-performance.now()));
    }
    goster(0);
  }
  const bekle = (el: HTMLImageElement, dost: Dost) => oyna(el,dost,true,true);
  return {oyna,bekle,dur,kapat};
}
