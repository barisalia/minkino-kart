import './paket-terazisi.css';
import {cevir} from '../../src/dil';
import paket from '../../assets/matematik/paket-terazisi/paket.webp?url';
import kup from '../../assets/matematik/tahterevalli/kup.webp?url';
import tabak from '../../assets/matematik/esit-paylasim/askili-tabak.webp?url';
import direk from '../../assets/matematik/esit-paylasim/terazi-direk.webp?url';
import cubuk from '../../assets/matematik/esit-paylasim/terazi-cubuk-2.webp?url';
import fon from '../../assets/matematik/esit-paylasim/cay-masasi-uzun.webp?url';
import {kutle,paketSayisi,tartimAnahtari,tartimKaydi,tartimSorusu,tartimYasi} from './paket-terazisi-mantik';
import {paketTeslimi} from './paket-teslimi';
import {bekleyenEl,salla} from './bekleyen-el';
import {tasimaKur} from './tasima';
import tekrarResmi from '../../assets/ortak/dugme/yeniden-dene.webp?url';

export const paketSimgesi=paket;
export const paketCizimleri=[fon,paket,kup,tabak,direk,cubuk];
type Ayar={kok:HTMLElement;yas:number;soz:(id:number)=>void;sesiAc:()=>void;tik:()=>void};

function gorsel(adres:string,sinif='') {
  const i=new Image();i.alt='';i.draggable=false;i.src=adres;i.className=sinif;return i;
}
function kat(sinif:string) {
  const el=document.createElement('div');el.className=sinif;return el;
}
function dugme(ad:string,sinif:string,yap:()=>void,tasinabilir=false) {
  const b=document.createElement('button');b.type='button';b.className=sinif;b.setAttribute('aria-label',ad);
  if(tasinabilir){b.onclick=yap;return b;}
  // Sürüklenen yükün kalktığı dokunuştan sonra bazı dokunmatik tarayıcılar ilk click'i yutar.
  // Parmağın aynı düğmeye basıp orada kalkması işlemi bir kez tamamlar. Klavye click'i de çalışır.
  let bas: {id:number;x:number;y:number}|undefined, yedek=0, gecersiz=false;
  b.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    clearTimeout(yedek);gecersiz=false;bas=e.pointerType==='touch'?{id:e.pointerId,x:e.clientX,y:e.clientY}:undefined;
  };
  b.onpointercancel=()=>{bas=undefined;gecersiz=true;clearTimeout(yedek);};
  b.onpointerup=e=>{
    if(!bas||bas.id!==e.pointerId)return;
    const gecerli=Math.hypot(e.clientX-bas.x,e.clientY-bas.y)<=8&&b.contains(document.elementFromPoint(e.clientX,e.clientY));
    bas=undefined;gecersiz=!gecerli;
    if(gecerli)yedek=window.setTimeout(()=>{
      if(b.isConnected&&!b.disabled){gecersiz=true;yap();}
    },140);
  };
  b.onclick=e=>{clearTimeout(yedek);if(e.detail&&gecersiz)return;yap();};
  return b;
}
function bloklar(n:number) {
  const grup=kat('pt-birim');grup.dataset.birim=String(n);
  for(let i=0;i<n;i++)grup.append(gorsel(kup));
  return grup;
}
function yerineGit(kaynak:DOMRect,hedef:HTMLElement) {
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const son=hedef.getBoundingClientRect();
  if(!son.width||!kaynak.width)return;
  const x=kaynak.left+kaynak.width/2-son.left-son.width/2,y=kaynak.top+kaynak.height/2-son.top-son.height/2;
  hedef.animate([{translate:x+'px '+y+'px',scale:String(Math.min(kaynak.width/son.width,1.8))},
    {translate:x*.5+'px '+(y*.5-son.height*.35)+'px',offset:.5},{translate:'0 0',scale:'1'}],
  {duration:380,easing:'ease-in-out'});
}

/**
 * Dede'nin paketi kaç küp ağırlığında? Tek iş: paketi koy, terazi düz olana kadar küp ekle.
 * Denge kurulunca küpler sayılır, sayı paketin etiketine basılır, Dede paketi alır ve sıradaki gelir.
 */
export function paketTerazisi({kok,yas,soz,sesiAc,tik}:Ayar) {
  const yol=tartimYasi(yas),anahtar=tartimAnahtari(yol);
  let ham:string|null=null;
  try{ham=localStorage.getItem(anahtar);}catch{/* Depolama kapalıyken oynanır. */}
  const durum=tartimKaydi(yol,ham);
  delete durum.es;
  if(durum.damgalandi){durum.tur=(durum.tur+1)%paketSayisi(yol);durum.yuklu=durum.damgalandi=false;durum.taslar=[];}
  const sakla=()=>{try{localStorage.setItem(anahtar,JSON.stringify(durum));}catch{/* Bellekte sürer. */}};
  let durak=false,kapali=false,ipucuSaati=0,klavye=false,sayiliyor=false,hepsiBitti=false;
  const saatler=new Set<number>();
  const sonra=(ms:number,yap:()=>void)=>{
    const s=window.setTimeout(()=>{saatler.delete(s);if(kapali)return;if(durak){sonra(250,yap);return;}yap();},ms);saatler.add(s);
  };
  const tasimalar: Array<() => void> = [];
  const sahne=kat('pt-sahne');kok.style.backgroundImage='none';kok.append(gorsel(fon,'tam-fon'),sahne);
  const dede=paketTeslimi(sahne,paket,()=>sahne.style.setProperty('--pt-aci',Math.min(11,kutle(durum.taslar)*3.5)+'deg'));
  sahne.addEventListener('keydown',()=>{klavye=true;});sahne.addEventListener('pointerdown',()=>{klavye=false;});
  const bas=kat('pt-bas'),baslik=document.createElement('h1'),sayfa=kat('pt-noktalar');
  for(let i=0;i<paketSayisi(yol);i++)sayfa.append(document.createElement('i'));
  bas.append(baslik,sayfa);
  const terazi=kat('pt-terazi'),govde=gorsel(direk,'pt-direk'),kol=kat('pt-kol');
  kol.append(gorsel(cubuk,'pt-cubuk'));terazi.append(govde,kol);
  const yukler=[kat('pt-yuk pt-paket-yuku'),kat('pt-yuk pt-kup-yuku')];
  const kefeler:HTMLElement[]=[];
  for(const i of [0,1]) {
    const aski=kat('pt-aski '+(i===0?'pt-sol':'pt-sag')), kefe=kat('pt-kefe');
    kefe.append(gorsel(tabak,'pt-tabak'),yukler[i]);aski.append(kefe);kol.append(aski);kefeler.push(kefe);
  }
  const cevap=kat('pt-kontrol'),tepsi=kat('pt-tepsi'), durumMetni=kat('pt-ekran-okuyucu');
  durumMetni.setAttribute('role','status');sahne.append(bas,terazi,cevap,tepsi,durumMetni);
  function odak(secici:string){if(klavye)sahne.querySelector<HTMLElement>(secici)?.focus({preventScroll:true});}
  function etkin(){return !kapali&&!durak&&!sayiliyor;}
  function tasimalariBitir(){for(const iptal of tasimalar.splice(0))iptal();}
  function kefeDugmesi(ad:string,sinif:string,goruntu:HTMLElement,taraf:number,tasi:(r:DOMRect)=>void){
    const b=dugme(ad,sinif,()=>{if(etkin())tasi(goruntu.getBoundingClientRect());},true);
    b.append(goruntu);
    tasimalar.push(tasimaKur(b,()=>kefeler[taraf].getBoundingClientRect(),tasi,{
      etkin, gorsel:()=>goruntu, disarida:()=>{
        const aski=kefeler[taraf];
        aski.classList.add('pt-hedef');clearTimeout(ipucuSaati);
        ipucuSaati=window.setTimeout(()=>aski.classList.remove('pt-hedef'),1200);
      },
    }));
    return b;
  }
  // Çocuk beklerse el sıradaki tek işi yaparak gösterir.
  const el=bekleyenEl(sahne,()=>{
    if(sayiliyor)return null;
    if(hepsiBitti)return {nereden:cevap.querySelector('button')};
    const q=tartimSorusu(yol,durum.tur),toplam=kutle(durum.taslar);
    if(!durum.yuklu)return {nereden:tepsi.querySelector('button'),nereye:kefeler[0].querySelector('.pt-tabak')};
    if(toplam>q.paket)return {nereden:yukler[1].querySelector('button:last-child')};
    return {nereden:tepsi.querySelector('button'),nereye:kefeler[1].querySelector('.pt-tabak')};
  });
  function ipucu() {
    if(!etkin())return;
    if(durum.yuklu)soz(52);
    el.simdi();
  }
  /** Terazi düz oldu: küpler tek tek sayılır, etiket basılır, Dede paketi alır. */
  function dengelendi() {
    const q=tartimSorusu(yol,durum.tur);
    sayiliyor=true;soz(233);
    const kupler=[...yukler[1].querySelectorAll<HTMLElement>('img')];
    kupler.forEach((k,i)=>sonra(1500+i*560,()=>{
      k.classList.add('pt-sayildi');soz(32+i);
      baslik.textContent=String(i+1);
    }));
    sonra(1500+kupler.length*560+250,()=>{
      const kutu=yukler[0].querySelector<HTMLElement>('.pt-paket')!,yer=kutu.getBoundingClientRect();
      tik();durum.damgalandi=true;durum.bitirilen=Math.max(durum.bitirilen,durum.tur+1);sakla();ciz();
      dede.goster(q.paket,yer);
      sonra(3000,()=>{
        sayiliyor=false;
        if(durum.tur+1===paketSayisi(yol)){hepsiBitti=true;soz(359);ciz();return;}
        siradaki();
      });
    });
  }
  function siradaki() {
    durum.tur=(durum.tur+1)%paketSayisi(yol);durum.yuklu=false;durum.taslar=[];durum.damgalandi=false;hepsiBitti=false;
    dede.goster(0);sakla();ciz();odak('.pt-al');el.yeniden();
  }
  function ciz() {
    tasimalariBitir();
    const q=tartimSorusu(yol,durum.tur), toplam=kutle(durum.taslar);
    const esit=durum.yuklu&&toplam===q.paket;
    const aci=durum.yuklu?Math.max(-11,Math.min(11,(toplam-q.paket)*3.5)):0;
    sahne.style.setProperty('--pt-aci',aci+'deg');
    sahne.dataset.evre=durum.damgalandi?'hazir':!durum.yuklu?'paket':esit?'damga':'tart';
    const asama=sahne.dataset.evre;
    baslik.textContent={hazir:cevir('Paket yola hazır!','Ready for delivery!'),paket:cevir('Dede’nin paketini tart','Weigh Grandpa’s parcel'),damga:cevir('Dengede!','Balanced!'),tart:toplam>q.paket?cevir('Fazla oldu, bir küp geri al','Too many, take one back'):cevir('Küp ekle, terazi düz olsun','Add cubes until it is level')}[asama]!;
    if(hepsiBitti)baslik.textContent=cevir('Bütün paketler hazır!','All the parcels are ready!');
    [...sayfa.children].forEach((n,i)=>{n.className=i<durum.tur+Number(durum.damgalandi)?'bitti':i===durum.tur?'simdi':'';});
    cevap.replaceChildren();tepsi.replaceChildren();yukler.forEach(y=>y.replaceChildren());
    if(!durum.yuklu) {
      const al=kefeDugmesi(cevir('Paketi sol tabağa koy','Put the parcel on the left pan'),'pt-al',gorsel(paket),0,yer=>{
        if(!etkin())return;
        sesiAc();tik();durum.yuklu=true;sakla();ciz();yerineGit(yer,yukler[0].firstElementChild as HTMLElement);odak('.pt-ekle');soz(52);
      });
      tepsi.append(al);return;
    }
    const kutu=kat('pt-paket');kutu.append(gorsel(paket));yukler[0].append(kutu);
    if(durum.damgalandi){
      const etiket=document.createElement('strong');etiket.textContent=String(q.paket);kutu.append(etiket);
      if(hepsiBitti){
        const yeniden=dugme(cevir('Baştan tart','Weigh them again'),'pt-yeniden',siradaki);
        yeniden.append(gorsel(tekrarResmi));cevap.append(yeniden);
      }
    }
    yukler[1].dataset.adet=String(toplam);
    for(const [i,n] of durum.taslar.entries()) {
      const geri=dugme(cevir(n+' birimlik ağırlığı geri al','Remove the '+n+'-unit weight'),'pt-yuk-tasi',()=>{
        if(!etkin()||durum.damgalandi)return;
        const yer=geri.getBoundingClientRect();
        sesiAc();tik();durum.taslar.splice(i,1);sakla();ciz();
        const hedef=tepsi.querySelector<HTMLElement>('[data-birim="'+n+'"]');
        if(hedef)yerineGit(yer,hedef);odak('.pt-ekle');soz(31+kutle(durum.taslar));
      });
      geri.disabled=durum.damgalandi;geri.append(bloklar(n));yukler[1].append(geri);
    }
    if(durum.damgalandi)return;
    if(esit)return;
    for(const n of q.taslar) {
      const ekle=kefeDugmesi(cevir(n+' birimlik ağırlık ekle','Add a '+n+'-unit weight'),'pt-ekle',bloklar(n),1,yer=>{
        if(!etkin()||toplam+n>9)return;
        sesiAc();tik();durum.taslar.push(n);sakla();ciz();yerineGit(yer,yukler[1].lastElementChild as HTMLElement);
        const yeni=toplam+n;
        el.yeniden();
        if(yeni===q.paket){dengelendi();return;}
        odak('.pt-ekle');soz(31+yeni);
        // Fazla geldi: son küp sallanır, el onu geri almayı gösterir.
        if(yeni>q.paket)sonra(650,()=>{salla(yukler[1].lastElementChild);el.simdi();});
      });
      ekle.disabled=toplam+n>9;tepsi.append(ekle);
    }
    if(toplam>q.paket) {
      durumMetni.textContent=cevir('Küplerin olduğu tabak aşağıda. Bir ağırlığı geri alabilirsin.','The cubes have tipped the scales. Try taking a weight off.');
    }else durumMetni.textContent='';
  }
  ciz();soz(55);
  // Yarıda kalan tur dengede açılırsa kaldığı yerden sürer.
  if(durum.yuklu&&kutle(durum.taslar)===tartimSorusu(yol,durum.tur).paket)dengelendi();
  return {ipucu,duraklat(b:boolean){durak=b;el.duraklat(b);if(b)for(const iptal of tasimalar)iptal();dede.duraklat(b);sahne.getAnimations({subtree:true}).forEach(a=>b?a.pause():a.play());},
    kapat(){kapali=true;el.kapat();for(const s of saatler)clearTimeout(s);tasimalariBitir();clearTimeout(ipucuSaati);dede.kapat();sahne.remove();}};
}
