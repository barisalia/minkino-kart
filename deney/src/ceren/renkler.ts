// İki elde deney. İlk gelişte damlalık ve parmakla çevirme, sonraki gelişte
// üç küçük bardak ve dökme. İki yolun sonunda kendi çiçeğini boyayabilirsin.
import { cevir } from '../../../src/dil/tercih';
import { KARISIM_RENKLERI, KARISIM, karistir, renkPlani, type AnaRenk, type KarisimRengi, type YasKumesi } from '../deney-mantik';
import { RK_SECIM, RK2_BARDAK, RK2_YAN, halSec, karistirTohum, KINO_BAS, icinde, orta, type Nokta, acilisSozu } from './kurallar';
import { cizim, coz, parca, yer } from './cizimler';
import { HAPSU_CIZIMLERI } from './hareketler';
import { halIstegi, AZ_HAREKET, bekle, bitis, bosta, dokunSec, fonNoktasi, isaretle, kaydir, konum, poz, salla, surukle, tekSecim, zipla, type Sahne } from './sahne';
import { efekt, onYukle, soyle } from './ses';
import { K, RK_BARDAK, RK_AGIZ, RK_DAMLALIK, RK_SISE, RK_CUBUK, RENK_KODU, ad, akit, bardakKur, damla, hapsir, sisediz, tarif, type Kap, type Pigment } from './renk-boya';
import { resimHazirla, type Resim } from './renk-resmi';
import { siviKesiti } from './renk-akis';
import './renkler.css';
export { RK_BARDAK, RK_AGIZ, RK_DAMLALIK, RK_SISE, RK_CUBUK, RK_SU, RENK_KODU } from './renk-boya';
export type { KarisimRengi };
export const KARISTIRMA_TURU = 720;

function dokun(e:HTMLButtonElement){
  e.disabled=false;
  return new Promise<void>(coz=>tekSecim(e,()=>{ e.disabled=true;coz(); }));
}

/** Hedefin yanında sallanan arşiv patisi. Parmağın yerini kapatmaz. */
function yol(s:Sahne,bas:Nokta,son:Nokta){
  const pati=yer(parca('th-ipucu','rk-pati'),K(bas.x-29,bas.y-15,106,112));
  s.kok.append(pati);
  if(!AZ_HAREKET)pati.animate([{opacity:0},{opacity:1,offset:.18},{opacity:1,translate:((son.x-bas.x)/106*100)+'% '+((son.y-bas.y)/112*100)+'%',offset:.8},
    {opacity:0,translate:((son.x-bas.x)/106*100)+'% '+((son.y-bas.y)/112*100)+'%'}],{duration:1940,easing:'ease-in-out',iterations:Infinity});
  return pati;
}

async function son(s:Sahne,resim:Resim,masaya:()=>void){
  if(!s.canli())return;
  const ipucu=tarif(s.kok,['sari','mavi']);
  s.kok.querySelectorAll<HTMLButtonElement>('.cm-rk-sise,.cm-rk-damlalik,.cm-rk-cubuk').forEach(e=>e.disabled=true);
  await bitis(s,'rk-cikartma',masaya);
  if(!s.canli())return;
  ipucu.remove();
  for(const e of s.kok.querySelectorAll('.cm-rk-sise,.cm-rk-damlalik,.cm-rk-cubuk,.rk-kap'))e.remove();
  resim.serbest();
}

/** Çocuk kendi çevirdiği kadar karıştırır. Yanlışlıkla masayı kaydırmak, merkezin
 * iki yanına dokunmak, ikinci parmak ve iptal edilen olaylar ilerleme getirmez. */
async function karistirElle(s:Sahne,bardak:Kap,cubuk:HTMLButtonElement,hedef:Pigment,kume:YasKumesi){
  const {kok}=s;
  kok.dataset.adim='karistir';kok.dataset.karisim='0';
  void soyle('rk-karistir');isaretle(cubuk,true);
  await dokun(cubuk);
  if(!s.canli())return;
  isaretle(cubuk,false);
  efekt('kasik');
  poz(s.ceren,'ceren-onluk','izler',1040);
  const merkez={x:840,y:765},bas={x:905,y:670};
  cubuk.classList.add('rk-karisiyor');
  const inis=kaydir(cubuk,orta(RK_CUBUK),bas,480,180);
  const pati=yer(parca('th-ipucu','rk-pati rk-cevir'),K(808,723,105,107));
  const tur=kume==='minik'?320:kume==='dort'?510:KARISTIRMA_TURU;
  const halka=yer(document.createElement('progress'),K(661,457,358,32));
  halka.className='rk-ilerle';halka.max=tur;halka.value=0;
  halka.setAttribute('aria-label',cevir('Karıştırma','Mixing'));
  kok.append(halka,pati);
  let aci=0,sonSes=0,parmak=-1,basAci=0,onceki:number|null=null,kon=bas;
  const dinle=new AbortController(),opt={signal:dinle.signal};
  const dur=bosta(kok,()=>{pati.hidden=false;void soyle('cm-rk-cevir');});
  void inis.then(()=>{if(s.canli()&&!aci&&!dinle.signal.aborted)void soyle('cm-rk-cevir');});
  const iptal=()=>dinle.abort();
  s.sinyal.addEventListener('abort',iptal,{once:true});
  kok.dataset.adim='cevir';
  await new Promise<void>(coz=>{
    const ilerle=(a:number,fark:number)=>{
      aci+=fark;
      kon={x:merkez.x+Math.cos(a)*80,y:673+Math.sin(a)*23};
      konum(cubuk,kon);
      cubuk.style.rotate=String(Math.cos(a)*12)+'deg';
      if(aci-sonSes>111){efekt('girdap',.4);sonSes=aci;}
      const oran=Math.min(aci/tur,1);
      halka.value=aci;kok.dataset.karisim=String(Math.round(oran*100));
      bardak.karis(hedef,oran);
      if(aci>=tur){dinle.abort();coz();}
    };
    const izle=(ev:PointerEvent)=>{
      if(ev.pointerId!==parmak)return;
      const {x,y}=fonNoktasi(kok,ev);
      const dx=x-merkez.x,dy=y-merkez.y,uz=Math.hypot(dx,dy);
      if(uz<15||uz>236){onceki=null;return;}
      const a=Math.atan2(dy,dx);
      let fark=0;
      if(onceki!==null){
        fark=Math.abs(Math.atan2(Math.sin(a-onceki),Math.cos(a-onceki))*180/Math.PI);
        if(fark>=95)fark=0;
      }
      onceki=a;ilerle(a,fark);
    };
    bardak.kap.disabled=false;
    bardak.kap.dataset.kendi='1';
    bardak.kap.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||parmak!==-1)return;
      parmak=e.pointerId;onceki=null;basAci=aci;pati.hidden=true;
      bardak.kap.setPointerCapture(parmak);izle(e);
    },opt);
    bardak.kap.addEventListener('pointermove',izle,opt);
    // Yalnız dokunan çocuk: çubuk her dokunuşta bir tur döner.
    const birTur=()=>{
      let t=performance.now(),a=Math.atan2(kon.y-673,(kon.x-merkez.x)/80*23),kalan=360;
      const adim=(an:number)=>{
        if(dinle.signal.aborted||!s.canli()||parmak!==-1)return;
        const g=Math.min(kalan,Math.max(0,an-t)*.5);t=an;kalan-=g;a+=g*Math.PI/180;ilerle(a,g);
        if(kalan>0)requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    };
    const birak=(e:PointerEvent)=>{if(e.pointerId===parmak){parmak=-1;onceki=null;if(e.type==='pointerup'&&aci-basAci<8)birTur();}};
    for(const tip of ['pointercancel','pointerup','lostpointercapture'] as const)bardak.kap.addEventListener(tip,birak,opt);
  });
  dur();s.sinyal.removeEventListener('abort',iptal);pati.remove();halka.remove();
  if(!s.canli())return;
  bardak.kap.disabled=true;
  cubuk.style.rotate='';cubuk.classList.remove('rk-karisiyor');
  efekt('ting');
  await kaydir(cubuk,kon,orta(RK_CUBUK),470,180);
}

async function tahminSor(s:Sahne,renk:KarisimRengi){
  s.kok.dataset.adim='tahmin';
  void soyle('rk-tahmin');
  const tarifim=tarif(s.kok,KARISIM[renk]);
  const secenekler=KARISIM_RENKLERI.map((r,i)=>{
    const e=yer(parca('rk-secim-'+r,'cm-rk-secim',ad(r),true),RK_SECIM(i)) as HTMLButtonElement;
    e.dataset.renk=r;
    s.kok.append(e);
    return e;
  });
  const secilen=await new Promise<HTMLButtonElement>(coz=>secenekler.forEach(e=>tekSecim(e,()=>coz(e))));
  secenekler.forEach(e=>{e.disabled=true;if(e!==secilen)e.remove();});
  efekt('tik');zipla(secilen);
  const recete=secilen.dataset.renk as KarisimRengi;
  await Promise.all([soyle('bakalim'),bekle(260)]);
  secilen.remove();tarifim.remove();
  return recete;
}

export async function renkler(s:Sahne,kume:YasKumesi,gelis:number,masaya:()=>void){
  HAPSU_CIZIMLERI.forEach(ad => void coz(cizim(ad)));
  if((halIstegi()??halSec('renkler',gelis))===2)return renkler2(s,kume,gelis,masaya);
  const plan=renkPlani(kume,gelis),{kok}=s;
  onYukle(['rk-giris','rk-sik','rk-karistir','rk-tahmin','cm-rk-hapsu','cm-rk-cevir','cm-rk-surpriz','cm-rk-kahve']);
  kok.dataset.deney='renkler';kok.dataset.adim='giris';
  const bardak=bardakKur(kok,RK_BARDAK),siseler=sisediz(kok);
  const damlalik=yer(parca('rk-damlalik','cm-rk-damlalik',cevir('Damlalık','Dropper'),true),RK_DAMLALIK) as HTMLButtonElement;
  const cubuk=yer(parca('rk-cubuk','cm-rk-cubuk',cevir('Karıştırma çubuğu','Stirring stick'),true),RK_CUBUK) as HTMLButtonElement;
  cubuk.disabled=damlalik.disabled=true;
  kok.append(damlalik,cubuk);
  const [resim]=await Promise.all([resimHazirla(s,plan.tahmin?[...plan.karisimlar,'kahve']:plan.karisimlar),soyle(acilisSozu('renkler',gelis))]);

  async function yeniSu(){
    if(!s.canli()||!bardak.su.dataset.renk)return;
    kok.dataset.adim='yika';
    await Promise.all([soyle('rk-bosalt'),bardak.yika()]);
  }

  async function damlat(istenen?:AnaRenk,onceki?:AnaRenk,ipucu?:KarisimRengi) {
    if(!s.canli())return;
    kok.dataset.adim=istenen?'damlat':'sec';
    if(istenen){
      kok.dataset.renk=istenen;
      void soyle('rk-damlat-'+istenen);
    }else delete kok.dataset.renk;
    for(const [x,e] of Object.entries(siseler)){
      e.disabled=x===onceki;
      isaretle(e,istenen?istenen===x:!e.disabled);
      delete e.dataset.elHedefi;
    }
    // Serbest seçimde üç şişe de parlar; duraksayan çocuğa el, resmin rengini yapan şişeyi gösterir (hep ilk şişeyi, sarıyı
    // gösteriyordu: eli izleyen çocuk mor yerine durmadan yeşil yapıyordu, 14 Aralık).
    const gerekli=ipucu&&KARISIM[ipucu].find(r=>r!==onceki);
    if(gerekli)siseler[gerekli].dataset.elHedefi='1';
    let bekleyenPati:HTMLElement|undefined;
    const durSec=bosta(kok,()=>{
      if(istenen){
        void soyle('rk-damlat-'+istenen);
        const bas=orta(RK_SISE[istenen]);
        bekleyenPati?.remove();
        bekleyenPati=yol(s,{x:bas.x+65,y:bas.y-42},bas);
      }
      else if(ipucu){
        void soyle('rk-ipucu-'+ipucu);
        for(const [r,e] of Object.entries(siseler))isaretle(e,!e.disabled&&KARISIM[ipucu].includes(r as AnaRenk));
      }
    });
    const r=await new Promise<AnaRenk>(coz=>{
      for(const e of Object.values(siseler))dokunSec(e,()=>{
        const x=e.dataset.renk as AnaRenk;
        if(istenen&&x!==istenen){salla(e);zipla(siseler[istenen]);efekt('tik');return;}
        for(const z of Object.values(siseler)){z.disabled=true;isaretle(z,false);}
        coz(x);
      });
    });
    durSec();bekleyenPati?.remove();
    if(!s.canli())return;
    kok.dataset.adim='doldur';
    const siseye={x:orta(RK_SISE[r]).x,y:RK_SISE[r].y-65};
    await kaydir(damlalik,orta(RK_DAMLALIK),siseye,460,195);
    if(!s.canli())return;
    efekt('blup');
    const boya=damla(r);damlalik.append(boya);
    damlalik.style.setProperty('--boya',RENK_KODU[r]);
    const al={x:siseye.x,y:siseye.y-104};
    await kaydir(damlalik,siseye,al,220);
    if(!s.canli())return;
    damlalik.disabled=false;damlalik.dataset.dolu=r;
    kok.dataset.adim='sik';
    void soyle('rk-sik');
    isaretle(damlalik,true);
    bardak.kap.classList.add('rk-buraya');
    const pati=yol(s,al,{x:831,y:537});
    const dur=bosta(kok,()=>{pati.hidden=false;void soyle('rk-sik');});
    const gonder={x:840,y:416};
    await new Promise<void>(coz=>{
      const kapat=surukle(kok,{
        ogeler:[damlalik],
        dokununca:()=>gonder,
        birak:async(_e,p)=>{
          if(icinde(p,RK_AGIZ)){
            kapat();pati.remove();isaretle(damlalik,false);
            damlalik.disabled=true;
            await kaydir(damlalik,p,gonder,160);
            coz();return true;
          }
          if(icinde(p,KINO_BAS)){
            const hedef={x:1319,y:412};
            await kaydir(damlalik,p,{x:1319,y:245},100);
            if(!s.canli())return false;
            await akit(s,r,{x:1319,y:363},hedef,118);
            if(s.canli())void hapsir(s,r);
          }else zipla(bardak.kap);
          return false;
        },
      });
    });
    dur();bardak.kap.classList.remove('rk-buraya');
    if(!s.canli())return;
    boya.remove();delete damlalik.dataset.dolu;
    kok.dataset.adim='dusuyor';
    await akit(s,r,{x:840,y:535},{x:840,y:705},318);
    if(!s.canli())return;
    bardak.ekle(r);
    poz(s.ceren,'ceren-onluk','izler',850);
    await kaydir(damlalik,gonder,orta(RK_DAMLALIK),460,100);
    return r;
  }

  for(const k of plan.karisimlar){
    await yeniSu();
    const [a,b]=KARISIM[k];
    if(!await damlat(a)||!s.canli())return;
    await soyle('rk-su-'+a);
    if(!s.canli())return;
    const tahmin=plan.tahmin?await tahminSor(s,k):undefined;
    if(!await damlat(b)||!s.canli())return;
    // Tahmini karışım sonucu gibi göstermeyelim. Sonucu ancak karıştırdıktan sonra görür.
    const tar=tarif(kok,[a,b]);
    await karistirElle(s,bardak,cubuk,k,kume);
    if(!s.canli())return;
    const sonuc=tarif(kok,[a,b],k);
    tar.remove();
    if(tahmin)kok.dataset.tahmin=tahmin===k?'dogru':'degisti';
    poz(s.kino,'kino-gozluk','sevinc',1200);
    poz(s.ceren,'ceren-onluk','sorar',1280);
    await Promise.all([soyle('rk-oldu-'+k),resim.tamamla(k)]);
    sonuc.remove();
  }
  for(const g of plan.gorevler){
    await yeniSu();
    if(!s.canli())return;
    let kart=tarif(kok,[],g);
    kart.classList.add('rk-istek');
    await soyle('rk-gorev-'+g);
    while(s.canli()){
      const a=await damlat(undefined,undefined,g);
      if(!a)return;
      const b=await damlat(undefined,a,g);
      if(!b||!s.canli())return;
      const sonuc=karistir(a,b)!;
      await karistirElle(s,bardak,cubuk,sonuc,kume);
      if(!s.canli())return;
      kart.remove();
      if(sonuc===g){
        poz(s.kino,'kino-gozluk','sevinc',1200);
        const t=tarif(kok,[a,b],g);
        await Promise.all([soyle('rk-oldu-'+g),resim.tamamla(g)]);
        t.remove();break;
      }
      poz(s.kino,'kino-gozluk','saskin',1200);
      const denenmis=tarif(kok,[a,b],sonuc);
      await soyle('rk-yeniden');
      denenmis.remove();
      if(!s.canli())return;
      kart=tarif(kok,KARISIM[g],g);
      await soyle('rk-ipucu-'+g);
      await yeniSu();
    }
  }
  if(plan.tahmin&&s.canli()){
    await yeniSu();
    if(!s.canli())return;
    kok.dataset.adim='surpriz';
    const uc=tarif(kok,['sari','mavi','kirmizi']);
    await soyle('cm-rk-surpriz');
    for(const r of ['sari','mavi','kirmizi'] as const)if(!await damlat(r))return;
    if(!s.canli())return;
    await karistirElle(s,bardak,cubuk,'kahve',kume);
    if(!s.canli())return;
    poz(s.kino,'kino-gozluk','saskin',1600);
    await Promise.all([soyle('cm-rk-kahve'),resim.tamamla('kahve')]);
    uc.remove();
  }
  if(!s.canli())return;
  await soyle('rk-iki-renk');
  await son(s,resim,masaya);
}

/** Dökülen renk, kabın dönüşü ve akım aynı zaman çizelgesinde.
 * Sürüklemeyi yapan parmağa, kap yerine dönmeden ikinci işlem verilmez. */
async function dok(s:Sahne,el:HTMLElement,p:Nokta,kap:Kap,r:Pigment,kucuk?:Kap){
  const {k}=kap;
  const agiz=orta(k).x, hizli=!!document.documentElement.dataset.hizli;
  const {w,h}=kucuk?RK2_YAN(0):RK_SISE.sari;
  const don=kucuk?{x:agiz-.469*w,y:k.y-161+.442*h}:{x:agiz-92,y:k.y-116};
  const tel=document.createElement('i');
  tel.className='rk-akim';tel.hidden=true;tel.style.background=RENK_KODU[r];
  const eskisi=el.style.transformOrigin;
  el.classList.add('rk-dokuyor');
  kap.kap.classList.add('rk-alici');
  await kaydir(el,p,don,253,55);
  if(!s.canli())return;
  el.style.transformOrigin=kucuk?'96.9% 5.8%':'50% 50%';
  const taban=k.y+k.h*.964;
  const seviye=kucuk?Number(kap.su.style.getPropertyValue('--seviye')):1;
  let girdi=false;
  const basla=()=>{
    if(girdi)return;
    girdi=true;
    kap.ekle(r,!!kucuk);
  };
  const derece=(a:number)=>{
    el.style.rotate=a+'deg';
    if(!kucuk)return;
    const kesit=siviKesiti(a,w*.938,h*.911);
    kucuk.su.style.clipPath='polygon('+kesit.taban*100+'% '+kesit.sol*100+'%,100% '+kesit.sag*100+'%,100% 100%,'+kesit.taban*100+'% 100%)';
    kucuk.su.style.visibility=kesit.kalan===0?'hidden':'';
  };
  const bitir=()=>{
    tel.remove();kap.kap.classList.remove('rk-alici');
    el.style.rotate='';el.classList.remove('rk-dokuyor');el.style.transformOrigin=eskisi;
    if(kucuk){
      kucuk.su.style.setProperty('--seviye','0');
      kucuk.su.style.clipPath='';kucuk.su.style.visibility='';
      kucuk.su.classList.remove('rk-egik-su');
      delete kucuk.su.dataset.renk;
    }
  };
  kucuk?.su.classList.add('rk-egik-su');
  s.kok.append(tel);
  try{
    if(AZ_HAREKET||hizli){
      derece(kucuk?94:111);
      efekt('dok');
      basla();
      await bekle(195);
      return;
    }
    const zaman=performance.now();
    let damliyor=false;
    const sinir=(n:number)=>Math.min(1,Math.max(0,n));
    const yumusat=(n:number)=>n*n*(3-2*n);
    // Camın sağ dudağı hep sabit. Şişede akış yalnız tam eğildikten sonra.
    const y=kucuk?k.y-161:don.y+32;
    const gecikme=kucuk?130:88;
    const bosalma=kucuk?643:506;
    const egil=(ms:number)=>kucuk?
      ms<180?33*yumusat(ms/180):33+60*sinir((ms-180)/463):
      111*yumusat(sinir(ms/236));
    const dokulen=(ms:number)=>ms<=0?0:kucuk?1-siviKesiti(egil(ms),w*.938,h*.911).kalan:sinir((ms-236)/270);
    while(s.canli()){
      const ms=performance.now()-zaman;
      const u=sinir((ms-bosalma-gecikme)/235);
      if(ms<=bosalma)derece(egil(ms));
      else {
        if(kucuk)kucuk.su.style.visibility='hidden';
        el.style.rotate=egil(ms)*(1-yumusat(u))+'deg';
      }
      const giden=dokulen(ms),gelen=dokulen(ms-gecikme);
      if(giden>0&&!damliyor){
        damliyor=true;
        efekt('dok');poz(s.ceren,'ceren-onluk','izler',760);
      }
      if(gelen>0){
        basla();
        if(kucuk)kap.su.style.setProperty('--seviye',String(Math.min(1,seviye+gelen/3)));
      }
      const dolu=taban-k.h*.585*(kucuk?seviye+gelen/3:1);
      const cikis=kucuk?190:236;
      const bas=y+(dolu-y)*sinir((ms-bosalma)/gecikme);
      const son=y+(dolu-y)*sinir((ms-cikis)/gecikme);
      tel.hidden=son<=bas||!damliyor;
      if(!tel.hidden)yer(tel,K(agiz-9,bas-3,18,son-bas+6));
      if(u===1)break;
      await new Promise<void>(coz=>requestAnimationFrame(()=>coz()));
    }
  }finally{bitir();}
}

export async function renkler2(s:Sahne,kume:YasKumesi,gelis:number,masaya:()=>void){
  const {kok}=s;
  kok.dataset.deney='renkler';kok.dataset.hal='2';kok.dataset.adim='giris';
  const hedefler=karistirTohum(KARISIM_RENKLERI,gelis);
  onYukle(['cm-rk2-giris','cm-rk2-bardak','cm-rk2-calkala','cm-rk2-dok','cm-rk2-sonuc','rk-yeniden','rk-bosalt',
    ...hedefler.flatMap(k=>['rk-gorev-'+k,'rk-oldu-'+k,'rk-ipucu-'+k])]);
  const siseler=sisediz(kok);
  const kaplar=hedefler.map((k,i)=>bardakKur(kok,RK2_BARDAK(i),k));
  const [resim]=await Promise.all([resimHazirla(s,[...hedefler,'kahve']),soyle('cm-rk2-giris')]);
  for(const [i,k] of hedefler.entries()){
    if(!s.canli())return;
    kok.dataset.bardak=String(i);
    const kap=kaplar[i];
    let ipucu=kume==='minik';
    isaretle(kap.kap,true);
    if(!i)await soyle('cm-rk2-bardak');
    while(s.canli()){
      kok.dataset.adim='hedef';
      const kart=tarif(kok,ipucu?KARISIM[k]:[],k);
      kart.classList.add('rk-istek');
      await soyle('rk-gorev-'+k);
      if(!s.canli())return;
      const giren:AnaRenk[]=[];
      kok.dataset.adim='dok';kok.dataset.damla='0';
      let pati:HTMLElement|undefined;
      const yardim=()=>{
        for(const [renk,e] of Object.entries(siseler)){
          const r=renk as AnaRenk;
          e.disabled=giren.includes(r);
          isaretle(e,!e.disabled&&(!ipucu||KARISIM[k].includes(r)));
        }
        const boya=KARISIM[k].find(r=>!giren.includes(r));
        pati?.remove();
        if(boya&&(ipucu||(!i&&!giren.length)))pati=yol(s,orta(RK_SISE[boya]),orta(kap.k));
      };
      yardim();
      const dur=bosta(kok,()=>{ipucu=true;yardim();void soyle('rk-ipucu-'+k);});
      await new Promise<void>(coz=>{
        const kapat=surukle(kok,{
          ogeler:Object.values(siseler),
          dokununca:()=>orta(kap.k),
          birak:async(el,p)=>{
            const r=el.dataset.renk as AnaRenk;
            const alan=kap.k;
            if(!icinde(p,K(alan.x-8,alan.y-84,alan.w+16,alan.h+111))){
              if(icinde(p,KINO_BAS))void hapsir(s,r);
              else zipla(kap.kap);
              return false;
            }
            if(giren.includes(r)){salla(el);return false;}
            pati?.remove();isaretle(el,false);
            await dok(s,el,p,kap,r);
            if(!s.canli())return false;
            giren.push(r);kok.dataset.damla=String(giren.length);
            if(giren.length===2){kapat();coz();}
            else yardim();
            return false;
          },
        });
      });
      dur();pati?.remove();
      if(!s.canli())return;
      for(const e of Object.values(siseler)){isaretle(e,false);e.disabled=true;}
      kok.dataset.adim='calkala';
      void soyle('cm-rk2-calkala');
      const dokunus=yol(s,orta(kap.k),orta(kap.k));
      await dokun(kap.kap);
      dokunus.remove();kart.remove();
      if(!s.canli())return;
      kok.dataset.adim='karisiyor';
      const sonuc=karistir(giren[0],giren[1])!;
      await kap.calkala(sonuc);
      if(!s.canli())return;
      const oldu=tarif(kok,giren,sonuc);
      if(sonuc===k){
        isaretle(kap.kap,false);
        kap.kap.dataset.dolu=k;efekt('ting');zipla(kap.kap);
        poz(s.kino,'kino-gozluk','sevinc',1200);
        await Promise.all([soyle('rk-oldu-'+k),resim.tamamla(k,orta(kap.k))]);
        oldu.remove();break;
      }
      poz(s.kino,'kino-gozluk','saskin',1200);
      await soyle('rk-yeniden');
      oldu.remove();
      if(!s.canli())return;
      ipucu=true;
      const tarifim=tarif(kok,KARISIM[k],k);
      await Promise.all([soyle('rk-ipucu-'+k),kap.yika()]);
      tarifim.remove();
    }
  }
  if(!s.canli())return;
  kok.dataset.adim='buyuk';
  Object.values(siseler).forEach(e=>e.remove());
  await Promise.all(kaplar.map(({kap,k},i)=>{
    const sol=RK2_YAN(i);
    konum(kap,orta(k),sol);
    return kaydir(kap,orta(k),orta(sol),480,55);
  }));
  if(!s.canli())return;
  const buyuk=bardakKur(kok,RK_BARDAK);
  buyuk.su.style.setProperty('--seviye','0');
  zipla(buyuk.kap);
  await soyle('cm-rk2-dok');
  if(!s.canli())return;
  kok.dataset.adim='buyuk-dok';
  const kalan=new Set(kaplar);
  buyuk.kap.classList.add('rk-buraya');
  kaplar.forEach(({kap})=>{kap.disabled=false;isaretle(kap,true);});
  const pati=yol(s,orta(RK2_YAN(1)),orta(RK_BARDAK));
  const dur=bosta(kok,()=>{zipla(buyuk.kap);void soyle('cm-rk2-dok');});
  await new Promise<void>(coz=>{
    const kapat=surukle(kok,{
      ogeler:kaplar.map(b=>b.kap),
      dokununca:()=>orta(RK_AGIZ),
      birak:async(el,p)=>{
        const secim=kaplar.find(b=>b.kap===el)!;
        if(!kalan.has(secim)||!icinde(p,RK_AGIZ))return false;
        pati.remove();isaretle(el,false);
        await dok(s,el,p,buyuk,el.dataset.hedef as KarisimRengi,secim);
        if(!s.canli())return false;
        secim.kap.disabled=true;secim.kap.classList.add('rk-bos');
        kalan.delete(secim);kok.dataset.dokulen=String(3-kalan.size);
        if(!kalan.size){kapat();coz();}
        return false;
      },
    });
  });
  dur();
  if(!s.canli())return;
  kok.dataset.adim='buyuk-karistir';
  void soyle('cm-rk2-calkala');
  buyuk.kap.classList.add('cm-rk2-dokun');
  const isaret=yol(s,orta(buyuk.k),orta(buyuk.k));
  await dokun(buyuk.kap);
  isaret.remove();buyuk.kap.classList.remove('cm-rk2-dokun','rk-buraya');
  if(!s.canli())return;
  await buyuk.calkala('kahve');
  if(!s.canli())return;
  kok.dataset.adim='sonuc';
  poz(s.kino,'kino-gozluk','saskin',1600);
  await Promise.all([soyle('cm-rk2-sonuc'),resim.tamamla('kahve')]);
  await son(s,resim,masaya);
}
