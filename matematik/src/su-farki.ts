import { ISARET } from '../../src/ui/ortak-dugme';
import { arac } from './su-oyuncak';
import { cevir } from '../../src/dil';
import type {FarkDurumu} from './su-olcusu-mantik';

/** Aynı büyüklükte iki ölçü kabında birim çiftlerini işaretle. Su yerinde kalır. */
export function suFarki(kaplar:HTMLElement,alt:HTMLElement,baslik:HTMLElement,sol:number,sag:number,
  durum:FarkDurumu,kaydet:()=>void,say:(n:number)=>void,tamamla:()=>void) {
  const ortak=Math.min(sol,sag), fark=Math.abs(sol-sag);
  const eslestir=cevir('Birer ölçüyü eşle','Match one scoop from each side');
  const katmanlar=[...kaplar.querySelectorAll<HTMLElement>('.su-istasyon > .su-hazne')].map((govde,i)=>{
    const serit=document.createElement('div');serit.className='su-fark-seridi';serit.setAttribute('aria-hidden','true');
    govde.append(serit);
    for(let n=0;n<(i===0?sol:sag);n++){
      const bolme=document.createElement('span');bolme.className='su-fark-birimi';bolme.style.bottom=(n*20)+'%';serit.append(bolme);
    }
    return serit;
  });
  function dugme(metin:string,ad:string,eylem:()=>void) {
    const b=document.createElement('button');b.type='button';b.className='su-dugme';
    b.textContent=metin;b.setAttribute('aria-label',ad);b.onclick=eylem;return b;
  }
  function goster() {
    const hepsi=durum.eslenen===ortak;
    baslik.textContent=durum.buldu?(fark===0?cevir('Hiç artmadı. İkisi eşit!','None left over. They are equal!'):cevir(fark+' ölçü arttı!',fark+' scoop'+(fark===1?'':'s')+' left over!')):
      hepsi?cevir('Kaç ölçü arttı?','How many scoops are left over?'):durum.ilkTaraf!==undefined?
      cevir('Öteki kaptan eşini seç','Choose its partner in the other cup'):cevir('İki kapta eş olanları bul','Pair up the scoops in both cups');
    katmanlar.forEach((kat,taraf)=>[...kat.children].forEach((el,n)=>{
      el.classList.remove('su-oku');
      el.classList.toggle('eslesti',n<durum.eslenen);
      el.classList.toggle('bekliyor',!hepsi&&n===durum.eslenen&&taraf!==durum.ilkTaraf);
      el.classList.toggle('secildi',!hepsi&&n===durum.eslenen&&taraf===durum.ilkTaraf);
      el.classList.toggle('artan',hepsi&&n>=ortak);
    }));
    alt.replaceChildren();
    if(durum.buldu){
      const uygula=dugme(cevir('Kapları hazırla','Prepare the cups'),cevir('Ölçtüğün suyla kapları hazırla','Prepare the cups using your measurements'),tamamla);
      uygula.className='od-genis';uygula.innerHTML=ISARET.ileri+cevir('Kapları hazırla','Get cups ready');alt.append(uygula);
    }else if(!hepsi){
      const tamamla=()=>{
        if(durum.eslenen>=ortak)return;
        delete durum.ilkTaraf;durum.eslenen++;say(durum.eslenen);kaydet();goster();
      };
      const b=dugme(cevir('Bir çift bul','Match a pair'),eslestir,tamamla);
      b.classList.add('su-fark-esle');alt.append(arac(b,'esle',cevir('Bir çift bul','Match a pair')));
      for(const [i,k] of katmanlar.entries()){
        const govde=k.parentElement!;
        govde.querySelector('.su-kabi-sec')?.remove();
        const ad=i===0?cevir('Sol kaptan bir ölçü seç','Choose a scoop in the left cup'):cevir('Sağ kaptan bir ölçü seç','Choose a scoop in the right cup');
        const sec=dugme('',ad,()=>{
          if(durum.ilkTaraf!==undefined&&durum.ilkTaraf!==i){tamamla();return;}
          if(durum.ilkTaraf===i)delete durum.ilkTaraf;
          else durum.ilkTaraf=i as 0|1;
          kaydet();goster();
        });
        sec.setAttribute('aria-pressed',String(i===durum.ilkTaraf));sec.className='su-kabi-sec';govde.append(sec);
      }
    }else{
      for(const k of katmanlar)k.parentElement?.querySelector('.su-kabi-sec')?.remove();
      const secenekler=[...new Set([Math.max(0,fark-1),fark,fark+1])];
      if(fark===0)secenekler.push(2);
      for(const n of secenekler){
        const b=dugme(String(n),cevir(n+' ölçü',n+' scoop'+(n===1?'':'s')),()=>{
          if(n===fark){durum.buldu=true;kaydet();say(n);goster();}
          else {baslik.textContent=fark?cevir('Eşleşmeyen ölçüleri say','Count the scoops without a partner'):cevir('Hepsinin eşi var. Kaç ölçü arttı?','Every scoop has a partner. How many are left?');
            for(const serit of katmanlar)for(const parca of serit.querySelectorAll('.artan')){
            if(!matchMedia('(prefers-reduced-motion: reduce)').matches)parca.animate([{opacity:1},{opacity:.48},{opacity:1}],{duration:600});
          }say(fark);}
        });
        b.classList.add('su-fark-cevap');alt.append(b);
      }
    }
  }
  goster();
}
