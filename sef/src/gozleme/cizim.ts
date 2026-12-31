import {h} from '../../../src/ui/dom';
import {nesne,koy} from '../bahce-ekmegi/cizim';
import type {Oyun} from '../bahce-ekmegi/hareket';
import type {Nokta} from '../hareket';
import type {Yas} from '../bahce-ekmegi/tarif';
import {boy,type Adim,type Malzeme,type Tarif} from './tarif';

export interface Tezgah extends Oyun {
  m:Tarif;
  yas:Yas;
  kaydet:()=>void;
  git:(adim:Adim)=>void;
  baslik:(s:string)=>void;
  say:(n:number,hedef:number)=>void;
}
const resimler=import.meta.glob<string>('../../../assets/sef/{gozleme,isaret}/*.webp',{eager:true,query:'?url&no-inline',import:'default'});
const eski:Record<string,string>={
  ocak:new URL('../../../assets/sef/krep/firin-gozu.webp',import.meta.url).href,
  tava:new URL('../../../assets/sef/krep/tava.webp',import.meta.url).href,
  spatula:new URL('../../../assets/sef/mucver/spatula.webp',import.meta.url).href
};
export const yol=(ad:string)=>eski[ad]??resimler['../../../assets/sef/gozleme/'+ad+'.webp']??resimler['../../../assets/sef/isaret/'+ad+'.webp'];
export function ciz(ad:string,sinif=''){
  return h('img',{class:sinif,src:yol(ad),alt:'',draggable:false});
}
export function ic(ad:Malzeme,sinif=''){
  return ad==='peynir'||ad==='ispanak'?ciz(ad,sinif):nesne(ad,sinif);
}
const yerler:Record<number,number[][]>={
  2:[[34,70],[66,70]],
  4:[[24,62],[76,62],[40,77],[60,77]],
  6:[[21,62],[40,62],[60,62],[79,62],[39,80],[61,80]]
};
export function koordinat(sayi:number,i:number):Nokta{
  const [x,y]=yerler[sayi][i];return {x,y};
}
export function parca(a:Malzeme,sayi:number,i:number){
  const g=ic(a,'gz-parca');
  g.dataset.tat=a;
  koy(g,koordinat(sayi,i));
  g.style.width=(sayi===2?22:sayi===4?17:14.5)+'%';
  g.style.rotate=((i*73)%36-18)+'deg';return g;
}
export function yerImi(n:number,i:number){
  const a=Math.PI*(.10+.80*i/(n-1));
  return {x:50+44.5*Math.cos(a),y:50+44.5*Math.sin(a),aci:a-Math.PI/2};
}
export function iz(n:number,i:number,pisti=false){
  const g=ciz(pisti?'iz-pismis':'iz','gz-iz');const p=yerImi(n,i);
  koy(g,p);g.style.rotate=p.aci+'rad';return g;
}
export function dolgu(m:Tarif){
  const govde=h('span.gz-dolgu');
  m.harc.forEach((a,i)=>{if(a)govde.append(parca(a,m.harc.length,i));});
  return govde;
}
export function yufka(m:Tarif,yas:Yas,pisti=false,acik=false){
  const ad=()=>pisti?ciz('gozleme','be-tam'):nesne('hamur-acik','be-tam');
  const alt=h('span.gz-alt',{},ad());
  const ust=h('span.gz-kanat',{},ad());
  const toplam=boy(yas).iz;
  for(const i of m.izler){
    const bas=iz(toplam,i,pisti);
    bas.style.top=100-yerImi(toplam,i).y+'%';
    bas.style.rotate=-yerImi(toplam,i).aci+'rad';
    ust.append(bas);
  }
  if(!acik)ust.style.transform='rotateX(180deg)';
  // Kapalıyken alt yarı kanadın altında kalır: iki kontur yan yana görünmesin diye yalnız kanat çizilir.
  return h(acik?'span.gz-yufka':'span.gz-yufka.gz-kapali',{},alt,dolgu(m),ust);
}
export function tabak(m:Tarif,yas:Yas,lokma=false){
  const z=h('span.gz-tabak',{},nesne('manti/tabak','be-tam'),yufka(m,yas,true));
  const renk=h('span.gz-garnitur');
  const yer=[[26,42],[42,34],[58,34]];
  m.sus.forEach((a,i)=>{
    const g=ic(a,'gz-sus');g.dataset.tat=a;
    const [x,y]=yer[i];koy(g,{x,y});g.style.rotate=(i*25-20)+'deg';
    renk.append(g);
  });
  z.append(renk);
  if(lokma)z.append(ciz('lokma','gz-lokma'));
  return z;
}
