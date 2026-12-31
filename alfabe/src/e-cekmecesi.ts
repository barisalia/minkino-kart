import { finalHazirla } from './final-yardim';
import './e-cekmecesi.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { konusmaCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { dersSesSeviyesi } from './oyun-sesi';
import { elGoster, elSakla, nokta } from './ipucu-eli';

const kollar = ['elma','eldiven','esek'] as const;
export type Cekmece = typeof kollar[number];
type Olay = 'tik'|'kirt'|'bekle'|'yakala'|'cak'|'gidik';
type Durum = 'yukle'|'sec'|'cek'|'yay'|'cikti'|Olay|'final';
const resimler = import.meta.glob<string>('../../assets/alfabe/gecit/06/*.webp',{eager:true,query:'?url',import:'default'});
const sesler = import.meta.glob<string>('../../assets/alfabe/ses/gecit-06-*.mp3',{eager:true,query:'?url',import:'default'});
const sinir = (t:number)=>Math.max(0,Math.min(1,t));
const yumusak = (t:number)=>sinir(t)**2*(3-2*sinir(t));
// Her dizi soldan sağa 12 ayrı poz/sn. Çizim numarası ve temas zamanı birbirinden bağımsız.
const selam = [
  'salla-0','selam-0','salla-1','salla-2','selam-1','salla-3',
  'tut-7','selam-2','salla-4','kap-2','tut-4','kap-3',
  'kap-1','tut-3','kap-0','tut-0','tut-1','tut-2',
  'salla-5','selam-3','salla-6','salla-7','tut-5','tut-6',
];
const cak = ['kap-0','tut-0','salla-0','salla-1','salla-2','salla-3','salla-4','selam-2','salla-5','salla-6','salla-7','selam-3'];
const yakala = ['tut-0','kap-0','tut-1','tut-2','kap-1','tut-3','tut-4','kap-2','tut-5','tut-6','kap-3','tut-7'];
const kahkaha = ['gul-0','gul-1','gul-2','gul-3','gul-4','kikir-1','kikir-2','gul-5','gul-6','kikir-0','gul-7','kikir-3'];
const cigne = ['ye-4','lokma-1','ye-5','lokma-2','ye-6','ye-7','lokma-3'];
const sicrama = ['ye-0','lokma-0','ye-1','uzan-0','uzan-1','uzan-2','uzan-3',...cigne];
const oturarak = ['ye-0','lokma-0','ye-1','ye-2','ye-3',...cigne];
const ara = (a:number,b:number,t:number)=>a+(b-a)*sinir(t);
const yay = (t:number)=>4*sinir(t)*(1-sinir(t));

export function eIziOku(kayit:unknown):Cekmece[] {
  return Array.isArray(kayit)?[...new Set(kayit.filter((k):k is Cekmece=>kollar.includes(k)))]:[];
}

export function karsilasma(acik:readonly Cekmece[], yeni:Cekmece):Olay {
  if(yeni==='elma')return acik.includes('esek')?'kirt':'tik';
  if(yeni==='esek')return acik.includes('elma')?'kirt':'bekle';
  return acik.includes('esek')?'gidik':acik.includes('elma')?'yakala':'cak';
}

export function eOlcu(w:number,h:number,ekran:number) {
  const dik=w<h,tel=w/h>1.8;
  const x=w*(dik?.365:tel?.428:.41), alt=h*(dik?.736:.89);
  const boy=h*(dik?.68:.82),kol=boy*(dik?.202:.228);
  const uc=w*(dik?.888:tel?.699:.748), orta=w*(dik?.66:tel?.61:.63);
  const y=[alt-boy+kol/2,alt-boy/2,alt-kol/2];
  const yol=[uc,orta,uc].map(u=>u-kol*.49-x);
  const kx=w*(dik?.163:tel?.29:.222),ky=h*(dik?.963:.912),kb=h*(dik?.282:tel?.54:.473);
  const lx=w*(dik?.854:tel?.796:.866),ly=h*(dik?.975:.912),lb=Math.max(ekran*.208,h*(dik?.227:.302));
  const b=Math.max(ekran*.212,h*.232);
  const esekBoy=Math.min(b*1.4,(w-orta-10)/.7);
  const oturus=Math.max(uc-esekBoy*.19,orta+esekBoy*.35+5);
  // En geniş selam pozu için üst kolun sağında yer aç. Harfin ölçüsü sabit.
  const sola=Math.max(0,Math.min(x-boy*.125-4,uc+b*.96+16-w));
  const selamX=uc-sola+b*.48+8;
  return {w,h,dik,tel,x,alt,boy,kol,uc,orta,y,yol,kx,ky,kb,lx,ly,lb,b,esekBoy,oturus,sola,selamX};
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
    if(cevap.ok)dosyalar.set(yol.split('gecit-06-')[1].split('.')[0],await ctx.decodeAudioData(await cevap.arrayBuffer()));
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

export function eCekmecesiKur(alan:HTMLElement,onceki:Cekmece[]|undefined,sakla:(iz:Cekmece[])=>void,bitir:()=>void){
  const acik=eIziOku(onceki),ses=konusmalar();
  const sahne=document.createElement('div');
  sahne.className='ec';sahne.dataset.cilaYok='';
  const depo=new Map<string,HTMLImageElement>();
  for(const [yol,url] of Object.entries(resimler)){
    const im=new Image();im.src=url;depo.set(yol.split('/').pop()!.split('.')[0],im);
  }
  function resim(sinif:string,ebeveyn:HTMLElement=sahne){
    const im=new Image();im.alt='';im.draggable=false;im.className='ec-'+sinif;
    ebeveyn.append(im);return im;
  }
  const fon=resim('fon'),harf=document.createElement('div');
  harf.className='ec-harf';sahne.append(harf);
  const gizli=resim('ipucu',harf);
  const raylar=kollar.map(()=>{
    const kutu=document.createElement('div');kutu.className='ec-ray';harf.append(kutu);
    const kol=resim('kol',kutu);kol.src=depo.get('kol')!.src;
    return kutu;
  });
  const direk=resim('dikme',harf);
  const tuslar=kollar.map((ad,i)=>{
    const tus=document.createElement('button');tus.type='button';tus.dataset.ad=ad;
    tus.className='ec-kulp';tus.setAttribute('aria-label',['Üst çekmece','Orta çekmece','Alt çekmece'][i]);
    resim('top',tus).src=depo.get('kulp')!.src;harf.append(tus);return tus;
  });
  const kino=resim('kino'),lokum=resim('lokum'),esek=resim('esek'),eldiven=resim('eldiven'),elma=resim('elma');
  alan.replaceChildren(sahne);
  const olc=()=>eOlcu(sahne.clientWidth,sahne.clientHeight,innerHeight);
  let m=olc(),durum:Durum='yukle',secim=0,t=0,sure=0,bas=0,istek=0,ipucu=0,ipucuNo=0;
  let tutus:{id:number;x:number}|undefined,oran=0,kapali=false;
  const aktif=()=>kollar[secim];
  function yerlestir(el:HTMLElement,x:number,y:number,w:number,h:number){
    el.style.left=x+'px';el.style.top=y+'px';el.style.width=w+'px';el.style.height=h+'px';
  }
  function koy(im:HTMLImageElement,ad:string,x:number,y:number,h:number){
    const p=depo.get(ad)!;
    if(im.dataset.poz!==ad){im.src=p.src;im.dataset.poz=ad;}
    const w=h*p.naturalWidth/p.naturalHeight;
    yerlestir(im,Math.min(m.w-w,Math.max(0,x-w/2)),Math.max(0,y-h),w,h);
    im.hidden=false;
  }
  function kur(){
    fon.src=depo.get('oda-'+(m.dik?'dik':m.tel?'telefon':'tablet'))!.src;
    koy(direk,'dikme',m.x,m.alt,m.boy);
    for(const ray of raylar)ray.style.height=m.kol+'px';
  }
  function davetiKes(){clearTimeout(ipucu);elSakla();}
  function hatirlat(){
    davetiKes();
    if(durum!=='sec')return;
    ipucu=window.setTimeout(()=>{
      const kalan=tuslar.filter(tus=>!tus.disabled);
      const tus=kalan[ipucuNo++%kalan.length];
      if(!tus)return;
      const i=tuslar.indexOf(tus),r=sahne.getBoundingClientRect();
      elGoster({nereden:tus,nereye:nokta(r.left+m.x+m.yol[i],r.top+m.y[i])});
    },3900);
  }
  const davetKes=dokunDaveti(sahne,()=>tuslar.filter(tus=>!tus.disabled),
    {ilk:850,ara:1780,dursun:()=>durum!=='sec',ses:()=>{if(t>3)hatirlat();}});
  function gec(yeni:Durum,saniye=0){
    durum=yeni;sahne.dataset.durum=yeni;bas=performance.now();t=0;sure=saniye;
    tuslar.forEach((el,i)=>{el.disabled=acik.includes(kollar[i])||!(yeni==='sec'||(yeni==='cek'&&i===secim));});
    hatirlat();
  }
  // Çekmece rayı dikmenin arkasında kesilir. Kulpla sağ uç aynı yolu izler.
  function dolap(ziplama:number){
    const {x,y,kol,yol}=m;
    harf.style.transform='translateY('+(-ziplama)+'px)';
    for(let i=0;i<3;i++){
      const p=acik.includes(kollar[i])?1:i!==secim?0:durum==='cek'?oran:
        durum==='yay'?oran*Math.pow(1-sinir(t/.245),2)+.045*yay((t-.245)/.21):durum==='sec'?0:ara(oran,1,t/.16);
      const c=x+p*yol[i],cap=kol*.59,hedef=Math.max(cap,48);
      yerlestir(raylar[i],x,y[i]-kol/2,c-x+kol*.49,kol);
      yerlestir(tuslar[i],c-hedef/2,y[i]-hedef/2,hedef,hedef);
      tuslar[i].firstElementChild!.setAttribute('width',String(Math.round(cap)));
    }
    gizli.hidden=true;
    if(durum!=='sec'&&durum!=='yay')return;
    const i=durum==='yay'?secim:[2,1,0].filter(j=>!acik.includes(kollar[j]))[Math.floor(t/3.8)%(3-acik.length)];
    const f=durum==='yay'?t/.57:(t%3.8-1.05)/.95;
    if(f<=0||f>=1)return;
    const h=kol*.89;
    koy(gizli,kollar[i],x+m.boy*.071+h*(i===2?.38:.29)*yay(f),y[i]+h*.34,h);
  }
  // Etkileşimler bitince kalan nesnelerin yeri yalnız açılmış çekmecelerin sırasına bağlı.
  function sahnele(){
    const {w,h,b,dik,uc,alt,kol,kx,ky,kb,lx,ly,lb}=m;
    const final=durum==='final',yerles=final?yumusak(t/.64):0;
    const zip=final?h*.045*yay((t-1.13)/.56):0;
    const sola=m.sola*yerles,taban=alt-zip;
    dolap(zip);
    if(sola)harf.style.transform+=' translateX('+(-sola)+'px)';
    const es=acik.includes('esek'),el=acik.includes('elma'),ev=acik.includes('eldiven');
    const yakalandi=el&&ev&&acik.indexOf('elma')<acik.indexOf('eldiven');
    const cikis=durum==='cikti',oynuyor=cikis||['tik','cak','bekle','yakala','kirt','gidik'].includes(durum);
    const yeni=(k:Cekmece)=>oynuyor&&aktif()===k;
    const poz=(offset=0)=>Math.min(7,Math.max(0,Math.floor((t-offset)*12)));
    const kare=(ilk:number,n:number)=>Math.min(n-1,Math.max(0,Math.floor((t-ilk)*12)));
    const atla=(offset:number,s:number)=>yumusak((t-offset)/s);
    const ust=taban-m.boy;
    let k='kino',l='lokum-01',d=es&&!el?'ye-3':'esek',e='eldiven';
    let kb1=kb,lb1=lb,db=m.esekBoy,eb=b;
    // Pozlardaki ince saydam alt kenarı telafi et. Zıplarken de aynı temas korunur.
    const yerX=m.oturus,yerY=alt-kol+Math.max(2,db*.018);
    const parkX=w*(dik?.49:.866),parkY=h*(dik?.971:.537);
    let dx=yerX-sola,dy=yerY-zip,ex=parkX,ey=parkY;
    let ax=kx,ay=ky-kb+kb*.017,ab=b*.72;
    let elmaVar=el&&!es;
    if(yakalandi&&!es){
      ax=w*(dik?.817:.866);ay=h*.537-eb*.92;
      const inis=yeni('esek')?(cikis?yumusak((t-.03)/.5):1):0;
      ex=ara(ax,parkX,inis);ey=ara(h*.537,parkY,inis);
      if(dik&&yeni('esek')&&cikis)ay-=h*.111*yay(t/1.41);
    }
    if(cikis){
      const i=secim,p=atla(.11,.55),c=uc-(i===1?uc-m.orta:0);
      const u=m.y[i];
      if(i===0){
        elmaVar=true;ax=ara(c,uc-.08*w,p);ay=ara(u+b*.35,h*.31,p)-yay(p)*h*.038;
      }else if(i===1){
        if(t<.78)e=selam[kare(.11,8)];
        ex=ara(c,ex,p);ey=ara(u+b*.5,ey,p)-yay(p)*h*.063;
      }else{
        dx=ara(c,yerX,p);dy=ara(alt,yerY,p)-yay(p)*h*.07;
        d=['ye-0','lokma-0','ye-1','bekle-0','bekle-1','ye-2','lokma-3','ye-0'][poz(.11)];
      }
    }
    if(durum==='tik'){
      const p=atla(.16,.78),i=poz(.94-4/12);
      elmaVar=true;k='tik-'+i;
      kb1=kb*([1,1,.984,.953,.931,.972,.99,1][i]);
      ax=ara(uc-.08*w,kx,p);ay=ara(h*.31,ky-kb1+kb*.017,p)-h*.09*yay(p);
      if(t>1.61)k='kino';
    }
    if(durum==='bekle') {
      const i=poz(.15);
      d=i<4?'ye-'+i:'bekle-'+(i-4);
      dx+=b*.03*yay(t/.86);
    }
    if(durum==='cak'){
      const i=poz(.28),p=atla(.15,.47)-atla(.64,.56);
      l='cak-'+i;e=cak[kare(.28-2/12,cak.length)];
      ex=ara(ex,lx-lb*.396-b*.278,p);ey=ara(ey,ly-lb*.646+b*.445,p);
      if(i===5)lb1=lb*1.045;
      if(t>1.18){l='lokum-01';e='eldiven';}
    }
    if(durum==='yakala'){
      const p=atla(.1,.87),i=kare(.62-2/12,yakala.length);
      e=yakala[i];eb=Math.max(innerHeight*.204,b*[1,1,1,1,1,1,.799,.835,.899,.948,.96,1][i]);
      ex=ara(ex,w*(dik?.817:.866),p)-yay(p)*w*.058;
      ey=ara(ey,h*.537,p)+yay(p)*h*.077;
      ax=ara(kx,ex,p);
      ay=ara(ky-kb+kb*.017,ey-eb*.92,p)-h*.2*yay(p);
    }
    if(durum==='gidik'){
      const i=kare(.58,kahkaha.length),p=atla(.14,.51)-atla(1.08,.56);
      e=selam[kare(.33,15)];d=kahkaha[i];
      const im=depo.get(d)!,enBoy=im.naturalWidth/im.naturalHeight;
      db=Math.min(m.esekBoy*[1,1,.98,.89,1.025,.99,.94,.97,.88,.96,1,.98][i],(w-m.orta-10)/enBoy);
      dx=Math.max(dx,m.orta+db*enBoy/2+5);
      dy-=yay((t-.77)/.39)*h*.061;
      // Kulağa eldivenin bileği değsin, iki yüz de görünsün.
      ex=ara(ex,dx+db*.46,p);ey=ara(ey,dy-db*(dik?.76:.72),p);
      if(t>1.64)e='eldiven';
    }
    if(durum==='kirt'){
      // Eldiven elmayı tutmadıysa eşek Kino'nun yanına sıçrayıp
      // ısırır. Lokma anı iki yolda da ilk saniyenin sonu.
      if(!es&&!yakalandi){
        const adim=kare(.5,sicrama.length);
        d=sicrama[adim];
        const gezi=t<1?Math.sin(atla(.703,.297)*Math.PI/2):Math.cos(atla(1,.31)*Math.PI/2);
        dx=ara(yerX,kx+kb*.11+db*.322,gezi);
        dy=Math.max(db+3,ara(yerY,ay-db*.012,gezi)-h*.055*yay(gezi));
        elmaVar=adim<6;
        const kap=atla(.79,.123);
        ax=ara(kx,dx-db*.32,kap);
        ay=ara(ay,dy-db*.36,kap);
        ab*=1-.66*kap;
      }else{
        const i=kare(1-5/12,oturarak.length),p=atla(.14,.86);
        d=oturarak[i];elmaVar=i<5;
        ax=ara(es?uc-.08*w:ax,dx-db*.16,p);
        ay=ara(es?h*.31:ay,dy-db*.30,p)-h*.105*yay(p);
        ab*=1-.67*atla(.78,.22);
      }
      if(t>2.11)d='esek';
    }
    if(final){
      ex=ara(ex,m.selamX,yerles);
      ey=ara(ey,Math.max(eb+5,ust+(kol+eb)/2),yerles);
      if(t>.65&&t<2.65)e=selam[kare(.65,selam.length)];
    }
    koy(kino,k,kx,ky,kb1);
    koy(lokum,l,lx,ly,lb1);
    esek.style.zIndex=durum==='gidik'||final?'1':'';
    if(es||yeni('esek'))koy(esek,d,dx,dy,db);else esek.hidden=true;
    if(ev||yeni('eldiven'))koy(eldiven,e,ex,ey,eb);else eldiven.hidden=true;
    if(elmaVar)koy(elma,'elma',ax,ay,ab);else elma.hidden=true;
    elma.style.transform=durum==='tik'?'rotate('+(-360*atla(.16,.78))+'deg)':'';
  }
  function finalBaslat(){gec('final',Math.max(3.95,ses.cal('bitti')+.46));}
  function akis(simdi:number){
    if(kapali)return;
    if(document.hidden){istek=requestAnimationFrame(akis);return;}
    t=Math.max(0,(simdi-bas)/1000);
    if(sure&&t>=sure){
      if(durum==='final'){bitir();return;}
      if(durum==='yay')gec('sec');
      else if(durum==='cikti'){
        const olay=karsilasma(acik,aktif());
        gec(olay,olay==='kirt'?3.13:olay==='gidik'?2.85:olay==='tik'?2.75:1.82);
      }else{
        acik.push(aktif());sakla([...acik]);
        if(acik.length===3)finalBaslat();else gec('sec');
      }
    }
    const anlat=durum==='tik'?.94:durum==='gidik'?.82:durum==='kirt'?1:0;
    if(anlat&&t>=anlat&&!soylendi){
      soylendi=true;sure=Math.max(sure,t+ses.cal(durum)+.32);
    }
    if(durum!=='sec'||t<.1||t%3.8>=1&&t%3.8<=2.08||!gizli.hidden)sahnele();
    istek=requestAnimationFrame(akis);
  }
  let soylendi=false;
  function ac(){
    soylendi=false;
    gec('cikti',Math.max(1.41,ses.cal(aktif())+.21));
  }
  function hareket(e:PointerEvent){
    if(!tutus||e.pointerId!==tutus.id)return;
    oran=sinir((e.clientX-tutus.x)/m.yol[secim]);
    dolap(0);
  }
  function birak(e:PointerEvent){
    if(!tutus||e.pointerId!==tutus.id)return;
    if(e.type==='pointerup')hareket(e);
    tutus=undefined;
    if(e.type==='pointerup'&&oran>=.65)ac();else gec('yay',.62);
  }
  tuslar.forEach((tus,i)=>{
    tus.onpointerdown=e=>{
      if(durum!=='sec'||!e.isPrimary||e.button!==0||acik.includes(kollar[i]))return;
      e.preventDefault();secim=i;oran=0;tutus={id:e.pointerId,x:e.clientX};
      tus.setPointerCapture(e.pointerId);gec('cek');
    };
    tus.onpointermove=hareket;
    tus.onpointercancel=tus.onpointerup=tus.onlostpointercapture=birak;
    tus.onclick=e=>{
      if(!e.detail&&durum==='sec'&&!acik.includes(kollar[i])){secim=i;oran=0;ac();}
    };
  });
  sahne.oncontextmenu=e=>e.preventDefault();
  const gozlem=new ResizeObserver(()=>{
    if(durum==='yukle'||kapali)return;
    m=olc();kur();sahnele();hatirlat();
  });
  gozlem.observe(sahne);
  const yardimKapat=finalHazirla(alan,depo,ses.hazir,()=>{
    if(kapali)return;
    m=olc();kur();
    if(acik.length===3)finalBaslat();else{gec('sec');ses.cal('basla');}
    sahnele();istek=requestAnimationFrame(akis);
  },()=>durum==='sec'?'basla':undefined,ses.cal,ms=>{bas+=ms;});
  return ()=>{
    yardimKapat();
    kapali=true;cancelAnimationFrame(istek);davetiKes();davetKes();gozlem.disconnect();ses.kapat();
  };
}
