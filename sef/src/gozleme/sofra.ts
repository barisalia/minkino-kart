import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme,ikon} from '../gorsel';
import {buton,rozet} from '../bahce-ekmegi/cizim';
import {basSalla,bekleyen,cigne,parlat,pozVer,tasi} from '../bahce-ekmegi/hareket';
import {kalan} from './tarif';
import {kartDugmesi} from './siparis';
import {sayDefteri} from './say-defter';
import {soruAdi} from './eksik';
import {sayalim} from './say';
import {ciz,tabak,yufka,type Tezgah} from './cizim';

/** Kino'nun önündeki servis altlığı: tabaktan geniştir, tabak gelince de kenarı görünür. */
const altlik=()=>ciz('altlik','gz-altlik');
const sure=[125,270,222,246,510,1920];

export function sofra(o:Tezgah,yeni:()=>void){
  const {sahne,m,yas}=o;
  const kino=ciz('kino-bekle-0','gz-kino');
  sahne.append(kino);
  const dur=bekleyen(o,kino,'kino',ciz);
  if(m.adim==='son'){
    const tekrar=rozet(cevir('Yeni gözleme','Make another'),'ileri',yeni,'be-yine');
    sahne.append(h('div.gz-son',{},altlik(),tabak(m,yas)),tekrar);o.ipucu(tekrar);return;
  }
  if(m.adim==='sun'){
    const hedef=h('span.gz-servis-yeri',{},altlik());
    sahne.append(hedef);
    const yemek=dugme(cevir('Tabağı Kino’ya ver','Give Kino the plate'),'gz-sun',tabak(m,yas,true));
    tasi(o,yemek,hedef,async()=>{
      o.ses('tepsi');
      await o.bekle(180);o.git('tadim');
    },kino);
    o.ipucu(yemek,hedef);
    return;
  }
  // Örnek üçgeni çocuk verir. Harç ve süsleme, masada duran gözlemeye ait.
  const hazir=sure.map((_,i)=>ciz('kino-tat-'+i));
  const kareler=Promise.all(hazir.map(im=>im.decode())).catch(()=>{});
  const tab=h('div.gz-son',{},altlik(),tabak(m,yas));
  const hedef=h('span.gz-pati');
  const lokma=dugme(cevir('Kino’ya bir lokma ver','Give Kino a bite'),'gz-ver',ciz('lokma'));
  sahne.append(tab,hedef);
  const sun=async()=>{
    await kareler;if(!o.gecerli())return;
    dur();o.baslik(cevir('Afiyet olsun Kino!','Enjoy, Kino!'));
    kino.src=hazir[0].src;await o.bekle(sure[0]);
    lokma.remove();
    for(let i=1;i<sure.length;i++){
      if(i===5&&kalan(yas,m).length){pozVer(kino,hazir[0].src);basSalla(kino);await o.bekle(1100);break;}
      pozVer(kino,hazir[i].src,i===5?1.7:1);
      if(i===4)cigne(kino,sure[i]);
      if(i===3)o.ses('lokma');
      if(i===5){o.ses('bitir');parlat(o,{x:54,y:28});}
      await o.bekle(sure[i]);
    }
    o.git('son');
  };
  tasi(o,lokma,hedef,sun,kino);
  o.ipucu(lokma,hedef);
}

/** Son tabağı değiştirmeden hamurun iki kanadı arasındaki gerçek yerleşimi aç. */
export function incele(o:Tezgah,don:()=>void,tasarla:()=>void){
  const y=yufka(o.m,o.yas,false),ust=y.querySelector<HTMLElement>('.gz-kanat')!;
  const geri=()=>{
    o.kilitle(async()=>{
      await o.hareket(ust,[{transform:'rotateX(0deg)'},{transform:'rotateX(180deg)'}],550,'ease-in-out');
      o.ses('kalip');don();
    });
  };
  const b=buton(cevir('Sofraya dön','Back to the table'),'gz-incele',geri,y,ikon('kapat'));
  const tamamla=sayDefteri(o).oku().eksik.length>0;
  const isim=tamamla?soruAdi:cevir('Sayalım','Let’s count');
  const say=buton(isim,'gz-say',()=>sayalim(o,y,don,tasarla),h('span',{},tamamla?'?':'1 2 3'),h('span',{},isim));
  o.sahne.append(b,say,kartDugmesi(tasarla));
  o.kilitle(async()=>{
    o.ses('ac');y.classList.remove('gz-kapali');
    await o.hareket(ust,[{transform:'rotateX(180deg)'},{transform:'rotateX(0deg)'}],610,'ease-in-out');
  });
}
