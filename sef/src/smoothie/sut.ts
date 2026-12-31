import {h} from '../../../src/ui/dom';
import {arac} from './gorsel';
import {zaman} from '../hareket';

/** Şişe ağzı, akış ve sürahide yükselen sütün tek başlangıç ve bitiş zamanı var. */
export function sutEkle(surahi:HTMLElement,ic:HTMLElement,adet:number){
  if(zaman(900)<100)return;
  const ust=arac('sut-dokuluyor','sm-sut-yatik');
  const az=arac('sut-az','sm-sut-az');
  const akis=h('span.sm-sut-akisi');
  const grup=h('span.sm-sut-grup',{},ust,az,akis);
  surahi.append(grup);
  const seviye=ic.querySelector<HTMLElement>('.sm-icecek')!;
  const ilk=18*(adet-1),son=18*adet;
  const sure=1110;
  function oynat(el:HTMLElement,k:Keyframe[]){
    return el.animate(k,{duration:sure,fill:'both',easing:'linear'});
  }
  oynat(ust,[
    {transform:'translate(-72%,35%) rotate(-45deg)',opacity:0},
    {transform:'translate(-32%,10%) rotate(-20deg)',opacity:1,offset:.08},
    {transform:'none',offset:.22},
    {transform:'none',offset:.74},
    {transform:'rotate(-33deg)',offset:.84,opacity:1},
    {transform:'rotate(-33deg)',offset:.841,opacity:0},
    {opacity:0}
  ]);
  oynat(az,[
    {opacity:0},{opacity:0,offset:.84},
    {opacity:1,offset:.841,transform:'rotate(57deg)'},
    {opacity:1,offset:.93,transform:'translate(-90%,0) rotate(10deg)'},
    {opacity:0,transform:'translate(-145%,30%) rotate(0deg)'}
  ]);
  oynat(akis,[
    {height:'0%'},{height:'0%',offset:.2},{height:(96-ilk)+'%',offset:.32},
    {height:(96-son)+'%',offset:.73},{height:(96-son)+'%',clipPath:'inset(0)',offset:.74},
    {height:(96-son)+'%',clipPath:'inset(100% 0 0 0)',offset:.82},{height:'0%'}
  ]);
  const hiz=oynat(seviye,[
    {height:ilk+'%'},{height:ilk+'%',offset:.32},{height:son+'%',offset:.79},{height:son+'%'}
  ]);
  const bitti=()=>{grup.remove();};
  hiz.onfinish=()=>{hiz.onfinish=null;hiz.oncancel=null;hiz.cancel();bitti();};
  hiz.oncancel=bitti;
}
