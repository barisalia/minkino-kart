import metin from './manti-replikleri.json';
import {cevir} from '../../src/dil';
import {pisirmeSaati} from './pisirme-saati';
import {h} from '../../src/ui/dom';
import {ikon,dugme,resim} from './gorsel';
import {hareket,jest,icinde,merkez,zaman} from './hareket';
import {hareketRehberi} from './rehber';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import {mantiKatla} from './manti-katlama';
import {efekt} from '../../src/audio/efekt';
import {lokmaninSosu,mantiyiSosla,mantiIsimleri,mantiCizimi,mantiIstegi,mantiKivami,mantiOku,mantiPuan,yeniManti,type Manti,type MantiSosu} from './manti-tarifi';
import './manti.css';

const dosyalar=import.meta.glob<string>('../../assets/sef/manti/*.webp',{eager:true,import:'default',query:'?url'});
export const mantiResmi=(id:string,stil='')=>h('img',{src:dosyalar['../../assets/sef/manti/'+(id==='havuc'?'ici':id)+'.webp'],class:stil,alt:'',draggable:false});
// Kapanan mantı pişene dek çiğ görünür; tencerede kızarır. Yoksa pişmiş görünen mantı süzgeçte çiğe dönerdi.
const katlar=['kat-0','kat-1','kat-2','kat-3','kapali-cig'];
const yerler=[[30,42],[68,42],[51,70]];
const suzgecYerleri=[[36,33],[64,35],[50,52]];
const suzgecResmi=new URL('../../assets/sef/makarna/suzgec.webp',import.meta.url).href;
export function mantiSunumu(t:Pick<Manti,'sos'|'soslar'|'tabakta'|'lokmaSoslari'>&{sure?:number;ic?:Manti['ic']}){
  const tabak=h('span.manti-sunum',{},mantiResmi('tabak','manti-tabak'));
  for(const i of t.tabakta){
    const lokma=h('span.manti-lokma',{'data-no':i,style:'left:'+yerler[i][0]+'%;top:'+yerler[i][1]+'%'},mantiResmi(mantiCizimi(t.sure,t.ic)));
    const sos=lokmaninSosu(t,i);
    if(sos){lokma.dataset.sos=sos;lokma.append(mantiResmi(sos,'manti-ust-sos'));}
    tabak.append(lokma);
  }
  return tabak;
}
export function mantiOrnegi(id:string){return mantiSunumu({...mantiIstegi(id),tabakta:[0,1,2],soslar:[0,1,2]});}
interface Ayar{misafir:SiparisMisafiri;taslak?:Manti;kaydet:(t:Manti)=>void;teslim:(t:Manti)=>void;geri:()=>void;sesli:()=>boolean;soyle:(s:string)=>void}
export function mantiTezgahi(id:string,a:Ayar){
  const hedef=mantiIstegi(id),t=mantiOku(a.taslak)??yeniManti();
  const sahne=h('section.manti-tezgahi',{'aria-label':'Mantı sofrası'});
  sahne.addEventListener('pointerdown',e=>{if(!e.isPrimary){e.stopImmediatePropagation();e.preventDefault();}},true);
  const saat=pisirmeSaati();
  let teslimEdildi=false;
  const kaydet=()=>a.kaydet(t);
  const ses=()=>{if(a.sesli())efekt.yapis();};
  const dur=saat.dur;
  const geri=dugme('Sipariş tepsisine dön','manti-geri',ikon('geri'));geri.onclick=()=>{dur();isaret.kapat();kaydet();a.geri();};
  const fis=h('div.manti-fis',{role:'img','aria-label':mantiIsimleri[hedef.ic]+' ve '+mantiIsimleri[hedef.sos]},misafirResmi(a.misafir,'istek'),mantiResmi(hedef.ic),mantiResmi(hedef.sos));
  const alan=h('div.manti-alan'),alet=h('div.manti-alet');
  const rehber=dugme('Bu adımı dinle','manti-ses',ikon('hoparlor'));rehber.hidden=!a.sesli();
  rehber.onclick=()=>a.soyle(metin[t.evre]);
  sahne.append(geri,fis,rehber,alan,alet);
  const yenile=()=>{kaydet();ses();ciz();};
  let mesgul=false;
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const isaret=hareketRehberi(sahne,()=>{
    const q=(s:string)=>sahne.querySelector<HTMLElement>(s);
    const iki=(x:HTMLElement|null,y:HTMLElement|null)=>x&&y?[merkez(x),merkez(y)]:[];
    if(t.evre==='doldur')return iki(q('[data-ic="'+hedef.ic+'"]'),q('.manti-tahta'));
    if(t.evre==='katla'){const b=q('.manti-hamur:enabled');return b?iki(b.querySelector<HTMLElement>('.manti-kose'),b):[];}
    if(t.evre==='hasla')return t.tencerede.length<3?iki(q('.manti-alet .manti-arac'),q('.manti-tencere')):mantiKivami(t.sure)==='erken'?[]:iki(q('.manti-suz-vakti'),q('.manti-tencere'));
    if(t.evre==='tabak')return iki(q('.manti-suzulmus'),q('.manti-aktarim>.manti-sunum'));
    return t.evre==='sos'?iki(q('[data-sos-sec="'+hedef.sos+'"]'),q('.manti-alan>.manti-sunum')):[];
  },()=>!mesgul&&!teslimEdildi);
  function devret(b:HTMLButtonElement,hedef:HTMLElement,yap:()=>void,kat?:HTMLElement){
    let hareketli:HTMLElement|undefined;
    function sil(){hareketli?.remove();hareketli=undefined;delete b.dataset.elde;delete hedef.dataset.yakin;}
    jest(b,{tasi:(p,ilk)=>{
      if(Math.hypot(p.x-ilk.x,p.y-ilk.y)<4)return;
      if(!hareketli){const r=b.getBoundingClientRect();hareketli=(kat??b.firstElementChild)!.cloneNode(true) as HTMLElement;
        Object.assign(hareketli.style,{position:'absolute',left:'0',top:'0',width:r.width+'px',height:r.height+'px',pointerEvents:'none',zIndex:'40',objectFit:'contain',margin:'0'});sahne.append(hareketli);b.dataset.elde='true';}
      const r=sahne.getBoundingClientRect();
      hareketli.style.transform='translate(calc('+(p.x-r.left)+'px - 50%),calc('+(p.y-r.top)+'px - 50%))';
      hedef.toggleAttribute('data-yakin',icinde(hedef,p,4));
    },birak:(p,_ilk,tik)=>{sil();if(tik||icinde(hedef,p,4))yap();},iptal:sil,klavye:yap});
  }
  function ciz(){
    dur();alan.replaceChildren();alet.replaceChildren();sahne.dataset.evre=t.evre;
    if(t.evre==='doldur'||t.evre==='katla'){
      const tahta=h('div.manti-tahta');alan.append(tahta);
      for(const [i,kat] of t.kat.entries()){
        const b=dugme((i+1)+'. mantının köşesini katla','manti-hamur',mantiResmi(katlar[kat]));
        b.dataset.no=String(i);b.dataset.kat=String(kat);b.disabled=!t.ic||kat===4;
        if(t.ic&&kat<4)b.append(mantiResmi(t.ic,'manti-ic'));
        if(t.ic&&kat<4){
          const ipucu=h('i.manti-kose',{'aria-hidden':true},ikon('ileri'));b.append(ipucu);
          const katla=()=>{if(t.kat[i]!==kat)return;t.kat[i]++;if(t.kat.every(n=>n===4))t.evre='hasla';yenile();};
          mantiKatla(b,kat,ipucu,katla);
        }
        tahta.append(b);
      }
      if(!t.ic)for(const ic of ['peynir','havuc'] as const){const b=dugme(mantiIsimleri[ic]+' içi seç','manti-arac',mantiResmi(ic));
        b.dataset.ic=ic;devret(b,tahta,()=>{t.ic=ic;t.evre='katla';yenile();});alet.append(b);}
    }else if(t.evre==='hasla'){
      const pot=h('div.manti-tencere',{},mantiResmi('tencere','manti-zemin'));alan.append(pot);
      if(t.tencerede.length)for(const [i,[x,y]] of [[43,30],[55,24],[66,64],[31,61],[48,46],[72,45],[48,79]].entries()){
        const balon=mantiResmi('baloncuk','manti-kabarcik');
        Object.assign(balon.style,{left:x+'%',top:y+'%',width:(2.7+i%3)+'%',animationDelay:-(i*.43)+'s'});
        pot.append(balon);
      }
      for(const i of [0,1,2]){
        if(t.tencerede.includes(i)){const parca=mantiResmi(mantiCizimi(t.sure,t.ic),'manti-suda');parca.style.left=yerler[i][0]+'%';parca.style.top=yerler[i][1]+'%';pot.append(parca);}
        else{
          const b=dugme(cevir((i+1)+'. mantıyı suya bırak','Drop dumpling '+(i+1)+' into the water'),'manti-arac',mantiResmi('kapali-cig'));
          devret(b,pot,()=>{
            if(t.tencerede.includes(i))return;
            t.tencerede.push(i);yenile();
            const su=alan.querySelector<HTMLElement>('.manti-tencere')!;
            const dalga=mantiResmi('dalga','manti-dalga');
            dalga.style.left=yerler[i][0]+'%';dalga.style.top=yerler[i][1]+'%';su.append(dalga);
            const a=dalga.animate([{scale:'.25',opacity:.8},{scale:'1.4',opacity:0}],zaman(535));
            a.onfinish=()=>dalga.remove();
            const lokma=su.querySelectorAll<HTMLElement>('.manti-suda')[t.tencerede.filter(n=>n<i).length];
            lokma.animate([{scale:'1.27',translate:'0 -50%'},{scale:'.9',translate:'0 8%'},{scale:'1',translate:'0 0'}],zaman(340));
          });
          alet.append(b);
        }
      }
      if(t.tencerede.length===3){
        // Süzgeç baştan eldedir: çocuk erken de süzebilir, geç de kalabilir. El yalnız mantı pişince gösterir.
        const b=dugme('Mantıyı süz','manti-arac manti-suz-vakti',h('img',{src:suzgecResmi,alt:'',draggable:false}));
        devret(b,pot,()=>{dur();t.evre='tabak';yenile();});
        alet.append(b);
        const pisti=()=>{if(a.sesli())efekt.tink();void hareket(b,[{scale:'1'},{scale:'1.1'},{scale:'1'}],320);isaret.planla();};
        const ust=11000;
        let sonKayit=t.sure;
        pot.dataset.kivam=mantiKivami(t.sure);
        saat.baslat(gecen=>{
          t.sure=Math.min(ust,t.sure+gecen);
          const kivam=mantiKivami(t.sure);
          if(kivam!==pot.dataset.kivam){pot.dataset.kivam=kivam;for(const m of pot.querySelectorAll<HTMLImageElement>('.manti-suda'))m.src=mantiResmi(mantiCizimi(t.sure,t.ic)).src;if(kivam==='tam')pisti();}
          if(t.sure-sonKayit>=500||t.sure===ust){kaydet();sonKayit=t.sure;}
          return t.sure<ust;
        },kaydet);
      }
    }else if(t.evre==='tabak'){
      const tabak=mantiSunumu(t);
      const suzgec=h('div.manti-suzgec',{'aria-label':'Süzgeçteki mantılar'},h('img.manti-zemin',{src:suzgecResmi,alt:'',draggable:false}));
      const tezgah=h('div.manti-aktarim',{},suzgec,tabak);
      alan.append(tezgah);
      for(const i of t.tencerede.filter(n=>!t.tabakta.includes(n))){
        const b=dugme((i+1)+'. mantıyı tabağa al','manti-suzulmus',mantiResmi(mantiCizimi(t.sure,t.ic)));
        b.style.left=suzgecYerleri[i][0]+'%';b.style.top=suzgecYerleri[i][1]+'%';
        devret(b,tabak,()=>{t.tabakta.push(i);if(t.tabakta.length===3)t.evre='sos';yenile();});
        suzgec.append(b);
      }
    }else{
      const tabak=mantiSunumu(t);alan.append(tabak);
      if(t.evre==='sos'){
        for(const sos of ['yogurt','domates'] as MantiSosu[]){
          const b=dugme(mantiIsimleri[sos]+' dök','manti-arac',mantiResmi(sos));b.dataset.sosSec=sos;
          let kasik:HTMLElement|undefined;
          const sec=()=>void hepsiniSosla(sos);
          const altindaki=(p:{x:number;y:number})=>Array.from(tabak.querySelectorAll<HTMLElement>('.manti-lokma')).find(el=>icinde(el,p,4));
          const sil=()=>{kasik?.remove();kasik=undefined;tabak.querySelector('[data-yakin]')?.removeAttribute('data-yakin');};
          jest(b,{tasi:(p,ilk)=>{
            if(Math.hypot(p.x-ilk.x,p.y-ilk.y)<6)return;
            if(!kasik){kasik=h('span.manti-gezici-kasik',{},resim('kasik'),mantiResmi(sos));sahne.append(kasik);}
            const r=sahne.getBoundingClientRect();kasik.style.left=p.x-r.left+'px';kasik.style.top=p.y-r.top+'px';
            tabak.querySelector('[data-yakin]')?.removeAttribute('data-yakin');
            altindaki(p)?.setAttribute('data-yakin','true');
          },birak:(p,_,tik)=>{
            sil();if(tik||icinde(tabak,p,10))sec();
          },iptal:sil,klavye:sec});alet.append(b);
        }
        if(t.soslar.length===3&&!mesgul)void bitir();
      }else void bitir();
    }
    isaret.planla();
  }
  async function bitir(){
    if(teslimEdildi)return;teslimEdildi=true;t.evre='sun';kaydet();
    if(a.sesli())(mantiPuan(t,id)===3?efekt.dogru:efekt.tink)();
    await new Promise(r=>setTimeout(r,zaman(900)));
    if(sahne.isConnected){isaret.kapat();a.teslim(t);}
  }
  /** Bir dokunuşta kaşık üç mantıyı sırayla soslar. */
  async function hepsiniSosla(sos:MantiSosu){
    if(mesgul)return;mesgul=true;
    for(const i of [0,1,2]){
      if(!sahne.isConnected)return;
      if(!t.soslar.includes(i)){sosla(i,sos);await new Promise(r=>setTimeout(r,zaman(330)));}
    }
    mesgul=false;if(sahne.isConnected)void bitir();
  }
  function sosla(i:number,sos:MantiSosu){
    mantiyiSosla(t,i,sos);yenile();
    const damla=alan.querySelector<HTMLElement>('.manti-lokma[data-no="'+i+'"] .manti-ust-sos');
    damla?.animate([{scale:'.24',translate:'0 -80%'},{scale:'.66',translate:'0 0',offset:.44},
      {scale:'1.10 .95',offset:.76},{scale:'1'}],{duration:zaman(360),easing:'ease-out'});
  }
  ciz();return {sahne,temizle:()=>{isaret.kapat();saat.temizle();}};
}
