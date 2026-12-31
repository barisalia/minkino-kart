import {h} from '../../src/ui/dom';
import {efekt} from '../../src/audio/efekt';
import {dugme,ikon} from './gorsel';
import {kumpirSunumu,kumpirResmi} from './kumpir-gorseli';
import {yeniKumpir,kumpirOku,garnitureYer,kumpirAd,kumpirIstegi,kumpirPuani,type KumpirMal,type KumpirTaslak} from './kumpir-tarifi';
import {hareket,icinde,jest,merkez,zaman} from './hareket';
import {hareketRehberi} from './rehber';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import rehber from './kumpir-replikleri.json';
import {kumpirTemasSesi} from './mutfak-ses';
import './kumpir.css';
const catal=new URL('../../assets/sef/nesneler/lokma-catali.webp',import.meta.url).href;
const buhar=new URL('../../assets/sef/tepsi/tavuk/buhar.webp',import.meta.url).href;
const bolgeler=[[26,39],[51,31],[72,41]] as const;
type Ayar={misafir:SiparisMisafiri;istek?:readonly KumpirMal[];taslak?:KumpirTaslak;kaydet:(t:KumpirTaslak)=>void;teslim:(t:KumpirTaslak)=>void;geri:()=>void;sesli:()=>boolean;soyle:(s:string)=>void};
export function kumpirTezgahi(a:Ayar){
  const t=kumpirOku(a.taslak)??yeniKumpir(),sahne=h('section.kumpir-tezgahi',{'aria-label':'Kumpir tezgâhı'});
  const geri=dugme('Siparişe dön','kp-geri',ikon('geri'));
  const dinle=dugme('Bu adımı dinle','kp-geri kp-dinle',ikon('hoparlor'));dinle.hidden=!a.sesli();
  const istek=a.istek??kumpirIstegi;
  const fis=h('div.kp-fis',{'aria-label':'Kumpir siparişi'},misafirResmi(a.misafir,'istek'),...istek.map(id=>kumpirResmi(id)));
  const tahta=h('div.kp-tahta'),raf=h('div.kp-raf');
  sahne.append(geri,dinle,fis,tahta,raf);
  for(const tur of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'] as const){
    sahne.addEventListener(tur,e=>{if(!e.isPrimary)e.stopImmediatePropagation();},true);
  }
  let teslim=false,yeniAcildi=false,mesgul=false;
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const isaret=hareketRehberi(sahne,()=>{
    if(t.evre==='ac'){
      const b=tahta.querySelector('.kp-patates-ac');if(!b)return [];
      const r=b.getBoundingClientRect(),yer=(x:number)=>({x:r.x+r.width*x,y:r.y+r.height*.32});
      return [yer(.24+t.yarik*.52),yer(.78)];
    }
    if(t.evre==='ez'){const b=tahta.querySelector('.kp-ez-yer:not([hidden])');return b?[merkez(b)]:[];}
    const b=raf.querySelector('[data-malzeme="'+(eksik()??'')+'"]'),u=tahta.querySelector('.kp-ust');
    return b&&u?[merkez(b),merkez(u)]:[];
  },()=>!mesgul&&!teslim);
  const eksik=()=>istek.find(id=>!t.katlar.some(k=>k.id===id));
  const kaydet=()=>a.kaydet({...t,katlar:t.katlar.map(k=>({...k}))});
  const ses=(fn:()=>void)=>{if(a.sesli())fn();};
  const gec=(e:KumpirTaslak['evre'])=>{t.evre=e;kaydet();ciz();};
  function dokun(b:HTMLButtonElement,is:()=>void){
    jest(b,{birak:(_p,_ilk,tik)=>{if(tik)is();},klavye:is});
  }
  dokun(geri,()=>{isaret.kapat();a.geri();});dokun(dinle,()=>a.soyle(rehber[t.evre]));
  function ac(){
    const b=dugme('Patatesi çizgiden aç','kp-patates-ac',kumpirResmi('kapali'));
    const ikiYan=kumpirResmi('acik','kp-iki-yan');
    const iz=h('i.kp-yarik');
    b.append(ikiYan,h('i.sef-cizgi.sef-sirada.kp-kilavuz'),iz);
    const goster=(oran=t.yarik)=>{
      const uzunluk=oran*52;
      iz.style.width=uzunluk+'%';
      ikiYan.style.clipPath='ellipse('+uzunluk/2+'% '+(oran*17)+'% at '+(24+uzunluk/2)+'% 35%)';
      b.dataset.yarik=String(Math.round(oran*100));
    };
    // Dokunmak da yeter: kabuk çizgi boyunca kendiliğinden açılır.
    const sonunaAc=()=>{
      if(mesgul)return;mesgul=true;const ilk=t.yarik,an=performance.now(),sure=zaman(800);
      const kare=(simdi:number)=>{
        if(!sahne.isConnected)return;
        const n=Math.min(1,ilk+(1-ilk)*(simdi-an)/sure);goster(n);
        if(n<1)requestAnimationFrame(kare);else{mesgul=false;iler(1);}
      };requestAnimationFrame(kare);
    };
    const iler=(n:number)=>{
      if(t.evre!=='ac'||n<=t.yarik)return;
      t.yarik=Math.min(1,n);goster();
      if(t.yarik<1){kaydet();ses(efekt.dokunma);return;}
      yeniAcildi=true;ses(()=>kumpirTemasSesi('kabuk'));gec('ez');
    };
    let bas=false,oran=t.yarik;
    const nokta=(p:{x:number;y:number})=>{const r=b.getBoundingClientRect();return {x:(p.x-r.left)/r.width,y:(p.y-r.top)/r.height};};
    jest(b,{
      basla:yer=>{
        const p=nokta(yer);
        bas=!mesgul&&p.x<=.24+t.yarik*.52+.24;
        oran=t.yarik;
      },
      tasi:yer=>{
        const p=nokta(yer);
        if(bas){
          oran=Math.min(1,Math.max(oran,(p.x-.24)/.52));
          goster(oran);
        }
      },
      birak:(_p,_ilk,tik)=>{if(mesgul)return;if(tik)sonunaAc();else{iler(oran);isaret.planla();}},
      iptal:()=>goster(),klavye:sonunaAc
    });
    goster();tahta.append(b);
  }
  function ez(){
    const bolge=h('div.kp-ezme',{'aria-label':'Patatesi çatalla ez'},kumpirResmi('acik','kp-ez-taban'));
    const yumu=kumpirResmi('ezilmis','kp-yumusayan');bolge.append(yumu);
    if(yeniAcildi){
      yeniAcildi=false;
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
        const sicak=h('img.kp-ac-buhar',{src:buhar,alt:'',draggable:false});
        sicak.onanimationend=()=>sicak.remove();bolge.append(sicak);
      }
    }
    const iz=h('span.kp-ez-izler');bolge.append(iz);
    const cat=h('img.kp-catal',{src:catal,alt:'',draggable:false});bolge.append(cat);
    let son=false,aktifParmak:number|undefined;
    const parmakYerinde=(x:number,y:number)=>{
      const r=bolge.getBoundingClientRect(),px=(x-r.left)/r.width*100,py=(y-r.top)/r.height*100;
      if(Math.abs(px-50)>41||Math.abs(py-41)>28)return;
      cat.style.left=px+'%';cat.style.top=py+'%';
      const i=bolgeler.findIndex(([hx,hy],i)=>!(t.ezme&(1<<i))&&((px-hx)/12)**2+((py-hy)/13)**2<1);
      if(i>=0)bolge.querySelector<HTMLButtonElement>('button[data-bolge="'+i+'"]')?.click();
    };
    bolge.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary||son)return;aktifParmak=e.pointerId;bolge.setPointerCapture(e.pointerId);
      parmakYerinde(e.clientX,e.clientY);
    };
    bolge.onpointermove=e=>{if(e.pointerId===aktifParmak&&!son)parmakYerinde(e.clientX,e.clientY);};
    bolge.onpointerup=bolge.onpointercancel=bolge.onlostpointercapture=()=>{aktifParmak=undefined;};
    const ezilmisBolge=(i:number,x:number,y:number)=>{
      const kat=kumpirResmi('ezilmis','kp-yerel-ezme');kat.style.clipPath='ellipse(16% 20% at '+x+'% '+y+'%)';
      kat.dataset.bolge=String(i);iz.append(kat);
    };
    /** Yalnız ezilecek ilk halka parlar, öbürleri sönük bekler. */
    const siradakiHalka=()=>{const b=[...bolge.querySelectorAll<HTMLElement>('.kp-ez-yer')],ilk=b.find(x=>!x.hidden);for(const x of b)x.classList.toggle('sef-sirada',x===ilk);};
    const basDugme=(b:HTMLButtonElement,is:()=>void)=>{
      b.onclick=e=>{if(e.detail===0)is();};
    };
    for(const [i,[x,y]] of bolgeler.entries()){
      const b=dugme((i+1)+'. patates parçasını ez','sef-halka kp-ez-yer');b.style.left=x+'%';b.style.top=y+'%';b.dataset.bolge=String(i);
      const koy=(el:HTMLElement)=>{el.style.left=x+'%';el.style.top=y+'%';};
      if(t.ezme&(1<<i)){b.hidden=true;ezilmisBolge(i,x,y);}
      basDugme(b,()=>{
        if(t.ezme&(1<<i)||son)return;t.ezme|=1<<i;kaydet();b.hidden=true;siradakiHalka();
        ezilmisBolge(i,x,y);koy(cat);
        const hareket=matchMedia('(prefers-reduced-motion:reduce)').matches?0:260;
        if(hareket)cat.animate([{translate:'0 -18%'},{translate:'0 0',offset:.48},{translate:'0 -7%'}],{duration:hareket});
        ses(()=>kumpirTemasSesi('ez'));
        if(t.ezme===7){son=true;yumu.style.opacity='1';setTimeout(()=>{if(sahne.isConnected)gec('koy');},hareket+80);}
      });bolge.append(b);
    }
    siradakiHalka();
    const siradaki=bolgeler.find((_,i)=>!(t.ezme&(1<<i)))??bolgeler[0];cat.style.left=siradaki[0]+'%';cat.style.top=siradaki[1]+'%';
    tahta.append(bolge);
  }
  function koy(){
    const ust=h('div.kp-ust',{},kumpirSunumu(t.katlar));tahta.append(ust);
    const bitir=async()=>{
      if(teslim||!t.katlar.length)return;teslim=true;ses(kumpirPuani(t,istek)===3?efekt.dogru:efekt.tink);
      await hareket(ust,[{scale:'1'},{scale:'1.06'},{scale:'1'}],420);
      await new Promise(r=>setTimeout(r,zaman(450)));
      if(!sahne.isConnected)return;
      isaret.kapat();a.teslim({...t,katlar:[...t.katlar]});
    };
    // Patatese dokunmak "oldu" demektir: eksik malzemeyle de servise gider.
    ust.onclick=()=>{if(!mesgul)void bitir();};
    // Bir dokunuş o malzemeden iki parçayı patatesin boş yerlerine bırakır.
    const yerles=async(id:KumpirMal,b:HTMLElement)=>{
      if(mesgul||teslim||t.katlar.some(k=>k.id===id))return;
      const bas=merkez(b),i=istek.includes(id)?istek.indexOf(id):new Set(t.katlar.map(k=>k.id)).size%3;
      for(const [x,y] of [[30+i*18,38],[52+i*12,56]] as const)t.katlar.push({id,...garnitureYer(t.katlar,x,y)});
      mesgul=true;kaydet();ses(()=>kumpirTemasSesi(id));ciz();
      const yeni=[...tahta.querySelectorAll<HTMLElement>('.kumpir-ic')].slice(-2);
      await Promise.all(yeni.map((el,n)=>{const m=merkez(el);return hareket(el,[{translate:(bas.x-m.x)+'px '+(bas.y-m.y)+'px'},{translate:'0 0'}],320+n*90);}));
      mesgul=false;if(sahne.isConnected&&!eksik())void bitir();
    };
    for(const id of Object.keys(kumpirAd) as KumpirMal[]){
      const b=dugme(kumpirAd[id],'kp-malzeme',kumpirResmi(id));b.dataset.malzeme=id;
      if(t.katlar.some(k=>k.id===id))b.dataset.kondu='1';
      let elde:HTMLImageElement|undefined;
      const temizle=()=>{elde?.remove();elde=undefined;};
      jest(b,{tasi:(n,ilk)=>{
        if(Math.hypot(n.x-ilk.x,n.y-ilk.y)<7)return;
        if(!elde){elde=kumpirResmi(id,'kp-elde');sahne.append(elde);}
        const r=sahne.getBoundingClientRect();elde.style.left=n.x-r.left+'px';elde.style.top=n.y-r.top+'px';
      },birak:(n,_ilk,tik)=>{temizle();if(tik||icinde(ust,n,20))void yerles(id,b);},iptal:temizle,klavye:()=>void yerles(id,b)});
      raf.append(b);
    }
    if(!eksik()&&!mesgul)void bitir();
  }
  function ciz(){
    sahne.dataset.evre=t.evre;tahta.replaceChildren();raf.replaceChildren();
    fis.querySelectorAll<HTMLElement>('img:not(.misafir)').forEach((img,i)=>{
      img.dataset.secilmis=String(t.katlar.some(k=>k.id===istek[i]));
      img.setAttribute('aria-label',kumpirAd[istek[i]]+(img.dataset.secilmis==='true'?' eklendi':' isteniyor'));
    });
    if(t.evre==='ac')ac();else if(t.evre==='ez')ez();else koy();
    isaret.planla();
  }
  ciz();return sahne;
}
