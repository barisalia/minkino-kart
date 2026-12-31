import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme,ikon} from '../gorsel';
import {jest,merkez,type Nokta} from '../hareket';
import {alan,buton,koy,nokta,rozet} from '../bahce-ekmegi/cizim';
import {hatirlat,parlat,sek} from '../bahce-ekmegi/hareket';
import {adlar,malzemeler,type Malzeme} from './tarif';
import {ic,ciz,type Tezgah} from './cizim';

const baslik=cevir('Kendi tarifim','My recipe');
export function kartDugmesi(ac:()=>void){
  return buton(baslik,'gz-tasarla',ac,h('span',{},ic('domates'),ic('peynir'),ic('ispanak')),h('strong',{},baslik));
}

type Yuva=Malzeme|null;
/** Sadece aynı pişmiş gözlemeye ve yaşa ait taslağı devam ettir. */
function taslak(o:Tezgah){
  const anahtar='minkino-sef-gozleme-kart-v1-'+o.yas;
  const id=JSON.stringify([o.m.tur,o.m.harc,o.m.sus]);
  const bos=Array<Yuva>(o.m.harc.length).fill(null);
  function oku():Yuva[]{
    try{
      const k=JSON.parse(localStorage.getItem(anahtar)??'null');
      if(k?.id===id&&Array.isArray(k.kart)&&k.kart.length===bos.length&&
        k.kart.every((t:Yuva)=>t===null||malzemeler.includes(t)))return k.kart;
    }catch{/* Özel pencere */}
    return bos;
  }
  function sakla(kart:Yuva[]){
    try{localStorage.setItem(anahtar,JSON.stringify({id,kart}));}catch{/* Oyun bellekte sürer. */}
  }
  return {oku,sakla};
}

export function kendiTarifim(o:Tezgah,pisir:(t:Malzeme[])=>void){
  const {sahne,m}=o;
  const defter=taslak(o),kart=defter.oku(),n=kart.length;
  const kutu=h('div.gz-kart',{'data-sayi':n,'aria-label':baslik});
  const raf=h('div.gz-kart-raf');
  const once=cevir('Önceki tarifim','Last recipe');
  const harc=m.harc.filter((t):t is Malzeme=>t!==null);
  const kopya=buton(once,'gz-kopya',()=>yine(),h('span',{},...harc.map(t=>ic(t))),h('strong',{},once));
  const hazir=cevir('Pişirelim','Let’s cook');
  const basla=buton(hazir,'gz-kart-basla',()=>{
    if(kart.includes(null))return;
    o.kilitle(async()=>{
      o.ses('tepsi');
      await o.hareket(kutu,[{transform:'none'},{transform:'translateY(-4%)'},{transform:'translate(75%,7%) scale(.28)',opacity:0}],442);
      pisir(kart.filter((v):v is Malzeme=>v!==null));
    });
  },ciz('raf'),h('strong',{},hazir),ikon('ileri'));
  const bellek:Yuva[][]=[];
  const geri=rozet(cevir('Son değişikliği geri al','Undo the last change'),'geriAl',()=>{
    const onceki=bellek.pop();
    if(onceki){kart.splice(0,n,...onceki);o.ses('sec');yenile();}
  },'gz-kart-geri');
  const yerler:HTMLButtonElement[]=[];
  const tuslar:HTMLButtonElement[]=[];
  sahne.append(kutu,raf,kopya,basla,geri);
  function sakla(){
    bellek.push(kart.slice());if(bellek.length>30)bellek.shift();
  }
  function yenile(){
    const adet=kart.filter(Boolean).length;
    for(const [i,b] of yerler.entries()){
      const t=kart[i];
      b.replaceChildren(...(t?[ic(t),ikon('kapat')]:[h('span',{},String(i+1))]));
      b.setAttribute('aria-label',t?cevir(adlar[t]+' çıkar','Remove '+adlar[t])+' '+(i+1):cevir('Boş yer ','Empty spot ')+(i+1));
      b.dataset.tat=t??'';b.disabled=!t;
    }
    defter.sakla(kart);
    o.say(adet,n);
    basla.disabled=adet<n;geri.disabled=!bellek.length;
    for(const b of tuslar)b.disabled=adet===n;
    kopya.disabled=kart.every((t,i)=>t===harc[i]);
    o.baslik(adet===n?cevir('Tarifin hazır!','Your recipe is ready!'):cevir('Malzemelerini seç','Pick your ingredients'));
    if(adet===n)o.ipucu(basla);
    else o.ipucu(tuslar[adet%tuslar.length],yerler[kart.indexOf(null)]);
  }
  function ekle(t:Malzeme,b:HTMLButtonElement,p?:Nokta){
    if(!kart.includes(null))return;
    if(p&&!alan(kutu,p,12)){hatirlat(b);yenile();return;}
    const i=p?yerler.findIndex(v=>alan(v,p)):kart.indexOf(null);
    if(i>=0&&kart[i]){hatirlat(yerler[i]);o.ipucu(b,yerler[kart.indexOf(null)]);return;}
    const j=i>=0?i:kart.indexOf(null);
    const ilk=p??merkez(b),son=merkez(yerler[j]);
    o.kilitle(async()=>{
      sakla();kart[j]=t;yenile();
      const g=yerler[j].querySelector('img')!;
      const dx=ilk.x-son.x,dy=ilk.y-son.y;
      o.ses('sec');
      await o.hareket(g,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'translate('+dx*.41+'px,'+(dy*.41-16)+'px)',offset:.53},{transform:'none'}],p?175:368);
      sek(yerler[j]);o.ses('sira',kart.filter(Boolean).length/n);
      if(!basla.disabled){parlat(o,{x:87,y:35});sek(basla);}
    });
  }
  function yine(){
    if(kopya.disabled)return;
    o.kilitle(async()=>{
      const img=kopya.querySelectorAll('img');
      sakla();kart.splice(0,n,...harc);yenile();o.ses('ac');
      await Promise.all(yerler.map(async(b,i)=>{
        const a=merkez(img[i]),z=merkez(b);
        await o.hareket(b.querySelector('img')!,[{transform:'translate('+(a.x-z.x)+'px,'+(a.y-z.y)+'px) scale(.6)'},{transform:'none'}],300+i*68);
      }));
      o.ses('ding');sek(basla);
    });
  }
  for(let i=0;i<n;i++){
    const b=buton(String(i+1),'gz-kart-yer',()=>{
      if(kart[i]){sakla();kart[i]=null;o.ses('sec');yenile();sek(b);}
    });
    yerler.push(b);kutu.append(b);
  }
  for(const t of malzemeler){
    const b=dugme(adlar[t],'be-tat',ic(t));
    tuslar.push(b);b.dataset.tat=t;raf.append(b);
    let g:HTMLImageElement|undefined;
    function son(){g?.remove();g=undefined;for(const e of yerler)e.classList.remove('gz-uygun');}
    jest(b,{
      tasi:p=>{
        if(!g){g=ic(t,'be-gecici');sahne.append(g);}
        koy(g,nokta(sahne,p));yerler.forEach(v=>v.classList.toggle('gz-uygun',v.disabled&&alan(v,p)));
      },
      birak:(p,_u,tik)=>{son();ekle(t,b,tik?undefined:p);},
      klavye:()=>ekle(t,b),iptal:()=>{son();yenile();}
    });
  }
  yenile();
}
