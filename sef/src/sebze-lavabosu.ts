import {h} from '../../src/ui/dom';
import {cevir as dil} from '../../src/dil';
import {dugme,ikon,resim} from './gorsel';
import {efekt} from '../../src/audio/efekt';
import {menuYasiOku} from '../../src/engine/menu-yas';
import {jest,zaman} from './hareket';
import parilti from '../../assets/sef/bahce-ekmegi/parilti.webp';
import sicrama from '../../assets/sef/bahce-ekmegi/su-damla.webp';
import type {MalzemeId} from './tarif';
import './sebze-lavabosu.css';

const kir=new URL('../../assets/sef/yikama/kir.webp',import.meta.url).href;
export const sebzeLekeleri:Record<MalzemeId,readonly [number,number][]>={
  domates:[[28,53],[60,41],[59,70]],marul:[[32,48],[60,38],[52,68]],
  havuc:[[38,65],[52,52],[63,43]],salatalik:[[31,61],[49,49],[64,41]],patates:[[35,49],[60,38],[55,68]],
};
export function yikamaIsareti(){return h('span.yikama-damla',{'aria-hidden':true});}
export function sebzeLavabosu(id:MalzemeId,ilk:number,kaydet:(bit:number)=>void,kapat:()=>void,sesli:()=>boolean){
  const alan=h('section.sebze-lavabosu',{'aria-label':'Sebze lavabosu'});
  const geri=dugme('Kesme tahtasına dön','lavabo-geri',ikon('geri'));
  const ac=dugme('Musluğu aç','lavabo-musluk',yikamaIsareti());ac.setAttribute('aria-pressed','false');
  const minik=(menuYasiOku()??4)<=3;
  const su=h('span.lavabo-su',{'aria-hidden':true});
  const ilerleme=h('div.lavabo-sayac',{'role':'status'});
  for(let i=0;i<3;i++)su.append(h('i'));
  const yiyecek=h('div.lavabo-sebze',{role:'group','aria-label':'Yıkanacak sebze'},resim(id));
  const kirler=h('span.lavabo-lekeler');yiyecek.append(kirler);
  const cevir=dugme('Sebzeyi döndür','lavabo-cevir',ikon('tekrar'));
  const bitti=dugme('Temiz sebzeyi kesme tahtasına al','lavabo-onay',ikon('onay'));
  alan.append(geri,su,yiyecek,ac,cevir,bitti,ilerleme);
  alan.addEventListener('pointerdown',e=>{if(!e.isPrimary){e.stopImmediatePropagation();e.preventDefault();}},true);
  let maske=ilk,akiyor=false,aci=0;
  const hedefler=sebzeLekeleri[id].map(([x,y],i)=>{
    const b=dugme((i+1)+'. toprak lekesini temizle','lavabo-leke',h('img',{src:kir,alt:'',draggable:false}));
    b.style.left=x+'%';b.style.top=y+'%';b.hidden=!!(maske&(1<<i));b.dataset.leke=String(i);kirler.append(b);
    b.onclick=e=>{if(e.detail===0)temizle(i);};return b;
  });
  function goster(){
    alan.dataset.su=String(akiyor);alan.dataset.temiz=String(maske===7);
    ac.setAttribute('aria-label',akiyor?'Musluğu kapat':'Musluğu aç');ac.setAttribute('aria-pressed',String(akiyor));
    cevir.hidden=maske===7;bitti.hidden=maske!==7;yiyecek.style.setProperty('--donus',aci+'deg');
    for(const [i,b] of hedefler.entries())b.hidden=!!(maske&(1<<i));
    ilerleme.replaceChildren(...hedefler.map(b=>b.hidden?ikon('onay'):h('img',{src:kir,alt:''})));
    const sayi=hedefler.filter(b=>b.hidden).length;
    ilerleme.setAttribute('aria-label',dil('Üç lekeden '+sayi+' tanesi temizlendi',sayi+' of 3 spots washed off'));
    ac.disabled=maske===7;
  }
  const bas=(b:HTMLButtonElement,fn:()=>void)=>jest(b,{birak:(_p,_ilk,tik)=>{if(tik)fn();},klavye:fn});
  bas(geri,kapat);bas(bitti,kapat);
  bas(ac,()=>{akiyor=!akiyor;if(sesli())akiyor?efekt.sicrama():efekt.dokunma();goster();});
  bas(cevir,()=>{
    const once=aci;aci+=45;goster();
    yiyecek.animate([once,aci].map(a=>({transform:'translate(-50%,-50%) rotate('+a+'deg)'})),{duration:zaman(245),easing:'ease-out'});
  });
  function damlalar(i:number){
    const b=hedefler[i].getBoundingClientRect(),r=alan.getBoundingClientRect();
    const el=h('img.lavabo-sicrama',{alt:'',src:sicrama});
    el.style.left=(b.x+b.width/2-r.left)+'px';el.style.top=(b.y+b.height/2-r.top)+'px';
    alan.append(el);
    el.animate([{scale:'.25',opacity:0},{scale:'1',opacity:1,offset:.3},{translate:'-50% -120%',opacity:0}],
      {duration:zaman(480),easing:'ease-out'}).onfinish=()=>el.remove();
    if(maske===7){
      const yildiz=h('img.lavabo-parla',{alt:'',src:parilti});alan.append(yildiz);
      yildiz.animate([{scale:'.3',opacity:0},{scale:'1',opacity:1,offset:.4},{scale:'.9',opacity:0}],
        {duration:zaman(930),easing:'ease-out'}).onfinish=()=>yildiz.remove();
    }
  }
  function temizle(i:number){
    if(maske&(1<<i))return;
    if(!akiyor){hatirlat();return;}
    maske|=1<<i;damlalar(i);kaydet(maske);if(sesli())maske===7?efekt.dogru():efekt.sicrama();
    if(maske===7)akiyor=false;goster();if(maske===7)bitti.focus();
  }
  function hatirlat(){
    ac.firstElementChild?.animate([{scale:'1'},{scale:'1.65'},{scale:'1'}],{duration:zaman(460),iterations:2});
  }
  let tut:{id:number;sonX:number;sonY:number;basAci:number;ilk:number;kir:boolean;ilkLeke:number;yol:number;once:number[]}|undefined;
  const iz=[0,0,0];
  function yakin(x:number,y:number){
    return hedefler.findIndex((b,i)=>{
      if(maske&(1<<i))return false;
      const r=b.getBoundingClientRect(),dx=(x-r.left-r.width/2)/(r.width*.52),dy=(y-r.top-r.height/2)/(r.height*.58);
      return dx*dx+dy*dy<=1;
    });
  }
  function kutup(x:number,y:number){
    const r=yiyecek.getBoundingClientRect();return Math.atan2(y-r.top-r.height/2,x-r.left-r.width/2)*180/Math.PI;
  }
  yiyecek.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||maske===7)return;
    const ilkLeke=yakin(e.clientX,e.clientY);
    tut={id:e.pointerId,sonX:e.clientX,sonY:e.clientY,basAci:kutup(e.clientX,e.clientY),ilk:aci,kir:akiyor&&ilkLeke>=0,ilkLeke,yol:0,once:iz.slice()};
    if(!akiyor&&ilkLeke>=0)hatirlat();
    yiyecek.setPointerCapture(e.pointerId);
  };
  yiyecek.onpointermove=e=>{
    if(!tut||tut.id!==e.pointerId)return;
    const i=yakin(e.clientX,e.clientY),mesafe=Math.hypot(e.clientX-tut.sonX,e.clientY-tut.sonY);
    tut.yol+=mesafe;
    if(tut.kir&&akiyor&&i>=0){
      const r=hedefler[i].getBoundingClientRect();iz[i]+=Math.min(mesafe,r.width*.45)/Math.max(r.width,16);
      hedefler[i].style.opacity=String(1-Math.min(.65,iz[i]*.85));
      if(iz[i]>=.48)temizle(i);
    }else if(!tut.kir){
      const simdi=kutup(e.clientX,e.clientY);
      aci+=(simdi-tut.basAci+540)%360-180;tut.basAci=simdi;
      yiyecek.style.setProperty('--donus',aci+'deg');
    }
    tut.sonX=e.clientX;tut.sonY=e.clientY;
  };
  yiyecek.onpointerup=e=>{
    if(tut?.id!==e.pointerId)return;
    if(tut.kir&&tut.yol<7&&minik)temizle(tut.ilkLeke);
    tut=undefined;
  };
  yiyecek.onlostpointercapture=yiyecek.onpointercancel=e=>{
    if(tut?.id!==e.pointerId)return;
    for(let i=0;i<3;i++)if(!(maske&(1<<i))){
      iz[i]=tut.once[i];hedefler[i].style.opacity=String(1-Math.min(.65,iz[i]*.85));
    }
    aci=tut.ilk;tut=undefined;goster();
  };
  goster();return alan;
}
