import {cevir} from '../../../src/dil';
import { h } from '../../../src/ui/dom';
import { dugme, ikon } from '../gorsel';
import { jest, zaman, type Nokta } from '../hareket';
import { adlar, eslesme, genislik, istek, secenekler, siradakiTat, tamam, type Tat } from './tarif';
import { alan, ekmek, koy, maske, nesne, nokta, yerlesim, yerlestir } from './cizim';
import { misafirResmi } from '../misafir';
import { hatirlat, parlat } from './hareket';
import type { Tezgah } from './hamur';

/** Dokunulan süsün hamurda gideceği yerler; dolu olanı `yerlestir` yanına kaydırır. */
const YERLER:Nokta[]=[{x:36,y:40},{x:64,y:40},{x:50,y:64},{x:50,y:34},{x:34,y:60},{x:66,y:60}];
export function susle(o:Tezgah) {
  const {m,yas,sahne}=o;
  const hedef=istek(yas,m.tur);
  const fis=h('div.be-fis',{'aria-label':cevir('Tarif kartı','Recipe card')});
  if(hedef.length===6)fis.classList.add('be-uclu-sira');
  const urun=ekmek(m,false);
  const alanDugme=dugme(cevir('Seçtiğin malzemeyi hamura koy','Put the topping on the dough'),'be-susle',urun);
  const t=h('div.be-tahta',{},nesne('taban','be-tam'),alanDugme);
  const raf=h('div.be-raf-tat');
  const secimler=new Map<Tat,HTMLButtonElement>();
  // İlk turda sırayı çocukla birlikte kur. Sonraki turda son resmi onun bulmasına izin ver.
  let sonuGoster=false;
  let secili:Tat|undefined,gecici:HTMLImageElement|undefined;
  sahne.append(t,raf,fis);
  const yol=maske(m.sekil);
  function temizle(){gecici?.remove();gecici=undefined;}
  function imlec(tat:Tat,p:Nokta) {
    if(!gecici){gecici=nesne(tat,'be-gecici');gecici.style.width=urun.clientWidth*genislik[tat]/100+'px';sahne.append(gecici);}
    koy(gecici,nokta(sahne,p));
  }
  /** Son süs konunca ekmek kendiliğinden fırına gider; ayrı bir onay düğmesi yok. */
  async function bitir(){o.ses('ding');parlat(o,{x:50,y:50});await o.bekle(800);o.git('firin');}
  const sonraki=()=>siradakiTat(yas,m,[...secimler.keys()]);
  function yardim(){
    if(tamam(yas,m))return;
    const t=secili??sonraki();if(t)o.ipucu(secimler.get(t)!,urun);
  }
  function guncelle(){
    const uygunMu=tamam(yas,m), dolu=eslesme(yas,hedef,m.sus);
    for(const [tat,b] of secimler)b.setAttribute('aria-pressed',String(tat===secili));
    fis.hidden=!hedef.length;
    fis.replaceChildren(misafirResmi(m.paylas?'corba':'salata','istek'),...hedef.map((tat,i)=>{
      const tahmin=yas==='5+'&&m.tur>0&&i===hedef.length-1&&!dolu[i]&&!sonuGoster;
      const s=h('span',{'data-dolu':dolu[i]?'evet':'hayir','data-tamam':String(dolu[i]),'aria-label':tahmin?cevir('Sırada ne var?','What comes next?'):adlar[tat]},tahmin?'?':nesne(tat));
      if(dolu[i])s.append(ikon('onay'));
      if(yas==='5+'&&i===m.sus.length)s.className='be-sira';
      return s;
    }));
    if(!hedef.length)o.say(Math.min(2,m.sus.length),2);
    const sonuBul=yas==='5+'&&m.tur>0&&m.sus.length===hedef.length-1&&!sonuGoster;
    o.baslik(uygunMu?cevir('Fırına hazır!','Ready to bake!'):yas==='2-3'?cevir('Ekmeğini süsle','Decorate your bread'):yas==='4'?cevir('Resimdekileri say ve koy','Count and add the toppings'):sonuBul?cevir('Sırada hangisi var?','Which one comes next?'):cevir('Sırayı takip et','Follow the pattern'));
    o.kaydet();yardim();
  }
  function ekle(tat:Tat,p:Nokta,tasiNo=-1){
    o.kilitle(async()=>{
      const alfa=await yol;if(!o.gecerli())return;
      const diger=m.sus.filter((_,i)=>i!==tasiNo);
      const yeni=yerlestir(alfa,diger,tat,p);
      if(!yeni){
        hatirlat(urun);
        // Büyük parçalar hamuru doldurduysa hiçbir şey sığmaz; ekmek öylece fırına gider.
        if(tasiNo<0&&[...secimler.keys()].every(t=>!yerlestir(alfa,diger,t,p))){await bitir();return;}
        yardim();return;
      }
      const oncekiUyan=eslesme(yas,hedef,m.sus).filter(Boolean).length;
      const s={tat,...yeni,aci:tasiNo<0?((m.sus.length*17+11)%39)-19:m.sus[tasiNo].aci};
      const el=yerlesim(s);
      if(tasiNo<0){urun.append(el);m.sus.push(s);}
      else {m.sus[tasiNo]=s;urun.children[tasiNo+1].replaceWith(el);}
      // Bırakılan yerden oturduğu yere kayar; küçük düzeltme sıçrama gibi görünmez.
      el.animate([{left:p.x+'%',top:p.y+'%',scale:'1.16'},{left:s.x+'%',top:s.y+'%',scale:'.93',offset:.62},{left:s.x+'%',top:s.y+'%',scale:'1'}],{duration:zaman(290),easing:'ease-out'});
      const yanlis=tasiNo<0&&hedef.length>0&&eslesme(yas,hedef,m.sus).filter(Boolean).length===oncekiUyan;
      if(yanlis)o.ses('tepsi');else o.ses('sira',Math.min(1,m.sus.length/(hedef.length||2)));
      secili=undefined;
      if(tamam(yas,m))sonuGoster=true;
      guncelle();
      if(yanlis)hatirlat(fis);
      if(tamam(yas,m))await bitir();
    });
  }
  const sec=(tat:Tat)=>{
    secili=tat;o.ses('sec');guncelle();
  };
  for(const tat of secenekler(yas,m.tur)){
    const b=dugme(adlar[tat],'be-tat',nesne(tat));b.dataset.tat=tat;secimler.set(tat,b);
    jest(b,{
      tasi:p=>imlec(tat,p),
      birak:(p,_a,tik)=>{
        temizle();
        if(tik){sec(tat);ekle(tat,YERLER[m.sus.length%YERLER.length]);return;}
        if(alan(urun,p,12)){sec(tat);ekle(tat,nokta(urun,p));}
        else yardim();
      },iptal:temizle,klavye:()=>{sec(tat);ekle(tat,YERLER[m.sus.length%YERLER.length]);}
    });
    raf.append(b);
  }
  let indeks=-1;
  function birak(){temizle();if(indeks>=0)(urun.children[indeks+1] as HTMLElement).style.visibility='';}
  jest(alanDugme,{
    basla:p=>{
      const yer=nokta(urun,p);
      indeks=secili?-1:m.sus.findIndex(s=>Math.hypot(s.x-yer.x,s.y-yer.y)<=genislik[s.tat]*.65);
    },
    tasi:p=>{
      if(indeks>=0){(urun.children[indeks+1] as HTMLElement).style.visibility='hidden';imlec(m.sus[indeks].tat,p);}
    },
    birak:(p,_a,tik)=>{
      birak();
      if(alan(urun,p,14)&&indeks>=0&&!tik)ekle(m.sus[indeks].tat,nokta(urun,p),indeks);
      else if(alan(urun,p,14)&&secili)ekle(secili,nokta(urun,p));
      else yardim();
    },iptal:birak,klavye:()=>{if(secili)ekle(secili,{x:50,y:50});else yardim();}
  });
  guncelle();
  if(tamam(yas,m))o.kilitle(bitir);
}
