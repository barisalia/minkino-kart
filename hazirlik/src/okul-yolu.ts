import {ayakSesi} from '../../src/audio/sahne-ortami';
import {cevir} from '../../src/dil';
import type {Renk} from './model';
import yol from '../../assets/hazirlik/kres/yol-fon-genis.webp?url';
import okul from '../../assets/hazirlik/kres/okul-kapisi-genis.webp?url';

const adimlar=import.meta.glob<string>('../../assets/hazirlik/kres/*-canta-yuru-*.webp',{eager:true,query:'?url',import:'default'});

/** Dönüşte kapı sağda. Sabah aynı kaldırımı evden çıkış yönünde görüyoruz. */
export function okulYolu(alan:HTMLElement,renk:Renk,varis:()=>void){
  const resim=(src:string)=>{
    const im=new Image();
    im.src=src;im.alt='';im.draggable=false;
    return im;
  };
  const sokak=resim(yol),kapida=resim(okul);
  sokak.className='sabah-sokak';
  const durak=document.createElement('button'),kino=document.createElement('button');
  durak.dataset.yol='bahce';kino.dataset.yol='kino';
  durak.setAttribute('aria-label',cevir('Bahçe kapısına yürü','Walk to the garden gate.'));
  kino.setAttribute('aria-label',cevir('Kino ile okula yürü','Walk to school with Kino.'));
  const kareler=Array.from({length:8},(_,i)=>resim(adimlar['../../assets/hazirlik/kres/'+renk+'-canta-yuru-'+i+'.webp']));
  const hazir=Promise.allSettled([...kareler,sokak,kapida].map(im=>im.decode()));
  kino.append(...kareler);
  alan.append(sokak,durak,kino);
  let raf=0,aktif=false,kapali=false,once=-1,temas=-1;
  function poz(n:number,oran:number){
    if(once!==n){
      kareler.forEach((im,i)=>im.hidden=i!==n);
      once=n;
    }
    kino.style.left=(23+oran*53)+'%';
  }
  function dur(){
    aktif=false;cancelAnimationFrame(raf);
    durak.disabled=kino.disabled=false;
    temas=-1;poz(2,0);
  }
  async function yuru(){
    if(aktif||kapali)return;
    aktif=true;durak.disabled=kino.disabled=true;
    await hazir;
    if(!aktif||kapali)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||kareler.some(im=>!im.naturalWidth)){varis();return}
    const toplam=Math.max(8,Math.round(alan.clientWidth*.53/(kino.clientHeight*.56)*8));
    const bas=performance.now();
    function ilerle(an:number){
      if(!aktif||kapali||document.hidden)return;
      const t=Math.max(0,(an-bas)/95),adim=Math.floor(t);
      if(adim>=toplam){varis();return}
      poz(adim%8,t/toplam);
      if(temas!==Math.floor(adim/4)){temas=Math.floor(adim/4);ayakSesi(temas%2===0)}
      raf=requestAnimationFrame(ilerle);
    }
    raf=requestAnimationFrame(ilerle);
  }
  durak.onclick=kino.onclick=yuru;
  poz(2,0);
  window.addEventListener('hazirlik-mola',dur);
  return ()=>{kapali=true;cancelAnimationFrame(raf);window.removeEventListener('hazirlik-mola',dur)};
}
