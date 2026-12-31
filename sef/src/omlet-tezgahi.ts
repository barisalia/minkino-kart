import {karistirmaSesi,bardagaDokmeSesi,tezgahiSustur} from './mutfak-ses';
import {h} from '../../src/ui/dom';
import {efekt} from '../../src/audio/efekt';
import {arkaPlanDinle} from '../../src/kabuk/yon';
import {dugme,ikon} from './gorsel';
import {hareket,icinde,jest,merkez,zaman,type Nokta} from './hareket';
import {hareketRehberi} from './rehber';
import {misafirResmi} from './misafir';
import type {SiparisMisafiri} from './restoran-karakterleri';
import {omletAdlari,omletIcleri,omletIstegi,omletKivami,omletPuani,omletiOku,yeniOmlet,type Omlet,type OmletIci} from './omlet-tarifi';
import {omletGoruntusu,omletIcResmi,omletOrnegi,omletResmi,omletTabagi} from './omlet-gorseli';

interface Ayar {misafir:SiparisMisafiri;taslak?:Omlet;kaydet:(t:Omlet)=>void;teslim:(t:Omlet)=>void;geri:()=>void;sesli:()=>boolean;rehber:(evre:Omlet['evre'])=>void}
const dizilim=[[26,30],[40,45],[25,63],[37,72],[16,48],[37,22],[34,55],[19,58]];

export function omletTezgahi(id:string,a:Ayar){
  const t=omletiOku(a.taslak)??yeniOmlet(),istek=omletIstegi(id);
  const sahne=h('section.om-atolye',{'aria-label':'Omlet tavası'});
  const alan=h('div.om-alan'),alet=h('div.om-alet');
  const geri=dugme('Sipariş tepsisine dön','om-tus om-geri',ikon('geri'));
  const rehber=dugme('Bu adımı dinle','om-tus om-ses',ikon('hoparlor'));
  const fis=h('div.om-fis',{role:'group','aria-label':'Omlet siparişi'},misafirResmi(a.misafir,'istek'),omletOrnegi(id),
    ...istek.icler.map(tur=>{const img=omletIcResmi(tur);img.alt=omletAdlari[tur];return img;}));
  const fon=omletResmi('krep/tezgah','om-fon');sahne.append(fon,alan,alet,fis,geri,rehber);
  let raf=0,son=0,sonYaz=0,mesgul=false,kapali=false,arkada=false;
  const eksikler=()=>istek.icler.filter(tur=>t.icler.filter(m=>m.tur===tur).length<2);
  /** Siparişteki renge ilk gelinen an: el spatulayı bundan sonra gösterir, çocuk her an katlayabilir. */
  const hazirAn=istek.kivam==='yumusak'?1400:4400;
  /** Bekleyen çocuğa tek hedefi gösterir. */
  const isaret=hareketRehberi(sahne,()=>{
    const q=(x:string)=>sahne.querySelector<HTMLElement>(x),yol=(...s:string[])=>{const e=s.map(q);return e.every(Boolean)?e.map(x=>merkez(x!)):[];};
    if(t.evre==='kir')return yol('.om-yumurta-tus','.om-kase');
    if(t.evre==='cirp'){const k=q('.om-kase');if(!k)return [];const m=merkez(k),r=k.clientWidth*.22;return [0,1,2,3,4].map(i=>({x:m.x+Math.cos(i*Math.PI/2)*r,y:m.y+Math.sin(i*Math.PI/2)*r}));}
    if(t.evre==='dok')return yol('.om-dok','.om-tava-ici');
    if(t.evre==='ic')return yol('.om-malzeme[data-ic="'+(eksikler()[0]??'')+'"]','.om-tava-ici');
    if(t.evre==='pisir')return t.sure>=hazirAn?yol('.om-katla','.om-tava-ici'):[];
    return yol('.om-porsiyon','.om-bos-tabak');
  },()=>!mesgul&&!kapali);
  const yaz=()=>a.kaydet(t);
  const efektCal=(fn:()=>void)=>{if(a.sesli())fn();};
  const dur=()=>{cancelAnimationFrame(raf);raf=0;son=0;};
  const arkayiBirak=arkaPlanDinle(deger=>{arkada=deger;son=0;});
  const gorunurluk=()=>{son=0;};
  document.addEventListener('visibilitychange',gorunurluk);
  const temizle=()=>{if(kapali)return;kapali=true;isaret.kapat();dur();tezgahiSustur();arkayiBirak();document.removeEventListener('visibilitychange',gorunurluk);};
  geri.onclick=()=>{yaz();temizle();a.geri();};rehber.hidden=!a.sesli();
  rehber.onclick=()=>{if(a.sesli())a.rehber(t.evre);};
  const evre=(e:Omlet['evre'])=>{dur();t.evre=e;mesgul=false;yaz();ciz();};
  function kase(){
    const kutu=h('div.om-kase',{},omletResmi('krep/karisim-kasesi','om-kase-dis'));
    if(t.yumurta&&t.cirpma<1)for(let i=0;i<t.yumurta;i++)kutu.append(omletResmi('krep/yumurta-kasede','om-yumurta om-yumurta-'+i));
    if(t.cirpma>0){
      const sivi=omletResmi('krep/karisim-son','om-karisim');sivi.style.opacity=String(t.cirpma);kutu.append(sivi);
    }
    return kutu;
  }
  function yumurtalar(){
    const kap=kase();alan.append(kap);
    const kir=async(b:HTMLButtonElement)=>{
      if(mesgul||t.yumurta>=2)return;
      mesgul=true;const resim=b.querySelector('img')!,bas=merkez(b),son=merkez(kap);
      const dx=son.x-bas.x,dy=son.y-bas.y;
      await hareket(b,[{translate:'0 0'},{translate:dx*.65+'px '+(dy-16)+'px'},{translate:dx+'px '+dy+'px'}],320);
      if(!b.isConnected)return;
      b.style.translate=dx+'px '+dy+'px';resim.src=omletResmi('krep/yumurta-kirik').src;efektCal(efekt.pof);
      await hareket(b,[{scale:'1'},{scale:'.93'},{opacity:0}],220);
      if(!b.isConnected)return;t.yumurta++;mesgul=false;yaz();
      if(t.yumurta===2)evre('cirp');else ciz();
    };
    for(let i=t.yumurta;i<2;i++){
      const b=dugme((i+1)+'. yumurtayı kâseye kır','om-yumurta-tus',omletResmi('krep/yumurta'));
      b.style.left=(i===0?6:18)+'%';alan.append(b);
      jest(b,{birak:(n,_ilk,tik)=>{if(tik||icinde(kap,n,8))void kir(b);},klavye:()=>void kir(b)});
    }
  }
  function cirp(){
    const kap=kase(),b=dugme('Kâsede daire çizerek yumurtaları çırp','om-cirp',omletResmi('krep/cirpici','om-cirpici'));
    alan.append(kap);kap.append(b);
    const sivi=kap.querySelector<HTMLElement>('.om-karisim')??omletResmi('krep/karisim-son','om-karisim');
    if(!sivi.isConnected)kap.insertBefore(sivi,b);
    const tel=b.firstElementChild as HTMLElement;
    let once:number|undefined,sonTur=Math.floor(t.cirpma*8);
    function ilerle(oran:number){
      t.cirpma=Math.min(1,t.cirpma+oran);sivi.style.opacity=String(t.cirpma);
      for(const yumurta of kap.querySelectorAll<HTMLElement>('.om-yumurta'))yumurta.style.opacity=String(1-t.cirpma);
      const tur=Math.floor(t.cirpma*8);
      if(tur>sonTur){sonTur=tur;efektCal(()=>karistirmaSesi(false,.7,true));}
      b.setAttribute('aria-valuetext',Math.round(t.cirpma*100)+'%');
      if(t.cirpma>=1){efektCal(efekt.dogru);evre('dok');}
    }
    function aci(n:Nokta){const m=merkez(kap);return Math.atan2(n.y-m.y,n.x-m.x);}
    ilerle(0);
    const dondur=(simdi:number)=>{tel.style.left=(50+Math.cos(simdi)*19)+'%';tel.style.top=(45+Math.sin(simdi)*16)+'%';};
    // Tek dokunuşta çırpıcı kendisi döner.
    const kendi=()=>{
      if(mesgul)return;mesgul=true;let son=performance.now();
      const adim=(an:number)=>{if(!b.isConnected||t.evre!=='cirp')return;const ms=Math.min(60,an-son);son=an;dondur(an/85);ilerle(ms/1700);if(t.evre==='cirp')requestAnimationFrame(adim);};
      requestAnimationFrame(adim);
    };
    jest(b,{basla:n=>{once=aci(n);},tasi:n=>{
      if(mesgul)return;
      const m=merkez(kap),r=kap.getBoundingClientRect();if(Math.hypot(n.x-m.x,n.y-m.y)<r.width*.08){once=undefined;return;}
      const simdi=aci(n);
      if(once!==undefined){
        const fark=Math.abs(Math.atan2(Math.sin(simdi-once),Math.cos(simdi-once)));
        if(fark<1.05)ilerle(fark/(Math.PI*4));
      }
      once=simdi;dondur(simdi);
    },birak:(_n,_ilk,tik)=>{once=undefined;yaz();if(tik)kendi();},iptal:()=>{once=undefined;yaz();},klavye:kendi});
  }
  function tava(){
    const yer=h('div.om-tava',{},omletResmi('krep/tava','om-tava-resmi'));
    const taban=h('div.om-tava-ici');yer.append(taban);alan.append(yer);return taban;
  }
  function dok(){
    const hedef=tava(),b=dugme('Çırpılmış yumurtayı tavaya dök','om-dok',kase());alan.append(b);
    const aktar=async()=>{
      if(mesgul)return;mesgul=true;
      const p=merkez(b),q=merkez(hedef),dx=q.x-p.x,dy=q.y-p.y;
      const x=dx*.70,y=dy-hedef.clientHeight*.52;
      await hareket(b,[{translate:'0 0',rotate:'0deg'},{translate:x+'px '+y+'px',rotate:'54deg'}],420);
      if(!sahne.isConnected)return;
      Object.assign(b.style,{translate:x+'px '+y+'px',rotate:'54deg'});
      const yer=alan.getBoundingClientRect(),sol=q.x-yer.x-hedef.clientWidth*.16,ust=q.y-yer.y-hedef.clientHeight*.32;
      const akis=h('i.om-yumurta-akisi',{'aria-hidden':true});
      Object.assign(akis.style,{left:sol+'px',top:ust+'px',height:hedef.clientHeight*.39+'px'});
      alan.append(akis);const karisim=omletResmi('omlet/acik','om-dokulen');hedef.append(karisim);
      efektCal(()=>bardagaDokmeSesi(true));
      await Promise.all([hareket(akis,[{scale:'1 0'},{scale:'1 1',offset:.3},{scale:'.45 1',opacity:.8}],370),
        hareket(karisim,[{scale:'.18'},{scale:'1'}],460)]);
      if(sahne.isConnected)evre('ic');
    };
    jest(b,{birak:(n,_ilk,tik)=>{if(tik||icinde(hedef,n,12))void aktar();},klavye:()=>void aktar()});
  }
  function doldur(){
    const zemin=tava();zemin.append(omletGoruntusu(t.icler,false));
    const koy=async(tur:OmletIci,b:HTMLElement)=>{
      if(mesgul||t.icler.length>=8||t.icler.filter(m=>m.tur===tur).length>=2)return;
      const bas=merkez(b);
      // Her malzeme iki parça konur; yeri bellidir, üst üste binmez.
      while(t.icler.filter(m=>m.tur===tur).length<2&&t.icler.length<8){const [x,y]=dizilim[t.icler.length];t.icler.push({tur,x,y});}
      mesgul=true;efektCal(efekt.yapis);yaz();ciz();
      const yeni=Array.from(alan.querySelectorAll<HTMLElement>('.om-ic')).slice(-2);
      await Promise.all(yeni.map(el=>{const m=merkez(el);return hareket(el,[{transform:'translate('+(bas.x-m.x)+'px,'+(bas.y-m.y)+'px)'},{transform:'none'}],340);}));
      mesgul=false;if(sahne.isConnected&&t.evre==='ic')bak();
    };
    const bak=()=>{if(!eksikler().length||t.icler.length>=8){mesgul=true;setTimeout(()=>{if(sahne.isConnected&&t.evre==='ic')evre('pisir');},zaman(500));}};
    // Tavaya dokunmak "oldu" demektir: eksik malzemeyle de pişirilebilir.
    zemin.onclick=()=>{if(!mesgul&&t.icler.length){efektCal(efekt.yapis);evre('pisir');}};
    for(const tur of omletIcleri){
      const b=dugme('Omlete '+omletAdlari[tur].toLocaleLowerCase('tr')+' koy','om-malzeme',omletIcResmi(tur));b.dataset.ic=tur;
      if(t.icler.filter(m=>m.tur===tur).length>=2)b.dataset.kondu='1';
      let kopya:HTMLElement|undefined;
      const sil=()=>{kopya?.remove();kopya=undefined;};
      jest(b,{tasi:(n,ilk)=>{
        if(Math.hypot(n.x-ilk.x,n.y-ilk.y)<6)return;
        if(!kopya){kopya=omletIcResmi(tur);kopya.className='om-surukle';sahne.append(kopya);}
        const r=sahne.getBoundingClientRect();kopya.style.left=n.x-r.left+'px';kopya.style.top=n.y-r.top+'px';
      },birak:(n,_ilk,tik)=>{sil();if(tik||icinde(zemin,n))void koy(tur,b);},iptal:sil,klavye:()=>void koy(tur,b)});
      alet.append(b);
    }
    if(!mesgul)bak();
  }
  function pisir(){
    const taban=tava(),yemek=omletGoruntusu(t.icler,false),b=dugme('Spatulayı sağdan sola çekip omleti katla','om-katla',omletResmi('krep/spatula'));
    // Spatula baştan eldedir: omlet yumuşakken de katlanır, unutulursa koyulaşır. İstenen rengin aralığı ağır geçer.
    const sonSure=10000,hiz=()=>istek.kivam==='yumusak'?(t.sure<4400?.5:1):t.sure<4400?1.5:t.sure<8500?.7:1;
    taban.append(yemek);alan.append(b);
    const guncel=()=>{
      const kivam=omletKivami(t.sure);yemek.dataset.kivam=kivam;sahne.dataset.kivam=kivam;
    };
    const tik=(an:number)=>{
      if(!sahne.isConnected||mesgul||t.evre!=='pisir')return;
      const once=t.sure;
      if(son&&!document.hidden&&!arkada)t.sure=Math.min(sonSure,t.sure+Math.min(an-son,180)*hiz());
      if(once<hazirAn&&t.sure>=hazirAn){efektCal(efekt.tink);isaret.planla();}
      son=an;guncel();if(an-sonYaz>700){yaz();sonYaz=an;}
      if(t.sure<sonSure)raf=requestAnimationFrame(tik);else yaz();
    };
    const katla=async()=>{
      if(mesgul)return;mesgul=true;dur();t.sure=Math.max(1400,t.sure);b.disabled=true;
      const r=taban.getBoundingClientRect(),p=merkez(b),dx=r.x+r.width*.3-p.x,dy=r.y+r.height*.55-p.y;
      await hareket(b,[{translate:'0 0'},{translate:dx*.6+'px '+(dy-12)+'px'},{translate:dx+'px '+dy+'px',rotate:'-20deg'}],420);
      if(!sahne.isConnected)return;
      const kenar=omletResmi('omlet/katlaniyor','om-katlanma');
      yemek.querySelector<HTMLElement>('.om-yuzey')!.style.visibility='hidden';
      yemek.insertBefore(kenar,yemek.firstChild);
      await hareket(kenar,[{scale:'1.05 1'},{scale:'1 1'}],240);
      if(!sahne.isConnected)return;
      const katli=omletGoruntusu(t.icler,true,omletKivami(t.sure));
      taban.replaceChildren(katli);efektCal(efekt.yapis);
      await hareket(katli,[{rotate:'-6deg',translate:'0 -7%'},{rotate:'0deg',translate:'0 0'}],200);
      if(sahne.isConnected)evre('sun');
    };
    jest(b,{birak:(n,ilk,tik)=>{if(tik||n.x<ilk.x-20)void katla();},klavye:()=>void katla()});
    guncel();raf=requestAnimationFrame(tik);
  }
  function sun(){
    const taban=tava(),b=dugme('Katlı omleti tabağa kaydır','om-porsiyon',omletGoruntusu(t.icler,true,omletKivami(t.sure)));
    taban.append(b);const tabak=dugme('Omleti servis tabağına al','om-bos-tabak',omletResmi('krep/tabak'));alan.append(tabak);
    const aktar=async()=>{
      if(mesgul)return;mesgul=true;isaret.kapat();
      // Tabaktaki yerini önce ölç: omlet kayarken o boya iner, konunca sıçramaz.
      const dolu=omletTabagi(t),konan=dolu.querySelector<HTMLElement>('.om-yemek')!,kayan=b.querySelector<HTMLElement>('.om-yemek')!;
      konan.style.visibility='hidden';tabak.replaceChildren(dolu);
      const p=merkez(kayan),q=merkez(konan),boy=konan.getBoundingClientRect().width/kayan.getBoundingClientRect().width||1;
      await hareket(kayan,[{translate:'0 0',scale:'1'},{translate:(q.x-p.x)*.5+'px '+((q.y-p.y)*.5-34)+'px',scale:String((1+boy)/2),rotate:'-7deg'},{translate:(q.x-p.x)+'px '+(q.y-p.y)+'px',scale:String(boy),rotate:'0deg'}],470);
      if(!sahne.isConnected)return;
      konan.style.visibility='';b.hidden=true;efektCal(omletPuani(t,id)===3?efekt.dogru:efekt.tink);
      await hareket(konan,[{scale:'1.06 .86'},{scale:'.97 1.08'},{scale:'1'}],240);
      if(!sahne.isConnected)return;
      temizle();a.teslim(t);
    };
    jest(b,{birak:(n,_ilk,tik)=>{if(tik||icinde(tabak,n,10))void aktar();},klavye:()=>void aktar()});tabak.onclick=()=>void aktar();
  }
  function ciz(){
    if(kapali)return;dur();alan.replaceChildren();alet.replaceChildren();sahne.dataset.evre=t.evre;
    fon.src=omletResmi(t.evre==='kir'||t.evre==='cirp'?'krep/tezgah':'tepsi/tavuk/ocak').src;
    ({kir:yumurtalar,cirp,dok,ic:doldur,pisir,sun})[t.evre]();isaret.planla();
  }
  ciz();return {sahne,temizle};
}
