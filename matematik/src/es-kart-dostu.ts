import { coz, resimGoster } from './coz';
/** İki oturuşun pati tabanı sabittir. Her tepki tamamlanınca kedi yeniden kartları izler. */
export function esKartDostu(alan:HTMLElement,ad:'mila'|'pamuk',kaynak:(isim:string)=>string|undefined) {
  const img=new Image();img.className='pk-dost-resim';img.alt=ad==='mila'?'Mila':'Pamuk';img.draggable=false;
  const eylem=ad==='mila'?'gul':'alkis';
  const sureler=ad==='mila'?[150,160,160,250,200,240]:[160,150,130,180,135,200,170,210];
  const sayi=sureler.length;
  for(const hareket of ['dinle',eylem])for(let i=0;i<sayi;i++){
    const adres=kaynak(ad+'-'+hareket+'-'+i);
    void coz(adres);
  }
  alan.replaceChildren(img);
  let zaman=0,kapali=false;
  function kare(tepki:boolean,i:number) {
    if(kapali)return;
    const hareket=tepki?eylem:'dinle';
    const u=kaynak(ad+'-'+hareket+'-'+i);if(u)resimGoster(img,u);
    alan.dataset.kare=String(i);alan.dataset.hareket=hareket;alan.dataset.poz=tepki?'1':'0';
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(tepki)zaman=window.setTimeout(()=>kare(false,0),1100);return;
    }
    const sure=tepki?sureler[i]:i===0?3100:i===sayi-1?1850:ad==='mila'?125:160;
    const sonra=()=>{
      if(kapali||!alan.isConnected)return;
      if(document.hidden){zaman=window.setTimeout(sonra,400);return;}
      const siradaki=(i+1)%sayi;
      kare(tepki&&siradaki!==0,siradaki);
    };
    zaman=window.setTimeout(sonra,sure);
  }
  kare(false,0);
  return {sevin(){clearTimeout(zaman);kare(true,matchMedia('(prefers-reduced-motion: reduce)').matches?3:0);},
    kapat(){kapali=true;clearTimeout(zaman);}};
}
