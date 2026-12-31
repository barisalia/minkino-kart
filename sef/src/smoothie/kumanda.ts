// Uzun basış ilerlediği yerde durur. Hızlı dokunuşlar aynı ölçüyü ekler.
// Ekrandaki karışım ve saklanan miktar aynı kaynaktan gelir.
interface Ayar {
  dugme:HTMLButtonElement;
  ilk:number;
  dok:boolean;
  goster:(yuzde:number,egim:number,akiyor:boolean,hedef:number)=>void;
  kaydet:()=>void;
  son:()=>void;
}
export function olculuKumanda({dugme,ilk,dok,goster,kaydet,son}:Ayar) {
  const azalt=matchMedia('(prefers-reduced-motion:reduce)');
  let deger=ilk,hedef=ilk,baslangic=ilk,egim=0;
  let basili=false,sonlandi=false,parmak:number|undefined,tus:string|undefined;
  let kare=0,once=0,basma=0,sonKayit=0;
  function devam(){
    if(kare||sonlandi)return;
    once=performance.now();
    kare=requestAnimationFrame(ilerle);
  }
  // Basışın sonu iki ekran yenilemesinin arasına düşebilir. Hedefi
  // bırakıldığı anda da ölç. Görünen sıvı son damlalarla o ölçüye varır.
  function uzunBasma(simdi:number){
    const sure=simdi-basma-(dok?205:0);
    hedef=Math.min(100,Math.max(hedef,baslangic+sure/(dok?30:18)));
  }
  function ilerle(simdi:number){
    kare=0;
    if(sonlandi||!dugme.isConnected)return;
    if(document.hidden){iptal();return;}
    const fark=Math.min(100,Math.max(0,simdi-once));
    once=simdi;
    const acik=basili||hedef>deger;
    const birim=azalt.matches?1:fark/(acik?210:255);
    egim=dok?Math.max(0,Math.min(1,egim+(acik?birim:-birim))):0;
    if(basili)uzunBasma(simdi);
    const akiyor=deger<hedef&&(!dok||egim===1);
    if(akiyor)deger=Math.min(hedef,deger+(azalt.matches?100:fark/(dok?12:10)));
    goster(deger,egim,akiyor,hedef);
    if(akiyor&&simdi-sonKayit>250){kaydet();sonKayit=simdi;}
    if(deger>=100){
      sonlandi=true;
      kaydet();son();return;
    }
    if(basili||deger<hedef||egim>0||akiyor)kare=requestAnimationFrame(ilerle);
    else kaydet();
  }
  function tut(){
    basili=true;basma=performance.now();baslangic=hedef;devam();
  }
  function kisa(){
    hedef=Math.min(100,baslangic+25);devam();
  }
  function birak(){
    if(sonlandi||!basili)return;
    if(document.hidden){iptal();return;}
    basili=false;
    const simdi=performance.now();
    if(simdi-basma<230)kisa();
    else {
      uzunBasma(simdi);
      kaydet();
      devam();
    }
  }
  function iptal(){
    parmak=undefined;tus=undefined;basili=false;
    if(sonlandi)return;
    cancelAnimationFrame(kare);kare=0;
    egim=0;hedef=deger;
    goster(deger,0,false,hedef);kaydet();
  }
  dugme.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||basili||sonlandi)return;
    parmak=e.pointerId;dugme.setPointerCapture(e.pointerId);tut();
  };
  dugme.onpointerup=e=>{if(e.pointerId===parmak){parmak=undefined;birak();}};
  dugme.onpointercancel=dugme.onlostpointercapture=e=>{if(e.pointerId===parmak)iptal();};
  dugme.onkeydown=e=>{
    if(e.key!==' '&&e.key!=='Enter')return;
    e.preventDefault();
    if(e.repeat||basili||sonlandi)return;
    tus=e.key;tut();
  };
  dugme.onkeyup=e=>{if(e.key===tus){e.preventDefault();tus=undefined;birak();}};
  // Klavye odağı çıkınca tuşun bırakılışı gelmeyebilir. İşaretçinin
  // sahipliği ise pointerup, pointercancel ve lostpointercapture ile biter.
  dugme.onblur=()=>{if(tus!==undefined)iptal();};
  dugme.onclick=e=>{if(e.detail===0&&!basili&&!sonlandi){baslangic=hedef;kisa();}};
  const gorunur=()=>{if(document.hidden)iptal();};
  document.addEventListener('visibilitychange',gorunur);
  goster(deger,0,false,deger);
  return ()=>{
    sonlandi=true;cancelAnimationFrame(kare);
    document.removeEventListener('visibilitychange',gorunur);
  };
}
