import { anaMenuyeDon } from '../../src/uygulama';
import { sayfaAcildi } from '../../src/ui/gecis';
import cizimler from './cizimler.json';
import { muzikMetni } from './dil';
import evResmi from '../../assets/ortak/dugme/ev.webp';
import donusResmi from '../../assets/ortak/dugme/geri.webp';
import geriAlResmi from '../../assets/ortak/dugme/geri-al.webp';
import duraklatResmi from '../../assets/ortak/dugme/duraklat.webp';
import dinleResmi from '../../assets/ortak/dugme/yeniden-dinle.webp';
import elResmi from '../../assets/ortak/dugme/el.webp';
import kaldirResmi from '../../assets/ortak/dugme/kapat.webp';
import susResmi from '../../assets/ortak/dugme/sus.webp';
import oynatResmi from '../../assets/ortak/dugme/oynat.webp';
import yenidenResmi from '../../assets/ortak/dugme/yeniden-dene.webp';
import acikResmi from '../../assets/ortak/dugme/ses-acik.webp';
import kapaliResmi from '../../assets/ortak/dugme/ses-kapali.webp';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { arkaPlanDinle, geriDinle } from '../../src/kabuk/yon';
import { dikMi, yanCevir, yatayOlunca, yonDegisince } from '../../src/ui/yan-cevir';
import { ISARET } from '../../src/ui/ortak-dugme';
import { canliDugmeSus } from '../../src/ui/canli-dugme';
import { Cizim, heykelTaban, ksiloCubugu, ksiloOrta, resimYolu, takim, xler, type Sahne } from './cizim';
import { Sesler } from './ses';
import { yuvaAc, civciv } from './yuva';
import { Heykel, DARBUKA, FLUT, ZIL } from './heykel';
import { Paslasma } from './paslas';
import { SahnePerdesi, ad as tiniAdi, elIsi, nefesAraligi, saka, yer, type Tini } from './perde';
import { Topluluk, konserAdimi, yerler, dinlemeEsigi, isim as orkestraAdlari, type Calan } from './konser';
import { Partisyon, kayitOlcusu } from './partisyon';
import { Kaset, defterNotalari, defterParcasi, nefesEnAz, nefesSiniri, teypler, piyanoIlk, piyanoKutu, piyanoTuslari } from './kaset';
import { Nefes, enKisaNefes } from './nefes';
import { bitisMs, hazirlikMs } from './vurus';
import { flutDelikleri, odaKutulari, type OdaYeri } from './cizim';
import { CanliTren, canAdi, dostAdi, type Dost, type Haber, type Ses } from './tren';
import { canYerleri } from './tren-sahne';
import { besteProvalari, esDegistir, uzunAra, eslikHedefi, ikiBaget, ruloAni, type Prova } from './ritim';
import { nakarat, sarkiHedef, sarkiSure } from './sarki';
import { Taklit, adlar, davulTemasi, davullar, donguSuresi, ekle, ezgiler, geriAl, renk, ritimler, tempo, yankiDizisi, type Calgi, type DavulTemasi, type Vurus, type Yas } from './ritim';
import { bant, davulBoylari } from './kaset';

const calgiAdi = ['Do','Re','Mi','Fa','Sol','La','Si','İnce Do'];
const piyanoAdi=[...calgiAdi,'Do diyez','Re diyez','Fa diyez','Sol diyez','La diyez'];
const muzikAdlari = {davul:'Mino’nun davulu',ksilofon:'Kino’nun ksilofonu',heykel:'Zıpzıp ile müzikli heykel',canlar:'Bulut’un çanlı treni',flut:'Duru’nun blokflütü',perde:'Perde arkası',kayit:'Kayıt cihazı',sahne:'Konser günü'};
/** Ritim sırasındaki nota: ksilofonun kendi çizilmiş çubuğu (atlas 785 × 158). */
const cubukResmi=(ses:number)=>{
  const [,x,y,w,h]=(cizimler.kareler as unknown as Record<string,[string,number,number,number,number]>)['cubuk-'+(ses+1)];
  return '<i class="renk" style="height:'+(80-ses*4)+'%;aspect-ratio:'+w+'/'+h+';background-size:'+785/w*100+'% auto;background-position:'+x/(785-w)*100+'% '+(h<158?y/(158-h)*100:0)+'%"></i>';
};
const provalar:Prova[]=['ksilofon','davul','heykel','canlar','flut','perde','kayit','sahne'];
const kayit = 'minkino-muzik-odasi-v1-';
function yasOku():Yas{
  const y=new URLSearchParams(location.search).get('yas')?.trim();
  if(y==='2-3')return y;
  const n=Number(y?.replace('+',''))||menuYasiOku()||4;
  return n<4?'2-3':n<5?'4':'5+';
}
type Kayit={yanki?:number[];yankiIki?:number[];yankiKenar?:number[];yildizlar:Prova[];davul:Vurus[];ksilofon:Vurus[];tur:Record<Calgi|'perde',number>};
function oku(yas:Yas):Kayit{
  const bos:Kayit={davul:[],ksilofon:[],yildizlar:[],tur:{davul:0,ksilofon:0,perde:0}};
  try{
    const j=JSON.parse(localStorage.getItem(kayit+yas)??'null') as Kayit|null;
    if(!j)return bos;
    if(Array.isArray(j.yanki)&&j.yanki.length>=2&&j.yanki.length<=4&&j.yanki.every(n=>Number.isInteger(n)&&n>=0&&n<3))bos.yanki=j.yanki;
    if(bos.yanki&&Array.isArray(j.yankiIki)&&j.yankiIki.length===bos.yanki.length)
      bos.yankiIki=j.yankiIki.map((n,i)=>Number.isInteger(n)&&n>=0&&n<=2&&n!==bos.yanki![i]?n:-1);
    if(bos.yanki&&Array.isArray(j.yankiKenar)&&j.yankiKenar.length===bos.yanki.length)
      bos.yankiKenar=j.yankiKenar.map(n=>Number.isInteger(n)&&n>=0&&n<=3?n:0);
    if(j.yildizlar?.includes('sahne'))bos.yildizlar.push('sahne');
    if(j.yildizlar?.includes('kayit'))bos.yildizlar.push('kayit');
    if(j.yildizlar?.includes('perde'))bos.yildizlar.push('perde');
    if(Number.isSafeInteger(j.tur?.perde)&&j.tur.perde>0)bos.tur.perde=j.tur.perde;
    if(j.yildizlar?.includes('flut'))bos.yildizlar.push('flut');
    if(j.yildizlar?.includes('heykel'))bos.yildizlar.push('heykel');
    if(j.yildizlar?.includes('canlar'))bos.yildizlar.push('canlar');
    for(const calgi of ['davul','ksilofon'] as const){
      if(j.yildizlar?.includes(calgi))bos.yildizlar.push(calgi);
      if(Number.isSafeInteger(j.tur?.[calgi])&&j.tur[calgi]>0)bos.tur[calgi]=j.tur[calgi];
      const liste=j[calgi];
      if(Array.isArray(liste)&&liste.length<=8&&liste.every((v,i)=>Number.isInteger(v?.ses)&&v.ses>=0&&v.ses<(calgi==='davul'?3:8)&&
        (v.ikinci===undefined||calgi==='davul'&&Number.isInteger(v.ikinci)&&v.ikinci>=0&&v.ikinci<3&&v.ikinci!==v.ses)&&
        Number.isFinite(v.an)&&(i===0?v.an===0:v.an-liste[i-1].an>=144&&
          (v.an-liste[i-1].an<=1381||Math.abs(v.an-liste[i-1].an-2*tempo[yas].adim)<.01))))
        bos[calgi]=liste.map(({an,ses,ikinci,oncekiAra,kenar,ikinciKenar},i)=>({an,ses,ikinci,
          ...(calgi==='davul'&&kenar===true?{kenar:true}:{}),
          ...(ikinci!==undefined&&ikinciKenar===true?{ikinciKenar:true}:{}),
          oncekiAra:i&&oncekiAra!==undefined&&Number.isFinite(oncekiAra)&&oncekiAra>=144&&oncekiAra<=1381?oncekiAra:undefined}));
    }
  }catch{/* Bozuk ya da kapalı depolama oynamayı engellemez. */}
  return bos;
}
type Olay = Vurus & {calgi:Calgi;eslik?:boolean;guc?:number;hazir?:boolean;goster?:boolean};
type Kisim = Sahne['kisim'];
const eskiden=-100000;
export async function oyunuAc(oda:HTMLElement){
  oda.dataset.durum='hazirlik';
  const ekran=new Cizim(oda.querySelector('canvas')!);
  const nokta=(x:number,y:number)=>{const r=oda.getBoundingClientRect();return ekran.nokta(x-r.left,y-r.top);};
  const sesler=new Sesler();
  canliDugmeSus(()=>!!sesler.anlatan);
  const yas=yasOku();
  const veri=oku(yas);
  const yildizlar=new Set(veri.yildizlar);
  const kaydet=()=>{
    veri.yildizlar=[...yildizlar];
    try{localStorage.setItem(kayit+yas,JSON.stringify(veri));}catch{/* Bellekte oynamaya devam. */}
  };
  const hedefler=oda.querySelector<HTMLElement>('#hedefler')!;
  const bar=oda.querySelector<HTMLElement>('#kontrol')!;
  const durum=oda.querySelector<HTMLElement>('#durum')!;
  const simgeResmi=(src:string)=>'<img draggable="false" alt="" src="'+src+'">';
  await ekran.hazirla();
  let sonSecim=0;
  let acikProva:Prova|undefined;
  function iptal(koru?:Prova){
    sonSecim++;oda.removeAttribute('aria-busy');acikProva=koru;ekran.sadece(koru);
  }
  type Giris='normal'|'piyano'|'beste'|'defter'|'sayfa';
  function ac(ad:Prova,mod:Giris='normal'){
    if(kisim==='oda')sesler.sus();
    const secim=++sonSecim;
    oda.setAttribute('aria-busy','true');
    void ekran.hazirla(ad).catch(()=>false).then(ok=>{
      if(sonSecim!==secim)return;
      oda.removeAttribute('aria-busy');
      if(ok){acikProva=ad;ekran.sadece(ad);prova(ad,mod);}
      else {
        ekran.sadece(acikProva);
        mesaj('Çalgılar yüklenemedi');
        bar.replaceChildren();
        dugme(grup('kume sol'),'Geri',simgeResmi(donusResmi),()=>{yenile();mesaj('Çalgını seç');},'geri oda-aleti');
        dugme(grup('kume orta'),'Yeniden yükle',simgeResmi(yenidenResmi),()=>{yenile();ac(ad,mod);},'oda-aleti');
      }
    });
  }
  let baslangic=performance.now();
  let durak=-1;
  const simdi=()=> (durak>=0?durak:performance.now())-baslangic;
  let kisim:Kisim='oda',calgi:Calgi='davul',giris=0,tur=0;
  let heykel:Heykel|undefined;
  let pas:Paslasma|undefined;
  let topluluk:Topluluk|undefined;
  let kaset:Kaset|undefined;
  let sonKaset:Pick<Kaset,'notalar'|'onceki'>|undefined;
  let nefesiDurdur:(()=>void)|undefined;
  let tiyatro:SahnePerdesi|undefined;
  let ipId:number|undefined;
  let nefes:Nefes|undefined;
  let parmak:number|undefined;
  let sesiKes:(()=>void)|undefined;
  let tren:CanliTren|undefined;
  let ornekler:Vurus[][]=[];
  let taklit=new Taklit([],yas);
  const soru:Vurus[]=[];
  const soruAdedi={'2-3':2,'4':3,'5+':4}[yas];
  let soruSon=eskiden;
  let bekleSon=0,sonDokunus=0,sonHatirlatma=0,sonDeneme=eskiden;
  // Tur veya çalgı değişse de beş dakikada en fazla üç otomatik ritim ipucu.
  let sonrakiRitimIpucu=0;
  let sonSes=0,sonVurus=eskiden,alkis=eskiden,yanlis=eskiden;
  const notalar=Array<number>(8).fill(eskiden);
  const temaslar:Sahne['temaslar']=[];
  let perde=0,kuklaNo=0,kuklaDans=eskiden;
  let dogaclama=0,secim=-1,caliniyor=false,ekleme=eskiden;
  let araOrnegi=eskiden;
  let soloSon=eskiden;
  const soloDizisi:number[]=[];
  let olaylar:Olay[]=[];
  let konserBas=0,konserNo=0,sonKatilim=-1,sonrakiTur=0;
  let konser:Vurus[]=[];
  let tekrar=0,konserSuresi=0;
  let nakaratNo=-1;
  const seslendirilen=new Set<number>();
  let defterDonus:Kisim='serbest';
  let anaProva:{tur:number;taklit:Taklit;ornekler:Vurus[][]}|undefined;
  let eslenen=-1;
  const kaydirma=new Map<number,{no:number;adet:number}>();
  let trampet:{id:number;bas:number;son:number}|undefined;
  let ikili:number|undefined;
  function birak(){
    trampet=undefined;delete oda.dataset.rulo;
  }
  const mesaj=(ad:string)=>{durum.textContent=muzikMetni(ad);};
  const ezgi=()=>veri[calgi];
  const kukla=()=> (kuklaNo%2===0?'fil':'kus') as Sahne['kukla'];
  const tuslar=()=>calgi==='davul'?adlar:calgiAdi;
  const alkisla=(an:number)=>{alkis=an;sesler.alkis();};
  const sifirla=()=>{
    olaylar=[];sesler.dur();kaydirma.clear();birak();ikili=undefined;eslenen=-1;
    topluluk=undefined;pas=undefined;delete oda.dataset.sirada;delete oda.dataset.olcu;delete oda.dataset.tef;
    delete oda.dataset.solo;
    if(kaset){
      kayitNefesiniKes();
      kaset.ayril();
      delete oda.dataset.cevrim;
      sonKaset={notalar:kaset.notalar,onceki:kaset.onceki};
      kaset=undefined;
    }
    soloSon=eskiden;soloDizisi.length=0;
    perdeNefesBitir();
    tiyatro=undefined;ipId=undefined;
    nefes=undefined;parmak=undefined;sesiKes=undefined;
    heykel=undefined;tren=undefined;
    delete oda.dataset.bolge;delete oda.dataset.ezgi;delete oda.dataset.klavye;delete oda.dataset.eslik;
    alkis=yanlis=sonVurus=kuklaDans=sonDeneme=ekleme=eskiden;
    notalar.fill(eskiden);
    temaslar.length=0;
    caliniyor=false;
    araOrnegi=eskiden;
    secim=-1;
  };
  const perdeAcik=()=>kisim==='oda';
  function degistir(k:Kisim) {
    yankiyiKes();
    birak();kaydirma.clear();
    giris=simdi();
    kisim=k;
    sonDokunus=giris;
    sonHatirlatma=eskiden;
    oda.dataset.durum=k;
    oda.dataset.calgi=k==='oda'?'':k==='heykel'||k==='canlar'||k==='flut'||k==='perde'||k==='kayit'||k==='sahne'?k:calgi;
    oda.dataset.yas=yas;
    oda.dataset.tur=String(tur);
    yenile();
  }
  function odaya(){
    iptal();sifirla();perde=5;tur=0;
    degistir('oda');mesaj('Çalgını seç');
  }
  function prova(ad:Prova,mod:Giris){
    const konserAcik=ad==='sahne'&&yildizlar.has('sahne');
    const defterden=konserAcik&&mod==='defter';
    const kaydedilen=defterden?defterNotalari(veri.davul,veri.ksilofon):
      konserAcik?(kaset??sonKaset??new Kaset(yas,simdi())).notalar:[];
    sifirla();tur=kuklaNo=dogaclama=0;perde=0;soru.length=0;
    if(ad==='sahne'){
      const parca=kaydedilen.length?new Partisyon(kaydedilen,konserAdimi(yas),defterden?calgi:undefined):undefined;
      calgi='davul';topluluk=new Topluluk(yas,simdi(),veri.yanki,parca,veri.yankiIki,veri.yankiKenar);
      if((mod==='beste'||defterden)&&parca)topluluk.yonet(simdi(),true);
      degistir('sahne');toplulukMesaji(topluluk);return;
    }
    if(ad==='kayit'){
      calgi='ksilofon';kaset=new Kaset(yas,simdi(),sonKaset);
      kaset.piyano=mod==='piyano';
      degistir('kayit');kasetGuncelle(kaset);
      return;
    }
    if(ad==='perde'){
      calgi='davul';tiyatro=new SahnePerdesi(yas,veri.tur.perde,simdi(),sesler.konusur);
      sesler.sozHazirla('perde');
      degistir('perde');perdeGuncelle(tiyatro);return;
    }
    if(ad==='flut'){
      calgi='davul';nefes=new Nefes(yas,simdi());
      degistir('flut');nefesGuncelle(nefes);return;
    }
    if(ad==='canlar'){
      calgi='davul';
      sesler.sozHazirla('tren');
      tren=new CanliTren(yas,simdi(),yildizlar.has('canlar')&&Math.random()<.5);
      degistir('canlar');
      trenGuncelle(tren);
      return;
    }
    if(ad==='heykel'){
      calgi='davul';
      sesler.sozHazirla('heykel');
      heykel=new Heykel(yas,simdi(),yildizlar.has('heykel'));
      degistir('heykel');
      heykeliGuncelle(heykel);
      return;
    }
    calgi=ad;
    if(ad==='ksilofon')sesler.sarkiHazirla();
    ornekler=ad==='davul'?ritimler(yas,veri.tur[ad]):ezgiler(yas,veri.tur[ad]);
    if(mod==='sayfa'){
      defterDonus='serbest';
      degistir('defter');mesaj('Kendi müziğini yap');return;
    }
    // Oyun kapıdan girince başlar. Bekleyen ya da rastgele vuran çocuk boşlukta kalmaz.
    dinlet();
  }
  function eksikVurus(){
    sifirla();tur=0;
    pas=new Paslasma(yas,veri.tur.davul,simdi());
    degistir('paslas');pasMesaji(pas);
  }
  function pasMesaji(h:Paslasma){
    oda.dataset.bolge=h.bolge;
    oda.dataset.tur=String(h.tur);
    if(h.bolge==='son'){
      veri.tur.davul++;kaydet();sifirla();dogaclama=0;
      degistir('serbest');mesaj('Birlikte çaldınız!');return;
    }
    if(h.bolge==='alkis'){alkisla(simdi());mesaj('Birlikte çaldınız!');}
    if(h.bolge==='ornek')mesaj('Önce dinle');
    if(h.bolge==='birlikte')mesaj('Mino ile sırayla çal');
    if(h.bolge==='bekle'){mesaj('Sıra sende');void sesler.anlat('ritim_sende');}
    yenile(h.bolge==='alkis'||h.bolge==='ornek');
  }
  function baslat(){
    if(kisim==='serbest'&&calgi==='ksilofon'){
      sesler.sus();kuklaNo=0;kuklayaGec();
    }else dinlet(kisim==='sende'||kisim==='dinle');
  }
  function kuklayaGec(){
    degistir('kukla');kuklaDans=eskiden;
    mesaj(kukla()==='fil'?'Fil için kalın bir ses':'Kanarya için ince bir ses');
    const n=kukla()==='fil'?0:7;
    olaylar=[{ses:n,an:giris+(perde===5?380:790),calgi}];
  }
  function dinlet(tekrar=false) {
    sesler.dur();
    if(!tekrar)taklit=new Taklit(ornekler[tur],yas,calgi==='ksilofon');
    else {
      // Borazan önce örneği hatırlatır. Çocuk doğru girdiği kısmı kaybetmez.
      taklit.hatirlat();
    }
    degistir('dinle');mesaj('Önce dinle');
    olaylar=taklit.tekrarlar.map(v=>({...v,an:giris+620+v.an,calgi}));
    bekleSon=olaylar[olaylar.length-1].an+485;
  }
  function soruyaGec(){
    soru.length=0;soruSon=eskiden;olaylar=[];
    degistir('soru');mesaj('Bu kez sen çal. Mino seni dinliyor.');
    void sesler.anlat('ritim_sende');
  }
  function cevapVer(){
    // Hızlı yanıtta “Sıra sende” kaydı yankıya geçerken doğal sonuna ulaşsın.
    veri.yanki=soru.map(v=>v.ses);
    veri.yankiIki=soru.some(v=>v.ikinci!==undefined)?soru.map(v=>v.ikinci??-1):undefined;
    veri.yankiKenar=soru.some(v=>v.kenar||v.ikinciKenar)?
      soru.map(v=>(v.kenar?1:0)+(v.ikinciKenar?2:0)):undefined;
    kaydet();
    degistir('yanki');mesaj('Mino senin ritmini çalıyor.');
    olaylar=yankiDizisi(soru,yas).map(v=>({...v,an:giris+715+v.an,calgi}));
    bekleSon=olaylar[olaylar.length-1].an+840;
  }
  function basardi(an:number) {
    alkisla(an);
    degistir('bravo');
    bekleSon=an+1350;
    mesaj('Birlikte çaldınız!');
  }
  function konserKur(){
    sesler.sus();olaylar=[];
    if(calgi==='ksilofon')sesler.sarkiHazirla();
    konserNo=0;sonKatilim=-1;tekrar=0;
    const adim=tempo[yas].adim;
    const es=calgi==='davul'?[0,1,0,2,0,0,1,2]:[0,2,4,4,5,4,2,0];
    // Çocuğun sorusuyla açılan konser, son dört vuruşta tanıdık bir kapanış yapar.
    konser=es.map((ses,i)=>({...soru[i],ses:soru[i]?.ses??ses,an:i*adim*2}));
    konserSuresi=16*adim;
    degistir('konser');konserBas=giris+1050;
    sonrakiTur=konserBas;
    mesaj('Konserde sırayla çalın');
  }
  function sarkiyaGec(){
    sifirla();nakaratNo=-1;seslendirilen.clear();
    sesler.sarkiHazirla();
    degistir('sarki');mesaj('Salıncak şarkısına Ceren Öğretmen ile eşlik et');
  }
  function sarkiyiIzle(ms:number){
    if(ms>=sarkiSure*2){bitir();return;}
    const bolum=Math.floor(ms/sarkiSure);
    if(nakaratNo!==bolum){
      nakaratNo=bolum;
      sesler.sarki(ms%sarkiSure,bolum===0);
    }
  }
  function olcu(an:number){
    const adim=tempo[yas].adim;
    const eslik=calgi==='davul'?[0,2,4,2,5,4,2,0]:[0,1,0,2,0,1,1,2];
    konser.forEach((v,i)=>{
      olaylar.push({...v,calgi,an:an+v.an,guc:v.ikinci===undefined?.86:.69});
      olaylar.push({calgi:calgi==='davul'?'ksilofon':'davul',ses:eslik[i],an:an+v.an+adim,eslik:true,guc:.32});
    });
    sonrakiTur+=konserSuresi;
  }
  /** Oyun bitince başarım ekranı yok (Barış, 27 Aralık 2026): alkışla odaya dönülür, sıradaki çalgı orada parlar. */
  function bitir(provaAdi:Prova=calgi){
    yildizlar.add(provaAdi);
    if(provaAdi==='davul'||provaAdi==='ksilofon'||provaAdi==='perde')veri.tur[provaAdi]++;
    kaydet();
    odaya();
    sesler.alkis();
    void ekran.sevincHazirla().then(()=>{if(kisim==='oda')alkis=simdi();}).catch(()=>{});
    [0,2,4,7].forEach((n,i)=>sesler.cal('ksilofon',n,.63,360+145*i));
  }
  function defter(){
    if(anaProva){besteyiBitir(false);return;}
    if(kisim!=='defter')defterDonus=kisim;
    sifirla();degistir('defter');mesaj('Kendi müziğini yap');
    if(!ezgi().length)void sesler.anlat('mino_beste_yap');
  }
  function defterdenDon(){
    sifirla();
    if(defterDonus==='kukla')kuklayaGec();
    else if(defterDonus==='serbest')degistir('serbest');
    else if(defterDonus==='konser')konserKur();
    else dinlet(true);
  }
  function bestemiCal(){
    if(ezgi().length<2||anaProva)return;
    anaProva={tur,taklit,ornekler};
    sifirla();tur=0;
    ornekler=besteProvalari(ezgi(),yas);
    oda.dataset.bestem='1';
    dinlet();
  }
  function besteyiBitir(dinle:boolean){
    if(!anaProva)return;
    ({tur,taklit,ornekler}=anaProva);
    anaProva=undefined;
    delete oda.dataset.bestem;
    sifirla();degistir('defter');
    mesaj('Kendi müziğini yap');
    if(dinle)dongu();
  }
  function dongu(){
    if(!ezgi().length)return;
    araOrnegi=eskiden;
    sesler.dur();olaylar=[];secim=-1;
    caliniyor=!caliniyor;ekleme=eskiden;
    if(caliniyor){
      sonrakiTur=simdi()+340;
      void sesler.anlat('kres_bando_ustune');
    }
    yenile();
  }
  function araKes(){
    if(araOrnegi===eskiden)return;
    olaylar=[];sesler.dur();araOrnegi=eskiden;
  }
  function beklemeyiDene(){
    if(secim<1||caliniyor)return;
    araKes();
    const d=ezgi();
    esDegistir(d,secim,yas);kaydet();
    const bas=d[secim-1].an;
    araOrnegi=simdi()+110;
    olaylar=d.slice(secim-1,secim+1).map(v=>({...v,calgi,an:araOrnegi+v.an-bas,guc:.76}));
    yenile(false);
  }
  function yaz(n:number,an:number,kenar=false){
    if(caliniyor)return;
    if(secim>=0){
      ezgi()[secim]={ses:n,an:ezgi()[secim].an,oncekiAra:ezgi()[secim].oncekiAra,...(kenar?{kenar:true}:{})};secim=-1;ekleme=eskiden;
    }else if(calgi==='davul'&&ikiBaget(ezgi().at(-1),n,an-ekleme,kaydirma.size,kenar)){
      ekleme=eskiden;
    }else if(ezgi().length<8){
      ekle(ezgi(),n,ekleme===eskiden?tempo[yas].adim:an-ekleme,kenar);
      ekleme=an;
      if(ezgi().length===8) void sesler.anlat('mino_beste_degistir');
    }else return;
    // Aktif parmağın yakaladığı çubuğu silme. Bir kaydırmada sekiz ses yazılabilir.
    kaydet();yenile(false);
  }
  function toplulukMesaji(h:Topluluk){
    oda.dataset.bolge=h.bolge;
    if(h.serbest)oda.dataset.ezgi=h.kendi?(h.kaset?.defter?'defter':'kaydim'):h.ikinci?'yildiz':'jak';
    if(h.bolge==='yerles')mesaj('Arkadaşını çalgısına götür · '+yerler[h.siradaki].kim);
    else if(h.bolge==='birlikte')mesaj('Birlikte tef çal');
    else if(h.serbest)mesaj(!h.kendi?'Dokunarak çalgıları sustur ve yeniden başlat':
      h.kaset?.defter?'Arkadaşların defterinden çalıyor. Dokunarak birini ekle veya sustur.':
      'Kaydını arkadaşların çalıyor. Dokunarak birini ekle veya sustur.');
    else if(h.bolge==='alkis'){
      mesaj('Aileler alkışlıyor');alkisla(simdi());
    }
  }
  function toplulukCal(ad:Calan,n:number,ms:number,sure?:number,kenar=false){
    const i=yerler.findIndex(k=>k.ad===ad);
    if(ad==='flut')sesler.flut(n,sure??Math.min(222,(topluluk?.adim??500)*.4),ms,.48,30,i);
    else if(ad==='el-cani-kirmizi')sesler.cal('can',n,.33,ms,false,false,i);
    else if(ad==='bas')sesler.cal('davul',n,n===2?.31:.5,ms,false,kenar,i);
    else sesler.cal(ad,n,ad==='tef'?.31:ad==='darbuka'?.38:ad==='piyano'?.56:.64,ms,false,false,i);
  }
  function yerlestirCalgi(h:Topluluk,i:number){
    if(durak>=0||topluluk!==h||h.surukle||h.bolge!=='yerles')return;
    sesler.ac();
    const oldu=h.sec(i,simdi());
    toplulukCal(yerler[i].ad,0,0);
    if(oldu){
      toplulukMesaji(h);
      yerlestir();
    }
  }
  function tefeVur(h:Topluluk){
    if(durak>=0||topluluk!==h||h.bolge!=='birlikte'&&!h.serbest)return;
    sesler.ac();
    const bekledi=h.kendi&&h.susan.has(5);
    if(h.tef(simdi())){
      sesler.cal('tef',0);
      if(bekledi&&!h.susan.has(5))
        hedefler.querySelector('.parti[data-kim="Mila"]')?.setAttribute('aria-pressed','true');
    }
  }
  function kayitNefesiniKes(id?:number,iptal=false){
    if(!kaset)return;
    const once=kaset.bolge;
    if(!kaset.birak(simdi(),id,iptal))return;
    nefesiDurdur?.();nefesiDurdur=undefined;
    if(once!==kaset.bolge)kasetGuncelle(kaset);
  }
  function kayitSesi(n:number,ms=0,sure=359,kenar=false){
    if(n<8)sesler.cal('ksilofon',n,.78,ms);
    else if(n<11)sesler.cal('davul',n-8,.85,ms,false,kenar);
    else if(n===11)sesler.cal('darbuka',0,.82,ms);
    else if(n<14)sesler.cal('can',n-12,.74,ms);
    else if(n===14)sesler.flut(2,sure,ms);
    else sesler.cal('piyano',n-piyanoIlk,.86,ms);
  }
  function kasetGuncelle(h:Kaset){
    const secici=hedefler.querySelector<HTMLButtonElement>('.makara');
    if(secici){
      secici.hidden=secici.disabled=!h.sarilabilir;
      secici.setAttribute('aria-valuemax',String(Math.max(1,h.parca.length)));
    }
    oda.dataset.bolge=h.bolge;
    oda.dataset.klavye=h.piyano?'piyano':'ksilofon';
    if(h.caliyor&&h.parca.length)h.adim=kayitOlcusu(h.parca,konserAdimi(yas)).adim;
    else h.adim=konserAdimi(yas);
    if(h.defterden)oda.dataset.eslik='defter';else delete oda.dataset.eslik;
    if(h.bolge==='kutla')alkisla(simdi());
    mesaj({serbest:'Kendi müziğini yap',kurulu:'Çalmaya başla',yaz:'Kaydediliyor',
      dinle:'Kaydına eşlik et',eslik:'Kaydediliyor',kutla:'Başardın'}[h.bolge]);
    yenile(false);
  }
  function kayitDugmesi(no:number){
    if(!kaset||durak>=0||kaset.bolge==='kutla')return;
    kayitNefesiniKes();
    if(no!==0||!kaset.caliyor||kaset.bastanEkle||kaset.yaziyor)sesler.dur();
    kaset.islem(no,simdi());kasetGuncelle(kaset);
  }
  function tiniCal(ad:Tini,ms=0,no=0){
    if(ad==='bas')sesler.cal('davul',0,1,ms);
    else if(ad==='ksilofon')sesler.cal('ksilofon',no,.87,ms);
    else if(ad==='darbuka')sesler.cal('darbuka',no===2?1:0,.86,ms);
    // Birlikte çalarken notalar kısa; öteki çalgının vuruşuna taşmaz.
    else if(ad==='flut')sesler.flut(no,tiyatro?.tip==='tek'?290:190,ms);
    else sesler.cal('can',0,.85,ms);
  }
  function perdeGuncelle(h:SahnePerdesi){
    if(h.bolge==='bitti'){bitir('perde');return;}
    if(h.bolge==='alkis')alkisla(simdi());
    mesaj({cek:'Halkayı aşağı çek',dinle:'Önce dinle',burun:'Bir daha dinle',bulundu:'Biri bu',
      tahmin:h.tip==='sustu'?'Kim sustu?':h.tip==='iki'?'Hangi çalgıları duydun?':'Hangi çalgıyı duydun?',
      aciliyor:'Başardın',cevap:'Sen de aynı çalgıyla eşlik et',alkis:'Birlikte çaldınız!'}[h.bolge]);
    oda.dataset.bolge=h.bolge;
    oda.dataset.tur=String(tur=h.tur);
    yenile(h.bolge==='cevap'||h.bolge==='bulundu'||h.bolge==='dinle'&&!h.hatalar);
  }
  function tahmin(h:SahnePerdesi,i:number){
    if(durak>=0||tiyatro!==h)return;
    const sonuc=h.sec(i,simdi());
    if(sonuc==='bekle')return;
    oda.dataset.tepki=sonuc;
    sesler.sus();
    // Yanlış çalgıyı Zıpzıp çalar; çocuk onun sesini perdedekiyle karşılaştırır.
    if(sonuc==='burun')saka.vurus.forEach((ms,k)=>tiniCal(h.liste[i],ms,k*2));
    else tiniCal(h.liste[i]);
    perdeGuncelle(h);
  }
  let ufluyor:(()=>void)|undefined;
  /** Perde açıkken çocuğun çaldığı ses; arkadaşı da aynı anda çalar. */
  function eslikEt(h:SahnePerdesi,ses:Tini,nota:number){
    oda.dataset.tepki='birlikte';
    sesler.sus();
    if(ses==='flut')ufluyor=sesler.flut(nota,nefesAraligi+60,0,1,170);
    else tiniCal(ses,0,nota);
    const es=h.eslikci();
    if(es){
      // Susan arkadaş uyanınca ötekiler de ona katılır.
      h.eslik(es,simdi()+190);
      if(es==='flut')sesler.flut(4,200,190,.6);
      else if(es==='bas'||es==='ksilofon')sesler.cal(es==='bas'?'davul':'ksilofon',es==='bas'?0:4,.55,190,true);
      else sesler.cal(es==='darbuka'?'darbuka':'can',0,.55,190,true);
    }else if(h.tip==='tek'&&ses!=='ksilofon'&&ses!=='flut'){
      const k=ses==='bas'?'ksilofon':'davul';
      sesler.cal(k,k==='ksilofon'?4:0,.52,154,true);
    }
    if(h.bolge!=='cevap')perdeGuncelle(h);
  }
  function perdeCal(h:SahnePerdesi,ses:Tini,poz?:number,nota=(h.sayi[ses]??0)%2?2:0){
    if(durak<0&&tiyatro===h&&h.cal(ses,simdi(),poz))eslikEt(h,ses,nota);
  }
  const flutNotasi=(h:SahnePerdesi)=>[0,2,4,2][((h.sayi.flut??1)-1)%4];
  function perdeUfle(h:SahnePerdesi){if(durak<0&&tiyatro===h&&h.ufle(simdi()))eslikEt(h,'flut',flutNotasi(h));}
  function perdeNefesBitir(){
    if(!tiyatro||tiyatro.nefes<0)return;
    tiyatro.nefesBirak();ufluyor?.();ufluyor=undefined;
  }
  /** Açık perdenin önündeki çalgı: davula vurulur, çan sallanır, ksilofonda parmak kayar, flüte basılı tutulur, darbukada iki el sıralanır. */
  function perdeCalgisi(h:SahnePerdesi,ses:Tini){
    const b=dugme(hedefler,tiniAdi[ses],''),is=elIsi[ses],orta=h.onX(ses),iki=h.hedefler.length===2;
    Object.assign(b.style,ekran.kutu(orta-(iki?232:330),690,iki?464:660,400));
    let id:number|undefined,bas=0,son=0,sonAn=0;
    const x=(e:PointerEvent)=>nokta(e.clientX,e.clientY).x-orta;
    const cubuk=(px:number)=>[0,1,2,3,4].reduce((a,i)=>Math.abs(ksiloCubugu(i)*yer.buyuk-px)<Math.abs(ksiloCubugu(a)*yer.buyuk-px)?i:a,0);
    const kaydir=(i:number)=>{h.cubuk=i;perdeCal(h,ses,undefined,[0,1,2,4,5][i]);};
    const enCok=iki?100:190;
    const birak=()=>{id=undefined;if(is==='salla')h.kayma=0;if(is==='ufle')perdeNefesBitir();};
    b.onpointerdown=e=>{
      e.preventDefault();sesler.ac();
      const px=x(e);
      if(is==='vur')perdeCal(h,ses);
      // Hangi elle vurursa arkadaşı da o eliyle vurur.
      else if(is==='ikiEl')perdeCal(h,ses,px<0?0:1,px<0?0:2);
      if(id!==undefined||is==='vur'||is==='ikiEl')return;
      id=e.pointerId;b.setPointerCapture(id);bas=son=px;sonAn=e.timeStamp;
      if(is==='ufle')perdeUfle(h);
      else if(is==='kaydir')kaydir(cubuk(px));
      else perdeCal(h,ses);
    };
    b.onpointermove=e=>{
      if(id!==e.pointerId||h.bolge!=='cevap')return;
      const px=x(e);
      if(is==='kaydir'){const i=cubuk(px);if(i!==h.cubuk)kaydir(i);}
      else if(is==='salla'){
        h.kayma=Math.max(-enCok,Math.min(enCok,px-bas));
        if(Math.abs(px-son)>=(iki?60:80)&&e.timeStamp-sonAn>110){const p=px<son?0:1;son=px;sonAn=e.timeStamp;perdeCal(h,ses,p);}
      }
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(id===e.pointerId)birak();};
    b.onclick=e=>{
      if(e.detail)return;
      sesler.ac();
      if(is==='ufle'){perdeUfle(h);perdeNefesBitir();}
      else if(is==='kaydir')kaydir((h.cubuk+1)%5);
      else perdeCal(h,ses);
    };
  }
  function ipBirak(iptal:boolean){
    ipId=undefined;
    if(tiyatro?.birak(simdi(),iptal)){
      sesler.dur();
      perdeGuncelle(tiyatro);
    }
  }
  function nefesGuncelle(h:Nefes){
    if(h.bolge==='bitti'){bitir('flut');return;}
    if(h.bolge==='alkis')alkisla(simdi());
    if(h.bolge==='cocuk'&&!h.tur&&!h.aktif)void sesler.anlat('ritim_sende');
    mesaj({ornek:'Önce dinle',cocuk:'Sıra sende',alkis:'Başardın',final:'Birlikte çaldınız!'}[h.bolge]);
    oda.dataset.bolge=h.bolge;
    oda.dataset.tur=String(tur=h.tur);
    yenile(false);
  }
  function ufle(id:number,no:number){
    if(durak>=0||!nefes)return false;
    const h=nefes,once=h.bolge,an=simdi();
    const sonuc=h.bas(an,no);
    if(sonuc==='yok')return false;
    parmak=id;
    sesler.ac();
    if(once==='ornek')sesler.dur();else sesler.sus();
    sesiKes=sesler.flut(h.nota,2250,0,1,enKisaNefes);
    sonVurus=sonDokunus=an;
    oda.dataset.tepki=sonuc;
    if(sonuc==='baska')yanlis=an;
    if(h.bolge!==once)nefesGuncelle(h);
    return true;
  }
  function nefesBitir(id?:number,iptal=false){
    if(!nefes||!nefes.aktif||id!==parmak&&!iptal)return;
    sesiKes?.();sesiKes=undefined;parmak=undefined;
    nefes.birak(simdi());
  }
  function trenGuncelle(h:CanliTren){
    if(h.bolge==='bitti'){bitir('canlar');return;}
    if(h.bolge==='alkis')alkisla(simdi());
    mesaj({sec:'Trene kim binsin?',sur:'Çanları çal, tren gitsin',son:'Hep birlikte çalın',alkis:'Birlikte çaldınız!'}[h.bolge]);
    oda.dataset.bolge=h.bolge;
    oda.dataset.tur=String(tur=h.durakNo);
    yenile(h.bolge==='sec'||h.bolge==='sur'||h.bolge==='alkis');
  }
  /** Çocuğun vuruşuna trendeki arkadaşların aynı hızda kattığı sesler. */
  function trenCal(liste:Ses[]){
    for(const {calgi:ad,ses,guc,bekle} of liste){
      if(ad==='inek')sesler.efekt('cow',guc*1.9,bekle,860,.7);
      else sesler.cal(ad,ses,guc,bekle);
    }
  }
  function trenHaber(ad:Haber){
    oda.dataset.tepki=ad;
    if(ad==='inek')sesler.efekt('cow',1.4,0,1500,.45);
    else if(ad==='kay')sesler.cal('davul',2,.35);
    else if(ad!=='puf'){
      if(ad==='kaydi')sesler.cal('davul',0,.9);
      void sesler.anlat('tren-'+ad);
    }
  }
  function trenVur(h:CanliTren,no:0|1){
    const an=simdi();
    if(durak>=0||tren!==h)return;
    sesler.ac();
    const liste=h.vur(no,an);
    if(!liste)return;
    sesler.cal('can',no,.95);
    if(liste.length)sesler.puf();
    trenCal(liste);
    sonDokunus=sonVurus=an;
  }
  /** Çan: dokununca çalar, tutup sallayınca her dönüşte bir kez daha. */
  function canKur(h:CanliTren,no:0|1){
    const b=dugme(hedefler,canAdi[no],'');
    b.dataset.ses=String(no);
    Object.assign(b.style,ekran.kutu(canYerleri[no]-162-(no?0:90),772,414,360));
    let id:number|undefined,uc=0,yon=0;
    b.onpointerdown=e=>{
      e.preventDefault();
      if(id===undefined){id=e.pointerId;b.setPointerCapture(id);uc=e.clientX;yon=0;}
      trenVur(h,no);
    };
    b.onpointermove=e=>{
      if(id!==e.pointerId)return;
      const fark=e.clientX-uc,y=Math.sign(fark);
      if(y===yon&&y){uc=e.clientX;return;}
      if(Math.abs(fark)<16)return;
      if(yon)trenVur(h,no);
      yon=y;uc=e.clientX;
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(id===e.pointerId)id=undefined;};
    b.onclick=e=>{if(!e.detail)trenVur(h,no);};
  }
  function trenBindir(h:CanliTren,d:Dost){
    if(durak>=0||tren!==h)return;
    sesler.ac();
    if(!h.bindir(d,simdi()))return;
    sesler.sus();
    for(const bekle of [0,170])
      if(d==='bas')sesler.cal('davul',bekle?1:0,.9,bekle);
      else sesler.cal(d,bekle?1:0,.9,bekle);
    oda.dataset.tepki='bindi';
  }
  function heykeliGuncelle(h:Heykel){
    if(h.bolge==='tamam'){bitir('heykel');return;}
    oda.dataset.bolge=h.bolge;
    oda.dataset.tur=String(tur=h.tur);
    heykelSozu=undefined;
    mesaj({yuru:'Darbukaya vur. Bulut yürüsün.',zipla:'Ksilofonu çal. Bulut çana zıplasın.',don:'Flüte basılı tut. Bulut dönsün.',
      sersem:'Bulut duramıyor. Zile vur.',heykel:'Bulut heykel oldu. Hiç ses çıkarma.',dans:'Şimdi heykelleri sen yap. Oynat, sonra zile vur.'}[h.bolge]);
    // Önce olan görülsün, söz az sonra gelsin. Zıpzıp konuşurken çalmak serbest.
    if(h.bolge==='sersem'){void sesler.anlat('heykel-dondum');heykelSozu={ad:'heykel-zil',an:simdi()+1950};}
    else heykelSozu={ad:'heykel-'+{yuru:'darbuka',zipla:'ksilofon',don:'flut',heykel:'sus',dans:'dans'}[h.bolge],an:simdi()+(h.bolge==='heykel'?250:420)};
    // Parmağın altındaki çalgı değişmesin diye hedefler yeniden kurulmaz.
    yenile(false);
  }
  /** Sırası gelen söz. Aynı ipucu iki kez söylenmez. */
  let heykelSozu:{ad:string;an:number}|undefined;
  let heykelSoylenen='';
  let ayniSoz=eskiden;
  function heykelKonus(h:Heykel,an:number){
    if(heykelSozu&&an>=heykelSozu.an){
      const {ad}=heykelSozu;heykelSozu=undefined;heykelSoylenen=ad;
      void sesler.anlat(ad);
    }
    if(h.bolge==='zipla'&&h.isabetsiz>=2&&heykelSoylenen==='heykel-ksilofon'){heykelSoylenen='heykel-ince';void sesler.anlat('heykel-ince');}
  }
  function heykelVur(h:Heykel,n:number,an:number){
    const once=h.bolge;
    const yanit=h.vur(n,an);
    if(yanit==='yok')return;
    oda.dataset.tepki=yanit;
    if(n===ZIL)sesler.cal('davul',2);
    else if(n===DARBUKA)sesler.cal('darbuka',h.adim.ayak);
    else sesler.cal('ksilofon',n);
    if(yanit==='dondu'||yanit==='ayni'){sesiKes?.();sesiKes=undefined;}
    if(yanit==='ayni'&&an-ayniSoz>6000){ayniSoz=an;heykelSozu={ad:'heykel-ayni',an:an+500};}
    if(yanit==='gidik'){sesler.sus();heykelSozu=undefined;sesler.kikir(h.gidik%2);}
    sonVurus=an;
    if(once!==h.bolge)heykeliGuncelle(h);
  }
  oda.addEventListener('pointerdown',e=>{
    if(!heykel||durak>=0||(e.target as HTMLElement).closest('button'))return;
    const {x,y}=nokta(e.clientX,e.clientY);
    if(!heykel.dokun(x,y,heykelTaban,simdi()))return;
    sesler.ac();
    if(!sesler.anlatan)sesler.kikir(kikirNo++%2);
  });
  let kikirNo=0;
  function heykelUfle(id:number){
    const h=heykel;
    if(durak>=0||!h||!h.ufle(simdi()))return false;
    sonDokunus=sonVurus=simdi();
    sesler.ac();sesiKes?.();
    parmak=id;
    sesiKes=sesler.flut(4,h.tutuyor?4200:420,0,1,enKisaNefes);
    if(h.bolge==='heykel'){sesler.sus();heykelSozu=undefined;sesler.kikir(h.gidik%2);}
    return true;
  }
  function heykelUfleBitir(id?:number,iptal=false){
    if(!heykel||id!==parmak&&!iptal)return;
    sesiKes?.();sesiKes=undefined;parmak=undefined;
    heykel.birak(simdi());
  }
  // Serbest çalarken her çalgı kendi son sekiz dokunuşunu hatırlar.
  // Defterdeki besteye yazılmaz, dinleme de yeni vuruş sayılmaz.
  type Iz={n:number;an:number;yer?:DavulTemasi;rulo?:{an:number;guc:number}[]};
  const izler:Record<Calgi,Iz[]>={ksilofon:[],davul:[]};
  let oynayan:{sira:number;zaman:number;altVurus:number;rulo?:{bas:number;son:number}}|undefined;
  let serit:HTMLButtonElement|undefined;
  function yankiyiKes(){
    if(oynayan)sesler.dur();
    oynayan=undefined;
    serit=undefined;
  }
  function iziGoster(){
    if(!serit)return;
    const dizi=izler[calgi];
    serit.hidden=!dizi.length;
    serit.setAttribute('aria-label',muzikMetni(oynayan?'Dinlemeyi durdur':'Son çaldığımı dinle'));
    serit.classList.toggle('dinliyor',!!oynayan);
    serit.innerHTML=resim('teyp')+'<span>'+dizi.map(({n})=>calgi==='davul'?
      '<i>'+resim(davullar[n])+'</i>':'<i style="background:'+renk[n]+';height:'+(100-n*7)+'%"></i>').join('')+'</span>';
    // Sesi kapatma veya ekran boyutu değişiminde şerit yeniden kurulabilir.
    if(oynayan){
      const kadar=oynayan.sira+Number(oynayan.altVurus>0);
      serit.querySelectorAll('i').forEach((not,i)=>not.classList.toggle('duyuldu',i<kadar));
    }
  }
  function izle(an:number){
    if(!oynayan||!serit)return;
    const dizi=izler[calgi];
    while(an>=oynayan.zaman){
      const i=oynayan.sira,v=dizi[i];
      if(!v){oynayan=undefined;iziGoster();break;}
      const alt=oynayan.altVurus;
      const ek=v.rulo?.[alt-1];
      // Trampetin kayıtlı ara vuruşları da canlı çalmadaki sağ-sol pozları kullanır.
      if(!ek){
        const son=v.rulo?.at(-1);
        oynayan.rulo=son?{bas:oynayan.zaman,son:oynayan.zaman+son.an-v.an+130}:undefined;
      }
      const ara=i&&!ek?v.an-dizi[i-1].an:Infinity;
      ikili=calgi==='davul'&&ara<=75&&v.n!==sonSes?sonSes+v.n:undefined;
      if(v.yer)temaslar[v.n]={...v.yer,an};
      sesler.cal(calgi,v.n,ek?.guc??1,0,false,!ek&&!!v.yer?.kenar);
      notalar[v.n]=sonVurus=sonDokunus=an;sonSes=v.n;
      const notalarim=serit.querySelectorAll('i');
      notalarim[i].classList.add('duyuldu');
      notalarim[i].animate([{transform:'translateY(-26%) scale(1.18)'},{transform:'none'}],{duration:300});
      const sonraki=v.rulo?.[alt];
      const simdiki=ek?.an??v.an;
      if(sonraki){
        oynayan.altVurus++;
        oynayan.zaman+=sonraki.an-simdiki;
        continue;
      }
      oynayan.altVurus=0;
      const gelecek=dizi[++oynayan.sira];
      // İki elle çalınan akoru koru, yalnızca uzun sessizlikleri kısalt.
      oynayan.zaman+=gelecek?Math.min(1300,gelecek.an-simdiki):650;
    }
  }
  function vur(n:number,an=simdi(),parmakNo?:number,yer?:DavulTemasi){
    if(kisim==='oda'||kisim==='dinle'||durak>=0)return;
    const kenar=yer?.kenar===true;
    sonDokunus=an;
    if(kaset){
      const once=kaset.bolge;
      if(kaset.oyna(n,an,parmakNo,kenar)){
        if(yer)temaslar[n]={...yer,an};
        if(once==='eslik'&&kaset.bolge==='dinle')sesler.dur();
        sesler.sus();
        if(n===14&&kaset.tutuyor)nefesiDurdur=sesler.flut(2,nefesSiniri,0,1,nefesEnAz);
        else kayitSesi(n,0,undefined,kenar);
        sonVurus=an;
      }
      if(once!==kaset.bolge)kasetGuncelle(kaset);
      return;
    }
    if(heykel)return heykelVur(heykel,n,an);
    if(tren){if(n<2)trenVur(tren,n as 0|1);return;}
    if(pas){
      const once=pas.bolge;
      const cevap=pas.vur(n,an);
      if(cevap==='dinle')return;
      oda.dataset.tepki=cevap;
      if(yer)temaslar[n]={...yer,an};
      sesler.sus();sesler.cal('davul',n,cevap==='erken'?.48:1,0,false,kenar);
      notalar[n]=sonVurus=an;sonSes=n;
      yanlis=cevap==='farkli'?an:eskiden;
      if(once!==pas.bolge)pasMesaji(pas);
      return;
    }
    if(kisim==='yanki')return;
    // Kayıtta iki çalgı varsa biri çocuğa, diğeri Mino'ya. Aynı anda
    // iki parmağıyla dokunursa ikinci ses bir sonraki vuruşu tüketmez.
    if(anaProva&&kisim==='sende'&&eslenen===n&&an-sonVurus<=75)return;
    eslenen=-1;
    if(kisim==='defter')araKes();
    if(kisim==='serbest'){
      if(oynayan){sesler.dur();oynayan=undefined;}
      const iz=izler[calgi];
      if(iz.length===8)iz.shift();
      iz.push({n,an,yer});iziGoster();
    }
    if(yer)temaslar[n]={...yer,an};
    sesler.cal(calgi,n,1,0,false,kenar);
    ikili=calgi==='davul'&&kaydirma.size>1&&sonSes!==n&&an-sonVurus<=75&&
      ['serbest','defter','soru','konser'].includes(kisim)?sonSes+n:undefined;
    notalar[n]=sonVurus=an;sonSes=n;
    if(kisim==='defter')return yaz(n,an,kenar);
    if(kisim==='sarki'){
      const v=sarkiHedef(an-giris);
      if(v&&v.ses===n&&v.kalan<460){
        seslendirilen.add(v.i+v.tur*nakarat.length);
        alkis=an;
      }
      return;
    }
    if(kisim==='soru'){
      if(ikiBaget(soru.at(-1),n,an-soruSon,kaydirma.size,kenar)){gostergeYenile();return;}
      if(an-soruSon<145||soru.length===soruAdedi)return;
      ekle(soru,n,an-soruSon,kenar);soruSon=an;
      gostergeYenile();
      return;
    }
    if(kisim==='serbest'){
      dogaclama++;
      // Üç rengi de kullanan çocuk bir cümle kurduğunda grup vuruşu
      // bölmeden alkışlar. Yeni vuruş baget dönüşünden önce gelir.
      if(calgi==='davul'){
        if(an-soloSon>1700)soloDizisi.length=0;
        soloSon=an;
        if(soloDizisi.length===6)soloDizisi.shift();
        soloDizisi.push(n);
        if(soloDizisi.length===6&&new Set(soloDizisi).size===3){
          alkis=an;soloDizisi.length=0;
        }
      }
      if(dogaclama>=3&&an-giris>2800)bar.querySelector('.borazan')?.classList.add('vurgu');
      return;
    }
    if(kisim==='kukla'){
      if(an-kuklaDans<1340)return;
      const dogru=(n<4)===(kukla()==='fil');
      if(dogru){
        olaylar=[];kuklaDans=an;alkisla(an);yanlis=eskiden;
      }else yanlis=an;
      return;
    }
    if(kisim==='konser'){
      const k=konserHedef(an);
      // Konserin ilk ölçüsünde önerilen çalgıya eşlik et. Sonraki
      // tekrarda aynı zamanda kendi sesini eklemek de geçerli.
      const pay=tempo[yas].adim*(yas==='2-3'?.88:tekrar>0?.86:.65);
      const eslesti=k.ses===n||k.ikinci===n;
      if(k.indis!==sonKatilim&&Math.abs(k.kalan)<pay&&an>=konserBas&&(tekrar>0||eslesti||yas==='2-3')){
        sonKatilim=k.indis;konserNo++;alkis=an;
      }else if(!eslesti&&k.indis!==sonKatilim&&Math.abs(k.kalan)<pay){
        yanlis=an;
      }
      return;
    }
    if(kisim!=='sende')return;
    const v=taklit.dizi[taklit.sira];
    const birlikte=anaProva&&v?.ikinci!==undefined&&(n===v.ses||n===v.ikinci);
    const tepki=taklit.vur(birlikte?v.ses:n,an);
    oda.dataset.tepki=tepki;
    if(tepki==='farkli'){
      yanlis=an;sonDeneme=an;
      if(an-sonHatirlatma>5100){sonHatirlatma=an;void sesler.anlat('ritim_yeniden');}
    }else if(tepki==='acele'){
      sonDeneme=an;mesaj('Biraz bekle');
    }else{
      yanlis=eskiden;
      if(birlikte&&v.ikinci!==undefined){
        eslenen=v.ses===n?v.ikinci:v.ses;
        sesler.cal(calgi,eslenen,1,0,false,v.ses===eslenen?v.kenar:v.ikinciKenar);notalar[eslenen]=an;ikili=n+eslenen;
      }
      if(taklit.bitti)basardi(an);
    }
  }
  function konserHedef(an:number) {
    const adim=tempo[yas].adim;
    return eslikHedefi(an-konserBas,adim,konser);
  }
  function isaret(an:number):[number,number] {
    if(pas){
      if((pas.bolge==='birlikte'||pas.bolge==='bekle')&&pas.kalan>=0&&pas.gorunsun&&pas.hedef-an<pas.adim*.87)
        return [pas.dizi[pas.kalan],pas.hedef-an];
      return [-1,0];
    }
    if(trampet&&trampet.son>=4)return [2,trampet.bas-an];
    if(kisim==='serbest'&&calgi==='davul'&&an-sonDokunus>2900&&!dogaclama)
      return [1,giris-an];
    if(nefes)return [-1,0];
    if(tren)return [-1,0];
    if(heykel)return [-1,0];
    if(kisim==='sarki'){
      const v=sarkiHedef(an-giris);
      if(v&&!seslendirilen.has(v.i+v.tur*nakarat.length))return [v.ses,v.kalan];
    }
    if(kisim==='sende'){
      if(taklit.dinleniyor(an))return [-1,0];
      const kalan=taklit.son>=0?taklit.hedef-an:giris-an;
      const gostermek=yas==='2-3'||tur===0||taklit.yardim||an-sonDeneme<2300||an-sonDokunus>=2400||
        calgi==='davul'&&(taklit.sira>0||tur===0);
      if(gostermek)return [taklit.beklenen,kalan];
    }
    if(kisim==='soru'&&an-sonDokunus>2700)return [Math.floor((an-sonDokunus)/950)%3,giris-an];
    if(kisim==='kukla'&&an-kuklaDans>1340&&an-giris>1500){
      const n=kukla()==='fil'?0:7;
      return [n,giris-an];
    }
    if(kisim==='konser'){
      const k=konserHedef(an);
      if(k.indis!==sonKatilim&&an>=konserBas)return [k.ses,k.kalan];
    }
    return [-1,0];
  }
  function ilerlet(an:number) {
    if(pas){
      const h=pas,once=h.bolge;
      const poz=h.ilerlet(an,(n,ms,ince)=>sesler.cal(ince?'ksilofon':'davul',n,ince?.28:.89,ms));
      if(once!==h.bolge)pasMesaji(h);
      if(poz&&poz.fark>=0)notalar[poz.ses]=an-poz.fark;
      return poz;
    }
    if(topluluk){
      const h=topluluk,once=h.bolge;
      h.sahnede(an,toplulukCal);
      if(h.bolge==='bitti')bitir('sahne');
      else if(once!==h.bolge){toplulukMesaji(h);yenile();}
      return;
    }
    if(kaset){
      const h=kaset,once=h.bolge,onceTutuyordu=h.tutuyor;
      if(h.ilerlet(an,kayitSesi))bitir('kayit');
      else if(h.bolge!==once){
        if(onceTutuyordu&&!h.tutuyor){nefesiDurdur?.();nefesiDurdur=undefined;}
        if(once==='eslik'&&!h.dongu)sesler.dur();
        kasetGuncelle(h);
      }
      return;
    }
    if(tiyatro){
      const h=tiyatro,once=h.bolge;
      h.ilerlet(an,tiniCal,ad=>void sesler.anlat(ad));
      if(h.nefesSur(an))eslikEt(h,'flut',flutNotasi(h));
      else if(h.bolge!==once)perdeGuncelle(h);
      return;
    }
    if(nefes){
      const h=nefes,once=h.bolge;
      h.ilerlet(an,(no,ms,ileri)=>{
        sesler.flut(no,ms,ileri);sonVurus=an+ileri;
      });
      if(h.aktif&&an-h.dokun>2000&&h.sis<h.dokun)h.sis=an;
      if(h.bolge!==once)nefesGuncelle(h);
      return;
    }
    if(tren){
      const h=tren,once=h.bolge;
      h.ilerlet(an,trenHaber,liste=>{sesler.puf();trenCal(liste);});
      if(h.bolge!==once)trenGuncelle(h);
      return;
    }
    if(heykel){
      const h=heykel;
      const once=h.bolge;
      h.ilerlet(an,no=>sesler.cal('can',no,1.1),()=>{sesiKes?.();sesiKes=undefined;parmak=undefined;sesler.kikir(0);});
      heykelKonus(h,an);
      if(h.bolge!==once)heykeliGuncelle(h);
      return;
    }
    if(trampet){
      const r=ruloAni(an-trampet.bas);
      if(r&&r.sira!==trampet.son){
        trampet.son=r.sira;oda.dataset.rulo=String(r.sira);
        sonDokunus=an;notalar[1]=an-r.gecikme;
        const guc=Math.min(.89,.43+r.sira*.034)*(r.sira%4?.81:1);
        sesler.cal('davul',1,guc);
        const son=izler.davul.at(-1);
        if(son?.n===1)(son.rulo??=[]).push({an,guc});
      }
      if(!r&&trampet.son>=0)birak();
    }
    if(kisim==='serbest')izle(an);
    if(kisim==='kukla'&&kuklaDans>0&&an-kuklaDans>=1340){
      kuklaNo++;
      if(kuklaNo>=tempo[yas].kukla)dinlet();
      else kuklayaGec();
    }
    if(kisim==='dinle'&&an>=bekleSon){
      degistir('sende');mesaj('Sıra sende');
      void sesler.anlat('ritim_sende');
    }
    if(kisim==='sende'&&an>=sonrakiRitimIpucu&&an-sonDokunus>=5000&&an-sonHatirlatma>=13500){
      sonrakiRitimIpucu=an+105_000;
      sonHatirlatma=an;void sesler.anlat('mino_ritim_ipucu');
    }
    if(kisim==='bravo'&&an>=bekleSon){
      if(++tur<ornekler.length)dinlet();
      else if(anaProva)besteyiBitir(true);
      else if(calgi==='davul')soruyaGec();
      else sarkiyaGec();
    }
    if(kisim==='soru'&&soru.length===soruAdedi&&an-soruSon>=80)cevapVer();
    if(kisim==='yanki'&&an>=bekleSon)bitir();
    if(kisim==='konser'){
      if(an>=sonrakiTur-520)olcu(sonrakiTur);
      tekrar=Math.floor((an-konserBas)/konserSuresi);
      if(tekrar>=1&&konserNo>=4&&(an-sonVurus>240||tekrar>1)){
        if(calgi==='ksilofon')sarkiyaGec();else bitir();
      }
    }
    if(kisim==='sarki')sarkiyiIzle(an-giris);
    if(kisim==='defter'&&caliniyor&&an>=sonrakiTur-290){
      for(const v of ezgi())olaylar.push({...v,calgi,an:v.an+sonrakiTur,guc:.78});
      sonrakiTur+=donguSuresi(ezgi());
    }
    if(perdeAcik())perde=Math.min(5,Math.max(perde,Math.floor((an-giris)/96)));
    let ornek:Sahne['ornek'];
    for(const v of olaylar){
      const fark=an-v.an;
      if(fark< -hazirlikMs)continue;
      if(!v.hazir&&fark>=-120){
        v.hazir=true;
        if(fark<180){
          sesler.cal(v.calgi,v.ses,v.guc??1,-fark,v.eslik,v.kenar);
          if(v.ikinci!==undefined)sesler.cal(v.calgi,v.ikinci,v.guc??1,-fark,v.eslik,v.ikinciKenar);
        }
      }
      if(v.eslik)continue;
      if(fark>=0&&!v.goster){
        v.goster=true;
        notalar[v.ses]=v.an;
        if(v.ikinci!==undefined)notalar[v.ikinci]=v.an;
      }
      if(fark>=-hazirlikMs&&fark<bitisMs&&(!ornek||Math.abs(fark)<Math.abs(ornek.fark)))ornek={ses:v.ses,fark,ikinci:v.ikinci};
    }
    if(olaylar.length&&an-olaylar[0].an>bitisMs)olaylar=olaylar.filter(v=>an-v.an<=bitisMs);
    return ornek;
  }


  let yuva:ReturnType<typeof yuvaAc>|undefined;
  function yuvaya(){
    if(yuva||oda.hasAttribute('aria-busy'))return;
    iptal();sesler.dur();
    bar.inert=hedefler.inert=true;
    oda.dataset.durum='yuva';
    yuva=yuvaAc(oda,yas,sesler,()=>{
      yuva=undefined;
      bar.inert=hedefler.inert=false;
      odaya();
      donguyuCiz();
    });
    cancelAnimationFrame(cizimNo);
  }
  function geri(){
    if(yuva){yuva.kapat();return;}
    if(oda.hasAttribute('aria-busy')){
      iptal(acikProva);
      return;
    }
    // Dansını istediği an bitirir: heykeli varsa geri oku yıldızını da verir.
    if(heykel?.bitir())heykeliGuncelle(heykel);
    else if(anaProva)besteyiBitir(false);
    else if(pas){sifirla();tur=dogaclama=0;degistir('serbest');mesaj(muzikAdlari.davul);}
    else if(kisim==='oda'){sonSecim++;sesler.dur();anaMenuyeDon();}
    else if(kisim==='defter')defterdenDon();
    else if(topluluk?.kaset?.defter)ac(topluluk.kaset.defter,'sayfa');
    else odaya();
  }
  function dugme(kok:HTMLElement,ad:string,icerik:string,eylem?:()=>void,sinif=''){
    const b=document.createElement('button');
    b.className=sinif;
    b.setAttribute('aria-label',muzikMetni(ad));
    b.innerHTML=icerik;
    if(eylem){
      // Boyut değişirken yeni düğme tam parmağın altında kalabilir.
      // Yeni hedef, önceki hedefte başlamış bir dokunuşu kabul etmez.
      // Klavye ve erişilebilirlik etkinleştirmesi pointer gerektirmez.
      const basanlar=new Set<number>();
      b.addEventListener('pointerdown',e=>{basanlar.add(e.pointerId);});
      b.addEventListener('pointercancel',e=>{basanlar.delete(e.pointerId);});
      b.addEventListener('click',e=>{
        // Hızlı çift basışta ilk tıklama ikinci dokunuştan sonra gelir; bu yüzden basılan bütün parmaklar tutulur.
        if(e.detail>0&&(!basanlar.size||e instanceof PointerEvent&&e.pointerId>0&&!basanlar.has(e.pointerId)))return;
        basanlar.clear();
        sesler.ac();eylem();
      });
    }
    kok.append(b);return b;
  }
  function grup(ad:string){
    const g=document.createElement('div');g.className=ad;bar.append(g);return g;
  }
  const resim=(ad:string)=>'<img draggable="false" alt="" src="'+resimYolu(ad)+'">';
  function yuzey(no:number,e:PointerEvent){
    if(kaset&&no>=8&&no<=10){
      const {x,y}=nokta(e.clientX,e.clientY);
      const t=ekran.kayitSirasi.tuslar[no-8], [en,boy,k]=davulBoylari[no-8];
      return davulTemasi(x,y,t.x,t.y-boy*k,en*k,boy*k);
    }
    if(!kaset&&!heykel&&calgi==='davul'&&takim[no]){
      const {x,y}=nokta(e.clientX,e.clientY),[cx,ust,en,boy]=takim[no];
      return davulTemasi(x,y,cx,ust,en,boy);
    }
  }
  // Telefonda çubuklar dar. Parlayan çubuğun hemen kenarına basan parmak da onu çalar.
  function yakinCubuk(no:number,x:number){
    const b=taklit?.beklenen;
    if(kisim!=='sende'||calgi!=='ksilofon'||b===undefined||Math.abs(b-no)!==1)return no;
    return Math.abs(nokta(x,0).x-xler[b])<72?b:no;
  }
  function hedef(ad:string,konum:number[],eylem?:()=>void,no?:number,sinif=''){
    const b=dugme(hedefler,ad,'',eylem,sinif);
    const [x,y,en,boy]=konum;
    const ilk=ekran.nokta(18,18),son=ekran.nokta(oda.clientWidth-18,oda.clientHeight-18);
    const sol=Math.max(x,ilk.x),ust=Math.max(y,ilk.y);
    Object.assign(b.style,ekran.kutu(sol,ust,Math.max(0,Math.min(x+en,son.x)-sol),Math.max(0,Math.min(y+boy,son.y)-ust)));
    if(no===undefined)return b;
    b.dataset.ses=String(no);
    b.addEventListener('pointerdown',e=>{
      e.preventDefault();
      sesler.ac();
      b.setPointerCapture(e.pointerId);
      const calinan=yakinCubuk(no,e.clientX);
      kaydirma.set(e.pointerId,{no:calinan,adet:1});
      if(trampet)birak();
      if(kisim==='serbest'&&calgi==='davul'&&no===1&&kaydirma.size===1)
        trampet={id:e.pointerId,bas:simdi(),son:-1};
      vur(calinan,simdi(),e.pointerId,yuzey(calinan,e));
    });
    b.addEventListener('click',e=>{if(e.detail===0){sesler.ac();vur(no);}});
    b.addEventListener('pointermove',e=>{
      const surukle=kaydirma.get(e.pointerId);
      if(trampet&&trampet.id===e.pointerId&&trampet.son>=0){
        const cible=document.elementFromPoint(e.clientX,e.clientY) as HTMLElement|null;
        if(cible?.dataset.ses==='2'){
          const hazir=trampet.son>=4;
          birak();vur(2);
          if(hazir)alkisla(sonVurus);
        }
        return;
      }
      if(!surukle||calgi!=='ksilofon'&&!heykel)return;
      const alan=document.elementFromPoint(e.clientX,e.clientY) as HTMLElement|null;
      const yeni=Number(alan?.dataset.ses);
      if(!Number.isInteger(yeni)||yeni===surukle.no||heykel&&(alan?.dataset.ses===undefined||surukle.no>7||yeni>7))return;
      if(kaset?.piyano){
        if(surukle.no<piyanoIlk||yeni<piyanoIlk)return;
        if(surukle.no>=piyanoIlk+8||yeni>=piyanoIlk+8){
          vur(yeni);surukle.no=yeni;return;
        }
      }else if(kaset&&(surukle.no>=8||yeni>=8))return;
      const yon=Math.sign(yeni-surukle.no);
      for(let i=surukle.no+yon; i!==yeni+yon;i+=yon){
        vur(i);surukle.adet++;
      }
      surukle.no=yeni;
      if(surukle.adet>=6&&simdi()-alkis>1300&&kisim==='serbest')alkisla(simdi());
    });
    for(const tur of ['pointercancel','pointerup','lostpointercapture'] as const)
      b.addEventListener(tur,e=>{
        if(no===14)kayitNefesiniKes(e.pointerId,tur!=='pointerup');
        kaydirma.delete(e.pointerId);if(trampet?.id===e.pointerId)birak();
      });
  }
  function parmaklariBirak(){
    // Yakalanan düğme DOM'dan çıkınca pointerup artık ona dönmeyebilir.
    // Parmak durumu yerleşimin ömrünü aşmasın.
    if(topluluk){topluluk.surukle=undefined;topluluk.birak();}
    kaset?.sarmaBitir(simdi(),true);
    kaydirma.clear();birak();
  }
  function makaraKur(h:Kaset){
    const b=dugme(hedefler,'Kaseti istediğin notaya sar','',undefined,'makara');
    b.setAttribute('role','slider');b.setAttribute('aria-valuemin','1');
    b.setAttribute('aria-valuemax',String(Math.max(1,h.parca.length)));
    b.setAttribute('aria-valuenow','1');
    b.hidden=b.disabled=!h.sarilabilir;
    Object.assign(b.style,ekran.kutu(bant.x-32,459,bant.en+64,179));
    const oran=(e:PointerEvent)=>(nokta(e.clientX,e.clientY).x-bant.x)/bant.en;
    const sar=(e:PointerEvent)=>{
      if(h.sarma?.id===e.pointerId)h.sar(e.pointerId,oran(e),simdi());
    };
    const birak=(e:PointerEvent)=>{
      if(h.sarma?.id!==e.pointerId||h!==kaset)return;
      sar(e);h.sarmaBitir(simdi(),e.type!=='pointerup');
      kasetGuncelle(h);
    };
    b.onpointerdown=e=>{
      if(durak>=0||h!==kaset||h.sarma||!h.sar(e.pointerId,oran(e),simdi()))return;
      e.preventDefault();b.setPointerCapture(e.pointerId);sesler.ac();sesler.dur();
    };
    b.onpointermove=sar;
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=birak;
    b.onkeydown=e=>{
      if(h!==kaset||durak>=0||h.sarma||!h.sarilabilir)return;
      const son=h.parca.length-1;
      const i=Math.max(0,h.gorunen-1);
      const sira=e.key==='ArrowLeft'?Math.max(0,i-1):e.key==='ArrowRight'?Math.min(son,i+1):
        e.key==='Home'?0:e.key==='End'?son:-1;
      if(sira<0)return;
      e.preventDefault();
      if(!h.sar(-1,h.parca[sira].an/h.bantSuresi,simdi()))return;
      sesler.ac();sesler.dur();h.sarmaBitir(simdi(),false);kasetGuncelle(h);
    };
  }
  function arkadasDinle(h:Topluluk,i:number){
    const {kim,ad,x,y}=yerler[i];
    const b=dugme(hedefler,kim,'',undefined,'parti');
    const r=i<3?192:130;
    // Zıpzıp'ın sağ üstünde şefin tempo işareti yer alır.
    Object.assign(b.style,ekran.kutu(x-r,y-286,2*r-(i===6?40:0),313));
    b.dataset.kim=kim;
    b.setAttribute('aria-pressed',String(!h.susan.has(i)));
    b.setAttribute('aria-description',muzikMetni('Dokunarak ekle veya sustur. Tek başına dinlemek için basılı tut.'));
    b.dataset.canli='yok';
    b.innerHTML=simgeResmi(oynatResmi);
    const degis=()=>{
      if(durak>=0||h!==topluluk||h.tutulan)return;
      h.sustur(i,simdi());
      if(h.susan.has(i))sesler.partiyiKes(i);
      b.setAttribute('aria-pressed',String(!h.susan.has(i)));
      if(!h.kendi&&!h.susan.has(i))toplulukCal(ad,0,0);
    };
    const bas=(id:number)=>{
      if(durak>=0||h!==topluluk||!h.tut(i,id,simdi()))return false;
      sesler.ac();return true;
    };
    const son=(id:number,iptal=false)=>{
      const t=h.tutulan;
      if(!t||t.id!==id||t.i!==i)return;
      const kisa=simdi()-t.an<dinlemeEsigi;
      h.birak();
      if(kisa&&!iptal)degis();
    };
    b.onpointerdown=e=>{
      if(e.button===0&&bas(e.pointerId))b.setPointerCapture(e.pointerId);
    };
    b.onpointermove=e=>{
      if(h.tutulan?.id!==e.pointerId||h.tutulan.i!==i)return;
      const r=b.getBoundingClientRect();
      if(e.clientX<r.left-10||e.clientX>r.right+10||e.clientY<r.top-10||e.clientY>r.bottom+10)son(e.pointerId,true);
    };
    b.onpointerup=e=>son(e.pointerId);
    b.onpointercancel=b.onlostpointercapture=e=>son(e.pointerId,true);
    b.oncontextmenu=e=>e.preventDefault();
    b.onkeydown=e=>{if(e.key===' '){e.preventDefault();if(!e.repeat)bas(-1);}};
    b.onkeyup=e=>{if(e.key===' '){e.preventDefault();son(-1);}};
    b.onblur=()=>son(-1,true);
    b.onclick=e=>{if(!e.detail){sesler.ac();degis();}};
  }
  let odaBasili:OdaYeri|undefined;
  const azHareket=matchMedia('(prefers-reduced-motion: reduce)');
  function yerlestir(){
    parmaklariBirak();
    ekran.yaklas(heykel?'heykel':kaset?kaset.piyano?'piyano':'kayit':
      calgi==='ksilofon'&&!topluluk&&!tren&&!tiyatro&&['dinle','sende','bravo','sarki','serbest'].includes(kisim)?'ksilofon':undefined);
    hedefler.replaceChildren();
    if(kisim==='oda'){
      // Hat, büyüme ve pozlar sahnede çizilir (cizim.ts oda); düğme yalnız dokunulan yerdir.
      odaBasili=undefined;
      const odaHedef=(ad:string,yer:OdaYeri,eylem:()=>void)=>{
        const b=hedef(ad,[...odaKutulari[yer]],eylem,undefined,'oda-hedef');
        if(!b)return;
        const birak=()=>{if(odaBasili===yer)odaBasili=undefined;};
        b.addEventListener('pointerdown',()=>{odaBasili=yer;});
        b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))odaBasili=yer;});
        for(const olay of ['pointerup','pointercancel','pointerleave','blur'])b.addEventListener(olay,birak);
      };
      odaHedef(muzikAdlari.ksilofon,'ksilofon',()=>ac('ksilofon'));
      odaHedef(muzikAdlari.heykel,'heykel',()=>ac('heykel'));
      odaHedef(muzikAdlari.davul,'davul',()=>ac('davul'));
      odaHedef(muzikAdlari.canlar,'canlar',()=>ac('canlar'));
      odaHedef(muzikAdlari.flut,'flut',()=>ac('flut'));
      odaHedef(muzikAdlari.perde,'perde',()=>ac('perde'));
      odaHedef('Piyano','piyano',()=>ac('kayit','piyano'));
      odaHedef(muzikAdlari.kayit,'kayit',()=>ac('kayit'));
      odaHedef(muzikAdlari.sahne,'pano',()=>ac('sahne'));
    }else if(topluluk){
      const h=topluluk;
      if(h.bolge==='alkis'||h.bolge==='bitti')return;
      if(h.serbest){
        yerler.forEach((_,i)=>arkadasDinle(h,i));
        // Yalnız serbest yönetimde. Tef ve her çalgı kendi alanında kalır.
        const sun=()=>{
          sef.setAttribute('aria-label',muzikMetni(h.hiz===1?'Ceren Öğretmen ile yavaşlat':
            h.hiz<1?'Ceren Öğretmen ile hızlandır':'İlk hıza dön'));
          const adet=h.hiz===1?2:h.hiz<1?1:3;
          sef.dataset.hiz=String(h.hiz);
          sef.innerHTML='<span aria-hidden="true">'+ISARET.oynat.repeat(adet)+'</span>';
        };
        const sef=dugme(hedefler,'Ceren Öğretmen ile yavaşlat','',()=>{
          if(durak<0&&h===topluluk&&h.tempoDegistir(simdi()))sun();
        },'sef');
        Object.assign(sef.style,ekran.kutu(1536,202,236,367));
        sun();
      }
      if(h.bolge==='birlikte'||h.serbest){
        const el=dugme(hedefler,'Tef','');
        Object.assign(el.style,ekran.kutu(862,748,324,304));
        el.onpointerdown=e=>{e.preventDefault();tefeVur(h);};
        el.onclick=e=>{if(!e.detail)tefeVur(h);};
        return;
      }
      for(const [i,{ad,x,y}] of yerler.entries()){
        const r=i<3?196:138;
        hedef(orkestraAdlari[ad],[x-r,y-266,r*2,300],()=>yerlestirCalgi(h,i));
      }
      const kisi=dugme(hedefler,yerler[h.siradaki].kim,'');
      Object.assign(kisi.style,ekran.kutu(886,762,276,285));
      kisi.onpointerdown=e=>{
        if(h.surukle||durak>=0)return;
        sesler.ac();e.preventDefault();kisi.setPointerCapture(e.pointerId);
        const {x,y}=nokta(e.clientX,e.clientY);
        h.surukle={id:e.pointerId,x,y:y+99};
      };
      kisi.onpointermove=e=>{
        if(!h.surukle||h.surukle.id!==e.pointerId)return;
        const {x,y}=nokta(e.clientX,e.clientY);
        h.surukle.x=Math.max(335,Math.min(1710,x));
        h.surukle.y=Math.max(381,Math.min(1035,y+99));
      };
      kisi.onpointerup=e=>{
        if(h.surukle?.id!==e.pointerId)return;
        h.surukle=undefined;
        const {x,y}=nokta(e.clientX,e.clientY);
        const i=h.siradaki,t=yerler[i];
        // Sürüklemeyi bilmeyen çocuk yalnız dokunsa da arkadaşı yerine gider.
        if(Math.abs(x-1024)<40&&y>740||Math.abs(t.x-x)<(i<3?230:171)&&y>=t.y-298&&y<t.y+64)yerlestirCalgi(h,i);
        else toplulukCal(t.ad,0,0);
      };
      kisi.onpointercancel=kisi.onlostpointercapture=e=>{if(h.surukle?.id===e.pointerId)h.surukle=undefined;};
      kisi.onclick=e=>{if(!e.detail)yerlestirCalgi(h,h.siradaki);};
    }else if(kaset){
      if(kaset.piyano){
        piyanoTuslari.forEach((_,i)=>hedef(piyanoAdi[i],piyanoKutu(i,ekran.klavye),undefined,piyanoIlk+i));
        return;
      }
      // Üç düğme yan yana; telefonda her biri 44 pikselden dar kalmasın diye alanlar bitişik.
      teypler.forEach(({ad},i)=>hedef(ad,[[864,973,1081][i],272,[109,108,109][i],170],()=>kayitDugmesi(i)));
      makaraKur(kaset);
      // Üst sıradaki çalgıların alanı ksilofonun başladığı yerde biter.
      const {ksilo:k,taban,tuslar:kayitTuslari}=ekran.kayitSirasi;
      for(const t of kayitTuslari)hedef(t.ad,[t.x-t.en/2,t.y-t.boy,t.en,t.y<820?820-t.y+t.boy:t.boy+18],undefined,t.no);
      xler.forEach((x,i)=>{
        const l=i?(x+xler[i-1])/2:655;
        const r=i===7?1400:(x+xler[i+1])/2;
        hedef(calgiAdi[i],[ksiloOrta+(l-ksiloOrta)*k,taban-166*k,(r-l)*k,195*k],undefined,i);
      });
    }else if(tiyatro){
      const h=tiyatro;
      if(h.one(simdi())===1){h.hedefler.forEach(t=>perdeCalgisi(h,t));return;}
      // Perdeye dokununca içerideki bir daha çalar.
      const p=dugme(hedefler,'Bir daha dinle','',()=>{if(tiyatro===h&&h.bolge==='tahmin'&&durak<0){sesler.dur();h.dinle(simdi());perdeGuncelle(h);}});
      Object.assign(p.style,ekran.kutu(yer.orta-425,144,Math.min(850,yer.ip-138-(yer.orta-425)),540));
      const b=dugme(hedefler,'Halkayı aşağı çek','');
      Object.assign(b.style,ekran.kutu(yer.ip-110,yer.halka-340,232,440));
      // offsetHeight: basılı düğme küçülüp büyürken çekiş ölçüsü değişmesin.
      const y=(e:PointerEvent)=>e.clientY*440/b.offsetHeight;
      b.onpointerdown=e=>{
        e.preventDefault();sesler.ac();
        if(durak<0&&h.bas(y(e))){ipId=e.pointerId;b.setPointerCapture(ipId);}
      };
      b.onpointermove=e=>{if(ipId===e.pointerId)h.tasi(y(e));};
      b.onpointerup=e=>{if(ipId===e.pointerId){h.tasi(y(e));ipBirak(false);}};
      b.onlostpointercapture=b.onpointercancel=e=>{if(ipId===e.pointerId)ipBirak(true);};
      b.onclick=e=>{if(e.detail===0&&h.bas(0)){sesler.ac();ipBirak(false);}};
      const pay=h.liste.length===2?200:172;
      h.liste.forEach((a,i)=>{
        if(h.tip==='iki'&&h.bulunan[a]!==undefined)return;
        const tus=dugme(hedefler,tiniAdi[a],'');
        // Parmak kalkmadan ses çıksın.
        tus.onpointerdown=e=>{e.preventDefault();sesler.ac();tahmin(h,i);};
        tus.onclick=e=>{if(!e.detail){sesler.ac();tahmin(h,i);}};
        Object.assign(tus.style,ekran.kutu(h.x(i)-pay,735,2*pay,315));
      });
    }else if(nefes){
      const b=dugme(hedefler,'Blokflüt','');
      const [sol,en]=[400,1250];
      Object.assign(b.style,ekran.kutu(sol,735,en,335));
      // En yakın delik çalar. Parlayan deliğin biraz yanına basan küçük parmak da doğru sayılır.
      const delik=(x:number)=>{
        const r=b.getBoundingClientRect(),px=sol+(x-r.x)/r.width*en;
        const parlak=nefes?.parlayan(simdi())??-1;
        const ara=flutDelikleri[1]-flutDelikleri[0];
        if(parlak>=0&&Math.abs(px-flutDelikleri[parlak])<ara*.8)return parlak;
        return flutDelikleri.reduce((iyi,d,i)=>Math.abs(d-px)<Math.abs(flutDelikleri[iyi]-px)?i:iyi,0);
      };
      const siradaki=()=>nefes?.olcu[nefes.hedef]??0;
      b.onpointerdown=e=>{
        e.preventDefault();
        if(ufle(e.pointerId,delik(e.clientX)))b.setPointerCapture(e.pointerId);
      };
      b.onpointerup=e=>nefesBitir(e.pointerId);
      b.onpointercancel=b.onlostpointercapture=e=>nefesBitir(e.pointerId);
      b.onkeydown=e=>{
        if(e.key===' '||e.key==='Enter'){
          e.preventDefault();if(!e.repeat)ufle(-1,siradaki());
        }
      };
      b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')nefesBitir(-1);};
      b.onclick=e=>{
        if(e.detail!==0||!ufle(-2,siradaki()))return;
        const h=nefes;
        setTimeout(()=>{if(h===nefes)nefesBitir(-2);},enKisaNefes);
      };
    }else if(tren){
      const h=tren;
      if(h.bolge==='sec')for(const d of h.kalanlar){
        const b=dugme(hedefler,dostAdi[d],'');
        Object.assign(b.style,ekran.kutu(1400+h.bekleyen[d]-h.yer-172,680,344,366));
        b.onpointerdown=e=>{e.preventDefault();trenBindir(h,d);};
        b.onclick=e=>{if(!e.detail)trenBindir(h,d);};
      }else if(h.calinir){canKur(h,0);canKur(h,1);}
    }else if(heykel){
      const {y:onSira,ksilo:k,yerler:[davul,ksilo,flut,zil]}=ekran.onSira;
      hedef('Darbuka',[davul.x-160,onSira-460,320,500],undefined,DARBUKA);
      xler.forEach((_,i)=>{
        const orta=(a:number)=>ksilo.x+((xler[a]+xler[a+1])/2-ksiloOrta)*k;
        const l=i?orta(i-1):ksilo.x-344*k,r=i===7?ksilo.x+353*k:orta(i);
        hedef(calgiAdi[i],[l,onSira-199*k,r-l,267*k],undefined,i);
      });
      const b=dugme(hedefler,'Blokflüt','',undefined,'nefes');
      const alt=ekran.nokta(0,oda.clientHeight-18).y;
      Object.assign(b.style,ekran.kutu(flut.x-173,Math.min(onSira-150,alt-210),326,210));
      b.dataset.ses=String(FLUT);
      b.onpointerdown=e=>{
        e.preventDefault();
        if(heykelUfle(e.pointerId))b.setPointerCapture(e.pointerId);
      };
      b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>heykelUfleBitir(e.pointerId);
      b.onkeydown=e=>{
        if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)heykelUfle(-1);}
      };
      b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')heykelUfleBitir(-1);};
      hedef('Zil',[zil.x-116,onSira-225,232,285],undefined,ZIL);
    }else{
      if(calgi==='davul')takim.forEach(([x,y,w,h],i)=>{
        // İki derinin resimleri üst üste gelir. Aynı piksel iki ayrı ses üretmesin.
        const sinir=(takim[0][0]+takim[0][2]/2+takim[1][0]-takim[1][2]/2)/2;
        const sol=i===1?sinir+1:x-w/2,sag=i===0?sinir-1:x+w/2;
        hedef(adlar[i],[sol,y-42,sag-sol,h+82],undefined,i);
      });
      else xler.forEach((x,i)=>{
        const l=i?(x+xler[i-1])/2:655;
        const r=i===7?1400:(x+xler[i+1])/2;
        hedef(calgiAdi[i],[l,713,r-l,204],undefined,i);
      });
    }
  }
  let tuslarDizisi:HTMLButtonElement[]=[];
  let adimlar:HTMLElement[]=[];
  const esler=new Map<number,HTMLButtonElement>();
  function gostergeYenile(){
    bar.querySelector('.yazi')?.remove();
    gosterge();
  }
  function gosterge(){
    tuslarDizisi=[];adimlar=[];esler.clear();
    if(topluluk||kaset||tiyatro||kisim==='oda'||kisim==='serbest')return;
    const kutu=grup('yazi');
    const s=document.createElement('div');s.className='ritim';kutu.append(s);
    if(pas){
      const h=pas;
      h.dizi.forEach((n,i)=>{
        const sira=h.yerler.includes(i);
        const b=dugme(s,n<0?'Bir vuruş bekle':adlar[n]+' · '+(i+1),
          n<0?'':resim(davullar[n])+(sira?simgeResmi(elResmi).replace('<img','<img class="el"'):''),undefined,n<0?'es':sira?'bende':'minoda');
        b.disabled=true;tuslarDizisi.push(b);
      });
      const iz=grup('adimlar');kutu.append(iz);
      for(let i=0;i<h.toplam;i++){
        const b=document.createElement('i');iz.append(b);adimlar.push(b);
        b.className=i<h.tur||h.bolge==='alkis'?'bitti':i===h.tur?'simdi':'';
      }
      return;
    }
    if(nefes){
      const h=nefes;
      if(h.bolge==='final'){kutu.remove();return;}
      // Ezginin her notası bir yuva. Çocuk çaldıkça dolar.
      h.olcu.forEach((_,i)=>{
        const b=dugme(s,'Nota '+(i+1),ISARET.nota);
        b.disabled=true;tuslarDizisi.push(b);
      });
      const c=document.createElement('div');c.className='adimlar';kutu.append(c);
      for(let i=0;i<h.dizi.length;i++){const p=document.createElement('i');c.append(p);adimlar.push(p);}
      return;
    }
    if(tren){kutu.remove();return;}
    if(heykel){
      // İlerlemeyi sahne gösterir: çalgılar tek tek gelir, duvardaki yerler dolar.
      kutu.remove();
      return;
    }
    const dizi:Vurus[]=kisim==='defter'?ezgi():kisim==='konser'?konser:kisim==='sarki'?nakarat:kisim==='soru'||kisim==='yanki'?soru:kisim==='kukla'?
      [0,1,2,3,4,5,6,7].map(i=>({ses:i,an:i*100})):taklit.dizi;
    const adet=kisim==='defter'?8:kisim==='soru'?soruAdedi:dizi.length;
    for(let i=0;i<adet;i++){
      const not=dizi[i];
      if(i&&not&&['dinle','sende','bravo'].includes(kisim)&&not.an-dizi[i-1].an>tempo[yas].adim*1.6){
        const es=dugme(s,'Bir vuruş bekle','',undefined,'es');
        es.disabled=true;esler.set(i,es);
      }
      const seslerim=!not?[]:not.ikinci===undefined?[not.ses]:[not.ses,not.ikinci];
      const ad=not?seslerim.map(n=>tuslar()[n]).join(' + '):'Boş';
      const icerik=not?(calgi==='davul'?seslerim.map(n=>resim(davullar[n])).join(''):cubukResmi(not.ses)):'';
      const secilebilir=kisim==='defter'&&!!not&&!caliniyor;
      const b=dugme(s,ad+' · '+(i+1),icerik,secilebilir?()=>{
        araKes();secim=secim===i?-1:i;sesler.cal(calgi,not.ses,1,0,false,not.kenar);
        if(not.ikinci!==undefined)sesler.cal(calgi,not.ikinci,1,0,false,not.ikinciKenar);
        yenile(false);
      }:undefined,not?seslerim.length===2?'ikili':'':'bos');
      if(kisim==='defter'&&not&&uzunAra(dizi,i,yas))b.classList.add('ara-var');
      b.disabled=!secilebilir;tuslarDizisi.push(b);
    }
    if(kisim==='defter'||kisim==='soru'||kisim==='yanki'||
       kisim==='dinle'||kisim==='sende'||kisim==='bravo')return;
    const c=document.createElement('div');c.className='adimlar';kutu.append(c);
    const say=kisim==='kukla'?tempo[yas].kukla:kisim==='konser'?4:kisim==='sarki'?2:ornekler.length;
    for(let i=0;i<say;i++){const p=document.createElement('i');c.append(p);adimlar.push(p);}
  }
  function guncelle(an:number){
    if(pas){
      const h=pas,etkin=h.indis(an);
      const durum=String(h.dolu.size);
      if(oda.dataset.sira!==durum)oda.dataset.sira=durum;
      if(oda.dataset.sirada!==String(etkin))oda.dataset.sirada=String(etkin);
      tuslarDizisi.forEach((b,i)=>{
        const yer=h.yerler.includes(i);
        const hal=h.dolu.has(i)?'tam':i===etkin?h.dizi[i]<0?'es':h.mino(i)?'duy':'sira':'';
        if(b.dataset.hali!==hal)b.dataset.hali=hal;
        b.classList.toggle('sakli',yer&&!h.gorunsun&&!h.dolu.has(i));
        b.classList.toggle('beklet',hal==='es');
      });
      return;
    }
    if(topluluk){
      const tek=topluluk.solo;
      const kim=yerler[tek]?.kim;
      if(kim!==oda.dataset.solo){
        for(const i of yerler.keys())if(topluluk.susuyor(i))sesler.partiyiKes(i);
        if(kim){
          oda.dataset.solo=kim;
          mesaj('Tek başına dinle · '+kim);
        }else{
          delete oda.dataset.solo;
          if(topluluk.serbest)toplulukMesaji(topluluk);
        }
      }
      if(topluluk.kendi&&topluluk.serbest){
        const v=topluluk.zaman(an),k=String(Math.floor(v/4));
        if(oda.dataset.olcu!==k)oda.dataset.olcu=k;
        const t=topluluk.tefYankisi;
        const desen=t.soru+'-'+t.cevap(Math.floor(v/4));
        if(oda.dataset.tef!==desen)oda.dataset.tef=desen;
      }else if(oda.dataset.olcu){delete oda.dataset.olcu;delete oda.dataset.tef;}
      const d=String(topluluk.bolge==='yerles'?topluluk.etkin:topluluk.vurus);
      if(oda.dataset.sira!==d)oda.dataset.sira=d;
      return;
    }
    if(kaset){
      const d=kaset.caliyor?kaset.gorunen:kaset.yaziyor?kaset.yeni.length:kaset.notalar.length;
      if(oda.dataset.sira!==String(d))oda.dataset.sira=String(d);
      if(kaset.sarilabilir){
        const b=hedefler.querySelector('.makara'),sira=String(kaset.sarma?kaset.sarma.sira+1:kaset.caliyor?Math.max(1,d):1);
        if(b&&b.getAttribute('aria-valuenow')!==sira)b.setAttribute('aria-valuenow',sira);
      }
      if(kaset.dongu){
        const tur=String(kaset.dongu.tur);
        if(oda.dataset.cevrim!==tur)oda.dataset.cevrim=tur;
      }else if(oda.dataset.cevrim!==undefined)delete oda.dataset.cevrim;
      return;
    }
    if(tiyatro){
      if(oda.dataset.sira!==String(tiyatro.yanit))oda.dataset.sira=String(tiyatro.yanit);
      return;
    }
    if(nefes){
      const h=nefes;
      if(oda.dataset.sira!==String(h.hedef))oda.dataset.sira=String(h.hedef);
      tuslarDizisi.forEach((b,i)=>{
        const hal=h.bolge==='ornek'?(an>=h.notalar[i]&&an<h.duruslar[i]?'duy':''):
          i<h.hedef?'tam':i===h.hedef?'sira':'';
        if(b.dataset.hali!==hal)b.dataset.hali=hal;
      });
      adimlar.forEach((p,i)=>{
        const sinif=i<h.tur||i===h.tur&&h.bolge==='alkis'?'bitti':i===h.tur?'simdi':'';
        if(p.className!==sinif)p.className=sinif;
      });
      return;
    }
    if(tren){
      const sira=String(tren.say);
      if(oda.dataset.sira!==sira)oda.dataset.sira=sira;
      const istenen=String(tren.istenen);
      if(oda.dataset.istenen!==istenen)oda.dataset.istenen=istenen;
      return;
    }
    if(heykel){
      const h=heykel;
      if(oda.dataset.sira!==String(h.sayi))oda.dataset.sira=String(h.sayi);
      return;
    }
    const siradaki=kisim==='kukla'?kuklaNo:kisim==='konser'?konserNo:kisim==='sarki'?nakaratNo:tur;
    const sira=kisim==='sende'?taklit.sira:0;
    if(oda.dataset.sira!==String(sira))oda.dataset.sira=String(sira);
    const son=kisim==='defter'?ezgi():kisim==='konser'?konser:taklit.dizi;
    let index=-1;
    if(kisim==='dinle')for(let i=0;i<son.length&&an>=giris+620+taklit.tekrarlar[i].an;i++)index=i;
    let esVar=false;
    for(const [i,b] of esler){
      const ornekEs=kisim==='dinle'&&Math.abs(giris+620+taklit.tekrarlar[i].an-taklit.adim-an)<taklit.adim*.48;
      const bekle=ornekEs||kisim==='sende'&&sira===i&&taklit.dinleniyor(an);
      b.classList.toggle('beklet',bekle);
      if(bekle){esVar=true;index=-1;}
    }
    if(kisim==='yanki')index=olaylar.find(e=>e.goster&&an-e.an<370)?.goster?olaylar.filter(e=>!e.goster).length:-1;
    if(kisim==='yanki'&&index>=0)index=soru.length-index-1;
    let dinlenme=-1;
    if(kisim==='defter'&&caliniyor){
      const d=donguSuresi(son);
      const t=(an-sonrakiTur+d)%d;
      for(let i=0;i<son.length&&t>=son[i].an;i++)index=i;
      if(index>=0&&uzunAra(son,index+1,yas)&&Math.abs((son[index].an+son[index+1].an)/2-t)<tempo[yas].adim*.45)
        dinlenme=index+1;
    }else if(kisim==='defter'&&araOrnegi!==eskiden&&secim>0){
      const ara=son[secim].an-son[secim-1].an,t=an-araOrnegi;
      if(uzunAra(son,secim,yas)&&Math.abs(ara/2-t)<tempo[yas].adim*.45)dinlenme=secim;
      if(t>=0&&t<ara)index=secim-1;
      if(t>ara+450)araOrnegi=eskiden;
    }
    if(kisim==='konser'&&an>=konserBas)index=konserHedef(an).indis%konser.length;
    if(kisim==='sarki')index=sarkiHedef(an-giris)?.i??-1;
    tuslarDizisi.forEach((b,i)=>{
      if(kisim==='defter')b.classList.toggle('dur',i===dinlenme);
      const hal=kisim==='sarki'&&seslendirilen.has(i+nakaratNo*nakarat.length)?'tam':
        kisim==='soru'?(i===soru.length?'sira':i<soru.length?'tam':''):
        kisim==='kukla'?((i<4)===(kukla()==='fil')?'sira':''):
        kisim==='defter'&&secim===i?'sec':i===index?'duy':
        kisim==='bravo'||i<sira?'tam':kisim==='sende'&&i===sira&&!esVar?'sira':'';
      if(b.dataset.hali!==hal)b.dataset.hali=hal;
    });
    adimlar.forEach((p,i)=>{
      const sinif=i<siradaki||kisim==='bravo'&&i===siradaki?'bitti':i===siradaki?'simdi':'';
      if(p.className!==sinif)p.className=sinif;
    });
  }
  function yenile(hedefleriKur=true){
    bar.replaceChildren();if(hedefleriKur)yerlestir();
    const sol=grup('kume sol'),sag=grup('kume sag');
    dugme(sol,kisim==='oda'?'Ana menü':'Geri',simgeResmi(kisim==='oda'?evResmi:donusResmi),geri,'geri oda-aleti');
    if(kisim==='oda'){
      const ad='Yuva Nerede?';
      const b=dugme(bar,ad,simgeResmi(civciv),yuvaya,'yuva-giris');
      b.append(muzikMetni(ad));
    }
    if(kisim==='defter'){
      if(ezgi().length&&!caliniyor)dugme(sol,'Vuruşu sil',simgeResmi(geriAlResmi),()=>{
        araKes();
        geriAl(ezgi(),secim);
        secim=-1;ekleme=eskiden;kaydet();yenile();
      },'oda-aleti');
      if(secim>0){
        const uzun=uzunAra(ezgi(),secim,yas);
        dugme(sol,uzun?'Beklemeyi kaldır':'Önce bir vuruş bekle',simgeResmi(uzun?kaldirResmi:susResmi),
          beklemeyiDene,'oda-aleti').setAttribute('aria-pressed',String(uzun));
      }else if(ezgi().length>=2&&!caliniyor)dugme(sol,'Bestemin provasını yap',resim('borazan'),bestemiCal,'borazan od-yuvarlak-yazi');
      if(ezgi().length&&!caliniyor&&yildizlar.has('sahne'))
        dugme(sag,'Defterimle konser ver',resim('tef'),()=>ac('sahne','defter'),'od-yuvarlak-yazi od-pembe');
      if(ezgi().length)dugme(sag,caliniyor?'Döngüyü durdur':'Besteyi çal',simgeResmi(caliniyor?duraklatResmi:oynatResmi),dongu,'oda-aleti');
    }else if(kisim==='oda'){
      // Bütün çalgılar sahnede, arkadaşlarının başında.
    }else if(topluluk){
      // Konserde yapılacak tek iş sahnenin ortasında.
    }else if(kaset){
      // Kırmızı kaydeder, yeşil çalar, sarı durdurur. Başka düğme yok.
    }else if(tiyatro){
      // Halkayı çekmek sesi zaten yeniden çaldırır.
    }else if(nefes||tren||heykel){
      // Dokunulacak yeri parmak gösteriyor. Burada ikinci bir düğme yok.
    }else if(pas){
      if(pas.bolge!=='alkis')dugme(sol,'Bir daha dinle',simgeResmi(dinleResmi),()=>{
        if(!pas)return;
        sesler.dur();yanlis=eskiden;pas.goster(simdi(),true);pasMesaji(pas);
      },'oda-aleti');
    }else if(kisim==='dinle'||kisim==='sende'){
      const tekrar=dugme(sol,'Bir daha dinle',simgeResmi(dinleResmi),()=>{
        if(durak<0&&kisim==='sende')dinlet(true);
      },'oda-aleti');
      tekrar.disabled=kisim==='dinle';
    }
    const sesAdi=sesler.kilitli?'Ses kapalı':sesler.sessiz?'Sesi aç':'Sesi kapat';
    const hoparlor=dugme(sag,sesAdi,simgeResmi(sesler.sessiz?kapaliResmi:acikResmi),()=>{
      kayitNefesiniKes();
      nefesBitir(parmak,true);heykelUfleBitir(parmak,true);
      ipBirak(true);perdeNefesBitir();
      sesler.degistir();
      if(sesler.sessiz)sesler.dur();else {sesler.ac();nakaratNo=-1;}
      yenile();
    });
    hoparlor.classList.add('oda-aleti');
    hoparlor.disabled=sesler.kilitli;
    gosterge();guncelle(simdi());
  }
  let cizimNo=0,odaSesi=-1;
  function donguyuCiz(){
    if(durak>=0||yuva)return;
    const an=simdi();
    const ornek=ilerlet(an);
    if(kisim==='oda'&&!azHareket.matches){
      const v=ekran.odaVurusu(an-giris);
      if(v&&v.sira!==odaSesi&&v.fark>=0&&v.fark<hazirlikMs/4){
        odaSesi=v.sira;
        if(!sesler.anlatan)sesler.cal(v.calgi,v.ses,.42);
      }
    }else odaSesi=-1;
    guncelle(an);
    const [ipucu,hedefeKalan]=isaret(an);
    const rulo=trampet??(oynayan?.rulo&&an<oynayan.rulo.son?oynayan.rulo:undefined);
    ekran.ciz({kisim,calgi,an,tur,heykel,tren,nefes,tiyatro,topluluk,kayit:kaset,sessiz:sesler.gorselIpucu,sure:an-giris,konusuyor:sesler.anlatan,yildizlar,
      ipucu,hedefeKalan,notalar,temaslar,ornek,alkis:an-alkis,yanlis:an-yanlis,sonVurus:an-sonVurus,sonSes,
      ikili,rulo:rulo?ruloAni(an-rulo.bas)?.poz:undefined,
      kusursuz:kisim==='serbest'||kisim==='paslas'||kisim==='bravo'&&taklit.isabet===taklit.dizi.length,
      perde,kukla:kukla(),kuklaDans:an-kuklaDans,odaBasili,durgun:azHareket.matches});
    cizimNo=requestAnimationFrame(donguyuCiz);
  }
  function dondur(){
    if(durak>=0)return;
    durak=performance.now();cancelAnimationFrame(cizimNo);
    yuva?.duraklat();
    nakaratNo=-1;
    kaydirma.clear();birak();sesler.dur();
    nefesBitir(parmak,true);
    nefes?.tekrarBasla(simdi());
    topluluk?.duraklat(simdi());
    kayitNefesiniKes(undefined,true);kaset?.duraklat(simdi());
    ipId=undefined;perdeNefesBitir();tiyatro?.duraklat(simdi());
    heykelUfleBitir(parmak,true);
    tren?.duraklat(simdi());
    for(const v of olaylar)if(v.an>=simdi())v.hazir=false;
  }
  let arkada=false;
  function devam(){
    if(durak<0||document.hidden||arkada||dikMi())return;
    baslangic+=performance.now()-durak;durak=-1;
    yuva?.devam();
    donguyuCiz();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?dondur():devam());
  arkaPlanDinle(durum=>{arkada=durum;if(arkada)dondur();else devam();});
  // Cihaz dik tutulunca müzik olduğu yerde durur, "yan çevir" uyarısı görünür; yatınca sürer.
  yonDegisince(dik=>{if(dik)dondur();else devam();});
  const eve=()=>{sonSecim++;sesler.dur();anaMenuyeDon();};
  yanCevir(eve);
  geriDinle(()=>{if(dikMi())eve();else geri();return true;});
  window.addEventListener('pagehide',dondur);
  window.addEventListener('pageshow',devam);
  window.addEventListener('blur',()=>{
    parmaklariBirak();ipBirak(true);perdeNefesBitir();nefesBitir(parmak,true);heykelUfleBitir(parmak,true);kayitNefesiniKes(undefined,true);
  });
  window.addEventListener('keyup',e=>{if(Number(e.key)>0)nefesBitir(-1);});
  window.addEventListener('resize',()=>{ipBirak(true);perdeNefesBitir();nefesBitir(parmak,true);heykelUfleBitir(parmak,true);kayitNefesiniKes(undefined,true);ekran.boyut();yerlestir();});
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape')geri();
    else if(topluluk){
      const i=Number(e.key)-1;
      if(yerler[i]){
        if(topluluk.bolge==='birlikte'||topluluk.serbest)tefeVur(topluluk);else yerlestirCalgi(topluluk,i);
      }
    }
    else if(tiyatro){
      if(Number(e.key)>0&&Number(e.key)<=tiyatro.liste.length){
        sesler.ac();
        if(tiyatro.bolge==='cevap')perdeCal(tiyatro,tiyatro.hedefler[Number(e.key)-1]??tiyatro.hedefler[0]);else tahmin(tiyatro,Number(e.key)-1);
      }
    }
    else if(nefes){if(Number(e.key)>0&&Number(e.key)<=4)ufle(-1,Number(e.key)-1);}
    else if(kisim!=='oda'&&Number(e.key)>0&&Number(e.key)<=(heykel?9:tren?2:tuslar().length)){
      sesler.ac();vur(Number(e.key)-1+(kaset?.piyano?piyanoIlk:0));
    }
  });
  const param=new URLSearchParams(location.search).get('prova');
  if(dikMi()){sayfaAcildi();await yatayOlunca();}
  odaya();
  if(param==='1'||param==='2')ac(param==='1'?'ksilofon':'davul');
  else if(param==='3')ac('heykel');
  else if(param==='4')ac('canlar');
  else if(param==='5')ac('flut');
  else if(param==='6')ac('perde');
  else if(param==='7')ac('kayit');
  else if(param==='8')ac('sahne');
  else sesler.karsila();
  donguyuCiz();
  // İlk kare boyandıktan sonra kalan oda pozları, sesler ve sık açılan çalgılar arkadan yüklenir.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ekran.odaArkaYukle();
    sesler.hazirla();
    window.setTimeout(() => {
      ekran.onYukle('flut');
      ekran.onYukle('kayit');
    }, 250);
  }));
}
