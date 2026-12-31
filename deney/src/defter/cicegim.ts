import { cevir } from '../../../src/dil/tercih';
import { BOLGE, cicekKur, onceki, RENK_KODU, type Bolge, type Pigment } from '../cicek';
import { KARISIM, RENK_ADI } from '../deney-mantik';
import { efekt } from '../parkur/ses';
import { AZ_HAREKET } from './ortak';
import boyaDamlasi from '../../../assets/deney/volkan/damla.webp';

const etiket=(r:Pigment)=>cevir(r==='kahve'?'kahverengi':RENK_ADI[r],
  {sari:'yellow',mavi:'blue',kirmizi:'red',yesil:'green',turuncu:'orange',mor:'purple',kahve:'brown'}[r]);
const tarif=(r:Pigment,uc:boolean):readonly Pigment[]=>{
  if(r==='kahve')return uc?['yesil','mor','turuncu']:['sari','mavi','kirmizi'];
  if(r==='yesil'||r==='turuncu'||r==='mor')return KARISIM[r];
  return [r];
};
function damla(boya:Pigment){
  const d=document.createElement('span');
  d.className='df-damla';
  d.dataset.renk=boya;
  d.style.setProperty('--boya',RENK_KODU[boya]);
  d.style.setProperty('--maske','url("'+boyaDamlasi+'")');
  const boyaResmi=new Image();
  boyaResmi.src=boyaDamlasi;boyaResmi.alt='';boyaResmi.draggable=false;
  d.append(boyaResmi);
  return d;
}

// Deneyden kalan son resmi oku. Geçmiş sürümde resim veya geçerli bir
// palet henüz yoksa eski çıkartma aynen kalır. Defter boyayı değiştirmez.
export async function cicegim(alan:HTMLElement,uc:boolean){
  const eski=onceki();
  if(!eski)return;
  const {kagit,renkler,bolgeler,renklendir}=await cicekKur([]);
  if(!alan.isConnected)return;
  Object.assign(renkler,eski);renklendir();
  const dugme=document.createElement('button');
  dugme.type='button';dugme.className='df-cicegim';
  dugme.setAttribute('aria-label',cevir('Bir renge dokunup karışımını gör','Tap a color to see how to mix it'));
  const sira=document.createElement('div');
  sira.className='df-karisim';
  sira.setAttribute('role','img');
  sira.setAttribute('aria-live','polite');
  dugme.append(kagit);alan.replaceChildren(dugme,sira);
  alan.classList.add('df-kendi-resmi');
  let simdi:Bolge;
  function goster(b:Bolge,tik:boolean){
    simdi=b;
    const boya=renkler[b]!;
    const kaynak=tarif(boya,uc);
    const bas=kaynak.map(damla);
    const hedef=damla(boya);
    hedef.classList.add('df-son-damla');
    sira.setAttribute('aria-label',kaynak.map(etiket).join(' + ')+' → '+etiket(boya));
    sira.replaceChildren(...bas,hedef);
    sira.dataset.bolge=b;
    if(tik)efekt('tik',.56);
    if(AZ_HAREKET)return;
    // Damlaların küçük birer örneği birleşir. Bileşenlerin aslı
    // yerinde kalır, çocuk sonucu istediği kadar inceleyebilir.
    const hedefKutu=hedef.getBoundingClientRect();
    for(const [i,ornek] of bas.entries()){
      const r=ornek.getBoundingClientRect();
      const iz=ornek.cloneNode(true) as HTMLElement;
      iz.classList.add('df-damla-yol');
      iz.setAttribute('aria-hidden','true');
      sira.append(iz);
      iz.style.left=ornek.offsetLeft+'px';
      iz.style.top=ornek.offsetTop+'px';
      const dx=hedefKutu.x+hedefKutu.width/2-r.x-r.width/2;
      const dy=hedefKutu.y+hedefKutu.height/2-r.y-r.height/2;
      iz.animate([{translate:'0 0',scale:.67},{translate:dx*.52+'px '+(-r.height*.44)+'px',scale:.83,offset:.52},{translate:dx+'px '+dy+'px',scale:.47,opacity:0}],{duration:520,delay:100*i,easing:'ease-in-out',fill:'both'}).finished.then(()=>iz.remove(),()=>iz.remove());
    }
    hedef.animate([{scale:.45,opacity:.3},{scale:1.16,opacity:1,offset:.72},{scale:1}],{delay:325+100*(bas.length-1),duration:340,fill:'backwards'});
  }
  const siraBolge:Bolge[]=['turuncu','mor','yesil','kahve'];
  const ilk=siraBolge.find(b=>uc?renkler[b]==='kahve':tarif(renkler[b]!,false).length===2);
  goster(ilk??'turuncu',false);
  // Boş kenara veya klavyeyle dokunulunca bir sonraki bölgeyi göster.
  const siradaki=()=>siraBolge[(siraBolge.indexOf(simdi)+1)%siraBolge.length];
  let bas:PointerEvent|null=null;
  dugme.onpointerdown=e=>{if(e.button===0&&e.isPrimary){bas=e;dugme.setPointerCapture(e.pointerId);}};
  dugme.onpointerup=dugme.onpointercancel=dugme.onlostpointercapture=e=>{
    if(e.pointerId!==bas?.pointerId)return;
    const ilk=bas;bas=null;
    if(e.type!=='pointerup'||Math.hypot(e.clientX-ilk.clientX,e.clientY-ilk.clientY)>16)return;
    const r=kagit.getBoundingClientRect();
    const x=Math.floor((e.clientX-r.x)*kagit.width/r.width),y=Math.floor((e.clientY-r.y)*kagit.height/r.height);
    const b=x>=0&&x<kagit.width&&y>=0&&y<kagit.height?BOLGE[bolgeler[y*kagit.width+x]-1]:undefined;
    goster(b??siradaki(),true);
  };
  dugme.onclick=e=>{if(e.detail===0)goster(siradaki(),true);};
}
