import {cevir,ingilizce} from '../../../src/dil';
import {konus,konusuyorMu,sus} from '../../../src/audio/konusma';
import {kayitlariBekle,kayitVar} from '../../../src/audio/kayit';
import {h} from '../../../src/ui/dom';
import {ikon} from '../gorsel';
import {sesIzni} from '../ses-izni';
import {buton,nesne,rozet} from '../bahce-ekmegi/cizim';
import {canlandir,mutfakSesi} from '../bahce-ekmegi/hareket';
import type {Yas} from '../bahce-ekmegi/tarif';
import type {Ayar} from '../bahce-ekmegi/oyun';
import {adim,defter,meyveler,sonCiftiCikar,type Yemek} from './tarif';
import {dilim,resim,sofraSozleri,type Masa,type SofraSozu} from './cizim';
import {bol,pay} from './bol';
import {sec,dagitim} from './meyve';
import {pozlar,sun} from './sun';
import {tabakGecisi} from './gecis';
import './sofra.css';

// Tepsi henüz misafire giderken bir sonraki tezgâhı hazırla.
export function sofrayiHazirla(){
  const sirada=[nesne('taban'),nesne('masa'),resim('firin/pizza-ruleti'),resim('avlu'),...meyveler.map(t=>resim('krep/'+t))];
  for(const ad of ['geri','ileri','tekrar','onay','geriAl','kapat','album'] as const){
    const g=ikon(ad).querySelector('img');
    if(g)sirada.push(g);
  }
  for(const g of sirada)void g.decode().catch(()=>{});
}
export function paylasDugmesi(yemek:Yemek,yas:Yas,ac:()=>void){
  const etiket=cevir('Yarı yarıya','Share equally');
  const ornek=h('span.ps-ornek',{'data-tur':yemek.tur,'aria-hidden':true},dilim(yemek,yas,0),dilim(yemek,yas,1));
  return buton(etiket,'ps-ac ps-islem',ac,ornek,h('span',{},etiket));
}
export function sofraya(arka:HTMLElement,yemek:Yemek,yas:Yas,ayar:Ayar,geri:()=>void){
  const d=defter(yas,yemek);
  sofrayiHazirla();
  const m=d.oku();
  let iptal=new AbortController();
  let sonraKonus=konusuyorMu()?performance.now()+210:0;
  sus();
  const yazi=h('span'),sayac=h('span.be-sayac'),ust=h('header.be-ust');
  const baslik=h('div.be-baslik',{'aria-live':'polite'},yazi,sayac);
  const fon=nesne('masa','be-fon');
  const acik=resim('avlu','be-fon');
  const kutu=h('section.be-oyun.ps-oyun',{'aria-label':cevir('Yarı yarıya','Share equally'),'data-yas':yas},fon,acik,ust);
  arka.hidden=true;arka.after(kutu);
  const set=pozlar();
  let konusmaSirasi=0;
  let sonSoz:SofraSozu|undefined;
  let oynatma=Promise.resolve();
  const konusabilir=()=>kutu.isConnected&&!document.hidden&&ayar.sesli()&&sesIzni('konusma');
  function sozuKes(){
    konusmaSirasi++;
    oynatma=Promise.resolve();
    if(ingilizce()){
      // Ortak ses motoru kesilen kaydı 200 ms içinde kısıyor.
      if(konusuyorMu())sonraKonus=performance.now()+210;
      sus();
    }
  }
  function seslendir(metin:SofraSozu,esitligiBekle=false){
    if(!ingilizce()||!konusabilir()||sonSoz===metin)return;
    if(!esitligiBekle)sozuKes();
    sonSoz=metin;
    const sira=konusmaSirasi;
    oynatma=oynatma.then(async()=>{
      if(sira!==konusmaSirasi||!konusabilir())return;
      await kayitlariBekle(500);
      const kalan=sonraKonus-performance.now();
      if(kalan>0)await new Promise(coz=>setTimeout(coz,kalan));
      if(sira===konusmaSirasi&&konusabilir()&&kayitVar(metin)){
        await konus(metin,{cihazSesi:false});
      }
    });
  }
  if(ayar.krep)void resim('krep/krep-katli').decode().catch(()=>{});
  for(const ad of ['mino','lokum'])void nesne(ad+'-bekle-0').decode().catch(()=>{});
  for(const p of [acik,...set.flat()])void p.decode().catch(()=>{});
  function don(){
    if(!kutu.isConnected)return;
    sozuKes();
    iptal.abort();kutu.remove();arka.hidden=false;
    geri();
    arka.querySelector<HTMLButtonElement>('.ps-ac')?.focus({preventScroll:true});
  }
  const cik=rozet(cevir('Tabağıma dön','My plate'),'geri',don);
  function ses(){
    const acik=ayar.sesli();
    const b=rozet(acik?cevir('Sesi kapat','Sound off'):cevir('Sesi aç','Sound on'),acik?'hoparlor':'sessiz',()=>{
      ayar.sesDegistir();
      if(!ayar.sesli())sozuKes();
      ses();
    });
    b.setAttribute('aria-pressed',String(acik));
    ust.replaceChildren(cik,baslik,b);
  }
  function say(n:number,hedef:number){
    sayac.replaceChildren(...Array.from({length:hedef},(_,i)=>h('i',{'data-dolu':i<n?'1':'0'})));
    sayac.setAttribute('aria-label',n+' / '+hedef);
  }
  const kaydet=()=>d.yaz(m);
  function yenile(){kaydet();goster();}
  function goster(){
    iptal.abort();iptal=new AbortController();
    const ad=adim(yas,m);
    const onceki=kutu.querySelector<HTMLElement>('.ps-alan');
    const gecir=tabakGecisi(onceki,ad);
    const salon=ad==='sun'||ad==='son';
    acik.hidden=!salon;fon.hidden=salon;
    kutu.dataset.evre=ad;
    const sahne=h('div.be-alan.ps-alan',{'data-adim':ad,'data-tur':yemek.tur});
    sahne.addEventListener('pointerdown',e=>{
      if(!e.isPrimary){e.preventDefault();e.stopImmediatePropagation();}
    },true);
    onceki?.remove();kutu.append(sahne);
    sayac.replaceChildren();sayac.removeAttribute('aria-label');
    const o:Masa={
      ...canlandir(sahne,(ad,t)=>{if(ayar.sesli())mutfakSesi(ad,t);},iptal.signal),
      yemek,yas,m,kaydet,yenile,say,yaz:s=>{yazi.textContent=s;},seslendir,sozuKes
    };
    switch(ad){
      case 'bol':bol(o);break;
      case 'pay':pay(o);break;
      case 'sec':sec(o);break;
      case 'dagit':dagitim(o);break;
      default:sun(o,set,()=>{sonCiftiCikar(m);yenile();},don,()=>{
        if(ingilizce())seslendir(sofraSozleri.afiyet);
        else if(ayar.sesli()&&!document.hidden)ayar.soyle('Afiyet olsun!');
      },ayar.krep?()=>{
        const meyveler=m.ciftler.slice();
        don();ayar.krep?.(meyveler);
      }:undefined);
    }
    gecir?.(o,fon,acik);
    if(ad===onceki?.dataset.adim)return;
    switch(ad){
      case 'sec':seslendir(sofraSozleri.meyveSec);break;
      case 'dagit':seslendir(sofraSozleri.meyvePaylas);break;
      case 'sun':seslendir(sofraSozleri.ikram,sonSoz===sofraSozleri.esit);break;
      default:sozuKes();sonSoz=undefined;
    }
  }
  ses();goster();return don;
}
