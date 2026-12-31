import { coz, resimGoster } from './coz';
/** Bir ders hareketinin asıl çizimlerini önden yükler; yeni harekette ve çıkışta eski saati bırakır. */
export function dersHareketleri<Ad extends string>(
  karakter: HTMLElement, sureler:Record<Ad,readonly number[]>, adres:(ad:Ad,i:number)=>string|undefined,
  pozuSec:(ad:Ad)=>void, canli:(akis:number)=>boolean, sakin:boolean,
){
  const kareler=new Map<Ad,HTMLImageElement[]>();
  for(const ad of Object.keys(sureler) as Ad[]){
    kareler.set(ad,sureler[ad].map((_,i)=>{
      const g=new Image(),url=adres(ad,i);if(url){g.src=url;void coz(url);}return g;
    }));
  }
  let saat=0;
  function oynat(ad:Ad,akis:number,temas?:()=>void){
    clearTimeout(saat);pozuSec(ad);
    const hedef=karakter.querySelector<HTMLImageElement>('.cd-poz[data-poz="'+ad+'"]');
    const kare=kareler.get(ad)!;
    if(sakin||!hedef){
      if(hedef&&kare[3]?.naturalWidth)resimGoster(hedef,kare[3].src);
      temas?.();return;
    }
    function goster(i:number){
      if(!canli(akis))return;
      if(kare[i].naturalWidth)resimGoster(hedef!,kare[i].src);
      if(i===3)temas?.();
      if(i+1<kare.length)saat=window.setTimeout(()=>goster(i+1),sureler[ad][i]);
    }
    goster(0);
  }
  return {oynat,kapat(){clearTimeout(saat);}};
}
