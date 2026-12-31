import {efekt,sesiAc} from '../../src/audio/ses';
import {simge} from './cizim';
import {okul,okulUrl} from './okul-cizim';
import {kopruDuragi,tamamla,type KresKaydi} from './kres-kaydi';
import {otomobil,tekerY} from './kres-oyuncaklari';
import './oyuncak-yolu.css';

const tamYol=1000;
export function yolSozu(k:KresKaydi){
  if(k.arabaSuruldu)return 'kres_araba_garaj';
  if(k.kopruIndi)return 'kres_kopru_hazir';
  return k.surusKonumu>=kopruDuragi?'kres_kopru_yukari':'kres_araba_yol';
}
export function yolaCik(k:KresKaydi){
  k.surusKonumu=0;k.kopruIndi=false;k.arabaSuruldu=false;
}

// Tahta 2000 birim enindedir; yol yüzü yukarıdan 485'te, köprünün milinin ortası (834,485)'te durur.
const w=2000,h=720,ust=300,yolY=485,arabaEn=340,bas=168,kopruMili=834;
const kat=(ad:string,x:number,y:number,en:number,boy:number,sinif='',ek='')=>
  '<img alt="" draggable="false" class="yol-kat '+sinif+'" src="'+okulUrl(ad)+'" style="left:'+x/w*100+'%;top:'+y/h*100+'%;width:'+en/w*100+'%;height:'+boy/h*100+'%;'+ek+'">';
const garaj=[1343,-272+ust,600,480] as const;
const arkaplan=kat('yol-tabla',0,ust,w,420)+kat('agac-1',130,ust-195,234,324)+kat('agac-2',395,ust-120,169,234)+kat('yol-cicek',1500,ust+215,180,117)+
  kat('garaj-arka',...garaj)+kat('kopru',kopruMili-23*.756,yolY-71*.756,484,121,'yol-kanat');
const onplan=kat('garaj-on',...garaj,'yol-on');
const kolResmi=okul('kopru-kol','yol-kol-kat')+okul('kopru-kol-sap','yol-kol-kat yol-mandali');

export function oyuncakYolunuAc(alan:HTMLElement,k:KresKaydi,kaydet:()=>void,soyle:(id:string)=>void,rafa:()=>void){
  const dik=matchMedia('(max-aspect-ratio:1/1)').matches;
  const son=1643,mesafe=son-bas;
  const masa=document.createElement('section');masa.className='oyuncak-yolu';masa.setAttribute('aria-label','Oyuncak köprüsü ve garaj');alan.append(masa);
  const cerceve=document.createElement('div');cerceve.className='yol-kadraj';masa.append(cerceve);
  const gorunen=dik?1010:w;
  cerceve.style.aspectRatio=gorunen+' / '+h;
  const tabla=document.createElement('div');tabla.className='yol-tabla';tabla.style.width=w/gorunen*100+'%';tabla.style.aspectRatio=w+' / '+h;cerceve.append(tabla);
  tabla.innerHTML=arkaplan+onplan;
  function tus(yer:HTMLElement,id:string,ad:string,art:string){
    const b=document.createElement('button');b.type='button';b.dataset.kres=id;b.setAttribute('aria-label',ad);b.innerHTML=art;yer.append(b);return b;
  }
  const araba=tus(tabla,'sur','Arabayı yolda sür',otomobil(undefined,false,k.arabaRengi));araba.className='yol-arabasi';
  araba.style.width=(arabaEn/w*100)+'%';araba.style.top=((yolY-103*arabaEn/190)/h*100)+'%';
  const tekerler=araba.querySelectorAll<SVGGElement>('.oto-teker');
  const kol=tus(tabla,'kopru-kolu','Sarı kolu aşağı indir',kolResmi);kol.className='yol-kolu';
  const tekrar=tus(masa,'yeni-tur','Arabayı yeniden sür',simge('yenile'));tekrar.className='yol-tekrar';
  const park=tus(masa,'park','Arabayı oyun odasının rafına park et',simge('tamam'));park.className='yol-park';
  let kare=0,gecis=0,hazir=k.kopruIndi,calisiyor=true,ardindanSur=false,bekleyenKonum:number|undefined;
  let parmak:{id:number;ilkX:number;ilerleme:number;suruk:boolean}|undefined;
  let kolParmak:{id:number;y:number;oran:number;suruk:boolean}|undefined;
  let kolTikiniYut=false,sonDokunus=0;
  const azHareket=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sinir=()=>hazir?tamYol:kopruDuragi;
  function ciz(){
    const yol=mesafe*k.surusKonumu/tamYol;
    const kadraj=(w-gorunen)*k.surusKonumu/tamYol;
    tabla.style.transform='translateX('+(-kadraj/w*100)+'%)';
    araba.style.left=((bas+yol-arabaEn/2)/w*100)+'%';
    const aci=yol/(18*arabaEn/190)*180/Math.PI;
    tekerler.forEach(g=>g.setAttribute('transform','rotate('+aci+' '+g.dataset.mil+' '+tekerY+')'));
    tabla.classList.toggle('kopru-indi',k.kopruIndi);
    tabla.classList.toggle('kol-bekliyor',!k.kopruIndi&&k.surusKonumu===kopruDuragi);
    tabla.classList.toggle('araba-garajda',k.arabaSuruldu);
    tekrar.hidden=park.hidden=!k.arabaSuruldu;
    kol.disabled=k.kopruIndi;
  }
  function dur(){cancelAnimationFrame(kare);kare=0}
  function konum(n:number){
    const once=k.surusKonumu;
    k.surusKonumu=Math.round(Math.min(sinir(),Math.max(0,n)));
    if(k.surusKonumu===tamYol&&!k.arabaSuruldu){
      k.arabaSuruldu=true;tamamla(k,'blok');efekt.yildiz(1);soyle('kres_araba_garaj');kaydet();
    }else if(!k.kopruIndi&&k.surusKonumu===kopruDuragi&&once<kopruDuragi){
      soyle('kres_kopru_yukari');kaydet();
    }
    ciz();
  }
  function otomatikSur(){
    if(k.arabaSuruldu)return;
    if(k.kopruIndi&&!hazir){ardindanSur=true;return}
    dur();const ilk=k.surusKonumu,hedef=sinir();
    if(ilk===hedef){if(!k.kopruIndi)soyle('kres_kopru_yukari');return}
    if(azHareket()){konum(hedef);kaydet();return}
    const start=performance.now(),sure=Math.max(300,(hedef-ilk)*1.8);
    function sur(t:number){
      if(!calisiyor||!masa.isConnected||document.hidden){dur();kaydet();return}
      const f=Math.min(1,(t-start)/sure);
      konum(ilk+(hedef-ilk)*(f*f*(3-2*f)));
      if(f<1)kare=requestAnimationFrame(sur);else{dur();kaydet()}
    }
    kare=requestAnimationFrame(sur);
  }
  function aciyiGoster(oran:number){
    tabla.style.setProperty('--yol-kopru-acisi',(-57*(1-oran))+'deg');
    tabla.style.setProperty('--yol-kol-acisi',(58*oran)+'deg');
  }
  function aciyiBirak(){
    tabla.classList.remove('kol-elde');
    tabla.style.removeProperty('--yol-kopru-acisi');tabla.style.removeProperty('--yol-kol-acisi');
  }
  function indir(){
    if(k.kopruIndi)return;
    const kalan=1-(kolParmak?.oran??0);
    aciyiBirak();k.kopruIndi=true;ciz();efekt.yapis();kaydet();
    function acildi(){
      if(!calisiyor)return;
      hazir=true;
      if(bekleyenKonum!==undefined){konum(bekleyenKonum);bekleyenKonum=undefined;kaydet()}
      if(ardindanSur){ardindanSur=false;otomatikSur()}else if(!k.arabaSuruldu)soyle('kres_kopru_hazir');
    }
    if(azHareket()||kalan===0)acildi();else gecis=window.setTimeout(acildi,460);
  }
  kol.onpointerdown=e=>{
    if(kolParmak!==undefined||e.button!==0)return;
    sesiAc();kolParmak={id:e.pointerId,y:e.clientY,oran:0,suruk:false};kolTikiniYut=false;kol.setPointerCapture(e.pointerId);
  };
  function koluCek(e:PointerEvent){
    if(kolParmak?.id!==e.pointerId)return;
    const dy=e.clientY-kolParmak.y;
    if(!kolParmak.suruk&&Math.abs(dy)<5)return;
    kolParmak.suruk=true;
    kolParmak.oran=Math.max(0,Math.min(1,dy/Math.max(25,kol.clientHeight*.55)));
    tabla.classList.add('kol-elde');aciyiGoster(kolParmak.oran);
  }
  kol.onpointermove=koluCek;
  kol.onpointerup=e=>{
    if(kolParmak?.id!==e.pointerId)return;
    koluCek(e);const tamam=!kolParmak.suruk||kolParmak.oran>=.65;
    kolTikiniYut=true;
    if(tamam)indir();else aciyiBirak();
    kolParmak=undefined;
  };
  kol.onpointercancel=kol.onlostpointercapture=e=>{
    if(kolParmak?.id===e.pointerId){kolParmak=undefined;kolTikiniYut=true;aciyiBirak()}
  };
  kol.onclick=e=>{if(e.detail===0||!kolTikiniYut){sesiAc();indir()}kolTikiniYut=false};
  araba.onpointerdown=e=>{
    if(e.button!==0||parmak||k.arabaSuruldu)return;
    sesiAc();dur();araba.setPointerCapture(e.pointerId);
    parmak={id:e.pointerId,ilkX:e.clientX,ilerleme:k.surusKonumu,suruk:false};
  };
  function surukle(e:PointerEvent){
    if(!parmak||e.pointerId!==parmak.id||k.arabaSuruldu)return;
    const dx=e.clientX-parmak.ilkX;
    if(!parmak.suruk&&Math.abs(dx)<5)return;
    parmak.suruk=true;
    // Parmağın ekran mesafesinden kameranın aynı anda aldığı yolu düş.
    const hedef=parmak.ilerleme+dx/tabla.getBoundingClientRect().width*w/(mesafe-(w-gorunen))*tamYol;
    if(k.kopruIndi&&!hazir)bekleyenKonum=hedef;
    konum(hedef);
  }
  araba.onpointermove=surukle;
  araba.onpointerup=e=>{
    if(!parmak||e.pointerId!==parmak.id)return;
    surukle(e);const suruk=parmak.suruk;parmak=undefined;sonDokunus=performance.now();ciz();kaydet();
    if(!suruk)otomatikSur();
  };
  araba.onpointercancel=araba.onlostpointercapture=e=>{if(parmak?.id===e.pointerId){parmak=undefined;ciz();kaydet()}};
  araba.onclick=e=>{if(e.detail===0||performance.now()-sonDokunus>600){sesiAc();otomatikSur()}};
  tekrar.onclick=()=>{dur();clearTimeout(gecis);sesiAc();yolaCik(k);hazir=false;ciz();kaydet();soyle('kres_araba_yol')};
  park.onclick=()=>{if(k.arabaSuruldu){sesiAc();k.arabaRafta=true;kaydet();rafa()}};
  ciz();
  return ()=>{calisiyor=false;dur();clearTimeout(gecis);kaydet()};
}
