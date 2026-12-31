import { veliKilidi } from './ses-izni';
import {h} from '../../src/ui/dom';
import {cevir,metinCevir} from '../../src/dil';
import {dugme,ikon,ortakDugmeYap,resim} from './gorsel';
import {jest,icinde,zaman} from './hareket';
import {efekt} from '../../src/audio/efekt';
import {TARIFLER,type MalzemeId,type Siparis} from './tarif';
import damla from '../../assets/sef/bahce-ekmegi/su-damla.webp';
import './bostan.css';

const kaynak=import.meta.glob<string>('../../assets/sef/bahce/*.webp',{eager:true,import:'default',query:'?url'});
const cizim=(ad:string,sinif='')=>h('img',{class:sinif,src:kaynak['../../assets/sef/bahce/'+ad+'.webp'],alt:'',draggable:false});
const isim={havuc:'Havuç',marul:'Marul',domates:'Domates',salatalik:'Salatalık',patates:'Patates'};
type Urun=MalzemeId;
const siralar:Urun[][]=[['domates','havuc','marul'],['salatalik','patates']];
export function bahceGirisi(ac:()=>void){
  const b=dugme('Mutfak bahçesinden sebze topla','bostan-girisi',cizim('havuc'),ikon('ileri'));b.onclick=ac;return b;
}
interface Duzen {
  iade:(id:Urun)=>void;
  anlat:(id:Urun)=>void;
  ses:()=>void;
  yeni?:Urun;
  sulandi?:Urun;
}
export function bostan(s:Siparis,yan:number,sayfa:(n:number)=>void,al:(id:Urun)=>void,geri:()=>void,tahta:()=>void,sesli:()=>boolean,sula:(id:Urun)=>void,duzen:Duzen){
  const alan=h('section.bostan',{'aria-label':'Mutfak bahçesi'});
  const sira=siralar[yan],istenen=TARIFLER[s.tarifId].malzemeler;
  const eksik=istenen.filter(id=>!s.alinan.includes(id));
  const dolu=s.alinan.length>=3;
  let elde:Urun|undefined;
  let hareketli:HTMLImageElement|undefined;
  let cevap:HTMLButtonElement|undefined;
  alan.addEventListener('pointerdown',e=>{
    if(!e.isPrimary){e.preventDefault();e.stopImmediatePropagation();}
  },true);
  const don=dugme('Buzdolabına dön','bostan-geri',ikon('geri'));don.onclick=geri;
  const ses=dugme('','bostan-geri bostan-ses');
  function sesDurumu(){
    ses.replaceChildren(ikon(sesli()?'hoparlor':'sessiz'));
    ses.setAttribute('aria-label',sesli()?'Sesi kapat':'Sesi aç');ortakDugmeYap(ses);
    ses.setAttribute('aria-pressed',String(sesli()));veliKilidi(ses);
  }
  sesDurumu();ses.onclick=()=>{duzen.ses();sesDurumu();};
  const kasa=h('div.bostan-sepet',{role:'group','aria-label':'Mutfak sepeti'},cizim('sepet','bostan-kasa'));
  const urunler=h('div.bostan-sepet-ici');
  const aktar=dugme(cevir('Seçtiğin sebzeyi sepete koy','Put the vegetable in the basket'),'bostan-aktar',ikon('asagi'));
  aktar.hidden=true;
  jest(aktar,{birak:(_p,_a,tik)=>{if(tik&&elde)topla(elde);},klavye:()=>{if(elde)topla(elde);}});
  for(const id of s.alinan){
    const b=dugme(cevir(isim[id]+' sebzesini sepetten çıkar','Remove from the basket · '+metinCevir(isim[id])),'bostan-iade',resim(id));
    b.dataset.sebze=id;b.disabled=s.kesimler[id]>0||s.aktarilan.includes(id);
    if(!istenen.includes(id))b.classList.add('bostan-fazla');
    if(duzen.yeni===id)b.classList.add('bostan-toplandi');
    b.onclick=()=>{if(!elde)duzen.iade(id);};
    urunler.append(b);
  }
  kasa.append(urunler,aktar);alan.append(don,ses,kasa);
  if(yan===0&&!s.alinan.includes('domates'))alan.append(cizim('dal','bostan-dal'));
  const degistir=dugme(yan===0?'Yan sebze sırasına git':'İlk sebze sırasına dön','bostan-yan',ikon(yan===0?'sonraki':'onceki'));
  degistir.onclick=()=>sayfa(yan===0?1:0);alan.append(degistir);
  const kart=h('div.bostan-istek',{role:'group','aria-label':cevir(TARIFLER[s.tarifId].ad+' için topla','Gather vegetables for '+metinCevir(TARIFLER[s.tarifId].ad))});
  for(const id of istenen){
    const toplandi=s.alinan.includes(id);
    const simge=dugme(cevir(isim[id]+(toplandi?' sepette':' nerede?'),(toplandi?'In the basket · ':'Find the ')+metinCevir(isim[id]).toLowerCase()),'bostan-ipucu',resim(id));
    if(toplandi){simge.append(ikon('onay'));simge.dataset.hazir='true';}
    simge.onclick=()=>{
      if(sesli())duzen.anlat(id);
      if(!toplandi&&!sira.includes(id)){sayfa(1-yan);return;}
      const hedef=toplandi?urunler.querySelector('[data-sebze="'+id+'"]'):alan.querySelector('[data-urun="'+id+'"]');
      if(hedef)belirt(hedef);
    };
    kart.append(simge);
  }
  alan.append(kart);
  if(eksik.length&&!eksik.some(id=>sira.includes(id))&&!dolu)degistir.classList.add('bostan-diger');
  function belirt(el:Element){
    el.animate([{scale:'1'},{scale:'1.14'},{scale:'1'}],{duration:zaman(530),easing:'ease-in-out',iterations:2});
  }
  for(const id of sira.filter(id=>s.bahceden?.includes(id))){
    const sulandi=s.sulanan?.includes(id);
    const n=dugme(cevir(isim[id]+' fidesini sula','Water the '+metinCevir(isim[id]).toLowerCase()+' plant'),'bostan-fidan',cizim(sulandi?id+'-fide':'fidan'));n.dataset.yer=id;
    if(sulandi){
      n.disabled=true;n.dataset.sulandi='true';
      if(duzen.sulandi===id){
        n.classList.add('bostan-buyudu');
        const suluk=cizim('suluk','bostan-suluk');n.append(suluk);
        const a=suluk.animate([{rotate:'10deg'},{rotate:'-37deg',offset:.32},{rotate:'-37deg',offset:.76},{rotate:'10deg',opacity:0}],
          {duration:zaman(1120),fill:'forwards',easing:'ease-in-out'});
        a.onfinish=()=>suluk.remove();
        for(let i=0;i<5;i++){
          const su=h('img.bostan-damla',{src:damla,alt:''});n.append(su);
          const ar=su.animate([{top:'-8%',left:'80%',opacity:0},{opacity:1,offset:.2},{top:'71%',left:34+i*7+'%',opacity:0}],
            {duration:zaman(410),delay:zaman(240+i*96),fill:'both',easing:'ease-in'});
          ar.onfinish=()=>su.remove();
        }
      }
    }else{
      n.append(cizim('suluk','bostan-suluk'));
      jest(n,{birak:(p,_ilk,tik)=>{if(tik||icinde(n,p,10))sula(id);},klavye:()=>sula(id)});
    }
    alan.append(n);
  }
  function topla(id:Urun){
    if(dolu||s.alinan.includes(id))return;
    if(sesli())efekt.yapis();
    al(id);
  }
  function iptal(){
    hareketli?.remove();hareketli=undefined;aktar.hidden=true;
    cevap?.removeAttribute('data-tutuldu');cevap=undefined;kasa.removeAttribute('data-hedef');alan.removeAttribute('data-elde');elde=undefined;
  }
  for(const id of sira){
    const urun=id==='domates'?resim(id):cizim(id);
    const b=dugme(isim[id]+' topla','bostan-urun',urun);
    b.dataset.urun=id;
    if(s.alinan.includes(id)){b.hidden=true;}else if(dolu){b.disabled=true;}
    if(id==='havuc'||id==='patates')b.append(cizim('toprak','bostan-toprak'));
    function sec(){
      iptal();elde=id;cevap=b;b.dataset.tutuldu='true';alan.dataset.elde=id;
      kasa.dataset.hedef='true';aktar.hidden=false;aktar.focus({preventScroll:true});
    }
    let ayni=false;
    jest(b,{
      basla:()=>{ayni=elde===id;iptal();cevap=b;},
      tasi:(p,ilk)=>{
        if(Math.hypot(p.x-ilk.x,p.y-ilk.y)<5&&!hareketli)return;
        if(!hareketli){
          const r=b.getBoundingClientRect();hareketli=id==='salatalik'||id==='patates'?resim(id):urun.cloneNode(true) as HTMLImageElement;
          hareketli.className='bostan-elde';hareketli.style.width=r.width+'px';hareketli.style.height=r.height+'px';alan.append(hareketli);b.dataset.tutuldu='true';
        }
        const r=alan.getBoundingClientRect();hareketli.style.left=(p.x-r.left)+'px';hareketli.style.top=(p.y-r.top)+'px';
        kasa.dataset.hedef=String(icinde(kasa,p,9));
      },
      birak:(p,_ilk,tik)=>{if(tik){if(ayni)iptal();else sec();return;}const hedef=icinde(kasa,p,10);iptal();if(hedef)topla(id);},
      iptal,klavye:sec
    });
    alan.append(b);
  }
  if(s.alinan.length){
    const ileri=dugme(cevir('Bahçeden doğrama tahtasına git','Go to the chopping board'),'bostan-ileri od-genis',ikon('tahta'),ikon('ileri'));ileri.onclick=tahta;
    if(!eksik.length)ileri.dataset.hazir='true';
    alan.append(ileri);
  }
  return alan;
}
