import {cizimHazirla,sahneyiDegistir} from '../sahne-gecis';
import {cevir,ingilizce} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {ikon} from '../gorsel';
import replik from '../replikler.json';
import {yasOku,type Ayar} from '../bahce-ekmegi/oyun';
import {buton,nesne,rozet,yol as onceki} from '../bahce-ekmegi/cizim';
import {canlandir,kapOku,mutfakSesi,sahneGirisi} from '../bahce-ekmegi/hareket';
import {merdane} from '../bahce-ekmegi/hamur';
import {ilk,kaydet,oku,type Adim} from './tarif';
import {ciz,yol,type Tezgah} from './cizim';
import {kendiTarifim} from './siparis';
import {doldur} from './doldur';
import {katla} from './katla';
import {tava} from './tava';
import {incele,sofra} from './sofra';
import './gozleme.css';
import '../bahce-ekmegi/dik.css';
import {sofrayiHazirla} from '../sofra/oyun';

const ad=cevir('Kino’nun Gözlemesi','Kino’s Flatbread');
export function gozlemeKarti(ac:()=>void){
  const b=buton(ad,'siparis-karti gz-kart',ac,h('img.yemek-fotografi',{src:ciz('raf').src,alt:'',draggable:false}),h('span.kart-ad',{},ad));
  b.dataset.tarif='gozleme';
  const m=oku(yasOku());
  if(m.adim==='son')b.append(h('span.kart-yildiz',{},ikon('onay')));
  else if(m.adim!=='ac'||m.merdane||m.kendi)b.append(h('span.kart-devam',{},ikon('oyna')));
  return b;
}

const iletiler:Record<Adim,string>={
  ac:cevir('Hamuru aç','Roll out the dough'),doldur:cevir('İç harcı ekle','Add the filling'),
  katla:cevir('Yarıya katla','Fold it in half'),kapat:cevir('Kenarlara bastır','Press around the edge'),
  tava:cevir('Gözlemeyi tavaya kaydır','Slide it into the pan'),bir:cevir('Bir yüzü pişiyor','Cooking the first side'),
  cevir:cevir('Spatulayla çevir','Flip it with the spatula'),iki:cevir('Öbür yüzü pişiyor','Cooking the other side'),
  al:cevir('Spatulayla tabağa al','Lift it onto the plate'),susle:cevir('Tabağını süsle','Decorate your plate'),
  sun:cevir('Kino’ya ikram et','Serve Kino'),tadim:cevir('Bir lokma uzat','Offer a bite'),son:cevir('Ellerine sağlık şef!','Well done, chef!')
};
const soz:Partial<Record<Adim,string>>={ac:replik.merdane,sun:replik.kaydir};
export function gozlemeAc(kok:HTMLElement,ayar:Ayar){
  const yas=yasOku();
  let m=oku(yas),iptal=new AbortController(),bak=false,kart=false;
  const arka=nesne('masa','be-fon');
  const yazi=h('span'),sayac=h('span.be-sayac');
  const baslik=h('div.be-baslik',{'aria-live':'polite'},yazi,sayac);
  const ust=h('header.be-ust');
  const kutu=h('section.be-oyun.gz-oyun',{'aria-label':ad,'data-yas':yas},arka,ust);
  kok.append(kutu);
  const yaz=()=>kaydet(yas,m);
  function geri(){
    if(!kutu.isConnected)return;
    if(kart){goster(true);return;}
    if(bak){goster();return;}
    iptal.abort();kutu.remove();ayar.cikis();
  }
  const cik=rozet(cevir('Tariflere dön','Back to recipes'),'geri',geri);
  function konus(){
    const s=soz[m.adim];if(s&&!ingilizce()&&ayar.sesli())ayar.soyle(s);
  }
  function ses(){
    const acik=ayar.sesli();
    const b=rozet(acik?cevir('Sesi kapat','Sound off'):cevir('Sesi aç','Sound on'),acik?'hoparlor':'sessiz',()=>{
      ayar.sesDegistir();ses();konus();
    });
    b.setAttribute('aria-pressed',String(acik));ust.replaceChildren(cik,baslik,b);
  }
  function say(n:number,hedef:number){
    sayac.replaceChildren(...Array.from({length:hedef},(_,i)=>h('i',{'data-dolu':i<n?'1':'0'})));
    sayac.setAttribute('aria-label',n+' / '+hedef);
  }
  function git(a:Adim){
    m.adim=a;yaz();
    if(a!=='sun'||kutu.hasAttribute('data-masa')){goster();return;}
    const bekleyen=iptal,eski=kutu.querySelector<HTMLElement>('.gz-alan');
    if(eski)eski.style.pointerEvents='none';
    void cizimHazirla([yol(matchMedia('(orientation:portrait)').matches?'sofra-dik':'sofra'),yol('kino-bekle-0'),yol('gozleme'),yol('lokma')])
      .then(()=>{if(kutu.isConnected&&bekleyen===iptal&&!bekleyen.signal.aborted)goster();});
  }
  function goster(ac=false,tasarla=false){
    iptal.abort();iptal=new AbortController();bak=ac;kart=tasarla;
    const a=m.adim;
    const sahne=h('div.be-alan.gz-alan',{'data-adim':kart?'kart':bak?'incele':a});
    sahne.addEventListener('pointerdown',e=>{if(!e.isPrimary){e.preventDefault();e.stopImmediatePropagation();}},true);
    const eskiSahne=kutu.querySelector<HTMLElement>('.gz-alan'),eskiKap=eskiSahne?kapOku(eskiSahne):undefined;
    const fon=!bak&&(a==='sun'||a==='tadim'||a==='son')?yol('sofra'):onceki('masa');
    sahneyiDegistir(kutu.querySelector<HTMLElement>('.gz-alan'),sahne,kutu,!bak&&!kart&&arka.getAttribute('src')===fon);
    kutu.toggleAttribute('data-masa',fon===yol('sofra'));
    if(arka.getAttribute('src')!==fon)arka.src=fon;
    yazi.textContent=bak?cevir('İşte senin harcın!','Your own filling!'):iletiler[a];
    cik.setAttribute('aria-label',kart?cevir('Gözlememe dön','Back to my flatbread'):bak?cevir('Sofraya dön','Back to the table'):cevir('Tariflere dön','Back to recipes'));
    sayac.replaceChildren();sayac.removeAttribute('aria-label');
    const o:Tezgah={
      ...canlandir(sahne,(ad,n)=>{if(ayar.sesli())mutfakSesi(ad,n);},iptal.signal),
      m,yas,git,kaydet:yaz,baslik:s=>{yazi.textContent=s;},say
    };
    if(kart){
      kendiTarifim(o,kendi=>{m={...ilk(yas,m.tur+1),kendi};git('ac');});
      return;
    }
    if(bak){incele(o,()=>goster(),()=>goster(true,true));return;}
    konus();
    if(a==='sun'||a==='son')sofrayiHazirla();
    switch(a){
      case 'ac':merdane(o,()=>git('doldur'));break;
      case 'doldur':case 'susle':doldur(o);break;
      case 'katla':case 'kapat':katla(o);break;
      case 'sun':case 'tadim':case 'son':
        sofra(o,()=>{m=ilk(yas,m.tur+1);git('ac');});
        break;
      default:tava(o);
    }
    // Dik ekranda tahta malzemelere yer açmak için kayar; bir anda sıçramasın.
    if(eskiKap&&sahne.querySelector('.be-tahta'))sahneGirisi(sahne,eskiKap);
  }
  for(const a of ['ocak','tava','yan','spatula','peynir','ispanak','iz','iz-pismis','gozleme','lokma','sofra','kino-bekle-0'])void ciz(a).decode().catch(()=>{});
  ses();goster();return geri;
}
