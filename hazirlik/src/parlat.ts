import './parlat.css';

const secilebilir=(e:HTMLElement)=>!e.hidden&&!(e as HTMLButtonElement).disabled&&e.getClientRects().length>0;
function isik(e:HTMLElement){
  e.classList.remove('hat-parla');void e.offsetWidth;e.classList.add('hat-parla');
  const bitti=(o:AnimationEvent)=>{if(o.target!==e||!o.animationName.startsWith('hat-'))return;e.classList.remove('hat-parla');e.removeEventListener('animationend',bitti)};
  e.addEventListener('animationend',bitti);
}
/** Dokunulacak eşyalar beyaz ve pembe hatla çevrilidir (stil.css → .hatli) ve ekranda sırayla parlar. `ilk`: ilk parlamaya kadar geçen süre. */
export function sirayaParlat(alan:HTMLElement,secici:string,ara=1500,ilk=ara){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
  let n=0;
  const parla=()=>{
    if(!alan.isConnected){clearInterval(saat);return}
    if(document.hidden||alan.closest('[inert]')||alan.querySelector('.kres-elde,.elde,.kres-secili'))return;
    const liste=[...alan.querySelectorAll<HTMLElement>(secici)].filter(secilebilir);
    if(liste.length)isik(liste[n++%liste.length]);
  };
  let saat=window.setTimeout(()=>{saat=window.setInterval(parla,ara);parla()},ilk);
  return ()=>{clearTimeout(saat);clearInterval(saat)};
}

interface DavetAyari {
  /** İlk parlamaya kadar geçen süre (ms). */ ilk?:number;
  /** İki parlama arası (ms). */ ara?:number;
  /** Boş yere dokununca yinelenecek yönerge; konuşma sürerken çağırmamak çağıranın işi. */ ses?:()=>void;
  /** true dönerse o an parlamaz ve boş dokunuşa karışmaz (oyun başladı, ekran kapandı). */ dursun?:()=>boolean;
}
/**
 * Açılış ekranı ve raflar: dokunulacak resimler birer birer beyaz ve pembe hatla parlar (parlat.css → .parlak-davet),
 * boş yere dokununca sıradaki hemen parlar ve yönerge yinelenir. Yalnız ekranda görünenler sıraya girer.
 * Dönen işlev kapatır; alan ekrandan kalkınca kendiliğinden durur.
 */
export function dokunDaveti(alan:HTMLElement,secici:string|(()=>HTMLElement[]),{ilk=700,ara=1900,ses,dursun}:DavetAyari={}){
  alan.classList.add('parlak-davet');
  let n=0,saat=0,son=0,acildi=false;
  const parla=()=>{
    clearTimeout(saat);
    if(kapali)return;
    if(acildi&&!alan.isConnected)return;
    acildi=alan.isConnected;
    saat=window.setTimeout(parla,ara);
    if(!acildi||document.hidden||alan.closest('[inert]')||dursun?.())return;
    const s=alan.getBoundingClientRect();
    const liste=(typeof secici==='string'?[...alan.querySelectorAll<HTMLElement>(secici)]:secici()).filter(e=>{
      if(!secilebilir(e))return false;
      const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
      return x>s.left&&x<s.right&&y>s.top&&y<s.bottom&&x>0&&x<innerWidth&&y>0&&y<innerHeight;
    });
    if(liste.length)isik(liste[n++%liste.length]);
  };
  let kapali=false;
  const bos=(e:Event)=>{
    if(dursun?.()||(e.target as Element).closest('button,a,input,[role=button],dialog'))return;
    if(e.timeStamp-son<700)return;
    son=e.timeStamp;parla();ses?.();
  };
  alan.addEventListener('click',bos);
  saat=window.setTimeout(parla,ilk);
  return ()=>{kapali=true;clearTimeout(saat);alan.removeEventListener('click',bos)};
}
