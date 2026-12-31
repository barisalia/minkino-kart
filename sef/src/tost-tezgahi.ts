import {tostPresi} from './tost-pres';
import rehber from './tost-replikleri.json';
import {pisirmeSaati} from './pisirme-saati';
import {hareket as oynat,icinde,jest,merkez,salla,zaman} from './hareket';
import {hareketRehberi} from './rehber';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import {h} from '../../src/ui/dom';
import {efekt} from '../../src/audio/efekt';
import {dugme,ikon} from './gorsel';
import {tostFisleri,tostMalzemeleri,tostMalzemeAdi,tostKivamAdi,tostKaydiniOku,tostKalitesi,yeniTost,type TostFisi,type TostTaslak,type TostMalzemesi} from './tost-tarifi';
import {katEni,tostResmi,tostMalzemeResmi,tostYigini,ekmekYolu} from './tost-gorseli';
import './tost-tezgahi.css';

interface Ayarlar {misafir:SiparisMisafiri;taslak?:TostTaslak;kaydet:(t:TostTaslak)=>void;teslim:(t:TostTaslak)=>void;geri:()=>void;sesli:()=>boolean;soyle:(metin:string)=>void}
export function tostTezgahi(fis:TostFisi,a:Ayarlar){
  const t=tostKaydiniOku(a.taslak)??yeniTost();
  const hedef=tostFisleri[fis];
  const sahne=h('section.tost-tezgahi',{'aria-label':'Tost tezgâhı'});
  const geri=dugme('Sipariş tepsisine dön','tost-geri',ikon('geri'));
  const istegi=h('div.tost-fis',{role:'group','aria-label':'İstenen tost'});
  const dinle=dugme('Bu adımı dinle','tost-geri tost-dinle',ikon('hoparlor'));
  dinle.hidden=!a.sesli();dinle.onclick=()=>a.soyle(rehber[t.evre]);
  const tas=h('div.tost-calisma');
  const duyuru=h('span.ta-duyuru',{'aria-live':'polite'});
  const secenekler=h('div.tost-raf',{role:'group','aria-label':'Tostun içine koy'});
  sahne.append(geri,dinle,istegi,tas,secenekler,duyuru);
  for(const tip of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'] as const){
    sahne.addEventListener(tip,e=>{if(!e.isPrimary)e.stopImmediatePropagation();},true);
  }
  const pisirme=pisirmeSaati();
  /** Fişte olup ekmeğe henüz konmayanlar; iki kaşar isteniyorsa iki kez sayılır. */
  const eksikler=()=>{const kalan=[...hedef.icindekiler];for(const k of t.katlar){const i=kalan.indexOf(k.tur);if(i>=0)kalan.splice(i,1);}return kalan;};
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const isaret=hareketRehberi(sahne,()=>{
    const q=(s:string)=>sahne.querySelector<HTMLElement>(s);
    if(t.evre==='ac'){const b=q('.tost-ekmegi-ac');return b?[merkez(b)]:[];}
    if(t.evre==='diz'){const b=q('[data-tur="'+(eksikler()[0]??'')+'"].tost-mal'),e=q('.tost-acik-ekmek');return b&&e?[merkez(b),merkez(e)]:[];}
    const p=q('.tost-pres');if(t.evre!=='pres'||!p)return [];
    const r=p.getBoundingClientRect(),x=r.x+r.width/2;
    if(p.dataset.kapali!=='true')return [{x,y:r.y+r.height*.2},{x,y:r.y+r.height*.7}];
    return p.dataset.tam==='true'||p.dataset.gec==='true'?[{x,y:r.y+r.height*.7},{x,y:r.y+r.height*.2}]:[];
  },()=>!gecis&&!teslimEdildi);
  let teslimEdildi=false,gecis=false;
  const ses=(cal:()=>void)=>{if(a.sesli())cal();};
  const kaydet=()=>a.kaydet({...t,katlar:t.katlar.map(k=>({...k}))});
  function hareket(hedefEl:HTMLElement,ad:string,is:()=>void){
    if(gecis)return;
    gecis=true;hedefEl.dataset.oyna=ad;
    window.setTimeout(()=>{gecis=false;if(sahne.isConnected)is();},matchMedia('(prefers-reduced-motion:reduce)').matches?0:280);
  }
  function evre(e:TostTaslak['evre']){t.evre=e;kaydet();ciz();}
  function dur(){pisirme.dur();}
  geri.onclick=()=>{dur();isaret.kapat();kaydet();a.geri();};
  function fiseYaz(){
    istegi.replaceChildren(misafirResmi(a.misafir,'istek'));
    for(const [i,id] of hedef.icindekiler.entries()){
      const sira=hedef.icindekiler.slice(0,i+1).filter(tur=>tur===id).length;
      const kat=h('span',{'data-tamam':String(t.katlar.filter(k=>k.tur===id).length>=sira),role:'img','aria-label':tostMalzemeAdi[id]},tostMalzemeResmi(id));
      istegi.append(kat);
    }
    const k=tostResmi(ekmekYolu(hedef.kizartma));k.alt=tostKivamAdi[hedef.kizartma];
    istegi.append(h('span',{},k));
  }
  /** Her malzemenin ekmekte kendi yeri var; üst üste binmez. */
  const yuvalar:readonly (readonly [number,number])[]=[[50,50],[37,44],[63,60],[60,38],[39,66],[76,48],[50,30],[24,58]];
  function acikTezgah(){
    const ekmek=h('div.tost-acik-ekmek',{},tostYigini(t.katlar,false));tas.append(ekmek);
    const ekle=async(id:TostMalzemesi,b:HTMLElement)=>{
      if(gecis)return;
      // Aynı malzemeden en çok iki dilim sığar; onun dışında çocuk ne koyarsa girer.
      if(t.katlar.length>=8||t.katlar.filter(k=>k.tur===id).length>=2){ses(efekt.dokunma);salla(b);return;}
      const bas=merkez(b),ince=id==='kasar'?t.katlar.filter(k=>k.tur==='kasar').length*9:0;
      const [x,y]=id==='kasar'?[50+ince,50-ince]:yuvalar[1+t.katlar.filter(k=>k.tur!=='kasar').length%(yuvalar.length-1)];
      t.katlar.push({tur:id,x,y});gecis=true;
      kaydet();ses(efekt.pof);ciz();duyuru.textContent=tostMalzemeAdi[id]+' eklendi.';
      const yeni=tas.querySelector<HTMLElement>('.tost-kat:last-child');
      if(yeni){const m=merkez(yeni);await oynat(yeni,[{translate:(bas.x-m.x)+'px '+(bas.y-m.y)+'px'},{translate:'0 0'}],330);}
      gecis=false;if(sahne.isConnected)kapat();
    };
    // Ekmeğe dokunmak "oldu" demektir: eksik malzemeyle de kapanır.
    ekmek.onclick=()=>{if(!gecis&&t.katlar.length)kapat(true);};
    for(const id of tostMalzemeleri){
      const b=dugme(tostMalzemeAdi[id],'tost-mal',tostMalzemeResmi(id));b.dataset.tur=id;
      if(t.katlar.filter(k=>k.tur===id).length>=(hedef.icindekiler.filter(i=>i===id).length||1))b.dataset.kondu='1';
      let elde:HTMLImageElement|undefined;
      const temizle=()=>{elde?.remove();elde=undefined;};
      jest(b,{tasi:(p,ilk)=>{
        if(!elde&&Math.hypot(p.x-ilk.x,p.y-ilk.y)<7)return;
        if(!elde){
          elde=tostMalzemeResmi(id);elde.className='tost-elde';sahne.append(elde);
          // Elde de ekmekteki boyunda: bırakınca büyüyüp sıçramaz.
          const yigin=ekmek.querySelector<HTMLElement>('.tost-yigin');if(yigin)elde.style.width=yigin.offsetWidth*katEni[id]/100+'px';
        }
        const r=sahne.getBoundingClientRect();elde.style.left=p.x-r.left+'px';elde.style.top=p.y-r.top+'px';
      },birak:(p,_ilk,tik)=>{temizle();if(tik||icinde(ekmek,p,20))void ekle(id,b);},iptal:temizle,klavye:()=>void ekle(id,b)});
      secenekler.append(b);
    }
    if(!gecis)kapat();
  }
  /** Fiş tamamlanınca üst ekmek kapanır ve tost kendiliğinden prese gider. */
  function kapat(simdi=false){
    if(t.evre==='diz'&&(simdi||!eksikler().length||t.katlar.length>=8)){gecis=true;setTimeout(()=>{gecis=false;if(sahne.isConnected&&t.evre==='diz'){ses(efekt.pof);evre('kapat');}},zaman(450));}
  }
  function ciz(){
    if(!sahne.isConnected&&teslimEdildi)return;
    sahne.dataset.evre=t.evre;tas.replaceChildren();secenekler.replaceChildren();fiseYaz();
    if(t.evre==='ac'){
      const b=dugme('Tost ekmeğini aç','tost-ekmegi-ac',tostYigini([],true));tas.append(b);
      b.onclick=()=>{ses(efekt.cevir);hareket(b,'ac',()=>evre('diz'));};
    }else if(t.evre==='diz')acikTezgah();
    else if(t.evre==='kapat'){
      const y=tostYigini(t.katlar,true);y.classList.add('tost-kapama');tas.append(y);
      setTimeout(()=>{if(sahne.isConnected&&t.evre==='kapat')evre('pres');},zaman(850));
    }else if(t.evre==='pres')tostPresi({tas,duyuru,hazir:()=>isaret.planla(),t,istek:hedef.kizartma,pisirme,ses,kaydet,sun:()=>evre('sun')});
    else{
      tas.append(tostYigini(t.katlar,true,t.kizartma));
      ses(tostKalitesi(t,fis)===3?efekt.dogru:efekt.tink);
      setTimeout(()=>{if(teslimEdildi||!sahne.isConnected)return;teslimEdildi=true;dur();isaret.kapat();a.teslim(t);},zaman(950));
    }
    isaret.planla();
  }
  ciz();
  return {sahne,temizle:()=>{isaret.kapat();pisirme.temizle();}};
}
