import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme,ikon} from '../gorsel';
import {jest,merkez,type Nokta} from '../hareket';
import {alan,koy,nesne,nokta} from '../bahce-ekmegi/cizim';
import {hatirlat,parlat,sek} from '../bahce-ekmegi/hareket';
import {adlar,boy,siparis,kalan,malzemeler,tezgahtakiler,type Malzeme} from './tarif';
import {misafirResmi} from '../misafir';
import {ciz,ic,koordinat,parca,tabak,type Tezgah} from './cizim';

/** İç harçta adetler fişten, tabak süsü çocuğun kendi seçiminden gelir. */
export function doldur(o:Tezgah){
  const {sahne,yas,m}=o;
  const susle=m.adim==='susle';
  const hedef=boy(yas),istekler=siparis(yas,m);
  const ihtiyac=susle?hedef.sus:hedef.yer;
  const raf=h('div.gz-raf');
  const fis=h('div.gz-fis',{'aria-label':m.kendi?cevir('Kendi tarifim','My recipe'):cevir('Kino’nun siparişi','Kino’s order')});
  const tezgah=h('div.be-tahta',{},nesne('taban','be-tam'));
  const alanTus=dugme(susle?cevir('Tabağa süs ekle','Add a garnish'):cevir('Hamuru doldur','Add the filling'),'gz-yuzey');
  const gorsel=h('span.gz-yerler');
  if(susle)sahne.append(alanTus);
  else{
    tezgah.append(alanTus);sahne.append(tezgah);
    alanTus.append(nesne('hamur-acik','be-tam'),ciz('kat-cizgisi','gz-kat-cizgisi'),gorsel);
  }
  const sayi=()=>susle?m.sus.length:m.sonYerler.length;
  const bitti=()=>sayi()===ihtiyac;
  const dugmeler=new Map<Malzeme,HTMLButtonElement>();
  let gecici:HTMLElement|undefined;
  sahne.append(raf,fis);
  const secenekler=susle?malzemeler:tezgahtakiler(yas,m);
  function oner(){
    if(bitti())return;
    const ilk=(!susle&&kalan(yas,m)[0]||secenekler[0]);
    const yer=gorsel.querySelector<HTMLElement>('.gz-yuva');
    o.ipucu(dugmeler.get(ilk)!,yer??alanTus);
  }
  function goster(){
    if(susle)alanTus.replaceChildren(tabak(m,yas,true));
    else{
      gorsel.replaceChildren();
      for(const [i,t] of m.harc.entries()){
        if(t){gorsel.append(parca(t,hedef.yer,i));continue;}
        const yer=ciz('yuva','gz-yuva');yer.dataset.yer=String(i);
        yer.classList.toggle('gz-sirada',i===m.harc.indexOf(null));
        koy(yer,koordinat(hedef.yer,i));
        gorsel.append(yer);
      }
    }
    fis.hidden=susle||!istekler.length;
    if(!fis.hidden){
      const konan=new Map<Malzeme,number>();
      for(const t of m.harc)if(t)konan.set(t,(konan.get(t)??0)+1);
      fis.replaceChildren(misafirResmi('kino','istek'),...istekler.map(tat=>{
        const kalir=konan.get(tat)??0,oldu=kalir>0;
        konan.set(tat,kalir-1);
        return h('span',{'data-tamam':String(oldu),'aria-label':adlar[tat]},ic(tat),oldu?ikon('onay'):null);
      }));
    }
    o.say(sayi(),ihtiyac);
    o.baslik(bitti()?(susle?cevir('Kino bekliyor!','Kino is waiting!'):cevir('İç harç hazır!','Filling ready!')):
      susle?cevir('Tabağını süsle','Decorate your plate'):m.kendi?cevir('Tarifindeki malzemeleri koy','Follow your recipe'):yas==='2-3'?cevir('İçine ne koyalım?','Choose a filling'):cevir('Resimdekileri say ve koy','Count and add the fillings'));
    for(const [t,b] of dugmeler){
      b.disabled=bitti();
      b.classList.toggle('gz-tamam',!susle&&istekler.length>0&&!kalan(yas,m).includes(t));
    }
    o.kaydet();oner();
  }
  function yerBul(p?:Nokta){
    if(!p)return m.harc.indexOf(null);
    const a=Array.from(gorsel.querySelectorAll<HTMLElement>('.gz-yuva'));
    const uzak=(e:HTMLElement)=>{const y=merkez(e);return Math.hypot(y.x-p.x,y.y-p.y);};
    const yakin=a.sort((u,v)=>uzak(u)-uzak(v))[0];
    return yakin?Number(yakin.dataset.yer):-1;
  }
  function ekle(t:Malzeme,p?:Nokta){
    if(bitti())return;
    if(p&&!alan(alanTus,p,14)){oner();return;}
    const i=yerBul(p);
    if(!susle&&i<0)return;
    // Fişte olmayan da konur: fişteki yeri boş kalır, Kino tadınca belli eder.
    const yanlis=!susle&&istekler.length>0&&!kalan(yas,m).includes(t);
    const bas=p??merkez(dugmeler.get(t)!);
    if(susle)m.sus.push(t);
    else {m.harc[i]=t;m.sonYerler.push(i);}
    o.kilitle(async()=>{
      goster();
      const gercek=susle?alanTus.querySelector<HTMLElement>('.gz-sus:last-child')!:gorsel.children[i] as HTMLElement;
      const son=merkez(gercek),dx=bas.x-son.x,dy=bas.y-son.y;
      // Dönük duran süs de elden çıktığı yerden kalksın diye kayma dönüşten ayrı verilir.
      const kay=(k:number,y=0)=>'calc(-50% + '+dx*k+'px) calc(-50% + '+(dy*k-y)+'px)';
      await o.hareket(gercek,[{translate:kay(1),scale:'1.12'},{translate:kay(.45,15),scale:'1',offset:.52},{translate:kay(0),scale:'1'}],p?195:375,'ease-in-out');
      sek(gercek);
      if(yanlis){o.ses('tepsi');hatirlat(fis);}else o.ses('sira',sayi()/ihtiyac);
      // Son parça oturunca iş kendiliğinden ilerler; ayrı bir onay düğmesi yok.
      if(bitti()){o.ses('ding');parlat(o,{x:50,y:50});await o.bekle(700);o.git(susle?'sun':'katla');}
    });
  }
  function temizle(){gecici?.remove();gecici=undefined;}
  for(const tat of secenekler){
    const b=dugme(adlar[tat],'be-tat',ic(tat));
    b.dataset.tat=tat;raf.append(b);dugmeler.set(tat,b);
    jest(b,{
      tasi:p=>{
        if(!gecici){gecici=ic(tat,'be-gecici');sahne.append(gecici);}
        koy(gecici,nokta(sahne,p));
      },
      birak:(p,_u,tik)=>{temizle();if(tik)ekle(tat);else ekle(tat,p);},
      klavye:()=>ekle(tat),iptal:()=>{temizle();oner();}
    });
  }
  jest(alanTus,{
    birak:()=>oner(),
    klavye:()=>oner()
  });
  goster();
  if(bitti())o.kilitle(async()=>{await o.bekle(300);o.git(susle?'sun':'katla');});
}
