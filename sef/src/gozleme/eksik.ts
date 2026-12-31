import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme,ikon} from '../gorsel';
import {jest,merkez,type Nokta} from '../hareket';
import {alan,buton,koy,nokta} from '../bahce-ekmegi/cizim';
import {hatirlat,parlat,sek} from '../bahce-ekmegi/hareket';
import {adlar,malzemeler,type Malzeme} from './tarif';
import {gruplar,saklanacak,sayDefteri} from './say-defter';
import {ic,koordinat,type Tezgah} from './cizim';
import './eksik.css';

export const soruAdi=cevir('Ne eksik?','What’s missing?');
export function soruDugmesi(ac:()=>void){
  return buton(soruAdi,'gz-eksik-ac',ac,h('span',{},'?'),h('strong',{},soruAdi));
}

/** Tarif bozulmaz. Eksik parçalar kâğıttaki toplamlardan bulunur. */
export function eksigiBul(o:Tezgah,y:HTMLElement,pano:HTMLElement,secimler:HTMLElement,son:()=>void,turNo:number){
  const {m,yas}=o;
  const d=sayDefteri(o),once=d.oku();
  const tum=m.harc.filter((a):a is Malzeme=>!!a),n=tum.length;
  const turler=gruplar(tum);
  const eksik=once.eksik.length?once.eksik.slice():saklanacak(tum,m.tur+turNo);
  const adet=n===6?2:1;
  const gorsel=[...y.querySelectorAll<HTMLImageElement>('.gz-dolgu .gz-parca')];
  const kapaklar=new Map<number,HTMLButtonElement>();
  const kaynak=new Map<Malzeme,HTMLButtonElement>();
  const raf=h('div.gz-eksik-raf');
  const satirlar=Array.from(pano.querySelectorAll<HTMLElement>('.gz-toplam'));
  const oyun=y.parentElement!;
  oyun.dataset.eksik='acik';
  secimler.replaceChildren(raf);
  function guncelle(){
    d.kaydet(turler.length,[],eksik);
    o.say(adet-eksik.length,adet);
    o.baslik(eksik.length?soruAdi:cevir('Harcı tamamladın!','You found them all!'));
    for(const [j,t] of turler.entries()){
      const rm=eksik.filter(i=>tum[i]===t).length;
      const satir=satirlar[j];
      satir.dataset.eksik=String(rm);
    }
    if(eksik.length)o.ipucu(kaynak.get(tum[eksik[0]])!,kapaklar.get(eksik[0]));
  }
  function hatirla(i:number){
    const kapak=kapaklar.get(i);
    if(!kapak)return;
    const t=tum[i],b=kaynak.get(t)!;
    o.kilitle(async()=>{
      const g=ic(t);
      kapak.replaceChildren(g);sek(g);sek(b);sek(satirlar[turler.indexOf(t)]);
      o.ipucu(b,kapak);await o.bekle(1130,true);
      kapak.replaceChildren('?');
    });
  }
  for(const i of eksik){
    gorsel[i].hidden=true;
    const ad=cevir('İpucunu göster','Show a hint')+' '+(i+1);
    const b=buton(ad,'gz-eksik-yer',()=>hatirla(i),document.createTextNode('?'));
    b.dataset.sira=String(i);koy(b,koordinat(n,i));
    kapaklar.set(i,b);y.append(b);
  }
  function yakin(t:Malzeme,p?:Nokta){
    const aday=eksik.filter(i=>tum[i]===t);
    if(p){
      const r=(i:number)=>{const v=merkez(kapaklar.get(i)!);return Math.hypot(v.x-p.x,v.y-p.y);};
      aday.sort((a,b)=>r(a)-r(b));
    }
    return aday.at(0);
  }
  function ekle(t:Malzeme,p?:Nokta){
    const i=yakin(t,p),b=kaynak.get(t)!;
    if(i===undefined){
      hatirlat(b);
      const s=turler.indexOf(t);
      if(s>=0){sek(satirlar[s]);o.baslik(cevir('Bunlar tamam','You have all of these'));}
      else o.baslik(cevir('Tarif kartına bak','Check your recipe'));
      const k=eksik[0];o.ipucu(kaynak.get(tum[k])!,kapaklar.get(k));
      return;
    }
    const g=gorsel[i],hedef=kapaklar.get(i)!;
    const a=p??merkez(b),v=merkez(hedef);
    const dx=a.x-v.x,dy=a.y-v.y;
    o.kilitle(async()=>{
      g.hidden=false;hedef.remove();kapaklar.delete(i);
      const gecis=(x:number,y:number)=>'calc(-50% + '+x+'px) calc(-50% + '+y+'px)';
      await o.hareket(g,[{translate:gecis(dx,dy)},{translate:gecis(dx*.48,dy*.48-11)},{translate:'-50% -50%'}],p?194:388,'ease-in-out');
      eksik.splice(eksik.indexOf(i),1);guncelle();sek(g);o.ses('sira',(adet-eksik.length)/adet);
      if(eksik.length)return;
      o.ses('ding');parlat(o,{x:54,y:47});
      await o.bekle(690,true);
      delete oyun.dataset.eksik;
      for(const s of satirlar){delete s.dataset.eksik;s.querySelector('.ikon')?.remove();}
      son();
    });
  }
  // En küçükler tek bir eksik için iki resim arasından seçiyor.
  const ilk=tum[eksik[0]];
  const diger=tum.find(v=>v!==ilk)??malzemeler.find(v=>v!==ilk);
  const sepet=yas==='2-3'?malzemeler.filter(t=>t===ilk||t===diger):malzemeler;
  let elde:HTMLImageElement|undefined;
  function birak(){
    elde?.remove();elde=undefined;
    kapaklar.forEach(a=>a.classList.remove('gz-es'));
  }
  for(const t of sepet){
    const b=dugme(adlar[t],'be-tat',ic(t));b.dataset.tat=t;
    raf.append(b);kaynak.set(t,b);
    jest(b,{
      tasi:p=>{
        if(!elde){elde=ic(t,'be-gecici');elde.style.width=Math.max(41,y.clientWidth*.155)+'px';o.sahne.append(elde);}
        koy(elde,nokta(o.sahne,p));
        const j=alan(y,p)?yakin(t,p):undefined;
        kapaklar.forEach((e,i)=>e.classList.toggle('gz-es',i===j));
      },
      birak:(p,_u,tik)=>{birak();if(tik||alan(y,p,10))ekle(t,tik?undefined:p);else guncelle();},
      iptal:()=>{birak();guncelle();},klavye:()=>ekle(t)
    });
  }
  for(const r of satirlar)r.append(ikon('onay'));
  guncelle();
}
