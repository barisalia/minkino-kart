import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {dugme} from '../gorsel';
import type {Nokta} from '../hareket';
import {buton,koy,rozet} from '../bahce-ekmegi/cizim';
import {hatirlat,sek} from '../bahce-ekmegi/hareket';
import {bekleyenEsler,bosYerler,adet,ciftEkle,iki,sonCiftiCikar,taneler,uygun,type Meyve,type Yon} from './tarif';
import {adlar,garnitur,kim,meyve,sofraSozleri,tabak,yer,type Masa} from './cizim';
import {dagit} from './bol';

function tabaklar(o:Masa,oncekiMeyveler=false){
  const t=iki.map(i=>tabak(o,i,oncekiMeyveler));
  o.sahne.append(...t);
  return t;
}
function tezgahta(i:number,n:number){
  return {x:50+(i-(n-1)/2)*10.2,y:85.5};
}
const meyveRafi: readonly Meyve[]=['kivi','armut','mandalina'];

export function sec(o:Masa){
  const {m,yas,sahne}=o;
  const n=adet(yas);
  const meyveVar=m.tabak.some(k=>k!==null);
  o.yaz(cevir(meyveVar?'Yeni meyve çiftini seç':'İkisine de meyve seç',sofraSozleri.meyveSec));
  o.say(m.ciftler.length,n);
  tabaklar(o,true);
  const kutu=h('div.ps-secim');
  function secildi(t:Meyve){
    o.kilitle(async()=>{
      o.ses('sec');
      const i=m.ciftler.length;
      const cift=iki.map(k=>{
        const f=meyve(t);
        f.classList.add('ps-yeni');
        const b=kutu.querySelector('[data-tat="'+t+'"]')!.getBoundingClientRect();
        const r=sahne.getBoundingClientRect();
        const a={x:(b.left+b.width/2-r.left)/r.width*100,y:(b.top+b.height/2-r.top)/r.height*100};
        koy(f,a);sahne.append(f);
        return {f,a,b:tezgahta(k?2*n-i-1:i,2*n)};
      });
      await Promise.all(cift.map(({f,a,b},j)=>o.hareket(f,[
        {left:a.x+'%',top:a.y+'%'},{left:(a.x+b.x)/2+'%',top:Math.min(a.y,b.y)-6+'%'},
        {left:b.x+'%',top:b.y+'%'}
      ],410+j*75,'ease-in-out')));
      o.ses('sira',(i+1)/n);o.say(i+1,n);
      ciftEkle(m,t);o.kaydet();
      await o.bekle(i===n-1?155:50);o.yenile();
    });
  }
  for(const t of meyveRafi.slice(0,yas==='2-3'?2:3)){
    const b=buton(adlar[t],'be-tat',()=>secildi(t),meyve(t));
    b.dataset.tat=t;kutu.append(b);
  }
  sahne.append(kutu);
  for(let i=0;i<n*2;i++){
    const j=i<n?i:2*n-1-i;
    const k=i<n?j:2*m.ciftler.length-1-j;
    if(j<m.ciftler.length&&m.tabak[k]!==null)continue;
    const f=h('span.ps-bekle');
    if(j<m.ciftler.length)f.append(meyve(m.ciftler[j]));
    koy(f,tezgahta(i,2*n));sahne.append(f);
  }
  if(m.ciftler.length){
    sahne.append(rozet(cevir('Son çifti geri al','Undo the last pair'),'geriAl',()=>{
      sonCiftiCikar(m);
      o.ses('sec');o.yenile();
    },'ps-geri'));
  }
  o.ipucu(kutu.firstElementChild as HTMLElement);
}

export function dagitim(o:Masa){
  const {m,sahne}=o, liste=taneler(m),n=m.ciftler.length;
  const t=tabaklar(o);
  o.yaz(cevir('Meyveleri eşit paylaş',sofraSozleri.meyvePaylas));
  const dolu=m.tabak.filter(a=>a!==null).length;
  o.say(dolu,2*n);
  const olcu=iki.map(k=>{
    const e=h('strong.ps-adet');
    e.dataset.kim=String(k);sahne.append(e);return e;
  });
  function tabagiSay(k:Yon){
    const adet=m.tabak.filter(a=>a===k).length;
    olcu[k].textContent=String(adet);
    olcu[k].setAttribute('aria-label',kim[k]+' · '+adet);
    return adet;
  }
  iki.forEach(tabagiSay);
  const sus=garnitur(o.yemek);if(sus)sahne.append(sus);
  const yerlestir=(k:Yon,j:number)=>{
    const r=t[k].getBoundingClientRect(),b=yer(n,j);
    return {x:r.x+r.width*b.x/100,y:r.y+r.height*b.y/100};
  };
  const secenek=iki.map(k=>bekleyenEsler(m,k));
  const gotur:Array<(k:Yon,p:Nokta)=>void>=[];
  const izler=new Map<number,HTMLElement>();
  for(const k of iki)for(const j of bosYerler(m,k)){
    const i=secenek[k].get(j);
    const g=i===undefined?h('i.ps-bos'):buton(
      cevir(kim[k]+' için eşini koy','Match it for '+kim[k])+' · '+adlar[liste[i]],
      'ps-bos ps-es',()=>gotur[i](k,yerlestir(k,j)),meyve(liste[i]));
    g.dataset.yer=String(j);
    if(i!==undefined){g.dataset.sira=String(i);izler.set(i,g);}
    koy(g,yer(n,j));t[k].append(g);
  }
  function hedef(k:Yon,i:number,p?:Nokta){
    const acik=bosYerler(m,k);
    const oner=acik.find(j=>{
      const s=secenek[k].get(j);
      return s!==undefined&&liste[s]===liste[i];
    });
    if(p){
      let yakin=-1,uzak=t[k].getBoundingClientRect().width*.26;
      for(const j of acik){
        const a=yerlestir(k,j),r=Math.hypot(a.x-p.x,a.y-p.y);
        if(r<uzak){uzak=r;yakin=j;}
      }
      if(yakin!==-1)return yakin;
    }
    return oner??acik.find(j=>!secenek[k].has(j))??acik[0];
  }
  async function birlikteSay(){
    // Aynı meyveden birden çok çift varsa her dilim yalnız bir kez vurgulanır.
    const sagda=m.tabak.flatMap((k,i)=>k===1?[i]:[]);
    const sol=m.tabak.flatMap((k,i)=>k===0?[i]:[]).sort((a,b)=>m.yuva[a]!-m.yuva[b]!);
    o.yaz(cevir('İkisi de eşit!',sofraSozleri.esit));
    o.seslendir(sofraSozleri.esit);
    sahne.append(h('strong.ps-esit',{'aria-label':cevir('Eşit','Equal')},'='));
    for(const [j,i] of sol.entries()){
      const es=sagda.splice(sagda.findIndex(b=>liste[i]===liste[b]),1)[0];
      for(const b of [i,es]){
        const g=sahne.querySelector<HTMLElement>('.ps-tane[data-sira="'+b+'"]')!;
        sek(g);g.classList.add('ps-sayilan');
      }
      o.ses('sira',(j+1)/n);
      await o.bekle(232);
    }
    await o.bekle(280);
  }
  let ilk=true;
  liste.forEach((v,i)=>{
    const eski=m.tabak[i];
    const bas=()=>tezgahta(i,2*n);
    const ad=adlar[v]+(eski!==null?cevir(' geri al',' undo'):'')+' '+(i+1);
    const b=dugme(ad,'ps-tane',meyve(v));
    b.dataset.tat=v;b.dataset.sira=String(i);
    if(eski!==null){
      b.dataset.kim=String(eski);koy(b,yer(n,m.yuva[i]!));t[eski].append(b);
    }else{koy(b,bas());sahne.append(b);}
    function varsayilan():Yon{
      const k=i<n?0:1;
      return uygun(m,i,k)?k:k?0:1;
    }
    function geri(){
      if(eski===null)return;
      o.kilitle(async()=>{
        const a=b.getBoundingClientRect(),r=sahne.getBoundingClientRect();
        const dx=r.x+r.width*bas().x/100-a.x-a.width/2,dy=r.y+r.height*bas().y/100-a.y-a.height/2;
        o.ses('sec');b.classList.add('ps-tut');
        await o.hareket(b,[{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px)'}],220);
        m.tabak[i]=m.yuva[i]=null;o.yenile();
      });
    }
    let yuva=0;
    gotur[i]=dagit(o,b,{
      hedefler:t,varsayilan,
      kabul:k=>k!==eski&&uygun(m,i,k),
      nokta:(k,p)=>{yuva=hedef(k,i,p);return yerlestir(k,yuva);},
      dokun:eski===null?undefined:geri,
      birak:async k=>{
        m.yuva[i]=yuva;m.tabak[i]=k;
        o.kaydet();
        t[k].querySelector('.ps-bos[data-yer="'+yuva+'"]')?.remove();
        const sayi=tabagiSay(k);
        o.ses('sira',sayi/n);
        t[k].animate([{scale:'1'},{scale:'1.028'},{scale:'1'}],{duration:240,easing:'ease-out'});
        sek(olcu[k]);
        if(eski!==null)tabagiSay(eski);
        const toplam=dolu+(eski===null?1:0);
        o.say(toplam,2*n);
        if(toplam===2*n)await birlikteSay();
        o.yenile();
      },
      ret:k=>{
        if(eski===k)return;
        const dogru=t[1-k],es=izler.get(i)??dogru.querySelector<HTMLElement>('.ps-bos')??olcu[1-k];
        hatirlat(b);sek(es);o.ipucu(b,es);
        dogru.classList.add('ps-eslesme-hedef');
        o.iptal.addEventListener('abort',()=>dogru.classList.remove('ps-eslesme-hedef'),{once:true});
        o.yaz(cevir('Eşini öteki tabağa koy',sofraSozleri.esiniKoy));
        o.seslendir(sofraSozleri.esiniKoy);
      }
    });
    if(ilk&&eski===null&&(!izler.size||izler.has(i))){
      o.ipucu(b,izler.get(i)??t[varsayilan()]);ilk=false;
    }
  });
  const sonCiftBekliyor=m.tabak[n-1]===null&&m.tabak[n]===null;
  if(sonCiftBekliyor)sahne.append(rozet(cevir('Meyveyi değiştir','Change fruit'),'geriAl',()=>{
    sonCiftiCikar(m);
    o.ses('sec');o.yenile();
  },'ps-geri'));
}
