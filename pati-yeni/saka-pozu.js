// Şaka ve oyunlarda bir anlığına takılan çizilmiş pozlar: kanatları açık uçan kuş, top olmuş kirpi.
import './saka-pozu.css';
const resimler=import.meta.glob('../assets/pati-yeni/saka/*.webp',{eager:true,query:'?url',import:'default'});
const ucus=import.meta.glob('../assets/pati-yeni/saka/akici/*.webp',{eager:true,query:'?url',import:'default'});
const pozlar={kus:['kus-ucar','ucan-kus'],...Object.fromEntries([2,3,4,5,6].map(n=>['kus-'+n,['kus-ucar-'+n,'ucan-kus']])),kirpi:['kirpi-top','top-kirpi'],'kirpi-2':['kirpi-top-2','top-kirpi'],'kirpi-3':['kirpi-top-3','top-kirpi']};

// Kanat açılırken kapalı kuş enine yayılır, açık kuş dar başlayıp açılır; toplarken tersi. İki çizimin eni birbirine yaklaşınca değişir.
const GENIS='1.1 .92',DAR='.82 1.07',EZ=60,AC=170;

// Çizimi olmayan dostta, çamurluyken ve giysili kuşta boş döner; oyun eldeki duruşla sürer.
export function sakaPozu(kok){
 const kukla=kok?.querySelector('.kukla'),ic=kukla?.querySelector('.kukla-ic'),poz=pozlar[kukla?.dataset.model];
 const url=poz&&resimler['../assets/pati-yeni/saka/'+poz[0]+'.webp'];
 if(!url||kok.querySelector('.camur-katmani')||poz[1]==='ucan-kus'&&kok.querySelector('.giyili,.takili-papyon'))return null;
 const kanatli=poz[1]==='ucan-kus',govde=new Image(),im=kanatli?document.createElement('span'):govde;
 let hazir=false,istenen=false,takili=false,gecis=null,raf=0;
 const bekle=[];
 govde.alt='';
 if(kanatli){
  const yol='../assets/pati-yeni/saka/akici/'+poz[0];
  const kanat=new Image();
  kanat.src=ucus[yol+'-kanat.webp'];
  govde.src=ucus[yol+'.webp'];
  im.append(govde);
  bekle.push(kanat.decode().then(()=>im.style.setProperty('--kanat','url("'+kanat.src+'")')));
 }else govde.src=url;
 function cirp(){
  let i=0,son=0;
  function adim(t){
   if(!takili||!im.isConnected)return;
   if(t>=son){
    im.dataset.poz=String(i);
    im.style.setProperty('--sutun',i%4*100/3+'%');
    im.style.setProperty('--satir',Math.floor(i/4)*50+'%');
    son=Math.max(t+65,(son||t)+[105,90,85,80,80,85,95,110,95,85,85,95][i]);
    i=(i+1)%12;
   }
   raf=requestAnimationFrame(adim);
  }
  adim(performance.now());
 }
 const tak=acik=>{
  takili=acik;kok.classList.toggle('sakada',acik);
  if(!acik){cancelAnimationFrame(raf);im.style.rotate='';}
  else if(kanatli)cirp();
 };
 const oyna=(kareler,duration,easing)=>{gecis=ic.animate(kareler.map(scale=>({scale,transformOrigin:'47% 55%'})),{duration,easing,fill:'forwards'});return gecis;};
 im.className='saka-pozu '+poz[1];
 ic.append(im);Promise.all([...bekle,govde.decode()]).then(()=>{hazir=true;}).catch(()=>{});
 return {
  goster(acik){
   acik=acik&&hazir;if(acik===istenen)return;istenen=acik;
   if(!kanatli)return tak(acik);
   const simdi=getComputedStyle(ic).scale;gecis?.cancel();
   const otur=bas=>{const g=oyna([bas,acik?'1.05 .98':'.97 1.03','1'],AC,'ease-out');g.onfinish=()=>g.cancel();};
   if(takili===acik)return otur(simdi);
   oyna([simdi,takili?DAR:GENIS],EZ,'ease-in').onfinish=()=>{gecis.cancel();tak(acik);otur(acik?DAR:GENIS);};
  },
  dondur(derece){im.style.rotate=derece+'deg';},
  kaldir(){gecis?.cancel();tak(false);im.remove();},
 };
}
