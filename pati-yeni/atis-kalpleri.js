// Top oyununun sayacı: her getirişte hayvanın iki yanında bir kalp dolar. Çizim, sevmedeki kalbin aynısıdır.
const YERLER=[[-.6,.36],[.6,.36],[-.53,.06],[.53,.06]];
const azalt=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function kalpKoy(sahne,resim,no,_adet,hazir=false){
 const pet=sahne?.querySelector('.buyuk');if(!pet)return;
 const s=sahne.getBoundingClientRect(),yon=pet.style.transform;
 pet.style.transform='none';const p=pet.getBoundingClientRect();pet.style.transform=yon;
 const en=Math.min(p.width,p.height*1.05),boy=Math.max(34,Math.min(72,s.height*.115)),[dx,dy]=YERLER[no%YERLER.length];
 const x=p.left-s.left+p.width/2+dx*en,y=Math.max(boy*.6,p.top-s.top+dy*p.height);
 const k=document.createElement('img');k.src=resim;k.alt='';k.className='atis-kalbi';
 Object.assign(k.style,{left:x+'px',top:y+'px',width:boy+'px',height:boy+'px'});
 sahne.append(k);
 if(!hazir&&!azalt())k.animate([{transform:`translate(${-dx*en*.8}px,${p.height*.35}px) scale(.2)`,opacity:0},{opacity:1,offset:.25},{transform:'scale(1.35)',offset:.7},{transform:'none'}],{duration:520,easing:'ease-out'});
}
/** Oyun bitti: kalpler birlikte atar, sonra yükselip kaybolur. */
export function kalpleriUcur(sahne){
 sahne.querySelectorAll('.atis-kalbi').forEach((k,i)=>{
  const a=k.animate(azalt()?[{opacity:1},{opacity:1,offset:.85},{opacity:0}]:[{transform:'none',opacity:1},{transform:'scale(1.3)',offset:.12},{transform:'none',offset:.24},{transform:'scale(1.3)',offset:.36},{transform:'none',opacity:1,offset:.55},{transform:'translateY(-70px) scale(.7)',opacity:0}],{duration:2100,delay:i*60,easing:'ease-in-out',fill:'both'});
  a.finished.then(()=>k.remove(),()=>{});
 });
}
