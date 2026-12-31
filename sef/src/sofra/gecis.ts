import {zaman} from '../hareket';
import type {Masa} from './cizim';
import {iki} from './tarif';

// Aynı tabak ve üstündekiler tek parça hareket eder. Konumlar, oyun ekranının
// kesirli ölçeği dahil, görünür iki yerleşimden ölçülür.
export function tabakGecisi(eski:HTMLElement|null,adim:string){
  if(!eski||zaman(500)<100)return;
  const tezgah=eski.dataset.adim==='pay'&&adim==='sec';
  const servis=eski.dataset.adim==='dagit'&&adim==='sun';
  if(!tezgah&&!servis)return;
  const once=iki.map(k=>eski.querySelector<HTMLElement>('.ps-tabak[data-kim="'+k+'"]')!.getBoundingClientRect());
  const garnitur=eski.querySelector('.ps-susler')?.getBoundingClientRect();
  const tahta=eski.querySelector<HTMLElement>('.ps-tahta');
  return (o:Masa,fon:HTMLElement,avlu:HTMLElement)=>{
    const {sahne}=o;
    const ms=servis?620:445;
    // Ortak bir saat ile tabağı, üstündekileri ve fonu birlikte ilerlet.
    // Yeniden çizim gecikirse kalan yol tek karede atlanmaz.
    const hareket=(el:HTMLElement,k:Keyframe[],sure:number,easing:string)=>{
      const a=el.animate(k,{duration:sure,easing,fill:'both'});
      a.pause();a.currentTime=0;return a;
    };
    const yol=(el:HTMLElement,a:DOMRect)=>{
      const b=el.getBoundingClientRect();
      const x=a.left-b.left+(a.width-b.width)/2;
      const y=a.top-b.top+(a.height-b.height)/2;
      return hareket(el,[
        {transform:'translate('+x+'px,'+y+'px) scale('+a.width/b.width+')'},
        {transform:'none'}
      ],ms,'cubic-bezier(.44,0,.2,1)');
    };
    o.kilitle(async()=>{
      const tum=iki.map(k=>yol(sahne.querySelector<HTMLElement>('.ps-tabak[data-kim="'+k+'"]')!,once[k]));
      const gostermek=(el:HTMLElement,bas:number)=>hareket(el,[{opacity:0},{opacity:0,offset:bas},{opacity:1}],ms,'linear');
      if(servis){
        fon.hidden=false;
        // Konuklar göründüğünde arkadaki mutfak tamamen kapanmış olur.
        tum.push(hareket(avlu,[{opacity:0},{opacity:0,offset:.18},{opacity:1,offset:.57},{opacity:1}],ms,'linear'));
        for(const e of sahne.querySelectorAll<HTMLElement>('.ps-konuk,.ps-yer'))tum.push(gostermek(e,.58));
        const sus=sahne.querySelector<HTMLElement>('.ps-susler');
        if(sus&&garnitur)tum.push(yol(sus,garnitur));
      }else{
        if(tahta){
          sahne.prepend(tahta);
          tum.push(hareket(tahta,[{opacity:1},{opacity:0}],ms*.65,'linear'));
        }
        for(const e of sahne.querySelectorAll<HTMLElement>('.ps-secim,.ps-bekle'))tum.push(gostermek(e,.4));
      }
      await new Promise<void>(bitti=>{
        let zaman=0,son=performance.now(),kare=0;
        function dur(){
          cancelAnimationFrame(kare);
          o.iptal.removeEventListener('abort',dur);
          for(const a of tum)a.cancel();
          bitti();
        }
        function ilerle(an:number){
          if(!o.gecerli()){dur();return;}
          zaman+=Math.max(0,Math.min(45,an-son));
          son=an;
          if(zaman>=ms){dur();return;}
          for(const a of tum)a.currentTime=zaman;
          kare=requestAnimationFrame(ilerle);
        }
        o.iptal.addEventListener('abort',dur,{once:true});
        kare=requestAnimationFrame(ilerle);
      });
      if(!o.gecerli())return;
      tahta?.remove();fon.hidden=servis;
    });
  };
}
