import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {ikon,dugme} from '../gorsel';
import {jest,merkez,type Nokta} from '../hareket';
import {buton,koy,nesne,nokta,rozet,tabak,ekmek,yerlesim,alan} from './cizim';
import {hatirlat,parlat,sek,type Oyun} from './hareket';
import {adlar,genislik,type Ekmek,type Tat,type Yas} from './tarif';
import {aynaDefteri,eklenir,malzeme,merkezler,raf} from './ayna-tarif';
import './ayna.css';

const ad=cevir('Ayna deseni','Mirror pattern');
export function aynaDugmesi(yas:Yas,e:Ekmek,ac:()=>void){
  const n=merkezler(e.sekil,yas).length;
  const tat=raf(yas,e);
  const sus=malzeme(Array.from({length:n*2},(_,yer)=>({yer,tat:tat[yer%n]})),e.sekil,yas);
  return buton(ad,'be-ay-ac',ac,tabak({sekil:e.sekil,sus}),h('strong',{},ad));
}

type Masa=Oyun&{yas:Yas;say:(n:number,m:number)=>void;baslik:(s:string)=>void};
export function ayna(o:Masa,e:Ekmek,pisir:(yeni:Ekmek)=>void){
  const {sahne,yas}=o;
  const defter=aynaDefteri(yas,e);
  const tur=defter.oku();
  const sol=merkezler(e.sekil,yas),n=sol.length;
  const yerler=[...sol,...sol.map(a=>({x:100-a.x,y:a.y}))];
  const govde=h('div.be-ay-tahta',{},nesne('taban','be-tam'));
  const hamur=ekmek({sekil:e.sekil,sus:[]},false);
  govde.append(hamur);
  const cizgi=h('i.be-ay-cizgi');
  hamur.append(cizgi);
  const rehber=h('div.be-ay-yon',{},ikon('ileri'));
  const tuslar=new Map<Tat,HTMLButtonElement>(),liste=h('div.be-ay-raf');
  const ornek=buton(cevir('Nereye koyayım?','Where does it go?'),'be-ay-ornek',()=>yardim(true),tabak(e),ikon('ileri'));
  const yuva=yerler.map((p,i)=>{
    const b=buton('','be-ay-yuva',()=>tikla(i));
    koy(b,p);b.dataset.yer=String(i);
    hamur.append(b);return b;
  });
  const geri=rozet(cevir('Son süsü geri al','Undo the last topping'),'geriAl',()=>{
    if(!tur.length)return;
    tur.pop();o.ses('sec');secili=undefined;yenile();
  },'be-ay-geri');
  const devam=cevir('Fırına geç','Bake it');
  const firin=buton(devam,'be-ay-firin',()=>{
    if(tur.length!==2*n)return;
    const yeni={sekil:e.sekil,sus:malzeme(tur,e.sekil,yas)};
    o.kilitle(async()=>{
      o.ses('tepsi');cizgi.hidden=true;
      await o.hareket(govde,[{transform:'none'},{transform:'translate(24%,-3%) scale(.93)'},{transform:'translate(63%,35%) scale(.36)',opacity:0}],490);
      pisir(yeni);defter.yaz([]);
    });
  },nesne('tepsi'),h('span',{},devam),ikon('ileri'));
  sahne.dataset.es='ayna';sahne.replaceChildren(govde,liste,ornek,rehber,geri,firin);
  const goruntuler=new Map<number,HTMLImageElement>();
  let secili:Tat|undefined,gecici:HTMLImageElement|undefined;
  const bos=()=>yuva.findIndex(b=>!b.disabled);
  const solTat=(i:number)=>tur.find(k=>k.yer===i-n)?.tat;
  const hedef=(t:Tat)=>yuva.findIndex((_y,yer)=>eklenir(tur,n,{yer,tat:t}));
  function yardim(simdi=false){
    const i=secili?hedef(secili):bos();
    if(i===-1){o.ipucu(firin);return;}
    const t=secili??solTat(i)??[...tuslar.keys()][tur.length%tuslar.size];
    const b=tuslar.get(t)!;
    if(simdi){
      sek(b);
      if(i>=n)sek(goruntuler.get(i-n)!);
      sek(yuva[i]);
    }
    o.ipucu(b,yuva[i]);
  }
  function yenile(){
    defter.yaz(tur);o.say(tur.length,2*n);
    const dolu=tur.length===2*n,sag=tur.length>=n;
    const gelen=malzeme(tur,e.sekil,yas);
    const etiket=[cevir('Üst','Top'),cevir('Orta','Middle'),cevir('Alt','Bottom')];
    for(const [i,b] of yuva.entries()){
      const j=tur.findIndex(k=>k.yer===i),varMi=j>=0;
      b.hidden=varMi;b.disabled=varMi||i>=n&&!sag;
      const adi=(n===1?'':etiket[i%n===0?0:i%n===n-1?2:1]+' ')+(i<n?cevir('sol','left'):cevir('sağ','right'));
      b.setAttribute('aria-label',adi);
      b.setAttribute('aria-pressed',String(!b.disabled&&!!secili));
      b.classList.toggle('be-ay-bul',i>=n&&solTat(i)===secili&&!!secili&&yas!=='5+');
      if(varMi&&!goruntuler.has(i)){
        const d=yerlesim(gelen[j]);d.dataset.yer=String(i);
        goruntuler.set(i,d);hamur.append(d);
      }else if(!varMi){goruntuler.get(i)?.remove();goruntuler.delete(i);}
    }
    for(const [t,b] of tuslar){
      b.disabled=dolu;
      b.setAttribute('aria-pressed',String(t===secili));
      b.classList.toggle('be-ay-kullanildi',sag&&yas!=='5+'&&hedef(t)<0);
    }
    sahne.dataset.ayna=dolu?'bitti':sag?'sag':'sol';
    geri.disabled=!tur.length;firin.hidden=!dolu;
    ornek.hidden=dolu;rehber.hidden=!sag||dolu;cizgi.hidden=dolu;
    o.baslik(dolu?cevir('İki taraf da aynı!','Both sides match!'):sag?cevir('Diğer yarıyı eşleştir','Match the other half'):cevir('Sol yarıyı süsle','Decorate the left half'));
    yardim();
  }
  function yanlis(t:Tat,i:number){
    hatirlat(tuslar.get(t)!);
    const aranan=solTat(i);
    if(aranan){
      sek(goruntuler.get(i-n)!);sek(yuva[i]);
      o.baslik(cevir('Karşısındakine bak','Look across the line'));
      o.ipucu(tuslar.get(aranan)!,yuva[i]);
    }else yardim(true);
  }
  function ekle(t:Tat,i:number,p?:Nokta){
    const a={yer:i,tat:t};
    if(!eklenir(tur,n,a)){yanlis(t,i);return;}
    const kaynak=p??merkez(tuslar.get(t)!),son=merkez(yuva[i]);
    const x=kaynak.x-son.x,y=kaynak.y-son.y;
    o.kilitle(async()=>{
      tur.push(a);secili=undefined;yenile();
      const d=goruntuler.get(i)!;
      await o.hareket(d,[
        {translate:'calc(-50% + '+x+'px) calc(-50% + '+y+'px)'},
        {translate:'calc(-50% + '+x*.48+'px) calc(-50% + '+(y*.48-13)+'px)',offset:.53},
        {translate:'-50% -50%'}
      ],p?185:380,'ease-in-out');
      o.ses('sira',tur.length/(n*2));sek(d);
      if(i>=n)sek(goruntuler.get(i-n)!);
      if(tur.length===2*n){
        parlat(o,{x:64,y:32});o.ses('ding');sek(firin);
      }else if(tur.length===n)sek(rehber);
    });
  }
  function tikla(i:number){
    if(secili)ekle(secili,i);else yardim(true);
  }
  function sec(t:Tat){
    const i=hedef(t);
    if(i===-1){yanlis(t,bos());return;}
    if(secili===t||yas==='2-3'){ekle(t,i);return;}
    secili=t;yenile();o.ses('sec');
  }
  function temizle(){
    gecici?.remove();gecici=undefined;
    yuva.forEach(b=>b.classList.remove('be-ay-yakin'));
  }
  function enYakin(p:Nokta){
    // Öbür yarıya bırakınca malzeme çizgiyi atlayıp en yakın boşluğa sıçramasın.
    const sag=p.x>=merkez(hamur).x;
    let i=-1,uzak=Infinity;
    for(const [j,b] of yuva.entries()){
      if(b.disabled||(j>=n)!==sag)continue;
      const a=merkez(b);
      const mesafe=Math.hypot(p.x-a.x,p.y-a.y);
      if(mesafe<uzak){uzak=mesafe;i=j;}
    }
    return uzak<Math.max(33,hamur.clientWidth*(yas==='2-3'?.36:.21))?i:-1;
  }
  for(const t of raf(yas,e)){
    const b=dugme(adlar[t],'be-tat',nesne(t));
    b.dataset.tat=t;tuslar.set(t,b);liste.append(b);
    jest(b,{
      tasi:p=>{
        if(!gecici){gecici=nesne(t,'be-gecici');gecici.style.width=Math.max(36,hamur.clientWidth*genislik[t]/100)+'px';sahne.append(gecici);}
        koy(gecici,nokta(sahne,p));
        const j=enYakin(p);yuva.forEach((v,i)=>v.classList.toggle('be-ay-yakin',i===j));
      },
      birak:(p,_u,tik)=>{
        temizle();
        if(tik){sec(t);return;}
        const i=enYakin(p);
        if(alan(hamur,p,10)&&i>=0)ekle(t,i,p);else yardim();
      },
      iptal:()=>{temizle();yardim();},klavye:()=>sec(t)
    });
  }
  yenile();
}
