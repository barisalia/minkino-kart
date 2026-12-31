import { finalHazirla } from './final-yardim';
import './l-tekmesi.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { konusmaCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { dersSesSeviyesi } from './oyun-sesi';

const adaylar=['limon','lale','leylek'] as const;
export type TekmeAdayi=typeof adaylar[number];
type Durum='yukle'|'sec'|'gel'|'cek'|'vur'|'gol';
type Yer={x:number;y:number;boy:number};
const resimler=import.meta.glob<string>('../../assets/alfabe/gecit/15/*.webp',{eager:true,query:'?url',import:'default'});
const sesler=import.meta.glob<string>('../../assets/alfabe/ses/gecit-15-*.mp3',{eager:true,query:'?url',import:'default'});
const sinir=(n:number)=>Math.min(1,Math.max(0,n));
const ara=(a:number,b:number,p:number)=>a+(b-a)*sinir(p);
const yumusak=(p:number)=>sinir(p)**2*(3-2*sinir(p));
const yay=(p:number)=>4*sinir(p)*(1-sinir(p));
const kare=(t:number)=>Math.max(0,Math.floor(t*12));
const dizi=(s:number[],t:number)=>s[Math.min(s.length-1,kare(t))];

export function lIziOku(iz:unknown):TekmeAdayi[]{
  return Array.isArray(iz)?[...new Set(iz.filter((a):a is TekmeAdayi=>adaylar.includes(a)))]:[];
}
export function lGuc(sol:number,boy:number){
  return sinir(sol/Math.max(48,boy*.36));
}
export function lYerlesim(w:number,h:number,ekran:number){
  const dik=w<h,tel=w>h*2;
  const yer=(x:number,y:number,boy:number)=>({x:w*x,y:h*y,boy:h*boy});
  const L=yer(dik?.307:tel?.38:.309,dik?.655:tel?.63:.65,dik?.317:tel?.56:.52);
  const kino=yer(dik?.128:tel?.182:.139,L.y/h-.024,dik?.244:tel?.469:.426);
  const kale=yer(dik?.765:tel?.847:.836,dik?.371:tel?.522:.498,dik?.15:tel?.304:.23);
  const lokum=yer(kale.x/w,dik?.409:tel?.611:.579,dik?.172:tel?.334:.278);
  const boy=Math.max(ekran*.209,h*(dik?.219:tel?.26:.23));
  const ev=[{x:w*(dik?.207:tel?.3:.24),y:h*.957,boy},
    {x:w*(dik?.556:.5),y:h*.957,boy:boy*1.052},
    {x:w*(dik?.869:tel?.703:.781),y:h*.96,boy:Math.max(boy*1.22,h*(dik?.267:.30))}];
  return {w,h,dik,tel,L,kino,kale,lokum,ev};
}

function konusmalar(){
  const ctx=sesMotorunuAc(), dosyalar=new Map<string,AudioBuffer>();
  const istek=new AbortController();
  const oynayan=new Set<AudioBufferSourceNode>();
  let son=0;
  const sure=window.setTimeout(()=>istek.abort(),6000);
  const hazir=Promise.allSettled(Object.entries(sesler).map(async ([yol,url])=>{
    if(!ctx)return;
    const cevap=await fetch(url,{signal:istek.signal});
    if(cevap.ok)dosyalar.set(yol.split('gecit-15-')[1].split('.')[0],await ctx.decodeAudioData(await cevap.arrayBuffer()));
  })).finally(()=>clearTimeout(sure));
  function cal(ad:string){
    const klip=dosyalar.get(ad),cikis=konusmaCikisi();
    if(!ctx||!klip||!cikis)return 0;
    const zaman=Math.max(ctx.currentTime,son);
    const s=ctx.createBufferSource(),g=ctx.createGain();
    s.buffer=klip;g.gain.value=dersSesSeviyesi('konusma')>0?.86:0;
    s.connect(g).connect(cikis);s.onended=()=>{g.disconnect();oynayan.delete(s);};
    oynayan.add(s);s.start(zaman);son=zaman+klip.duration;return son-ctx.currentTime;
  }
  return {hazir,cal,kapat(){istek.abort();clearTimeout(sure);for(const s of oynayan)s.stop();}};
}



export function lTekmesiKur(alan:HTMLElement,onceki:TekmeAdayi[]|undefined,sakla:(iz:TekmeAdayi[])=>void,bitir:()=>void){
  const iz=lIziOku(onceki),ses=konusmalar();
  const sahne=document.createElement('div');
  sahne.className='lt';sahne.dataset.cilaYok='';
  alan.replaceChildren(sahne);
  const depo=new Map<string,HTMLImageElement>();
  for(const [yol,url] of Object.entries(resimler)){
    const im=new Image(); im.src=url;
    depo.set(yol.split('/').pop()!.split('.')[0],im);
  }
  function resim(cls:string,ata:HTMLElement=sahne){
    const im=new Image();im.alt='';im.draggable=false;im.className=cls;ata.append(im);return im;
  }
  function tus(cls:string,ad:string){
    const el=document.createElement('button');
    el.type='button';el.className=cls;el.setAttribute('aria-label',ad);
    resim('lt-poz',el);sahne.append(el);return el;
  }
  const fon=resim('lt-fon'),golgeler=Array.from({length:6},()=>resim('lt-golge'));
  const kale=resim('lt-kale'),harf=tus('lt-harf','L harfinin ayağını sola çek ve bırak');
  const kino=resim('lt-kino'),lokum=resim('lt-lokum');
  const adlar=['Limon','Lale','Leylek'];
  const dugmeler=adaylar.map((ad,i)=>{const el=tus('lt-aday',adlar[i]);el.dataset.ad=ad;return el;});
  const kelebek=resim('lt-kelebek');
  const olc=()=>lYerlesim(sahne.clientWidth,sahne.clientHeight,window.innerHeight);
  let m=olc(),durum:Durum='yukle',secim=0,guc=0,vakit=0,once=0,raf=0,ipucu=0,bitis=0;
  let kapali=false,tut:{id:number;x:number}|undefined;
  const aktif=()=>adaylar[secim];
  const gor=(ad:string)=>depo.get(ad)!;
  function degis(img:HTMLImageElement,ad:string){
    if(img.dataset.poz!==ad){img.src=gor(ad).src;img.dataset.poz=ad;}
  }
  function koy(el:HTMLElement,ad:string,x:number,y:number,boy:number,merkez=.5,aci=0,en?:number){
    const img=el instanceof HTMLImageElement?el:el.firstElementChild as HTMLImageElement;
    degis(img,ad);
    el.hidden=false;
    const k=gor(ad),w=en??boy*k.naturalWidth/k.naturalHeight;
    el.style.width=w+'px';el.style.height=boy+'px';
    el.style.left=Math.max(0,Math.min(m.w-w,x-w*merkez))+'px';
    el.style.top=Math.max(0,Math.min(m.h-boy,y-boy))+'px';
    el.style.rotate=aci?aci+'deg':'';
  }
  function golge(i:number,x:number,y:number,w:number){
    koy(golgeler[i],'golge',x,y+w*.032,w*.062,.5,0,w);
  }
  // Ayak merkezleri kaynak hücrelerden. Kulak veya kanat açıldığında taban oynamaz.
  const taban={
    tut:[.514,.56,.625,.471,.496,.43,.481,.45,.461,.461,.46,.451],
    eksi:[.503,.443,.413,.406,.506,.525,.502,.521],
    file:[.514,.539,.541,.505,.584,.397,.492,.496],
    kus:[.531,.533,.51,.524,.56,.499,.464,.447,.535,.521,.532,.532,.515,.517,.504,.512],
  };
  function dost(el:HTMLImageElement,yer:Yer,grup:'eksi'|'tut'|'file',i:number){
    koy(el,grup+i,yer.x,yer.y,yer.boy,taban[grup][i-1]);
  }
  const bekle=['limon','ac2','leylek'];
  function temel(){
    const {dik,tel,L,kino:k,lokum:l,kale:g}=m;
    degis(fon,dik?'sahil-dik':tel?'sahil':'sahil-tablet');
    koy(kale,'kale',g.x,g.y,g.boy);
    koy(kino,'kino',k.x,k.y,k.boy);golge(0,k.x,k.y,k.boy*.43);
    koy(lokum,'lokum',l.x,l.y,l.boy);golge(1,l.x,l.y,l.boy*.65);
    koy(harf,'L',L.x,L.y,L.boy,0);golge(2,L.x+L.boy*.4,L.y,L.boy*.8);
    kelebek.hidden=true;
    m.ev.forEach((e,i)=>{
      koy(dugmeler[i],bekle[i],e.x,e.y,e.boy);
      golge(i+3,e.x,e.y,e.boy*[.92,.55,.32][i]);
    });
  }
  function hatirlat(){
    clearTimeout(ipucu);elSakla();
    if(durum!=='cek'||tut)return;
    ipucu=window.setTimeout(()=>{
      const r=harf.getBoundingClientRect();
      elGoster({nereden:nokta(r.right-r.height*.09,r.bottom-r.height*.14),
        nereye:nokta(r.right-r.height*.47,r.bottom-r.height*.14)});
    },2600);
  }
  function asama(d:Durum){
    durum=d;vakit=0;
    sahne.dataset.durum=d;sahne.dataset.ad=aktif();
    harf.disabled=d!=='cek';
    for(const [i,el] of dugmeler.entries()){
      el.disabled=d!=='sec';
      el.setAttribute('aria-label',adlar[i]+(iz.includes(adaylar[i])?', yeniden':''));
      el.classList.toggle('lt-aktif',d!=='sec'&&d!=='gol'&&i===secim);
      el.classList.remove('hat-parla');
    }
    harf.classList.remove('hat-parla');
    hatirlat();
  }
  const durdur=dokunDaveti(sahne,()=>durum==='cek'?[harf]:dugmeler.filter((_,i)=>!iz.includes(adaylar[i])),
    {ilk:700,ara:1450,dursun:()=>!!tut||(durum!=='cek'&&durum!=='sec')});
  function ayak(){
    const {L,ev}=m;
    const b=ev[secim].boy;
    if(secim===2)return {x:L.x+.615*L.boy,y:L.y-.285*L.boy};
    const yarim=b*(secim===0?.65:.4);
    return {x:Math.min(m.w-yarim-4,L.x+.812*L.boy+yarim),y:L.y};
  }
  // L'nin her bükülme çiziminde üst kenar farklı. Uyuyan kuşun tek ayağı
  // bu kenara basar, bırakma sırasında da ilk iki çizimde onunla gider.
  function tunet(n:number,x:number){
    if(secim!==2)return;
    const {L,ev}=m;
    const yer=[[.615,.285],[.62,.258],[.447,.22],[.573,.204]][n];
    koy(dugmeler[2],'leylek',x+yer[0]*L.boy,L.y-yer[1]*L.boy,ev[2].boy,.535);
    golgeler[5].hidden=true;
  }
  const bukul=(p:number)=>p<.09?0:p<.4?1:p<.71?3:2;
  function cek(p:number){
    const {L}=m;
    const n=bukul(p),id=n?'tek'+n:'L';
    const x=L.x-p*.052*L.boy;
    koy(harf,id,x,L.y,L.boy,0);tunet(n,x);
    golge(2,x+harf.offsetWidth/2,L.y,harf.offsetWidth);
  }
  function getir(t:number){
    const e=m.ev[secim],a=ayak(),p=yumusak(t/.67);
    const x=ara(e.x,a.x,p),y=ara(e.y,a.y,p)-yay(p)*m.h*.057;
    const i=kare(t);
    const id=p===1?bekle[secim]:secim===0?'sari'+[4,5,6,7,8,5,4,3][i%8]:
      secim===1?'ac'+[2,1,3,4,5,6,1,2][i%8]:'kus'+[1,2,3,4,3,2,1,2][i%8];
    koy(dugmeler[secim],id,x,y,e.boy,secim===2?.535:.5);
    golge(secim+3,x,ara(e.y,a.y,p),e.boy*[.86,.51,.25][secim]);
    if(secim===2&&p===1)golgeler[5].hidden=true;
  }
  function vur(t:number){
    const {L}=m;
    const sira=[bukul(guc),guc>=.4?1:0,5,6,7,8,6,5,10,1,0];
    const n=dizi(sira,t);
    const oran=[1,1,.99,1,.96,.965,.96,.925,.952,.77,.99][n];
    const sol=[0,0,-.04,-.024,0,-.02,-.111,-.15,-.078,0,0][n];
    const x=L.x+L.boy*(t<1/12?-guc*.052:sol);
    if(t<2/12)tunet(n,x);
    koy(harf,n?'tek'+n:'L',x,L.y,L.boy*oran,0);
    const en=gor(n?'tek'+n:'L').naturalWidth/gor(n?'tek'+n:'L').naturalHeight*oran*L.boy;
    golge(2,x+en*.5,L.y,en);
  }

  function limon(t:number){
    const {kino:k,lokum:l,h,ev}=m;
    const uzun=guc>=.5;
    const a=ayak(),b=ev[0].boy;
    const ucus=8/12,p=yumusak(t/ucus);
    const x=ara(a.x,uzun?l.x-.085*l.boy:k.x+.12*k.boy,p);
    const boy=ara(b,uzun?l.boy*.226:k.boy*.135,yumusak((t-.2)/(ucus-.2)));
    const sonY=uzun?l.y-.344*l.boy:k.y-.58*k.boy;
    const y=ara(a.y,sonY,p)-yay(p)*h*(uzun?.10+.085*guc:.155+guc*.09);
    const id=dizi([2,3,4,5,6,7,8,1],t);
    const el=dugmeler[0];
    if(t<ucus)koy(el,'sari'+id,x,y,boy*(id===2?.79:id===1?1.12:1));
    else el.hidden=true;
    if(t<ucus-4/12)return;
    const sn=t-(ucus-4/12);
    if(uzun){
      const n=dizi([1,2,3,4,5,6,7,8,8,9,10,11,12,11,12,11,10,9,10,11,12,11,10,9],sn);
      dost(lokum,l,'tut',n);
    }else{
      const n=dizi([1,2,3,4,5,6,7,8,7,8,7,6,5,6,7,8,7,6,5,1],sn);
      dost(kino,k,'eksi',n);
    }
  }
  function lale(t:number){
    const {lokum:l,ev,h,w}=m;
    const p=yumusak(t),a=ayak();
    const b=ara(ev[1].boy,Math.min(ev[1].boy,l.boy*.65),p);
    const bx=l.x-l.boy*.047,by=l.y-l.boy*.98;
    const x=ara(a.x,bx,p)+Math.sin(p*Math.PI*2)*w*(.037+guc*.049);
    const y=ara(a.y,by,p)-yay(p)*h*(.044+.078*guc);
    const i=dizi([2,1,3,4,5,9,6,7,10,11,8,12],t);
    koy(dugmeler[1],'ac'+i,x,y,b,.5,360*(p-1));
    if(t>=.84){
      const u=yumusak((t-.84)/1.26),kb=Math.min(b*.364,m.h*.094);
      const kanat=1+kare(t-.84)%8;
      koy(kelebek,'kele'+kanat,ara(w*.58,bx,u)+Math.sin(u*Math.PI*2)*w*.036,
        ara(h*.15,by-b*.645,u)-yay(u)*h*.046,kb);
    }
  }
  function leylek(t:number){
    const {w,h,kale:g,lokum:l,ev}=m;
    const a=ayak(),b=ev[2].boy;
    const ulas=yumusak(t/1.21);
    const don=yumusak((t-3.64)/1.24);
    const tasima=yumusak((t-1.21)/2.43);
    const havada=yay(tasima);
    const boy=ara(b,Math.min(b,h*(m.tel?.175:.19)),ulas-don);
    const direk=g.boy*(1-.21*havada);
    // Yükselirken pençe ile üst direğin konumu aynı noktadan gelir.
    const gx=g.x-w*(.097+.101*guc)*havada;
    const gy=g.y-Math.max(0,g.y-g.boy*.79-boy-h*.045)*havada;
    koy(kale,'kale',gx,gy,direk);
    const x=ara(a.x,gx,ulas-don)+Math.sin(ulas*Math.PI)*w*(guc-.52)*.105;
    const y=ara(a.y,gy-direk+boy*.02,ulas-don)-yay(ulas)*h*.049-yay(don)*h*.075;
    const kanat=[9,10,11,12,13,15,14,7,8,16];
    const i=t<8/12?1+Math.min(7,kare(t)):don>.61?Math.max(1,8-kare(t-4.36)):kanat[kare(t-8/12)%kanat.length];
    koy(dugmeler[2],'kus'+i,x,y,boy,taban.kus[i-1]);
    if(t>=2.99){
      const n=dizi([1,2,3,4,5,6,5,6,5,6,5,6,7,8,7,8],t-2.99);
      dost(lokum,l,'file',n);
    }
  }
  // Üç sıçrayışın sonuncusunda L direklerin arasına iner.
  function gol(t:number){
    const {L,kale:g,lokum:l}=m;
    const p=sinir(t/2.5),faz=(p*3)%1;
    const hedef=g.boy*.81;
    const boy=ara(L.boy,hedef,yumusak(p));
    // Lokum sağ direğe gider, L sol taraftan kaleye girer.
    const cikis=L.x+L.boy*(m.dik ? .315 : .405);
    const x=ara(cikis,g.x-g.boy*(m.dik||m.tel ? .47 : .51),yumusak(p));
    const taban=ara(L.y,g.y-g.boy*.031,yumusak(p));
    const i=p===1?0:[9,5,1,3,4,2,10,7,6,8][Math.floor(faz*10)];
    const olcek=i===9?.73:i===10?1.04:i===5?.92:1;
    koy(harf,i?'tek'+i:'L',x,taban-yay(faz)*boy*.19,boy*olcek);
    golge(2,x,taban,boy*(.8-.25*yay(faz)));
    const u=yumusak(t/(m.dik?.58:.93));
    const direk=Math.min(m.w-l.boy*.46,g.x+g.boy*.76);
    const zemin=ara(l.y,L.y,u);
    const yan={...l,x:ara(l.x,direk,u),y:zemin-yay(u)*l.boy*.15};
    golge(1,yan.x,zemin,l.boy*.64);
    if(t<2.5)dost(lokum,yan,'tut',[1,2,3,2,1,4,1,2][kare(t)%8]);
    else {
      const tepki=(t-2.5)%1.26;
      if(tepki<.29)dost(lokum,yan,'file',1);
      else if(tepki<.79)dost(lokum,yan,'tut',dizi([1,4,4,1,2,1],tepki-.29));
      else koy(lokum,'lokum',yan.x,yan.y,l.boy);
    }
  }
  function goster(){
    const t=vakit;
    if(durum==='gel')getir(t);
    if(durum==='cek'){getir(.67);cek(guc);}
    if(durum==='vur'){
      vur(t);
      if(t<2/12)return;
      golgeler[secim+3].hidden=true;
      const sn=t-2/12;
      if(secim===0)limon(sn);
      if(secim===1)lale(sn);
      if(secim===2)leylek(sn);
    }
    if(durum==='gol')gol(t);
  }
  function tamamla(){
    if(!iz.includes(aktif())){iz.push(aktif());sakla([...iz]);}
    temel();
    if(iz.length===3)asama('gol');
    else {asama('sec');ses.cal('kim');}
  }
  function ilerle(dt:number){
    const eski=vakit;
    vakit+=dt;
    const gec=(sn:number)=>eski<sn&&vakit>=sn;
    if(durum==='gel'&&vakit>=.67){
      asama('cek');ses.cal('basla');
    }else if(durum==='vur'){
      if(secim===0&&gec(guc>=.5?1.34:1.07))ses.cal('limon');
      if(secim===1&&gec(1.11))ses.cal('lale');
      if(secim===2){
        if(gec(.36))ses.cal('leylek');
        if(gec(1.45))ses.cal('kale');
      }
      if(vakit>=[2.86,3.15,5.1][secim])tamamla();
    }else if(durum==='gol'){
      if(gec(2.5))ses.cal('gol');
      if(gec(3.14))bitis=vakit+ses.cal('bitti')+.32;
      if(bitis&&vakit>=bitis){kapali=true;bitir();return;}
    }
    goster();
  }
  function dongu(simdi:number){
    if(kapali)return;
    const dt=Math.min(.08,(simdi-once)/1000);once=simdi;
    if(!document.hidden&&durum!=='sec'&&durum!=='cek')ilerle(dt);
    if(!kapali)raf=requestAnimationFrame(dongu);
  }
  dugmeler.forEach((el,i)=>el.onclick=()=>{
    if(durum!=='sec')return;
    secim=i;guc=0;asama('gel');goster();
  });
  function birak(){
    if(durum!=='cek')return;
    tut=undefined;
    sahne.dataset.guc=guc>=.5?'uzun':'kisa';
    asama('vur');
  }
  harf.onpointerdown=e=>{
    if(durum!=='cek'||!e.isPrimary||e.button!==0||tut)return;
    sesMotorunuAc();tut={id:e.pointerId,x:e.clientX};harf.setPointerCapture(e.pointerId);
    harf.classList.remove('hat-parla');hatirlat();
  };
  harf.onpointermove=e=>{
    if(tut?.id!==e.pointerId)return;
    guc=lGuc(tut.x-e.clientX,m.L.boy);cek(guc);
  };
  harf.onpointerup=e=>{
    if(tut?.id!==e.pointerId)return;
    const sol=tut.x-e.clientX;
    if(sol<Math.max(6,m.L.boy*.055)){
      tut=undefined;guc=0;cek(0);hatirlat();return;
    }
    guc=lGuc(sol,m.L.boy);birak();
  };
  harf.onpointercancel=harf.onlostpointercapture=e=>{
    if(tut?.id!==e.pointerId)return;
    tut=undefined;guc=0;cek(0);hatirlat();
  };
  harf.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();guc=sinir(guc+(e.key==='ArrowLeft'?.25:-.25));cek(guc);
    }
  };
  harf.onclick=e=>{if(e.detail===0&&!tut)birak();};
  const izle=new ResizeObserver(()=>{
    if(kapali||durum==='yukle')return;
    m=olc();temel();goster();hatirlat();
  });
  izle.observe(sahne);
  const yardimKapat=finalHazirla(alan,depo,ses.hazir,()=>{
    if(kapali)return;
    m=olc();temel();
    if(iz.length===3)asama('gol');
    else {asama('sec');ses.cal('kim');}
    once=performance.now();raf=requestAnimationFrame(dongu);
  },()=>durum==='sec'?'kim':durum==='cek'?'basla':undefined,ses.cal);
  return ()=>{
    yardimKapat();
    kapali=true;clearTimeout(ipucu);elSakla();izle.disconnect();
    cancelAnimationFrame(raf);durdur();ses.kapat();
  };
}
