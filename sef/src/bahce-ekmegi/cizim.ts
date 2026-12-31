import {cevir} from '../../../src/dil';
import { h } from '../../../src/ui/dom';
import { dugme, ikon, type Simge } from '../gorsel';
import { jest, type Nokta } from '../hareket';
import { cizimHazirla } from '../sahne-gecis';
import { adlar, genislik, type Ekmek, type Sekil, type Sus, type Tat } from './tarif';

const resimler = import.meta.glob<string>('../../../assets/sef/bahce-ekmegi/*.webp', {eager:true,query:'?url&no-inline',import:'default'});
const arsiv = import.meta.glob<string>('../../../assets/sef/{agiz/mino-tesekkur-*,agiz/lokum-tesekkur-*,tepsi/tadim/mino-tepki-*,tepsi/tadim/lokum-tepki-*,manti/tabak}.webp',{eager:true,query:'?url&no-inline',import:'default'});
export function yol(ad:string) {
  return ad.includes('/')?arsiv['../../../assets/sef/'+ad+'.webp']:resimler['../../../assets/sef/bahce-ekmegi/'+ad+'.webp'];
}
export function nesne(ad:string,sinif='') {
  return h('img',{class:sinif,src:yol(ad),alt:'',draggable:'false'});
}
/** Dik ekranda iki hamur tarifinin mutfak fonu dik.css'ten gelir; açılmadan önce çözülmüş olsun. */
export const dikFonHazir=()=>matchMedia('(orientation:portrait)').matches?cizimHazirla([yol('masa-dik')]):Promise.resolve();
export function buton(ad:string,sinif:string,fn:()=>void,...ic:Node[]) {
  const b=dugme(ad,sinif,...ic);
  jest(b,{birak:(_p,_ilk,tik)=>{if(tik)fn();},klavye:fn});
  return b;
}
export function rozet(ad:string,simge:Simge,fn:()=>void,sinif=''){
  return buton(ad,'be-rozet '+sinif,fn,ikon(simge));
}
export function nokta(el:Element,p:Nokta):Nokta {
  const r=el.getBoundingClientRect();
  return {x:(p.x-r.x)*100/r.width,y:(p.y-r.y)*100/r.height};
}
export function koy(el:HTMLElement,p:Nokta) {
  el.style.left=p.x+'%';el.style.top=p.y+'%';
}
export function alan(el:Element,p:Nokta,pay=0) {
  const r=el.getBoundingClientRect();
  return p.x>=r.left-pay&&p.x<=r.right+pay&&p.y>=r.top-pay&&p.y<=r.bottom+pay;
}
export function yerlesim(s:Sus) {
  const parca=nesne(s.tat,'be-sus');
  parca.dataset.tat=s.tat;
  if(s.ayna)parca.style.transform='scaleX(-1)';
  parca.style.width=genislik[s.tat]+'%';parca.style.rotate=s.aci+'deg';koy(parca,s);
  return parca;
}
/** Aynı yüzde koordinatları ve aynı çerçeve tezgâhtan arşive kadar korunur. */
export function ekmek(urun:Ekmek,pismis=true){
  const taban=nesne((pismis?'ekmek-':'cig-')+urun.sekil,'be-taban');
  const kat=h('span.be-ekmek',{'data-sekil':urun.sekil},taban,...urun.sus.map(yerlesim));
  kat.setAttribute('aria-label',adlar[urun.sekil]+cevir(' ekmeği',urun.sekil==='ayi'?' bread':'-shaped bread'));
  return kat;
}
// Farklı kalıplardaki çentikleri ve kulakları iki gerçek çizimin ortak alfa alanından oku.
// Bir dilimin kenarı bile hamurdan dışarı taşarsa en yakın boş noktaya yönlendir.
const cozum=144;
const maskeler=new Map<Sekil,Uint8Array>();
export async function maske(sekil:Sekil) {
  const eski=maskeler.get(sekil);if(eski)return eski;
  const veri=new Uint8Array(cozum*cozum).fill(1);
  const c=document.createElement('canvas');c.width=c.height=cozum;
  const k=c.getContext('2d',{willReadFrequently:true})!;
  for(const tur of ['ekmek-','cig-']){
    const im=nesne(tur+sekil);await im.decode();
    const carp=cozum/Math.max(im.naturalWidth,im.naturalHeight);
    const w=im.naturalWidth*carp,h=im.naturalHeight*carp;
    k.clearRect(0,0,cozum,cozum);k.drawImage(im,(cozum-w)/2,(cozum-h)/2,w,h);
    const px=k.getImageData(0,0,cozum,cozum).data;
    for(let i=0;i<veri.length;i++)if(px[i*4+3]<210)veri[i]=0;
  }
  maskeler.set(sekil,veri);return veri;
}
const kenar=Array.from({length:20},(_,i)=>[Math.cos(i*Math.PI/10),Math.sin(i*Math.PI/10)]);
export function yerlestir(m:Uint8Array, oncekiler:Sus[],tat:Tat,istek:Nokta):Nokta|null{
  const yaricap=genislik[tat]*.5;
  const dolu=(x:number,y:number)=>x>=0&&y>=0&&x<100&&y<100&&m[Math.floor(y*cozum/100)*cozum+Math.floor(x*cozum/100)]===1;
  function olur(x:number,y:number) {
    return dolu(x,y)&&kenar.every(([a,b])=>dolu(x+a*(yaricap+1),y+b*(yaricap+1)))&&
      oncekiler.every(s=>Math.hypot(s.x-x,s.y-y)>(yaricap+genislik[s.tat]*.5)*.84);
  }
  if(olur(istek.x,istek.y))return istek;
  for(let r=2;r<=100;r+=2)for(let n=0;n<36;n++){
    const x=istek.x+r*Math.cos(n*Math.PI/18),y=istek.y+r*Math.sin(n*Math.PI/18);
    if(olur(x,y))return {x,y};
  }
  return null;
}
export function tabak(e:Ekmek){
  return h('span.be-tabak',{},nesne('manti/tabak','be-porselen'),ekmek(e));
}
export async function hazirla(){
  const isimler=['masa','kase-ici','surahi','olcek-akan','su-maskesi','su-gol','su-damla','kasik','un-su','un-yumusak','hamur-karisik','hamur-yumak'];
  await Promise.all(isimler.map(n=>nesne(n).decode()));
}
