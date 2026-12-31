import el from '../../assets/ortak/dugme/el.webp';
import type {Kose,KresKaydi} from './kres-kaydi';
import {sesiAc} from '../../src/audio/ses';

type Oda='anasinifi'|'oyun-odasi';
type KoseIpucu={id:string;is?:Kose;ses?:string};
const koseler:Record<Oda,KoseIpucu[]>={
  anasinifi:[
    {id:'boya',is:'boyahane'},{id:'meyve',is:'meyve-hayvan',ses:'hayvan'},{id:'sola',is:'gosteri',ses:'perde'},{id:'tahta-harf',is:'harf',ses:'tahta'},
    {id:'saksi',is:'bahce'},{id:'pano',is:'pano'},{id:'hali',is:'cember'},
    {id:'lavabo',is:'lavabo'},{id:'beslenme',is:'beslenme'}
  ],
  'oyun-odasi':[
    {id:'blok',is:'blok'},{id:'muzik',is:'muzik'},{id:'su',is:'su-masasi'},
    {id:'oyku',is:'oyku'},{id:'kagit',is:'kagit'},{id:'kolye',is:'kolye'},
    {id:'raftaki-araba',is:'blok',ses:'araba'}
  ]
};
const pati='<img class="kesif-el" alt="" draggable="false" src="'+el+'">';

export function odaKesfiniAc(alan:HTMLElement,oda:Oda,k:KresKaydi,soyle:(ses:string)=>void){
  const teklifler:KoseIpucu[]=[...koseler[oda]];
  if(oda==='anasinifi'&&k.biten.length>=2)teklifler.push({id:'zil'});
  const secenekler=teklifler.flatMap(kose=>{
    const tus=alan.querySelector<HTMLButtonElement>('[data-kres="'+kose.id+'"]');
    return tus?[{...kose,tus}]:[];
  });
  const im=document.createElement('span');
  im.className='kres-kesif-patisi';im.setAttribute('aria-hidden','true');im.innerHTML=pati;im.hidden=true;
  alan.append(im);
  let kaldir=0,sonSes='',sonSesAni=0;
  const uygun=()=>alan.isConnected&&!document.hidden&&!alan.closest('[inert]')&&!document.querySelector('dialog[open]');
  function gizle(){clearTimeout(kaldir);im.hidden=true;delete im.dataset.hedef}
  function teklif(x:number,y:number){
    gizle();
    if(!uygun())return;
    const adaylar=secenekler.map(kose=>{
      const r=kose.tus.getBoundingClientRect();
      const cx=r.left+r.width*.5,cy=r.top+r.height*.5;
      const puan=Math.hypot(cx-x,cy-y);
      return {kose,cx,cy,puan};
    }).sort((a,b)=>a.puan-b.puan);
    const aday=adaylar[0];if(!aday)return;
    const r=alan.getBoundingClientRect();
    im.style.left=(aday.cx-r.left)/r.width*100+'%';im.style.top=(aday.cy-r.top)/r.height*100+'%';
    im.dataset.hedef=aday.kose.id;im.hidden=false;
    if(sonSes!==aday.kose.id||performance.now()-sonSesAni>6500){
      sonSes=aday.kose.id;sonSesAni=performance.now();
      sesiAc();soyle('kres_kesif_'+(aday.kose.ses??aday.kose.id));
    }
    kaldir=window.setTimeout(()=>{im.hidden=true;delete im.dataset.hedef},3400);
  }
  let baslangic:{id:number;x:number;y:number}|undefined;
  function bas(ev:PointerEvent){
    gizle();
    baslangic=ev.isPrimary&&ev.button===0&&ev.target===alan?{id:ev.pointerId,x:ev.clientX,y:ev.clientY}:undefined;
  }
  function bosDokunus(ev:PointerEvent){
    const ilk=baslangic;baslangic=undefined;
    if(!ilk||ilk.id!==ev.pointerId||ev.target!==alan||Math.hypot(ev.clientX-ilk.x,ev.clientY-ilk.y)>16)return;
    teklif(ev.clientX,ev.clientY);
  }
  alan.addEventListener('pointerdown',bas);
  alan.addEventListener('pointerup',bosDokunus);
  alan.addEventListener('focusin',gizle);
  return ()=>{
    gizle();im.remove();
    alan.removeEventListener('pointerdown',bas);alan.removeEventListener('pointerup',bosDokunus);
    alan.removeEventListener('focusin',gizle);
  };
}
