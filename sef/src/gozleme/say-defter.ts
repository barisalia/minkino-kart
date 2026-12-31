import type {Tezgah} from './cizim';
import type {Malzeme} from './tarif';

export interface Sayim {tur:number;bulunan:number[];eksik:number[]}
const bos=():Sayim=>({tur:0,bulunan:[],eksik:[]});
export function gruplar(harc:Malzeme[]){
  const adet=(t:Malzeme)=>harc.filter(a=>a===t).length;
  return Array.from(new Set(harc)).sort((a,b)=>adet(b)-adet(a));
}
// Bir yokluk sorusunda aynı malzemeden iki tane varsa ikisi de doğrudur.
// Başlangıç parçası yeni turda değişir. İkinci parça öncelikle farklı çeşittir.
export function saklanacak(harc:Malzeme[],tur:number){
  const ilk=tur%harc.length;
  if(harc.length<6)return [ilk];
  const sira=Array.from({length:harc.length-1},(_,i)=>(ilk+harc.length-1-i)%harc.length);
  return [ilk,sira.find(i=>harc[i]!==harc[ilk])??sira[0]];
}
export function sayDefteri(o:Pick<Tezgah,'m'|'yas'>){
  const ad='minkino-sef-gozleme-say-v1-'+o.yas;
  const kim=JSON.stringify([o.m.tur,o.m.harc,o.m.sus]);
  const harc=o.m.harc.filter((x):x is Malzeme=>!!x);
  const turler=gruplar(harc);
  function oku():Sayim{
    try{
      const a=JSON.parse(localStorage.getItem(ad)??'null');
      if(!a||a.kim!==kim||!Number.isInteger(a.tur)||a.tur<0||a.tur>turler.length)return bos();
      const yerler=(v:unknown)=>Array.isArray(v)&&v.every(i=>Number.isInteger(i)&&i>=0&&i<harc.length)&&new Set(v).size===v.length;
      if(!yerler(a.bulunan)||!yerler(a.eksik))return bos();
      if(a.tur===turler.length){
        if(a.bulunan.length||!a.eksik.length||a.eksik.length>(o.yas==='5+'?2:1))return bos();
      }else if(a.eksik.length||a.bulunan.some((i:number)=>harc[i]!==turler[a.tur]))return bos();
      return {tur:a.tur,bulunan:a.bulunan,eksik:a.eksik};
    }catch{return bos();}
  }
  function kaydet(tur:number,bulunan:number[]=[],eksik:number[]=[]){
    try{
      if(tur===turler.length&&!eksik.length)localStorage.removeItem(ad);
      else localStorage.setItem(ad,JSON.stringify({kim,tur,bulunan,eksik}));
    }catch{/* Aynı oyun bellekte sürdürülebilir. */}
  }
  return {oku,kaydet};
}
