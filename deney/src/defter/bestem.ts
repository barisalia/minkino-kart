import { menuYasiOku } from '../../../src/engine/menu-yas';
import { cevir } from '../../../src/dil/tercih';
import { yasKumesi, type Seviye } from '../deney-mantik';
import { CAM_RENGI, KUS_KARE_MS, ezgiyiOku, vurusArasi } from '../ceren/ezgi';
import { bardakCal } from '../ceren/bardak-sesi';
import { coz, resimGoster } from '../coz';
import { AZ_HAREKET, cizim, img } from './ortak';

// Defterde ezginin aslı saklı kalır. Kuşa dokunup çocuğun ezgisini
// dinleyebilir veya tek bir bardağın sesini karşılaştırabilirsin.
export function bestem(alan:HTMLElement,anlatimiBitir:()=>void){
  const ezgi=ezgiyiOku(yasKumesi(menuYasiOku()));
  if(!ezgi.length||!alan.isConnected)return;
  const kareler=KUS_KARE_MS.map((_,n)=>cizim(n?'mz-kus-'+n:'mz-kus'));
  if(!kareler.every(Boolean)||!cizim('mz-bardak'))return;
  for(const k of kareler)void coz(k);
  const notalar=document.createElement('div');
  notalar.className='df-ezgi-notalar';
  const dugme=(ad:string,sinif:string)=>{
    const b=document.createElement('button');
    b.type='button';b.className=sinif;b.setAttribute('aria-label',ad);return b;
  };
  const kus=dugme(cevir('Bestemi çal','Play my tune'),'df-kus');
  const resim=img('mz-kus');
  kus.append(resim);
  const sesler=document.createElement('div');sesler.className='df-ezgi-sira';
  const iz=ezgi.map(([ton])=>{
    const e=document.createElement('i');
    e.style.setProperty('--ton',CAM_RENGI[ton-1]);e.style.top=(ton-1)*14+'%';
    e.dataset.ton=String(ton);sesler.append(e);return e;
  });
  const camlar=([1,2,3,4] as const).map(v=>{
    const b=dugme(cevir(v+'. bardağı çal','Play glass '+v),'df-ezgi-cam');
    b.style.setProperty('--ton',CAM_RENGI[v-1]);
    b.style.setProperty('--su',(30+v*34)/2+'%');
    b.dataset.ton=String(v);
    const cam=document.createElement('span');
    cam.append(img('mz-bardak'));b.append(cam);notalar.append(b);
    return b;
  });
  alan.classList.add('df-bestem');
  alan.replaceChildren(kus,sesler,notalar);
  let oynatma:AbortController|undefined;
  function sus(){
    oynatma?.abort();
    oynatma=undefined;
    for(const e of [...iz,...camlar])e.classList.remove('df-vur');
    resimGoster(resim,kareler[0]!);
    delete alan.dataset.caliyor;
  }
  // Çabuk geçişte zamanlayıcı veya çınlama sonraki sayfaya taşınmasın.
  function cal(ton?:Seviye){
    if(!alan.isConnected)return;
    sus();anlatimiBitir();
    oynatma=new AbortController();
    const sinyal=oynatma.signal;
    let zaman=0;
    const zamanlayicilar:number[]=[];
    const sonra=(ms:number,fn:()=>void)=>{
      zamanlayicilar.push(window.setTimeout(()=>{if(alan.isConnected&&!sinyal.aborted)fn();},ms));
    };
    sinyal.addEventListener('abort',()=>zamanlayicilar.forEach(clearTimeout),{once:true});
    const tur=ton?[[ton,0] as const]:ezgi;
    alan.dataset.caliyor=ton?'tek':'beste';
    for(const [n,[v,t]] of tur.entries()){
      const e=camlar[v-1];
      const isaret=ton?iz.filter(k=>k.dataset.ton===String(ton)):[iz[n]];
      const aralik=tur[n+1]?vurusArasi(tur[n+1][1]-t):560;
      sonra(zaman,()=>{
        e.classList.add('df-vur');
        for(const k of isaret)k.classList.add('df-vur');
        bardakCal(v,!ton,sinyal);
      });
      if(!ton&&!AZ_HAREKET){
        let an=zaman;
        KUS_KARE_MS.forEach((sure,j)=>{
          sonra(an,()=>{resimGoster(resim,kareler[j]!);});
          an+=sure;
        });
        sonra(an,()=>{resimGoster(resim,kareler[0]!);});
      }
      sonra(zaman+aralik-58,()=>{
        e.classList.remove('df-vur');
        for(const k of isaret)k.classList.remove('df-vur');
      });
      zaman+=aralik;
    }
    sonra(zaman,()=>{delete alan.dataset.caliyor;});
  }
  // Kaydırarak sayfa çevirmek notaya basılmış sayılmaz.
  function bagla(b:HTMLButtonElement,ton?:Seviye){
    let bas:PointerEvent|undefined;
    b.onpointerdown=e=>{if(e.isPrimary&&e.button===0){bas=e;b.setPointerCapture(e.pointerId);}};
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      if(!bas||e.pointerId!==bas.pointerId)return;
      const a=bas;bas=undefined;
      if(e.type==='pointerup'&&Math.hypot(e.clientX-a.clientX,e.clientY-a.clientY)<16)cal(ton);
    };
    b.onclick=e=>{if(!e.detail)cal(ton);};
  }
  bagla(kus);camlar.forEach((b,i)=>bagla(b,(i+1) as Seviye));
  return sus;
}
