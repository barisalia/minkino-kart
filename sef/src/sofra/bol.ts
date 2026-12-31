import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme} from '../gorsel';
import {jest,merkez,icinde,zaman,type Nokta} from '../hareket';
import {koy,nesne,rozet} from '../bahce-ekmegi/cizim';
import {hatirlat} from '../bahce-ekmegi/hareket';
import {dilim,resim,tabak,uclar,type Masa} from './cizim';
import {iki,kaldir,type Yon} from './tarif';

function tahta(o:Masa){
  const t=h('div.be-tahta.ps-tahta',{},nesne('taban','be-tam'));
  o.sahne.append(t);
}
export function bol(o:Masa){
  tahta(o);
  o.yaz(cevir('Ortadan ikiye böl','Divide it in half'));
  const ad=cevir('Çizgiyi aşağı doğru izle','Follow the line down');
  const ikiParca=iki.map(i=>dilim(o.yemek,o.yas,i));
  const butun=h('span.ps-butun',{'data-tur':o.yemek.tur},...ikiParca);
  const [bas,son]=uclar(o.yemek);
  const iz=h('i.ps-iz'),bitis=h('i.ps-bitis');
  const alet=resim('firin/pizza-ruleti','ps-rulet');
  const tus=dugme(ad,'ps-bol',iz,bitis,alet);
  butun.append(tus);o.sahne.append(butun);
  let ilerleme=0;
  function uygula(k:number){
    ilerleme=Math.max(0,Math.min(1,k));
    tus.dataset.ilerleme=String(Math.round(100*ilerleme));
    const y=bas+(son-bas)*ilerleme;
    alet.style.top=y+'%';iz.style.top=y+'%';iz.style.bottom=(100-son)+'%';
    bitis.style.top=son+'%';
    butun.style.setProperty('--ps-iz',ilerleme*100+'%');
  }
  uygula(0);
  function hatirla(){o.ipucu(alet,bitis);}
  function tamamla(){
    o.kilitle(async()=>{
      const ilk=ilerleme,basla=performance.now(),sure=zaman(530*(1-ilk));
      o.ses('ac');
      while(o.gecerli()&&performance.now()-basla<sure){
        uygula(ilk+(1-ilk)*(performance.now()-basla)/sure);
        await o.bekle(16);
      }
      uygula(1);tus.hidden=true;o.ses('kalip');
      await Promise.all(ikiParca.map((g,i)=>o.hareket(g,[{transform:'none'},{transform:'translateX('+(i?12:-12)+'%)'}],340)));
      o.m.bolundu=true;o.yenile();
    });
  }
  let ilkY=0;
  const oran=(p:Nokta)=>(p.y-ilkY)/(butun.getBoundingClientRect().height*(son-bas)/100);
  function iptal(){uygula(0);hatirla();}
  jest(tus,{
    basla:p=>{ilkY=p.y;},
    tasi:p=>uygula(oran(p)),
    birak:(p,_ilk,kisa)=>{
      if(kisa||oran(p)>=.72||ilerleme>=.87)tamamla();
      else{hatirlat(alet);iptal();}
    },
    iptal,klavye:tamamla
  });
  hatirla();
}

interface Tasima{
  hedefler:HTMLElement[];
  kabul:(i:Yon)=>boolean;
  varsayilan:()=>Yon;
  nokta:(i:Yon,p?:Nokta)=>Nokta;
  birak:(i:Yon)=>Promise<void>;
  ret:(i:Yon)=>void;
  dokun?:()=>void;
  olcek?:(i:Yon)=>number;
}
/** Kaynaktan tutulan uzaklık değişmez. Aynı düğme dokunma ve Enter ile de çalışır. */
export function dagit(o:Masa,b:HTMLButtonElement,a:Tasima){
  const {hedefler}=a;
  let ilk:Nokta,dx=0,dy=0;
  function temizle(){
    b.style.transform='';b.classList.remove('ps-tut');
    hedefler.forEach(h=>h.classList.remove('ps-iste'));
  }
  function hazirla(){
    dx=dy=0;ilk=merkez(b);b.classList.add('ps-tut');
    hedefler.forEach((t,i)=>{if(a.kabul(i as Yon))t.classList.add('ps-iste');});
  }
  function iptal(){temizle();o.ipucu(b,hedefler[a.varsayilan()]);}
  function geriDon(yanlis?:Yon){
    o.kilitle(async()=>{
      const anim=b.animate([
        {transform:b.style.transform||'none'},{transform:'none'}
      ],{duration:zaman(200),easing:'ease-out'});
      try { await o.bekle(200); }
      finally { anim.cancel(); }
      iptal();
      if(yanlis!==undefined)a.ret(yanlis);
    });
  }
  function birak(i:Yon,p?:Nokta){
    if(!a.kabul(i)){geriDon(i);return;}
    o.kilitle(async()=>{
      const son=a.nokta(i,p);
      const bit='translate('+(son.x-ilk.x)+'px,'+(son.y-ilk.y)+'px) scale('+(a.olcek?.(i)??1)+')';
      await o.hareket(b,[{transform:'translate('+dx+'px,'+dy+'px)'},{transform:bit}],300,'ease-in-out');
      temizle();await a.birak(i);
    });
  }
  function dokun(){if(a.dokun){temizle();a.dokun();}else birak(a.varsayilan());}
  jest(b,{
    basla:hazirla,
    tasi:(p,u)=>{dx=p.x-u.x;dy=p.y-u.y;b.style.transform='translate('+dx+'px,'+dy+'px)';},
    birak:(p,_u,kisa)=>{
      if(kisa){dokun();return;}
      const hedef=iki.find(i=>icinde(hedefler[i],p,11));
      if(hedef===undefined)geriDon();else birak(hedef,p);
    },
    iptal,klavye:()=>{hazirla();dokun();}
  });
  return (k:Yon,p:Nokta)=>{hazirla();birak(k,p);};
}

export function pay(o:Masa){
  const {m,sahne}=o;
  tahta(o);
  const dolu=m.yarim.filter(i=>i!==null).length;
  o.say(dolu,2);
  o.yaz(cevir('Her tabağa bir yarım','One half on each plate'));
  const tabaklar=iki.map(i=>tabak(o,i));
  sahne.append(...tabaklar);
  let ipucu=false;
  for(const i of iki){
    if(m.yarim[i]!==null)continue;
    const varsayilan=():Yon=>!m.yarim.includes(i)?i:i?0:1;
    const ad=i?cevir('Sağ yarımı tabağa koy','Plate the right half'):cevir('Sol yarımı tabağa koy','Plate the left half');
    const b=dugme(ad,'ps-yarim',dilim(o.yemek,o.yas,i));b.dataset.yon=String(i);
    b.dataset.tur=o.yemek.tur;
    sahne.append(b);
    dagit(o,b,{
      hedefler:tabaklar,varsayilan,kabul:k=>!m.yarim.includes(k),
      nokta:k=>{
        const t=tabaklar[k].getBoundingClientRect();
        return {x:t.left+t.width/2,y:t.top+t.height*(o.yemek.tur==='ekmek'?.36:.408)};
      },
      olcek:k=>tabaklar[k].getBoundingClientRect().width*(o.yemek.tur==='ekmek'?.27:.42)/b.getBoundingClientRect().width,
      birak:async k=>{
        o.ses('tepsi');m.yarim[i]=k;o.kaydet();o.say(dolu+1,2);
        await o.bekle(dolu===1?390:85);o.yenile();
      },
      ret:k=>{
        hatirlat(tabaklar[k]);o.yaz(cevir('Diğer yarımı boş tabağa koy','Use the empty plate'));
      }
    });
    if(!ipucu){o.ipucu(b,tabaklar[varsayilan()]);ipucu=true;}
  }
  if(dolu){
    const geri=rozet(cevir('Yarımı geri al','Take the half back'),'geri',()=>{kaldir(m);o.ses('sec');o.yenile();},'ps-geri');
    koy(geri,{x:50,y:88});sahne.append(geri);
  }
}
