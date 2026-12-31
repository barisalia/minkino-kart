import {h} from '../../src/ui/dom';
import {konus,sus} from '../../src/audio/konusma';
import {cevir} from '../../src/dil';
import sozler from './menemen-replikleri.json';
import {efekt} from '../../src/audio/efekt';
import {arkaPlanDinle} from '../../src/kabuk/yon';
import {kesmeSesi,karistirmaSesi,tezgahiSustur} from './mutfak-ses';
import {dugme,ikon} from './gorsel';
import {hareket,icinde,jest,merkez,zaman,type Nokta} from './hareket';
import {hareketRehberi} from './rehber';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import {menemenOrnegi,menemenSahani,mnResim,mnSebze} from './menemen-gorseli';
import {menemenIstegi,menemenKivami,menemenOku,menemenPuani,sebzeAdlari,yeniMenemen,type KahvaltiSebzesi,type Menemen} from './menemen-tarifi';

const kayitlar=import.meta.glob<string>('../../assets/sef/menemen/*.mp3',{eager:true,query:'?url',import:'default'});
export const menemenRehberi=(evre:Menemen['evre'])=>konus(cevir(kayitlar['../../assets/sef/menemen/'+evre+'.mp3'], sozler[evre]));
const turler:KahvaltiSebzesi[]=['domates','biber','mantar'];
const kesimYerleri=[.27,.5,.73];
/** Sebzeler sahanın bütün tabanına yayılır. `on` olanlar yumurtanın önündedir: yumurta aralarına oturur, sarısı açık kalır. */
const sebzeYerleri:{x:number;y:number;on?:boolean}[]=[{x:38,y:35},{x:50,y:31},{x:62,y:34},{x:71,y:43},{x:29,y:51},{x:30,y:42},{x:50,y:43},{x:40,y:49},{x:60,y:50},
  {x:31,y:61,on:true},{x:73,y:55,on:true},{x:48.5,y:58,on:true},{x:42,y:66,on:true},{x:66,y:64,on:true},{x:56,y:68,on:true}];
const yumurtaSolu=(i:number)=>21+i*24;
interface Ayar {misafir:SiparisMisafiri;taslak?:Menemen;sesli:()=>boolean;istegiDinle:()=>void;kaydet:(t:Menemen)=>void;teslim:(t:Menemen)=>void;geri:()=>void}
function oran(el:Element,n:Nokta){
  const r=el.getBoundingClientRect();
  return {x:(n.x-r.left)/r.width,y:(n.y-r.top)/r.height};
}
export function menemenTezgahi(id:string,a:Ayar){
  const t=menemenOku(a.taslak)??yeniMenemen(),hedef=menemenIstegi(id);
  const sahne=h('section.mn-tezgah',{'aria-label':'Menemen tezgâhı'}),is=h('div.mn-is');
  /** Siparişteki kıvama ilk gelinen an: el tavayı bundan sonra gösterir, çocuk her an alabilir. */
  const hazirAn=hedef.kivam==='sulu'?1600:4500;
  const geri=dugme('Tepsiye dön','mn-geri',ikon('geri'));
  const fis=dugme('Menemen siparişini dinle','mn-fis',misafirResmi(a.misafir,'istek'),menemenOrnegi(id),...hedef.sebzeler.map(s=>mnSebze(s)));
  const dinle=dugme('Bu adımı dinle','mn-dinle',ikon('hoparlor'));
  const oku=()=>{if(a.sesli())void menemenRehberi(t.evre);};
  const yaz=()=>a.kaydet(t);
  const ses=()=>{if(a.sesli())efekt.yapis();};
  let kare=0,sonAn=0,sonKayit=0,teslimEdildi=false,arkada=false,mesgul=false;
  const sonra=(ms:number,is:()=>void)=>window.setTimeout(()=>{if(sahne.isConnected)is();},zaman(ms));
  const siradaki=()=>hedef.sebzeler.find(s=>!t.sebzeler.includes(s));
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const isaret=hareketRehberi(sahne,()=>{
    const q=(x:string)=>sahne.querySelector<HTMLElement>(x);
    if(t.evre==='dogra'){
      const kes=q('.mn-kes');
      if(kes){const i=kesimYerleri.findIndex((_,n)=>!t.kesik.includes(n)),r=kes.getBoundingClientRect();return i<0?[]:[.12,.82].map(y=>({x:r.x+r.width*kesimYerleri[i],y:r.y+r.height*y}));}
      const b=q('.mn-sebze[data-tur="'+(siradaki()??'')+'"]');return b?[merkez(b)]:[];
    }
    const pan=q('.mn-buyuk-sahan');if(!pan)return [];
    if(t.evre==='pisir')return t.sure>=hazirAn?[merkez(pan)]:[];
    if(t.evre==='sotele'){const r=pan.getBoundingClientRect();return [0,1,2,3,4].map(i=>({x:r.x+r.width*(.5-Math.cos(i*Math.PI/2)*.2),y:r.y+r.height*(.46-Math.sin(i*Math.PI/2)*.2)}));}
    const y=q('.mn-yumurta');return t.evre==='kir'&&y?[merkez(y),merkez(pan)]:[];
  },()=>!mesgul&&!teslimEdildi);
  function dur(){cancelAnimationFrame(kare);kare=0;sonAn=0;}
  function gec(evre:Menemen['evre']){dur();mesgul=false;t.evre=evre;yaz();ciz();oku();}
  geri.onclick=()=>{dur();isaret.kapat();yaz();sus();a.geri();};fis.onclick=a.istegiDinle;dinle.onclick=oku;
  sahne.append(mnResim('sahneler/tahta','mn-zemin mn-hazirlik-zemini'),mnResim('menemen/ocak','mn-zemin mn-pisirme-zemini'),is,geri,fis,dinle);

  function sebzeliSahan(){
    const pan=h('span.mn-sahan',{},mnResim('menemen/sahan','mn-bakir')),cesit=[...new Set([...hedef.sebzeler,...t.sebzeler])];
    for(const [i,p] of sebzeYerleri.entries()){
      const sebze=cesit[i%cesit.length];if(!t.sebzeler.includes(sebze))continue;
      const parca=mnSebze(sebze,true);parca.className='mn-sote-tanesi'+(p.on?' mn-onde':'');parca.dataset.yer=String(i);
      parca.style.left=p.x+'%';parca.style.top=p.y+'%';parca.style.rotate=(i*47%37-18)+'deg';pan.append(parca);
    }
    return pan;
  }
  function dogra(){
    const raf=h('div.mn-raf',{'aria-label':'Sebzeler',role:'group'});
    // Domatesi koyan çocuk eksik sebzeyle de ocağa geçebilir: sahana dokunması yeter.
    const gecilir=!t.tahtada&&t.sebzeler.includes('domates');
    const pan=gecilir?dugme('Sahanı ocağa götür','mn-kucuk-sahan',sebzeliSahan()):h('div.mn-kucuk-sahan',{},sebzeliSahan());
    if(gecilir)pan.onclick=()=>{if(!mesgul){ses();gec('sotele');}};
    for(const sebze of turler){
      const alindi=t.sebzeler.includes(sebze),secili=t.tahtada===sebze;
      const b=dugme('Tahtaya '+sebzeAdlari[sebze].toLocaleLowerCase('tr')+' al','mn-sebze',mnSebze(sebze));
      b.dataset.tur=sebze;if(alindi||secili)b.dataset.kondu='1';
      const al=()=>{
        if(mesgul||t.tahtada||alindi)return;
        const bas=merkez(b);t.tahtada=sebze;t.kesik=[];ses();yaz();ciz();
        const k=is.querySelector<HTMLElement>('.mn-kes');
        if(k){const m=merkez(k);void hareket(k,[{translate:(bas.x-m.x)+'px '+(bas.y-m.y)+'px',scale:'.5'},{translate:'0 0',scale:'1'}],320);}
      };
      jest(b,{birak:(_n,_ilk,tik)=>{if(tik)al();},klavye:al});raf.append(b);
    }
    const tahta=h('div.mn-tahta');
    is.append(tahta,raf,pan);
    const sebze=t.tahtada;
    if(!sebze){if(!siradaki()){mesgul=true;sonra(500,()=>gec('sotele'));}return;}
    raf.hidden=true;
    const aktar=()=>{t.sebzeler.push(sebze);delete t.tahtada;t.kesik=[];ses();yaz();ciz();};
    const kes=dugme(t.kesik.length===3?'Parçaları sahana kaydır':sebzeAdlari[sebze]+' kes','mn-kes');
    kes.dataset.sebze=sebze;tahta.append(kes);
    const sinir=[0,...t.kesik.map(k=>kesimYerleri[k]).sort((x,y)=>x-y),1];
    for(let i=0;i<sinir.length-1;i++){
      const parca=mnSebze(sebze);parca.className='mn-kesit';
      parca.style.clipPath='inset(0 '+(100-sinir[i+1]*100)+'% 0 '+sinir[i]*100+'%)';
      parca.style.translate=((i-(sinir.length-2)/2)*1.9)+'% '+(i%2*2)+'%';kes.append(parca);
    }
    for(const [i,x] of kesimYerleri.entries())if(!t.kesik.includes(i)){
      const iz=h('i.sef-cizgi.sef-dik.mn-kes-izi');iz.classList.toggle('sef-sirada',i===kesimYerleri.findIndex((_,n)=>!t.kesik.includes(n)));iz.style.left=x*100+'%';kes.append(iz);
    }
    if(t.kesik.length===3){
      kes.replaceChildren();
      for(let i=0;i<4;i++){
        const dilim=sebze==='domates'?mnResim('menemen/domates-dilim'):mnSebze(sebze,true);
        dilim.className='mn-hazir-dilim';dilim.style.left=(i*22+2)+'%';dilim.style.top=([28,18,29,20][i])+'%';dilim.style.rotate=([-16,11,-12,18][i])+'deg';kes.append(dilim);
      }
      // Kesim bitince parçalar sahana kendiliğinden kayar.
      mesgul=true;sonra(420,()=>{const x=merkez(kes),y=merkez(pan);void hareket(kes,[{translate:'0 0',scale:'1'},{translate:(y.x-x.x)+'px '+(y.y-x.y)+'px',scale:'.45'}],380).then(()=>{mesgul=false;if(sahne.isConnected&&t.tahtada===sebze)aktar();});});
    }
    const bicak=mnResim('nesneler/dograma-bicagi','mn-bicak');
    const ilkKes=kesimYerleri.findIndex((_,i)=>!t.kesik.includes(i));
    if(ilkKes>=0){bicak.style.left=(kesimYerleri[ilkKes]*100)+'%';kes.append(bicak);}
    function kesildi(i:number){if(i<0||t.kesik.includes(i))return;t.kesik.push(i);if(a.sesli())kesmeSesi(sebze==='biber'?'salatalik':'domates');yaz();ciz();}
    let ust:Nokta|undefined,hedefKesim=-1;
    const izle=(n:Nokta)=>{
      if(!ust)return;
      const p=oran(kes,n);
      bicak.style.left=(p.x*100)+'%';bicak.style.top=(p.y*100)+'%';
      if(Math.abs(p.y-ust.y)<.38||Math.min(ust.y,p.y)>.46||Math.max(ust.y,p.y)<.54)return;
      const x=ust.x+(p.x-ust.x)*(.5-ust.y)/(p.y-ust.y);
      const i=kesimYerleri.findIndex((v,i)=>!t.kesik.includes(i)&&Math.abs(v-x)<.109);
      if(i>=0){ust=undefined;hedefKesim=i;bicak.style.top='88%';}
    };
    jest(kes,{basla:n=>{hedefKesim=-1;ust=t.kesik.length===3?undefined:oran(kes,n);},tasi:izle,birak:(n,_,tik)=>{
      if(tik)kesildi(ilkKes);else{izle(n);kesildi(hedefKesim);}ust=undefined;
    },klavye:()=>kesildi(ilkKes),iptal:()=>{ust=undefined;}});
  }
  function sotele(){
    const pan=dugme('Sebzeleri kaşıkla karıştır','mn-buyuk-sahan',sebzeliSahan());
    const kasik=mnResim('nesneler/kasik','mn-kasik');
    pan.append(kasik);is.append(pan);
    function boya(){pan.style.setProperty('--karistir',(t.sote*120)+'deg');}
    function ekle(m:number){t.sote=Math.min(1,t.sote+m);boya();if(t.sote>=1){ses();gec('kir');}}
    let once:Nokta|undefined,sonKasikSesi=0;
    const izle=(p:Nokta)=>{
      if(Math.hypot((p.x-.5)/.35,(p.y-.48)/.36)>1){once=undefined;return;}
      kasik.style.left=p.x*100+'%';kasik.style.top=p.y*100+'%';
      if(once){
        const tane=pan.querySelectorAll<HTMLElement>('.mn-sote-tanesi');
        for(const img of tane){
          const i=Number(img.dataset.yer),{x,y}=sebzeYerleri[i];
          const yakinlik=Math.max(0,1-Math.hypot(p.x-x/100,p.y-y/100)*2.7);
          // Kaşığın ittiği parça sahanın kenarını aşmaz.
          const dx=x-50+(p.x-once.x)*95*yakinlik+Math.sin(t.sote*8+i)*2.5,dy=y-50+(p.y-once.y)*60*yakinlik+Math.cos(t.sote*8+i)*1.6,sigdir=Math.min(1,1/Math.hypot(dx/24,dy/19.5));
          img.style.left=50+dx*sigdir+'%';img.style.top=50+dy*sigdir+'%';
        }
        const yol=Math.min(.12,Math.hypot(p.x-once.x,p.y-once.y));
        ekle(yol/2.6);
        if(yol>.025&&performance.now()-sonKasikSesi>240&&a.sesli()){sonKasikSesi=performance.now();karistirmaSesi(true,.7,true);}
      }
      once=p;
    };
    // Tek dokunuşta kaşık sahanı kendisi dolaşır.
    const karistir=()=>{
      if(mesgul)return;mesgul=true;const bas=performance.now();
      const adim=(an:number)=>{
        if(!pan.isConnected||t.evre!=='sotele')return;
        // Kaşık, ekran dönse de sahanın kendi koordinatlarında dolaşır.
        const d=(an-bas)/210;izle({x:.5-Math.cos(d)*.2,y:.46-Math.sin(d)*.2});
        if(t.evre==='sotele')requestAnimationFrame(adim);
      };once=undefined;requestAnimationFrame(adim);
    };
    jest(pan,{basla:n=>{if(mesgul)return;once=undefined;izle(oran(pan,n));},tasi:n=>{if(!mesgul)izle(oran(pan,n));},birak:(_n,_ilk,tik)=>{once=undefined;yaz();if(tik)karistir();},iptal:()=>{once=undefined;yaz();},klavye:karistir});boya();
  }
  function yumurtaKir(){
    const pan=sebzeliSahan();pan.classList.add('mn-buyuk-sahan');is.append(pan);
    for(let i=0;i<t.yumurta;i++){const yum=mnResim('menemen/yumurta-ici','mn-cig');yum.style.left=yumurtaSolu(i)+'%';pan.append(yum);}
    const sepet=h('div.mn-yumurtalik');
    let kiriliyor=false;
    for(let i=t.yumurta;i<2;i++){
      const b=dugme((i+1)+'. yumurtayı sahana kır','mn-yumurta',mnResim('krep/yumurta'));
      const kir=async()=>{
        if(t.evre!=='kir'||kiriliyor)return;kiriliyor=true;
        for(const dugme of sepet.querySelectorAll('button'))dugme.disabled=true;
        const kabuk=mnResim('mucver/yumurta-acik','mn-kabuk');
        const ic=mnResim('menemen/yumurta-ici','mn-cig');
        const sol=yumurtaSolu(t.yumurta);
        kabuk.style.left=sol+'%';ic.style.left=sol+'%';pan.append(kabuk,ic);
        t.yumurta++;ses();yaz();
        await Promise.all([hareket(kabuk,[{transform:'translateY(13%)'},{transform:'translateY(-15%) rotate(-6deg)',offset:.7},{transform:'translateY(-23%)',opacity:0}],460),
          hareket(ic,[{transform:'translateY(-92%) scale(.36,.82)',opacity:.7},{transform:'translateY(3%) scale(1.04,.92)',offset:.76},{transform:'none',opacity:1}],490)]);
        if(!pan.isConnected||t.evre!=='kir')return;
        if(t.yumurta===2)gec('pisir');else ciz();
      };
      jest(b,{tasi:(n,ilk)=>{b.style.transform='translate('+(n.x-ilk.x)+'px,'+(n.y-ilk.y)+'px)';},birak:(n,_,tik)=>{b.style.transform='';if(tik||icinde(pan,n))kir();},klavye:kir,iptal:()=>{b.style.transform='';}});sepet.append(b);
    }
    is.append(sepet);
  }
  let gosterge:(()=>void)|undefined;
  /** Çocuk sahana dokunduğu an menemen ocaktan alınır: sulu da kalabilir, koyulaşıp kuruyabilir de. */
  function pisir(){
    const yer=dugme('Menemeni ocaktan al','mn-buyuk-sahan'),son=13000;
    // İstenen kıvamın aralığı ağır geçer: el de, çocuk da yetişir.
    const hiz=()=>hedef.kivam==='sulu'?(t.sure<4500?.5:1):t.sure<4500?1.6:t.sure<10000?.9:1;
    is.append(yer);
    let onceki='';
    function goster(){
      const kivam=menemenKivami(t.sure);
      if(kivam!==onceki){yer.replaceChildren(menemenSahani(t));yer.dataset.kivam=kivam;onceki=kivam;}
    }
    gosterge=()=>{
      dur();if(document.hidden||arkada||t.evre!=='pisir')return;
      const dengeli=(simdi:number)=>{
        if(document.hidden||!sahne.isConnected){dur();return;}
        const once=t.sure;
        if(sonAn)t.sure=Math.min(son,t.sure+Math.min(250,simdi-sonAn)*hiz());
        if(once<hazirAn&&t.sure>=hazirAn){if(a.sesli())efekt.tink();isaret.planla();}
        sonAn=simdi;goster();
        if(simdi-sonKayit>650){sonKayit=simdi;yaz();}
        if(t.sure<son)kare=requestAnimationFrame(dengeli);else{kare=0;yaz();}
      };kare=requestAnimationFrame(dengeli);
    };
    // Yumurtayı kıran parmağın ikinci dokunuşu yemeği hemen almasın.
    yer.onclick=()=>{if(t.evre!=='pisir'||t.sure<300)return;dur();t.sure=Math.max(1600,t.sure);ses();gec('sun');};
    t.sure=Math.min(son,t.sure);goster();gosterge();
  }
  function ciz(){
    sahne.dataset.evre=t.evre;is.replaceChildren();gosterge=undefined;
    if(t.evre==='dogra')dogra();
    if(t.evre==='sotele')sotele();
    if(t.evre==='kir')yumurtaKir();
    if(t.evre==='pisir')pisir();
    if(t.evre==='sun'){
      is.append(h('div.mn-servis',{},menemenSahani(t)));if(a.sesli())(menemenPuani(t,id)===3?efekt.dogru:efekt.tink)();
      sonra(1200,()=>{if(teslimEdildi)return;teslimEdildi=true;isaret.kapat();sus();a.teslim(t);});
    }
    isaret.planla();
  }
  const gorunurluk=()=>{if(t.evre!=='pisir')return;if(document.hidden){dur();yaz();}else gosterge?.();};
  const arkaPlaniBirak=arkaPlanDinle(v=>{arkada=v;if(t.evre==='pisir'){if(v){dur();yaz();}else gosterge?.();}});
  document.addEventListener('visibilitychange',gorunurluk);
  ciz();
  return {sahne,temizle:()=>{dur();isaret.kapat();arkaPlaniBirak();tezgahiSustur();document.removeEventListener('visibilitychange',gorunurluk);}};
}
