import './bos-an.css';
import {yanYeri} from './kiyafet-yerleri.js';

// Hücreler 627 px. Göz çizgisi değil, patilerin bastığı y=579 hizalandı.
// Satırlar: baş merkezi x, kulak ekseni y, çene y, eğim, profil yönü.
const konum={
 gerinme:[[314,160,383],[313,168,390],[313,177,397],[314,160,371],[310,157,378],[310,144,363],[310,130,341],[310,143,359],[312,153,370],[310,164,385],[310,177,403],[310,240,469]],
 pati:[[314,158,383],[307,165,388,-6],[305,162,392,-11],[292,155,384,-15],[318,151,373,15],[320,149,372,16],[323,148,375,17],[323,148,375,17],[308,161,385,-11],[308,166,386,-6],[313,167,386],[320,164,387,10]],
 kuyruk:[[310,152,381],[324,170,404,5],[387,171,398,0,1],[391,165,385,0,1],[363,160,380,0,1],[314,162,364],[276,165,370,0,-1],[233,164,395,0,-1],[273,164,380,8],[300,152,388],[367,170,399,17],[301,168,393,15]]
};
const izler=[
 ['gerinme',[0,1,2,3,4,5,6,6,6,7,8,9,10,11,11,10,9,1,0]],
 ['kuyruk',[0,1,2,3,4,5,6,7,8,9,10,10,11,11]],
 ['pati',[0,1,2,3,8,9,10,11,4,5,6,7,7,6,5,4,11,10,9,8,3,2,1,0]]
];
const katlar=['tuy','acik','kulak','cizgi','sarkik'];
const dosya=import.meta.glob('./bosta/*.webp',{eager:true,query:'?url',import:'default'});
const resim=(ad,sayfa,kat)=>dosya['./bosta/'+ad+'-'+sayfa+'-'+kat+'.webp'];
const arkaGiysi=new URL('./bosta/gomlek-arka.webp',import.meta.url).href;
const yanGiysi=new URL('../assets/pati-yeni/kiyafet/kopek-0-imza-yan.webp',import.meta.url).href;
const yuzde=x=>100*x/627+'%';
function yukle(url){
 const im=new Image();
 im.src=url;
 return im.decode();
}
export function bosAnlar(sahne,model,kopek,signal){
 const pet=sahne.querySelector('.buyuk'),rig=pet?.querySelector('.kopek-findik .rig');
 // Diğer ırkların yüzünü ve siluetini Fındık'ın çizimiyle değiştirme.
 if(!rig||!kopek||pet.matches('.kirli-tuy,.keyifsiz'))return;
 const hareket=matchMedia('(prefers-reduced-motion: reduce)');
 const kat=document.createElement('div');
 kat.className='bos-an';
 kat.setAttribute('aria-hidden','true');
 const kulak=kopek.kulakTip==='sarkik';
 const ciziliKulak=(ad,sayfa)=>kulak&&ad==='kuyruk'&&sayfa<=2;
 const dosyaYolu=(ad,n,k)=>resim(ciziliKulak(ad,n)&&k!=='on'?'yumusak':ad,n,k);
 const sayfalar=[];
 function hazirla(ad){
  for(const el of sayfalar){el.onPlan?.remove();el.remove();}
  sayfalar.length=0;
  for(let i=1;i<=3;i++){
   const sayfa=document.createElement('div');
   sayfa.className='bos-kalip';
   sayfa.style.opacity='0';
   sayfa.style.setProperty('--hucre','0% 0%');
   if(kulak&&!ciziliKulak(ad,i))sayfa.style.setProperty('--kes','url("'+resim(ad,i,'sarkik')+'")');
   for(const adKat of katlar.slice(0,4)){
    const renk=document.createElement('i');
    renk.className='bos-'+adKat;
    renk.style.setProperty('--poz','url("'+dosyaYolu(ad,i,adKat)+'")');
    sayfa.append(renk);
   }
   kat.prepend(sayfa);sayfalar.push(sayfa);
   const on=resim(ad,i,'on');
   if(on&&giysi&&!sapka){
    const el=sayfa.cloneNode(true);
    el.style.setProperty('--kes','url("'+on+'")');
    sayfa.onPlan=el;
    kat.append(el);
   }
  }
 }
 const kulaklar=kulak?[...rig.querySelectorAll('.kafa-grup>.kulak')].map(el=>{
  const k=el.cloneNode(true);
  k.className='bos-kulaklik';
  kat.append(k);return k;
 }):[];
 const eski=rig.querySelector('.giyili,.bas-sapkasi');
 const giysi=eski?.cloneNode(false);
 const sapka=eski?.classList.contains('bas-sapkasi');
 const gomlek=eski?.classList.contains('giyili-imza');
 if(giysi){
  giysi.removeAttribute('style');giysi.className='bos-giysi';
  kat.append(giysi);
 }
 const papyon=pet.querySelector('.takili-papyon')?.cloneNode(false);
 if(papyon){papyon.className='bos-giysi';kat.append(papyon);}
 rig.append(kat);
 function yer(el,x,y,w,h,aci=0,ters=false){
  Object.assign(el.style,{left:yuzde(x),top:yuzde(y),width:yuzde(w),height:h?yuzde(h):'auto',
    transform:'translate(-50%,-50%) rotate('+aci+'deg) scaleX('+(ters?-1:1)+')'});
 }
 function kare(ad,i){
  const sayfa=1+Math.floor(i/4);
  const nokta=(i%2?'100%':'0%')+' '+(i%4>1?'100%':'0%');
  for(const [n,s] of sayfalar.entries()){
   for(const parca of [s,s.onPlan])if(parca){
    parca.style.opacity=n===sayfa-1?'1':'0';
    parca.style.setProperty('--hucre',nokta);
   }
  }
  const [x,y,c,r=0,yan=0]=konum[ad][i];
  const don=ad==='kuyruk',profil=don&&i>=2&&i<=8;
  for(let j=0;j<kulaklar.length;j++){
   const yon=j?1:-1,k=kulaklar[j];
   k.hidden=ciziliKulak(ad,sayfa);
   if(!k.hidden)yer(k,x+yon*173-(r*1.1),y+79+yon*r*2.7,123,191,r-yon*8,!!j);
  }
  if(giysi){
   const yandan=profil&&i!==5,arka=don&&i===5;
   if(sapka)yer(giysi,x+r*1.4,y-74,183,0,r,yan<0);
   else if(gomlek){
    const url=arka?arkaGiysi:yandan?yanGiysi:eski.src;
    if(giysi.src!==new URL(url,document.baseURI).href)giysi.src=url;
    if(yandan){
     const [,,w,h]=yanYeri(model,'imza',0);
     yer(giysi,i===8?345:314-yan*28,c+54,i===8?184:Math.max(220,w*3),Math.min(126,h*1.85),0,yan<0||i===8);
    }else if(arka)yer(giysi,314,411,212,131);
    else if(ad==='gerinme'&&i===11)yer(giysi,314,486,162,63);
    else yer(giysi,314,c+(516-c)/2,ad==='pati'&&i>1?175:206,Math.max(65,516-c));
   }else yer(giysi,yan?314+yan*46:312,c+33,135,79,r/3,yan<0);
  }
  if(papyon)yer(papyon,yan?314+yan*46:314,c+17,91,0,r/3);
  kat.dataset.poz=String(i);
 }
 let timer,frame,index=0,version=0,basili=false;
 const dinle={signal,capture:true};
 function dur(hemen=false){
  version++; clearTimeout(timer);cancelAnimationFrame(frame);
  if(!kat.dataset.hareket)return;
  if(!hemen&&!hareket.matches){
   kat.animate([{opacity:1},{opacity:0}],{duration:115});
   for(const parca of rig.querySelectorAll(':scope>.parca,:scope>.kafa-grup'))
    parca.animate([{opacity:0},{opacity:1}],{duration:115});
  }
  delete kat.dataset.hareket;
  rig.classList.remove('bos-oynuyor');
 }
 function bekle(ms){
  clearTimeout(timer);
  if(!signal.aborted&&!hareket.matches&&!document.hidden)timer=setTimeout(basla,ms);
 }
 function engel(){
  return basili||pet.matches('.oksaniyor,.gosteride,.adimli,.kikirdiyor')||pet.getAnimations().length>0||
    !!document.querySelector('.sevme-eli')||!sahne.matches('.hareket-bosta')||document.hidden;
 }
 async function basla(){
  if(engel()){bekle(1100);return;}
  const [ad,dizi]=izler[index],no=++version;
  hazirla(ad);
  const yollar=[1,2,3].flatMap(n=>katlar.slice(0,kulak&&!ciziliKulak(ad,n)?5:4).map(k=>dosyaYolu(ad,n,k)));
  if(gomlek&&ad==='kuyruk')yollar.push(yanGiysi,arkaGiysi);
  if(giysi&&!sapka)for(const n of [1,2,3]){const on=resim(ad,n,'on');if(on)yollar.push(on);}
  try{await Promise.all(yollar.map(yukle));}
  catch{if(no===version)bekle(8000);return;}
  if(no!==version||signal.aborted)return;
  if(engel()){bekle(1100);return;}
  index=(index+1)%izler.length;
  let sira=0,son=0;
  function ilerle(t){
   if(signal.aborted||version!==no)return;
   if(engel()||(sira>=dizi.length&&t>=son)){dur();bekle(4700);return;}
   if(t>=son){
    kare(ad,dizi[sira++]);kat.dataset.hareket=ad;rig.classList.add('bos-oynuyor');
    son=Math.max(t+60,(son||t)+100);
   }
   frame=requestAnimationFrame(ilerle);
  }
  frame=requestAnimationFrame(()=>{if(no===version)frame=requestAnimationFrame(ilerle);});
 }
 function ara(){dur();bekle(6000);}
 window.addEventListener('pointerdown',()=>{basili=true;ara();},dinle);
 for(const olay of ['pointerup','pointercancel','blur'])window.addEventListener(olay,()=>{basili=false;ara();},dinle);
 window.addEventListener('keydown',ara,dinle);
 document.addEventListener('visibilitychange',()=>{basili=false;dur(true);bekle(5100);},dinle);
 hareket.addEventListener('change',ara,{signal});
 signal.addEventListener('abort',()=>{dur(true);kat.remove();},{once:true});
 bekle(5100);
}
