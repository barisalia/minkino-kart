import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {ekmek,koy,nesne} from '../bahce-ekmegi/cizim';
import type {Yas} from '../bahce-ekmegi/tarif';
import type {Oyun} from '../bahce-ekmegi/hareket';
import {ic,yufka} from '../gozleme/cizim';
import {adet,taneler,type Meyve,type Sofra,type Yemek,type Yon} from './tarif';

const dosyalar=import.meta.glob<string>('../../../assets/sef/{sofra/*,krep/cilek,krep/armut,krep/mandalina,krep/kivi,krep/krep-katli,firin/pizza-ruleti,piknik/sepet}.webp',
  {eager:true,query:'?url&no-inline',import:'default'});
export function resim(ad:string,sinif=''){
  const src=dosyalar['../../../assets/sef/'+(ad.includes('/')?ad:'sofra/'+ad)+'.webp'];
  return h('img',{src,alt:'',draggable:false,class:sinif});
}
export const adlar:Record<Meyve,string>={
  cilek:cevir('Çilek','Strawberry'), kivi:cevir('Kivi','Kiwi'),
  mandalina:cevir('Mandalina','Tangerine'), armut:cevir('Armut','Pear')
};
export const kim=['Mino','Lokum'];
export const sofraSozleri={
  meyveSec:'Pick fruit for both.',
  meyvePaylas:'Share the fruit equally.',
  esiniKoy:'Put its match on the other plate.',
  esit:'Both have the same!',
  ikram:'Serve both plates.',
  afiyet:'Enjoy!',
} as const;
export type SofraSozu=typeof sofraSozleri[keyof typeof sofraSozleri];
export interface Masa extends Oyun{
  yemek:Yemek;
  yas:Yas;
  m:Sofra;
  kaydet:()=>void;
  yenile:()=>void;
  say:(n:number,toplam:number)=>void;
  yaz:(s:string)=>void;
  seslendir:(metin:SofraSozu)=>void;
  sozuKes:()=>void;
}
// Pişmiş kalıbın tam ortasında dış çizginin başladığı ve bittiği yüzdeler.
const sinir={kalp:[21.1,92.2],cicek:[.3,99.7],ayi:[7.7,97],yildiz:[.74,91.4],gozleme:[0,99.5]};
export function uclar(y:Yemek){
  return sinir[y.tur==='ekmek'?y.urun.sekil:'gozleme'];
}
export function dilim(y:Yemek,yas:Yas,i:Yon){
  const parca=butunUrun(y,yas);
  const [bas,son]=uclar(y);
  const cizgi=h('i.ps-kenar');
  cizgi.style.top=bas+'%';cizgi.style.bottom=(100-son)+'%';
  return h('span.ps-dilim',{'data-yon':i,'data-tur':y.tur},parca,cizgi);
}
export function butunUrun(y:Yemek,yas:Yas){
  return y.tur==='ekmek'?ekmek(y.urun):h('span.gz-yemek',{},yufka(y.urun,yas,true));
}
export function meyve(t:Meyve){return resim('krep/'+t,'ps-meyve');}
export function garnitur(y:Yemek){
  if(y.tur!=='gozleme')return;
  const a=h('span.ps-susler',{},nesne('manti/tabak','be-tam'));
  const n=y.urun.sus.length;
  for(const [i,m] of y.urun.sus.entries()){
    const g=ic(m,'ps-sus');
    const konum=n===3?[[50,29],[33,62],[67,62]]:n===2?[[31,50],[69,50]]:[[50,50]];
    const [x,z]=konum[i];koy(g,{x,y:z});a.append(g);
  }
  return a;
}
export function yer(n:number,j:number) {
  return {x:50+(j-(n-1)/2)*27,y:73-Math.abs(j-(n-1)/2)*6};
}
export function tabak(o:Masa,i:Yon,son=false){
  const t=h('span.ps-tabak',{'data-kim':i},nesne('manti/tabak','be-tam'));
  const yan=o.m.yarim.indexOf(i);
  if(yan===0||yan===1)t.append(dilim(o.yemek,o.yas,yan));
  if(son){
    taneler(o.m).forEach((v,j)=>{
      if(o.m.tabak[j]!==i)return;
      const f=meyve(v);koy(f,yer(adet(o.yas),o.m.yuva[j]!));t.append(f);
    });
  }
  return t;
}
