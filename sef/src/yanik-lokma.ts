import {h} from '../../src/ui/dom';
import {efekt} from '../../src/audio/efekt';
import {hareket,zaman} from './hareket';
import './yanik-lokma.css';

const duman=new URL('../../assets/matematik/dolmus/duman-0.webp',import.meta.url).href;

/** Yanmış yemeğin ilk lokması: konuk iki kez kara duman öksürür. */
export async function yanikLokma(sahne:HTMLElement,sesli:()=>boolean){
  const konuk=sahne.querySelector<HTMLElement>('.salon-figur:not(.salon-arkadas)');
  const beden=konuk?.querySelector<HTMLElement>('.restoran-oyuncu-bedeni');
  if(!konuk||!beden)return;
  const yuz=(ad:string)=>konuk.dispatchEvent(new CustomEvent('restoran-yuz',{detail:ad}));
  const govde=beden.querySelector<HTMLElement>('img');
  yuz('eksi');
  for(let i=0;i<2&&sahne.isConnected;i++){
    const s=sahne.getBoundingClientRect(),r=beden.getBoundingClientRect(),k=sahne.offsetWidth?s.width/sahne.offsetWidth||1:1;
    const agizX=Number(konuk.dataset.agizX??.5),yon=agizX<.5?-1:1,bedenEni=r.width/k,en=bedenEni*.42;
    const el=h('img.yanik-dumani',{src:duman,alt:'',draggable:false});
    el.style.left=(r.left-s.left)/k+bedenEni*(agizX+.06*yon)+'px';
    el.style.top=(r.top-s.top+r.height*Number(konuk.dataset.agizY??.45))/k+'px';
    el.style.width=en+'px';
    sahne.append(el);if(sesli())efekt.pof();
    const cevir='scaleX('+yon+')';
    void hareket(el,[{transform:cevir+' scale(.15)',opacity:1},{transform:'translate('+en*.35*yon+'px,'+-en*.2+'px) '+cevir+' scale(1)',opacity:1,offset:.35},{transform:'translate('+en*.75*yon+'px,'+-en*.75+'px) '+cevir+' scale(1.12)',opacity:0}],1100).then(()=>el.remove());
    if(govde)await hareket(govde,[{transform:'none'},{transform:'rotate(4deg) translateY(2%)'},{transform:'none'}],420);
    await new Promise(r=>setTimeout(r,zaman(120)));
  }
  if(sahne.isConnected)yuz('kapali');
}
