import {kesifTamamla} from './ilerleme.js';
import {cizili} from './dugmeler.js';
import {efekt} from '../src/audio/efekt';
import {sesMotorunuAc} from '../src/audio/motor';
import {cevir} from '../src/dil/tercih';

import cukur from './iz-hole.webp';
import top from '../assets/pati-yeni/nesneler/top.webp';
import frizbi from '../assets/pati-yeni/atolye/frizbi.webp';
import kelebek from '../assets/pati-yeni/oyuncak/kelebek.webp';
import kurdele from '../assets/pati-yeni/atolye/kurdele.webp';
import sunger from '../assets/pati-yeni/atolye/sunger.webp';
import firca from '../assets/pati-yeni/atolye/firca.webp';
import cangirak from './iz-cangirak.webp';
import './kesif.css';

// Aynı oyun gününde tüm köpekler aynı eşyayı arar. 
const esyalar=[
 [top,cevir('top','ball'),cevir('Top kafamda zıplıyor!','The ball’s bouncing on my head!'),37,30,0],
 [kelebek,cevir('kelebek','butterfly'),cevir('Kelebek burnuma kondu!','A butterfly landed on my nose!'),46,54,0],
 [frizbi,cevir('frizbi','flying disc'),cevir('Frizbi şapka oldu!','My flying disc is a hat!'),37,31,-8],
 [firca,cevir('fırça','brush'),cevir('Kulağım taranıyor!','The brush is tickling my ear!'),33,45,-35],
 [kurdele,cevir('kurdele','ribbon'),cevir('Kulağıma kocaman bir fiyonk taktım!','I’ve got a big bow on my ear!'),34,33,12],
 [cangirak,cevir('çıngırak','rattle'),cevir('Kulağım çınlıyor!','My ear is ringing!'),32,47,24],
 [sunger,cevir('sünger','sponge'),cevir('Süngerden bir bıyığım oldu!','I’ve got a sponge moustache!'),43,59,8]
];
const kesifAdi=cevir('Bahçede iz sür','Track the paw prints in the garden.');
const izYardimi=cevir('Pati izlerini takip et','Follow the paw prints.');
const resim=src=>'<img draggable="false" alt="" '+(src===kelebek?'data-kanat ':'')+'src="'+src+'">';
export function kesifDugmesi(id,{gun,kesifGun}){
 const bitti=gun===kesifGun;
 const hedef=esyalar[(gun-1)%esyalar.length];
 const etiket=bitti?cevir('Bahçede iz sür, tekrar oyna','Follow the trail again.'):kesifAdi;
 return '<button type="button" class="sergi-dugme kesif-git" data-act="kesif" data-key="'+id+'" aria-label="'+etiket+'">'+resim(cukur)+resim(bitti?hedef[0]:top)+'</button>';
}

import iz from '../assets/macera/salincak/pati-izi.webp';
import el from '../assets/ortak/dugme/el.webp';
import toprak from './iz-yigin.webp';
import tane from './iz-parca.webp';
import yuru from './iz-w.webp';
import ilk from './iz-a.webp';
import orta from './iz-b.webp';
import son from './iz-c.webp';

// Sahne yüzde koordinatları. Önce burun, ardından kazma patisi aynı hedefe gelir.
const yol=[[36,77],[43,72],[50,75],[57,79],[64,76],[71,71],[78,74]];
const sayfalar=[yuru,ilk,orta,son];
const kazma=[4,5,7,8,9,10,12,13,14,15];
const arkaPati=[176,176,176,176,150,120,150,120,150,148,150,150];
const taban=[446,446,446,446,446,446,442,446,456,456,454,454];

export function kesfiKur(app,id,{gun},signal){
 const no=(gun-1)%esyalar.length;
 const [src,ad,tepki,x,y,aci]=esyalar[no];
 const sakin=matchMedia('(prefers-reduced-motion: reduce)').matches;
 app.innerHTML='<article class="cerceve sayfa-kesif"><header><button type="button" class="geri" data-act="back" aria-label="Geri">'+cizili('geri')+'</button></header>'+
 '<section class="kesif" aria-label="'+kesifAdi+'">'+
 '<button class="izler" aria-label="'+izYardimi+'"></button>'+
 '<div class="oyuk" hidden>'+resim(cukur)+'</div>'+
 '<div class="iz-kopek">'+sayfalar.map(resim).join('')+'</div>'+
 '<button class="buluntu" hidden aria-label="'+cevir(ad+' yukarı çek','Pull the '+ad+' up.')+'">'+resim(src)+'</button>'+
 '<div class="yigin"></div><div class="kilavuz">'+resim(el)+'</div>'+
 '<button type="button" class="kesif-tekrar" hidden aria-label="'+cevir('Yeniden ara','Search again.')+'">'+cizili('yeniden')+'</button>'+
 '<span class="ses-etiketi" role="status"></span></section></article>';
 const alan=app.querySelector('.kesif'),bul=s=>alan.querySelector(s);
 const kopek=bul('.iz-kopek'),izler=bul('.izler'),oyuk=bul('.oyuk'),yigin=bul('.yigin');
 const esya=bul('.buluntu'),elucu=bul('.kilavuz'),tekrar=bul('.kesif-tekrar'),bilgi=bul('[role=status]');
 let asama,adim,parmak,basY,kalkis,zaman;
 const yer=(e,u,v)=>{e.style.left=u+'%';e.style.top=v+'%'};
 function sonra(ms,fn){zaman=setTimeout(()=>{if(!signal.aborted)fn()},ms)}
 signal.addEventListener('abort',()=>clearTimeout(zaman),{once:true});
 function poz(i,u,v){
  const kare=i%4;
  const sayfa=kopek.children[Math.floor(i/4)];
  for(const img of kopek.children)img.hidden=img!==sayfa;
  sayfa.style.left=-(kare%2)*100+'%';
  sayfa.style.top=-Math.floor(kare/2)*100+'%';
  const dx=i<4?[598,576,598,582][i]:410+arkaPati[i-4];
  const dy=i<4?[403,403,408,408][i]:taban[i-4];
  yer(kopek,u-dx*50/768,v-dy*50/768*16/9);
 }
 function kur(){
  asama='iz';adim=0;parmak=null;tekrar.hidden=oyuk.hidden=esya.hidden=true;
  izler.hidden=elucu.hidden=false;esya.disabled=false;
  elucu.classList.remove('cek');esya.removeAttribute('style');
  yigin.replaceChildren();izler.replaceChildren();
  for(const [u,v] of yol){
   const img=new Image();img.src=iz;img.alt='';img.draggable=false;
   yer(img,u,v);izler.append(img);
  }
  poz(0,35,75);yer(elucu,...yol[0]);
  bilgi.textContent=cevir('Pati izlerini takip et.',izYardimi);
 }
 function ilerle(){
  izler.children[adim].hidden=true;
  const [u,v]=yol[adim++];
  poz(adim%4,u,v-1);
  if(adim<yol.length){yer(elucu,...yol[adim]);return}
  asama='kaz';parmak=null;izler.hidden=elucu.hidden=true;
  bilgi.textContent=cevir('Köpek kazıyor.','The dog is digging.');
  sonra(130,()=>kaz(0));
 }
 function kaz(i){
  poz(kazma[i],78,74);
  if([2,5,7].includes(i)){
   oyuk.hidden=false;oyuk.style.scale=String(.58+i*.06);
   efekt.pof();
   const parca=new Image();parca.src=toprak;parca.alt='';
   parca.style.width=(5+i*1.45)+'%';
   yer(parca,68-i*.18,80);
   yigin.append(parca);
   if(!sakin){
    parca.animate([{opacity:0},{opacity:0,offset:.72},{opacity:1}],{duration:300});
    for(let j=0;j<3;j++){
     const tas=new Image();tas.src=tane;tas.alt='';
     tas.style.width=(2.6-j*.45)+'%';
     yer(tas,77,74);yigin.append(tas);
     const uc=tas.animate([{left:'77%',top:'74%'},{left:'72%',top:(61+j*4)+'%',offset:.46},
      {left:(64+j*3)+'%',top:'77%'}],{duration:250+j*25});
     uc.onfinish=()=>tas.remove();
    }
   }
  }
  if(i+1<kazma.length)sonra(95,()=>kaz(i+1));
  else sonra(120,()=>geri(1));
 }
 function geri(i){
  if(i<=6){poz((8-i)%4,78-i*5,72);sonra(90,()=>geri(i+1));return}
  poz(15,44,74);
  asama='cek';esya.hidden=false;elucu.classList.add('cek');
  yer(esya,78,75);yer(elucu,82,72);elucu.hidden=false;
  bilgi.textContent=cevir(ad+' göründü. Yukarı çek!','There’s the '+ad+'! Pull it up!');
 }
 function bitir(){
  asama='son';parmak=null;elucu.hidden=true;esya.disabled=true;
  esya.style.clipPath='none';bilgi.textContent=tepki;
  void kesifTamamla(gun,id);
  efekt.dogru();
  const bas=esya.style.top;
  yer(esya,x,y);esya.style.rotate=aci+'deg';
  if(!sakin){
   // Sünger gözü kesmeden burna aşağıdan yaklaşır.
   const ara=src===sunger?[{left:'56%',top:'61%',offset:.72}]:
    src===cangirak?[{left:'32%',top:'23%',offset:.76}]:[];
   esya.animate([{left:'78%',top:bas},{left:'60%',top:'15%',offset:.48},...ara,{left:x+'%',top:y+'%'}],{duration:630,easing:'ease-in-out'});
   const hareket=[{translate:'0 -110%'},{rotate:'-25deg'},{rotate:'20deg'},{translate:'0 60%'},{rotate:'-16deg'},{rotate:'-30deg'},{translate:'22% 0'}];
   esya.animate([{},hareket[no],{}],{duration:550,delay:630,iterations:3});
  }
  sonra(sakin?0:650,()=>tekrar.hidden=false);
 }
 function sur(e){
  if(e.pointerId!==parmak)return;
  const r=alan.getBoundingClientRect(),u=(e.clientX-r.left)*100/r.width,v=(e.clientY-r.top)*100/r.height;
  if(asama==='iz'){
   const [a,b]=yol[adim];
   if(Math.abs(u-a)<6&&Math.abs(v-b)<10)ilerle();
  }else if(asama==='cek'){
   kalkis=Math.max(0,Math.min(50,(basY-e.clientY)*100/r.height));
   yer(esya,78,75-kalkis);
   esya.style.clipPath='inset(0 0 '+Math.max(0,45-kalkis*5)+'% 0)';
   if(kalkis>=13)bitir();
  }
 }
 alan.addEventListener('pointerdown',e=>{
  if(parmak!==null||e.button!==0||!(e.target.closest('.izler')||e.target.closest('.buluntu')))return;
  sesMotorunuAc();parmak=e.pointerId;basY=e.clientY;
  alan.setPointerCapture(parmak);sur(e);
 });
 alan.addEventListener('pointermove',sur);
 alan.addEventListener('lostpointercapture',e=>{
  if(e.pointerId!==parmak)return;
  parmak=null;
  if(asama==='cek'){yer(esya,78,75);esya.style.clipPath=''}
 });
 izler.onclick=e=>{if(e.detail===0&&asama==='iz')ilerle()};
 esya.onclick=e=>{if(e.detail===0&&asama==='cek')bitir()};
 tekrar.onclick=kur;
 // Sürüklemeyi izleyen dokunuşta tarayıcı click üretmeyebilir.
 for(const tus of [tekrar,app.querySelector('[data-act=back]')]){
  tus.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch'||!e.isPrimary)return;
   if(tus.contains(document.elementFromPoint(e.clientX,e.clientY)))tus.click();
  });
 }
 kur();
}

