import { cevir } from '../../../src/dil/tercih';
import { BUZ_ADIM, type BuzHali } from '../deney-mantik';
import { cizim, yer } from './cizimler';
import { AZ_HAREKET, dokunSec, type Sahne } from './sahne';
import { efekt } from './ses';

// 5 karelik gözlem şeridi. Tabağa dokunmak gözlemi değiştirir, zaman
// sabit kalır. Zamanı ileri geri alınca masadaki üç yer birlikte değişir.
export function anlariKur<Y extends string>(s:Sahne, nerede:Map<HTMLElement,Y>,
  hal:(konum:Y,adim:number)=>BuzHali, ilk:Y, bak:(an:number)=>void){
  const {kok}=s;
  const serit=yer(document.createElement('div'),{x:442,y:132,w:736,h:318});
  serit.className='cm-bz-anlar';
  const cizgi=document.createElement('div');
  cizgi.className='cm-bz-zaman';
  cizgi.tabIndex=0;
  cizgi.setAttribute('role','slider');
  cizgi.setAttribute('aria-label',cevir('Erimeyi ileri geri izle','Explore how the ice melted'));
  cizgi.setAttribute('aria-valuemin','0');
  cizgi.setAttribute('aria-valuemax',String(BUZ_ADIM));
  const kareler=Array.from({length:BUZ_ADIM+1},()=>{
    const kutu=document.createElement('span');
    const resim=new Image();resim.alt='';resim.draggable=false;
    kutu.append(resim);cizgi.append(kutu);
    return {kutu,resim};
  });
  const secenekler=document.createElement('div');
  secenekler.className='cm-bz-yerler';
  serit.append(secenekler,cizgi);
  kok.append(serit);
  let parmak:{id:number;eski:number}|null=null;
  let an=BUZ_ADIM;
  const ciz=(deger:number)=>{
    an=deger;
    cizgi.setAttribute('aria-valuenow',String(deger));
    cizgi.setAttribute('aria-valuetext',deger===0?cevir('Başlangıç','Start'):deger===BUZ_ADIM?cevir('Son','End'):deger+' / '+BUZ_ADIM);
    cizgi.style.setProperty('--an',String(an));
    kareler.forEach(({kutu},i)=>kutu.classList.toggle('an-secili',i===deger));
  };
  const yerler=Array.from(kok.querySelectorAll<HTMLButtonElement>('.cm-buz-yeri'));
  const sec=(y:Y)=>{
    kok.dataset.izlenen=y;
    for(const b of yerler)b.classList.toggle('cm-bz-izlenen',b.dataset.yer===y);
    for(const b of secenekler.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.yer===y));
    kareler.forEach(({kutu,resim},i)=>{
      const h=hal(y,i);
      kutu.dataset.hal=h;
      resim.src=cizim(h==='yok'?'bz-ilik-su-kabi':h==='su'?'bz-su-birikintisi':'bz-buz-'+h)!;
    });
  };
  // Soldan sağa masayla aynı sıra. Damlanın hangi örneğe ait olduğu
  // parmak karşılaştırma sırasında tabağı örttüğünde de kaybolmasın.
  for(const nesne of yerler){
    const y=nesne.dataset.yer as Y;
    const b=document.createElement('button');b.type='button';
    b.dataset.yer=y;
    const ad=nesne.getAttribute('aria-label');
    if(ad)b.setAttribute('aria-label',ad);
    const simge=new Image();simge.alt='';simge.draggable=false;
    simge.src=y==='gunes'?kok.querySelector<HTMLImageElement>('.cm-bz-gunes')!.src
      :cizim(y==='su'?'bz-ilik-su-kabi':y==='golge'?'bz-golgelik':y==='duz'?'bz-tabak':'bz-tuzluk')!;
    b.append(simge);
    const odak=()=>{
      if(!s.canli()||parmak)return;
      sec(y);
      efekt('tik');
      if(!AZ_HAREKET)nesne.animate([{scale:'1'},{scale:'1.065'},{scale:'1'}],{duration:265});
    };
    nesne.disabled=false;
    dokunSec(b,odak);
    dokunSec(nesne,odak);
    for(const [buz,konum] of nerede){
      if(konum!==y||!(buz instanceof HTMLButtonElement))continue;
      buz.disabled=buz.dataset.hal==='yok';
      dokunSec(buz,odak);
    }
    secenekler.append(b);
  }
  sec(ilk);ciz(an);
  const git=(a:number)=>{
    const sinir=Math.max(0,Math.min(BUZ_ADIM,a));
    if(sinir===an||!s.canli())return;
    bak(sinir);
    efekt('tik',.32);
  };
  const nokta=(e:PointerEvent)=>{
    const r=cizgi.getBoundingClientRect();
    git(Math.floor((e.clientX-r.x)*(BUZ_ADIM+1)/r.width));
  };
  cizgi.onpointerdown=e=>{
    if(!e.isPrimary||parmak||e.button!==0)return;
    parmak={id:e.pointerId,eski:an};
    cizgi.setPointerCapture(e.pointerId);nokta(e);
  };
  cizgi.onpointermove=e=>{if(e.pointerId===parmak?.id)nokta(e);};
  cizgi.onpointerup=cizgi.onpointercancel=cizgi.onlostpointercapture=e=>{
    if(!parmak||e.pointerId!==parmak.id)return;
    if(e.type==='pointerup')nokta(e);
    else if(s.canli())bak(parmak.eski);
    parmak=null;
  };
  cizgi.onkeydown=e=>{
    if(parmak)return;
    const tuslar:Record<string,number>={ArrowRight:an+1,ArrowUp:an+1,ArrowLeft:an-1,ArrowDown:an-1,Home:0,End:BUZ_ADIM};
    if(!(e.key in tuslar))return;
    e.preventDefault();git(tuslar[e.key]);
  };
  if(!AZ_HAREKET)serit.animate([{translate:'0 -10%',opacity:0},{translate:'0 0',opacity:1}],{duration:270});
  return {ciz,tutuluyor:()=>!!parmak};
}
