// Çocuk birkaç saniye durunca sıradaki dokunuşu gösteren tek el. Hedefi oyun söyler; el kendi karar vermez.
import el from '../assets/ortak/dugme/el.webp?url';

const BEKLE=3500;
export function yolGosteren(hedefBul){
 const im=document.createElement('img');
 im.src=el;im.alt='';im.className='yol-eli';im.hidden=true;im.setAttribute('aria-hidden','true');
 document.body.append(im);
 let son=Date.now();
 const dokun=()=>{son=Date.now();im.hidden=true;};
 addEventListener('pointerdown',dokun,true);
 addEventListener('keydown',dokun,true);
 // Hareket eden hayvanın ve yeni açılan ekranın üstünde doğru yerde kalsın diye her karede ölçülür.
 (function izle(){
  requestAnimationFrame(izle);
  if(document.hidden||Date.now()-son<BEKLE)return;
  const hedef=hedefBul(),k=hedef?.getBoundingClientRect();
  if(!k||!k.width||hedef.disabled){im.hidden=true;return;}
  im.hidden=false;im.classList.toggle('ovuyor',hedef.matches('.sayfa-banyo .buyuk'));
  // Hayvanı gösterirken parmak göğsün altına, patilere iner; yüzü açık kalır.
  const pati=hedef.matches('.hayvana-git,.sayfa-bakim .buyuk,.hedef')&&!hedef.closest('.alan-golet,.ortam-golet');
  const el=im.offsetWidth,fiyat=hedef.matches('.urun-kart')&&hedef.querySelector('.para-miktar')?.getBoundingClientRect();
  let x=k.left+k.width/2;const y=pati?k.bottom-Math.min(k.width,k.height)*.23:k.top+k.height*(fiyat?.42:.55);
  // Yiyecek kartında yemeğin sağ ucunu gösterir; fiyat açıkta kalır.
  if(fiyat)x=Math.max(fiyat.right+4+el*.4,k.right-el*.55);
  // Ekranın en altındaki düğmede el kesilmesin; yukarıdan aşağıya gösterir.
  const ters=y+im.offsetHeight*(pati?.45:.85)>innerHeight;
  im.classList.toggle('ters',ters);
  // Kenardaki okta parmakların ucu ekrandan taşmasın: el öbür yana döner, gerekirse biraz içeri gelir.
  const ayna=!ters&&x+el*.6>innerWidth-4;im.classList.toggle('ayna',ayna);
  const sol=ters||ayna?.6:.4;x=Math.max(4+el*sol,Math.min(innerWidth-4-el*(1-sol),x));
  im.style.left=x+'px';im.style.top=(ters?y-im.offsetHeight:y)+'px';
 })();
}
