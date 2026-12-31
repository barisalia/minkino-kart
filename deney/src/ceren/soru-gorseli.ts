// Soruyu yalnız işitmek gerekmiyor. Küçük gösteri çocuğun az önce yaptığı
// hareketi hatırlatır. Sonucun kendisi yalnız seçimden sonra canlanır.
import { cevir } from '../../../src/dil/tercih';
import { coz, cizim, yer, resimGoster } from './cizimler';
import { ISARET_URL } from '../../../src/ui/ortak-dugme';
import type { NedenSorusu } from './kurallar';
import './soru-gorseli.css';

// Resmin içindeki ok süstür: düğme gövdesi olmadan, çıplak işaret
const ileri = ISARET_URL.ileri;
void coz(ileri);
export function soruGorseli(kok:HTMLElement,q:NedenSorusu){
  const e=document.createElement('button');
  e.className='cm-soru-gorseli';e.type='button';
  e.setAttribute('aria-label',cevir('Soruyu tekrar dinle','Hear the question again'));
  const ekle=(ad:string,sinif='')=>{
    const im=new Image();
    im.alt='';im.draggable=false;im.className=sinif;
    resimGoster(im,ad==='ileri'?ileri:cizim(ad)!);
    e.append(im);
  };
  let w=356;
  switch(q.soru){
    case 'cm-neden-by':
      w=182;ekle('by-rozet-yuzer','cm-yuzme');break;
    case 'cm-neden-bz':
      ekle('bz-kum-saati','cm-zaman');ekle('bz-buz-tam','cm-eriyen');break;
    case 'cm-neden-th':
      ekle('th-tohum','cm-tohumcuk');ekle('ileri','cm-sag');ekle('th-filiz-3','cm-cicek');break;
    case 'cm-neden-gl':
      w=425;ekle('gl-tavsan');ekle('gl-fener-acik','cm-yaklasan');break;
    case 'cm-neden-mk':
      w=192;ekle('mk-miknatis','cm-ceken');break;
    case 'cm-neden-rp':
      ekle('rp-rampa','cm-kayak');ekle('ileri','cm-egim');break;
    // Renkler kendi iki renkli tarifini, Müzik alçak perdeyi gösterir.
    default:return;
  }
  yer(e,{x:836-w/2,y:111,w,h:172});
  kok.append(e);
  return e;
}

export function secimSonucu(q:NedenSorusu,kart:HTMLElement){
  const im=kart.querySelector('img');if(!im)return;
  const hareket:Record<string,Keyframe> = {
    'cm-neden-by': {translate:'0 -13%'},
    'cm-neden-mk': {translate:'-18% -17%',rotate:'-8deg'},
    'cm-neden-rp': {translate:'14% 8%',rotate:'90deg'},
    'cm-neden-gl': {scale:1.12},
    'cm-neden-th': {rotate:'-26deg'},
    'cm-neden-bz': {translate:'0 -6%'},
  };
  if(hareket[q.soru])im.animate([{},hareket[q.soru],{}],{duration:1010,easing:'ease-in-out'});
}
