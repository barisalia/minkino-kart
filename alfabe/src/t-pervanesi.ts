import { finalHazirla } from './final-yardim';
import './t-pervanesi.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { konusmaCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { dersSesSeviyesi } from './oyun-sesi';

// Çizim ve doğal yüksekliği birlikte seçilir. Ayaklar sepetin aynı kenarına basar.
const kanatAc = [
  ['kus-0',1.09],['kus-1',1.025],['kus-2',1.13],['kus-3',1.12],
  ['cirp-3',1.12],['cirp-2',1.13],['cirp-1',1.14],['cirp-0',1.15],
  ['kus-4',1.16],['puf-0',1.16],['kus-5',1.2],['puf-1',1.19],
  ['kus-6',1.19],['puf-2',1.18],['puf-3',1.17],['kus-7',1.18],
] as const;
const silkin = [15,11,12,13,10,9,8,7,6,5,4,3,2,1,0];
const kulakAc = [
  ['kulak-0',1.16],['acil-0',1.15],['kulak-1',1.13],['acil-1',1.11],
  ['acil-2',1.07],['kulak-2',1.08],['kulak-3',1],['acil-3',1],
  ['uc-0',1],['uc-1',1.03],['uc-2',1],['uc-3',1.03],['kulak-4',1.08],
  ['kulak-5',1.09],['kulak-6',1],['kon-0',1.02],['kon-1',1.08],
  ['kon-2',1.12],['kulak-7',1.14],['kon-3',1.16],
] as const;
const kafa = ['sek-0','sek-1','bas-0','bas-1','bas-2','sek-3','bas-3','sek-2'];
const pati = ['uzat-0','pati-0','uzat-1','pati-1','pati-2','pati-3','uzat-3','uzat-2'];
const yolcular=['tavsan','top','tavuk'] as const;
export type Yolcu=typeof yolcular[number];
type Durum='yukle'|'sec'|'bin'|'savur'|'olay'|'cek'|'in'|'silkin'|'don'|'final';
const resimler=import.meta.glob<string>('../../assets/alfabe/gecit/24/*.webp',{eager:true,query:'?url',import:'default'});
const sesler=import.meta.glob<string>('../../assets/alfabe/ses/gecit-24-*.mp3',{eager:true,query:'?url',import:'default'});
const sinir=(n:number)=>Math.max(0,Math.min(n,1));
const ara=(a:number,b:number,p:number)=>a+(b-a)*sinir(p);
const yay=(p:number)=>4*sinir(p)*(1-sinir(p));
const yumusak=(v:number)=>sinir(v)**2*(3-2*sinir(v));
export function tIziOku(kayit:unknown):Yolcu[]{
  return Array.isArray(kayit)?[...new Set(kayit.filter((x):x is Yolcu=>yolcular.includes(x)))]:[];
}
export function tHareket(dx:number,dy:number,kanat:number){
  if(Math.abs(dx)>=Math.max(24,kanat*.135)&&Math.abs(dx)>Math.abs(dy))return 'savur';
  if(dy>=Math.max(25,kanat*.14)&&dy>Math.abs(dx))return 'cek';
  return '';
}
export function tOlcu(w:number,h:number,ekran:number){
 const dik=w<h,tel=w>h*1.85
 const x=w*.5,alt=h*(dik?.611:tel?.669:.679)
 // Dik tablette top konduğunda yatay kol Kino'nun kulağına inmesin.
 const kanat=Math.min(w*.66,h*(dik?.38:tel?.595:.56))
 const ust=Math.max(48,h*(dik?.09:.087))
 const bas=h*(dik?.176:tel?.155:.117)
 const yuk=alt-(ust+kanat*.112+alt-bas-kanat*.226)
 const kino=[w*(dik?.165:.144),h*(dik?.654:.797),h*(dik?.322:tel?.538:.49)]
 const lokum=[w*(dik?.855:.856),h*(dik?.699:.824),kino[2]*.63]
 const boy=Math.max(ekran*.217,h*(dik?.216:tel?.256:.228))
 const ev:number[][]=[[w*(dik?.171:.306),h*.954,Math.max(boy,h*(dik?.274:.34))],[x,h*.968,boy],[w*(dik?.813:.69),h*.951,boy*1.04]]
 const sepet=kanat*(dik?.665:.605)
 return {w,h,x,dik,tel,alt,kanat,ust,bas,yuk,kino,lokum,boy,ev,sepet}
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
    if(cevap.ok)dosyalar.set(yol.split('gecit-24-')[1].split('.')[0],await ctx.decodeAudioData(await cevap.arrayBuffer()));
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


export function tPervanesiKur(alan:HTMLElement,onceki:Yolcu[]|undefined,sakla:(iz:Yolcu[])=>void,bitir:()=>void){
  const iz=tIziOku(onceki),ses=konusmalar();
  const sahne=document.createElement('div');
  sahne.className='tp';sahne.dataset.cilaYok='';
  alan.replaceChildren(sahne);
  const depo=new Map<string,HTMLImageElement>();
  for(const [yol,url] of Object.entries(resimler)){
    const im=new Image();im.src=url;depo.set(yol.split('/').pop()!.split('.')[0],im);
  }
  function resim(ad:string,etiket?:string){
    const im=new Image();im.alt='';im.draggable=false;
    const el=etiket?document.createElement('button'):im;
    if(el instanceof HTMLButtonElement){
      el.type='button';el.setAttribute('aria-label',etiket!);el.disabled=true;el.append(im);
    }
    el.className='tp-'+ad;el.hidden=true;sahne.append(el);
    return {el,im};
  }
  const fon=resim('fon'),golge=resim('golge'),tabanlar=yolcular.map(()=>resim('golge'));
  const govde=resim('govde','Gövdeyi aşağı çek'),ust=resim('kanat','Pervaneyi yana savur');
  const kino=resim('kino'),lokum=resim('lokum');
  const isimler=['Tavşan','Top','Tavuk'];
  const binen=yolcular.map((n,i)=>resim(n,isimler[i]));
  const sepet=resim('sepet'),tuy=resim('tuy');
  const olc=()=>tOlcu(sahne.clientWidth,sahne.clientHeight,innerHeight);
  let m=olc(),durum:Durum='yukle',yolcu:Yolcu='tavsan',bas=0,t=0,sure=0;
  let tur=0,ilk=0,sonSavur=-1,sozSonu=0,istek=0,kapali=false,ipucu=0;
  let tutus:{id:number;x:number;y:number}|undefined;
  function koy({el,im}:ReturnType<typeof resim>,ad:string,x:number,alt:number,boy:number,en?:number){
    const p=depo.get(ad)!;
    if(im.dataset.poz!==ad){im.src=p.src;im.dataset.poz=ad;}
    const w=en??boy*p.naturalWidth/p.naturalHeight;
    el.style.width=w+'px';el.style.height=boy+'px';
    el.style.left=Math.max(0,Math.min(m.w-w,x-w/2))+'px';
    el.style.top=Math.max(0,Math.min(m.h-boy,alt-boy))+'px';
    el.hidden=false;
  }
  const tus=(r:ReturnType<typeof resim>)=>r.el as HTMLButtonElement;
  function ipucuKes(){clearTimeout(ipucu);elSakla();}
  function hatirlat(){
    ipucuKes();
    if(durum!=='savur'&&durum!=='cek')return;
    ipucu=window.setTimeout(()=>{
      const yatay=durum==='savur',el=yatay?ust.el:govde.el;
      const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      elGoster({nereden:nokta(x-(yatay?r.width*.27:0),y),nereye:nokta(x+(yatay?r.width*.27:0),y+(yatay?0:r.height*.53))});
    },2800);
  }
  const durdur=dokunDaveti(sahne,'button:enabled',{ilk:700,ara:1650});
  function gec(d:Durum,s=0){
    durum=d;sure=s;t=0;bas=performance.now();sahne.dataset.durum=d;
    tus(ust).disabled=d!=='savur';tus(govde).disabled=d!=='cek';
    binen.forEach((r,i)=>{tus(r).disabled=d!=='sec'||iz.includes(yolcular[i]);});
    sahne.querySelectorAll('button:disabled').forEach(el=>el.classList.remove('hat-parla'));
    hatirlat();
  }
  function yukseklik(){
    if(durum!=='savur')return tur/3;
    return ara(ilk,tur/3,yumusak((t-sonSavur)/.38));
  }
  function savur(){
    if(durum!=='savur'||tur>=3)return;
    ilk=yukseklik();sonSavur=t;tur++;sahne.dataset.tur=String(tur);
    if(tur===1)sozSonu=t+ses.cal('yukari');
    // Üç hızlı savuruşta yolcunun sözü ve oyunculuğu birlikte başlasın.
    if(tur===3){ipucuKes();sure=Math.max(t+.52,sozSonu);tus(ust).disabled=true;}
    else hatirlat();
  }
  function indir(){if(durum==='cek')gec('in',.68);}
  function surukle(r:typeof ust,yon:'savur'|'cek',yap:()=>void){
    const btn=tus(r);
    btn.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||btn.disabled)return;
      e.preventDefault();ipucuKes();btn.setPointerCapture(e.pointerId);
      tutus={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    btn.onpointermove=btn.onpointerup=e=>{
      if(!tutus||e.pointerId!==tutus.id)return;
      if(tHareket(e.clientX-tutus.x,e.clientY-tutus.y,m.kanat)===yon){tutus=undefined;yap();}
      else if(e.type==='pointerup'){tutus=undefined;hatirlat();}
    };
    btn.onpointercancel=btn.onlostpointercapture=()=>{if(tutus){tutus=undefined;hatirlat();}};
    btn.onclick=e=>{if(e.detail===0&&!btn.disabled)yap();};
  }
  surukle(ust,'savur',savur);surukle(govde,'cek',indir);
  binen.forEach((r,i)=>tus(r).onclick=()=>{
    if(durum!=='sec'||iz.includes(yolcular[i]))return;
    yolcu=yolcular[i];tur=0;sonSavur=-1;
    sahne.dataset.yolcu=yolcu;sahne.dataset.tur='0';
    gec('bin',.61);ses.cal('basla');
  });
  function ciz(){
    const {h,w,alt,kanat,boy,dik}=m;
    const final=durum==='final',olay=durum==='olay',inis=durum==='in';
    const cikis=durum==='don',ustte=olay||durum==='cek',oyun=ustte||inis;
    const binis=durum==='bin'?yumusak(t/.61):cikis?1-yumusak(t/.64):1;
    const inme=inis?yumusak(t/.68):0;
    const yuk=final?yumusak((t-.66)/1.23):yukseklik()*(1-inme);
    const ucus=final||yuk>.01||durum==='savur'&&tur>0;
    const yan=olay&&yolcu==='tavsan'?yumusak((t-.08)/.56)-yumusak((t-1.42)/.54):0;
    const x=m.x-(dik?w*.064*yan:0);
    // Topun çapı kadar alan açmak için gövde, topun ağırlığıyla birlikte alçalır.
    const topUstte=oyun&&yolcu==='top';
    const esne=topUstte?(olay?yumusak((t-1.34)/.49):1-inme):0;
    // Dik kadrajda kamera yukarıyı izlerken yerdeki iki seyirci alt köşelerde kalır.
    const sonDonus=cikis&&iz.length===2;
    const kamera=dik?(final?1:sonDonus?yumusak(t/.64):0):0;
    const genis=final?yumusak(t/.42):0;
    const en=ara(m.sepet,boy*2.45,genis),derinlik=m.sepet*.155;
    const donuyor=ucus&&(!topUstte||esne<.5);
    const disk=kanat*(donuyor?.112:.226);
    const y=alt-m.yuk*yuk;
    const tepe=y-alt+m.bas+kanat*.226-disk+Math.max(0,boy+10-m.ust+kanat*.114)*esne;
    const bindi=y-derinlik*.68;
    const adim=(ilk:number,n=8)=>Math.max(0,Math.min(n-1,Math.floor((t-ilk)*12)));
    const kay=(ilk:number,s:number)=>yumusak((t-ilk)/s);
    const arka=dik?'dik-fon':'cayir2';
    koy(fon,arka,w*.5,h*(1+.3*kamera),h*(1+.3*kamera),w);
    const golgeEn=m.sepet*(.99-.29*yuk);
    koy(golge,'golge',m.x,alt+golgeEn*.034+h*.26*kamera,golgeEn*.079,golgeEn);
    koy(govde,'direk',x,y-derinlik*.52,y-derinlik*.52-tepe-disk+4,kanat*.216);
    koy(ust,donuyor?'iz':'kanat',x,tepe+disk,disk,kanat);
    koy(sepet,'sepet',x,y,derinlik,en);
    const [kx,ky,kb]=m.kino,[lx,ly,lb]=m.lokum;
    let k=ucus?'kino-yukari':'kino',l=ucus?'lokum-bak':'lokum',kh=kb,lh=lb;
    const sek=olay&&yolcu==='top';
    // Aynı temas anları (0,607 ve 1,270 sn), öncesinde yüklenme ve sonrasında gevşeme.
    const basIlk=.44-2/12,elIlk=1.02-2/12;
    if(sek&&t>=basIlk&&t<basIlk+kafa.length/12){
      const i=adim(basIlk);l=kafa[i];lh=lb*[1,.91,.86,1,1.055,1.03,1,.97][i];
    }
    if(sek&&t>=elIlk&&t<elIlk+pati.length/12){
      const i=adim(elIlk);k=pati[i];kh=kb*[1,.89,.94,.98,1,1.02,1,1][i];
    }
    const silk=durum==='silkin';
    if(silk)k='kino-yukari';
    koy(kino,k,kx,ky+h*.299*kamera,kh);koy(lokum,l,lx,ly+h*.254*kamera,lh);
    tuy.el.hidden=!silk;
    if(silk){
      const p=kay(.34,.93),s=boy*.32;
      // Tüyün sol alt ucu Kino'nun burnundaki siyah kontura değer.
      koy(tuy,'tuy',ara(x-boy*.27,kx+kb*.094+s*.55,p)+boy*.08*Math.sin(4*Math.PI*p),
        ara(bindi-boy*.8,ky-kb*.75,p)-h*.17*yay(p),s);
    }
    yolcular.forEach((n,i)=>{
      const [fx,fy,fh]=m.ev[i],im=binen[i],g=tabanlar[i];
      if(!final&&iz.includes(n)){im.el.hidden=g.el.hidden=true;return;}
      const secili=n===yolcu&&durum!=='sec';
      let a=fx,b=fy,s=fh,poz:string=n;
      if(final||secili){
        const p=final?yumusak((t-.08*i)/.48):binis;
        const koltuk=x+(final?[-.854,-.109,.802][i]*boy:0);
        const yukseklik=n==='top'?boy:n==='tavuk'?boy*1.09:boy*1.16;
        a=ara(fx,koltuk,p);
        b=ara(fy,bindi,p)-yay(p)*h*.074;
        s=ara(fh,yukseklik,p);
        if(p>.45&&n!=='top')poz=n+'-bin';
        if(!final&&n==='tavuk'&&(oyun||silk)){
          const i=silk?silkin[adim(0,silkin.length)]:olay?adim(.2,kanatAc.length):kanatAc.length-1;
          if(!silk||t<silkin.length/12){
            const [ad,oran]=kanatAc[i];poz=ad;s=boy*oran;
          }
        }
        if(!final&&olay&&n==='tavsan'){
          // Kulaklar tepeye paralel açılır, dönüşte aynı oturuşa geçer.
          const [ad,oran]=kulakAc[adim(.16,kulakAc.length)];
          if(t<1.96){poz=ad;s=boy*oran;}
          const hedef=Math.min(w-boy*.73-6,x+kanat*.112+boy*.74+8);
          a=ara(x,hedef,yan);
          b=ara(bindi,tepe+disk+boy*1.17+h*.023,yan);
        }
        if(!final&&n==='top'&&topUstte){
          // Baş ve pati temasları 12 kare/sn çizim döngüsünün içine oturur.
          const basX=Math.min(lx-lb*.015,w-boy*.5-10),basY=ly-lb*1.055+6;
          const elX=kx+kb*.235,elY=ky-kb*.971+5;
          const nokta=(x0:number,y0:number,x1:number,y1:number,p:number,hiz:number)=>{
            a=ara(x0,x1,p);b=Math.max(s+5,ara(y0,y1,p)-yay(p)*hiz);
          };
          if(inis) nokta(x,tepe+3,x,bindi,inme,0);
          else if(!olay||t>=1.84){a=x;b=tepe+3;}
          else if(t<.68) nokta(x,bindi,basX,basY,kay(.04,.575),h*.145);
          else if(t<1.345) nokta(basX,basY,elX,elY,kay(.68,.596),h*.075);
          else nokta(elX,elY,x,tepe+3,kay(1.345,.495),h*.042);
        }
      }
      const yerde=Math.abs(b-fy)<1&&Math.abs(a-fx)<1;
      g.el.hidden=!yerde;
      if(yerde){
        const gw=fh*[.45,.84,.62][i];
        koy(g,'golge',fx,fy+gw*.035,gw*.08,gw);
      }
      koy(im,poz,a,b,s);
      if(dik&&sonDonus&&t>.46)im.el.style.opacity=String(sinir((.64-t)/.18));
      else im.el.style.opacity=final&&dik?String(yumusak((t-.21)/.25)):'';
    });
  }
  function tamamla(){
    switch(durum){
      case 'bin':gec('savur');break;
      case 'savur':gec('olay',Math.max(2.22,ses.cal(yolcu)+.12));break;
      case 'olay':gec('cek');ses.cal('in');break;
      case 'in':tur=0;if(yolcu==='tavuk')gec('silkin',1.93);else gec('don',.64);break;
      case 'silkin':gec('don',.64);break;
      case 'don':
        iz.push(yolcu);sakla([...iz]);
        if(iz.length===3)gec('final',Math.max(3.15,ses.cal('bitti')+.85));
        else {gec('sec');ses.cal('bin');}
        break;
      case 'final':bitir();break;
    }
  }
  function ak(simdi:number){
    if(kapali)return;
    if(document.hidden){istek=requestAnimationFrame(ak);return;}
    t=Math.max(0,(simdi-bas)/1000);
    if(sure&&t>=sure)tamamla();
    if(kapali)return;
    ciz();istek=requestAnimationFrame(ak);
  }
  const gozlem=new ResizeObserver(()=>{m=olc();if(durum!=='yukle'){ciz();hatirlat();}});
  gozlem.observe(sahne);
  sahne.oncontextmenu=e=>e.preventDefault();
  const yardimKapat=finalHazirla(alan,depo,ses.hazir,()=>{
    if(kapali)return;
    m=olc();
    if(iz.length===3)gec('final',Math.max(3.15,ses.cal('bitti')+.85));
    else {gec('sec');ses.cal('bin');}
    ciz();istek=requestAnimationFrame(ak);
  },()=>durum==='sec'?'bin':durum==='savur'?'basla':durum==='cek'?'in':undefined,ses.cal,ms=>{bas+=ms;});
  return ()=>{
    yardimKapat();kapali=true;cancelAnimationFrame(istek);ipucuKes();durdur();gozlem.disconnect();ses.kapat();};
}
