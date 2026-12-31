import { finalHazirla } from './final-yardim';
import './i-noktasi.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { efektCikisi, konusmaCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { dersSesSeviyesi } from './oyun-sesi';
import hik from '../../assets/doktor/klinik/ses/kl-hik.mp3?url';
import boing from '../../assets/alfabe/resimde-bul-3/efekt/boing.mp3?url';
import tik from '../../assets/alfabe/resimde-bul-3/efekt/tik.mp3?url';
import pop from '../../assets/doktor/cingirak/ses/c-pop.mp3?url';

const adaylar = ['inek','incir','ip'] as const;
export type Aday = typeof adaylar[number];
type Parca = Aday | 'nokta';
type Asama = 'yukle'|'sec'|'don'|'otur'|'oyna'|'hik'|'nokta'|'final';
type Yer = { x:number; y:number; boy:number };
const resimler = import.meta.glob<string>('../../assets/alfabe/gecit/12/*.webp',{eager:true,query:'?url',import:'default'});
const sesler = import.meta.glob<string>('../../assets/alfabe/ses/gecit-12-*.mp3',{eager:true,query:'?url',import:'default'});
const sinir=(x:number)=>Math.min(1,Math.max(0,x));
const yumusak=(x:number)=>sinir(x)**2*(3-2*sinir(x));
const ara=(a:number,b:number,t:number)=>a+(b-a)*sinir(t);
const yay=(t:number)=>4*sinir(t)*(1-sinir(t));
const kare=(t:number,n=8)=>Math.min(n-1,Math.max(0,Math.floor(t*12)));

// Her çizimin boyu kendi basışına göre. Oturma, sıkışma ve uçuş aynı ölçüye gerilmez.
const sicra = [
  ['inek-1',1.04],['agir-0',1],['agir-1',1],['inek-3',1],['agir-2',1],['agir-3',.96],
  ['inek-4',.9],['firla-0',.95],['firla-1',.97],['inek-5',1.04],['firla-2',1],
  ['inek-6',1],['firla-3',1.05],['inek-1',1.04],['agir-0',1],['hika-0',.98],
  ['inek-7',.89],['inek-8',.97],['inek-9',1],['inek-10',1.043],['cigne-2',1],
  ['cigne-1',1],['cigne-0',1],['cigne-3',1],['inek-11',1],
] as const;
const hickir = [
  ['inek-8',.97],['inek-9',1],['inek-10',1.043],['cigne-1',1],['hika-0',.98],
  ['hika-1',.91],['inek-13',1.04],['hika-2',1.05],['hika-3',1],['inek-14',1],
] as const;
// Boy ve ip ucunun avuç içindeki göreli koordinatları, çizimle birlikte değişir.
const ipCek = [
  ['lok-0',1,.361,.46],['lok-1',1,.34,.59],['lok-2',1,.311,.5],
  ['lok-3',.924,.316,.46],['asgi-1',.91,.38,.49],['lok-4',.973,.335,.50],
  ['asgi-0',.98,.301,.625],['lok-5',.938,.265,.51],['asgi-2',.964,.15,.516],
  ['asgi-3',.94,.19,.52],['lok-6',.895,.13,.52],['lok-7',1,.23,.56],
] as const;

export function iIziOku(iz:unknown):Aday[]{
  return Array.isArray(iz)?[...new Set(iz.filter((a):a is Aday=>adaylar.includes(a)))]:[];
}

// y, nesnenin bastığı çizgidir. İneğin ölçüsü sahneye değil tüm ekrana bağlı.
export function iOlcu(w:number,h:number,ekran:number){
  const dik=w<h, tel=w/h>1.85, x=w/2;
  const inekBoy=Math.max(ekran*.26,h*(dik?.269:.303));
  const taban=h*(dik?.72:.713);
  const boy=Math.min(h*.401,taban-inekBoy-9);
  const en=boy*270/835, tepe=taban-boy+en*.048;
  const yer=(a:number,b:number,c:number):Yer=>({x:w*a,y:h*b,boy:h*c});
  const kino=dik?yer(.183,.624,.288):tel?yer(.30,.60,.428):yer(.227,.702,.405);
  const lokum=dik?yer(.83,.656,.24):tel?yer(.642,.637,.35):yer(.836,.764,.33);
  const ev:Record<Parca,Yer>={
    inek:{x:w*(dik?.224:tel?.297:.365),y:h*.959,boy:inekBoy},
    incir:yer(dik?.548:.527,.956,.194),
    ip:yer(dik?.84:tel?.696:.753,.944,dik?.11:.163),
    nokta:{x,y:h*.94,boy:en}
  };
  return {w,h,dik,tel,x,taban,boy,en,tepe,kino,lokum,ev};
}
export function iYakin(x:number,y:number,m:ReturnType<typeof iOlcu>){
  const r=Math.max(35,m.en*.91);
  return Math.hypot(x-m.x,y-m.tepe)<=r;
}

function sesKur(){
  const ctx=sesMotorunuAc(), klipler=new Map<string,AudioBuffer>();
  const etkin=new Set<AudioBufferSourceNode>(), istek=new AbortController();
  const urls={hik,boing,tik,pop,...Object.fromEntries(Object.entries(sesler).map(([id,url])=>[id.split('gecit-12-')[1].split('.')[0],url]))};
  let son=0;
  const zaman=window.setTimeout(()=>istek.abort(),7500);
  const hazir=Promise.allSettled(Object.entries(urls).map(async ([id,url])=>{
    if(!ctx)return;
    const yanit=await fetch(url,{signal:istek.signal});
    if(yanit.ok)klipler.set(id,await ctx.decodeAudioData(await yanit.arrayBuffer()));
  })).finally(()=>clearTimeout(zaman));
  function cal(ad:string,efekt=false){
    const cikis=efekt?efektCikisi():konusmaCikisi(), klip=klipler.get(ad);
    if(!ctx||!cikis||!klip)return 0;
    const s=ctx.createBufferSource(),g=ctx.createGain();
    const bas=efekt?ctx.currentTime:Math.max(ctx.currentTime,son);
    s.buffer=klip;
    g.gain.value=dersSesSeviyesi(efekt?'efekt':'konusma')>0?(efekt?.55:.86):0;
    s.connect(g).connect(cikis);s.onended=()=>{etkin.delete(s);g.disconnect();};
    etkin.add(s);s.start(bas);
    if(!efekt)son=bas+klip.duration;
    return bas+klip.duration-ctx.currentTime;
  }
  return {hazir,cal,kapat(){istek.abort();clearTimeout(zaman);for(const s of etkin)s.stop();}};
}

export function iNoktasiKur(alan:HTMLElement,onceki:Aday[]|undefined,sakla:(iz:Aday[])=>void,bitir:()=>void){
  const iz=iIziOku(onceki), ses=sesKur();
  const sahne=document.createElement('div');
  sahne.className='ino';sahne.dataset.cilaYok='';
  alan.replaceChildren(sahne);
  const depo=new Map<string,HTMLImageElement>();
  for(const [yol,url] of Object.entries(resimler)){
    const im=new Image();im.src=url;depo.set(yol.split('/').pop()!.split('.')[0],im);
  }
  function parca(ad:string,etiket?:string){
    const im=new Image();im.alt='';im.draggable=false;
    const el=etiket?document.createElement('button'):im;
    if(el instanceof HTMLButtonElement){
      el.type='button';el.setAttribute('aria-label',etiket!);el.disabled=true;el.append(im);
    }
    el.className='ino-'+ad;el.hidden=true;sahne.append(el);
    return {el,im};
  }
  const fon=parca('avlu'),taban=parca('golge');
  const golge=[0,1,2,3].map(()=>parca('golge'));
  const direk=parca('direk'), saman=parca('saman'), kol=parca('kol');
  const kino=parca('kino'),lokum=parca('lokum');
  const sar=[0,1,2].map(()=>parca('sargi'));
  const secim={
    inek:parca('inek','İnek'),incir:parca('incir','İncir'),ip:parca('ip','İp'),nokta:parca('nokta','Pembe nokta')
  };
  const parcalar:Parca[]=[...adaylar,'nokta'];
  const olc=()=>iOlcu(sahne.clientWidth,sahne.clientHeight,innerHeight);
  let m=olc(), kapali=false, istek=0, ipucu=0, asama:Asama='yukle', aday:Parca='inek';
  let soru=0,bas=0,sure=0,t=0,ilk:Yer=m.ev.inek,efekt=0;
  let tutus:{id:number;dx:number;dy:number;yer:Yer}|undefined;
  function koy({el,im}:typeof kino,ad:string,x:number,y:number,h:number,en?:number,aci=0){
    const src=depo.get(ad)!;
    if(im.dataset.poz!==ad){im.src=src.src;im.dataset.poz=ad;}
    const w=en??h*src.naturalWidth/src.naturalHeight;
    el.style.width=w+'px';el.style.height=h+'px';
    el.style.left=Math.max(0,Math.min(m.w-w,x-w/2))+'px';
    el.style.top=Math.max(0,Math.min(m.h-h,y-h))+'px';
    im.style.rotate=aci?aci+'deg':'';
    el.hidden=false;
  }
  const tus=(n:Parca)=>secim[n].el as HTMLButtonElement;
  const ipucuKes=()=>{clearTimeout(ipucu);elSakla();};
  function hatirlat(){
    ipucuKes();
    if(asama!=='sec'&&asama!=='nokta')return;
    ipucu=window.setTimeout(()=>{
      const el=sahne.querySelector('button:enabled');
      if(!el||tutus)return;
      const r=sahne.getBoundingClientRect();
      elGoster({nereden:el,nereye:nokta(r.x+m.x,r.y+m.tepe)});
    },4100);
  }
  const durdur=dokunDaveti(sahne,'button:enabled',{ilk:720,ara:1780,dursun:()=>!!tutus});
  function gec(a:Asama,s=0){
    asama=a;bas=performance.now();sure=s;t=0;efekt=0;
    sahne.dataset.durum=a;
    for(const n of parcalar){
      tus(n).disabled=n==='nokta'?a!=='nokta':a!=='sec'||iz.includes(n);
      tus(n).classList.remove('hat-parla');
    }
    hatirlat();
  }
  function birak(yer:Yer,hedef:boolean){
    ilk=yer;tutus=undefined;
    if(hedef)clearTimeout(soru);
    gec(hedef?'otur':'don',hedef?.28:.32);yenile();
  }
  function imlec(e:PointerEvent){
    const r=sahne.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  for(const n of parcalar){
    const b=tus(n);
    b.onpointerdown=e=>{
      if(b.disabled||tutus||!e.isPrimary||e.button!==0)return;
      e.preventDefault();ipucuKes();b.setPointerCapture(e.pointerId);
      aday=n;sahne.dataset.aday=n;
      const p=imlec(e),yer=m.ev[n];
      tutus={id:e.pointerId,dx:p.x-yer.x,dy:p.y-yer.y,yer};
      b.classList.remove('hat-parla');
    };
    b.onpointermove=b.onpointerup=e=>{
      if(!tutus||e.pointerId!==tutus.id||n!==aday)return;
      const p=imlec(e),y=p.y-tutus.dy,x=p.x-tutus.dx,boy=m.ev[n].boy;
      tutus.yer={x,y,boy};
      if(e.type==='pointerup'){
        birak(tutus.yer,iYakin(x,y,m)||iYakin(p.x,p.y,m)||iYakin(x,y-boy/2,m));
      }
    };
    b.onlostpointercapture=b.onpointercancel=e=>{
      if(tutus?.id===e.pointerId&&n===aday)birak(tutus.yer,false);
    };
    b.onclick=e=>{
      if(e.detail!==0||b.disabled||tutus)return;
      aday=n;sahne.dataset.aday=n;birak(m.ev[n],true);
    };
  }
  // Hazır çizilmiş ip parçasını iki tutunma noktası arasında yerleştir.
  function bagla(r:typeof kol,x:number,y:number,u:number,v:number){
    const w=Math.hypot(u-x,v-y),h=w*.099;
    koy(r,'sargi',(x+u)/2,(y+v)/2+h*.87,h,w,Math.atan2(v-y,u-x)*180/Math.PI);
  }
  function ciz(){
    const {w,h,dik,tel,x,taban:alt,boy,en,ev,kino:k,lokum:l}=m;
    const oynar=asama==='oyna', hik=asama==='hik', son=asama==='final';
    const inek=oynar&&aday==='inek',incir=oynar&&aday==='incir',ip=oynar&&aday==='ip';
    const secili=tutus||asama==='otur'||asama==='don';
    const atla=son?yay(t/.46)*h*.045:0;
    const ez=inek?yumusak(t/.32)-yumusak((t-.54)/.19):0;
    const tepe=m.tepe+boy*.335*ez-atla;
    const bak=!!secili||oynar||son;
    koy(fon,dik?'avlu-dik':tel?'avlu':'avlu-yatay',x,h,h,w);
    koy(taban,'golge',x,alt+en*.06,en*.12,en*1.18);
    koy(direk,ez>.15?'ezik':'direk',x,alt-atla,boy*(1-.335*ez),en*(1+.14*ez));
    for(const r of [saman,kol,...sar,...golge])r.el.hidden=true;
    for(const n of parcalar)secim[n].el.hidden=true;
    const a=incir?kare(t-.37):iz.includes('incir')?7:-1;
    const [ad,olcek,avuçX,avuçY]=ipCek[kare(t-.26,ipCek.length)];
    const kh=k.boy*(a<0?1:[1,1,.942,.812,.806,.96,1,1][a]);
    const lh=l.boy*(ip?olcek:1);
    koy(kino,a<0?(bak?'kino-yukari':'kino'):'kino-'+a,k.x,k.y,kh);
    koy(lokum,ip?ad:(bak?'lokum-bak':'lokum'),l.x,l.y,lh);
    const sol=k.x-k.boy*.19,sag=l.x+l.boy*.20;
    if(ip){
      const p=yumusak((t-.18)/.32), cek=yumusak((t-.65)/.5);
      const r=1-yumusak((t-1.07)/.32);
      const sx=x+en*.24,sy=tepe-en*.28;
      // Avuç merkezi, çekme pozuyla birlikte omza yaklaşır.
      const px=l.x-lh*avuçX;
      const py=l.y-lh*avuçY;
      if(p>0&&r>0)bagla(kol,sx,sy,ara(sx,px,p*r),ara(sy,py,p*r));
      if(t<1.21)koy(secim.ip,'yumak',x,tepe+1,en*(1-.8*cek),undefined,cek*610);
      for(let j=0;j<sar.length;j++){
        const oran=yumusak((t-.91-j*.12)/.38)*(1-yumusak((t-2.22-j*.08)/.41));
        if(oran>0){
          const y1=k.y-kh*(.405-.042*j),y2=l.y-lh*(.37-.041*j);
          bagla(sar[j],ara(sag,sol,oran),ara(y2,y1,oran),sag,y2);
        }
      }
    }
    if(a>=0){
      const p=incir?yumusak((t-.21)/.45):1;
      const s=Math.min(ev.incir.boy,k.boy*.365,k.y-k.boy-4);
      const y=k.y-kh+kh*(a===3?.064:.024);
      const f=ara(ev.incir.boy,s,p);
      koy(secim.incir,'incir',ara(x,k.x+kh*.04,p),Math.max(f+3,ara(tepe+1,y,p)-yay(p)*h*.055),f,undefined,-360*p);
    }
    const c=ev.inek;
    const bindi=iz.includes('inek');
    if(bindi||inek){
      const ot=c.y-c.boy*.08;
      if(bindi||t>.55)koy(saman,'saman',c.x,c.y+c.boy*.025,c.boy*.306);
      let cx=c.x,cy=ot,poz='inek-11',oran=1;
      if(inek){
        // Çukurun dibi ile oturan ineğin gövdesi aynı y değerini izler.
        const p=sinir((t-.635)/.71);
        // Önce direk doğrulur. İnek sağa sola sıçramadan samanın üstüne düşer.
        cx=ara(x,c.x,yumusak(p*p));
        cy=ara(tepe+c.boy*.045,ot,yumusak((p-.22)/.78));
        [poz,oran]=sicra[kare(t,sicra.length)];
      }
      if(hik)[poz,oran]=hickir[kare(t,hickir.length)];
      if(asama==='nokta'||(aday==='nokta'&&secili))poz='inek-14';
      if(son)poz=t<.18?'inek-14':'inek-15';
      const ch=Math.max(innerHeight*.256,c.boy*oran);
      koy(secim.inek,poz,cx,Math.max(ch+3,cy),ch);
    }
    if(hik&&t>=.5){
      const p=yumusak((t-.5)/.89),start=ev.inek;
      const f=ev.nokta;
      koy(secim.nokta,'pul',ara(start.x+start.boy*.111,f.x,p),
        ara(start.y-start.boy*.59,f.y,p)-h*.29*yay(p),en*ara(.18,1,p*3));
    }
    if(son)koy(secim.nokta,'pul',x,tepe+1,en);
    parcalar.forEach((n,j)=>{
      if(n==='nokta'?asama!=='nokta'&&!(secili&&aday===n):iz.includes(n)||(oynar&&n===aday))return;
      const f=ev[n],act=secili&&aday===n;
      const p=yumusak(t/(sure||1));
      const pos=act?(tutus?.yer??{
        x:ara(ilk.x,asama==='don'?f.x:x,p),
        y:ara(ilk.y,asama==='don'?f.y:m.tepe+1,p),
        boy:ara(ilk.boy,asama==='otur'&&n==='ip'?en:f.boy,p)
      }):f;
      let ad:string=n==='nokta'?'pul':n;
      if(act&&n==='inek')ad='inek-1';
      if(act&&n==='ip'&&asama==='otur'&&p>.55)ad='yumak';
      if(!act)koy(golge[j],'golge',f.x,f.y+f.boy*.035,f.boy*.08,f.boy*(n==='ip'?1.56:.79));
      koy(secim[n],ad,pos.x,pos.y,pos.boy);
    });
  }
  function davet(){
    if(iz.length===3){gec('hik',1.54);return;}
    gec('sec');ses.cal('kim');
  }
  function ileri(){
    switch(asama){
      case 'don':gec(iz.length===3?'nokta':'sec');break;
      case 'otur':
        if(aday==='nokta'){
          ses.cal('tik',true);
          gec('final',Math.max(2.7,ses.cal('bitti')+.94));
        }else{
          gec('oyna',Math.max({inek:2.75,incir:2.26,ip:2.92}[aday],ses.cal(aday)+.36));
        }
        break;
      case 'oyna':
        if(aday!=='nokta')iz.push(aday);
        sakla([...iz]);davet();break;
      case 'hik':gec('nokta');ses.cal('koy');break;
      case 'final':bitir();break;
    }
  }
  function ak(simdi:number){
    if(kapali)return;
    if(document.hidden){istek=requestAnimationFrame(ak);return;}
    t=Math.max(0,(simdi-bas)/1000);
    if(asama==='oyna'&&aday==='inek'){
      if(!efekt&&t>=.57){ses.cal('boing',true);efekt++;}
      if(efekt===1&&t>=1.62){ses.cal('hik',true);efekt++;}
    }
    if(asama==='hik'){
      if(!efekt&&t>=.13){ses.cal('hik',true);efekt++;}
      if(efekt===1&&t>=.5){ses.cal('pop',true);efekt++;}
      if(efekt===2&&t>=.92){sure=Math.max(sure,t+ses.cal('nokta')+.15);efekt++;}
    }
    if(sure&&t>=sure)ileri();
    if(kapali)return;
    ciz();
    if(sure)istek=requestAnimationFrame(ak);
  }
  function yenile(){
    cancelAnimationFrame(istek);
    if(!kapali&&asama!=='yukle')istek=requestAnimationFrame(ak);
  }
  const gozlem=new ResizeObserver(()=>{
    m=olc();
    if(tutus){tutus=undefined;hatirlat();}
    yenile();
  });
  gozlem.observe(sahne);
  sahne.addEventListener('pointermove',()=>{if(tutus)yenile();});
  sahne.addEventListener('pointerdown',()=>{if(tutus)yenile();});
  sahne.oncontextmenu=e=>e.preventDefault();
  const yardimKapat=finalHazirla(alan,depo,ses.hazir,()=>{
    if(kapali)return;
    m=olc();
    if(!iz.length){
      gec('sec');
      // Hızlı bir seçim yapılmışsa sonucu geciktiren ikinci bir soru sorma.
      const sure=ses.cal('basla');
      soru=window.setTimeout(()=>{
        if(!kapali&&asama==='sec'&&!tutus)ses.cal('kim');
      },sure*1000);
    }else davet();
    ciz();yenile();
  },()=>asama==='nokta'?'koy':asama==='sec'?'kim':undefined,ses.cal,ms=>{bas+=ms;});
  return ()=>{
    yardimKapat();
    kapali=true;clearTimeout(soru);cancelAnimationFrame(istek);ipucuKes();durdur();gozlem.disconnect();ses.kapat();
  };
}
