import {jest,merkez,type Nokta} from './hareket';

type Ayar = {
  cember:HTMLButtonElement;
  firca:HTMLImageElement;
  ilk:number;
  goster:(tur:number,vurus:boolean)=>void;
  kaydet:(tur:number)=>void;
};

/** İki tur parmak kalkmadan da yapılır. Ön izleme kalıcı kayıt değildir. */
export function cirp({cember,firca,ilk,goster,kaydet}:Ayar){
  let kayit=ilk,tur=ilk,aci:number|undefined,toplam=0,basili=false;
  const aciAl=(p:Nokta)=>{
    const m=merkez(cember),x=p.x-m.x,y=p.y-m.y;
    // Merkezin üstünden ileri geri geçiş tam bir çember sayılmasın.
    return Math.hypot(x,y)<7?undefined:Math.atan2(y,x);
  };
  function guncelle(n:number,vurus=false){
    tur=n;cember.dataset.tur=String(n);goster(n,vurus);
  }
  function adim(vurus:boolean){
    if(tur<2)guncelle(tur+1,vurus);
  }
  function onay(){
    if(kayit===tur)return;
    kayit=tur;kaydet(tur);
  }
  function dur(){
    basili=false;aci=undefined;toplam=0;
    firca.style.removeProperty('transform');
  }
  cember.dataset.tur=String(ilk);
  const tekTur=()=>{if(!basili){adim(true);onay();}};
  jest(cember,{
    basla:p=>{basili=true;aci=aciAl(p);toplam=0;},
    tasi:p=>{
      if(tur>=2)return;
      const an=aciAl(p);
      if(an===undefined){aci=undefined;toplam=0;return;}
      if(aci!==undefined){
        const fark=an-aci;
        toplam+=Math.atan2(Math.sin(fark),Math.cos(fark));
        if(Math.abs(toplam)>=Math.PI*1.8){adim(false);toplam=0;}
      }
      aci=an;
      firca.style.transform='translate('+Math.cos(an)*17+'%,'+Math.sin(an)*15+'%) rotate('+Math.sin(an)*12+'deg)';
    },
    birak:(_p,_ilk,tik)=>{
      const yeterli=Math.abs(toplam)>Math.PI*.8;
      dur();
      if(tik||yeterli)adim(tik);
      onay();
    },
    iptal:()=>{dur();if(tur!==kayit)guncelle(kayit);},
    klavye:tekTur
  });
  return tekTur;
}
