import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {zaman} from '../hareket';
import type {Tezgah} from './cizim';
import './esle.css';

/** Yalnız bu sorunun işaretleri. Başka sayı seçimi için animasyonun bitmesi gerekmez. */
export function bireBir(o:Tezgah,yerler:HTMLElement[]){
  const isaretler:HTMLElement[]=[];
  const hareketler:Animation[]=[];
  let secili:HTMLButtonElement|undefined;
  function temizle(){
    for(const a of hareketler.splice(0))a.cancel();
    for(const el of isaretler.splice(0))el.remove();
    for(const b of yerler)delete b.dataset.kiyas;
    if(secili){
      secili.querySelectorAll<HTMLElement>('[data-kiyas]').forEach(el=>delete el.dataset.kiyas);
      delete secili.dataset.kiyas;
      secili=undefined;
    }
  }
  function goster(kart:HTMLButtonElement){
    temizle();
    secili=kart;
    const siradaki=Array.from(kart.querySelectorAll('img'));
    const n=Math.min(siradaki.length,yerler.length);
    o.baslik(yerler.length>n?cevir('Hamurda daha çok var','There are more on the dough'):cevir('Kartta daha çok var','There are more on the card'));
    kart.dataset.kiyas='secili';
    for(let i=0;i<Math.max(siradaki.length,yerler.length);i++){
      const b=yerler[i],c=siradaki[i],es=i<n;
      if(b){
        const no=h('span.gz-say-no',{'aria-hidden':'true'},es?String(i+1):'?');
        b.append(no);isaretler.push(no);
      }
      for(const el of [b,c]){
        if(!el)continue;
        el.dataset.kiyas=es?'es':'bos';
        if(zaman(200)<100)continue;
        const a=el.animate([{scale:'1'},{scale:es?'1.18':'1.24'},{scale:'1'}],{
          delay:i*235,duration:325,easing:'ease-in-out'
        });
        hareketler.push(a);
      }
    }
  }
  return {goster,temizle};
}
