import {en,boy,palet,resimAtolyesi,ucuBirlestir,resminKopyasi,panoyaAs,type Hamle,type Nokta,type Arac} from './pano-resmi';
import {tamamla,type KresKaydi} from './kres-kaydi';
import {simge} from './cizim';
import {okul,okulUrl} from './okul-cizim';
import {sirayaParlat} from './parlat';
import {sayfalar,sayfaAdlari,sayfayiCiz,sayfalariHazirla,type ResimSayfasi} from './boyama-sayfalari';
import kalem from '../../assets/hazirlik/okul/kalem-siyah.webp';
import firca from '../../assets/hazirlik/etkinlik/kalemlik-1.webp';
import kova from '../../assets/giysin/ikon/kova.webp';
import {efekt,sesiAc} from '../../src/audio/ses';
import './kendi-resmim.css';
export const bosKagit=okul('kagit-tomari')+okul('kalem-1','oz-kalem');
const undo=simge('geri-al');
export function kendiResminiAc(alan:HTMLElement,k:KresKaydi,kaydet:()=>void,asildi:()=>void,soyle:(id:string)=>void){
  const d=k.serbestResim,masa=document.createElement('section');masa.className='oz-resim';alan.append(masa);
  masa.innerHTML='<div class="oz-cerceve"><div class="oz-kagit"><canvas aria-label="Serbest resim kâğıdı"></canvas></div></div><div class="oz-arac"></div><div class="oz-palet"></div>';
  const c=masa.querySelector('canvas')!,atolye=resimAtolyesi(c,{ciz:ctx=>sayfayiCiz(ctx,d.sayfa),kapali:()=>d.sayfa!=='bos'});
  let ileriAl:Hamle[]=[];
  let aktif:{id:number;iz:Hamle}|undefined;
  const araclar=masa.querySelector<HTMLElement>('.oz-arac')!,renkler=masa.querySelector<HTMLElement>('.oz-palet')!;
  const tus=(yer:HTMLElement,ad:string,art:string,calis:()=>void)=>{
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',ad);b.innerHTML=art;b.onclick=()=>{if(aktif)return;sesiAc();calis()};yer.append(b);return b;
  };
  const aletler=([['kalem','Siyah çizgi kalemi',kalem],['firca','Renkli fırça',firca],['kova','Kapalı şeklin içini boya',kova]] as const)
    .map(([arac,ad,img])=>tus(araclar,ad,'<img alt="" draggable="false" src="'+img+'">',()=>{d.arac=arac;guncelle();kaydet();efekt.dokunma()}));
  const geri=tus(araclar,'Son çizgiyi geri al',undo,()=>{
    const h=d.hamleler.pop();if(h)ileriAl.push(h);atolye.yukle(d.hamleler);guncelle();kaydet();
  });
  const yine=tus(araclar,'Geri aldığın çizgiyi getir',undo,()=>{
    const h=ileriAl.pop();if(h)d.hamleler.push(h);atolye.yukle(d.hamleler);guncelle();kaydet();
  });yine.className='oz-yine';
  const as=tus(araclar,'Kendi resmini panoya as',simge('tamam'),()=>{
    if(!d.hamleler.length)return;
    panoyaAs(resminKopyasi(c));d.hamleler=[];tamamla(k,'serbest-resim');kaydet();asildi();
  });as.className='oz-as';
  const renkAdlari=['Mercan','Sarı','Yeşil','Mavi','Mor'];
  const boyalar=palet.map((_,i)=>tus(renkler,renkAdlari[i]+' boya',okul('boya-kutu-'+i),()=>{
    d.renk=i;if(d.arac==='kalem')d.arac='firca';guncelle();kaydet();efekt.dokunma();
  }));
  function guncelle(){
    aletler.forEach((b,i)=>b.setAttribute('aria-pressed',String(d.arac===(['kalem','firca','kova'] as Arac[])[i])));
    boyalar.forEach((b,i)=>b.setAttribute('aria-pressed',String(d.arac!=='kalem'&&d.renk===i)));
    geri.disabled=as.disabled=!d.hamleler.length;yine.disabled=!ileriAl.length;
    for(const [sayfa,b] of sekmeler)b.setAttribute('aria-pressed',String(sayfa===d.sayfa));
  }
  function nokta(e:PointerEvent):Nokta{
    const r=c.getBoundingClientRect();
    return [Math.max(0,Math.min(en-1,Math.round((e.clientX-r.left)/r.width*en))),Math.max(0,Math.min(boy-1,Math.round((e.clientY-r.top)/r.height*boy)))];
  }
  c.onpointerdown=e=>{
    if(aktif||e.button!==0)return;
    if(d.hamleler.length>=180){soyle('kres_resim_dolu');return}
    e.preventDefault();sesiAc();c.setPointerCapture(e.pointerId);
    aktif={id:e.pointerId,iz:{arac:d.arac,renk:d.renk,sinirli:d.arac==='firca',noktalar:[nokta(e)]}};
    if(d.arac!=='kova')atolye.goster(aktif.iz);
  };
  function noktaEkle(e:PointerEvent){
    if(!aktif||aktif.id!==e.pointerId||aktif.iz.arac==='kova')return;
    const pts=aktif.iz.noktalar,p=nokta(e),son=pts[pts.length-1];
    if(Math.hypot(p[0]-son[0],p[1]-son[1])<1.5)return;
    if(pts.length>=595)aktif.iz.noktalar=pts.filter((_,i)=>i%2===0);
    aktif.iz.noktalar.push(p);
  }
  c.onpointermove=e=>{
    if(aktif?.id!==e.pointerId||aktif.iz.arac==='kova')return;
    for(const n of e.getCoalescedEvents?.()??[])noktaEkle(n);
    noktaEkle(e);atolye.goster(aktif.iz);
  };
  c.onpointerup=e=>{
    if(aktif?.id!==e.pointerId)return;
    noktaEkle(e);const iz=aktif.iz;aktif=undefined;ucuBirlestir(iz,d.hamleler);
    const sonuc=atolye.uygula(iz);
    if(sonuc){d.hamleler.push(iz);ileriAl=[];kaydet()}else if(sonuc===false)soyle(d.sayfa==='bos'?'pano_alan':'kres_resim_ic');
    atolye.goster();guncelle();
  };
  c.onlostpointercapture=c.onpointercancel=e=>{if(aktif?.id===e.pointerId){aktif=undefined;atolye.goster()}};
  const raf=document.createElement('div');raf.className='oz-sayfalar';masa.append(raf);
  const sekmeler=new Map<ResimSayfasi,HTMLButtonElement>();
  for(const ad of sayfalar){
    const b=tus(raf,sayfaAdlari[ad]+' sayfası',okul('resim-kagidi')+(ad==='bos'?okul('kalem-1','oz-kalem'):'<img class="oz-kucuk" alt="" draggable="false" src="'+okulUrl(ad)+'">'),()=>{
      if(ad===d.sayfa||aktif)return;
      d.taslaklar[d.sayfa]=d.hamleler;d.sayfa=ad;d.hamleler=d.taslaklar[ad]??[];delete d.taslaklar[ad];
      ileriAl=[];d.arac=ad==='bos'?'kalem':'kova';atolye.yukle(d.hamleler);guncelle();kaydet();efekt.sayfa();
    });
    sekmeler.set(ad,b);
  }
  atolye.yukle(d.hamleler);guncelle();sirayaParlat(masa,'button:not(:disabled)');
  void sayfalariHazirla().then(()=>{if(masa.isConnected&&!aktif)atolye.yukle(d.hamleler)});
}
