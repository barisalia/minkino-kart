import { finalHazirla } from './final-yardim';
import './n-kaydiragi.css';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { efektCikisi, konusmaCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { dersSesSeviyesi } from './oyun-sesi';

const binenler = ['nar','nane','nota'] as const;
export type Binen = typeof binenler[number];
type Durum = 'hazirlik'|'sec'|'tirman'|'kay'|'yay'|'hop'|'uc'|'son'|'don'|'birlikte';
type Yer = { x:number; y:number; boy:number };
const resimler = import.meta.glob<string>('../../assets/alfabe/gecit/17/*.webp',
  {eager:true,query:'?url',import:'default'});
const sesler = import.meta.glob<string>([
  '../../assets/alfabe/ses/gecit-17-*.mp3',
  '../../assets/muzik/ksilofon/{do5,re5,mi5,fa5,sol5}.mp3',
], {eager:true,query:'?url',import:'default'});
const notalar = ['do5','re5','mi5','fa5','sol5'];
const sinir = (p:number) => Math.max(0,Math.min(1,p));
const ara = (a:number,b:number,t:number) => a+(b-a)*sinir(t);
const yay = (t:number) => 4*sinir(t)*(1-sinir(t));
const ad = {nar:'Nar',nane:'Nane',nota:'Nota'};
const hiz = 12;
const kayisHizi = .65;
const kayisKaresi = 18;
const yumusat = (p:number) => p*p*(3-2*p);

// Parmak yolu yavaşlatır, kolların ve ayakların kendi saati akmayı sürdürür.
// İlk 16 pozda kollar iki yanda başlayıp yeniden iner. Son ikisi yay teması.
function kayisPozu(saniye:number, kalan:number) {
  const ritim=kayisKaresi*kayisHizi;
  const sira=kalan*ritim;
  if(sira<=2) return sira<=1 ? 18 : 17;
  return 1+Math.floor(saniye*ritim)%16;
}

export function nIziOku(ham:unknown):Binen[] {
  return Array.isArray(ham) ? [...new Set(ham.filter((s):s is Binen => binenler.includes(s)))] : [];
}

// Harfin iki dikmesinin ortası, en üst basamak ve yayın üstü.
export function yerlesim(w:number,h:number,ekran:number) {
  const dik = w<h, tel = w>h*2;
  const boy = Math.max(ekran*.205, h*(dik ? .225:tel ? .264:.237));
  const kino = { x:w*(dik ? .18:tel ? .246:.206), y:h*(dik ? .693:tel ? .674:.67), boy:h*(dik ? .335:tel ? .46:.444) };
  const lokum = { x:w*(dik ? .768:.868), y:h*(dik ? .698:.756), boy:Math.max(ekran*.233,h*(dik ? .255:.285)) };
  const kenar = Math.min(w*(dik ? .546:.46), h*(dik ? .44:tel ? .715:.67));
  const x = w*(dik ? .622:tel ? .567:.551), y = h*(dik ? .424:tel ? .761:.71);
  const sol = x-kenar*.362, sag = x+kenar*.362;
  const ust = Math.max(y-kenar*.82, boy*1.09+h*.016);
  const alt = y-kenar*.158;
  const basinc = Math.min(kenar*.135,boy*.4);
  const ev = binenler.map((_,i)=>({
    x:w*(dik?[.174,.51,.83]:tel?[.081,.217,.35]:[.1,.284,.452])[i],
    y:h*(dik ? .98:.957), boy:boy*(i===2?1.07:1),
  }));
  return {w,h,dik,tel,kino,lokum,kenar,x,y,sol,sag,ust,alt,basinc,ev};
}

// İlk dokunuşta arkadaş henüz N'ye taşınırken kendi yerinden de yukarı çekilebilir.
// Kısa dikmelerde yana kaçış payı karakterin boyuyla birlikte büyümesin.
export function nTirmanma(m:ReturnType<typeof yerlesim>, i:number, ilk:number, x:number, dx:number, dy:number) {
  const boy=m.ev[i].boy, mesafe=m.alt-m.ust;
  const dikmede=Math.abs(x-m.sol)<=boy*.66;
  const yerinden=ilk===0 && dy<0 && Math.abs(dx)<=Math.min(boy*.32,mesafe*.22,-dy*.2);
  if(!dikmede && !yerinden)return;
  const p=sinir(ilk-dy/mesafe);
  return p>.91 ? 1 : p;
}

// Ses kaynağı Müzik Odası'nın kullandığı tek tek ksilofon kayıtları.
// Hazır efekt, anlatıcıdan ayrı kanalda. Geç ayrılan sayfada ses kalmaz.
function kayitlar() {
  const ctx = sesMotorunuAc();
  const ses = new Map<string,AudioBuffer>();
  const oynayan = new Set<AudioBufferSourceNode>();
  let sozSonu=0;
  const iste = new AbortController();
  const zaman=window.setTimeout(()=>iste.abort(),5000);
  const hazir = Promise.allSettled(Object.entries(sesler).map(async ([url,src])=>{
    if (!ctx) return;
    const dosya = url.split('/').pop()!.replace('gecit-17-','').replace('.mp3','');
    const cevap = await fetch(src,{signal:iste.signal});
    if (cevap.ok) ses.set(dosya,await ctx.decodeAudioData(await cevap.arrayBuffer()));
  })).finally(()=>clearTimeout(zaman));
  function cal(isim:string,efekt=false) {
    const klip=ses.get(isim), cikis=efekt ? efektCikisi() : konusmaCikisi();
    if (!ctx || !cikis || !klip) return;
    // Çocuk çoktan hareket ettiyse önceki sözün ardına eski yönerge ekleme.
    if((isim==='yukari'||isim==='kay') && sozSonu>ctx.currentTime)return;
    const kaynak=ctx.createBufferSource(), guc=ctx.createGain();
    kaynak.buffer=klip;
    guc.gain.value=efekt ? (isim==='hapsu' ? .75:.45) : dersSesSeviyesi('konusma')>0 ? .86 : 0;
    kaynak.connect(guc).connect(cikis);
    const konusma=!efekt;
    const baslangic=konusma?Math.max(ctx.currentTime,sozSonu):ctx.currentTime;
    if(konusma)sozSonu=baslangic+klip.duration;
    oynayan.add(kaynak);
    kaynak.onended=()=>{ oynayan.delete(kaynak); guc.disconnect(); };
    kaynak.start(baslangic);
    return ()=>ctx.state==='running' ? ctx.currentTime-baslangic : NaN;
  }
  return {hazir,cal,kapat(){
    clearTimeout(zaman);iste.abort();
    for (const s of oynayan) s.stop();
  }};
}

export function nKaydiragiKur(alan:HTMLElement, onceki:Binen[]|undefined, sakla:(iz:Binen[])=>void, bitir:()=>void) {
  const tamam = new Set(nIziOku(onceki));
  const ses = kayitlar();
  const sahne=document.createElement('div');
  sahne.className='nk';
  sahne.dataset.cilaYok='';
  const depo = new Map<string,HTMLImageElement>();
  for (const [yol,url] of Object.entries(resimler)) {
    const img=new Image();
    img.src=url;
    depo.set(yol.split('/').pop()!.replace('.webp',''),img);
  }
  function resim(sinif:string) {
    const img=new Image();
    img.className=sinif;
    img.alt=''; img.draggable=false;
    sahne.append(img);
    return img;
  }
  const park=resim('nk-park'), harf=resim('nk-harf'), kino=resim('nk-kino'), lokum=resim('nk-lokum');
  const tuslar=binenler.map(b=>{
    const tus=document.createElement('button');
    tus.type='button';
    tus.dataset.ad=b;
    tus.setAttribute('aria-label',ad[b]);
    tus.className='nk-binen';
    tus.append(resim('nk-poz'));
    sahne.append(tus);
    return tus;
  });
  const taneler=Array.from({length:12},()=>resim('nk-tane'));
  const olc=()=>yerlesim(sahne.clientWidth,sahne.clientHeight,window.innerHeight);
  alan.replaceChildren(sahne);
  let m=olc();
  let durum:Durum='hazirlik', secim=0, tirman=0, kay=0, bas=0;
  let kapali=false, saat=0, gecen=0, ipucu=0, sonNota=-1, once=0;
  let tutus:{id:number;x:number;y:number;ilk:number}|undefined;
  const aktif=()=>binenler[secim];
  const oyunTusu=()=>tuslar[secim];
  const konumlar:Yer[]=m.ev.slice();
  function koy(el:HTMLElement,isim:string,x:number,y:number,boy:number,merkez=.5) {
    const img=el instanceof HTMLImageElement ? el : el.firstElementChild as HTMLImageElement;
    const k=depo.get(isim)!;
    if (img.dataset.poz!==isim) {img.src=k.src;img.dataset.poz=isim;}
    const en=boy*k.naturalWidth/k.naturalHeight;
    el.style.width=en+'px';
    el.style.height=boy+'px';
    el.style.left=Math.max(0,Math.min(m.w-en,x-merkez*en))+'px';
    el.style.top=Math.max(0,Math.min(m.h-boy,y-boy))+'px';
  }
  function bin(i:number,poz:string,x:number,y:number) {
    const boy=m.ev[i].boy;
    konumlar[i]={x,y,boy};
    koy(tuslar[i],binenler[i]+poz,x,y,boy,poz==='-uc1'&&i===2?.36:.5);
  }
  function kayis(i:number,kare:number,x:number,y:number,boy=m.ev[i].boy) {
    // 480×448 saydam karede oturuş ekseni x=240, taban y=400.
    // Kollar açılırken kırpma kutusunun merkezi konumu değiştirmesin.
    konumlar[i]={x,y,boy};
    koy(tuslar[i],binenler[i]+'-kay'+kare,x,y+boy*.12,boy*1.12);
  }
  function dost(el:HTMLImageElement,poz:string,yer:Yer,merkez=.5,oran=1) {
    koy(el,poz,yer.x,yer.y,yer.boy*oran,merkez);
  }
  // Taban merkezleri ikili sayfalardan. Öne kapanırken kulak yukarıda kalır.
  function hapsir(i:number) {
    const oran=m.lokum.boy/441;
    const boy=[441,417,436,439,426,443,395,432,388,437][i-1]*oran;
    const ayak=[160,220,166,122,112,99,222,246,208,142][i-1]*oran;
    const key='lokum-'+String(i).padStart(2,'0');
    const img=depo.get(key)!;
    koy(lokum,key,m.lokum.x,m.lokum.y,boy,ayak*img.naturalHeight/(boy*img.naturalWidth));
  }
  function salla(f:number) {
    const i=[0,1,2,1,0,3][Math.floor(f/2)%6];
    dost(kino,'kino-ritim'+(i+1),m.kino,[.452,.48,.429,.447][i],i===3 ? .95:1);
    dost(lokum,'lokum-ritim'+(i+1),m.lokum,[.505,.472,.412,.451][i],i===3 ? .95:1);
  }
  function normal() {
    dost(kino,'kino',m.kino);
    hapsir(1);
    for(const t of taneler)t.hidden=true;
    harf.style.rotate='';
  }
  function hatirlat() {
    clearTimeout(ipucu);elSakla();
    if (tutus || (durum!=='tirman' && durum!=='yay')) return;
    ipucu=window.setTimeout(()=>{
      const r=sahne.getBoundingClientRect();
      const yukari=durum==='tirman';
      elGoster({nereden:oyunTusu(),nereye:nokta(
        r.x+(yukari?m.sol:m.sag),r.y+(yukari?m.ust-m.ev[secim].boy/2:m.alt+m.basinc))});
    },3100);
  }
  function degistir(d:Durum) {
    durum=d; gecen=0; sonNota=-1;
    sahne.dataset.durum=d;
    sahne.dataset.binen=d==='sec'?'':aktif();
    tuslar.forEach((t,i)=>{
      t.disabled=d!=='sec' && (i!==secim || !['tirman','kay','yay'].includes(d));
      t.classList.toggle('nk-aktif',i===secim && d!=='sec');
      t.classList.remove('hat-parla');
      const b=binenler[i];
      t.setAttribute('aria-label',ad[b]+(d==='sec' ? (tamam.has(b)?', yeniden kaydır':'') :
        t.disabled?'':d==='tirman'?', yukarı taşı':d==='kay'?', tut ve yavaşlat':', bas ve bırak'));
    });
    hatirlat();
  }
  const davetKes=dokunDaveti(sahne,()=>{
    if (durum!=='sec')return [oyunTusu()];
    return tuslar.filter((_,i)=>!tamam.has(binenler[i]));
  },{ilk:800,ara:1650,dursun:()=>!!tutus||!['sec','tirman','yay'].includes(durum)});
  function yerlestir() {
    park.src=depo.get(m.dik?'park-dik':'park')!.src;
    koy(harf,'N',m.x,m.y,m.kenar);
    normal();
    m.ev.forEach((e,i)=>bin(i,'',e.x,e.y));
  }
  function sec(i:number) {
    secim=i;tirman=kay=bas=0;
    degistir('tirman');
    ses.cal('yukari');
    ciz();
  }
  function kaydir() {
    degistir('kay');
    ses.cal('kay');
    ciz();
  }
  function firlat() {
    degistir('uc');
  }
  function bitiseGec() {
    degistir('birlikte');
  }
  function geri() {
    tamam.add(aktif());
    sakla([...tamam]);
    if (tamam.size===3) bitiseGec();
    else {
      degistir('sec');
      yerlestir();
    }
  }
  function nota(t:number,ters:boolean) {
    const no=Math.min(4,Math.floor(t*5));
    if (aktif()==='nota' && no>sonNota) {
      sonNota=no;
      ses.cal(notalar[ters?4-no:no],true);
    }
  }
  // Çekirdeklerden biri Kino'nun açık ağzına, diğerleri yola düşer.
  function nar(f:number,t:number) {
    const {sag,ust,kino:k,h,w,dik}=m;
    const x=ara(sag,w*(dik ? .68:.773),t/.52), y=ara(ust,h*(dik ? .312:.371),t/.52);
    bin(secim,'-ac'+Math.min(4,1+f),x,y);
    const a=f<17 ? Math.min(4,1+Math.max(0,f-4)) : Math.min(8,f-12);
    const poz=a<=4?'kino-ac'+a:'kino-kapa'+(a-4);
    dost(kino,poz,k,[.493,.525,.484,.493,.495,.514,.53,.521][a-1]);
    taneler.forEach((e,i)=>{
      const p=(t-.175-(i%4)*.085)/(i===0?1.26:1.27+i*.035);
      e.hidden=p<0||p>=1;
      if(e.hidden)return;
      const sonX=i===0?k.x+.04*k.boy:w*(.46+((i*7)%12)*.044);
      const sonY=i===0?k.y-k.boy*.68:h*.99;
      const tepe=Math.min(y-m.ev[0].boy*.57,h*.14);
      koy(e,'tane',ara(x,sonX,p),ara(y-m.ev[0].boy*.57,sonY,p*p)-yay(p)*tepe*.72,h*(i===0 ? .041:.032));
    });
  }
  function nane(f:number,t:number) {
    const {lokum:l,kino:k,ust,sag,h}=m;
    // 2. pozda burun (92,140), taban merkezi (220,417).
    const burunX=l.x-128*l.boy/441, burunY=l.y-277*l.boy/441;
    const konus=t-.64;
    const guc=Math.max(0,Math.floor((konus-1.9)*hiz));
    const sira=[3,4,4,3,4,5,5,4,5,5,5,6,6,7,8,8,9,9,9,10];
    const p=konus<1.9 ? (t<.31?1:2) : (sira[guc]??10);
    hapsir(p);
    const inis=sinir(t/.64);
    let x=ara(sag,burunX-l.boy*.10,inis), y=ara(ust,burunY,inis)-yay(inis)*h*.029;
    let poz=f<3?1:f<6?2:3;
    if(konus>=1.9) {
      // Baş geri çekilirken nane bir an burun hizasında asılı kalır.
      const u=sinir((konus-1.9-13/hiz)/.855);
      x=ara(burunX-l.boy*.10,k.x,u);
      y=ara(burunY,k.y-k.boy+.012*h,u)-yay(u)*h*.16;
      poz=u===1?4:u>0?[1,2,3,1][guc%4]:3;
    }
    bin(secim,'-in'+poz,x,y);
  }
  function suzul(f:number,t:number) {
    const p=sinir(t/2.57);
    const x=ara(m.sag,m.w*(m.dik ? .515:.657),p)+Math.sin(p*Math.PI*4)*m.w*.047;
    const y=ara(m.ust,m.h*(m.dik ? .723:.954),p);
    const dogru=[1,2,3,2,1,3];
    bin(secim,'-in'+(p===1?4:dogru[f%6]),x,y);
    salla(f);
  }
  function toplu(t:number) {
    // Üçü de aynı eğimde. Baş ve ayak araları için ortadaki yoldan iki yana açılırlar.
    harf.style.rotate=(t<1.2?Math.sin(t*Math.PI*3.333)*3:0)+'deg';
    const giris=sinir(t/1.13), p=yumusat(sinir((t-1.15)/2.13));
    // Dik tablette seyirciler yolun altında, yatayda iki yanda.
    const kenara=sinir(t/.65);
    if(m.dik){
      dost(kino,'kino',{...m.kino,y:ara(m.kino.y,m.h*.946,kenara)});
      dost(lokum,'lokum-01',{...m.lokum,y:ara(m.lokum.y,m.h*.946,kenara)},.46);
    } else {
      dost(kino,'kino',{...m.kino,x:ara(m.kino.x,.117*m.w,kenara)});
      dost(lokum,'lokum-01',{...m.lokum,x:ara(m.lokum.x,.919*m.w,kenara)},.46);
    }
    m.ev.forEach((e,i)=>{
      const s=i-1;
      const aralik=m.dik ? m.w*.319 : m.ev[0].boy*1.07;
      // Dikeyde aynı eğik çizgi üzerinde önden arkaya üç ayrı oturma noktası.
      const hat=.21+i*.28+p*.22;
      const x=m.dik ? m.x+m.kenar*(-.27+.59*hat) : ara(m.sol,m.sag,p)+s*aralik;
      const y=m.dik ? m.y-m.kenar*(1-.85*hat) : ara(m.ust,m.alt,p)-s*.08*e.boy;
      const don=sinir((t-3.28)/.86);
      const boy=m.dik?ara(e.boy,m.kenar*.27,giris*(1-don)):e.boy;
      const px=ara(ara(e.x,x,giris),m.w*.5+s*aralik,don);
      const py=ara(ara(e.y,y,giris),m.dik ? m.h*.565 : e.y,don)-yay(don)*m.h*.045;
      if(giris===1 && don===0) {
        kayis(i,kayisPozu(Math.max(0,t-1.15)+i*.16,3.28-t),px,py,boy);
      } else if(don>0 && don<1) {
        kayis(i,18-Math.floor(don*10),px,py,boy);
      } else koy(tuslar[i],binenler[i]+(don===1?'':'-yol'+(1+Math.floor(t*8)%2)),px,py,boy);
    });
  }
  function ciz() {
    const t=gecen, f=Math.floor(t*hiz), {ev,sol,sag,ust,alt,basinc}=m;
    const e=ev[secim];
    // N.webp (750×748) üzerindeki yayın ekseni sağ dikmenin biraz dışında.
    const yayX=aktif()==='nota' ? m.x+m.kenar*(671/750-.5)*750/748 : sag;
    if (durum==='tirman') {
      const giris=tirman>0?1:sinir(t/.34);
      bin(secim,'-yol'+(1+Math.floor(tirman*10)%2),ara(e.x,sol,giris),
        ara(e.y,ara(alt,ust,tirman),giris)-yay(giris)*m.h*.055);
    } else if (durum==='kay') {
      const p=yumusat(kay);
      const kalan=(1-kay)/(tutus ? .16:kayisHizi);
      const kare=kayisPozu(t,kalan);
      const esne=yay((kay*kayisKaresi-16)/2)*e.boy*.034;
      kayis(secim,kare,ara(sol,yayX,p),ara(ust,alt,p*p*(2-p))+esne);
    } else if (durum==='yay'||durum==='hop') {
      const hareket=durum==='hop'? -yay(t/.59)*bas*e.boy*1.8 : basinc*bas;
      if(aktif()==='nota')bin(secim,'-uc1',yayX,alt+hareket);
      else kayis(secim,18,sag,alt+hareket);
    } else if (durum==='uc') {
      const u=1-(1-sinir(t/.98))**2;
      const poz=aktif()==='nota'?'-uc'+Math.min(4,1+f):'-yol4';
      bin(secim,poz,ara(yayX,sag,u),ara(alt+bas*basinc,ust,u));
    } else if (durum==='son') {
      if (aktif()==='nar') nar(f,t);
      else if (aktif()==='nane') nane(f,t);
      else suzul(f,t);
    } else if (durum==='don') {
      const p=sinir(t/.78);
      const {x,y}=donus;
      bin(secim,p===1?'':'-yol4',ara(x,e.x,p),ara(y,e.y,p)-yay(p)*m.h*.064);
    } else if (durum==='birlikte') toplu(t);
  }
  let donus=m.ev[0];
  let hapsuSaati:(()=>number)|undefined;
  function ilerlet(dt:number) {
    const eski=gecen;
    gecen+=dt;
    const gecti=(an:number)=>eski<an && gecen>=an;
    if (durum==='kay') {
      kay=sinir(kay+dt*(tutus ? .16:kayisHizi));
      nota(kay,true);
      if(kay===1) {
        tutus=undefined;
        degistir('yay');ses.cal('bas');
      }
    } else if (durum==='hop' && gecen>=.59) {
      bas=0;degistir('yay');
    } else if (durum==='uc') {
      nota(gecen/.98,false);
      if (gecen>=.98) {
        degistir('son');
        if(aktif()==='nota')ses.cal('nota');
      }
    } else if(durum==='son') {
      const b=aktif();
      if(b==='nar' && gecti(2/hiz))ses.cal('nar');
      if(b==='nane' && gecti(.64))ses.cal('nane');
      if(b==='nane') {
        // İlk iki soluk ve son vurguyu dosyanın kendi saatiyle izle.
        // Yavaş bir ekranın biriken kare gecikmesi sese taşınmasın.
        if(!hapsuSaati && gecti(2.54)) hapsuSaati=ses.cal('hapsu',true);
        const sn=hapsuSaati?.();
        if(sn!==undefined && Number.isFinite(sn)) gecen=2.54+sn;
      }
      if(gecen>={nar:2.7,nane:5.18,nota:3.09}[b]) {
        hapsuSaati=undefined;donus=konumlar[secim];normal();degistir('don');
      }
    } else if(durum==='don' && gecen>=.78) geri();
    else if(durum==='birlikte') {
      if(gecti(1.15))ses.cal('bitti');
      if(gecen>=4.48){bitir();return;}
    }
    ciz();
  }
  function dongu(simdi:number) {
    if(kapali)return;
    const dt=Math.min(.1,(simdi-once)/1000);
    once=simdi;
    const bekliyor=durum==='sec'||durum==='yay'||(durum==='tirman' && gecen>.35);
    if(!document.hidden && !bekliyor) ilerlet(dt);
    if(!kapali)saat=requestAnimationFrame(dongu);
  }
  function baslat(i:number,e:PointerEvent) {
    if(tutus||e.button!==0||!e.isPrimary)return;
    sesMotorunuAc();
    const yeni=durum==='sec';
    if(yeni)sec(i);
    if(i!==secim || !['tirman','kay','yay'].includes(durum))return;
    tutus={id:e.pointerId,x:e.clientX,y:e.clientY,ilk:tirman};
    sahne.setPointerCapture(e.pointerId);
    hatirlat();
    oyunTusu().classList.remove('hat-parla');
  }
  function tasi(e:PointerEvent) {
    if(!tutus||e.pointerId!==tutus.id)return false;
    const dx=e.clientX-tutus.x, dy=e.clientY-tutus.y;
    const x=e.clientX-sahne.getBoundingClientRect().left;
    if(durum==='tirman') {
      const p=nTirmanma(m,secim,tutus.ilk,x,dx,dy);
      if(p===undefined)return false;
      tirman=Math.max(tirman,p);
    } else if(durum==='yay') {
      if(Math.abs(dx)>m.ev[secim].boy*.78)return false;
      bas=sinir(dy/m.basinc);
    }
    ciz();
    return true;
  }
  function birak(e:PointerEvent) {
    if(!tutus||tutus.id!==e.pointerId)return;
    const iptal=e.type!=='pointerup';
    if(!iptal)tasi(e);
    tutus=undefined;
    // Tepeye geçerli bir örnekte ulaşmak yeterli. Sonraki yatay hareket bunu geri almaz.
    if(durum==='tirman' && tirman===1 && !iptal)kaydir();
    else if(durum==='yay'){
      if(iptal){bas=0;ciz();}
      else if(bas>=.55)firlat();
      else {bas=Math.max(.14,bas);degistir('hop');}
    }
    hatirlat();
  }
  tuslar.forEach((t,i)=>{
    t.onpointerdown=e=>baslat(i,e);
    t.onclick=e=>{
      if(e.detail!==0||tutus)return;
      if(durum==='sec')sec(i);
      else if(durum==='tirman'){tirman=1;kaydir();}
      else if(durum==='yay'){bas=1;firlat();}
    };
    t.onkeydown=e=>{
      if(e.key==='ArrowUp' && durum==='tirman'){
        e.preventDefault();tirman=sinir(tirman+.2);ciz();if(tirman===1)kaydir();
      }else if(e.key==='ArrowDown' && durum==='yay'){
        e.preventDefault();bas=1;ciz();
      }
    };
    t.onkeyup=e=>{if(e.key==='ArrowDown' && durum==='yay')firlat();};
  });
  sahne.onpointermove=tasi;
  sahne.onpointerup=sahne.onpointercancel=sahne.onlostpointercapture=birak;
  // Hızlı sürüklemeyi tarayıcı kaydırması sayıp sonraki geri dokunuşunu yutmasın.
  sahne.addEventListener('touchmove',e=>{
    if(tutus && e.cancelable)e.preventDefault();
  },{passive:false});
  sahne.oncontextmenu=e=>e.preventDefault();
  const gozlem=new ResizeObserver(()=>{
    if(durum==='hazirlik'||kapali)return;
    m=olc();yerlestir();ciz();hatirlat();
  });
  gozlem.observe(sahne);
  const yardimKapat=finalHazirla(alan,depo,ses.hazir,()=>{
    if(kapali)return;
    m=olc();yerlestir();
    if(tamam.size===3)bitiseGec();
    else {degistir('sec');ses.cal('basla');}
    once=performance.now();
    saat=requestAnimationFrame(dongu);
  },()=>durum==='sec'?'basla':durum==='tirman'?'yukari':durum==='yay'?'bas':undefined,ses.cal);
  return ()=>{
    yardimKapat();
    kapali=true;
    cancelAnimationFrame(saat);
    clearTimeout(ipucu);
    elSakla();davetKes();gozlem.disconnect();ses.kapat();
  };
}

