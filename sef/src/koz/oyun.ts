import {h} from '../../../src/ui/dom';
import {cevir} from '../../../src/dil';
import {efekt} from '../../../src/audio/efekt';
import {yasOku,type Ayar} from '../bahce-ekmegi/oyun';
import {buton,rozet} from '../bahce-ekmegi/cizim';
import {dugme} from '../gorsel';
import {icinde,jest,yerindenGel,salla} from '../hareket';
import {cizimHazirla} from '../sahne-gecis';
import {yemeKaresi} from '../yeme-kareleri';
import './koz.css';

const misir={
  az:new URL('./az.webp',import.meta.url).href,
  cok:new URL('./cok.webp',import.meta.url).href,
  cig:new URL('./cig.webp',import.meta.url).href,
  tam:new URL('./tam.webp',import.meta.url).href,
  yanik:new URL('./yanik.webp',import.meta.url).href,
};
const resimler=import.meta.glob<string>(['../../../assets/sef/salon/{kino,baba,anne}-portre-0.webp','../../../assets/sef/ikon-atolyesi/simge/el.webp','../../../assets/sef/sis/{izgara,tezgah,eldiven,tabak,servis-masasi}.webp',
  '../../../assets/sef/sofra-tepki/{baba,kino,anne}-eksi*.webp','../../../assets/sef/salon/oyuncular/{baba,kino,anne}-otur-5.webp',
  '../../../assets/matematik/dolmus/duman-0.webp'],{eager:true,query:'?url',import:'default'});
const yol=(ad:string)=>resimler['../../../assets/'+ad+'.webp'];
const resim=(src:string,sinif='')=>h('img',{src,alt:'',class:sinif,draggable:false});
const sis=(ad:string,sinif='')=>resim(yol('sef/sis/'+ad),sinif);
const ad=cevir('Közde Mısır','Grilled Corn');
const sira=[
  {kim:'kino',ad:'Kino',istek:'az',soz:cevir('Az pişmiş','Lightly grilled')},
  {kim:'baba',ad:cevir('Baba','Dad'),istek:'tam',soz:cevir('Tam pişmiş','Golden')},
  {kim:'anne',ad:cevir('Anne','Mom'),istek:'cok',soz:cevir('Çok pişmiş','Well done')},
] as const;
const tadim=sira.map(k=>Array.from({length:10},(_,i)=>yemeKaresi(k.kim,i)));
const evreler=['cig','az','tam','cok','yanik'] as const;
export const kozHazir=()=>cizimHazirla([...Object.values(resimler),...Object.values(misir),...tadim.flat()]);
export function kozKarti(ac:()=>void){
  const b=buton(ad,'siparis-karti koz-kart',ac,h('span.raf-gorseli',{},resim(misir.tam)),h('span.kart-ad',{},ad));
  b.dataset.tezgah='koz';return b;
}
type Renk=keyof typeof misir;
type Adim='koy'|'pisir'|'sun'|'son';
interface Tur{adim:Adim;renk:Renk;ms:number[];konuk:number;secilen:number}
const ilk=():Tur=>({adim:'koy',renk:'cig',ms:[-1,-1],konuk:0,secilen:0});
function oku(id:string){
  try{
    const t:Tur=JSON.parse(localStorage.getItem(id)??'null');
    if(t&&['koy','pisir','sun','son'].includes(t.adim)&&Object.hasOwn(misir,t.renk)){
      // Eski tek koçanlı kaydın müşterisi Baba idi.
      if(typeof t.ms==='number')return {...t,ms:[t.adim==='koy'?-1:t.ms,-1],konuk:1,secilen:0};
      if([0,1,2].includes(t.konuk)&&[0,1].includes(t.secilen)&&Array.isArray(t.ms)&&t.ms.length===2&&t.ms.every(n=>Number.isFinite(n)&&n>=-1))return t;
    }
  }catch{/* Geçici oturumda da oyna. */}
  return ilk();
}
export function kozAc(kok:HTMLElement,ayar:Ayar){
  const yas=yasOku(),id='minkino-sef-koz-v1-'+yas;
  const sinir=yas==='2-3'?[0,2500,7000,11500,16500]:[0,2100,5400,8700,12300];
  const evre=(ms:number)=>evreler[sinir.filter(n=>n<=Math.max(0,ms)).length-1];
  const siparis=()=>sira[t.konuk];
  let t=oku(id),bas=0,saat=0,tadimSaati=0,kapali=false,tutuldu=-1;
  const alan=h('div.koz-alan'),ust=h('header.be-ust'),bilgi=h('div.koz-bilgi',{'aria-live':'polite'});
  const oyun=h('section.koz-oyun',{'aria-label':ad},alan,ust);
  kok.append(oyun);
  const yaz=()=>{try{localStorage.setItem(id,JSON.stringify(t));}catch{/* Oyun bellekte devam eder. */}};
  const cal=(fn:()=>void)=>{if(ayar.sesli())fn();};
  function dur(){
    clearTimeout(saat);
    if(bas){
      const fark=performance.now()-bas;bas=0;
      t.ms=t.ms.map((n,i)=>n<0||i===tutuldu?n:Math.min(sinir[4],n+fark));
    }
    yaz();
  }
  function geri(){
    if(kapali)return;
    kapali=true;dur();clearTimeout(tadimSaati);document.removeEventListener('visibilitychange',gorunur);
    window.removeEventListener('pagehide',dur);oyun.remove();ayar.cikis();
  }
  function kumanda(){
    const acik=ayar.sesli();
    ust.replaceChildren(rozet(cevir('Tariflere dön','Back to recipes'),'geri',geri,'koz-geri'),bilgi,
      rozet(acik?cevir('Sesi kapat','Sound off'):cevir('Sesi aç','Sound on'),acik?'hoparlor':'sessiz',()=>{ayar.sesDegistir();kumanda();}));
  }
  function gorunur(){
    if(document.hidden)dur();
    else if(t.adim==='pisir')pisir();
  }
  document.addEventListener('visibilitychange',gorunur);
  window.addEventListener('pagehide',dur);
  function git(adim:Adim){
    dur();t.adim=adim;tutuldu=-1;yaz();goster();
  }
  // Dokununca ocaktan kaldır. Yanlış yere bırakıldığında geçen süreyi ekleme.
  function tasi(b:HTMLButtonElement,hedef:HTMLElement,bitir:()=>void,no=2){
    let bitti=false;
    const birak=(uygun:boolean)=>{
      if(bitti||!b.isConnected||tutuldu!==no)return;
      dur();b.style.translate='';tutuldu=-1;
      if(uygun){bitti=true;bitir();}
      else{if(t.adim==='pisir')pisir();salla(b,hedef);}
    };
    const tut=()=>{if(tutuldu!==-1)return;dur();tutuldu=no;if(t.adim==='pisir')pisir();};
    jest(b,{basla:tut,
      tasi:(p,a)=>{if(tutuldu===no)b.style.translate=(p.x-a.x)+'px '+(p.y-a.y)+'px';},
      iptal:()=>birak(false),birak:(p,_a,tik)=>birak(tik||icinde(hedef,p,14)),klavye:()=>{tut();birak(true);}});
  }

  function istek(metin:string){
    bilgi.replaceChildren(resim(yol('sef/salon/'+siparis().kim+'-portre-0'),'koz-portre'),resim(misir[siparis().istek],'koz-ornek'),document.createTextNode(metin));
  }
  function pisir(){
    if(kapali||document.hidden||bas)return;
    let bekle=Infinity,hazir=false;
    alan.querySelectorAll<HTMLButtonElement>('.koz-al').forEach((b,i)=>{
      const ms=t.ms[i],renk=evre(ms);
      const uygun=renk===siparis().istek;
      if(uygun&&b.dataset.renk!==renk)cal(efekt.tink);
      if(b.dataset.renk!==renk)b.querySelector<HTMLImageElement>('.koz-kocan')!.src=misir[renk];
      b.dataset.renk=renk;b.dataset.uygun=String(uygun);hazir||=uygun;
      if(ms<0||i===tutuldu)return;
      const son=sinir.find(n=>n>ms);
      if(son)bekle=Math.min(bekle,son-ms);
    });
    const gecti=t.ms.some(ms=>ms>=0)&&t.ms.every(ms=>ms<0||evreler.indexOf(evre(ms))>evreler.indexOf(siparis().istek));
    oyun.dataset.ipucu=hazir?'al':gecti?'gec':t.adim;
    istek(hazir||gecti?cevir('Tabağa al!','Plate it!'):siparis().soz);
    if(Number.isFinite(bekle)){
      bas=performance.now();saat=window.setTimeout(()=>{dur();pisir();},Math.ceil(bekle));
    }
  }
  function izgara(){
    const hedef=h('div.koz-hedef'),tabak=sis('tabak','koz-tabak');
    alan.append(sis('izgara','koz-fon'),hedef,tabak);
    t.ms.forEach((ms,i)=>{
      const koy=ms<0;
      const b=dugme((i+1)+'. '+(koy?cevir('Mısırı ızgaraya koy','Put corn on grill'):cevir('Mısırı tabağa al','Plate corn')),
        'koz-al',resim(misir[evre(ms)],'koz-kocan'),sis('eldiven','koz-el'));
      b.append(resim(yol('sef/ikon-atolyesi/simge/el'),'koz-ipucu'));b.dataset.no=String(i);b.dataset.yer=koy?'raf':'ates';alan.append(b);
      tasi(b,koy?hedef:tabak,()=>{
        const r=b.getBoundingClientRect();cal(efekt.yapis);
        if(koy)t.ms[i]=0;
        else{t.secilen=i;t.renk=evre(t.ms[i]);}
        git(koy?'pisir':'sun');
        const el=alan.querySelector<HTMLElement>(koy?'.koz-al[data-no="'+i+'"]':'.koz-ikram .koz-kocan')!;
        void yerindenGel(el,r,280);
      },i);
    });
    pisir();
  }
  function sofra(){
    const baba=resim(yol('sef/salon/oyuncular/'+siparis().kim+'-otur-5'),'koz-baba');
    const tabak=dugme(cevir('İkram et','Serve')+' '+siparis().ad,'koz-ikram',sis('tabak'),resim(misir[t.renk],'koz-kocan'));
    alan.append(sis('tezgah','koz-fon'),baba,sis('servis-masasi','koz-masa'),tabak);
    if(t.adim==='son'){tabak.disabled=true;sonuc(baba);return;}
    istek(siparis().ad+' · '+cevir('İkram et','Serve'));
    tabak.append(resim(yol('sef/ikon-atolyesi/simge/el'),'koz-ipucu'));
    const hedef=h('span.koz-konuk',{'aria-hidden':'true'});
    alan.append(hedef);
    tasi(tabak,hedef,()=>{
      const r=tabak.getBoundingClientRect();tabak.disabled=true;cal(efekt.yapis);
      t.adim='son';oyun.dataset.adim='son';yaz();
      bilgi.textContent=cevir('Bakalım tadı nasıl?','How does it taste?');
      void yerindenGel(tabak,r,360).then(()=>{if(!kapali)sonuc(baba);});
    });
  }
  function sonuc(baba:HTMLImageElement){
    const iyi=t.renk===siparis().istek,yanik=t.renk==='yanik';
    const fazla=evreler.indexOf(t.renk)>evreler.indexOf(siparis().istek);
    const kareler=tadim[t.konuk];
    const eksi=(ek:string)=>yol('sef/sofra-tepki/'+siparis().kim+'-eksi'+ek);
    const pozlar=iyi?kareler:[...kareler.slice(0,5),eksi('-kapali'),eksi('-konus'),eksi('')];
    let i=0;
    function oyna(){
      if(!baba.isConnected)return;
      if(i<pozlar.length){
        baba.src=pozlar[i++];
        if(i===4)cal(efekt.yapis);
        tadimSaati=window.setTimeout(oyna,i===4?115:90);return;
      }
      bilgi.textContent=iyi?cevir('Oh, tam kıvamında!','Mmm, just right!'):yanik?
        cevir('Puf! Biraz erken alalım.','Poof! Take it off sooner.') :fazla?cevir('Biraz daha az pişsin!','Less time, please!'):cevir('Kırt! Biraz daha pişsin.','Crunch! Cook it longer.');
      if(iyi)cal(efekt.dogru);
      else if(yanik){
        for(const gecikme of [0,440]){
          const puf=resim(yol('matematik/dolmus/duman-0'),'koz-puf');
          alan.append(puf);puf.style.animationDelay=gecikme+'ms';
          puf.onanimationstart=()=>cal(efekt.pof);
        }
      }else{
        cal(efekt.pof);
        baba.animate([{translate:'0 0'},{translate:'0 -4%'},{translate:'0 0'}],{duration:280,iterations:2});
      }
      oyun.dataset.sonuc=iyi?'dogru':t.renk==='cig'||yanik?t.renk:'yanlis';
      const son=t.konuk===2;
      const yeni=rozet(son?cevir('Yeniden oyna','Play again'):cevir('Sıradaki müşteri','Next guest'),son?'tekrar':'ileri',()=>{
        if(son)t=ilk();
        else{t.ms[t.secilen]=-1;t.konuk++;t.renk='cig';}
        git(t.ms.some(n=>n>=0)?'pisir':'koy');
      },'koz-yeni');
      if(!iyi)alan.append(rozet(cevir('Aynı siparişi tekrar dene','Retry order'),'tekrar',()=>{
        t.ms[t.secilen]=-1;t.renk='cig';git(t.ms.some(n=>n>=0)?'pisir':'koy');
      },son?'koz-tekrar koz-yeni':'koz-tekrar'));
      if(!son||iyi)alan.append(yeni);
      if(!iyi)bilgi.prepend(resim(misir[siparis().istek],'koz-ornek'));
    }
    oyna();
  }
  function goster(){
    delete oyun.dataset.sonuc;oyun.dataset.kim=siparis().kim;oyun.dataset.adim=t.adim;oyun.dataset.renk=t.renk;alan.replaceChildren();
    if(t.adim==='koy'||t.adim==='pisir')izgara();else sofra();
  }
  kumanda();goster();return geri;
}
