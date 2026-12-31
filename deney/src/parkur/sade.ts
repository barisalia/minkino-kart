import { sesiAc } from '../../../src/audio/ses';
import { durum } from '../../../src/engine/ilerleme';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { geriDinle } from '../../../src/kabuk/yon';
import { cevir, ingilizce } from '../../../src/dil';
import { dosyaCal } from '../../../src/audio/kayit';
import { sesMotorunuAc } from '../../../src/audio/motor';
import { dugmeCizimi } from '../dugme';
import { deneyEli } from '../el';
import { sesVar, soyle } from '../ceren/ses';
import { oku, sec } from '../lab/akis';
import { bitir, odaya } from '../lab/gecis';
import { bolum, DOMINO } from './bolumler';
import { cizim, yuzde } from './cizimler';
import { type Degirmen, type Kaykay, type Koruk, type Yay } from './mekanizmalar';
import { Motor, type Kutu } from './motor';
import { birkaciniYukle, efekt, soyle as parkurSozu, sozuUnut } from './ses';
import './sade.css';

const p=new URLSearchParams(location.search);
const id=sec('parkur',p.get('deney'));
const buyuk=Number(p.get('yas')??menuYasiOku()??4)>=5;
const uzun=id==='p3', yayli=id==='p2';
const no=uzun?6:yayli?3:1;
const b=bolum(no);
const {w,h}=b.dunya;
// Fizik yüzeyleri özgün koordinatlarında. Sadece görünür kanal boyunu yeni çizime uydur.
for (const a of b.parcalar) {
  if(a.id==='huni'&&uzun){a.cizim='dn-huni';a.kutu={x:935,y:389,w:255,h:301}}
  if(a.id==='pota'){
    a.cizim='dn-pota';
    a.kutu=uzun?{x:1908,y:451,w:185,h:239}:{x:893,y:350,w:190,h:340};
  }
  if(a.id==='rampa' && yayli){a.cizim='dn-rampa';a.kutu={x:435,y:359,w:343,h:331}} // ayaklar masa çizgisine (690) iner
  if(a.id==='kanal'){a.cizim='dn-kanal';a.kutu={x:1060,y:470,w:196,h:220}}
  if(a.id==='oluk')a.cizim='dn-oluk';
  if(uzun){
    // Şeffaf kenarlar hesaba katıldığında hortumun iki ağzı körükle balona değer.
    if(a.id==='hortum'){a.cizim='k5-hortum';a.kutu={x:2393,y:636,w:170,h:50}}
    if(a.id==='balon'){a.cizim='balon-0';a.kutu={x:2436,y:422,w:246,h:260}}
    if(a.id==='koruk'){a.cizim='koruk-bas-0';a.kutu={x:2248,y:515,w:166,h:184}}
    if(a.id==='takoz')a.kutu={x:1699,y:614,w:68,h:76};
    if(a.id==='yay')a.kutu={x:1829,y:486,w:111,h:204};
  }
}
const kok=document.querySelector<HTMLElement>('#sahne')!;
kok.className='dn-parkur';
kok.dataset.deney=id;
kok.setAttribute('aria-label',b.ad);
const oda=document.createElement('div');
oda.className='dn-oda';
oda.style.width=uzun?'200%':'100%';
kok.append(oda);
const K=(x:number,y:number,w:number,h:number)=>({x,y,w,h});
// Motorun koordinatları değişmez. Kaykaydan sonraki mekanizma, top ve
// dokunma hedefleri aynı oranda, masa çizgisi sabit tutularak büyür.
const olcek=uzun?1.28:1;
const zincirX=(x:number)=>x+Math.max(0,x-1200)*(olcek-1);
function zincir(k:Kutu){
  if(!uzun||k.x<1200)return k;
  return K(zincirX(k.x),690+(k.y-690)*olcek,k.w*olcek,k.h*olcek);
}
function goster(el:HTMLImageElement,ad:string){
  if(el.dataset.ad===ad)return;
  el.dataset.ad=ad;
  el.src=cizim(ad)!;
}
function resim(ad:string,k:Kutu,sira=1){
  const el=new Image();
  el.alt='';el.draggable=false;
  goster(el,ad);
  yuzde(k,el,w,h);
  el.style.zIndex=String(sira);
  oda.append(el);
  return el;
}
function tus(ad:string,k:Kutu){
  const el=document.createElement('button');
  el.setAttribute('aria-label',ad);
  yuzde(k,el,w,h);
  oda.append(el);
  return el;
}
resim('dn-oda',K(0,0,1672,h),0);
const arka:HTMLImageElement[]=[];
if(uzun){
  // Aynı odanın penceresi, rafları ve tepsisi. İkinci masada başlangıç kulesi yok.
  oda.style.overflow='visible';
  const sag=K(1672,0,1672,h);
  arka.push(resim('dn-sag',sag,0));
  for(const kenar of ['0 79% 71% 0','0 0 71% 79%','74% 0 0']){
    const kat=resim('dn-oda',sag,0);
    kat.style.clipPath='inset('+kenar+')';
    arka.push(kat);
  }
}
// Patiler aynı tezgâh çizgisinde. Huninin ve potanın sağında iki seyirci de
// hem sabit parçalardan hem topun trambolin ve yay yolundan uzak.
const kino=resim('kino-bekle-0',uzun?K(410,108,450,382):yayli?K(1076,180,308,310):K(1130,180,274,310));
const ceren=resim('ceren-bekle',uzun?K(860,102,380,388):K(yayli?1375:1392,185,270,305));
kino.className=ceren.className='dn-oyuncu';
const ev=document.createElement('button');
ev.className='dn-ev';
ev.setAttribute('aria-label','Laboratuvara dön');
ev.innerHTML=dugmeCizimi('geri');
ev.onclick=odaya;
const dinle=document.createElement('button');
dinle.className='dn-dinle';
dinle.setAttribute('aria-label',ingilizce()?'Listen again':'Dinle');
dinle.innerHTML=dugmeCizimi('dinle');
dinle.hidden=!durum.i.ayarlar.konusma;
document.body.append(ev,dinle);
document.getElementById('ilk-geri')?.remove();
geriDinle(()=>{odaya();return true});
const kol=tus(cevir('Kolu çek','Pull the lever.'),K(25,319,220,304));
resim('kol-taban',K(40,410,140,160),5);
const sap=resim('kol-sap',K(40,330,140,200),6);
sap.className='dn-sap';
const top=resim('top',K(95,243,66,66),10);
top.style.objectFit='contain';top.style.objectPosition='center bottom';
const taslar=b.dominolar.ortalar.map((x,i)=>{
  const t=resim('domino-'+DOMINO.renkler[i],zincir(K(x-25,b.zeminY-143,50,145)),4);
  t.style.transformOrigin='94% 98%';
  return t;
});
const zil=resim(uzun?'can-kulesi':'zil',uzun?K(zincirX(2960)-26,78,365,640):b.final.kutu,3);
const sesler=['klank','tik','boing','yay','yay-sik','pota','tikir','zil','can','kaykay-bin','takoz','balon','koruk','puf','vuu'];
void birkaciniYukle(sesler.map(a=>'efekt-'+a));
type Yonerge='c-b3'|'c-b6'|'c-kol'|'dn-p1'|'dn-p1-kac'|'dn-p2'|'dn-p2-az'|'dn-p2-cok'|'dn-p3-dur';
const girisSozu=uzun?'c-b6':yayli&&buyuk?'c-b3':yayli?'dn-p2':'dn-p1';
const enDosyalar=import.meta.glob<string>('../../../assets/deney/ses/en/dn-p*.mp3',{eager:true,query:'?url',import:'default'});
function ingilizceKayit(kod:Yonerge){
  const ortak='../ses/en/ogretmen/';
  if(kod==='c-b3')return ortak+'abfc80470ae96342c9c0.mp3';
  if(kod==='c-b6')return ortak+'457f0f7b404935de3543.mp3';
  if(kod==='c-kol')return ortak+'d548194b951e99ddf204.mp3';
  return enDosyalar['../../../assets/deney/ses/en/'+kod+'.mp3'];
}
let sira=Promise.resolve(),bekleyen=0,sonSoz:Yonerge|undefined;
let uyari:Yonerge|undefined;
function dinleDurumu(){
  dinle.disabled=calisiyor||bekleyen>0;
}
function anlat(kod:Yonerge,tekrar=false){
  if(dinle.hidden||sonSoz===kod)return;
  sonSoz=kod;
  bekleyen++;
  dinleDurumu();
  sira=sira.then(async()=>{
    if(kod==='dn-p2'&&(gerildi||calisiyor))return;
    if(ingilizce()){
      const yol=ingilizceKayit(kod);
      if(!yol)return;
      sesMotorunuAc();
      await dosyaCal(yol,()=>document.hidden||dinle.hidden||!durum.i.ayarlar.konusma);
    }else if(kod==='c-b6'||kod==='c-b3'||kod==='c-kol'){
      await birkaciniYukle([kod]);
      if(tekrar)sozuUnut();
      await new Promise<void>(bitti=>parkurSozu(kod,bitti));
    }else if(sesVar(kod)){
      // Açılışı dinlerken yayı zaten çekmişse eski yönergeyi arkasından söyleme.
      await soyle(kod);
    }
  }).finally(()=>{
    if(sonSoz===kod)sonSoz=undefined;
    bekleyen--;
    dinleDurumu();
  });
}
dinle.onclick=()=>{
  if(dinle.disabled||dinle.hidden)return;
  sesiAc();
  // Hata, parça veya yay yeniden ayarlanana dek geçerli. Eski adımı kuyruğa ekleme.
  const asama=kok.dataset.durum;
  anlat(uyari??(asama==='ger'?'dn-p2':asama==='hazir'?'c-kol':girisSozu),true);
};
const goruntu=new Map<string,HTMLImageElement>();
for(const a of b.parcalar){
  const e=resim(a.cizim,zincir(a.kutu),3);
  goruntu.set(a.id,e);
}
const yakala=Array.from({length:4},(_,i)=>'dn-yakala-'+i);
const can=['dn-solcan','can-sallan-0','dn-solcan','can-sallan-1','dn-sagcan','can-sallan-2','dn-sagcan','can-sallan-4','can-sallan-1'];
for(const ad of [...(uzun?[...can,'kino-isaret','koruk-bas-1','koruk-bas-2']:[]),...(yayli?yakala:[]),...b.parcalar.map(a=>a.cizim)])new Image().src=cizim(ad)!;
const eksik=uzun?(buyuk?['rampa','trambolin','huni','takoz','hortum']:['trambolin','huni','hortum'])
 :yayli?(buyuk?['yay']:[]):buyuk?['rampa','trambolin','huni']:['rampa','trambolin'];
const sag=(ad:string)=>ad==='takoz'||ad==='hortum';
const parca=(ad:string)=>b.parcalar.find(a=>a.id===ad)!;
const yerler=new Map<string,number>();
const engel=new Map<string,Set<number>>();
const hatalar=new Map<string,number>();
const ogeler=new Map<string,HTMLButtonElement>();
const raf=new Map<string,Kutu>();
const tepsiResmi:Record<string,string>={
  rampa:'dn-tepsi-rampa',huni:'dn-tepsi-huni',yay:'dn-tepsi-yay',
  takoz:'dn-tepsi-takoz',hortum:'mega-hortum'
};
const hedef=new Map<string,number>();
const karsida=1672;
let secili='',kamera=0,calisiyor=false,guc:1|2|3=2,gerildi=false;
const germeGerek=yayli||(uzun&&buyuk);
const gruplar=[eksik.filter(a=>!sag(a)),eksik.filter(sag)];
const ayar=germeGerek?resim('yay-ayar-2',uzun?zincir(K(1680,377,123,123)):K(682,302,136,136),6):null;
const yayTusu=germeGerek?tus(cevir('Yayı aşağı çek','Pull the spring down.'),zincir(parca('yay').kutu)):null;
// P3'te iz doğrudan takılacak parçanın merkezinde. İkinci deneme
// seçeneği, kaykayın durduğu yer ile yayın arasındaki masa aralığıdır.
const bolmeler=yayli?[288,551,810]:[366,658,928];
const noktalar=uzun?[
  parca('rampa').kutu,parca('trambolin').kutu,parca('huni').kutu,
  parca('takoz').kutu,K(1769,614,67,76),parca('hortum').kutu
].map(zincir):bolmeler.map(x=>K(x,579,222,110));
function dokunma(k:Kutu){
  const en=Math.max(k.w,uzun&&k.x>1672?88:112),boy=Math.max(k.h,110);
  return K(k.x+(k.w-en)/2,k.y+(k.h-boy)/2,en,boy);
}
const yuvalar=noktalar.map((yer,i)=>{
  const k=dokunma(yer);
  const iz=resim('dn-yuva',uzun?K(k.x,k.y+(k.h-104)/2,k.w,104):k,2);
  if(uzun&&i>=3&&i<=4)yuzde(K(k.x+2,k.y+15,k.w-4,80),iz,w,h);
  const dugme=tus(cevir('Yuva ','Slot ')+(i+1),k);
  dugme.dataset.yuva=String(i);
  dugme.onclick=()=>{if(secili)yerlestir(secili,i)};
  return {iz,dugme,k};
});
function bak(x:number,hizli=false){
  const yon=kok.querySelector<HTMLElement>('.dn-yon');
  if(yon)yon.style.scale=x>600?'-1 1':'1';
  kamera=Math.min(zincirX(w)-1672,Math.max(0,x));
  if(uzun){
    // Son domino devrilirken kamera çana kadar ilerler. Arka duvar masada kalır.
    for(const kat of arka){
      kat.style.transition=hizli?'none':'transform .52s ease-in-out';
      kat.style.transform='translateX('+100*Math.max(0,kamera-1672)/1672+'%)';
    }
    for(const el of [kino,ceren]){
      el.style.transition=hizli?'none':'left .52s ease-in-out';
      el.style.left=100*(kamera+(el===kino?410:860))/w+'%';
    }
  }
  oda.style.transition=hizli?'none':'transform .52s ease-in-out';
  oda.style.transform='translateX('+(-100*kamera/w)+'%)';
}
function uygun(ad:string,i:number){
  if((!buyuk&&i===3)||sag(ad)!==(i>=3)||(!buyuk && !sag(ad) && i===(uzun?0:2)))return false;
  return !engel.get(ad)?.has(i);
}
function eksikBul(){return eksik.find(a=>!yerler.has(a))}
function hatali(){return eksik.find(a=>yerler.get(a)!==hedef.get(a))}
// Yanlış yuvadaki yay da denenebilir. Çekme kolu yalnız gerçek yay yatağında etkin.
function gerilebilir(){return germeGerek && (!yayli || yerler.get('yay')===hedef.get('yay'))}
function yenile(){
  for(const ad of eksik){
    const i=yerler.get(ad);
    const a=parca(ad);
    const dogru=i===hedef.get(ad);
    const k=i===undefined?raf.get(ad)!:dogru?zincir(a.kutu):yuvalar[i].k;
    const e=goruntu.get(ad)!;
    if(!calisiyor||!dogru){
      goster(e,dogru?a.cizim:tepsiResmi[ad]??a.cizim);
    }
    // Hortumun saydam payını dışarı taşı. Dokunma alanı göz içinde kalır.
    yuzde(ad==='hortum'&&i===undefined?K(k.x-34,k.y-20,k.w+68,k.h+40):k,e,w,h);
    e.classList.toggle('dn-kucuk',i!==hedef.get(ad));
    e.classList.toggle('dn-secili',ad===secili);
    e.style.zIndex=ad===secili?'9':'4';
    const t=ogeler.get(ad)!;
    yuzde(dokunma(k),t,w,h);
    t.dataset.yer=i===undefined?'raf':String(i);
    t.hidden=calisiyor || !!(secili && ad!==secili && i!==undefined);
  }
  yuvalar.forEach(({iz,dugme},i)=>{
    const ad=secili||gruplar[i<3?0:1].find(a=>!yerler.has(a));
    const kapali=calisiyor||(!ad||!uygun(ad,i))||(!secili&&Array.from(yerler.values()).includes(i));
    iz.hidden=dugme.hidden=kapali;
    iz.classList.toggle('dn-secili',!!secili&&!uzun);
  });
  const kurulu=!eksikBul();
  if(ayar && yayTusu){
    ayar.hidden=yayTusu.hidden=!kurulu||!gerilebilir()||calisiyor||!!secili;
    yayTusu.style.zIndex='16';
    goster(ayar,'yay-ayar-'+guc);
    if(!yayTusu.hidden)goster(goruntu.get('yay')!,gerildi?'yay-bas-'+guc:'k3-yay');
  }
  kok.dataset.durum=calisiyor?'hareket':kurulu?gerilebilir()&&!gerildi?'ger':'hazir':'kur';
  if(kenar)kenar.hidden=calisiyor;
  sap.classList.toggle('dn-bekle',kok.dataset.durum==='hazir');
  kok.dataset.guc=String(guc);
  dinleDurumu();
}
function yerlestir(ad:string,i:number){
  if(calisiyor||!uygun(ad,i))return;
  const eski=yerler.get(ad);
  const diger=eksik.find(a=>a!==ad&&yerler.get(a)===i);
  if(diger){
    if(eski!==undefined&&uygun(diger,eski))yerler.set(diger,eski);
    else yerler.delete(diger);
  }
  uyari=undefined;
  yerler.set(ad,i);secili='';efekt('tik');yenile();
  const kalan=eksikBul();
  if(!kalan&&gerilebilir()&&!gerildi)anlat('dn-p2');
  if(uzun)bak(kalan?sag(kalan)?karsida:0:gerilebilir()&&!gerildi?karsida:0);
}
function nokta(e:PointerEvent){
  const a=oda.getBoundingClientRect();
  return {x:(e.clientX-a.left)*w/a.width,y:(e.clientY-a.top)*h/a.height};
}
for(const [grup,liste] of gruplar.entries()){
  liste.forEach((ad,n)=>{
    const i=grup?ad==='takoz'?3:5:yayli?1:ad==='rampa'?0:ad==='trambolin'?1:2;
    hedef.set(ad,i);
    // İkinci gelişte çekmecenin sırasını değiştir, fizik noktalarını değiştirme.
    const s=(n+(oku()[id]??0))%liste.length;
    const x=(grup?1672:0)+(liste.length===1?836:liste.length===2?564+s*544:564+s*272);
    const k=K(x-116,704,232,92);
    raf.set(ad,k);
    const t=tus(ad,k);t.dataset.parca=ad;ogeler.set(ad,t);
    let bas:{x:number,y:number}|null=null;
    const sec=()=>{secili=ad;yenile()};
    t.onpointerdown=e=>{
      if(!e.isPrimary||calisiyor)return;
      sesiAc();t.setPointerCapture(e.pointerId);bas=nokta(e);sec();
    };
    t.onpointermove=e=>{
      if(!bas||!e.isPrimary)return;
      const q=nokta(e);
      if(Math.hypot(q.x-bas.x,q.y-bas.y)>12){
        const el=goruntu.get(ad)!;el.classList.add('dn-kucuk');
        yuzde(K(q.x-113,q.y-68,226,136),el,w,h);
      }
    };
    t.onpointercancel=()=>{bas=null;secili='';yenile()};
    t.onpointerup=e=>{
      if(!bas||!e.isPrimary)return;
      const q=nokta(e),surukledi=Math.hypot(q.x-bas.x,q.y-bas.y)>16;
      bas=null;
      if(!surukledi){yenile();return}
      const i=yuvalar.findIndex(({k},j)=>uygun(ad,j)&&Math.abs(q.x-k.x-k.w/2)<=k.w/2+2&&Math.abs(q.y-k.y-k.h/2)<=k.h/2+10);
      if(i>=0)yerlestir(ad,i);
      else {secili='';yenile()}
    };
    t.onclick=e=>{if(!e.detail)sec()};
  });
}
if(yayTusu){
  let bas:number|undefined;
  function cek(e:PointerEvent){
    if(bas===undefined)return;
    const fark=nokta(e).y-bas;
    guc=fark<68?1:fark<145?2:3;
    if(gerildi){goster(goruntu.get('yay')!,'yay-bas-'+guc);goster(ayar!,'yay-ayar-'+guc)}
  }
  yayTusu.onpointerdown=e=>{
    if(calisiyor||!e.isPrimary)return;
    sesiAc();yayTusu.setPointerCapture(e.pointerId);bas=nokta(e).y;
    gerildi=true;cek(e);efekt('yay-sik');
  };
  yayTusu.onpointermove=cek;
  yayTusu.onpointercancel=()=>{bas=undefined;gerildi=false;yenile()};
  yayTusu.onpointerup=e=>{
    if(bas===undefined)return;
    cek(e);bas=undefined;uyari=undefined;yenile();
    if(uzun)bak(0);else baslat();
  };
}
const kenar=uzun?tus(cevir('Masayı kaydır','Slide the table.'),K(0,0,100,100)):null;
if(kenar){
  kok.append(kenar);kenar.removeAttribute('style');kenar.className='dn-yon';
  kenar.innerHTML=dugmeCizimi('sonraki');
  kenar.onclick=()=>{secili='';bak(kamera>600?0:karsida);yenile()};
}
function hazirla(){
  kino.style.zIndex='1';
  goster(kino,'kino-bekle-0');goster(ceren,'ceren-bekle');
  for(const a of b.parcalar){
    const el=goruntu.get(a.id)!;
    goster(el,a.cizim);
    el.style.transform='';
  }
  for(const d of taslar)d.style.transform='';
  goster(top,'top');yuzde(K(95,243,66,66),top,w,h);
  top.hidden=false;
}
const su=uzun?resim('su-akis-0',zincir(K(2194,470,44,104)),5):null;
if(su)su.hidden=true;
let yeniden=0;
function baslat(){
  if(calisiyor)return;
  sesiAc();
  const eksikAd=eksikBul();
  if(eksikAd){
    bak(sag(eksikAd)?karsida:0);
    secili=eksikAd;yenile();efekt('tik');return;
  }
  if(gerilebilir()&&!gerildi){
    if(uzun)bak(karsida);
    yayTusu?.classList.add('dn-bekle');anlat('dn-p2');return;
  }
  hazirla();
  yayTusu?.classList.remove('dn-bekle');
  calisiyor=true;secili='';yenile();

  sap.animate([{rotate:'15deg'},{rotate:'68deg'},{rotate:'15deg'}],{duration:370});
  // Her denemede yeni mekanizmalar. Sadece gerçek yerine oturan parça fizik yolunu kapatır.
  const kur=bolum(no);
  const m=new Motor(kur,kur.mekanizmalar.map(a=>a.id).filter(a=>!eksik.includes(a)||yerler.get(a)===hedef.get(a)));
  const yay=m.mekanizma<Yay>('yay');
  const kaykay=m.mekanizma<Kaykay>('kaykay');
  const cark=m.mekanizma<Degirmen>('degirmen');
  const koruk=m.mekanizma<Koruk>('koruk');
  if(yay)yay.guc=guc;
  m.baslat();
  const hata=hatali();
  const yanlisGuc=gerilebilir()&&guc!==2&&(!hata||(uzun&&hata==='hortum'));
  const sorun=yanlisGuc?'yay':hata;
  // Yeniden kurulan zinciri son sağlam halkaya dek sessiz simüle et.
  // Yeniden başlama noktası görünür resmin saydam kenarına bağlı değildir.
  const temas=kur.parcalar.find(a=>a.id===sorun)?.kutu.x;
  const sinir=temas===undefined?yeniden:Math.min(yeniden,temas-250);
  if(uzun&&sinir>180){
    while(m.top.x<sinir&&m.zaman<14&&!m.sonuc)m.adim(1/60);
    m.olaylar.length=0;
  }
  delete kok.dataset.sorun;
  kok.dataset.baslangic=String(Math.round(m.top.x));
  let son=performance.now(),sekme=-1,akiyor=false;
  const tur:Record<string,string>={'yay-bas':'yay-sik','yay-firlat':'yay','kaykay-dur':'takoz','balon-sisir':'balon','hava-kacti':'puf',domino:'tikir'};
  function kare(t:number){
    const dt=Math.min((t-son)/1000,.08);son=t;
    if(document.hidden||innerHeight>innerWidth){requestAnimationFrame(kare);return}
    m.adim(Math.max(0,dt));
    const a=m.top;
    const f=Math.floor(m.zaman*12);
    if(uzun){
      const x=zincirX(a.x);
      bak(x-720+(koruk?.basildi?Math.min(1,koruk.t/1.5)*510:0),true);
      // Kino'nun tek taraflı göz lekesi yer değiştirmesin. Bakışı çizilmiş pozdan seç.
      if(a.x<480)goster(kino,'kino-isaret');
      else if(kino.dataset.ad==='kino-isaret')goster(kino,'kino-bekle-0');
    }
    for(const olay of m.olaylar.splice(0)){
      const ad=tur[olay.tur]??olay.tur;
      if(sesler.includes(ad))efekt(ad);
      if(olay.tur==='boing')sekme=f;
      if(olay.tur==='musluk')akiyor=true;
      if(olay.tur==='huni-gir'||olay.tur==='pota')goster(kino,'kino-saskin');
    }
    const zoom=1+(olcek-1)*Math.min(1,Math.max(0,(a.x-1080)/120));
    const cap=66*a.olcek*zoom;
    // Basılı üç körük çiziminde kırmızı pedalın üst kenarı 86, 125 ve 155 px.
    // Motor tabandaki tetikleyiciyi izlerken top görünür pedalın üstünde kalır.
    const basamak=koruk?.basildi?Math.min(2,Math.floor(koruk.t*12)):0;
    const pedal=515+[86,125,155][basamak]*184/260;
    const topY=koruk&&a.x>=2255&&a.x<=2412?Math.min(a.y,pedal-23):a.y;
    yuzde(K(zincirX(a.x)-cap/2,690+(topY-690)*zoom-cap/2+Math.max(0,9-(a.x-128)/30),cap,cap),top,w,h);
    top.hidden=a.y>730;
    goster(top,'top-don-'+f%6);
    if(sekme>=0&&f-sekme<=4)goster(goruntu.get('trambolin')!,f-sekme===4?'parca-trambolin':'trambolin-esne-'+(f-sekme));
    if(yay&&(!yayli||!hata))goster(goruntu.get('yay')!,'yay-bas-'+Math.round(yay.bas*3));
    if(kaykay){
      const e=goruntu.get('kaykay')!;
      e.style.transform='translate('+kaykay.x/2+'%, '+kaykay.dusus.y/0.9+'%) rotate('+kaykay.dusus.aci+'rad)';
      if(kaykay.durum==='gidiyor')goster(e,'kaykay-git-'+f%10);
      if(kaykay.durum==='durdu')goster(e,'kaykay-dur');
    }
    if(cark)goruntu.get('degirmen')!.style.transform='rotate('+cark.aci+'rad)';
    if(su&&akiyor){su.hidden=false;goster(su,'su-akis-'+f%4)}
    if(koruk?.basildi){
      goster(goruntu.get('koruk')!,'koruk-bas-'+basamak);
      if(koruk.sisme>0)goster(goruntu.get('balon')!,'balon-'+Math.round(koruk.sisme*9));
    }
    m.dominolar.ds.forEach((d,i)=>taslar[i].style.transform='rotate('+d.aci+'rad)');
    // Yeri yanlış yayın topu veya gücü tutmayan yay ikinci sıçramada tesadüfen kazanamaz.
    const asti=yanlisGuc&&yay&&yay.atislar>0&&(a.x>parca('pota').kutu.x+190||a.y>642||yay.atislar>1);
    if(!asti&&!m.sonuc&&m.zaman<20){requestAnimationFrame(kare);return}
    if(su)su.hidden=true;
    if(m.sonuc==='basari'&&!sorun){
      kok.dataset.durum='bitti';
      dinle.hidden=true;
      goster(kino,'kino-sevin');goster(ceren,'ceren-alkis');
      const ad=uzun?'can':'zil';
      efekt(ad);
      const salinim=uzun?can:['zil-sallan-0','zil-sallan-1','zil-sallan-2','zil-sallan-3'];
      salinim.forEach((isim,i)=>setTimeout(()=>goster(zil,isim),i*83));
      setTimeout(()=>{goster(zil,uzun?'can-kulesi':'zil');bitir(id)},950);
      return;
    }
    const yakin=hata&&yerler.get(hata)!<hedef.get(hata)!;
    kok.dataset.sorun=sorun??'top';
    goster(kino,yakin?'kino-kulak-kapa':'kino-saskin');
    goster(ceren,'ceren-saskin');
    efekt(yakin?'boing':'puf');
    top.hidden=false;
    if(yayli&&yanlisGuc&&guc===3) {
      // Çizilmiş dört pozda aynı gözlük ve önlük ekseni. Top, son pozda iki patinin arasına gelir.
      kino.style.zIndex='7';
      const r=oda.getBoundingClientRect(), k=kino.getBoundingClientRect();
      const x=(k.left+k.width/2-r.left)*w/r.width;
      const y=(k.bottom-Math.min(k.width*420/520,k.height)*.16-r.top)*h/r.height;
      const dx=(a.x-x)*r.width/w;
      yuzde(K(x-32,y-32,64,64),top,w,h);
      // Sağdaki Kino topu yandan alır. İniş gözlüğün önünden geçmesin.
      const dy=(a.y-y)*r.height/h;
      top.animate([{translate:dx+'px '+dy+'px'},{translate:dx*.72+'px 0px',offset:.56},{translate:'0 0'}],{duration:460});
      yakala.forEach((ad,i)=>setTimeout(()=>goster(kino,ad),150+83*i));
    }else if(yakin||yanlisGuc&&guc===3){
      const x=uzun?zincirX(parca(sorun!).kutu.x):yanlisGuc?550:110;
      yuzde(K(x-33,yanlisGuc?375:280,66,66),top,w,h);
      const k=oda.getBoundingClientRect();
      top.animate([{translate:((zincirX(a.x)-x)*k.width/w)+'px 110px'},{translate:'0 -42px'},{translate:'0 0'}],{duration:450});
    }else{
      yuzde(K(Math.max(145,Math.min(zincirX(w)-164,zincirX(a.x)))-56,625,112,68),top,w,h);
      goster(top,'top-ez-1');setTimeout(()=>goster(top,'top-ez-2'),110);
    }
    if(sorun){
      const n=(hatalar.get(sorun)??0)+1;hatalar.set(sorun,n);
      if(n>=2&&hata&&!yanlisGuc){
        const liste=engel.get(hata)??new Set<number>();liste.add(yerler.get(hata)!);engel.set(hata,liste);
      }
      if(uzun&&temas!==undefined)yeniden=temas-280;
    }
    uyari=yanlisGuc?(guc===1?'dn-p2-az':'dn-p2-cok'):uzun?'dn-p3-dur':'dn-p1-kac';
    anlat(uyari);
    if(uzun&&sorun){
      const parcaEl=goruntu.get(sorun)!;
      parcaEl.classList.add('dn-secili');
      bak(sag(sorun)||yanlisGuc?karsida:0);
    }
    // Yanlışın görüntüsü, açıklaması bitene kadar kalsın. Ses yüklenemezse
    // veya tarayıcı ses bağlamını askıya alırsa çocuk yine devam edebilir.
    const bekle=(ms:number)=>new Promise<void>(coz=>setTimeout(coz,ms));
    void Promise.all([bekle(uzun?1800:1000),Promise.race([sira,bekle(3600)])]).then(()=>{
      calisiyor=false;
      if(sorun)goruntu.get(sorun)?.classList.remove('dn-secili');

      if(yanlisGuc||yayli)gerildi=false;
      bak(uzun&&(yanlisGuc||hata&&sag(hata))?karsida:0);
      hazirla();yenile();
    });
  }
  requestAnimationFrame(kare);
}
kol.onclick=baslat;
deneyEli(()=>{
  if(calisiyor)return null;
  const ad=secili||eksikBul()||hatali();
  if(ad){
    if(uzun&&sag(ad)!==(kamera>600))return {nereden:kenar};
    return {nereden:ogeler.get(ad),nereye:yuvalar[hedef.get(ad)!].dugme.hidden?null:yuvalar[hedef.get(ad)!].dugme};
  }
  if(gerilebilir()&&!gerildi)return {nereden:yayTusu};
  return {nereden:kamera>600?kenar:kol};
});
yenile();
// Büyük P2'de yay tepsideyken yerleştirme sözü yalnız Dinle ile istenir.
if(!yayli||!buyuk)anlat(girisSozu);
