import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme} from '../gorsel';
import {jest, merkez, type Nokta} from '../hareket';
import {alan, buton, koy, nesne, nokta, rozet, tabak} from './cizim';
import {adlar, genislik, type Ekmek, type Tat, type Yas} from './tarif';
import {hatirlat, parlat, sek, type Oyun} from './hareket';

interface EsMasasi extends Oyun {
  yas:Yas;
  say:(n:number,m:number)=>void;
  baslik:(yazi:string)=>void;
}

/** Defterdeki asıl tabak değişmez. İkinci ekmekteki boşluklar ilk ekmeğin yer ve açılarındadır. */
export function esiniYap(o:EsMasasi,ornek:Ekmek,tur:number,yine:()=>void,don:()=>void){
  const {sahne,yas}=o;
  const adet=Math.min(ornek.sus.length,{'2-3':2,'4':4,'5+':6}[yas]);
  const bos=new Set<number>();
  for(let i=0;i<adet;i++)bos.add((tur+Math.floor(i*ornek.sus.length/adet))%ornek.sus.length);
  const ilk=tabak(ornek),ikinci=tabak(ornek);
  const kaynak=buton(cevir('Örneğe bak','See the example'),'be-es-ilk',bak,ilk);
  const hedef=dugme(cevir('Sağdaki ekmeği tamamla','Finish the bread on the right'),'be-es-ikinci',ikinci);
  const sag=ikinci.querySelector<HTMLElement>('.be-ekmek')!;
  const sol=ilk.querySelector<HTMLElement>('.be-ekmek')!;
  const susler=Array.from(sag.querySelectorAll<HTMLImageElement>('.be-sus'));
  const orijinaller=Array.from(sol.querySelectorAll<HTMLImageElement>('.be-sus'));
  const raf=h('div.be-es-raf');
  const yuvalar=new Map<number,HTMLElement>();
  const secenekler=new Map<Tat,HTMLButtonElement>();
  let secili:Tat|undefined,elde:HTMLImageElement|undefined;
  const gizle=yas==='5+'&&tur>0;
  let sure=0;
  sahne.replaceChildren(kaynak,hedef,raf);
  sahne.dataset.es='bul';
  sahne.append(rozet(cevir('Ekmeklerime dön','Back to my breads'),'album',don,'be-es-don'));

  function bak(){
    if(!bos.size)return;
    clearTimeout(sure);
    kaynak.classList.remove('be-es-kapali');
    if(gizle){
      sure=window.setTimeout(()=>kaynak.classList.add('be-es-kapali'),3800);
    }else{
      const i=[...bos].find(i=>!secili||ornek.sus[i].tat===secili);
      if(i!==undefined){sek(orijinaller[i]);sek(yuvalar.get(i)!);}
    }
  }
  if(gizle){
    kaynak.append(h('span.be-es-soru',{},'?'));
    bak();o.iptal.addEventListener('abort',()=>clearTimeout(sure),{once:true});
  }
  const gerekli=(tat:Tat)=>[...bos].filter(i=>ornek.sus[i].tat===tat);
  function yardim(){
    if(!bos.size)return;
    const i=secili?gerekli(secili)[0]:[...bos][0];
    if(i===undefined)return;
    const b=secenekler.get(ornek.sus[i].tat)!;
    o.ipucu(b,yuvalar.get(i)!);
  }
  function yenile(){
    o.say(adet-bos.size,adet);
    for(const [tat,b] of secenekler){
      const sayi=gerekli(tat).length;
      b.disabled=sayi===0;
      b.setAttribute('aria-pressed',String(tat===secili));
      b.setAttribute('aria-label',cevir(adlar[tat]+', '+sayi+' tane',adlar[tat]+', '+sayi+' left'));
      b.querySelector('span')!.replaceChildren(...Array.from({length:sayi},()=>h('i')));
    }
    if(bos.size){o.baslik(gizle?cevir('Hatırla ve yerleştir','Remember the toppings'):cevir('Eşini yap','Make a match'));yardim();return;}
    clearTimeout(sure);
    kaynak.classList.remove('be-es-kapali');
    sahne.dataset.es='bitti';
    hedef.disabled=kaynak.disabled=true;
    o.ses('bitir');o.baslik(cevir('İkisi de aynı!','They match!'));
    parlat(o,{x:16,y:32});parlat(o,{x:84,y:32});
    const buTur=gizle?cevir('Tekrar dene','Try again'):yas==='5+'?cevir('Aklında tut','Memory game'):cevir('Bir daha yap','Play again');
    raf.replaceChildren(buton(buTur,'be-es-dene',yine,h('strong',{},buTur)));
  }
  function tasi(tat:Tat,p:Nokta){
    if(!elde){
      elde=nesne(tat,'be-gecici');
      elde.style.width=Math.max(32,sag.clientWidth*genislik[tat]/100)+'px';
      sahne.append(elde);
    }
    koy(elde,nokta(sahne,p));
  }
  function temizle(){elde?.remove();elde=undefined;}
  function koymayiDene(tat:Tat,p?:Nokta){
    const ix=gerekli(tat);
    if(!ix.length)return;
    if(p&&!alan(hedef,p,10)){yardim();return;}
    const mesafe=(i:number)=>{
      if(!p)return 0;
      const a=merkez(yuvalar.get(i)!);
      return Math.hypot(a.x-p.x,a.y-p.y);
    };
    const i=ix.sort((a,b)=>mesafe(a)-mesafe(b))[0];
    const enYakin=[...bos].sort((a,b)=>mesafe(a)-mesafe(b))[0];
    if(p&&yas!=='2-3'&&((mesafe(i)>mesafe(enYakin)+10)||mesafe(i)>Math.max(35,sag.clientWidth*.22))){
      bak();hatirlat(secenekler.get(tat)!);yardim();return;
    }
    const son=merkez(yuvalar.get(i)!);
    const bas=p??merkez(secenekler.get(tat)!);
    o.kilitle(async()=>{
      const img=susler[i];
      const s=ornek.sus[i];
      const kat=nesne(tat,'be-gecici');
      kat.style.width=sag.clientWidth*genislik[tat]/100+'px';
      kat.style.rotate=s.aci+'deg';sahne.append(kat);
      const a=nokta(sahne,bas),b=nokta(sahne,son);
      const u=(a.x+b.x)/2,v=(a.y+b.y)/2;
      await o.hareket(kat,[{left:a.x+'%',top:a.y+'%'},{left:u+'%',top:(v-5)+'%'},{left:b.x+'%',top:b.y+'%'}],p?175:360);
      kat.remove();yuvalar.get(i)!.remove();bos.delete(i);
      img.hidden=false;sek(img);sek(orijinaller[i]);
      o.ses('sira',(adet-bos.size)/adet);secili=undefined;yenile();
    });
  }
  for(const i of bos){
    const sus=ornek.sus[i];susler[i].hidden=true;
    const iz=h('span.be-es-yer',{'aria-label':cevir('Boş yer','Empty spot')});
    koy(iz,sus);
    iz.style.width=Math.min(17,genislik[sus.tat])+'%';
    sag.append(iz);yuvalar.set(i,iz);
  }
  const tatlar=[...new Set([...bos].map(i=>ornek.sus[i].tat))];
  for(const tat of tatlar.reverse()){
    const b=dugme(adlar[tat],'be-tat',nesne(tat),h('span'));
    b.dataset.tat=tat;raf.append(b);secenekler.set(tat,b);
    jest(b,{
      tasi:p=>tasi(tat,p),
      birak:(p,_a,tik)=>{
        temizle();secili=tat;yenile();
        if(!tik)koymayiDene(tat,p);
        else if(yas==='2-3')koymayiDene(tat);
        else o.ses('sec');
      },iptal:temizle,klavye:()=>koymayiDene(tat)
    });
  }
  jest(hedef,{
    birak:(p,_a,tik)=>{if(tik&&secili)koymayiDene(secili,p);else{bak();yardim();}},
    klavye:()=>{if(secili)koymayiDene(secili);else bak();}
  });
  yenile();
}
