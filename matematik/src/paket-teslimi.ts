import { coz, resimGoster } from './coz';
import {cevir} from '../../src/dil';
const resimler=import.meta.glob<string>('../../assets/matematik/paket-terazisi/dede-*.webp',{eager:true,import:'default',query:'?url'});
const kare=(ad:string,i:number)=>resimler['../../assets/matematik/paket-terazisi/dede-'+ad+'-'+i+'.webp'];
const bekleme=[300,210,230,210,220,240,270,600];
// Dedenin 384 × 512 tuvalinde pati temas merkezi, çizilen pozla birlikte ilerler.
const merkezler=[[282,264],[282,264],[282,264],[282,264],[270,248],[231,241],[229,235],[229,235]];
export function paketTeslimi(sahne:HTMLElement,paketAdresi:string,kefedenKalkti:()=>void) {
  const oyuncu=document.createElement('div');oyuncu.className='pt-dede';
  const dede=new Image(),pati=new Image(),kutu=document.createElement('div'),paket=new Image(),etiket=document.createElement('b');
  dede.alt=cevir('Dede Hasan','Grandpa Hasan');pati.alt='';kutu.className='pt-teslim-paketi';paket.alt='';paket.src=paketAdresi;kutu.append(paket,etiket);
  for(const adres of Object.values(resimler))void coz(adres);
  oyuncu.append(dede,kutu,pati);sahne.append(oyuncu);
  let raf=0,gecen=0,son=0,durak=false,oynuyor=false,kalkti=false;
  let bas:{x:number;y:number;width:number}|undefined;
  function poz(i:number) {
    if(oyuncu.dataset.kare===String(i))return;
    oyuncu.dataset.kare=String(i);resimGoster(dede,kare('alir',i)!);pati.hidden=i<4;
    if(i>=4)resimGoster(pati,kare('pati',i)!);
  }
  function konum(x:number,y:number,w:number) {
    kutu.style.left=x/384*100+'%';kutu.style.top=y/512*100+'%';kutu.style.width=w/384*100+'%';
  }
  function ciz(zaman:number) {
    if(!oynuyor||durak||!bas)return;
    if(son)gecen+=Math.min(90,zaman-son);son=zaman;
    let no=0,t=gecen;
    while(no<7&&t>=bekleme[no])t-=bekleme[no++];
    poz(no);
    const u=Math.min(1,Math.max(0,(gecen-240)/710));
    if(!kalkti&&u>0){kalkti=true;kefedenKalkti();}
    const yol=u*u*(3-2*u),w=bas.width+(150-bas.width)*yol;
    const yer=merkezler[no],once=merkezler[Math.max(0,no-1)],ara=Math.min(1,t/145);
    const x=once[0]+(yer[0]-once[0])*ara,y=once[1]+(yer[1]-once[1])*ara;
    konum(bas.x+(x-bas.x)*yol,bas.y+(y-bas.y)*yol-44*Math.sin(Math.PI*yol),w);
    if(no===7&&t>=bekleme[7]){oynuyor=false;return;}
    raf=requestAnimationFrame(ciz);
  }
  function goster(n:number,kaynak?:DOMRect) {
    cancelAnimationFrame(raf);oynuyor=false;son=0;gecen=0;kalkti=false;etiket.textContent=String(n);
    kutu.hidden=n===0;
    if(!n){poz(0);return;}
    if(!kaynak||matchMedia('(prefers-reduced-motion: reduce)').matches){
      poz(7);konum(merkezler[7][0],merkezler[7][1],150);kefedenKalkti();return;
    }
    const r=oyuncu.getBoundingClientRect();
    bas={x:((kaynak.left+kaynak.width/2-r.left)/r.width)*384,y:((kaynak.top+kaynak.height/2-r.top)/r.height)*512,width:kaynak.width/r.width*384};
    oynuyor=true;ciz(performance.now());
  }
  goster(0);
  return {goster,duraklat(b:boolean){durak=b;cancelAnimationFrame(raf);son=0;if(!b&&oynuyor)raf=requestAnimationFrame(ciz);},
    kapat(){oynuyor=false;cancelAnimationFrame(raf);oyuncu.remove();}};
}
