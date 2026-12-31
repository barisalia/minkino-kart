import './huy.css';
import tonlar from './huy/v2/ton.json';

// Eager yalnız URL metinlerini toplar, WebP istekleri bekleme süresinden sonra başlar.
const diziler=import.meta.glob('./huy/v2/*.json',{import:'default'});
const resimler=import.meta.glob('./huy/v2/*.webp',{eager:true,query:'?url',import:'default'});
let numara=0;
function tonUygula(kat,cizim,model){
 const palet=tonlar[model.tur];
 if(!palet||!model.temel)return;
 // Çizim ortak. Kaynak tonuna uzaklığı ölçüp yalnız tüy alanının rengini değiştir.
 // Mevcut post filtresi en son uygulanır. Şapka ve papyon bu katmanın dışındadır.
 const id='huy-ton-'+(++numara);
 const rgb=h=>h.match(/../g).map(s=>parseInt(s,16));
 let onceki='SourceGraphic';
 const adimlar=palet[0].map((hex,i)=>{
  if(palet[model.temel][i]===hex)return '';
  const renk=rgb(palet[model.temel][i]).map(x=>x/255);
  const kanallar=rgb(hex).map((v,j)=>{
   // Beta kuyruğundaki iki koyu kırmızının arası yalnız 33 ton.
   const cap=model.tur==='beta'&&i===3&&j===0?22:80;
   const tablo=Array.from({length:65},(_,n)=>Math.min(1,((n*255/64-v)/cap)**2).toFixed(4));
   return '<feFunc'+'RGB'[j]+' type="table" tableValues="'+tablo.join(' ')+'"/>';
  }).join('');
  const matris=renk.map(c=>'0 0 0 0 '+c).join(' ')+' -2 -2 -2 1.7 0';
  const parca='<feComponentTransfer in="SourceGraphic">'+kanallar+'</feComponentTransfer>'+
   '<feColorMatrix values="'+matris+'"/><feComposite in2="'+onceki+'" operator="over" result="t'+i+'"/>';
  onceki='t'+i;
  return parca;
 }).join('');
 const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
 defs.setAttribute('width','0');defs.setAttribute('height','0');
 defs.style.position='absolute';
 defs.innerHTML='<defs><filter id="'+id+'" color-interpolation-filters="sRGB">'+adimlar+'</filter></defs>';
 kat.append(defs);
 const post=kat.closest('.kukla').style.getPropertyValue('--post').trim();
 cizim.style.filter='url(#'+id+')'+(post&&post!=='none'?' '+post:'');
}
export function dostHareketi(sahne,model,signal){
 const govde=tonlar[model.tur]?model.tur:model.tabanId;
 const yukle=diziler['./huy/v2/'+govde+'.json'];
 const pet=sahne.querySelector('.buyuk'),kukla=pet?.querySelector('.kukla');
 if(!yukle||!kukla||pet.matches('.kirli-tuy,.hasta-pati'))return;
 const balik=model.ortam==='golet';
 const yer=balik?kukla:kukla.querySelector('.kukla-ic');
 const az=matchMedia('(prefers-reduced-motion: reduce)');
 const kat=document.createElement('div');
 kat.className='huy';
 kat.setAttribute('aria-hidden','true');
 const cizim=document.createElement('div');
 cizim.className='huy-cizim';
 kat.append(cizim);
 const aksesuar=[];
 for(const eski of pet.querySelectorAll('img.bas-sapkasi,img.giyili,img.balik-taci,img.takili-papyon')){
  const tip=eski.matches('.balik-taci')?'tac':eski.matches('.bas-sapkasi')?'bas':eski.matches('.giyili-imza')&&['kedi','tavsan'].includes(model.tur)?'ust':'boyun';
  const ek=eski.cloneNode(false);
  ek.className='huy-'+tip;
  ek.removeAttribute('style');
  kat.append(ek);
  aksesuar.push({ek,tip});
 }
 yer.append(kat);
 if(model.tur==='beta')kat.classList.add('huy-beta');
 tonUygula(kat,cizim,model);
 let sayfalar=[],temizle;
 function birak(){
  clearTimeout(temizle);
  for(const sayfa of sayfalar)sayfa.removeAttribute('src');
  sayfalar=[];
  cizim.replaceChildren();
 }
 let bekleme,kayit,sayac=0,nesil=0,basili=false;
 function bekle(ms){
  clearTimeout(bekleme);
  if(!signal.aborted&&!document.hidden&&!az.matches)bekleme=setTimeout(oyna,ms);
 }
 function kes(hizli=false){
  clearTimeout(bekleme);cancelAnimationFrame(kayit);nesil++;
  if(!kat.dataset.hareket){birak();return;}
  if(!hizli&&!az.matches){
   kat.animate([{opacity:1},{opacity:0}],{duration:110});
   for(const parca of yer.querySelectorAll(':scope>.yuz,:scope>.beden,:scope>.butun-balik'))
    parca.animate([{opacity:0},{opacity:1}],{duration:110});
  }
  yer.classList.remove('huy-aktif');
  delete kat.dataset.hareket;
  if(hizli||az.matches)birak();
  else temizle=setTimeout(birak,130);
 }
 function dolu(){
  return basili||document.hidden||az.matches||!!document.querySelector('.sevme-eli,.merak-kabarcik')||
   pet.matches('.oksaniyor,.gosteride,.adimli,.kikirdiyor')||pet.getAnimations().length>0||
   !sahne.matches('.hareket-bosta');
 }
 function goster(poz,sayfa){
  const [,sol,ust,en,basX,basY,aci,boyunX,boyunY,boy,x,y,w,h,W,H]=poz;
  Object.assign(cizim.style,{width:en+'%',height:boy+'%',left:sol+'%',top:ust+'%'});
  if(cizim.firstElementChild!==sayfa)cizim.replaceChildren(sayfa);
  Object.assign(sayfa.style,{left:-100*x/w+'%',top:-100*y/h+'%',width:100*W/w+'%',height:100*H/h+'%'});
  for(const {tip,ek} of aksesuar){
   if(tip==='tac'){
    const taban=model.tur==='balik'?38.8:model.temel===0?41.7:34.6;
    Object.assign(ek.style,{top:(basY-taban)+'%',left:(basX-25.3)+'%',width:'100%',height:'100%',objectFit:'contain',
     transformOrigin:'25.3% '+taban+'%',transform:'rotate('+aci+'deg)'});
    continue;
   }
   const bas=tip==='bas',gomlek=tip==='ust';
   // Gagalarken boyun başın arkasında kalır. Papyonun yalnız kenarı görünür.
   if(model.tur==='civciv'&&!bas)ek.style.zIndex=boyunX>63?'-1':'auto';
   const w=bas?({kedi:27,kirpi:32,kaplumbaga:28,geko:27,tavsan:21}[model.tur]||31):gomlek?39:19;
   const h=bas?'auto':gomlek?Math.max(9,Math.min(25,90-boyunY))+'%':'12%';
   Object.assign(ek.style,{width:w+'%',height:h,left:(bas?basX:boyunX)+'%',top:(bas?basY:boyunY)+'%',
    transform:'translate(-50%,'+(bas?'-77%':gomlek?'-9%':'-20%')+') rotate('+(bas?aci:aci*.4)+'deg)'});
  }
 }
 async function oyna(){
  if(dolu()){bekle(1100);return;}
  const bilet=++nesil;
  try{
   const hareketler=await yukle();
   if(signal.aborted||nesil!==bilet)return;
   const {ad,kareler}=hareketler[sayac%hareketler.length];
   birak();
   sayfalar=[1,2,3].map(n=>{
    const im=new Image();
    im.alt='';im.className='huy-sayfa';
    im.src=resimler['./huy/v2/'+govde+'-'+ad+'-'+n+'.webp'];
    return im;
   });
   await Promise.all(sayfalar.map(im=>im.decode()));
   if(signal.aborted||nesil!==bilet)return;
   if(dolu()){birak();bekle(1200);return;}
   sayac++;
   let i=0,son=0;
   function adim(t){
    if(signal.aborted||nesil!==bilet)return;
    if(dolu()||(i===kareler.length&&t>=son)){kes();bekle(4900);return;}
    if(t>=son){
     const [s,ms,...poz]=kareler[i];
     goster(poz,sayfalar[s-1]);
     kat.dataset.hareket=ad;kat.dataset.poz=String(i++);
     yer.classList.add('huy-aktif');
     son=Math.max(t+65,(son||t)+ms);
    }
    kayit=requestAnimationFrame(adim);
   }
   kayit=requestAnimationFrame(adim);
  }catch{if(nesil===bilet){birak();bekle(8500);}}
 }
 const opt={signal,capture:true};
 function ara(){kes();bekle(6000);}
 window.addEventListener('pointerdown',()=>{basili=true;ara();},opt);
 for(const ad of ['pointerup','pointercancel','blur'])window.addEventListener(ad,()=>{basili=false;ara();},opt);
 window.addEventListener('keydown',ara,opt);
 document.addEventListener('visibilitychange',()=>{basili=false;kes(true);bekle(5100);},opt);
 az.addEventListener('change',ara,{signal});
 signal.addEventListener('abort',()=>{kes(true);kat.remove();},{once:true});
 bekle(5100);
}
