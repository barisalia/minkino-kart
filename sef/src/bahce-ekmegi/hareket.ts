import { sesIzni } from '../ses-izni';
import { baglam, efektCikisi } from '../../../src/audio/motor';
import { efekt } from '../../../src/audio/efekt';
import { bardagaDokmeSesi, karistirmaSesi, tavaTemasi } from '../mutfak-ses';
import { zaman, jest, merkez, type Nokta } from '../hareket';
import { nesne, alan, koy } from './cizim';
import { hareketRehberi } from '../rehber';

type Etki='tava'|'dok'|'karistir'|'ac'|'kalip'|'ding'|'tepsi'|'lokma'|'sec'|'sira'|'bitir';
export function mutfakSesi(ad:Etki,oran=0) {
  if(document.hidden||!sesIzni('efekt'))return;
  if(ad==='tava')return tavaTemasi(oran);
  if(ad==='dok')return bardagaDokmeSesi(true);
  if(ad==='karistir')return karistirmaSesi(false,1+oran*.3,true);
  if(ad==='sec')return efekt.dokunma();
  if(ad==='bitir')return efekt.dogru();
  if(ad==='ding')return efekt.tink();
  const c=baglam(),cikis=efektCikisi();
  if(!c||!cikis||c.state!=='running')return;
  function ses(f:number,son:number,ms:number,tip:OscillatorType,bas=0) {
    if(!c||!cikis)return;
    const o=c.createOscillator(),g=c.createGain(),an=c.currentTime+bas;
    o.type=tip;o.frequency.setValueAtTime(f,an);o.frequency.exponentialRampToValueAtTime(son,an+ms);
    g.gain.setValueAtTime(.0001,an);g.gain.exponentialRampToValueAtTime(.11,an+.009);
    g.gain.exponentialRampToValueAtTime(.0001,an+ms);
    o.connect(g);g.connect(cikis);o.start(an);o.stop(an+ms+.01);
  }
  if(ad==='sira'){const f=392*2**(oran/1.6);ses(f,f*1.1,.225,'sine');}
  if(ad==='kalip'){ses(254,76,.14,'triangle');ses(480,640,.12,'sine',.12);}
  if(ad==='ac')ses(115,180,.17,'sine');
  if(ad==='tepsi'){ses(318,196,.13,'triangle');ses(467,330,.14,'sine',.09);}
  if(ad==='lokma'){ses(240,105,.11,'triangle');ses(290,132,.08,'triangle',.105);}
}
export type Ses=(ad:Etki,oran?:number)=>void;
export interface Oyun {
  iptal:AbortSignal;
  sahne:HTMLElement; ses:Ses; gecerli:()=>boolean;
  bekle:(ms:number,okuma?:boolean)=>Promise<void>;
  hareket:(el:HTMLElement,k:Keyframe[],ms:number,egri?:string)=>Promise<void>;
  kilitle:(is:()=>Promise<void>)=>void;
  ipucu:(el:HTMLElement,son?:HTMLElement,yon?:'daire'|'merdane')=>void;
}
export function canlandir(sahne:HTMLElement,ses:Ses,iptal:AbortSignal):Oyun{
  let kilit=false;
  const gecerli=()=>!iptal.aborted&&sahne.isConnected;
  function kontrol(){if(!gecerli())throw new DOMException('Sahne kapandı','AbortError');}
  async function bekle(ms:number,okuma=false){
    kontrol();
    await new Promise<void>(ok=>{
      const bit=()=>{clearTimeout(id);iptal.removeEventListener('abort',bit);ok();};
      const id=window.setTimeout(bit,okuma?ms:zaman(ms));
      iptal.addEventListener('abort',bit,{once:true});
    });
    kontrol();
  }
  async function hareket(el:HTMLElement,k:Keyframe[],ms:number,easing='cubic-bezier(.2,.6,.28,1)'){
    kontrol();
    const a=el.animate(k,{duration:zaman(ms),easing,fill:'forwards'});
    const dur=()=>a.cancel();iptal.addEventListener('abort',dur,{once:true});
    try{await a.finished;}catch(e){if(gecerli())throw e;}
    finally{iptal.removeEventListener('abort',dur);}
    kontrol();
  }
  function kilitle(is:()=>Promise<void>){
    if(kilit||!gecerli())return;
    kilit=true;sahne.inert=true;
    void is().catch(e=>{if(e?.name!=='AbortError')console.error('Bahçe Ekmeği',e);})
      .finally(()=>{if(gecerli()){sahne.inert=false;kilit=false;}});
  }
  // Ortak el: hedef değişene kadar her duraklamada yeniden gelir, yanlış dokunuş onu bitirmez.
  let hedefYolu:()=>Nokta[]=()=>[];
  const rehber=hareketRehberi(sahne,()=>hedefYolu(),()=>gecerli()&&!kilit);
  iptal.addEventListener('abort',()=>rehber.kapat(),{once:true});
  function ipucu(el:HTMLElement,son?:HTMLElement,yon?:'daire'|'merdane'){
    hedefYolu=()=>{
      if(!el.isConnected||el.hidden||el instanceof HTMLButtonElement&&el.disabled)return [];
      const a=merkez(el);
      if(yon==='daire'){
        const r=sahne.getBoundingClientRect();
        return Array.from({length:17},(_,i)=>({x:a.x+r.width*.09*Math.cos(i*Math.PI/8),y:a.y+r.height*.16*Math.sin(i*Math.PI/8)}));
      }
      if(!son||son===el)return [a];
      const b=merkez(son);
      return yon==='merdane'?[a,{x:a.x,y:2*b.y-a.y}]:[a,b];
    };
    rehber.planla();
  }
  return {sahne,gecerli,ses,bekle,hareket,kilitle,ipucu,iptal};
}
const gozSureleri={kino:[3510,86,69,90,88,3310],mino:[3450,78,69,64,80,4020],lokum:[4980,80,71,64,84,4310]};
/** Her masada göz kırpma kendi saatinde. Tadım ve konuşma aynı resme yazmadan önce bırakır. */
export function bekleyen(o:Oyun,el:HTMLImageElement,ad:keyof typeof gozSureleri,gorsel:(a:string)=>HTMLImageElement=nesne){
  const sure=gozSureleri[ad];
  const kare=sure.map((_,i)=>gorsel(ad+'-bekle-'+i));
  let sayac=0,kapali=false;
  function dur(){
    kapali=true;clearTimeout(sayac);
    o.iptal.removeEventListener('abort',dur);
    document.removeEventListener('visibilitychange',gorunur);
  }
  function goster(i:number){
    if(kapali||!o.gecerli()||!el.isConnected)return dur();
    el.src=kare[i].src;
    if(document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    sayac=window.setTimeout(()=>goster((i+1)%kare.length),sure[i]);
  }
  function gorunur(){clearTimeout(sayac);goster(0);}
  o.iptal.addEventListener('abort',dur,{once:true});
  void Promise.all(kare.map(k=>k.decode())).then(()=>{
    if(kapali)return;
    document.addEventListener('visibilitychange',gorunur);
    goster(0);
  },dur);
  return dur;
}
export function sek(el:HTMLElement) {
  // Dokunma alanı, düğme görünür olduğu ilk karede de tam boy kalsın.
  const icerik=el instanceof HTMLButtonElement?[...el.children]:[el];
  for(const g of icerik)g.animate([{scale:'.8'},{scale:'1.045'},{scale:'1'}],{duration:zaman(265),easing:'ease-out'});
}
export function hatirlat(el:HTMLElement) {
  el.animate([{transform:'translateX(0)'},{transform:'translateX(-5%)'},{transform:'translateX(4%)'},{transform:'translateX(0)'}],{duration:zaman(285)});
}
/** Yemek istediği gibi değilse arkadaş sevinmez, başını iki yana sallar. */
export function basSalla(el:HTMLElement) {
  el.dataset.tepki='begenmedi';
  el.animate(Array.from({length:9},(_,i)=>({transform:'translateX('+(i===0||i===8?0:i%2?-1.8:1.8)+'%)'})),{duration:zaman(680),easing:'ease-in-out'});
}
export function parlat(oyun:Oyun,yer:Nokta){
  const p=nesne('parilti','be-parilti');oyun.sahne.append(p);koy(p,yer);
  const a=p.animate([{scale:'.38',opacity:0},{scale:'1',opacity:1,offset:.35},{opacity:0,transform:'translateY(-55%)'}],{duration:zaman(610)});
  a.onfinish=()=>p.remove();
}
/** Tutan parmağın uzaklığını koru. İptal ve boşa bırakmada hedef değişmez. */
export function tasi(oyun:Oyun,b:HTMLButtonElement,hedef:HTMLElement,oldu:()=>Promise<void>,kabul=hedef){
  const {sahne}=oyun;
  let dx=0,dy=0;
  const sifirla=()=>{b.style.transform='';b.classList.remove('be-tutuldu');kabul.classList.remove('be-hedef');};
  const birak=()=>{
    const a=b.getBoundingClientRect(),z=hedef.getBoundingClientRect();
    const x=z.left+z.width/2-a.left-a.width/2,y=z.top+z.height/2-a.top-a.height/2;
    oyun.kilitle(async()=>{
      kabul.classList.remove('be-hedef');
      await oyun.hareket(b,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+(dx+x)+'px,'+(dy+y)+'px)'}],275);
      sifirla();await oldu();
    });
  };
  jest(b,{
    basla:()=>{dx=dy=0;b.classList.add('be-tutuldu');kabul.classList.add('be-hedef');},
    tasi:(p,a)=>{dx=p.x-a.x;dy=p.y-a.y;b.style.transform='translate('+dx+'px,'+dy+'px)';},
    birak:(p,_a,kisa)=>{
      if(kisa||alan(hedef,p,18)||alan(kabul,p,18))birak();
      else {sifirla();oyun.ipucu(b,kabul);}
    },iptal:sifirla,klavye:()=>{dx=dy=0;birak();}
  });
  sahne.append(b);
}

/** Üst üste duran çizimlerden `i` olanı göster. Yenisi eskisinin üstünde belirir, eskisi ancak o tam oturunca kalkar. */
export function gecir(kareler:readonly HTMLElement[],i:number){
  if(!kareler[i].hidden&&kareler[i].dataset.gecis!=='cik')return;
  const eski=kareler.filter((k,j)=>j!==i&&!k.hidden);
  for(const k of kareler){k.getAnimations().forEach(a=>{if(a.id==='gecir')a.cancel();});delete k.dataset.gecis;}
  const yeni=kareler[i];yeni.hidden=false;
  if(!eski.length)return;
  for(const k of eski)k.dataset.gecis='cik';
  const on=yeni.compareDocumentPosition(eski[0])&Node.DOCUMENT_POSITION_PRECEDING;
  const kaldir=()=>{for(const k of eski)if(k.dataset.gecis==='cik'){k.hidden=true;delete k.dataset.gecis;}};
  const sure=zaman(190);
  if(on)yeni.animate([{opacity:0},{opacity:1}],{id:'gecir',duration:sure,easing:'ease-out'}).onfinish=kaldir;
  else for(const k of eski)k.animate([{opacity:1},{opacity:0}],{id:'gecir',duration:sure,easing:'ease-in'}).onfinish=kaldir;
}
/** Karakter poz değiştirirken gövdesi masada kalır; değişim küçük bir esnemeyle yumuşar. */
export function pozVer(el:HTMLImageElement,src:string,guc=1){
  el.src=src;
  const s=(x:number,y:number)=>'scale('+(1+x*guc)+','+(1+y*guc)+')';
  el.animate([{transform:'none'},{transform:s(.014,-.018),offset:.32},{transform:s(-.006,.01),offset:.68},{transform:'none'}],{duration:zaman(300),easing:'ease-in-out'});
}
export function cigne(el:HTMLElement,ms:number){
  el.animate([{transform:'none'},{transform:'scale(1.008,.986)'},{transform:'scale(.997,1.005)'},{transform:'scale(1.008,.986)'},{transform:'none'}],{duration:zaman(ms),easing:'ease-in-out'});
}
const gelenler='.be-surahi,.be-kasik,.be-merdane,.be-kalip,.be-fis,.be-tat,.be-geri-al,.be-firina,.be-eldiven,.be-pay,.be-sun,.be-yine,.be-album,.be-ikili,.ps-ac';
export interface Kap{tur:string;kutu:DOMRect;el:HTMLElement}
export function kapOku(sahne:HTMLElement):Kap|undefined{
  const el=sahne.querySelector<HTMLElement>('.be-kase,.be-tahta');
  return el?{tur:el.classList[0],kutu:el.getBoundingClientRect(),el}:undefined;
}
/** Adım değişince kâse ve tahta eski yerinden yenisine kayar; yeni eşyalar sırayla belirir. */
export function sahneGirisi(sahne:HTMLElement,eski?:Kap){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const kap=sahne.querySelector<HTMLElement>('.be-kase,.be-tahta');
  if(kap){
    const r=kap.getBoundingClientRect();
    if(eski&&eski.tur===kap.classList[0]){
      const x=eski.kutu.x-r.x,y=eski.kutu.y-r.y;
      if(Math.hypot(x,y)>1)kap.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],{duration:zaman(420),delay:zaman(50),fill:'backwards',easing:'cubic-bezier(.45,.05,.25,1)'});
      // Kesilen hamur süslemede biraz daha büyüktür; bir anda değil, tahta kayarken büyür.
      const hamur=sahne.querySelector<HTMLElement>('.be-susle>.be-ekmek');
      if(hamur&&sahne.dataset.adim==='susle')hamur.animate([{scale:String(78/86)},{scale:'1'}],{duration:zaman(420),delay:zaman(50),fill:'backwards',easing:'cubic-bezier(.45,.05,.25,1)'});
    }else if(eski){
      // Kâse ile tahta ortadaki hamurun altında yer değiştirir: yenisi altta hazırdır, eskisi üstünden silinir.
      const giden=eski.el;giden.classList.add('be-giden');giden.inert=true;giden.setAttribute('aria-hidden','true');
      kap.after(giden);
      giden.animate([{opacity:1},{opacity:0}],{duration:zaman(260),easing:'ease-in-out',fill:'forwards'}).onfinish=()=>giden.remove();
      kap.animate([{scale:'.96'},{scale:'1.012',offset:.7},{scale:'1'}],{duration:zaman(340),easing:'ease-out'});
    }
  }
  // Sofrada önce arkadaşların sevinci görünür, düğmeler ardından gelir.
  const once=sahne.dataset.adim==='son'&&eski===undefined?1400:90;
  sahne.querySelectorAll<HTMLElement>(gelenler).forEach((el,i)=>{
    const boy=getComputedStyle(el).scale,son=boy==='none'?1:parseFloat(boy);
    el.animate([{scale:String(son*.72),opacity:0},{scale:String(son*1.05),opacity:1,offset:.7},{scale:String(son),opacity:1}],
      {duration:zaman(300),delay:zaman(once+i*38),easing:'ease-out',fill:'backwards'});
  });
}

/** Çizileni hedefe her karede biraz yaklaştırır; parmağın olayları seyrek gelse de hareket akar. */
export function yumusat(ilk:readonly number[],ciz:(d:readonly number[])=>void,gecerli:()=>boolean){
  let simdi=[...ilk],hedef=[...ilk],is=0,son=0;
  const sakin=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function adim(t:number){
    is=0;if(!gecerli())return;
    const k=1-Math.exp(-Math.min(50,Math.max(1,t-son))/34);son=t;
    let bitti=true;
    simdi=simdi.map((v,i)=>{const f=hedef[i]-v;if(Math.abs(f)<.0015)return hedef[i];bitti=false;return v+f*k;});
    ciz(simdi);
    if(!bitti)is=requestAnimationFrame(adim);
  }
  return (yeni:readonly number[],hemen=false)=>{
    hedef=[...yeni];
    if(hemen||sakin){cancelAnimationFrame(is);is=0;simdi=[...yeni];ciz(simdi);return;}
    if(!is){son=performance.now()-16;is=requestAnimationFrame(adim);}
  };
}
