import {h} from '../../../src/ui/dom';
import {ingilizce} from '../../../src/dil';
import {merkez,type Nokta} from '../hareket';

const el=new URL('../../../assets/sef/ikon-atolyesi/simge/el.webp',import.meta.url).href;

/** Fişe dokunulduğunda sıradaki hareketi göster. İpucu hiçbir oyun girdisi üretmez. */
export function krepIpucu(alan:HTMLElement){
  let ipucu:HTMLImageElement|undefined;
  let an=0;
  const kaldir=()=>{clearTimeout(an);ipucu?.remove();ipucu=undefined;};
  const bul=(s:string)=>alan.querySelector<HTMLElement>(s);
  function goster(sira?:string){
    kaldir();
    const ham=bul('.kr-ham-malzeme:enabled');
    const cirp=bul('.kr-cirp'),kat=bul('.kr-kat'),yon=bul('.kr-yon');
    const cevir=bul('.kr-kaldir'),tabak=bul('.kr-sunum:enabled');
    const yukari=bul('.kr-kizarma [data-seviye=iyi]');
    const erken=alan.dataset.krepIsisi==='erken'&&yukari;
    const tamam=bul('.kr-onay:enabled');
    const meyve=sira?bul('[data-krep-meyve="'+sira+'"]'):null;
    const degistir=bul('.kr-dilim-sec[aria-pressed=true]');
    const uyumsuz=bul('.kr-dilim-sec[data-uyum=hayir]');
    const kaynak=ham||cirp||yon||(erken?(cevir?bul('.kr-geri-indir'):yukari):cevir)||
      bul('.kr-arac:not([style*="hidden"])')||kat||tabak||(meyve?.matches(':enabled')?meyve:uyumsuz)||tamam;
    if(!kaynak||!kaynak.getClientRects().length)return;
    const alanR=alan.getBoundingClientRect();
    const a=merkez(kaynak);
    const yol:Nokta[]=[a];
    const hedef=bul('.kr-hedef:enabled');
    if(cirp){
      const r=cirp.clientWidth*.28;
      yol.length=0;
      for(let i=0;i<=16;i++){
        const t=i*Math.PI/8;
        yol.push({x:a.x+r*Math.cos(t),y:a.y+r*Math.sin(t)});
      }
    }else if(cevir&&!erken)yol.push({x:a.x,y:a.y-alanR.height*.19});
    else if(tabak){
      const servis=(ingilizce()?bul('.kr-servis-hedef'):null)??bul('.kr-servis-zili');
      if(servis)yol.push(merkez(servis));
    }
    else if(kat)yol.push(merkez(kat.parentElement!));
    else if(hedef&&!erken&&!degistir)yol.push(merkez(bul('.kr-nokta')||hedef));
    const pos=({x,y}:Nokta)=>({left:Math.min(92,(x-alanR.left)*100/alanR.width)+'%',top:Math.min(88,(y-alanR.top)*100/alanR.height)+'%'});
    const g=h('img.kr-ipucu',{src:el,alt:'',draggable:false,'data-iz':kaynak.classList.item(0)??'altin'});
    ipucu=g;
    Object.assign(g.style,pos(yol[0]));
    alan.append(g);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      an=window.setTimeout(kaldir,1750);return;
    }
    const kareler=yol.map(pos);
    const anim=g.animate([
      {...kareler[0],opacity:0,scale:'.88'},...kareler.map(k=>({...k,opacity:1,scale:'1'})),
      {...kareler.at(-1),opacity:0,scale:'1'}
    ],{duration:yol.length>1?1650:1120,easing:'ease-in-out'});
    anim.onfinish=()=>g.remove();
  }
  alan.addEventListener('pointerdown',kaldir,true);
  alan.addEventListener('keydown',kaldir,true);
  return {kaldir,goster};
}
