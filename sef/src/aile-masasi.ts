import {h} from '../../src/ui/dom';
import {sus} from '../../src/audio/konusma';
import {efekt} from '../../src/audio/efekt';
import {dugme,ikon} from './gorsel';
import {hareket,jest,merkez,salla,zaman,type Nokta} from './hareket';
import {hareketRehberi} from './rehber';
import {salonSesiniCal} from './misafir';
import type {Masa} from './tepsi-fisleri';
import './aile-masasi.css';

type AileYemegi='omlet'|'icecek';
const yerler=[
  {kim:'anne',yemek:'icecek',ad:'Anne',isim:'Limon suyu'},
  {kim:'kino',yemek:'omlet',ad:'Kino',isim:'Omlet'},
] as const;
const tepsi=new URL('../../assets/sef/arabali-servis/tepsi.webp',import.meta.url).href;

/** Her misafirin önünde beklediği yemeğin soluk hâli durur; tabak dokununca sahibine gider, yanlış yerde geri döner. */
export function aileMasasi(sahne:HTMLElement,masa:Masa,gida:(p:AileYemegi)=>HTMLElement,kaydet:()=>void,geri:()=>void,teslim:()=>void,sesli:()=>boolean){
  const alan=h('section.aile-servisi',{'aria-label':'Aile kahvaltısını masaya yerleştir'});
  const tahta=h('div.aile-servis-tepsisi',{},h('img',{src:tepsi,alt:'',draggable:false}));
  const don=dugme('Tepsiye geri dön','aile-geri',ikon('geri'));
  const hedefler=new Map<AileYemegi,HTMLElement>();
  const yerlesen=masa.aileServisi??=[];
  let kapandi=false,mesgul=false,saat=0;
  const sonraki=()=>yerler.find(k=>masa.tabaklar[k.yemek]&&!yerlesen.includes(k.yemek));
  const siradaki=()=>{for(const [y,el] of hedefler)el.toggleAttribute('data-sirada',y===sonraki()?.yemek);};
  const isaret=hareketRehberi(sahne,()=>{
    const k=sonraki(),tabak=k&&tahta.querySelector(`[data-yemek="${k.yemek}"]`);
    return k&&tabak?[merkez(tabak),merkez(hedefler.get(k.yemek)!)]:[];
  },()=>!mesgul&&!kapandi);
  const bitir=()=>{
    if(kapandi||sonraki())return;
    tahta.dataset.bos='true';isaret.kapat();
    saat=window.setTimeout(()=>{if(alan.isConnected&&!kapandi){kapandi=true;sus();teslim();}},zaman(1100));
  };
  const konus=(kim:'anne'|'kino',son:'teslim'|'yanlis')=>{if(sesli())void salonSesiniCal(kim,kim+'-aile-'+son,son==='teslim'?'tesekkur':'istek');};
  for(const k of yerler){
    const yer=h('div.aile-sofra-yeri',{role:'img','aria-label':k.ad+' '+k.isim.toLocaleLowerCase('tr')+' bekliyor'},gida(k.yemek));
    yer.dataset.kim=k.kim;yer.dataset.dolu=String(yerlesen.includes(k.yemek));
    hedefler.set(k.yemek,yer);alan.append(yer);
    if(!masa.tabaklar[k.yemek]||yerlesen.includes(k.yemek))continue;
    const tabak=dugme(k.isim+' tabağını '+k.ad+' için sofraya koy','aile-yemek',gida(k.yemek));
    tabak.dataset.yemek=k.yemek;tahta.append(tabak);
    const koy=()=>{
      yerlesen.push(k.yemek);yer.dataset.dolu='true';tabak.style.visibility='hidden';tabak.disabled=true;mesgul=false;
      if(sesli())efekt.yapis();
      konus(k.kim,'teslim');kaydet();siradaki();bitir();isaret.planla();
    };
    const git=()=>{
      if(mesgul||kapandi)return;mesgul=true;
      const x=merkez(tabak),y=merkez(yer);
      void hareket(tabak,[{translate:'0 0'},{translate:(y.x-x.x)+'px '+(y.y-x.y)+'px'}],380).then(()=>{if(!kapandi)koy();});
    };
    /** Yanlış kişinin önüne konan tabak: yüzünü buruşturur, kimin olduğunu söyler, tabağı geri iter. */
    const geriIt=async(y:(typeof yerler)[number])=>{
      mesgul=true;
      const t=merkez(tabak),m=merkez(hedefler.get(y.yemek)!),yol=(m.x-t.x)+'px '+(m.y-t.y)+'px';
      const figur=sahne.querySelector<HTMLElement>('.salon-figur[data-karakter="'+y.kim+'"]'),govde=figur?.querySelector('.restoran-oyuncu-bedeni>img');
      const yuz=(ad:string)=>figur?.dispatchEvent(new CustomEvent('restoran-yuz',{detail:ad}));
      tabak.dataset.elde='true';tabak.style.translate=yol;alan.dataset.sonuc='yanlis';
      yuz('eksi');konus(y.kim,'yanlis');salla(tabak,yer);
      if(govde)void hareket(govde,Array.from({length:9},(_,i)=>({transform:'translateX('+(i%2?-1.6:1.6)+'%)'})),620);
      await new Promise<void>(r=>{window.setTimeout(r,zaman(900));});
      if(kapandi||!tabak.isConnected)return;
      await hareket(tabak,[{translate:yol},{translate:'0 0'}],380);
      sifirla();yuz('kapali');delete alan.dataset.sonuc;mesgul=false;isaret.planla();
    };
    const sifirla=()=>{tabak.style.translate='';delete tabak.dataset.elde;};
    const uzak=(p:Nokta,y:(typeof yerler)[number])=>{const m=merkez(hedefler.get(y.yemek)!);return Math.hypot(p.x-m.x,p.y-m.y);};
    // Tabağın ya da misafirin yakınına bırakmak yeter: en yakın yer kazanır.
    const ustunde=(p:Nokta)=>{
      const y=uzak(p,yerler[0])<uzak(p,yerler[1])?yerler[0]:yerler[1];
      return uzak(p,y)<hedefler.get(y.yemek)!.clientWidth?y:undefined;
    };
    jest(tabak,{
      tasi:(p,ilk)=>{if(mesgul)return;tabak.dataset.elde='true';tabak.style.translate=(p.x-ilk.x)+'px '+(p.y-ilk.y)+'px';},
      birak:(p,_ilk,tik)=>{
        sifirla();if(mesgul||kapandi)return;
        if(tik){git();return;}
        const y=ustunde(p);if(!y)return;
        if(y===k)koy();else void geriIt(y);
      },
      iptal:sifirla,klavye:git,
    });
  }
  don.onclick=()=>{if(!kapandi){sus();geri();}};
  alan.append(tahta,don);sahne.append(alan);
  siradaki();
  if(sonraki())isaret.planla();else bitir();
  return ()=>{kapandi=true;window.clearTimeout(saat);isaret.kapat();sus();};
}
