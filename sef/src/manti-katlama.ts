import {jest,zaman,type Nokta} from './hareket';

const koseler=[
  {x:.12,y:.12,kose:'0 0,50% 0,0 50%',govde:'50% 0,100% 0,100% 100%,0 100%,0 50%',merkez:'25% 25%',eksen:'1,-1,0'},
  {x:.88,y:.12,kose:'50% 0,100% 0,100% 50%',govde:'0 0,50% 0,100% 50%,100% 100%,0 100%',merkez:'75% 25%',eksen:'1,1,0'},
  {x:.88,y:.88,kose:'100% 50%,100% 100%,50% 100%',govde:'0 0,100% 0,100% 50%,50% 100%,0 100%',merkez:'75% 75%',eksen:'-1,1,0'},
  {x:.12,y:.88,kose:'0 50%,50% 100%,0 100%',govde:'0 0,100% 0,100% 100%,50% 100%,0 50%',merkez:'25% 75%',eksen:'-1,-1,0'},
];

/** Aynı hamurun yalnızca seçilen üçgen köşesini, katlama çizgisi ekseninde çevir. */
export function mantiKatla(b:HTMLButtonElement,kat:number,ipucu:HTMLElement,sonuc:()=>void){
  const k=koseler[kat];
  ipucu.style.left=k.x*100+'%';ipucu.style.top=k.y*100+'%';
  ipucu.style.setProperty('--yon',45+90*kat+'deg');
  const hamur=b.firstElementChild as HTMLImageElement;
  let kanat:HTMLImageElement|undefined,son=0,cevriliyor=false;
  function hazirla(){
    if(kanat)return;
    const kopya=hamur.cloneNode() as HTMLImageElement;
    hamur.style.clipPath='polygon('+k.govde+')';
    kopya.className='manti-kanat';
    kopya.style.clipPath='polygon('+k.kose+')';kopya.style.transformOrigin=k.merkez;
    b.append(kopya);kanat=kopya;ipucu.hidden=true;
  }
  const aci=(oran:number)=>'rotate3d('+k.eksen+','+(-180*oran)+'deg)';
  function oran(p:Nokta){
    const r=b.getBoundingClientRect();
    const x=(p.x-r.x)/r.width,y=(p.y-r.y)/r.height;
    const dx=x-k.x,dy=y-k.y;
    return Math.min(1,Math.max(0,(dx*(.5-k.x)+dy*(.5-k.y))/(2*.38*.38)));
  }
  function geri(){
    if(cevriliyor)return;
    hamur.style.clipPath='';ipucu.hidden=false;kanat?.remove();kanat=undefined;son=0;
  }
  function bitir(){
    if(cevriliyor)return;
    hazirla();cevriliyor=true;b.disabled=true;
    const kap=b.parentElement;if(kap)kap.inert=true;
    const a=kanat!.animate([{transform:aci(son)},{transform:aci(1)}],{
      duration:zaman(90+(1-son)*195),easing:'ease-in-out',fill:'forwards'
    });
    const ac=()=>{cevriliyor=false;b.disabled=false;if(kap)kap.inert=false;};
    a.onfinish=()=>{if(b.isConnected)sonuc();else ac();};
    a.oncancel=()=>{ac();if(b.isConnected)geri();};
  }
  function hedef(p:Nokta,x:number,y:number,r:number){
    const a=b.getBoundingClientRect();
    return Math.hypot(p.x-a.left-a.width*x,p.y-a.top-a.height*y)<a.width*r;
  }
  jest(b,{
    tasi:(p,ilk)=>{
      if(!hedef(ilk,k.x,k.y,.4)||Math.hypot(p.x-ilk.x,p.y-ilk.y)<6)return;
      hazirla();son=oran(p);kanat!.style.transform=aci(son);
    },
    birak:(p,ilk,tik)=>{
      if(tik||(hedef(ilk,k.x,k.y,.4)&&hedef(p,.5,.5,.39)))bitir();else geri();
    },
    iptal:geri,klavye:sonuc
  });
}
