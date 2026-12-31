import {h} from '../../src/ui/dom';
import {dugme,ikon} from './gorsel';
import {jest,merkez,sahnedenAyrilinca,salla,type Nokta} from './hareket';
import {hareketRehberi} from './rehber';
import './pizza-paylas.css';

import type {PizzaKesigi,PizzaKesimi} from './pizza-kesimi';

export function kesimCizgisi(yon:PizzaKesigi){return h('i.pz-kesilmis',{'data-yon':yon,'aria-hidden':true});}
function yukaridanNokta(kutu:DOMRect,p:Nokta){
  return {x:(p.x-kutu.left)/kutu.width-.5,y:(p.y-kutu.top)/kutu.height-.5};
}
/** One continuous drag must enter, pass through the centre and emerge at the opposite crust. */
export function pizzaKesimTahtasi(pizza:HTMLElement,t:PizzaKesimi,kaydet:()=>void,ses:()=>void,bitir:()=>void){
  const tahta=h('section.pz-kesim-masasi',{'aria-label':'Pizza dilimleme tahtası'});
  const b=dugme('Pizza ruletini hamurun bir kenarından karşı kenarına sür','pz-rulet-yolu',pizza);
  const alet=h('img.pz-kesme-ruleti',{src:new URL('../../assets/sef/firin/pizza-ruleti.webp',import.meta.url).href,alt:'',draggable:false});
  const iz=h('i.sef-cizgi.sef-sirada.pz-kesim-izi',{'aria-hidden':true});
  const teslim=dugme('Dört dilimi servis tabağına al','pz-paylas-tamam',ikon('ileri'));
  const durum=h('span.pz-paylas-dilimleri',{role:'status','aria-live':'polite'});
  tahta.append(b,durum,teslim);
  let yol:Nokta[]=[];
  const gidilecek=():PizzaKesigi=>t.kesikler.includes('dikey')?'yatay':'dikey';
  // Beş saniye beklenince el, kesik çizgi boyunca bir kenardan karşı kenara yürür; dilimler hazırsa oku gösterir.
  const isaret=hareketRehberi(tahta,()=>{
    if(!teslim.disabled)return [merkez(teslim)];
    const r=b.getBoundingClientRect(),dikey=gidilecek()==='dikey',nokta=(o:number)=>dikey?{x:r.x+r.width/2,y:r.y+r.height*o}:{x:r.x+r.width*o,y:r.y+r.height/2};
    return [nokta(.08),nokta(.95)];
  },()=>true);
  function goster(){
    b.replaceChildren(pizza);
    for(const y of t.kesikler)b.append(kesimCizgisi(y));
    teslim.disabled=teslim.hidden=t.kesikler.length<2;b.disabled=!teslim.disabled;
    durum.replaceChildren();durum.setAttribute('aria-label',(t.kesikler.length?2*t.kesikler.length:1)+' pizza dilimi');
    for(let i=0;i<4;i++)durum.append(h('i',{'data-tamam':String(i<(t.kesikler.length?2*t.kesikler.length:1))}));
    isaret.planla();
    if(b.disabled)return;
    const yon=gidilecek();iz.dataset.yon=yon;iz.classList.toggle('sef-dik',yon==='dikey');b.append(iz,alet);alet.style.left=yon==='dikey'?'50%':'8%';alet.style.top=yon==='dikey'?'8%':'50%';
  }
  function kes(yon:PizzaKesigi){
    if(t.kesikler.includes(yon))return;
    t.kesikler.push(yon);ses();kaydet();goster();
  }
  const tasi=(n:Nokta)=>{
    const p=yukaridanNokta(b.getBoundingClientRect(),n);yol.push(p);
    alet.style.left=Math.max(2,Math.min(98,p.x*100+50))+'%';alet.style.top=Math.max(2,Math.min(98,p.y*100+50))+'%';
  };
  jest(b,{basla:n=>{yol=[];tasi(n);},tasi,birak:n=>{
    tasi(n);const once=t.kesikler.length;
    for(const yon of ['dikey','yatay'] as const){
      if(t.kesikler.includes(yon))continue;
      const duz=yon==='dikey'?'y':'x',yan=yon==='dikey'?'x':'y';
      const bas=yol[0],son=yol[yol.length-1];
      const kesti=bas[duz]*son[duz]<0&&Math.min(Math.abs(bas[duz]),Math.abs(son[duz]))>.29&&
        yol.every(p=>Math.abs(p[yan])<.2)&&Math.abs(son[yan]-bas[yan])<=.28;
      if(kesti){kes(yon);break;}
    }
    const kalan=t.kesikler.length;
    yol=[];goster();
    // Kısa ya da eğri geçişte rulet yerine döner ve sallanır, çizgi beklemeye devam eder.
    if(kalan===once)salla(alet,iz);
  },iptal:()=>{yol=[];goster();},klavye:()=>kes(gidilecek())});
  jest(teslim,{birak:(_,__,tik)=>{if(tik)bitir();},klavye:bitir});goster();queueMicrotask(()=>sahnedenAyrilinca(tahta,isaret.kapat));return tahta;
}
