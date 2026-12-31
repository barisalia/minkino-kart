import {h} from '../../src/ui/dom';
import {dugme} from './gorsel';
import {hareket,icinde,jest,merkez,zaman} from './hareket';
import {tartIstegi,tartResmi,tartMeyveAdi,tartMeyveleri,tartMeyvesiniCiz,type TartMeyvesi,type TartDilimi,type TartIstegi} from './tart-tarifi';
import './tatli-tart.css';


type Cizim=(yol:string,sinif?:string)=>HTMLImageElement;

export function tartKenariniYap(resim:Cizim,izMaskesi:number,kaydet:(n:number)=>void,bitir:()=>void){
  const tus=dugme('Hamuru tart kalıbına bastır','ta-tart-kalip',resim('sef/tatli/tart-cig','ta-tart-kalip-resmi'));
  const hedefler=[[18,32],[50,16],[82,32],[72,66],[28,66]];
  const izler=hedefler.map(([x,y],i)=>{
    const iz=h('i.ta-parmak-izi.sef-halka',{'aria-hidden':true});
    iz.style.left=x+'%';iz.style.top=y+'%';
    if(izMaskesi&(1<<i))iz.dataset.basildi='true';
    tus.append(iz);return iz;
  });
  const goster=()=>{const i=izler.findIndex(el=>!el.dataset.basildi);izler.forEach((el,n)=>el.classList.toggle('sef-sirada',n===i));if(i<0)delete tus.dataset.el;else tus.dataset.el=hedefler[i].join(',');};
  goster();
  function ilerle(){
    if(izMaskesi!==31||tus.disabled)return;
    tus.disabled=true;setTimeout(()=>{if(tus.isConnected)bitir();},320);
  }
  function bas(i:number){
    if(i<0||izMaskesi&(1<<i))return;
    izMaskesi|=1<<i;izler[i].dataset.basildi='true';kaydet(izMaskesi);goster();ilerle();
  }
  function bul(e:PointerEvent){
    const r=tus.getBoundingClientRect();
    const x=100*(e.clientX-r.left)/r.width,y=100*(e.clientY-r.top)/r.height;
    // Parmak nereye değerse değsin en yakın basılmamış kenar çöker.
    let yer=-1,en=e.type==='pointerdown'?Infinity:17;
    hedefler.forEach(([hx,hy],i)=>{const u=Math.hypot(hx-x,hy-y);if(!izler[i].dataset.basildi&&u<en){en=u;yer=i;}});
    bas(yer);
  }
  tus.onpointerdown=e=>{if(e.isPrimary&&e.button===0){tus.setPointerCapture(e.pointerId);bul(e);}};
  tus.onpointermove=e=>{if(tus.hasPointerCapture(e.pointerId))bul(e);};
  tus.onclick=e=>{if(e.detail===0)bas(izler.findIndex(el=>!el.dataset.basildi));};
  ilerle();return tus;
}

/** Meyveye dokun, tartın sıradaki boş yerine kendi gider; beşincide tart biter. */
export function tartSusle(calisma:HTMLElement,raf:HTMLElement,resim:Cizim,dilimler:TartDilimi[],istek:TartIstegi|undefined,kaydet:(d:TartDilimi[])=>void,bitti:()=>void,fazlaPisti=false,cig=false){
  const tart=h('div.ta-tart',{},resim('sef/tatli/'+(fazlaPisti?'tart-kremali-kavruk':cig?'tart-kremali-cig':'tart-kremali'),'ta-tart-tabani'));
  const hedefler=tartIstegi(istek);
  const fis=()=>calisma.closest('.tatli-tezgahi')?.querySelector('.ta-fis');
  const kaynaklar=new Map<TartMeyvesi,HTMLButtonElement>();
  let mesgul=false;
  calisma.append(tart);
  const kalan=(m:TartMeyvesi)=>istek?hedefler.filter(d=>d.meyve===m).length-dilimler.filter(d=>d.meyve===m).length:5-dilimler.length;
  const bosYer=(m:TartMeyvesi)=>{
    const dolu=(d:TartDilimi)=>dilimler.some(v=>Math.hypot(v.x-d.x,(v.y-d.y)*.67)<8);
    return (istek?hedefler.find(d=>d.meyve===m&&!dolu(d)):undefined)??hedefler.find(d=>!dolu(d));
  };
  function ciz(){
    tart.querySelectorAll('.tart-dilimi').forEach(el=>el.remove());
    tart.append(...dilimler.map(tartMeyvesiniCiz));
    let gosterildi=false;
    for(const [m,b] of kaynaklar){
      b.dataset.bitti=String(kalan(m)<=0&&!!istek&&hedefler.some(d=>d.meyve===m));
      if(!gosterildi&&kalan(m)>0&&(istek||tartMeyveleri.indexOf(m)===dilimler.length%tartMeyveleri.length)){gosterildi=true;b.dataset.el='';b.dataset.elHedef='.ta-tart';}else delete b.dataset.el;
    }
    for(const el of fis()?.querySelectorAll<HTMLElement>('[data-meyve]')??[])
      el.dataset.tamam=String(dilimler.filter(d=>d.meyve===el.dataset.meyve).length===Number(el.dataset.adet));
  }
  function koy(m:TartMeyvesi,b:HTMLButtonElement){
    if(mesgul||dilimler.length>=5)return;
    const yer=bosYer(m);
    if(!yer)return;
    mesgul=true;
    const r=tart.getBoundingClientRect(),c=merkez(b);
    const x=r.left+r.width*yer.x/100-c.x,y=r.top+r.height*yer.y/100-c.y;
    const ucan=h('img.ta-tart-ucan',{src:tartResmi(m),alt:'',draggable:false});b.append(ucan);
    void hareket(ucan,[{translate:'0 0'},{translate:x+'px '+y+'px',scale:'.8'}],320).then(()=>{
      ucan.remove();if(!tart.isConnected)return;
      mesgul=false;dilimler.push({meyve:m,x:yer.x,y:yer.y});kaydet(dilimler.map(d=>({...d})));ciz();
      if(dilimler.length>=5){mesgul=true;setTimeout(()=>{if(tart.isConnected)bitti();},zaman(650));}
    });
  }
  for(const m of tartMeyveleri){
    const b=dugme(tartMeyveAdi[m]+' dilimi koy','ta-sec ta-tart-kaynak',h('img',{alt:'',src:tartResmi(m)}));
    kaynaklar.set(m,b);raf.append(b);
    jest(b,{tasi:(p,ilk)=>{if(!mesgul)b.style.translate=(p.x-ilk.x)+'px '+(p.y-ilk.y)+'px';},
      birak:(p,_ilk,tik)=>{b.style.translate='';if(tik||icinde(tart,p))koy(m,b);},iptal:()=>{b.style.translate='';},klavye:()=>koy(m,b)});
  }
  ciz();if(dilimler.length>=5)bitti();
}
