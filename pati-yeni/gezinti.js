import './adim.css';
import {ikiliKur} from './ikili.js';
// Durations are for one floor tile. The sprite's native direction is measured
// from the body artwork; the two reptile heads are drawn the other way round.
const hareketler = {
 kopek: ['yuru', 1750, 1], kedi: ['sessiz-adim', 2080, 1],
 hamster: ['minik-adim', 1450, 1], kirpi: ['minik-adim', 2350, 1],
 tavsan: ['sicra', 1830, 1], kus: ['sek', 1620, 1],
 civciv: ['pitirda', 1740, 1], ordek: ['paytak', 2370, 1],
 kaplumbaga: ['agir-adim', 3900, -1], geko: ['surun', 2400, -1],
 balik: ['yuz', 2720, -1], beta: ['suzul', 3350, -1]
};
const kediPostlari = [
 ['#998f90','#5c545a','#fff0de'],['#fe8202','#e65200','#fee9d2'],['#8d888d','#3e3a3e','#dacdc9']
];

const baslar=import.meta.glob('../assets/pati-yeni/bakis/*.webp',{eager:true,query:'?url',import:'default'});
const adimResimleri=import.meta.glob('../assets/pati-yeni/adim/*.png',{eager:true,query:'?url',import:'default'});
const hazirResimler=new Map(),sicakResimler=[];
// Yan bakıştaki başın çizgisi maske değil art alan resmidir (stil.css .boya.cizgi).
const artAlan=new Set(Object.entries(baslar).filter(([yol])=>yol.endsWith('-cizgi.webp')).map(([,url])=>url));
export function pozlariYukle(tur,kart){
 let adresler=[];
 if(tur==='kopek'||tur==='kedi'){
  adresler=Object.entries(adimResimleri).filter(([yol])=>yol.includes('/'+tur+'-')).map(([,url])=>url);
 }
 if(tur==='kopek'){
  const model=kart.querySelector('.kopek').dataset.model;
  const tip=['pamuk','golge','zeytin'].includes(model)?model:'bas';
  adresler.push(...['tuy','acik','cizgi'].map(k=>baslar['../assets/pati-yeni/bakis/'+tip+'-'+k+'.webp']));
 }
 return Promise.all(adresler.map(url=>{
  if(!hazirResimler.has(url)){
   // Bu çizimler CSS maskesi olur; maske dosyayı CORS kipinde ister. Aynı kipte yüklenmezse
   // tarayıcı yeniden indirir ve ilk adımda gövde kısa süre görünmez.
   const resim=new Image();if(!artAlan.has(url))resim.crossOrigin='anonymous';resim.src=url;sicakResimler.push(resim);
   hazirResimler.set(url,resim.decode());
  }
  return hazirResimler.get(url);
 }));
}

function yanBakis(kart,tur){
 const url=isim=>baslar['../assets/pati-yeni/bakis/'+isim+'.webp'];
 if(tur==='kopek'){
  const kukla=kart.querySelector('.kopek'),orijinal=kukla.querySelector('.kafa.normal');
  const ad=['pamuk','golge','zeytin'].includes(kukla.dataset.model)?kukla.dataset.model:'bas';
  const bas=orijinal.cloneNode(true);
  bas.className='parca kafa yan-bas';
  for(const renk of ['tuy','acik','cizgi']){
   bas.querySelector('.'+renk).style.setProperty('--resim','url("'+url(ad+'-'+renk)+'")');
  }
  orijinal.after(bas);
 }else if(tur==='kirpi'){
  const yuz=kart.querySelector('.yuz'),yan=yuz.cloneNode(false);
  yan.classList.add('yan-bas');yan.src=url(kart.querySelector('.kukla').dataset.model);
  yuz.after(yan);
 }
}

// Yürüme çizimi kendi postuna benzemeyen dost (Van, Ankara, Siyam; bakım ekranında Gölge)
// gövde değiştirmez: tavşan gibi kendi oturuşuyla zıplayarak gezer.
function adimGovdesi(kart,tur){
 if(!['kopek','kedi'].includes(tur))return;
 const kukla=kart.querySelector('.kopek,.kukla');
 if(['kedi-4','kedi-5','kedi-6'].includes(kukla.dataset.model)||(kukla.dataset.model==='golge'&&kart.matches('.mini-adim'))){kart.classList.add('adimsiz');return;}
 const govde=kart.querySelector(tur==='kopek'?'.govde':'img.beden');
 const kat=document.createElement('span');
 kat.setAttribute('aria-hidden','true');
 kat.className=tur==='kopek'?'adim-cizimi':'beden adim-cizimi';
 if(tur==='kedi'){
  const index=Number(kukla.dataset.model.split('-')[1]||1)-1;
  const [tuy,kulak,acik]=kediPostlari[index]||kediPostlari[0];
  for(const [key,value] of Object.entries({tuy,kulak,acik}))kat.style.setProperty('--'+key,value);
 }
 for(const renk of tur==='kedi'?['tuy','kulak','acik','desen','cizgi']:['tuy','kulak','acik','cizgi']){
  const boya=document.createElement('i');
  boya.className='adim-'+renk;
  kat.append(boya);
 }
 if(tur==='kopek')govde.append(kat);else govde.after(kat);
}

export function parkurAdimi(kart,tur){
 yanBakis(kart,tur);
 adimGovdesi(kart,tur);
}

// Starting slots and destinations share the same floor. Reserve both ends until
// a step finishes, so intersecting paths never compete for a tap target.
export function suruyuGezdir(alan,modal,yuzResmi){
 if(!alan)return;
 const kartlar=[...alan.querySelectorAll('.sergi-yeri')];
 if(!kartlar.length)return;
 const tek=kartlar.length===1, az=kartlar.length<=3;
 const sutun=kartlar.length>6?6:kartlar.length>3?4:3;
 const rota=sutun===6?[1,9,4,6,2,11,0,8,5,10]:sutun===4?[1,6,3,4,0,7]:[4,0,2];
 const azalt=matchMedia('(prefers-reduced-motion: reduce)');
 const kisaEkran=matchMedia('(max-height: 500px)');
 alan.style.setProperty('--iz-genislik',tek?'min(46%, 60dvh)':az?'min(34%, 44dvh)':Math.min(30,90/sutun)+'%');
 function nokta(slot){
  const row=Math.floor(slot/sutun),col=slot%sutun;
  if(tek&&slot===4)return {x:50,y:90};
  const x=((col+.5)/sutun)*100;
  // Yatay telefonda sol alttaki düğmeler ön sıradaki yuvayı örtmesin.
  const pay=x<34&&kisaEkran.matches?6:0;
  return {x,y:row?(az?93:91)-(col%3)*4-pay:(az?54:44)+(col%3)*4};
 }
 // Suda zemin yalnız dipteki taşlardır: yuvalar oraya, düğmelerle sağdaki kayanın arasına dizilir.
 // Beş ve üstünde araya küçükleri girer, onlar biraz arkada ama yine taşların üstünde durur.
 const dip=alan.closest('.alan-golet');
 const dipYeri=dip&&(()=>{
  const n=kartlar.length,sira=kartlar.map((_,i)=>i).sort((a,b)=>nokta(rota[a]).x-nokta(rota[b]).x);
  const en=tek?24:Math.min(n<5?15.5:13.5,n<5?48/n:80/n),boy=tek?25:16;
  return i=>{
   const k=sira.indexOf(i),arka=n>4&&k%2===1,kat=arka?.84:1;
   return {x:tek?50:21+(k+.5)*65.5/n,alt:arka?97.5:98.5,en:en*kat,boy:boy*kat,arka};
  };
 })();
 const suru=kartlar.map((el,i)=>{
  const tur=el.dataset.aile,slot=rota[i];
  const kilitli=!!el.querySelector('.hareket-uyu,.hasta-pati');
  const [hareket,hiz,tabanYon]=hareketler[tur];
  el.dataset.hareket=hareket;
  const hayvan={el,tur,id:el.querySelector('.hayvana-git').dataset.key,slot,hiz,tabanYon,onceki:-1,hedef:null,bekle:1900+i*1120+Math.random()*1400,t:0,kilitli};
  yanBakis(el,tur);
  adimGovdesi(el,tur);
  hayvan.hazir=false;
  pozlariYukle(tur,el).then(()=>{hayvan.hazir=true;}).catch(()=>{hayvan.kilitli=true;});
  const yatak=el.querySelector('.alan-yatagi'),onde=el.querySelector('.alan-yatagi.onde');
  const yer=nokta(slot);
  if(dip){
   const d=dipYeri(i);
   yatak.classList.add('dipte');alan.before(yatak);
   const inci=yatak.dataset.yatak==='incili-yuva',kat=inci?kartlar.length>4?1.2:1.55:1,en=d.en*kat,boy=d.boy*kat;
   yatak.style.cssText=`left:${d.x}%;bottom:${100-d.alt}%;width:${en}%;height:${boy}%;z-index:${d.arka?1:2}`;
   if(onde){alan.after(onde);onde.style.cssText=yatak.style.cssText;onde.style.zIndex='';}
   // Uyuyan balık kendi yuvasının başında uyur.
   if(el.querySelector('.hareket-uyu')){
    const a=alan.getBoundingClientRect(),b=dip.getBoundingClientRect();
    hayvan.uykuBoyu=kartlar.length>5?.78:tek?1:.86;hayvan.el.classList.add('dipte-uyur');
    yer.x=(d.x/100*b.width+b.left-a.left)/a.width*100;
    yer.y=((d.alt-boy*(onde?.21:.38))/100*b.height+b.top-a.top)/a.height*100;
   }
  }else{
   alan.prepend(yatak);
   const cizim=yatak.querySelector('img');cizim?.decode().then(()=>yatak.style.setProperty('--oran',cizim.naturalWidth/cizim.naturalHeight)).catch(()=>{});
   yatak.style.left=yer.x+'%';yatak.style.top=yer.y+'%';
   yatak.style.zIndex=String(Math.round(yer.y)-1);
  }
  yerlestir(hayvan,yer);
  return hayvan;
 });
 function yerlestir(h,pos){
  const {el}=h;h.x=pos.x;h.y=pos.y;
  el.style.left=pos.x+'%';el.style.top=pos.y+'%';
  el.style.setProperty('--derinlik',((0.80+pos.y*.0022)*(h.uykuBoyu||1)).toFixed(3));
  el.style.zIndex=String(Math.round(pos.y));
 }
 function sec(h){
  const dolu=new Set(suru.flatMap(p=>[p.slot,p.hedef]));
  const komsu=[];
  if(h.slot%sutun)komsu.push(h.slot-1);
  if(h.slot%sutun<sutun-1)komsu.push(h.slot+1);
  // A diagonal is allowed only through an empty square. Two animals cannot
  // cross through the same corner while changing rows.
  if(!suru.some(p=>p.hedef!==null)){
   const dikey=h.slot<sutun?sutun:-sutun;
   for(const yan of [...komsu]){
    if(!dolu.has(yan)&&!dolu.has(h.slot+dikey))komsu.push(yan+dikey);
   }
  }
  const bos=komsu.filter(s=>s>=0&&s<sutun*2&&!dolu.has(s));
  const ileri=bos.filter(s=>s!==h.onceki);
  const adaylar=ileri.length?ileri:bos;
  return adaylar[Math.floor(Math.random()*adaylar.length)];
 }
 const ikili=modal?null:ikiliKur({alan,suru,nokta,yerlestir,yuzResmi});
 const sinir=kartlar.length>=7?2:1;
 let son=performance.now();
 function kare(simdi){
  if(!alan.isConnected)return;
  const dt=Math.min(60,simdi-son);son=simdi;
  if(!document.hidden&&!azalt.matches&&!modal)for(const h of suru){
   if(!h.hazir||h.kilitli||h.oyunda||h.el.matches(':hover,:active,:focus-within'))continue;
   if(h.hedef===null){
    h.bekle-=dt;
    if(h.bekle>0||ikili.surer())continue;
    const yolda=suru.filter(p=>p.hedef!==null);
    if(yolda.length>=sinir || yolda.some(p=>Math.floor(p.slot/sutun)===Math.floor(h.slot/sutun)||Math.floor(p.hedef/sutun)===Math.floor(h.slot/sutun)))continue;
    const hedef=sec(h);
    if(hedef===undefined){h.bekle=350;continue;}
    h.hedef=hedef;h.t=0;
    const a=nokta(h.slot),b=nokta(hedef);
    h.sure=h.hiz*Math.hypot((b.x-a.x)*sutun/100,(b.y-a.y)/65);
    const yon=Math.sign(b.x-a.x);
    h.el.style.setProperty('--yon',String(yon*h.tabanYon));
    h.el.dataset.bakis=yon>0?'sag':'sol';
    h.el.style.setProperty('--egim',Math.sign(b.y-a.y)*h.tabanYon*3+'deg');
    h.el.classList.add('yoneldi');
    h.hazirlik=260;
   }
   if(h.hazirlik>0){h.hazirlik-=dt;continue;}
   h.el.classList.add('adimli');
   h.t=Math.min(1,h.t+dt/h.sure);
   const f=h.t*h.t*(3-2*h.t),a=nokta(h.slot),b=nokta(h.hedef);
   yerlestir(h,{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
   h.el.classList.toggle('ters-adim',Math.floor(h.t*h.sure/185)%2===1);
   if(h.t===1){
    h.onceki=h.slot;h.slot=h.hedef;h.hedef=null;
    h.bekle=11000+Math.random()*15000;
    h.el.classList.remove('adimli','ters-adim','yoneldi');
   }
  }
  if(!modal)requestAnimationFrame(kare);
 }
 if(!modal)requestAnimationFrame(kare);
}
