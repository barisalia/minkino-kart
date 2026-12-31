import './bakim-ani.css';
import pozlar from './bakim-an/poz.json';
import tonlar from './huy/v2/ton.json';
import sunger from '../assets/pati-yeni/atolye/sunger.webp';
import damla from '../assets/doktor/vaka/su-damla-0.webp';
import kopuk from './bakim-an/kopuk.webp';

const kareler=import.meta.glob('./bakim-an/*-[0-9].webp',{eager:true,query:'?url',import:'default'});
const anlar={ordek:'temizlik',kaplumbaga:'temizlik',kirpi:'temizlik',hamster:'mama',civciv:'mama',geko:'mama',balik:'oyun',beta:'oyun'};
const hareketTercihi=()=>matchMedia('(prefers-reduced-motion: reduce)');
export const bakimVar=(tur,is)=>anlar[tur]===is&&!hareketTercihi().matches;

// 56b ile aynı tüy tonları. Filtre yalnız hazır renk alanlarına uygulanır.
let numara=0;
function tonUygula(kat,cizim,model){
 const palet=tonlar[model.tur];
 if(!palet||!model.temel)return;
 // Çizim ortak. Kaynak tonuna uzaklığı ölçüp yalnız tüy alanının rengini değiştir.
 // Mevcut post filtresi en son uygulanır. Şapka ve papyon bu katmanın dışındadır.
 const id='bakim-ton-'+(++numara);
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


function giydir(pet,kat,model){
 const liste=[];
 for(const eski of pet.querySelectorAll('img.bas-sapkasi,img.giyili,img.balik-taci,img.takili-papyon')){
  const im=eski.cloneNode(false);
  im.removeAttribute('style');im.className='an-giysi';
  kat.append(im);
  liste.push({im,tac:eski.matches('.balik-taci'),bas:eski.matches('.bas-sapkasi')});
 }
 return ([,,,,bx,by,aci,nx,ny],i)=>{
  for(const {im,tac,bas} of liste){
   if(tac){
    const y=model.tur==='balik'?38.8:model.temel===0?41.7:34.6;
    Object.assign(im.style,{top:by-y+'%',left:bx-25.3+'%',width:'100%',height:'100%',objectFit:'contain',
      transformOrigin:'25.3% '+y+'%',transform:'rotate('+aci+'deg)'});
    continue;
   }
   const genislik=bas?({kirpi:32,kaplumbaga:28,geko:27}[model.tur]||31):19;
   if(bas&&model.tur==='kirpi')im.style.zIndex='2';
   im.hidden=(model.tur==='kaplumbaga'&&i>=4&&i<=7)||(model.tur==='kirpi'&&i>=4&&i<=6&&!bas);
   Object.assign(im.style,{width:genislik+'%',height:bas?'auto':'12%',left:(bas?bx:nx)+'%',top:(bas?by:ny)+'%',
    transform:'translate(-50%,'+(bas?'-77%':'-20%')+') rotate('+(bas?aci:aci*.4)+'deg)'});
   if(!bas&&model.tur==='civciv')im.style.zIndex=i>=2&&i<=6?'-1':'auto';
  }
 };
}

function yerlestir(im,x,y,w,don=0){
 im.hidden=!w;
 if(!w)return;
 Object.assign(im.style,{left:x+'%',top:y+'%',width:w+'%',transform:'translate(-50%,-50%) rotate('+don+'deg)'});
}

// Temas noktaları kuklanın kare alanında yüzde cinsindendir.
function temizle(tur,[arac,sabun,...su],i,poz){
 const [x,y,w]=poz;
 if(tur==='ordek'){
  yerlestir(arac,[14,28,34,25][i], [81,70,68,62][i],i<4?23:0,i*10-15);
  yerlestir(sabun,32,69,i>0&&i<5?24:0);
  su.forEach((im,j)=>{
   const k=j%3,p=(i-3-(k===2?1:0))/5,yon=j<3?-1:1;
   const cikis=yon===1?x+w-4:x+4;
   const dx=[16,31,26][k],dy=[133,95,66][k];
   yerlestir(im,cikis+yon*p*dx,55-p*dy+p*p*107,p>=0&&p<1?11-k:0,yon*(136-119*p));
  });
 }else if(tur==='kaplumbaga'){
  const sx=[90,77,68,59,49,54,63,67,77,90][i];
  yerlestir(arac,sx,[49,51,52,53,53,54,54,52,47,44][i],i<9?22:0,15-i*5);
  yerlestir(sabun,63,57,[0,10,18,24,30,33,28,20,10,0][i]);
 }else{
  yerlestir(arac,[12,21,28,20][i],y+17,i<4?21:0,-32+i*16);
  yerlestir(sabun,x+w*.4,y+3,[0,13,22,33,45,58,48,33,18,0][i],i<5?-10:4);
  su.forEach((im,j)=>{
   const yon=j%2?-1:1;
   const yukseklik=[0,0,0,0,0,0,22,15,13][i];
   yerlestir(im,50+yon*(i-4)*(6+j),yukseklik-j*1.4,i>5&&i<9?9:0,yon*135);
  });
 }
}
function besle(tur,[lokma,ikinci],i){
 if(tur==='civciv'){
  yerlestir(lokma,[70,60,49,48][i], [74,83,92,94][i],[15,14,12,9][i]||0,-18);
  yerlestir(ikinci,[80,68,56,53,48,45][i],[71,81,88,94,94,94][i],i<5?10:i===5?7:0,31);
 }else if(tur==='geko'){
  // Dil ucuyla buluşma, ardından lokmanın dile yapışıp ağza girmesi.
  yerlestir(lokma,[8,13,10,11,15,13,25,37][i],[46,55,65,74,79,76,72,71][i],[14,14,14,14,14,13,10,6][i]||0,i*14);
 }else{
  yerlestir(lokma,[68,53,52,52,52][i],[76,65,59,55,52][i],[20,18,15,11,6][i]||0,18-i*12);
 }
}

// Oyuncak gerçek düğmedir. Kabarcığı balığın gözüne taşımadan sektir.
function sektir(kat,oyun,tur,i,p,poz){
 const r=kat.getBoundingClientRect(),s=oyun.sahne.getBoundingClientRect(),beta=tur==='beta';
 const [x,y,w,h]=poz,cap=oyun.top.offsetWidth;
 const temasX=r.left-s.left+(x+(beta?w:0))*r.width/100+(beta?1:-1)*cap*.35;
 const temasY=r.top-s.top+(y+h*(beta?.48:.56))*r.height/100;
 const varis=beta?5:4;
 if(i<varis){
  const q=(i+p)/varis;
  oyun.koy(oyun.x+(temasX-oyun.x)*q,oyun.y+(temasY-oyun.y)*q+Math.sin(q*Math.PI)*s.height*.1);
 }else{
  if(!oyun.temas)oyun.temas={x:temasX,y:temasY};
  const q=(i+p-varis)/(10-varis),t=oyun.temas;
  const uzaklik=cap*.45+Math.abs(oyun.hedef-t.x)*.28;
  const hedef=Math.min(s.width-cap*.6,Math.max(cap*.6,t.x+(beta?1:-1)*uzaklik));
  oyun.koy(t.x+(hedef-t.x)*q,t.y+(.79*s.height-t.y)*q-Math.sin(q*Math.PI)*(beta?.37:.23)*s.height);
 }
}

export async function bakimAni({sahne,model,is,signal,yem,oyun}){
 const tur=model.tur;
 if(!bakimVar(tur,is)||signal.aborted)return false;
 const az=hareketTercihi();
 const pet=sahne.querySelector('.buyuk');
 const yer=pet.querySelector(is==='oyun'?'.kukla':'.kukla-ic');
 const ad=tur==='ordek'?model.tabanId:tur;
 if(!yer||!pozlar[ad])return false;
 const kat=document.createElement('div'),govde=document.createElement('div');
 kat.className='bakim-ani';kat.setAttribute('aria-hidden','true');
 govde.className='an-govde';kat.append(govde);
 const resim=src=>{const im=new Image();im.alt='';im.src=src;return im;};
 const pozlarim=pozlar[ad].map((_,i)=>resim(kareler['./bakim-an/'+ad+'-'+i+'.webp']));
 const esyalar=(yem?[yem,...(tur==='civciv'?[yem]:[])]:oyun?[]:
   [sunger,kopuk,...Array(tur==='ordek'?6:tur==='kirpi'?4:0).fill(damla)]).map(resim);
 try{await Promise.all([...pozlarim,...esyalar].map(im=>im.decode()));}
 catch{return false;}
 if(signal.aborted||az.matches||!yer.isConnected)return false;
 yer.append(kat);
 tonUygula(kat,govde,model);
 const giy=giydir(pet,kat,model);
 kat.append(...esyalar);
 if(is==='temizlik')esyalar[0].style.zIndex='1';
 let raf,son=0,i=-1;
 return new Promise(resolve=>{
  function bitir(){
   cancelAnimationFrame(raf);
   signal.removeEventListener('abort',bitir);
   az.removeEventListener('change',bitir);
   kat.remove();yer.classList.remove('an-aktif');
   resolve(true);
  }
  function adim(t){
   if(t>=son){
    if(++i===10){bitir();return;}
    const poz=pozlar[ad][i],[x,y,w,h]=poz;
    Object.assign(govde.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
    govde.replaceChildren(pozlarim[i]);
    giy(poz,i);
    if(yem)besle(tur,esyalar,i);
    else if(!oyun)temizle(tur,esyalar,i,poz);
    kat.dataset.poz=String(i);
    yer.classList.add('an-aktif');
    son=Math.max(t+74,(son||t)+100);
   }
   if(oyun)sektir(kat,oyun,tur,i,Math.max(0,1-(son-t)/100),pozlar[ad][i]);
   raf=requestAnimationFrame(adim);
  }
  signal.addEventListener('abort',bitir,{once:true});
  az.addEventListener('change',bitir,{once:true});
  raf=requestAnimationFrame(adim);
 });
}

