import {cevir, ingilizce} from '../../../src/dil';
import { h } from '../../../src/ui/dom';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { ikon } from '../gorsel';
import replik from '../replikler.json';
import { basla, olcu, oku, sakla, type Asama, type Yas, type Ekmek } from './tarif';
import { buton, hazirla, nesne, rozet, tabak, yol } from './cizim';
import { ac, kalip, karistir, su, type Tezgah } from './hamur';
import { canlandir, kapOku, mutfakSesi, sahneGirisi } from './hareket';
import { susle } from './susle';
import { ayna,aynaDugmesi } from './ayna';
import { esiniYap } from './esini-yap';
import { firin, minoTesekkur, servis, sonDugmeler } from './firin';
import './atolye.css';
import { cizimHazirla, sahneyiDegistir } from '../sahne-gecis';
import type {Meyve} from '../sofra/tarif';
import {sofrayiHazirla} from '../sofra/oyun';

export function yasOku():Yas{
  const deger=new URLSearchParams(location.search).get('yas')?.trim();
  if(deger==='2-3'||deger==='4'||deger==='5+')return deger;
  const yas=menuYasiOku()??4;
  return yas<=3?'2-3':yas===4?'4':'5+';
}
export function bahceKarti(ac:()=>void){
  const b=buton(cevir('Bahçe Ekmeği tezgâhı','Garden Bread counter'),'be-raf',ac,nesne('raf'),h('span',{},cevir('Bahçe Ekmeği','Garden Bread')));
  const m=oku(yasOku()).hamur;
  b.dataset.atolye='bahce-ekmegi';b.dataset.tarif='bahce-ekmegi';
  if(m.adim==='son')b.append(h('span.kart-yildiz',{'aria-label':cevir('Hazırlandı','Ready')},ikon('onay')));
  else if(m.adim!=='su'||m.su)b.append(h('span.kart-devam',{'aria-label':cevir('Devam et','Continue')},ikon('oyna')));
  return b;
}
export interface Ayar{krep?:(meyveler:Meyve[])=>void;sesli:()=>boolean;sesDegistir:()=>void;soyle:(s:string)=>void;cikis:()=>void}
const adlar:Record<Asama,string>={
  su:cevir('Una su ekle','Add water to the flour'),karistir:cevir('Kaşıkla karıştır','Stir with the spoon'),ac:cevir('Hamuru aç','Roll out the dough'),kalip:cevir('Bir kalıp seç','Choose a cutter'),
  susle:cevir('Ekmeğini süsle','Decorate your bread'),firin:cevir('Tepsiyi fırına sür','Slide the tray into the oven'),pisir:cevir('Ekmek kabarıyor','The bread is rising'),cikar:cevir('Eldivenle tepsiyi al','Use the oven mitt'),
  sun:cevir('Mino’ya ikram et','Serve Mino'),tadim:cevir('Afiyet olsun Mino!','Enjoy, Mino!'),son:cevir('Ellerine sağlık şef!','Well done, chef!')
};
const sesler:Partial<Record<Asama,string>>={karistir:replik.karistir,ac:replik.merdane,firin:replik.firina,sun:replik.kaydir};
export function bahceAc(kok:HTMLElement,ayar:Ayar){
  const yas=yasOku(),d=oku(yas);
  let iptal=new AbortController(),kapali=false,defter=false;
  const arka=nesne('masa','be-fon');
  const ust=h('header.be-ust'),yazi=h('span'),sayac=h('span.be-sayac');
  const bas=h('div.be-baslik',{'aria-live':'polite'},yazi,sayac);
  const kutu=h('section.be-oyun',{'aria-label':cevir('Bahçe Ekmeği','Garden Bread'),'data-yas':yas},arka,ust);
  kok.append(kutu);
  let sahne=h('div.be-alan');
  kutu.append(sahne);
  function geri(){
    if(kapali)return;
    if(sahne.dataset.es){album();return;}
    if(defter){defter=false;goster();return;}
    kapali=true;iptal.abort();kutu.remove();ayar.cikis();
  }
  const cik=rozet(cevir('Tariflere dön','Back to recipes'),'geri',geri);
  function sesDugmesi(){
    const acik=ayar.sesli();
    const b=rozet(acik?cevir('Sesi kapat','Sound off'):cevir('Sesi aç','Sound on'),acik?'hoparlor':'sessiz',()=>{
      ayar.sesDegistir();sesDugmesi();
      if(ayar.sesli()&&!defter){
        const metin=sesler[d.hamur.adim];if(!ingilizce()&&metin&&!(d.hamur.paylas&&d.hamur.adim==='sun'))ayar.soyle(metin);
        if(d.hamur.adim==='son')minoTesekkur(sahne);
      }
    });
    b.setAttribute('aria-pressed',String(acik));
    ust.replaceChildren(cik,bas,b);
  }
  function kaydet(){sakla(yas,d);}
  const fonu=(a:Asama)=>['sun','tadim','son'].includes(a)?'bahce':['firin','pisir','cikar'].includes(a)?'firin-govde':'masa';
  const esyalar:Partial<Record<string,string[]>>={'firin-govde':['kapak','tepsi','hamur-yumak','eldiven'],bahce:['mino-5','mino-bekle-0','lokum-5','lokum-bekle-0','lokma','manti/tabak']};
  function git(adim:Asama){
    d.hamur.adim=adim;kaydet();
    const fon=fonu(adim);
    if(fon===kutu.dataset.fon||kutu.dataset.fon===undefined){goster();return;}
    // Başka bir mekâna geçerken eski sahne, yenisinin çizimleri hazır olana kadar yerinde durur.
    const bekleyen=iptal;sahne.style.pointerEvents='none';
    void cizimHazirla([yol(fon),...(esyalar[fon]??[]).map(yol),...(fon==='firin-govde'?[yol('cig-'+d.hamur.sekil)]:[])])
      .then(()=>{if(!kapali&&bekleyen===iptal&&!bekleyen.signal.aborted)goster();});
  }
  function say(deger:number,adet:number){
    sayac.replaceChildren(...Array.from({length:adet},(_,i)=>h('i',{'data-dolu':i<Math.floor(deger)?'1':'0'})));
    sayac.setAttribute('aria-label',Math.floor(deger)+' / '+adet);
  }
  function baslik(s:string){yazi.textContent=s;}
  function oyun(){
    return canlandir(sahne,(ad,oran)=>{if(ayar.sesli())mutfakSesi(ad,oran);},iptal.signal);
  }
  function es(e:Ekmek,tur=0){
    iptal.abort();iptal=new AbortController();sahne.inert=false;
    cik.setAttribute('aria-label',cevir('Ekmeklerime dön','Back to my breads'));
    esiniYap({...oyun(),yas,say,baslik},e,tur,()=>es(e,tur+1),album);
  }
  function aynala(e:Ekmek){
    iptal.abort();iptal=new AbortController();sahne.inert=false;
    cik.setAttribute('aria-label',cevir('Ekmeklerime dön','Back to my breads'));
    ayna({...oyun(),yas,say,baslik},e,yeni=>{
      const {su,donus,merdane}=olcu[yas];
      defter=false;
      d.hamur={...basla(d.hamur.tur+1),...yeni,su,donus,merdane,paylas:true};
      git('firin');
    });
  }
  function album(){
    iptal.abort();iptal=new AbortController();sahne.inert=false;
    delete sahne.dataset.es;delete sahne.dataset.ayna;sayac.replaceChildren();sayac.removeAttribute('aria-label');
    defter=true;baslik(cevir('Ekmeklerim','My breads'));cik.setAttribute('aria-label',cevir('Sofraya dön','Back to the table'));
    arka.src=yol('masa');kutu.dataset.fon='masa';
    const liste=h('div.be-liste');
    d.tabaklar.forEach((e,i)=>{
      liste.append(buton(cevir('Ekmeğim ','My bread ')+(i+1),'be-kucuk',()=>{
        const dene=buton(cevir('Eşini yap','Make a match'),'be-es-ac',()=>es(e),h('span',{},tabak(e),tabak(e)),h('strong',{},cevir('Eşini yap','Make a match')));
        dene.hidden=!e.sus.length;
        const aynali=aynaDugmesi(yas,e,()=>aynala(e));
        const buyuk=buton(cevir('Ekmeklerime dön','Back to my breads'),'be-buyuk',()=>{
          buyuk.remove();dene.remove();aynali.remove();liste.inert=false;liste.querySelectorAll('button')[i]?.focus({preventScroll:true});
        },tabak(e),ikon('kapat'));
        liste.inert=true;sahne.append(buyuk,dene,aynali);buyuk.focus({preventScroll:true});
      },tabak(e)));
    });
    sahne.replaceChildren(liste);
  }
  function goster(){
    iptal.abort();iptal=new AbortController();
    const onceki=sahne,eskiKap=kapOku(onceki);
    const m=d.hamur,a=m.adim;
    sahne=h('div.be-alan',{'data-adim':a});
    // İkinci parmak, başka bir parçayı tutup ilk işlemi yarıda kesemez.
    sahne.addEventListener('pointerdown',e=>{if(!e.isPrimary){e.preventDefault();e.stopImmediatePropagation();}},true);
    const fon=fonu(a);
    sahneyiDegistir(onceki,sahne,kutu,kutu.dataset.fon===fon&&a!=='son');
    cik.setAttribute('aria-label',cevir('Tariflere dön','Back to recipes'));
    if(arka.getAttribute('src')!==yol(fon))arka.src=yol(fon);
    kutu.dataset.fon=fon;
    baslik(adlar[a]);sayac.replaceChildren();sayac.removeAttribute('aria-label');
    const o:Tezgah={...oyun(),yas,m,git,kaydet,say,baslik};
    const ses=sesler[a];if(!ingilizce()&&ses&&!(a==='sun'&&m.paylas))ayar.soyle(ses);
    if(a==='sun'||a==='son')sofrayiHazirla();
    switch(a){
      case 'su':su(o);break;
      case 'karistir':karistir(o);break;
      case 'ac':ac(o);break;
      case 'kalip':kalip(o);break;
      case 'susle':susle(o);break;
      case 'firin':case 'pisir':case 'cikar':firin(o);break;
      default:
        servis(o,()=>{if(ayar.sesli())minoTesekkur(sahne);},()=>{
          d.tabaklar.unshift({sekil:m.sekil,sus:m.sus.slice()});d.tabaklar.length=Math.min(6,d.tabaklar.length);
          git('son');
        });
        if(a==='son'){
          sonDugmeler(o,beraber=>{d.hamur=basla(m.tur+1);d.hamur.paylas=beraber;git('su');});
        }
    }
    sahneGirisi(sahne,eskiKap);
  }
  void hazirla().catch(()=>{});
  void cizimHazirla(['firin-govde','bahce','kapak','tepsi','eldiven'].map(yol));
  sesDugmesi();goster();
  return geri;
}
