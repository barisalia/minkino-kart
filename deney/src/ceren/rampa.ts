// Rampanın eğimi, kaymanın başlayıp başlamaması ve tekerlek etkisi.
import { R_ADI, inisSuresi, rampaHareketi, rampaPlani, type Egim, type RNesne, type YasKumesi } from '../deney-mantik';
import { icinde, type Kutu, type Nokta, acilisSozu } from './kurallar';
import { parca, yer } from './cizimler';
import { AZ_HAREKET, bekle, bitis, bosta, fonNoktasi, isaretle, kaydir, konum, poz, surukle, zipla, type Sahne } from './sahne';
import { efekt, onYukle, soyle } from './ses';
import { X, ALT, BOY, KALINLIK, hat, ray } from './rampa-hat';
import { sekmeKur } from './rampa-sekme';
import pati from '../../../assets/deney/ceren/el-ortak.webp';
import './rampa.css';

const K = (x:number,y:number,w:number,h:number):Kutu => ({x,y,w,h});
export const RP_ALT = ALT, RP_UST_X = X;
export const RP_YUKSEKLIK = { az:700, dik:430, en_alt:800, en_ust:380 } as const;
export const egimi = (y:number):Egim|null => (y<=500 ? 'dik' : y>=620 && y<=770 ? 'az' : null);
export const RP_NESNE = 120;
export const RP_TEPE = (y:number) => K(X-62,y-211,366,292);
const kisalt = (ms:number) => AZ_HAREKET || document.documentElement.dataset.hizli ? 1 : ms;
const sinirla = (y:number) => Math.min(RP_YUKSEKLIK.en_alt,Math.max(RP_YUKSEKLIK.en_ust,y));
const uret = (n:RNesne) => {
  const el = parca('rp-'+n, 'cm-nesne cm-rp-oyuncak', R_ADI[n], true) as HTMLButtonElement;
  el.dataset.nesne=n;
  return el;
};

export async function rampa(s:Sahne, kume:YasKumesi, gelis:number, masaya:()=>void) {
  const plan=rampaPlani(kume,gelis);
  const {kok}=s;
  onYukle(['rp-giris','rp-koy','rp-birak','rp-dik','cm-rp-egim','cm-rp-kino','cm-rp-surpriz','cm-rp-araba-kutu']);
  kok.dataset.deney='rampa';
  const dikme=yer(parca('rp-dikme','cm-rp-dikme'), K(538,292,124,610));
  const tahta=parca('rp-rampa','cm-rp-rampa');
  const tutamak=parca('rp-tutamak','cm-rp-tutamak','Rampanın ucu',true) as HTMLButtonElement;
  const hedef=document.createElement('div');
  hedef.className='cm-rp-hedef';
  const el=document.createElement('img');
  el.src=pati;el.alt='';el.className='cm-rp-pati';
  el.hidden=hedef.hidden=true;
  tutamak.disabled=true;
  kok.append(dikme,tahta,tutamak,hedef,el);
  const yay=sekmeKur(s);
  let ustY:number=RP_YUKSEKLIK.en_alt, kinoSekti=false;
  function ciz(){
    const {uzunluk,aci}=hat(ustY);
    yer(tahta,K(X,ustY-KALINLIK/2,uzunluk,KALINLIK));
    tahta.style.rotate=aci+'rad';
    konum(tutamak,{x:X,y:ustY},{w:119,h:119});
    kok.dataset.ustY=String(Math.round(ustY));
  }
  function ipucu(a:Nokta,b:Nokta){
    el.getAnimations().forEach(m=>m.cancel());
    konum(el,{x:a.x+26,y:a.y+28},{w:110,h:110});
    el.hidden=false;
    if(AZ_HAREKET)return;
    el.animate([{opacity:0},{opacity:1,offset:.2,translate:'0 0'},
      {opacity:1,offset:.81,translate:(b.x-a.x)/1.1+'% '+(b.y-a.y)/1.1+'%'},
      {opacity:0,translate:(b.x-a.x)/1.1+'% '+(b.y-a.y)/1.1+'%'}],
      {duration:1700,iterations:2,easing:'ease-in-out'}).finished.then(()=>el.hidden=true,()=>{});
  }
  function ipucuBitir(){
    el.hidden=true;
    el.getAnimations().forEach(m=>m.cancel());
  }
  function yuva(m:Nokta,boy:number){
    konum(hedef,m,{w:boy,h:boy});
    hedef.hidden=false;
  }
  // Kol ilk temasta sıçramaz. Kaldırırken her kademe bir kez tıklar.
  function kol(istek?:Egim, tamam?:()=>void){
    let iz:number|undefined, once=ustY, bas=0, kademe=0;
    const dinle=new AbortController(), ayar={signal:dinle.signal};
    tutamak.disabled=false;
    tutamak.addEventListener('pointerdown',e=>{
      if(!s.canli() || !e.isPrimary || iz!==undefined || e.button!==0)return;
      iz=e.pointerId;
      tutamak.setPointerCapture(iz);
      ipucuBitir();
      isaretle(tutamak,false);
      bas=fonNoktasi(kok,e).y;
      once=ustY;
      kademe=Math.round(ustY/72);
      efekt('tik');
    },ayar);
    const tasi=(e:PointerEvent)=>{
      if(iz!==e.pointerId)return;
      ustY=sinirla(once+fonNoktasi(kok,e).y-bas);
      ciz();
      if(Math.round(ustY/72)!==kademe){kademe=Math.round(ustY/72);efekt('tik');}
      hedef.classList.toggle('cm-rp-yakin',!!istek&&egimi(ustY)===istek);
    };
    tutamak.addEventListener('pointermove',tasi,ayar);
    tutamak.addEventListener('pointerup',e=>{
      if(e.pointerId!==iz)return;
      tasi(e);
      iz=undefined;
      if(!istek){
        if(Math.abs(ustY-once)<12)ustY=once>560?430:700;
        ciz();efekt('tik');return;
      }
      const dokun = Math.abs(ustY-once)<14;
      if(egimi(ustY)===istek || dokun){
        ustY=RP_YUKSEKLIK[istek];ciz();
        dinle.abort();tutamak.disabled=true;
        hedef.classList.remove('cm-rp-yakin');
        hedef.hidden=true;
        ipucuBitir();efekt('ting');tamam?.();
      }else{
        ustY=once;ciz();efekt('boing');
        ipucu({x:X,y:ustY},{x:X,y:RP_YUKSEKLIK[istek]});
      }
    },ayar);
    for(const olay of ['pointercancel','lostpointercapture'] as const)tutamak.addEventListener(olay,e=>{
      if(e.pointerId!==iz)return;
      iz=undefined;ustY=once;ciz();
      hedef.classList.remove('cm-rp-yakin');
    },ayar);
    return ()=>{dinle.abort();tutamak.disabled=true;};
  }
  async function egimKur(e:Egim){
    kok.dataset.adim='egim-'+e;
    const m={x:X,y:RP_YUKSEKLIK[e]};
    yuva(m,134);
    const goster=()=>ipucu({x:X,y:ustY},m);
    const soz=e==='dik'?'rp-dik':'cm-rp-egim';
    void soyle(soz);
    goster();
    const dur=bosta(kok,()=>{goster();void soyle(soz);});
    await new Promise<void>(coz=>kol(e,coz));
    dur();kok.dataset.egim=e;
  }
  function oyuncak(n:RNesne){
    const b=uret(n);
    konum(b,{x:302,y:886-BOY[n].h/2},BOY[n]);
    kok.append(b);
    return b;
  }
  // Doğrusal ivme x=t². Tekerlekler ve kutunun tabanı yokuşun üzerinde.
  async function kay(n:RNesne,egim:Egim,b:HTMLButtonElement,serbest=false){
    const {m,b:son,aci,donus}=ray(ustY,n);
    const boy=BOY[n];
    b.disabled=true;
    // Bırakıldığı yerden tahtaya kayarak oturur; yeri, boyu ve eğimi bir karede değişmez.
    const nerede=merkez(b),oran=parseFloat(b.style.width)/(boy.w/16.72)||1,eskiAci=b.style.rotate||'0deg';
    konum(b,m,boy);
    b.style.rotate=aci+'rad';
    if(Math.hypot(nerede.x-m.x,nerede.y-m.y)>5||oran<.97){
      if(!AZ_HAREKET)b.animate([{rotate:eskiAci,scale:String(oran)},{rotate:aci+'rad',scale:'1'}],{duration:kisalt(190),easing:'ease-out'});
      await kaydir(b,nerede,m,kisalt(190),14);
      if(!s.canli())return;
    }
    const hareket=rampaHareketi(n,egim);
    b.dataset.hareket=hareket;
    efekt('tak');
    if(hareket==='kalir'){await bekle(840);return;}
    efekt(hareket==='kayar'?'kabuk':'yuvarlan');
    const zaman=serbest?Math.round(inisSuresi(n,egim)*Math.sqrt((870-RP_YUKSEKLIK[egim])/(870-ustY))):inisSuresi(n,egim);
    const kare=(p:Nokta,r:number)=>({left:(p.x-boy.w/2)/16.72+'%',top:(p.y-boy.h/2)/9.41+'%',rotate:r+'rad'});
    await b.animate([kare(m,aci),kare(son,aci+donus)],{duration:kisalt(zaman),easing:'cubic-bezier(.33333,0,.66667,.33333)'}).finished.catch(()=>{});
    if(!s.canli())return;
    konum(b,son,boy);b.style.rotate=(aci+donus)+'rad';
    efekt(hareket==='kayar'?'kabuk':'tik');
    if(n==='top'&&!kinoSekti&&!serbest){
      kinoSekti=true;
      await yay.sektir(b,son,aci+donus);
    }
    await bekle(220);
  }
  async function koy(b:HTMLButtonElement, n:RNesne, yuk=false){
    const m=ray(ustY,n).m;
    const bas=yuk?merkez(b):{x:302,y:886-BOY[n].h/2};
    if(n==='top'&&!kinoSekti)yay.goster();
    const hedefYer=yuk?{x:m.x-36,y:m.y-60}:m;
    konum(b,bas,BOY[n]);
    b.disabled=false;b.style.rotate='0deg';
    kok.dataset.nesne=n;kok.dataset.adim=yuk?'surpriz-koy':'koy';
    if(!yuk)void soyle('rp-koy');
    const goster=()=>ipucu(bas,hedefYer);
    const dur=bosta(kok,goster);
    if(!yuk)yuva(hedefYer,127);
    if(kume==='minik'||yuk)goster();
    isaretle(b,true);
    b.addEventListener('pointerdown',ipucuBitir,{once:true});
    await new Promise<void>(coz=>{
      const kapat=surukle(kok,{ogeler:[b],dokununca:()=>hedefYer,birak:(_e,p)=>{
        if(!icinde(p,RP_TEPE(ustY)) && Math.hypot(p.x-hedefYer.x,p.y-hedefYer.y)>124){
          efekt('boing');goster();return false;
        }
        kapat();coz();return true;
      }});
    });
    dur();ipucuBitir();hedef.hidden=true;isaretle(b,false);
    b.disabled=true;
    kok.dataset.adim='hareket';
  }
  // Yükün ve tekerleklerin hareketi rampanın yerel koordinatlarını paylaşır.
  function yukle(araba:HTMLElement){
    const yuk=parca('rp-kup-kutu','cm-rp-yuk');
    yuk.style.cssText='width:42%;height:86%;left:7%;top:-41%';
    araba.append(yuk);
    return yuk;
  }
  async function tahmin(){
    kok.dataset.adim='tahmin';
    void soyle('rp-tahmin-kutu');
    const kart=(iner:boolean,x:number)=>{
      const el=yer(parca(iner?'rp-rozet-iner':'rp-rozet-kalir','cm-tahmin',iner?'İner':'Kalır',true),K(x,399,195,195));
      el.dataset.tahmin=iner?'iner':'kalir';
      return el;
    };
    const secenek=[kart(true,gelis%2?925:702),kart(false,gelis%2?702:925)];
    kok.append(...secenek);
    await new Promise<void>(coz=>secenek.forEach(b=>b.onclick=()=>{
      secenek.forEach(k=>k.onclick=null);
      kok.dataset.tahmin=b.dataset.tahmin;
      zipla(b);efekt('tik');coz();
    }));
    await soyle('bakalim');
    secenek.forEach(b=>b.remove());
  }
  ciz();
  kok.dataset.adim='giris';
  const ilk=oyuncak(plan.az[0]);
  ilk.disabled=true;
  await soyle(acilisSozu('rampa',gelis));
  if(!s.canli())return;
  await egimKur('az');
  let kutu:HTMLButtonElement|undefined;
  for(const [i,n] of plan.az.entries()){
    if(!s.canli())return;
    const b=i===0?ilk:oyuncak(n);
    b.disabled=true;
    if(n==='kup-kutu'&&plan.tahminKutu)await tahmin();
    if(!s.canli())return;
    await koy(b,n);
    await kay(n,'az',b);
    if(!s.canli())return;
    if(n==='kup-kutu')poz(s.kino,'kino-gozluk',kok.dataset.tahmin==='iner'?'saskin':'sevinc',1100);
    await soyle(n==='top'?'rp-top':n==='oyuncak-araba'?'rp-araba':'rp-kutu-kaldi');
    if(!s.canli())return;
    if(n==='top')yay.kaldir();
    if(n==='kup-kutu'&&plan.tahminKutu){
      kutu=b;
      // Aynı oyuncak yeni turdaki yolu kesmesin.
      b.style.rotate='0deg';
      await kaydir(b,ray(ustY,n).m,{x:144,y:809},470,92);
    }else b.remove();
  }
  if(kutu&&s.canli()){
    const araba=oyuncak('oyuncak-araba');
    araba.disabled=true;
    const r=ray(ustY,'oyuncak-araba');
    araba.style.rotate=r.aci+'rad';konum(araba,r.m);
    kok.dataset.adim='surpriz';
    await soyle('cm-rp-surpriz');
    if(!s.canli())return;
    await koy(kutu,'kup-kutu',true);
    // Yükü kasanın çocuğu olarak bağla. Kamyonetin resminde kasa üst
    // kenarı %44'te, genişliği %57. İki animasyon saati birbirinden kayamaz.
    yukle(araba);kutu.remove();
    await kay('oyuncak-araba','az',araba);
    if(!s.canli())return;
    efekt('ting');poz(s.kino,'kino-gozluk','sevinc',1400);
    kok.dataset.surpriz='indi';
    await soyle('cm-rp-araba-kutu');
    araba.remove();
  }
  if(!s.canli())return;
  await egimKur('dik');
  for(const n of plan.dik){
    if(!s.canli())return;
    const b=oyuncak(n);
    await koy(b,n);
    await kay(n,'dik',b);
    if(!s.canli())return;
    await soyle(n==='kup-kutu'?'rp-kutu-kaydi':'rp-top-hizli');
    if(n==='top')yay.kaldir();
    b.remove();
  }
  if(!s.canli())return;
  await soyle('rp-sonuc');
  if(!s.canli())return;
  if(plan.neden)await soyle('rp-neden');
  if(!s.canli())return;
  await bitis(s,'rp-cikartma',masaya);
  if(!s.canli())return;
  // Deneyden sonra çocuk açıyı kendisi seçer. Hız, eğime kesintisiz bağlıdır.
  // Tekrar denemek için oyuncağa dokunmak veya onu taşımak yeterli.
  kok.dataset.rampa='serbest';
  let kapat=kol(), mesgul=false;
  const oyuncaklar=(['top','kup-kutu','oyuncak-araba'] as const).map((n,i)=>{
    const b=uret(n);
    konum(b,{x:[144,282,448][i],y:826},{w:BOY[n].w*.85,h:BOY[n].h*.85});
    kok.append(b);return b;
  });
  surukle(kok,{ogeler:oyuncaklar,izin:()=>!mesgul,birak:async(e,p,bas)=>{
    const araba=oyuncaklar[2], kargo=oyuncaklar[1];
    const kasa=merkez(araba);
    const mesafe=Math.hypot(p.x-bas.x,p.y-bas.y);
    const yukuKoy=e===kargo&&mesafe>74&&Math.abs(p.x-kasa.x)<106&&Math.abs(p.y-kasa.y+38)<86;
    if(!yukuKoy&&!icinde(p,RP_TEPE(ustY))&&mesafe>74)return false;
    mesgul=true;kapat();
    const b=yukuKoy?araba:e as HTMLButtonElement;
    const n=b.dataset.nesne as RNesne;
    const donus=yukuKoy?kasa:bas;
    const egim=ustY<594?'dik':'az';
    delete kok.dataset.gozlem;
    const yuk=yukuKoy?yukle(araba):null;
    if(yuk){
      kargo.hidden=true;kok.dataset.yuk='kasada';efekt('tik');
      await bekle(290);
    }
    if(!s.canli())return true;
    const nokta=ray(ustY,n).m;
    await kaydir(b,merkez(b),nokta,350,80);
    if(!s.canli())return true;
    kok.dataset.egim=egim;
    await kay(n,egim,b,true);
    if(!s.canli())return true;
    kok.dataset.gozlem=b.dataset.hareket;
    b.style.rotate='0deg';
    await kaydir(b,merkez(b),donus,440,75);
    if(!s.canli())return true;
    konum(b,donus,{w:BOY[n].w*.85,h:BOY[n].h*.85});
    if(!AZ_HAREKET)b.animate([{scale:'1.176'},{scale:'1'}],{duration:kisalt(160),easing:'ease-out'});
    if(yuk){
      kargo.hidden=false;yuk.remove();kok.dataset.yuk='indi';efekt('ting');
      await kaydir(kargo,{x:kasa.x-38,y:kasa.y-52},bas,360,74);
      if(!s.canli())return true;
    }
    b.disabled=false;mesgul=false;kapat=kol();
    return true;
  }});
  function merkez(b:HTMLElement):Nokta {
    return {x:16.72*(parseFloat(b.style.left)+parseFloat(b.style.width)/2),y:9.41*(parseFloat(b.style.top)+parseFloat(b.style.height)/2)};
  }
}
