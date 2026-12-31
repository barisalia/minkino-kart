import {h} from '../../src/ui/dom';
import {cevir as dil,metinCevir} from '../../src/dil';
import {efekt} from '../../src/audio/efekt';
import {dugme} from './gorsel';
import {jest,zaman} from './hareket';
import {tostResmi,tostYigini,ekmekYolu} from './tost-gorseli';
import {tostKivamAdi,tostPisme,tostEsikleri,type TostTaslak,type TostKizarmasi} from './tost-tarifi';
import type {pisirmeSaati} from './pisirme-saati';

const buhar=new URL('../../assets/sef/tepsi/tavuk/buhar.webp',import.meta.url).href;
const kivamlar=['acik','altin','citir','fazla'] as const;
type Ayarlar={
  tas:HTMLElement;hazir:()=>void;duyuru:HTMLElement;t:TostTaslak;
  istek:TostKizarmasi;pisirme:ReturnType<typeof pisirmeSaati>;
  ses:(fn:()=>void)=>void;kaydet:()=>void;sun:()=>void;
};

/** Alt ızgara yerinde kalır. Aynı menteşe etrafında önce iç, sonra dış yüz görünür. */
export function tostPresi({tas,hazir,duyuru,t,istek,pisirme,ses,kaydet,sun}:Ayarlar){
  const makine=dugme(dil('Tost makinesinin kulpunu tut','Hold the handle of the sandwich press'),'tost-pres');
  const sabit=tostResmi('tost/pres','tost-pres-alt');
  const ic=tostResmi('tost/pres','tost-pres-acik');
  const dis=tostResmi('tost/kapali','tost-pres-kapali');
  const yemek=tostYigini(t.katlar,true,t.kizartma);
  const ekmek=yemek.querySelector<HTMLImageElement>('.tost-ust')!;
  yemek.classList.add('tost-preste');
  const duman=h('span.tost-buhar',{},h('img',{src:buhar,alt:''}),h('img',{src:buhar,alt:''}));
  const isik=h('i.tost-isik');
  makine.append(sabit,ic,yemek,dis,duman,isik);tas.append(makine);
  let calisiyor=false,kilit=false,oran=0,sonKayit=t.gecen,onceki:TostKizarmasi|undefined;
  // Kapak her an kaldırılır: tost açık renkte de kalabilir, unutulursa fazla kızarır. İstenen rengin aralığı ağır geçer.
  const no=kivamlar.indexOf(istek),son=tostEsikleri[4];
  const hiz=()=>t.gecen<tostEsikleri[no]?(no>1?1.7:1):t.gecen<tostEsikleri[no+1]?.45:1;

  function eg(konum:number){
    oran=Math.min(1,Math.max(0,konum));
    ic.style.transform='rotateX('+(Math.min(1,oran*2)*90)+'deg)';
    dis.style.transform='rotateX('+((Math.max(.5,oran)-1)*180)+'deg)';
    ic.hidden=oran>=.5;
    dis.hidden=oran<=.5;
    yemek.style.visibility=oran>=.985?'hidden':'visible';
    isik.hidden=oran<.985;
  }
  function gecis(hedef:number,bitti:()=>void){
    const bas=oran,ms=zaman(Math.max(140,Math.abs(hedef-oran)*535));
    kilit=true;
    let ilk:number|undefined;
    function kare(an:number){
      if(!makine.isConnected)return;
      ilk??=an;
      const d=Math.min(1,(an-ilk)/ms);
      eg(bas+(hedef-bas)*(.5-.5*Math.cos(d*Math.PI)));
      if(d<1)requestAnimationFrame(kare);
      else{kilit=false;bitti();}
    }
    requestAnimationFrame(kare);
  }
  function goster(){
    const durum=tostPisme(t.gecen);
    t.kizartma=durum;
    if(onceki===durum)return;
    duyuru.textContent=metinCevir(tostKivamAdi[durum]);
    ekmek.src=tostResmi(ekmekYolu(durum)).src;
    yemek.dataset.kizartma=durum;
    makine.dataset.kivam=durum;
    const tam=durum===istek;
    makine.dataset.tam=String(tam);makine.dataset.gec=String(kivamlar.indexOf(durum)>no);
    if(tam&&calisiyor){ses(()=>efekt.nota(3));hazir();}
    onceki=durum;
  }
  function ilerlet(ms:number){
    if(!makine.isConnected)return false;
    t.gecen=Math.min(son,t.gecen+ms*hiz());
    goster();
    if(t.gecen-sonKayit>=350||t.gecen===son){sonKayit=t.gecen;kaydet();}
    return t.gecen<son;
  }
  function cevir(){
    if(kilit)return;
    if(!calisiyor){
      ses(efekt.cevir);
      gecis(1,()=>{
        calisiyor=true;makine.dataset.kapali='true';
        makine.setAttribute('aria-label',dil('Kulpu kaldır','Lift the handle'));
        pisirme.baslat(ilerlet,kaydet);hazir();
      });
      return;
    }
    pisirme.dur();goster();kaydet();calisiyor=false;
    makine.dataset.kapali='false';ses(efekt.cevir);
    gecis(0,()=>{
      kilit=true;duman.classList.add('tost-buhar-son');
      window.setTimeout(()=>{if(makine.isConnected)sun();},zaman(465));
    });
  }
  function geri(){
    if(kilit)return;
    gecis(calisiyor?1:0,()=>{});
  }
  jest(makine,{
    tasi:(p,a)=>{
      if(kilit)return;
      const d=(p.y-a.y)/(makine.clientHeight*.72);
      eg(calisiyor?1+d:d);
    },
    birak:(_p,_a,tik)=>{
      if(kilit)return;
      if(tik||(calisiyor?oran<.75:oran>.3))cevir();else geri();
    },iptal:geri,klavye:cevir
  });
  makine.dataset.kapali='false';eg(0);goster();
}
