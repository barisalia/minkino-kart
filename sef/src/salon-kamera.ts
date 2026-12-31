import {TEST_MODU} from '../../src/ui/dom';
import './salon-kamera.css';

/* Salon kamerası. İlk tadımda konuğa yaklaşır: lokma, çiğneme ve sevinç yüzü telefonda da görünür. Yan salonun masaları
 * küçük olduğundan kamera orada masanın başında durur (`masadaDur`); yaklaşma da oradan başlar, oraya döner.
 * Sahne ile kutunun dışını sürdüren fon katmanı (uzun-fon) her karede aynı ölçekle çizilir, arada dikiş kalmaz;
 * geri ve ses düğmeleri, yıldızlar ve sıradaki adım yerinde ve boyunda kalır. */
const KAT=2,SURE=520;
interface Yer{k:number;x:number;y:number}
const DURAN:Yer={k:1,x:0,y:0};
const SABIT='.tepsi-ust,.tepsi-yeni';
/** Yemeğin durduğu yer: sofradaki tabaklar ya da daha elden verilmemiş tepsi. */
const YEMEK='.tepsi-tabla,.salonda-servis-et';
let kamera:Kamera|undefined;

class Kamera{
  simdi:Yer=DURAN;ev:Yer=DURAN;
  private kare=0;private bekleyen?:()=>void;
  private yerler=new Map<HTMLElement,{x:number;y:number}>();
  private izleyici=new MutationObserver(()=>this.bak());
  sahne:HTMLElement;readonly cerceve:HTMLElement;
  constructor(sahne:HTMLElement,cerceve:HTMLElement){
    this.sahne=sahne;this.cerceve=cerceve;
    this.izleyici.observe(document.body,{childList:true,subtree:true});
  }
  /** Çocuk geri döner ya da sahne değişirse kamera aynı karede yerine oturur; yemek kalkarsa yumuşakça geri çekilir. */
  private bak(){
    if(!this.sahne.isConnected)requestAnimationFrame(()=>{if(kamera===this&&!this.sahne.isConnected)this.kapat();});
    else if(!this.sahne.querySelector(YEMEK)&&(this.ev.k!==1||!this.bekleyen)){this.ev=DURAN;void this.git(DURAN);}
    else this.ciz();
  }
  private fonlar(){return Array.from(document.querySelectorAll<HTMLElement>('body>.uzun-fon'));}
  private konum(e:HTMLElement){
    let u=this.yerler.get(e);
    if(!u){
      const r=e.getBoundingClientRect(),{k,x,y}=e.closest('body>.uzun-fon')||e===this.cerceve?DURAN:this.simdi;
      u={x:(r.left-x)/k,y:(r.top-y)/k};this.yerler.set(e,u);
    }
    return u;
  }
  private yaz(e:HTMLElement,k:number,x:number,y:number){
    e.style.transformOrigin='0 0';e.style.scale=String(k);e.style.translate=x+'px '+y+'px';
  }
  ciz(){
    const {k,x,y}=this.simdi,sabitler=Array.from(this.sahne.querySelectorAll<HTMLElement>(SABIT));
    if(k===1){for(const e of [this.cerceve,...this.fonlar(),...sabitler])this.sil(e);return;}
    // Ölçü, eleman daha büyütülmemişken alınır.
    for(const e of [this.cerceve,...this.fonlar(),...sabitler])this.konum(e);
    for(const e of [this.cerceve,...this.fonlar()]){const u=this.konum(e);e.classList.add('salon-kamera');this.yaz(e,k,x+u.x*(k-1),y+u.y*(k-1));}
    for(const e of sabitler){const u=this.konum(e);this.yaz(e,1/k,(u.x-x)/k-u.x,(u.y-y)/k-u.y);}
  }
  private sil(e:HTMLElement){e.classList.remove('salon-kamera');e.style.scale='';e.style.translate='';e.style.transformOrigin='';}
  /** Ekrandaki kutuyu kameranın açılmadığı hâline çevirir. */
  olc(e:Element){
    const r=e.getBoundingClientRect(),{k,x,y}=this.simdi;
    return {left:(r.left-x)/k,top:(r.top-y)/k,width:r.width/k,height:r.height/k,bottom:(r.bottom-y)/k};
  }
  git(hedef:Yer,ms=SURE):Promise<void>{
    cancelAnimationFrame(this.kare);this.bekleyen?.();
    const veri=document.documentElement.dataset;
    const bas=this.simdi,t0=performance.now();
    if(hedef!==this.ev)veri.salonYakin='';
    veri.salonKamera='';
    return new Promise(tamam=>{
      const bitti=()=>{
        this.bekleyen=undefined;
        if(kamera===this&&hedef===this.ev)delete veri.salonYakin;
        if(kamera===this&&hedef.k===1&&this.ev.k===1)this.kapat();
        tamam();
      };
      this.bekleyen=()=>{this.bekleyen=undefined;tamam();};
      const adim=(an:number)=>{
        if(kamera!==this){tamam();return;}
        const t=ms?Math.min(1,Math.max(0,(an-t0)/ms)):1,e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
        this.simdi=t===1?hedef:{k:bas.k+(hedef.k-bas.k)*e,x:bas.x+(hedef.x-bas.x)*e,y:bas.y+(hedef.y-bas.y)*e};
        this.ciz();
        if(t<1)this.kare=requestAnimationFrame(adim);else bitti();
      };
      if(ms)this.kare=requestAnimationFrame(adim);else adim(t0);
    });
  }
  kapat(){
    cancelAnimationFrame(this.kare);this.izleyici.disconnect();
    const bekleyen=this.bekleyen;this.simdi=this.ev=DURAN;this.ciz();
    if(kamera===this){kamera=undefined;delete document.documentElement.dataset.salonYakin;delete document.documentElement.dataset.salonKamera;}
    bekleyen?.();
  }
}
const sakin=()=>TEST_MODU||matchMedia('(prefers-reduced-motion:reduce)').matches;
function kamerayiAl(sahne:HTMLElement){
  const cerceve=sahne.closest<HTMLElement>('.mutfak-sahnesi');
  if(!cerceve)return;
  // Sahne aynı masada yeniden çizildiyse kamera kaldığı yerden sürer.
  if(kamera&&kamera.cerceve===cerceve&&(kamera.sahne===sahne||!kamera.sahne.isConnected)){kamera.sahne=sahne;return kamera;}
  kamera?.kapat();
  return kamera=new Kamera(sahne,cerceve);
}
interface Kadraj{kat?:number;orta?:number;x?:number}
/** Başın tepesi ile tabağın altı ekranın ortasına gelsin, büyüyünce ikisi de taşmasın. `orta`: merkez konuktan masanın ortasına ne kadar kaysın. */
function kadraj(kam:Kamera,kim:string,{kat:enCok=KAT,orta:masaPayi=0,x:hedefX}:Kadraj):Yer|undefined{
  const beden=kam.sahne.querySelector<HTMLElement>('.restoran-oyuncusu[data-karakter="'+kim+'"] .restoran-oyuncu-bedeni');
  const masa=kam.sahne.querySelector<HTMLElement>(YEMEK);
  if(!beden||!masa)return;
  const b=kam.olc(beden),m=kam.olc(masa),kutu=kam.olc(kam.cerceve);
  const ust=b.top,alt=Math.max(m.bottom,b.bottom*.5+m.bottom*.5),k=Math.min(enCok,kutu.height*.9/Math.max(1,alt-ust));
  if(k<1.12)return;
  const x=(b.left+b.width/2)*(1-masaPayi)+(m.left+m.width/2)*masaPayi,orta=(ust+alt)/2;
  // Kamera odanın çizili yerinden dışarı bakmaz: kutu ekranı örtüyorsa kenarı ekranın kenarında durur.
  const tut=(v:number,boy:number,bas=0,son=boy)=>(son-bas)*k>=boy?Math.min(-bas*k,Math.max(boy-son*k,v)):Math.min(0,Math.max(boy*(1-k),v));
  return {k,x:tut((hedefX===undefined?x:kutu.left+kutu.width*hedefX)-k*x,innerWidth,kutu.left,kutu.left+kutu.width),y:tut(kutu.top+kutu.height*.54-k*orta,innerHeight)};
}

export function musteriyeYaklas(sahne:HTMLElement,kim:string,ayar:Kadraj={}):()=>Promise<void>{
  const bos=()=>Promise.resolve();
  if(sakin())return bos;
  const kam=kamerayiAl(sahne),yer=kam&&kadraj(kam,kim,kam.ev.k>1?{...ayar,kat:Math.max(kam.ev.k*1.16,ayar.kat??KAT),x:kam.ev===DURAN?undefined:.48}:ayar);
  if(!kam||!yer){if(kam&&kam.simdi.k===1&&kam.ev.k===1)kam.kapat();return bos;}
  void kam.git(yer);
  return ()=>kamera===kam&&kam.simdi!==kam.ev?kam.git(kam.ev):Promise.resolve();
}
/** Yan salon: kamera konuğun masasının başında durur. */
export function masadaDur(sahne:HTMLElement,kim:string,ayar:Kadraj):Promise<void>{
  const kam=kamerayiAl(sahne),yer=kam&&kadraj(kam,kim,ayar);
  if(!kam||!yer)return Promise.resolve();
  kam.ev=yer;
  return kam.git(yer,sakin()?0:SURE+160);
}
