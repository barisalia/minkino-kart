import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme,ikon} from '../gorsel';
import {jest,zaman,type Nokta} from '../hareket';
import {koy,nesne,nokta} from '../bahce-ekmegi/cizim';
import {hatirlat,parlat,sek} from '../bahce-ekmegi/hareket';
import {boy} from './tarif';
import {ciz,iz,yerImi,yufka,type Tezgah} from './cizim';

export function katla(o:Tezgah){
  const {m,sahne,yas}=o;
  const zemin=h('div.be-tahta',{},nesne('taban','be-tam'));
  const y=yufka(m,yas,false,m.adim==='katla');
  const kanat=y.querySelector<HTMLElement>('.gz-kanat')!;
  const b=dugme(cevir('Üst kenarı aşağı katla','Fold the top edge down'),'gz-yuzey',y);
  sahne.append(zemin);zemin.append(b);
  if(m.adim==='katla'){
    const cizgi=ciz('kat-cizgisi','gz-kat-cizgisi'),ust=h('i.gz-kose'),alt=h('i.gz-kose.gz-asagi');
    const ok=ikon('asagi');
    b.append(cizgi,ust,alt,ok);
    // Kat yeri üst kenardan ortaya iner. Kıvrılan kanat kendi konturuyla kat yerinden sarkar; hamur hiçbir anda
    // ortasından düz kesilmiş görünmez. Son hâli kapalı gözlemenin aynısıdır.
    const taban=y.querySelector<HTMLElement>('.gz-alt')!;
    let oran=0;
    function ayarla(x:number){
      oran=Math.max(0,Math.min(1,x));
      const acik=oran<.01,pay=50*oran;
      ok.hidden=cizgi.hidden=!acik;
      kanat.classList.toggle('gz-kivrik',!acik);
      y.classList.toggle('gz-kapali',oran>.985);
      taban.style.clipPath=acik?'':'inset('+(pay+.3)+'% 0 0)';
      kanat.style.transform=acik?'none':
        'translateY('+(pay-50)+'%) scale('+Math.sqrt(1-(1-oran)**2)+','+oran+') rotateX(180deg)';
    }
    function yurut(hedef:number,ms:number){
      const bas=oran,ilk=performance.now(),sure=zaman(ms);
      return new Promise<void>(coz=>{
        function kare(){
          if(!o.gecerli()||!kanat.isConnected){coz();return;}
          const t=Math.min(1,(performance.now()-ilk)/sure);
          ayarla(bas+(hedef-bas)*t*t*(3-2*t));
          if(t<1)requestAnimationFrame(kare);else coz();
        }
        kare();
      });
    }
    function ipucu(){o.ipucu(ust,alt);}
    function bitir(oldu:boolean){
      o.kilitle(async()=>{
        await yurut(oldu?1:0,oldu?Math.max(165,690*(1-oran)):330);
        if(!oldu){ipucu();return;}
        o.ses('kalip');
        await o.bekle(275);o.git('kapat');
      });
    }
    jest(b,{
      tasi:(p,u)=>ayarla((p.y-u.y)/(.78*b.clientHeight)),
      birak:(_p,_u,tik)=>bitir(tik||oran>.51),
      iptal:()=>bitir(false),klavye:()=>bitir(true)
    });
    ipucu();return;
  }
  const toplam=boy(yas).iz;
  b.setAttribute('aria-label',cevir('Kenarları bastır','Press the edges closed'));
  const halka=h('span.gz-kenar');
  const izler=Array.from({length:toplam},(_,i)=>{
    const yer=ciz('bas','gz-nokta');yer.dataset.iz=String(i);koy(yer,yerImi(toplam,i));
    yer.hidden=m.izler.includes(i);halka.append(yer);return yer;
  });
  b.append(halka);
  /** Sıradaki halka parlar; parmak geçtikçe parıltı bir sonrakine atlar. */
  const parlayan=()=>{const ilk=izler.find(el=>!el.hidden);for(const el of izler)el.classList.toggle('gz-sirada',el===ilk);};
  const yardim=()=>{
    parlayan();
    o.say(m.izler.length,toplam);
    const aktif=izler.filter(el=>!el.hidden);
    if(aktif.length)o.ipucu(aktif[0],aktif[1]);
  };
  // Parmağın geçtiği yay anında belirir. Sistem dokunmayı iptal ederse sadece
  // bu parmakla basılan yeni çentikler geri alınır.
  const deneme=new Map<number,HTMLElement>();
  function bastir(i:number){
    if(!izler[i]||izler[i].hidden)return;
    izler[i].hidden=true;parlayan();
    const g=iz(toplam,i);halka.append(g);sek(g);
    deneme.set(i,g);
    const n=m.izler.length+deneme.size;
    o.ses('sira',n/toplam);o.say(n,toplam);
  }
  function onayla(){
    if(deneme.size){
      m.izler.push(...deneme.keys());deneme.clear();o.kaydet();
    }
    if(m.izler.length===toplam)son();else yardim();
  }
  function iptal(){
    for(const [i,eleman] of deneme){
      eleman.remove();izler[i].hidden=false;
    }
    deneme.clear();yardim();
  }
  function son(){
    o.kilitle(async()=>{
      parlat(o,{x:54,y:82});o.ses('ding');
      await o.bekle(550);o.git('tava');
    });
  }
  function dokun(p:Nokta){
    const q=nokta(b,p);
    let en=11.5,ix=-1;
    for(let i=0;i<toplam;i++){
      const c=yerImi(toplam,i),d=Math.hypot(q.x-c.x,q.y-c.y);
      if(d<en){en=d;ix=i;}
    }
    if(ix>=0)bastir(ix);
  }
  function sonraki(){bastir(izler.findIndex(n=>!n.hidden));onayla();}
  jest(b,{
    basla:dokun,tasi:p=>dokun(p),
    birak:(_p,_u,tik)=>{
      if(tik&&!deneme.size){
        if(yas==='2-3'){sonraki();return;}
        const n=izler.find(i=>!i.hidden);if(n)hatirlat(n);
      }
      onayla();
    },iptal,klavye:sonraki
  });
  if(m.izler.length===toplam)son();else yardim();
}
