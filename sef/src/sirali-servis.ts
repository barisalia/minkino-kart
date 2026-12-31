import {h} from '../../src/ui/dom';
import {dugme,ikon} from './gorsel';
import {hareket,icinde,jest,merkez,salla,zaman,type Nokta} from './hareket';
import {hareketRehberi,isaretliYol} from './rehber';
import {lokmaSun} from './restoran-tadim';
import type {Parca} from './tepsi-fisleri';
import './sirali-servis.css';

interface Sofra {
  sira: readonly Parca[];
  istenen:(p:Parca)=>HTMLElement;
  hazirlanan:(p:Parca)=>HTMLElement;
  adi:(p:Parca,hazir:boolean)=>string;
  puani:(p:Parca)=>number;
  kaydet:(evre:1)=>void;
  tadildi:(p:Parca,tabak:HTMLElement)=>void;
  bitir:()=>void;
  geri:()=>void;
}
// Müşterinin düşünce balonunda istediği sıradaki tabak görünür. Çocuğun
// elindeki tabaklar kendi hazırladığı ve süslediği gerçek porsiyonlardır.
export function siraliServis(sahne:HTMLElement,ilk:0|1,sofra:Sofra){
  const alan=h('section.sirali-servis',{'aria-label':'Ana yemek ve tatlı servisi'});
  const balon=h('span.sirali-istek',{role:'img'});
  const yer=dugme('Misafirin servis tabağı','sirali-yer');
  const isaret=hareketRehberi(alan,()=>isaretliYol(alan),()=>!oynuyor);
  const tepsi=h('div.sirali-tepsi');
  const don=dugme('Tepsiye geri dön','sirali-geri',ikon('geri'));
  let evre:number=ilk,oynuyor=false;
  let elde:HTMLButtonElement|null=null;
  const kartlar=new Map<Parca,HTMLButtonElement>();
  function hedefte(n:Nokta){
    const yuz=sahne.querySelector('.salon-figur:not(.salon-arkadas) .salon-yuzune-dokun');
    return icinde(yer,n,8)||!!(yuz&&icinde(yuz,n,6));
  }
  function geriKoy(){
    if(elde){elde.style.translate='';delete elde.dataset.elde;elde=null;}
    delete yer.dataset.birak;
  }
  function guncelle(){
    const p=sofra.sira[evre];
    alan.dataset.evre=String(evre);
    balon.replaceChildren(sofra.istenen(p));
    // İstenen yemek misafirin önünde soluk durur; gelen tabak tam oraya oturur.
    yer.replaceChildren(sofra.istenen(p));yer.dataset.bekliyor='true';
    balon.setAttribute('aria-label','Şimdi '+sofra.adi(p,false));
    for(const [k,b] of kartlar){
      b.hidden=sofra.sira.indexOf(k)<evre;
      if(k===p){b.dataset.el='';b.dataset.elHedef='.sirali-yer';}else delete b.dataset.el;
    }
    isaret.planla();
  }
  /** Sırası gelmeyen tabak misafirin önüne konur; yüzünü buruşturup geri iter, tabak tepside kalır. */
  async function geriIt(p:Parca){
    const b=kartlar.get(p)!,m=merkez(b),y=merkez(yer),yol=(y.x-m.x)+'px '+(y.y-m.y)+'px';
    const figur=sahne.querySelector<HTMLElement>('.salon-figur:not(.salon-arkadas)');
    const govde=figur?.querySelector('.restoran-oyuncu-bedeni>img');
    const yuz=(ad:string)=>figur?.dispatchEvent(new CustomEvent('restoran-yuz',{detail:ad}));
    oynuyor=true;alan.dataset.sonuc='yanlis';don.disabled=true;b.style.zIndex='9';
    await hareket(b,[{translate:'0 0'},{translate:yol}],320);
    b.style.translate=yol;yuz('eksi');salla(b,balon);
    if(govde)void hareket(govde,Array.from({length:9},(_,i)=>({transform:'translateX('+(i%2?-1.6:1.6)+'%)'})),620);
    await new Promise<void>(r=>{window.setTimeout(r,zaman(760));});
    await hareket(b,[{translate:yol},{translate:'0 0'}],340);
    b.style.translate='';b.style.zIndex='';yuz('kapali');
    if(!alan.isConnected)return;
    oynuyor=false;don.disabled=false;alan.dataset.sonuc='siradaki';isaret.planla();
  }
  function sun(p:Parca){
    if(oynuyor||!alan.isConnected)return;
    geriKoy();
    if(sofra.sira[evre]!==p){void geriIt(p);return;}
    oynuyor=true;alan.dataset.sonuc='tadiyor';delete yer.dataset.bekliyor;don.disabled=true;
    kartlar.get(p)!.hidden=true;
    yer.replaceChildren(sofra.hazirlanan(p));
    lokmaSun(sahne,yer,p,sofra.puani(p),()=>{
      if(!alan.isConnected)return;
      sofra.tadildi(p,yer);
      evre++;
      if(evre===sofra.sira.length){isaret.kapat();sofra.bitir();return;}
      sofra.kaydet(1);
      oynuyor=false;don.disabled=false;delete yer.dataset.tukendi;delete yer.dataset.lokmaAdedi;
      alan.dataset.sonuc='siradaki';guncelle();
    });
  }
  for(const p of [...sofra.sira].reverse()){
    const b=dugme(sofra.adi(p,true)+' sun','sirali-tabak',sofra.hazirlanan(p));
    b.dataset.yemek=p;tepsi.append(b);kartlar.set(p,b);
    jest(b,{tasi:(son,ilk)=>{
      if(oynuyor||(elde&&elde!==b))return;
      if(!elde&&Math.hypot(son.x-ilk.x,son.y-ilk.y)<5)return;
      elde=b;
      b.dataset.elde='true';b.style.translate=(son.x-ilk.x)+'px '+(son.y-ilk.y)+'px';
      yer.dataset.birak=hedefte(son)?'burada':'hazir';
    },birak:(son,_ilk,tik)=>{
      if(elde&&elde!==b)return;
      geriKoy();
      if(tik||hedefte(son))sun(p);
    },iptal:()=>{if(elde===b)geriKoy();},klavye:()=>sun(p)});
  }
  yer.onclick=()=>balon.animate([{scale:1},{scale:1.12},{scale:1}],{duration:280});
  don.onclick=()=>{if(!oynuyor){isaret.kapat();sofra.geri();}};
  alan.append(balon,yer,tepsi,don);sahne.append(alan);guncelle();
}
