import {tavaKaydiniOku,tavukSusleri,type TavaKaydi,type TavukCifti} from './tavuk-porsiyonu';
import { h } from '../../src/ui/dom';
import { efekt } from '../../src/audio/efekt';
import { arkaPlanDinle } from '../../src/kabuk/yon';
import { kizartmaSesi } from './tepsi-tavuk-ses';
import { dugme } from './gorsel';
import { hareket, icinde, jest, merkez, salla, zaman, type Nokta } from './hareket';
import {hareketRehberi} from './rehber';
import './tepsi-tavuk.css';

const dosyalar = import.meta.glob<string>('../../assets/sef/tepsi/tavuk/*.webp', {
  eager: true, query: '?url', import: 'default',
});
const adres = (ad: string) => dosyalar['../../assets/sef/tepsi/tavuk/'+ad+'.webp'];
const cizim = (ad: string, sinif = '') => h('img', {src:adres(ad), alt:'', draggable:'false', class:sinif});
export const tavukResmi = adres('servis');
type Puan = 1|2|3;
export const tavukPuanResmi=(puan:number)=>adres(puan===1?'servis-yanik':puan===2?'servis-fazla':'servis');
const KARAMEL_MS=9000,YANIK_MS=21000;
const ipucu = [
  'Tavukları maşayla tavaya koy.',
  'Alt yüzleri pişti. Maşayla çevir.',
  'Tavuklar kızardı! Tabağa al.',
];
const kayitYeri = 'minkino-tepsi-tavuk-konumu';
const tavada = [[56,45],[69,63]];
const tabakta = [[14,49],[27,56]];

type Taraf = 0 | 1;
type Poz=TavaKaydi;
const ilkPoz = (): Poz => ({ilk:0,ikinci:0,son:0,ekSure:0,ates:false,puan:3});
function konumOku(anahtar:string,n: number): Poz {
  try {
    const s=JSON.parse(sessionStorage.getItem(anahtar) || 'null');
    if (n && s?.adet === n && [s.ilk,s.ikinci,s.son].every(x=>x===0||x===1)) {
      const sure=Number.isFinite(s.ekSure)?Math.max(0,Math.min(YANIK_MS,s.ekSure)):0;
      const kayit=tavaKaydiniOku({...s,ekSure:sure,ates:(n===4||n===5)&&s.ates===true&&sure<YANIK_MS,
        puan:s.puan===1||s.puan===2?s.puan:3});
      if(kayit)return kayit;
    }
  } catch { /* Konumlar oturum içinde de tutulur. */ }
  return ilkPoz();
}
function konumYaz(anahtar:string,n: number, p: Poz) {
  try { sessionStorage.setItem(anahtar,JSON.stringify({...p,adet:n})); } catch { /* Bellekteki konum yeterli. */ }
}
const yerlestir=(el:HTMLElement,yer:number[])=>{
  el.style.left=yer[0]+'%'; el.style.top=yer[1]+'%';
};

export function tavukIstasyonu(
  alan: HTMLElement, adet:number, kaydet:(n:number)=>void, bitti:()=>void,
  soyle:(s:string)=>void, sesli:()=>boolean,
  kalite?:(puan:Puan)=>void,
  _oncekiPuan?:Puan,
  oyunKaydi?:{tava?:TavaKaydi;yaz:(t:TavaKaydi)=>void;sun:(parcalar:TavukCifti)=>void},
):()=>void {
  let n=Number.isFinite(adet)?Math.min(6,Math.max(0,Math.floor(adet))):0;
  const anahtar=alan.dataset.menu ? kayitYeri+'-'+alan.dataset.menu : kayitYeri;
  const p=tavaKaydiniOku(oyunKaydi?.tava)??konumOku(anahtar,n);
  const sakla=()=>{konumYaz(anahtar,n,p);oyunKaydi?.yaz({...p});};
  // Pişmeye geçmemiş tavada eski yanık izi kalmaz.
  if(n<4){p.puan=3;p.ekSure=0;}
  let arkada=false,saat:number|undefined,oncekiAn=0;
  let kapali=false, dolu=false, bitirildi=false;
  let isinma=0, kaynak:HTMLElement|undefined, gezici:HTMLElement|undefined;
  let sonReplik=-1;
  const kok=h('section.tv-mutfak',{'aria-label':'Tavuk tavası'});
  const fon=cizim('ocak','tv-fon');
  const sahne=h('div.tv-oyun');
  kok.append(fon,sahne);alan.append(kok);
  const ses=(fn:()=>void)=>{if (sesli()&&!document.hidden)fn();};
  function anlat(adim:number){
    if(sonReplik===adim)return;
    sonReplik=adim;
    soyle(ipucu[adim]);
  }
  /** Bekleyen çocuğa sıradaki filetoyu gösterir. */
  const isaret=hareketRehberi(kok,()=>{
    const el=sahne.querySelector<HTMLElement>('.tv-fileto:not(:disabled)');if(!el)return [];
    if(n>=2&&n<4)return [merkez(el)];
    const i=Number(el.dataset.fileto),r=kok.getBoundingClientRect(),son=(n<2?tavada:tabakta)[i];
    return [merkez(el),{x:r.x+r.width*son[0]/100,y:r.y+r.height*son[1]/100}];
  },()=>!kapali&&!dolu&&n<6&&kok.dataset.isiniyor!=='true');
  function temizle(){
    kapali=true;isaret.kapat();window.clearTimeout(isinma);window.clearInterval(saat);
    dinlemeyiBirak();sakla();document.removeEventListener('visibilitychange',gorunurluk);
    gezici?.remove();kok.remove();
  }
  function gorunurluk(){sakla();}
  const dinlemeyiBirak=arkaPlanDinle(v=>{arkada=v;gorunurluk();});
  document.addEventListener('visibilitychange',gorunurluk);
  /** Pişen tavuk tavada unutulursa önce fazla kızarır, sonra yanar; çocuk ne zaman alırsa tabağa öyle gider. */
  function saatiKur(){
    window.clearInterval(saat);oncekiAn=performance.now();
    if(!p.ates)return;
    let sonKayit=oncekiAn;
    saat=window.setInterval(()=>{
      const simdi=performance.now(),gecen=simdi-oncekiAn;oncekiAn=simdi;
      if(document.hidden||arkada||kapali||dolu||(n!==4&&n!==5)||kok.dataset.isiniyor==='true')return;
      p.ekSure+=gecen;
      const puan:Puan=p.ekSure>=YANIK_MS?1:p.ekSure>=KARAMEL_MS?2:3,fark=p.puan!==puan;
      p.puan=puan;
      if(puan===1){p.ates=false;window.clearInterval(saat);}
      if(fark||simdi-sonKayit>=800){sakla();sonKayit=simdi;}
      if(fark){
        kalite?.(puan);
        // Yalnız tavadaki etin rengi değişir: elde tutulan maşa ve parmak kesilmez.
        for(const el of sahne.querySelectorAll<HTMLElement>('.tv-fileto'))el.querySelector('img')!.src=adres(gorunus(Number(el.dataset.fileto) as Taraf));
        kok.dataset.puan=String(puan);
      }
    },135);
  }
  function birakti(){
    kaynak?.classList.remove('tv-elde');
    kaynak=undefined;gezici?.remove();gezici=undefined;
  }
  function nesneliMasa(id:string){
    const el=h('span.tv-masa-nesne',{},cizim('masa','tv-arac'),cizim(id,'tv-arac-ucu'));
    return el;
  }
  function takip(yer:Nokta,ilk:Nokta,el:HTMLElement,id:string) {
    if(dolu||Math.hypot(yer.x-ilk.x,yer.y-ilk.y)<6)return;
    if(!gezici){
      gezici=nesneliMasa(id);
      gezici.classList.add('tv-surukle');
      gezici.style.width=sahne.clientWidth*.22+'px';
      document.body.append(gezici);kaynak=el;el.classList.add('tv-elde');
    }
    gezici.style.left=yer.x+'px';gezici.style.top=yer.y+'px';
  }
  function ilerle(i:Taraf){
    if(n===0)p.ilk=i;
    if(n===2)p.ikinci=i;
    if(n===4){p.son=i;p.tabağa=p.puan;}
    n++;sakla();kaydet(n);
  }
  function pisir(guncel:number) {
    kok.dataset.isiniyor='true';
    if(n===guncel && n<6)ses(kizartmaSesi);
    isinma=window.setTimeout(()=>{
      if(kapali||n!==guncel)return;
      kok.dataset.isiniyor='false'; ciz();
    },zaman(1500));
  }
  const kosul=(i:Taraf):boolean=>n<2 ? n===0||i!==p.ilk : n<4 ? n===2||i!==p.ikinci : n===4||i!==p.son;
  const tavaIci=(i:Taraf)=>n===0?false:n===1?i===p.ilk:n<5?true:n===5?i!==p.son:false;
  const servisEdildi=(i:Taraf)=>n===6||n===5&&i===p.son;
  function gorunus(i:Taraf) {
    const sonuc=p.puan===1?'yanik':p.puan===2?'fazla':'pisti';
    if(servisEdildi(i))return i===p.son&&p.tabağa?({1:'yanik',2:'fazla',3:'pisti'}[p.tabağa]):sonuc;
    if(n<2) return 'fileto';
    if(n<4) return n===3 && i===p.ikinci?'cevrildi':'isindi';
    return kok.dataset.isiniyor==='true'?'cevrildi':sonuc;
  }
  async function tamamla(i:Taraf,el:HTMLElement,hedef:HTMLElement) {
    if(kapali||dolu||!kosul(i)||kok.dataset.isiniyor==='true')return;
    dolu=true;el.classList.add('tv-elde');
    const cevir=n===2||n===3;
    const bas=merkez(el);
    const h=kok.getBoundingClientRect();
    const son=n<2?tavada[i]:tabakta[i];
    const mesafe={x:h.x+h.width*son[0]/100-bas.x,y:h.y+h.height*son[1]/100-bas.y};
    const tas=nesneliMasa(gorunus(i));tas.classList.add('tv-surukle');
    Object.assign(tas.style,{left:bas.x+'px',top:bas.y+'px',width:h.width*.22+'px'});document.body.append(tas);
    if(cevir){
      const et=tas.querySelector<HTMLImageElement>('.tv-arac-ucu')!;
      await hareket(tas,[{translate:'0 0'},{translate:'0 -12px',rotate:'-5deg'}],180);
      et.src=adres('kenar');
      await hareket(tas,[{translate:'0 -12px',rotate:'-5deg'},{translate:'2px -16px',rotate:'4deg'}],155);
      et.src=adres('cevrildi');
      await hareket(tas,[{translate:'2px -16px',rotate:'4deg'},{translate:'0 0'}],170);
    } else {
      await hareket(tas,[{translate:'0 0'}, {translate:mesafe.x*.54+'px '+(mesafe.y*.54-10)+'px'}, {translate:mesafe.x+'px '+mesafe.y+'px'}],330);
    }
    tas.remove();
    if(kapali||!hedef.isConnected){dolu=false;return;}
    ses(cevir||n<2?kizartmaSesi:efekt.yapis);
    ilerle(i);dolu=false;
    if(n===4)p.ates=true;
    if(n===6){p.ates=false;window.clearInterval(saat);}
    if(n===2||n===4){
      sakla();pisir(n);saatiKur();
    }
    if(n===6){
      const parcalar:TavukCifti=[p.puan,p.puan];parcalar[p.son]=p.tabağa??p.puan;
      oyunKaydi?.sun(parcalar);kalite?.(Math.floor((parcalar[0]+parcalar[1])/2) as Puan);
    }
    ciz();
  }
  function ciz(){
    if(kapali)return;
    const bekle=kok.dataset.isiniyor==='true',cevir=n>=2&&n<4;
    kok.dataset.adet=String(n);kok.dataset.puan=String(p.puan);
    sahne.replaceChildren();
    const tava=dugme('Tavuğu tavaya koy','tv-tava',cizim('tava'));
    const tabak=dugme('Tavuğu tabağa al','tv-tabak',cizim(n<4?'kesme':'tabak'),...(n<4?[]:tavukSusleri()));
    tava.disabled=n>=2;tabak.disabled=n<4||n===6;
    sahne.append(tava,tabak);
    const alet=h('span.tv-duran-masa',{},cizim('masa'));
    sahne.append(alet);
    // Boş tavaya ya da tabağa basan çocuğa sıradaki fileto kendini gösterir.
    const goster=()=>{const el=sahne.querySelector('.tv-fileto:not(:disabled)');if(el){ses(efekt.dokunma);salla(el);}};
    for(const hedef of [tava,tabak])jest(hedef,{birak:(_yer,_ilk,kisa)=>{if(kisa)goster();},klavye:goster});
    for(const i of [0,1] as const) {
      const konum=tavaIci(i)?tavada[i]:tabakta[i];
      const kullan=n<6&&!bekle&&kosul(i);
      const ad=cevir?'Tavuğu çevir':n<2?'Çiğ tavuğu al':'Pişmiş tavuğu al';
      const el=dugme(ad+' '+(i+1),'tv-fileto',cizim(gorunus(i)));
      el.dataset.fileto=String(i);el.disabled=!kullan;
      yerlestir(el,konum);sahne.append(el);
      if(!kullan)continue;
      const hedef=n<2?tava:tabak;
      const dokun=()=>void tamamla(i,el,cevir?tava:hedef);
      jest(el,{tasi:(yer,ilk)=>takip(yer,ilk,el,gorunus(i)),iptal:birakti,
        birak:(yer,ilk,kisa)=>{
          birakti();
          if(kisa)dokun();
          else if(cevir) {
            if(Math.abs(yer.y-ilk.y)>el.clientHeight*.28||Math.abs(yer.x-ilk.x)>el.clientWidth*.38)void tamamla(i,el,tava);
          } else if(icinde(hedef,yer,16))void tamamla(i,el,hedef);
        },klavye:dokun});
    }
    if(bekle){
      const buhar=cizim('buhar','tv-buhar');sahne.append(buhar);
    } else if(n<6)anlat(n<2?0:n<4?1:2);
    isaret.planla();
    if(n===6&&!bitirildi){
      bitirildi=true;
      isinma=window.setTimeout(()=>{if(!kapali)bitti();},zaman(550));
    }
  }
  if(n===2||n===4)pisir(n);
  if(n===4||n===5){p.ates=p.puan!==1;saatiKur();}else p.ates=false;
  ciz();
  return temizle;
}
