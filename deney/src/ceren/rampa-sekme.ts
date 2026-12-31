import { konum, bekle, poz, type Sahne, AZ_HAREKET } from './sahne';
import { efekt, soyle } from './ses';
import { coz, resimGoster } from '../coz';
import type { Nokta } from './kurallar';

const HIZLI=!!document.documentElement.dataset.hizli;
const yay = import.meta.glob<string>('../../../assets/deney/parkur/trambolin-esne-[0-3].webp',{eager:true,query:'?url',import:'default'});
const kare=(i:number)=>yay['../../../assets/deney/parkur/trambolin-esne-'+i+'.webp'];

export function sekmeKur(s:Sahne){
  const tahta=document.createElement('img');
  tahta.alt='';tahta.draggable=false;tahta.className='cm-rp-yay';
  tahta.src=kare(0);
  for(const i of [0,1,2,3])void coz(kare(i));
  const taban={x:1472,y:864};
  konum(tahta,taban,{w:201,h:75});
  const temas={x:taban.x,y:777};
  const bas={x:1356,y:175};
  async function uc(b:HTMLElement,a:Nokta,z:Nokta,yay:number,ms:number,aci:number,don:number){
    if(!s.canli())return;
    // Kütle merkezi bir parabol üzerinde, dönüş de aynı saati kullanıyor.
    const kareler=Array.from({length:29},(_,i)=>{
      const t=i/28;
      // Yüz hizasında top dıştaki kulağın yanından geçer. Gözlüğü örtmez.
      const dis=yay>160?Math.sin(Math.PI*t)*84:0;
      const x=a.x+(z.x-a.x)*t+dis,y=a.y+(z.y-a.y)*t-4*yay*t*(1-t);
      return {translate:(x-z.x)/1.39+'% '+(y-z.y)/1.39+'%',rotate:(aci+t*don)+'rad'};
    });
    konum(b,z);b.style.rotate=(aci+don)+'rad';
    if(!AZ_HAREKET&&!HIZLI)await b.animate(kareler,{duration:ms,easing:'linear'}).finished.catch(()=>{});
  }
  async function temasEt(b:HTMLElement){
    if(AZ_HAREKET||HIZLI)return;
    for(const i of [1,2,3,2,0]){
      if(!s.canli())return;
      resimGoster(tahta,kare(i));
      konum(b,{x:temas.x,y:temas.y+[0,7,1,-5][i]});
      await bekle([20,45,28,37][i]);
    }
  }
  function goster(){
    resimGoster(tahta,kare(0));s.kok.append(tahta);
  }
  async function sektir(b:HTMLElement,son:Nokta,r:number){
    if(!s.canli())return;
    s.kok.dataset.sekme='yay';
    await uc(b,son,temas,4,185,r,1.55);
    await temasEt(b);
    if(!s.canli())return;
    efekt('boing');s.kok.dataset.sekme='havada';
    // İlk yokuşun sonunda yaydan sıçrar, Kino'nun tepesine değer ve geri döner.
    await uc(b,temas,bas,219,719,r+1.55,3.1);
    if(!s.canli())return;
    s.kok.dataset.sekme='temas';
    efekt('puf');const ses=soyle('cm-rp-kino');
    await bekle(96);
    if(!s.canli())return;
    poz(s.kino,'kino-gozluk','saskin',1570);
    s.kok.dataset.sekme='donus';
    await uc(b,bas,temas,203,710,r+4.65,2.2);
    await temasEt(b);
    if(!s.canli())return;
    await uc(b,temas,temas,54,332,r+6.85,.48);
    if(!s.canli())return;
    s.kok.dataset.sekme='indi';
    await ses;
  }
  return {goster,sektir,kaldir:()=>tahta.remove()};
}
