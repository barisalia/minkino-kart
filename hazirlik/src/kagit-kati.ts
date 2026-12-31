import {kagitAdlari} from './kres-oyuncaklari';
import {okulUrl} from './okul-cizim';
type Nokta=[number,number];
/** Katların tutma köşesi ve buluşma yeri (700×700 kâğıt tuvalinde). 0: alt köşe üste, 1: iki yan köşe tepeye, 2: elmas yanlara açılır. */
export const katNoktalari:[Nokta,Nokta][]=[[[350,689],[350,11]],[[689,520],[350,175]],[[530,350],[680,350]]];
/** Katlanan kâğıt bir sonraki çizimin yerine kayar (tuvalin yüzdesi) */
export const katKaymasi=[0,-23.4,0];
let no=0;
const duz=(asama:number,renk:number,arka=false)=>'<image href="'+okulUrl(asama===0&&arka?'kagit-arka-'+renk:'kagit-'+asama+'-'+renk)+'" width="700" height="700"'+(asama===0?' transform="rotate(45 350 350)"':'')+'/>';
export const kagitCizimi=(asama:number,renk:number)=>'<svg class="kres-kat-kagidi" viewBox="0 0 700 700" role="img" aria-label="'+kagitAdlari[renk]+' kâğıt">'+duz(asama,renk)+'</svg>';

/** Kâğıt parmağın altında gerçekten katlanır: köşe ile parmağın orta dikmesi kat çizgisidir, kanat aynı çizimin yansımasıdır. */
export function kagidiKat(svg:SVGSVGElement,asama:number,renk:number,son:Nokta|null){
  const bas=katNoktalari[asama][0];
  if(!son||Math.hypot(son[0]-bas[0],son[1]-bas[1])<3){svg.innerHTML=duz(asama,renk);return}
  if(asama===2){
    const o=Math.max(0,Math.min(1,(son[0]-bas[0])/150));
    svg.innerHTML='<g transform="translate(350 350) scale('+(1+.62*o)+' '+(1-.3*o)+') translate(-350 -350)">'+duz(2,renk)+'</g>';return;
  }
  const kanat=(a:Nokta,b:Nokta)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],boy=Math.hypot(dx,dy),nx=dx/boy,ny=dy/boy,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,k=mx*nx+my*ny;
    // Kat çizgisinin iki yanı: kalan yüz ve kalkan kanat
    const yari=(yon:number)=>[[-900,0],[900,0],[900,1800],[-900,1800]].map(([u,v])=>(mx-ny*u+nx*v*yon).toFixed(1)+','+(my+nx*u+ny*v*yon).toFixed(1)).join(' ');
    return {id:'kat-'+(++no),kalan:yari(1),kalkan:yari(-1),yansit:[1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,2*k*nx,2*k*ny].map(n=>n.toFixed(4)).join(' ')};
  };
  const ayna=(p:Nokta):Nokta=>[700-p[0],p[1]];
  const kanatlar=asama===1?[kanat(ayna(bas),ayna(son)),kanat(bas,son)]:[kanat(bas,son)];
  svg.innerHTML='<defs>'+kanatlar.map(k=>'<clipPath id="'+k.id+'a"><polygon points="'+k.kalan+'"/></clipPath><clipPath id="'+k.id+'b"><polygon points="'+k.kalkan+'"/></clipPath>').join('')+'</defs>'+
    '<g class="kat-yuz">'+kanatlar.reduce((ic,k)=>'<g clip-path="url(#'+k.id+'a)">'+ic+'</g>',duz(asama,renk))+'</g>'+
    kanatlar.map(k=>'<g class="kat-yuz"><g transform="matrix('+k.yansit+')"><g clip-path="url(#'+k.id+'b)">'+duz(asama,renk,true)+'</g></g></g>').join('');
}
/** Parmak bırakınca ya da kâğıda dokununca kat kendiliğinden tamamlanır */
export function katiBitir(svg:SVGSVGElement,asama:number,renk:number,son:Nokta|null,sonra:()=>void,bekle=false){
  const [bas,hedef]=katNoktalari[asama],ilk=son??bas;
  if(bekle){sonra();return}
  const sure=son?260:620,t0=performance.now();
  const kare=(t:number)=>{
    if(!svg.isConnected)return;
    const f=Math.min(1,Math.max(0,(t-t0)/sure)),e=f*f*(3-2*f),yay=asama<2?Math.sin(Math.PI*e)*(son?0:60):0;
    kagidiKat(svg,asama,renk,[ilk[0]+(hedef[0]-ilk[0])*e+yay,ilk[1]+(hedef[1]-ilk[1])*e]);
    if(f<1)requestAnimationFrame(kare);else sonra();
  };
  requestAnimationFrame(kare);
}
