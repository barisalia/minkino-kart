import './sevme.css';
import {efekt} from '../src/audio/efekt';
import {parkurAdimi,pozlariYukle} from './gezinti.js';
import {sakaPozu} from './saka-pozu.js';
import el from '../assets/ortak/dugme/el.webp?url';
import {dostSesi,esne,hapsu,kikirti,miril,nefesAl,sesleriHazirla} from './sevme-ses.js';

// Her dostun sevdiği ve gıdıklandığı yer kendine özeldir ve hiç değişmez: çocuk onu gerçekten tanır.
const YERLER=['tepe','yanak','karin'];
const CIFTLER=[['tepe','karin'],['yanak','karin'],['karin','tepe'],['tepe','yanak'],['karin','yanak'],['yanak','tepe']];
export function huyu(model){
 const [sevdigi,gidik]=CIFTLER[(model.index+model.tur.length*2+model.tur.charCodeAt(0))%CIFTLER.length];
 return {sevdigi,gidik,oteki:YERLER.find(y=>y!==sevdigi&&y!==gidik)};
}
export const TANIMA=['sevdigi','gidik','burun'];

const sinir=(v,a,b)=>Math.max(a,Math.min(b,v));
const yumusak=p=>p*p*(3-2*p);
const PI=Math.PI;
const elGosterilen=new Set(); // el her dostta yalnız bir kez yol gösterir

function parcaUcur(sahne,url,x,y,{boy=34,dx=0,dy=-70,don=0,ms=900,sinif='sevme-kalbi',yay=0}={}){
 const s=sahne.getBoundingClientRect(),im=new Image();
 im.src=url;im.alt='';im.className='sevme-parca '+sinif;
 im.style.left=(x-s.left)+'px';im.style.top=(y-s.top)+'px';im.style.width=boy+'px';
 sahne.append(im);
 const kare=p=>`translate(-50%,-50%) translate(${dx*p}px,${dy*p-Math.sin(p*PI)*yay}px) rotate(${don*p}deg)`;
 im.animate([0,.15,.35,.6,.8,1].map(p=>({offset:p,transform:kare(p)+` scale(${p===0?.3:p<.3?1.12:1})`,opacity:p===0?.2:p===1?0:1})),{duration:ms,easing:'linear',fill:'both'}).finished.finally(()=>im.remove()).catch(()=>{});
 return im;
}
// Gece uyuyan dost sevilince uyanmaz: mırlar, kalbi uçar.
// Örtüsü yoksa ilk iki dokunuş üstünü örter ve başlığını takar (ort).
export function uykudaSev({sahne,tur,kalp,ort,signal}){
 const govde=sahne.querySelector('.buyuk');let son=0;
 sesleriHazirla(tur);
 const sev=e=>{
  if(e.type==='pointermove'&&!e.buttons)return;
  const r=(govde.querySelector('.cizili-uyku')||govde).getBoundingClientRect(),an=performance.now();
  if(an-son<320||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;
  son=an;if(e.type==='pointerdown'&&ort())son+=420;
  miril(tur);parcaUcur(sahne,kalp,e.clientX,e.clientY-14,{boy:34,dx:(Math.random()-.5)*50,dy:-90,ms:1100});
 };
 for(const ad of ['pointerdown','pointermove'])sahne.addEventListener(ad,sev,{signal});
}

export function sevmeBagla({sahne,model,yuzResmi,yatanCizim,resimler,taninan,sevildi,tanindi,signal}){
 const tur=model.tur,balikMi=model.ortam==='golet',kopekMi=tur==='kopek';
 const govde=sahne.querySelector('.buyuk'),yatak=sahne.querySelector('.yatak');
 const yuz=govde.querySelector(kopekMi?'.kafa.normal':'img.yuz:not(.camur-katmani),img.butun-balik:not(.camur-katmani):not(.balik-taci)');
 if(!yuz)return;
 sesleriHazirla(tur);
 const huy=huyu(model),azalt=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const baslar=kopekMi?[govde.querySelector('.kafa-grup')]:balikMi?[]:[...govde.querySelectorAll('.kukla-ic>.yuz')];
 const bedenler=kopekMi?[govde.querySelector('.govde')]:balikMi?[yuz]:[...govde.querySelectorAll('.kukla-ic>.beden')];
 const bilinen=new Set(taninan),saka=azalt?null:sakaPozu(govde);
 let basili=null,mesgul=false,oksama=0,gidikSayisi=0,hapsuSayisi=0,sonKalp=0,sonSes=0,dinlen=0,yatiyor=false,uykuSonu=0,ipucuVeriyor=false,ipucuSaat=0,dokundu=false,adimHazir=false,gosteriNo=0;
 govde.classList.add('oksanabilir');
 if(!bilinen.size)govde.classList.add('tanisma');
 govde.tabIndex=0;govde.setAttribute('role','button');govde.setAttribute('aria-label',model.ad+', okşa, gıdıkla ya da burnuna dokun');

 if(['kopek','kedi'].includes(tur)&&!azalt&&!govde.querySelector('.giyili,.camur-katmani')){
  govde.classList.add('mini-adim');govde.dataset.aile=tur;parkurAdimi(govde,tur);
  pozlariYukle(tur,govde).then(()=>{adimHazir=true;}).catch(()=>{});
 }

 /* ---------- yüz, baş, gövde ---------- */
 let yuzAdi='normal';
 function yuzYap(ad){
  if(yuzAdi===ad)return;yuzAdi=ad;
  if(kopekMi)govde.dataset.yuz=ad;else yuz.src=yuzResmi(ad);
 }
 // Çizim hiç esnemez, bükülmez, dönmez: baş ve gövde yalnız yer değiştirir ya da öbür yana döner.
 const basi=(x=0,y=0)=>{for(const b of baslar)b.style.translate=x||y?x+'% '+y+'%':'';};
 const koy=(x=0,y=0,yon=1)=>{govde.style.transform=`translate(${x}px,${y}px)`+(yon<0?' scaleX(-1)':'');};
 const adim=(p,kac)=>{if(!adimHazir)return;govde.classList.add('adimli');govde.classList.toggle('ters-adim',Math.floor(p*kac)%2===1);};
 const adimBitir=()=>govde.classList.remove('adimli','ters-adim');
 function toparla(){
  govde.style.transform='';basi();
  sahne.classList.remove('saklanir');saka?.goster(false);
  adimBitir();yuzYap('normal');govde.classList.remove('oksaniyor','kikirdiyor','yatti','gosteride');
  pozKaldir();yatiyor=false;ipucuVeriyor=false;ipucuKur();
 }
 function kareler(ms,ciz){
  const no=gosteriNo;
  return new Promise((bitti,durdu)=>{
   let ilk;
   (function kare(t){
    if(signal.aborted||!govde.isConnected||no!==gosteriNo){durdu(new Error('gösteri bitti'));return;}
    if(t===undefined){requestAnimationFrame(kare);return;}
    ilk??=t;const p=Math.min(1,(t-ilk)/ms);const erken=ciz(p)===true;
    if(p<1&&!erken)requestAnimationFrame(kare);else bitti();
   })();
  });
 }
 // Çocuk dostu yatağa çekince süren şaka hemen kesilir.
 function kes(){gosteriNo++;mesgul=false;oksama=0;gidikSayisi=0;clearTimeout(dinlen);toparla();}
 const bekle=ms=>kareler(ms,()=>{});
 async function gosteri(oyna){
  if(mesgul)return;
  mesgul=true;clearTimeout(dinlen);clearTimeout(ipucuSaat);govde.classList.remove('kikirdiyor');govde.classList.add('oksaniyor','gosteride');basi();gosteriNo++;ipucuVeriyor=false;
  const no=gosteriNo;
  // Ne olursa olsun dost kilitli kalmaz: gösteri yarıda kalırsa da yerine döner.
  try{await oyna();}catch{if(signal.aborted)return;}
  if(no!==gosteriNo||signal.aborted)return;
  mesgul=false;oksama=0;toparla();
 }

 /* ---------- çizilmiş yatış pozları ---------- */
 // Çizimler baştan yüklenip görünmeden bekler; ilk gösterilişte dost bir an bile kaybolmaz.
 const yatis=document.createElement('div');
 yatis.className='sevme-yatis yatis-'+tur;yatis.setAttribute('aria-hidden','true');yatis.innerHTML=balikMi||azalt?'':yatanCizim()||'';
 const pozlar=[...yatis.querySelectorAll('.uyku-karesi:not(.nefes)')];
 if(pozlar.length)govde.append(yatis);
 const pozHazir=Promise.all(pozlar.map(im=>im.decode())).catch(()=>{});
 const pozKaldir=()=>govde.classList.remove('yatti');
 function poz(kare){
  if(!pozlar.length||!pozlar.every(im=>im.complete&&im.naturalWidth))return 0;
  yatis.dataset.kare=kare;govde.classList.add('yatti');
  return pozlar.length;
 }

 /* ---------- ölçü ---------- */
 const kutu=el=>el.getBoundingClientRect();
 function birlesik(liste){
  const k=liste.filter(Boolean).map(kutu);
  const left=Math.min(...k.map(r=>r.left)),right=Math.max(...k.map(r=>r.right)),top=Math.min(...k.map(r=>r.top)),bottom=Math.max(...k.map(r=>r.bottom));
  return {left,right,top,bottom,width:right-left,height:bottom-top};
 }
 const kulaklar=[...govde.querySelectorAll('.kulak')];
 const basKutusu=()=>balikMi?kutu(yuz):birlesik([yuz,...kulaklar]);
 const tamKutu=()=>birlesik([yuz,...kulaklar,...bedenler]);
 function burunNoktasi(){
  const r=kutu(yuz);
  const [x,y]=balikMi?[.05,.55]:({kopek:[.5,.60],kedi:[.62,.70],tavsan:[.58,.80],hamster:[.62,.62],kus:[.72,.66],civciv:[.52,.64],ordek:[.68,.70],kirpi:[.5,.66],kaplumbaga:[.64,.62],geko:[.62,.66]})[tur];
  return {x:r.left+r.width*x,y:r.top+r.height*y,r:Math.max(22,r.width*(balikMi?.12:.13))};
 }
 function yerNoktasi(yer){
  const b=basKutusu(),g=birlesik(bedenler);
  if(balikMi)return yer==='tepe'?{x:b.left+b.width*.45,y:b.top+b.height*.2}:yer==='yanak'?{x:b.left+b.width*.3,y:b.top+b.height*.62}:{x:b.left+b.width*.8,y:b.top+b.height*.5};
  if(yer==='tepe')return {x:b.left+b.width*.5,y:b.top+b.height*.16};
  if(yer==='yanak')return {x:b.left+b.width*.24,y:b.top+b.height*.72};
  return {x:g.left+g.width*.45,y:Math.max(b.bottom+g.height*.12,g.top+g.height*.6)};
 }
 function neresi(x,y){
  const n=burunNoktasi();
  if(Math.hypot(x-n.x,y-n.y)<n.r)return 'burun';
  const b=basKutusu();
  if(balikMi)return x>b.left+b.width*.62?'karin':y<b.top+b.height*.42?'tepe':'yanak';
  if(y>b.bottom-b.height*.03||(['kaplumbaga','geko'].includes(tur)&&x>b.right-b.width*.05))return 'karin';
  return y<b.top+b.height*.40?'tepe':'yanak';
 }
 // Parmak sevdiği ya da gıdıklandığı yerin biraz dışına değse de orası sayılır.
 function dokunulan(x,y){
  const yer=neresi(x,y);
  if(yer!==huy.oteki)return yer;
  const pay=basKutusu().width*.15,yakin=[[0,-pay],[0,pay],[-pay,0],[pay,0]].map(([a,b])=>neresi(x+a,y+b));
  const aday=['sevdigi','gidik'].filter(ne=>yakin.includes(huy[ne]));
  return huy[aday.find(ne=>!bilinen.has(ne))||aday[0]]||yer;
 }

 /* ---------- küçük eşyalar ---------- */
 const ucur=(url,x,y,ayar)=>parcaUcur(sahne,url,x,y,ayar);
 const olcek=()=>kutu(sahne).height/560;
 function kalp(x,y,zorla=false){
  const an=performance.now();
  if(!zorla&&an-sonKalp<150)return;sonKalp=an;
  ucur(resimler.kalp,x+(Math.random()-.5)*26,y-14,{boy:sinir((26+Math.random()*18)*olcek(),20,52),dx:(Math.random()-.5)*60,dy:-90*olcek(),don:(Math.random()-.5)*40,ms:1000});
 }
 /* Yeni öğrenilen şeyin kalbi, dosttan adının yanına uçar ve orada kalır. */
 function ogren(ne,x,y){
  if(bilinen.has(ne))return;
  bilinen.add(ne);govde.classList.remove('tanisma');tanindi(ne);
  const yer=document.querySelector(`.tanima [data-ne="${ne}"]`);
  if(!yer)return;
  const r=kutu(yer),im=new Image();
  im.src=resimler.kalp;im.alt='';im.className='tanima-ucan';document.body.append(im);
  const boy=Math.max(48,r.width*2),orta={x:r.left+r.width/2,y:r.top+r.height/2};
  im.style.width=boy+'px';
  const kon=(px,py,b)=>`translate(${px-boy/2}px,${py-boy/2}px) scale(${b})`;
  im.animate([{transform:kon(x,y,.3)},{transform:kon(x,y-50,1.25),offset:.3},{transform:kon((x+orta.x)/2,Math.min(y-50,orta.y+90),1),offset:.65},{transform:kon(orta.x,orta.y,r.width/boy)}],{duration:azalt?1:950,easing:'ease-in-out',fill:'both'}).finished.finally(()=>{
   im.remove();yer.classList.add('dolu','yeni');efekt.yildiz(bilinen.size-1);
   if(bilinen.size===TANIMA.length)setTimeout(()=>dostOldu(),500);
  }).catch(()=>{});
 }
 function dostOldu(){
  if(signal.aborted)return;
  document.querySelector('.tanima')?.classList.add('tamam');
  const sevin=async()=>{
   yuzYap('sevin');efekt.dogru();dostSesi(tur);
   const r=tamKutu();
   for(let i=0;i<9;i++)setTimeout(()=>!signal.aborted&&kalp(r.left+r.width*(i%3+.5)/3,r.top+r.height*(.2+.2*(i%4)),true),i*90);
   await kareler(1300,p=>koy(0,-Math.abs(Math.sin(p*PI*3))*r.height*.22*(1-p*.35)));
  };
  const dene=()=>{if(signal.aborted)return;if(mesgul||basili)setTimeout(dene,250);else if(!azalt)void gosteri(sevin);};
  dene();
 }

 /* ---------- sevdiği yer ---------- */
 function sevdir(x,y,miktar){
  oksama+=miktar;
  yuzYap('uyku');govde.classList.add('oksaniyor');
  // Başını okşayan ele doğru uzatır.
  const b=basKutusu(),yan=sinir((x-b.left-b.width/2)/(b.width/2),-1,1);
  if(balikMi)koy(yan*8,0);else if(huy.sevdigi==='karin')basi(0,3);else basi(yan*4,2);
  kalp(x,y);
  const an=performance.now();
  if(an-sonSes>620){sonSes=an;miril(tur);}
  ogren('sevdigi',x,y);
  if(oksama>=6)void gosteri(mayis);
 }
 async function mayis(){
  // Uzun uzun okşanan dost esner, olduğu yere kıvrılır. Uykusunda sevilince uyanmaz, mayışır.
  const r=tamKutu(),s=kutu(sahne);
  yuzYap('uyku');esne(tur);
  if(balikMi){
   const alt=Math.max(0,s.bottom-r.bottom-r.height*.16-6);
   await kareler(1100,p=>koy(Math.sin(p*PI*3)*12*(1-p),alt*yumusak(p)));
   yatiyor=true;await uyu();yatiyor=false;
   dostSesi(tur);yuzYap('sevin');efekt.baloncuk();
   for(let i=0;i<5;i++)ucur(resimler.kucukKabarcik,r.left+20,r.top+r.height*.6+alt,{boy:18+i*6,dx:-20+i*14,dy:-130-i*22,ms:900+i*110,sinif:''});
   await kareler(620,p=>koy(0,alt*(1-yumusak(p))));
   return;
  }
  basi(0,4);await bekle(420);await Promise.race([pozHazir,bekle(800)]);basi();
  // Köpek ve kedinin dört ayrı uyku karesi var: uykulu, esneyen, uzanan, kıvrılan.
  const kac=poz(0);
  if(kac>1)for(const [n,ms] of [[0,380],[1,620],[2,420]]){poz(n);await bekle(ms);}
  if(kac)poz(kac-1);else basi(0,4);
  yatiyor=true;await uyu();yatiyor=false;
  if(kac>1){poz(0);await bekle(320);}
  pozKaldir();basi();yuzYap('sevin');dostSesi(tur,{hiz:1.06});efekt.firt();
  await zipla(480,0,0,r.height*.22);await bekle(220);
 }
 async function uyu(){
  const r=tamKutu(),bas=performance.now();let z=0;uykuSonu=bas+2600;
  await new Promise((bitti,durdu)=>{
   const no=gosteriNo;
   (function kare(){
    if(signal.aborted||!govde.isConnected||no!==gosteriNo){durdu(new Error('gösteri bitti'));return;}
    const an=performance.now();
    if(an-bas>z*850+200){z++;ucur(resimler.kalp,r.left+r.width*.6,r.top+r.height*.45,{boy:18+(z%4)*5,dx:26+(z%4)*8,dy:-90,ms:1300});}
    if(an>uykuSonu)bitti();else requestAnimationFrame(kare);
   })();
  });
 }
 function uykudaSevil(x,y){
  kalp(x,y);const an=performance.now();
  if(an-sonSes>620){sonSes=an;miril(tur);}
  // Sevildikçe biraz daha uyur, ama hep uyuyup kalmaz.
  if(!uykuUzadi){uykuUzadi=an;}
  if(an-uykuUzadi<5000)uykuSonu=Math.max(uykuSonu,an+1300);
 }
 let uykuUzadi=0;

 /* ---------- gıdık ---------- */
 function gidikla(x,y,miktar){
  gidikSayisi+=miktar;
  yuzYap('sevin');govde.classList.add('oksaniyor','kikirdiyor');
  const an=performance.now();
  if(an-sonSes>430){sonSes=an;kikirti(tur);}
  if(gidikSayisi>=2.2){gidikSayisi=0;ogren('gidik',x,y);void gosteri(sakalar[tur]);}
 }
 const cerceve=()=>{const s=kutu(sahne),r=tamKutu();return {s,r,W:s.width,H:s.height,sol:r.right-s.left+12,sag:s.right-r.left+12,ust:r.bottom-s.top+12,alt:s.bottom-r.top+24};};
 // Yatağın durmadığı taraf: şaka eşyaların üstüne taşmaz.
 const bosYan=()=>yatak&&kutu(yatak).left>tamKutu().left?-1:1;
 const zipla=(ms,a,b,h,yon=1)=>kareler(ms,p=>koy(a+(b-a)*p,-Math.sin(p*PI)*h,yon));
 // Yürüyen pozu olan dost yürür, olmayan küçük zıplayışlarla gider.
 const git=(ms,a,b,yon=Math.sign(b-a)||1)=>{const n=Math.max(2,Math.round(ms/130)),h=tamKutu().height*(adimHazir&&!govde.matches('.adimsiz')?.012:.05);return kareler(ms,p=>{adim(p,n);koy(a+(b-a)*p,-Math.abs(Math.sin(p*PI*n))*h,yon);}).then(adimBitir);};
 // Saklanan tavşanın ne kadarı görünür (boyuna göre): önce kulaklar, sonra gözler. Kulağı sarkık olanın tepesi görünür.
 const [KULAK,GOZ]={'tavsan-2':[.15,.34],'tavsan-3':[.2,.48],'tavsan-4':[.17,.45],'tavsan-5':[.17,.45],'tavsan-6':[.21,.43]}[model.id]||[.27,.58];let bulununca;
 // Hiçbir şaka iki saniyeyi geçmez (saklanan tavşan üç); yalnız eldeki pozlar, yüzler ve yer değiştirme kullanılır.
 const sakalar={
  async kopek(){ // kuyruğunun peşinde bir o yana bir bu yana koşar
   const {r,W}=cerceve(),en=Math.min(r.width*.42,(W-r.width)/2);dostSesi(tur,{hiz:1.12});efekt.firt();
   await kareler(1500,p=>{const a=p*PI*4;adim(p,12);koy(Math.sin(a)*en,-Math.abs(Math.sin(p*PI*12))*r.height*.02,Math.cos(a)>=0?1:-1);});
   adimBitir();koy();yuzYap('uyku');await bekle(200);yuzYap('sevin');dostSesi(tur);await bekle(220);
  },
  async kedi(){ // sinsice yürür, boşluğa atlar, hiçbir şey olmamış gibi döner
   const {r,W}=cerceve(),yon=bosYan(),yol=yon*Math.min(r.width*.8,W/2-r.width*.5);
   yuzYap('normal');await git(520,0,yol*.3,yon);
   dostSesi(tur,{hiz:1.1});efekt.firt();yuzYap('sevin');await zipla(360,yol*.3,yol,r.height*.24,yon);efekt.pof();
   yuzYap('normal');await bekle(220);await git(560,yol,0,-yon);koy();yuzYap('uyku');await bekle(240);
  },
  async tavsan(){ // rafın arkasına iner, yalnız kulakları görünür; kulağına dokunan onu hop diye çıkarır
   sahne.classList.add('saklanir');
   const {r,s,W,alt}=cerceve(),yer=bosYan()*Math.min(W*.3,r.width*(.7+Math.random()*.6)),boy=alt-(s.bottom-r.bottom),y=c=>alt-boy*c;
   let c=0,bulundu=false;
   // Bulununca o anki hareket hemen biter.
   const cik=async(ms,ne)=>{if(!bulundu)await kareler(ms,p=>{if(bulundu)return true;c=ne(p);koy(yer,y(c));});};
   dostSesi(tur,{hiz:1.1});efekt.firt();
   await kareler(380,p=>koy(0,p<.4?-Math.sin(p/.4*PI/2)*r.height*.14:-r.height*.14+(alt+r.height*.14)*((p-.4)/.6)**2));
   yuzYap('normal');await bekle(140);efekt.tink();
   bulununca=()=>{bulundu=true;};govde.classList.add('kulagi-gorunur');
   try{
    await cik(260,p=>KULAK*yumusak(p));
    await cik(760,p=>KULAK-.05*Math.max(0,Math.sin(p*PI*4-PI)));
    await cik(620,p=>KULAK+(GOZ-KULAK)*yumusak(p));await cik(300,()=>GOZ);
   }finally{bulununca=undefined;govde.classList.remove('kulagi-gorunur');}
   yuzYap('sevin');efekt.firt();
   if(bulundu){kikirti(tur);const k=tamKutu();for(const o of [.25,.5,.75])kalp(k.left+k.width*o,k.top+k.height*.2,true);}
   const c0=c,ust=bulundu?.5:.3;
   await kareler(bulundu?520:440,p=>koy(yer*(1-p),y(c0)*(1-p)-Math.sin(p*PI)*r.height*ust));efekt.pof();
  },
  async hamster(){ // sakladığı mısırları her zıplayışta saçar
   const {r,s}=cerceve();yuzYap('normal');await bekle(160);yuzYap('sevin');
   for(let k=0;k<3;k++){
    const n=burunNoktasi(),zemin=s.bottom-(n.y+r.height*.1)-14;efekt.baloncuk();
    for(const yan of [-1,1])ucur(resimler.tane,n.x,n.y+r.height*.08,{boy:Math.max(30,r.height*.17),dx:yan*r.width*(.6+.3*k),dy:zemin,yay:r.height*(.22+.08*k),don:yan*(200+60*k),ms:950,sinif:''});
    await zipla(420,0,0,r.height*(.08+.04*k));
   }
   dostSesi(tur,{hiz:1.1});await bekle(260);
  },
  async kus(){ // uçup gider, öbür yandan geri konar
   const c=cerceve(),{r,W}=c,yan=bosYan(),ust=c.ust*(saka?1.22:1),cirp=p=>saka?Math.sin(p*PI*6)*r.height*.03:0;dostSesi(tur);efekt.firt();
   // Yerden kesilince kanatlarını açar, konmadan hemen önce toplar.
   await kareler(520,p=>{saka?.goster(p>.13);koy(yan*r.width*.6*p,-ust*p*p+cirp(p),yan);});await bekle(220);dostSesi(tur,{hiz:1.15});
   const x=-yan*Math.min(W*.3,r.width);
   await kareler(560,p=>{saka?.goster(p<.76);koy(x*(1-p),-ust*(1-p)*(1-p)+cirp(p)*(1-p),yan);});efekt.pof();
   await zipla(230,0,0,r.height*.1,yan);await zipla(230,0,0,r.height*.06);
  },
  async civciv(){ // her zıplayışı biraz daha yüksek
   const {r,ust}=cerceve();
   for(const [h,ms] of [[.12,260],[.28,340]]){dostSesi(tur,{hiz:1+h,sure:.5});efekt.tink();await zipla(ms,0,0,r.height*h);}
   dostSesi(tur,{hiz:1.4});efekt.firt();
   await kareler(420,p=>koy(0,-ust*p*(2-p)));await bekle(240);
   await kareler(380,p=>koy(0,-ust*(1-p*p)));efekt.pof();await bekle(260);
  },
  async ordek(){ // bir sağa bir sola dönerek dans eder
   const {r}=cerceve();
   for(let i=0;i<6;i++){const yon=i%2?1:-1;if(i%2===0)dostSesi(tur,{hiz:1.05+i*.06,sure:.5});await zipla(290,yon*r.width*(i?-.1:0),yon*r.width*(i<5?.1:0),r.height*.06,yon);}
  },
  async kirpi(){ // top olur, yuvarlanıp gelir, birden açılır
   const {r,W}=cerceve();
   if(saka){
    const yon=bosYan(),cap=r.height*.79,yol=yon*Math.min(r.width*1.1,W/2-r.width*.6),aci=yol/cap*2*180/PI;
    yuzYap('uyku');await bekle(170);efekt.pof();saka.goster(true);await bekle(150);efekt.firt();
    const yuvarlan=(ms,a,b)=>kareler(ms,p=>{const q=a+(b-a)*yumusak(p);koy(yol*q);saka.dondur(aci*q);});
    await yuvarlan(520,0,1);await yuvarlan(520,1,0);await bekle(80);
    saka.goster(false);yuzYap('sevin');efekt.baloncuk();kikirti(tur);await zipla(300,0,0,r.height*.18);return;
   }
   for(let i=0;i<2;i++){
    efekt.pof();if(!poz(0))yuzYap('uyku');await bekle(i?380:560);
    pozKaldir();yuzYap('sevin');efekt.baloncuk();if(i)dostSesi(tur);else kikirti(tur);await zipla(300,0,0,r.height*(.08+.1*i));
   }
  },
  async kaplumbaga(){ // birden rüzgâr gibi gider, öbür yandan ağır ağır döner
   const {r,sol,sag}=cerceve(),yon=bosYan();yuzYap('normal');await bekle(160);yuzYap('sevin');efekt.firt();dostSesi(tur,{hiz:1.2});
   await kareler(360,p=>koy(yon*(yon>0?sag:sol)*p*p,0,-yon));await bekle(220);
   const bas=-yon*(yon>0?sol:sag);yuzYap('uyku');
   await kareler(1100,p=>koy(bas*(1-p),-Math.abs(Math.sin(p*PI*5))*r.height*.02,-yon));yuzYap('sevin');
  },
  async geko(){ // bir yandan çıkar, öbür kenardan başını uzatır
   const {r,sol,sag}=cerceve();efekt.firt();dostSesi(tur,{hiz:1.1});
   await kareler(340,p=>koy(sag*p*p,0,-1));
   const kenar=(yon,c)=>yon<0?-sol+r.width*.6*c:sag-r.width*.6*c;
   yuzYap('normal');efekt.tink();
   await kareler(170,p=>koy(kenar(-1,p),0,-1));await bekle(230);await kareler(130,p=>koy(kenar(-1,1-p),0,-1));
   yuzYap('sevin');efekt.baloncuk();
   await kareler(170,p=>koy(kenar(1,p)));await bekle(230);
   await kareler(420,p=>koy(kenar(1,1)*(1-p),-Math.sin(p*PI)*r.height*.2));efekt.pof();
  },
  async balik(){ // koca bir baloncuk üfler, peşinden yüzüp burnuyla patlatır
   const {r,s}=cerceve(),b=new Image(),boy=r.height*.75,x0=r.left-s.left+r.width*.02,y0=r.top-s.top+r.height*.5;
   b.src=resimler.kabarcik;b.alt='';b.className='sevme-parca dev-kabarcik';b.style.width=boy+'px';b.style.left=x0+'px';b.style.top=y0+'px';sahne.append(b);
   const kon=(x,y,o)=>{b.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) scale(${o})`;},ust=-Math.min(r.top-s.top,r.height*.55);
   try{
    yuzYap('normal');kon(0,0,.05);
    for(const [a,c] of [[.05,.3],[.3,.6],[.6,1]]){efekt.baloncuk();await kareler(170,p=>kon(-boy*.5*c*p-boy*.5*a*(1-p),0,a+(c-a)*yumusak(p)));}
    await kareler(420,p=>{kon(-boy*.5,ust*yumusak(p),1);koy(0,ust*.8*p*p);});
    yuzYap('sevin');await kareler(120,p=>koy(-r.width*.05*p,ust*.8));
   }finally{b.remove();}
   efekt.pof();
   for(let i=0;i<7;i++)ucur(resimler.kucukKabarcik,s.left+x0-boy*.5,s.top+y0+ust,{boy:16+(i%3)*9,dx:(i-3)*26,dy:-30-(i%3)*24,ms:700,sinif:''});
   dostSesi(tur);await kareler(480,p=>koy(-r.width*.05*(1-p),ust*.8*(1-yumusak(p))));
  },
  async beta(){ // bir yandan yüzüp gider, öbür yandan gelir
   const {r,sol,sag}=cerceve();dostSesi(tur);efekt.firt();
   for(let i=0;i<6;i++)ucur(resimler.kucukKabarcik,r.left+r.width*(.2+.12*i),r.top+r.height*.6,{boy:14+(i%3)*9,dx:(i-2)*24,dy:-120,ms:800+i*90,sinif:''});
   await kareler(560,p=>koy(-sol*p*p));await bekle(200);yuzYap('sevin');efekt.baloncuk();
   await kareler(900,p=>koy(sag*(1-p)*(1-p),Math.sin(p*PI*2)*r.height*.06*(1-p)));
  }
 };

 /* ---------- burun ---------- */
 async function hapsir(x,y){
  const {r,s}=cerceve(),guc=hapsuSayisi%3+1;hapsuSayisi++;
  yuzYap('uyku');nefesAl(tur,.3+.1*guc);
  await kareler(320+90*guc,p=>{const t=Math.sin(p*PI*12)*.8;if(balikMi)koy(6*p+t);else basi(-3*p+t,-3*p);});
  yuzYap('sevin');hapsu(tur,guc);ogren('burun',x,y);basi(4,4);
  const n=burunNoktasi();
  if(balikMi)for(let i=0;i<4+guc*2;i++)ucur(resimler.kucukKabarcik,n.x,n.y,{boy:12+Math.random()*20,dx:-40-Math.random()*110,dy:-30-Math.random()*110,ms:800,sinif:''});
  // Üçüncü hapşırık dostu havaya fırlatır.
  const ust=guc<3?r.height*.06*guc:Math.min(r.height*.6,Math.max(30,r.top-s.top+r.height*.1));
  if(guc===3)efekt.firt();
  await zipla(guc<3?300:620,0,0,ust);if(guc===3)efekt.pof();
  basi();kikirti(tur);await bekle(320);
 }

 /* ---------- ipucu: dost bilinmeyen yerini kendisi uzatır ---------- */
 async function uzat(ne,ms=900){
  const {r}=cerceve(),yer=ne==='burun'?'burun':huy[ne],ileri=p=>yumusak(Math.min(1,p*4,(1-p)*4));
  await kareler(ms,p=>{
   const e=ileri(p),iki=Math.abs(Math.sin(p*PI*2));
   if(balikMi)koy((yer==='karin'?10:-10)*(yer==='tepe'?0:e),yer==='tepe'?10*e:0);
   else if(yer==='karin')koy(0,-iki*r.height*.05);
   else if(yer==='burun')basi(0,3*iki);
   else basi(yer==='yanak'?-8*e:0,yer==='tepe'?9*e:0);
  });
 }
 async function gosterir(x,y){
  // Öteki yerine dokununca sevinir, sonra sevdiği yeri uzatır.
  const {r}=cerceve();yuzYap('sevin');kalp(x,y,true);efekt.tink();await zipla(240,0,0,r.height*.05);
  yuzYap('normal');const n=yerNoktasi(huy.sevdigi);
  ucur(resimler.kalp,n.x,n.y,{boy:Math.max(34,r.height*.16),dy:-8,ms:1200});
  await uzat('sevdigi',1000);
 }
 function ipucuKur(){
  clearTimeout(ipucuSaat);
  if(azalt||signal.aborted||bilinen.size===TANIMA.length)return;
  ipucuSaat=setTimeout(async()=>{
   if(mesgul||basili||signal.aborted||!govde.isConnected)return;
   const ne=TANIMA.find(n=>!bilinen.has(n)),no=gosteriNo;ipucuVeriyor=true;
   try{
    if(ne==='gidik')yuzYap('sevin');
    if(ne==='sevdigi'){const n=yerNoktasi(huy.sevdigi);kalp(n.x,n.y,true);}
    await uzat(ne,1300);
   }catch{return;}
   if(no===gosteriNo&&!mesgul&&!basili)toparla();
  },5200);
 }
 // İlk tanışmada el bir kez okşar ve gıdıklar; çocuk dokununca hemen çekilir.
 async function elGoster(){
  const im=new Image();im.src=el;im.alt='';im.className='sevme-eli';im.setAttribute('aria-hidden','true');
  const no=gosteriNo,bitir=new AbortController(),dur=()=>{im.remove();bitir.abort();if(ipucuVeriyor)kes();};
  try{await im.decode();}catch{return;}
  if(signal.aborted||dokundu||mesgul||no!==gosteriNo)return;
  ipucuVeriyor=true;elGosterilen.add(model.id);document.body.append(im);
  for(const ad of ['pointerdown','keydown'])addEventListener(ad,dur,{capture:true,signal:bitir.signal});
  signal.addEventListener('abort',()=>im.remove(),{once:true,signal:bitir.signal});
  const kon=(n,x,y)=>{im.style.transform=`translate(${n.x+x}px,${n.y+y}px) translate(-40%,0)`;};
  try{
   const a=yerNoktasi(huy.sevdigi),c=yerNoktasi(huy.gidik),en=basKutusu().width*.12;
   kon(a,0,0);await bekle(260);yuzYap('uyku');
   await kareler(1300,p=>{const x=Math.sin(p*PI*4);kon(a,x*en,0);if(!balikMi)basi(x*3,1);});basi();
   yuzYap('normal');await kareler(420,p=>{const e=yumusak(p);kon({x:a.x+(c.x-a.x)*e,y:a.y+(c.y-a.y)*e},0,0);});
   yuzYap('sevin');await kareler(900,p=>kon(c,0,Math.abs(Math.sin(p*PI*3))*18));
  }catch{im.remove();bitir.abort();return;}
  im.remove();bitir.abort();toparla();
 }

 /* ---------- dokunuş ---------- */
 function dokun(x,y,yer,miktar){
  if(mesgul){if(bulununca)bulununca();else if(yatiyor)uykudaSevil(x,y);else kalp(x,y);return;}
  uykuUzadi=0;
  sevildi();
  clearTimeout(dinlen);
  if(azalt){yuzYap(yer===huy.sevdigi?'uyku':'sevin');kalp(x,y,true);ogren(yer==='burun'?'burun':yer===huy.gidik?'gidik':'sevdigi',x,y);dinlen=setTimeout(toparla,700);return;}
  if(yer==='burun')void gosteri(()=>hapsir(x,y));
  else if(yer===huy.sevdigi)sevdir(x,y,miktar);
  else if(yer===huy.gidik)gidikla(x,y,miktar);
  else void gosteri(()=>gosterir(x,y));
 }
 function birak(){
  if(mesgul)return;
  clearTimeout(dinlen);dinlen=setTimeout(()=>{if(!mesgul&&!basili&&!ipucuVeriyor)toparla();},900);
 }
 const yatakta=e=>{const r=kutu(yatak);return e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-6&&e.clientY<=r.bottom+6;};
 const uykuVakti=()=>yatak&&!yatak.disabled;
 const dinle=(ad,is)=>govde.addEventListener(ad,is,{signal});
 dinle('dragstart',e=>e.preventDefault());
 dinle('pointerdown',e=>{
  if(e.button!==0||basili)return; // avucu ekrana dayalı çocuk da sevebilir
  dokundu=true;if(ipucuVeriyor)kes();clearTimeout(ipucuSaat);
  const x=e.clientX,y=e.clientY;
  basili={id:e.pointerId,x0:x,y0:y,x,y,yol:0,toplam:0,yer:dokunulan(x,y),tasi:false,kutu:tamKutu(),islendi:false};
  govde.setPointerCapture(e.pointerId);govde.focus({preventScroll:true});efekt.dokunma();
  if(mesgul){dokun(x,y,basili.yer,1);basili.islendi=true;}
 });
 dinle('pointermove',e=>{
  if(basili?.id!==e.pointerId)return;
  const b=basili,x=e.clientX,y=e.clientY,d=Math.hypot(x-b.x,y-b.y);
  // Gece dostu gövdesinin dışına çeken çocuk onu yatağına taşıyordur; içinde gezdiren okşuyordur.
  const k=b.kutu,disari=x<k.left-14||x>k.right+14||y<k.top-14||y>k.bottom+14;
  if(!b.tasi&&uykuVakti()&&disari){b.tasi=true;kes();}
  if(b.tasi){
   govde.style.transform=`translate(${x-b.x0}px,${y-b.y0}px) scale(.88)`;
   yatak.classList.toggle('hedef-yatak',yatakta(e));return;
  }
  b.x=x;b.y=y;if(disari)return;
  b.yol+=d;b.toplam+=d;
  // Yarım baş boyu sürtme, bir dokunuşun yarısı kadar sayılır.
  const adimBoyu=basKutusu().width*.35;
  if(b.toplam>12&&b.yol>=(b.islendi?adimBoyu:12)&&!mesgul){
   // Okşarken parmak burundan geçebilir; hapşırık yalnız burnuna dokununca gelir.
   const yer=dokunulan(x,y);b.yol=0;b.islendi=true;dokun(x,y,yer==='burun'?(b.yer==='burun'?'yanak':b.yer):yer,.55);
  }
 });
 dinle('pointerup',e=>{
  if(basili?.id!==e.pointerId)return;
  const b=basili;basili=null;
  if(b.tasi){const indi=yatakta(e);govde.style.transform='';yatak.classList.remove('hedef-yatak');if(indi)yatak.click();return;}
  if(!b.islendi)dokun(b.x,b.y,b.yer,1.2);
  birak();
 });
 const birakti=()=>{if(!basili)return;if(basili.tasi){govde.style.transform='';yatak.classList.remove('hedef-yatak');}basili=null;birak();};
 dinle('lostpointercapture',birakti);dinle('pointercancel',birakti);
 let klavye=0;
 dinle('keydown',e=>{
  if(e.key!==' '&&e.key!=='Enter')return;
  e.preventDefault();if(e.repeat)return;
  dokundu=true;if(ipucuVeriyor)kes();clearTimeout(ipucuSaat);
  // Klavyeyle sırayla dört yer gezilir.
  const yer=[huy.sevdigi,huy.gidik,huy.gidik,'burun',huy.oteki][klavye++%5],n=yer==='burun'?burunNoktasi():yerNoktasi(yer);
  dokun(n.x,n.y,yer,1.2);birak();
 });
 signal.addEventListener('abort',()=>{clearTimeout(dinlen);clearTimeout(ipucuSaat);},{once:true});
 ipucuKur();
 if(!bilinen.size&&!azalt&&!elGosterilen.has(model.id))setTimeout(()=>{if(!dokundu&&!signal.aborted)void elGoster();},900);

 // Üç huyu da bilinen dost, odasına girilince zıplayıp karşılar.
 if(bilinen.size===TANIMA.length&&!azalt)return {karsila:()=>gosteri(async()=>{
  const r=tamKutu();yuzYap('sevin');dostSesi(tur,{oran:.8});kalp(r.left+r.width*.7,r.top+r.height*.2,true);
  await kareler(720,p=>koy(0,-Math.abs(Math.sin(p*PI*2))*r.height*.10));await bekle(260);
 })};
 return {karsila(){}};
}
