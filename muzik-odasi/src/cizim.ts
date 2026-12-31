import {bitisMs,calinan,hazirlikMs,minoAyak,odaSesleri,pozYolu,selamKaresi,tokmaklar,vurusKaresi,zipPoz} from './vurus';
import konserPoz from './konser-sureler.json';
import { dinlemeEsigi, yerler, type Topluluk } from './konser';
import resim from './cizimler.json';
import { zaman, kaynak } from './sureler.json';
import { davullar, type Calgi, type DavulTemasi, type Prova } from './ritim';
import { bant, davulBoylari } from './kaset';
import dans from './heykel-sureler.json';
import bulutYerleri from './bulut-pozlari.json';
import { Heykel, boylar, canBekler, sinirlar, DARBUKA, FLUT, ZIL, type DansPozu } from './heykel';
import { canYolu, type CanliTren } from './tren';
import { TrenKamera, trenAdlari, trenCiz, trenResimleri } from './tren-sahne';
import flutPoz from './flut-sureler.json';
import {kuklaKaresi,nefesKaresi,sefKaresi,konserDaveti,tefPozu,zipzipSelami} from './vurus';
const nefesSayfalari=['m59-duru-0','m59-duru-1'];
const kuklaSayfalari=['fil','kus'].flatMap(k=>[0,1,2].map(i=>'m59-'+k+'-'+i));
import { enKisaNefes, type Nefes } from './nefes';
import { yer as perdeYeri, saka, elIsi, yumusak, sevinc, kapanis, gelis, ucus, type SahnePerdesi, type Tini } from './perde';
import perdeOlculeri from './perde-pozlari.json';
import { dansKaresi,klavye as klavyeYeri,nefesSiniri,piyanoIlk,piyanoTuslari,teypler,tuslar, type Kaset } from './kaset';
import teypDans from './teyp-sureler.json';
import canPoz from './can-sureler.json';

type Mino = keyof typeof kaynak;
// İki çalgının sıra bağımsız toplamı 1, 2 veya 3 olur.
const ikili:Mino[]=['dinle','bas-trampet','cift','trampet-zil'];
const solUc='M48 416 L120 355 L149 378 L87 448 L44 458 Z';
const sagUc='M367 375 L394 349 L483 416 L484 455 L445 453 Z';
// Görseldeki gerçek baget ucunu izleyen kesim. Baget ile bacağın
// arasındaki ten rengi üçgenler davul derisinin üstüne gelmez.
function baget(x:number,y:number,sap:number,yaricap:number,yariEn:number){
  const m=new Path2D();
  const aci=Math.atan2(y-405,x-sap);
  const dx=Math.sin(aci)*yariEn,dy=-Math.cos(aci)*yariEn;
  m.moveTo(sap+dx,405+dy);m.lineTo(x+dx,y+dy);
  m.lineTo(x-dx,y-dy);m.lineTo(sap-dx,405-dy);m.closePath();
  m.moveTo(x+yaricap,y);m.arc(x,y,yaricap,0,Math.PI*2);m.closePath();
  return m;
}
const ciftMaske:Partial<Record<Mino,Path2D>>={
  cift:new Path2D(solUc+sagUc),
  'bas-trampet':baget(277.5,461,284,14.1,7),
  'trampet-zil':baget(236,465,228,14.3,7.3)
};
ciftMaske['bas-trampet']!.addPath(new Path2D(solUc));
ciftMaske['trampet-zil']!.addPath(new Path2D(sagUc));
const ruloMaske=[
  baget(272,458,238,16.6,8.8),baget(279,430,296,16.4,9),
  baget(258,449,286,16.3,8.7),baget(290,459,315,16.6,9.2),
  baget(230,443,207,16.4,8.7),baget(233.5,454,202,16.1,8.6),
];
const bilgiler: Record<string, (string | number)[]> = resim.kareler;
// Karşılama sırasında konuşma karelerini peş peşe çevirmek yerine
// kısa bir selam, göz kırpma ve uzun bir dinleme pozu kullan.
const sureler: Record<string, number[][]> = {...zaman, selam:[
  [0,900],[5,135],[3,390],[4,490],[2,2840],[1,350],
  [0,540],[5,125],[0,790],[4,420],[2,2600],
]};
const araliklar=Object.fromEntries(Object.entries(sureler).map(([ad,dizi])=>[ad,dizi.map(k=>k[1])]));
export const xler = [747,841,925,1007,1087,1165,1242,1316];
export const yler = [813,819,823,826,830,835,837,841];
export const takim = [[670,711,375,242],[1005,771,317,182],[1325,704,298,230]];
/** Müzikli Heykel'in ön sırası. Bulut ile Kino arkadaki çizgide dans eder. */
export const heykelYerleri=[
  {ad:'darbuka',x:450,en:268,boy:327},
  {ad:'ksilofon',x:915,en:630,boy:136},
  {ad:'flut',x:1405,en:310,boy:63},
  {ad:'zil',x:1680,en:216,boy:166},
];
/** Çanın ağzı Bulut'un tepesine bu kadar oturur. */
const canBinme=24;
const ksiloOran=.881;
/** Yakınlaşılan çalgı: dar telefonda tuşlar parmağa küçük kaldığında bu çalgı büyür. */
export type YakinCalgi='ksilofon'|'heykel'|'kayit'|'piyano';
/** Ksilofonun iki yanı ve dibi, kendi çiziminde. */
export const ksiloOrta=1018.5;
const ksiloDip=894;
const heykelIsinma=['bulut','kino-dans','puskul','heykel-bayrak',canYolu[0],canYolu[1],'flut','zil'];
export const heykelTaban=812,bulutOlcek=.93;
const sinif = ['mino','zipzip','bulut','lokum','duru','mila'];
// Davulun iki yanında arkadaşlar. Bagetler en açıkken de yüzler serbest.
const oturma = [
  [0,0,0,0],[606,744,367,795],[752,724,508,750],
  [1165,705,640,710],[1295,706,1378,718],[1413,732,1499,760],
];
// Oyun, uygulama paketinde Vite'ın isimlendirdiği çizimleri de bulabilmeli.
const cizimler = import.meta.glob<string>(['../../assets/muzik-odasi/prova{1,2,3,4,5,6,7,8}/*.webp','!../../assets/muzik-odasi/prova{1,2,3,4,5,6,7,8}/*pamuk*.webp'], {
  eager: true, query: '?url', import: 'default',
});
// Yüksek çözünürlüklü konser/çalgı çizimleri, hepsi ×2. En keskin ekranda 1,33 kat yeter; ×4 bellekte 175 MB tutuyordu.
const konserNet = import.meta.glob<string>(['../../assets/muzik-odasi/konser-net/*.webp','!../../assets/muzik-odasi/konser-net/*pamuk*.webp'], {
  eager: true, query: '?url', import: 'default',
});
// Giriş odasında yerinde oturan arkadaşlar (Astra D1): Bulut oyuncak treniyle, Lokum piyano taburesinde
const odaCizimleri = import.meta.glob<string>(['../../assets/muzik-odasi/oda/*.webp','!../../assets/muzik-odasi/oda/*pamuk*.webp'], { eager: true, query: '?url', import: 'default' });
const konserNetYolu = (ad: string) => konserNet[`../../assets/muzik-odasi/konser-net/${ad}.webp`];
const konserNetCarpan = (ad: string) => {
  return konserNetYolu(ad) ? 2 : 1;
};
const elYolu = new URL('../../assets/ingilizce/ui/el.webp', import.meta.url).href;
// Flüt masanın üstünde büyük durur. Deliklerin yeri çizimin kendi pikselinden ölçüldü.
const flutYeri = {x:434,y:772,en:1180,boy:240,k:1180/992};
export const flutDelikleri = [383,489,594.5,698.5].map(x=>flutYeri.x+x*flutYeri.k);
const delikY = flutYeri.y+99.5*flutYeri.k;
// prova1/mino-dinle.webp sınıftaki seyirci Mino'dur; konser-net/mino-dinle.webp ise prova2 davulcu Mino'dur.
const provaResmi = (no: number, ad: string) =>
  (no !== 1 || ad.startsWith('kino-') ? konserNetYolu(ad) : undefined) ?? cizimler[`../../assets/muzik-odasi/prova${no}/${ad}.webp`];
const dansAdlari = new Set(['darbuka','heykel-sahne','heykel-bayrak','bulut',...Object.keys(dans)]);
const canAdlari = new Set([...canYolu,'bulut-can']);
const flutAdlari = new Set(['flut','duru-flut','duru-puf']);
const sahneAdlari = new Set(['perde-simgesi','ksilofon-simgesi','puskul']);
/** Perde Arkası'nın çizimleri: sahnedeki eni, boyu ve kare sayısı (ekip/muzik/perde-hazirla.py yazar). */
const perdePozlari = perdeOlculeri as unknown as Record<string,[number,number,number?,number?,number?]>;
const calgiResmi:Record<Tini,string> = {bas:'mz-davul',flut:'mz-flut','el-cani-kirmizi':'mz-can',ksilofon:'mz-ksilofon',darbuka:'mz-darbuka'};
const arkadas:Record<Tini,string> = {bas:'mz-mino',flut:'mz-lokum','el-cani-kirmizi':'mz-bulut',ksilofon:'mz-kino',darbuka:'mz-mila'};
/** Arkadaşlar sahnede yan yana sığar; Bulut'un çanı sola uzandığı için hep en solda durur. [yer, boy] */
function sahneYeri(kadro:readonly Tini[]):Map<Tini,[number,number]>{
  if(kadro.length===1)return new Map([[kadro[0],[perdeYeri.orta,1]]]);
  const k=kadro.length===3?.76:1,en=(t:Tini)=>perdePozlari[arkadas[t]].slice(3) as [number,number];
  const sira=[...kadro].sort((a,b)=>+(b==='el-cani-kirmizi')-+(a==='el-cani-kirmizi'));
  const dolu=sira.reduce((n,t)=>n+(en(t)[1]-en(t)[0])*k,0),bosluk=Math.min(36,(856-dolu)/(sira.length-1));
  let x=perdeYeri.orta-(dolu+bosluk*(sira.length-1))/2;
  return new Map(sira.map(t=>{const [sol,sag]=en(t),yer=x-sol*k;x+=(sag-sol)*k+bosluk;return [t,[yer,k]];}));
}
/** Zıpzıp'ın şakası: çanı başına geçirir, davula oturur, flütü burnuyla çalar, darbukayı ayağına giyer, ksilofonu ısırır. x, y: çalgının uçtuğu yer; sag: kuyruk ekranda kalsın diye kayma. */
const sakalar:Record<Tini,{dosya:string;kare:number;x:number;y:number;sag?:number}> = {
  'el-cani-kirmizi':{dosya:'mz-zip',kare:1,x:6,y:-412},
  bas:{dosya:'mz-zip-b',kare:0,x:22,y:0,sag:28},
  flut:{dosya:'mz-zip-saka-b',kare:0,x:85,y:-156,sag:6},
  darbuka:{dosya:'mz-zip-saka-b',kare:1,x:74,y:0,sag:38},
  ksilofon:{dosya:'mz-zip-saka-c',kare:0,x:20,y:-242},
};
/** Ksilofonun beş çubuğunun ortası, çizimin ortasına göre. */
export const ksiloCubugu = (i:number)=>[-.359,-.16,.027,.203,.377][i]*perdePozlari['mz-ksilofon'][0];
const kasetAdlari = new Set(['teyp','kino-dans','zip-dans','tuslu-piyano','piyano']);
const konserAdlari = new Set(['konser-fon','sandalye','tef','piyano',...Object.keys(konserPoz),
  ...Array.from({length:6},(_,i)=>'kutla-'+i)]);
export const resimYolu = (ad:string)=> pozYolu(ad) ?? odaCizimleri[`../../assets/muzik-odasi/oda/${ad}.webp`] ?? trenResimleri[ad] ?? provaResmi(konserAdlari.has(ad)?8:kasetAdlari.has(ad)?7:sahneAdlari.has(ad)||ad.startsWith('mz-')?6:flutAdlari.has(ad)?5:canAdlari.has(ad)?4:dansAdlari.has(ad)?3:2, ad);
function siradaki(sure:number[],ms:number,don:boolean){
  if(ms<0) return 0;
  if(don) ms%=sure.reduce((a,b)=>a+b,0);
  for(let i=0;i<sure.length;i++) if((ms-=sure[i])<0) return i;
  return sure.length-1;
}
function kare(ad:string, an:number, dongu=true){
  return sureler[ad][siradaki(araliklar[ad],an,dongu)][0];
}
// Odada bekleyen çocuğa sıradaki çalgıyı göster.
const odaYerleri:[Prova,number[]][]=[['ksilofon',[467,801]],['davul',[1392,835]],['heykel',[1121,796]],['canlar',[876,905]],['flut',[372,430]],['perde',[672,440]],['kayit',[1715,420]]];
/** Odanın dokunulan yerleri (oda ölçüsü: x, y, en, boy). Her biri görünen çizimi sarar; komşusuyla arası telefonda en az 8 px. */
export const odaKutulari={
  ksilofon:[205,591,543,344],heykel:[1005,581,212,379],davul:[1243,563,594,372],canlar:[768,775,217,265],
  flut:[244,145,258,424],perde:[522,244,302,325],kayit:[1580,330,268,211],piyano:[1097,326,346,216],pano:[1192,169,292,136],
} as const;
export type OdaYeri=keyof typeof odaKutulari;
/** Beyaz ve pembe hattın gezme sırası */
const odaSirasi:OdaYeri[]=['ksilofon','heykel','davul','canlar','flut','perde','piyano','kayit','pano'];
const ISIK=1200;
/** Sırası gelen parçanın hattı: 0 sönük, 1 yanık. Üç basamakta yanar ve söner (aynı kare yeniden boyanmasın). */
function odaIsigi(s:Sahne,yer:OdaYeri){
  if(s.odaBasili===yer)return 1;
  if(s.durgun)return 0;
  const p=(s.sure-odaSirasi.indexOf(yer)*ISIK+odaSirasi.length*ISIK*9)%(odaSirasi.length*ISIK);
  return p>ISIK+90?0:p<90||p>ISIK?.5:1;
}
const odaPozlari={
  duru:{sira:[0,1,2,3,4,5],ms:[2100,83,84,83,83,1500]},
  lokum:{sira:[11,10,11,0,11,10,11],ms:[1700,130,1500,520,1300,130,700]},
};
const selamlar=['kino','mino','bulut','ceren','duru','lokum-beyaz','mila','zipzip'];
/** Odadaki örneklerin büyük sayfaları oda göründükten sonra iner. İnene kadar o arkadaş bekleme pozunda kalır. */
const odaHareketleri:Partial<Record<OdaYeri,string[]>>={
  heykel:['vurus-zipzip','vurus-on'],davul:['vurus-mino','vurus-on','mino-trampet'],canlar:['oda-bulut-0'],flut:nefesSayfalari,piyano:['oda-lokum-0','oda-lokum-1'],
  ksilofon:['vurus-kino','vurus-on','kino-bekle-arka','kino-bekle-on','kino-cal-sol-arka','kino-cal-sol-on'],
};
const odaPozu=(kim:keyof typeof odaPozlari,an:number)=>{const o=odaPozlari[kim];return o.sira[siradaki(o.ms,an,true)];};
/** Fona boyalı kukla tiyatrosu, piyano ve panonun dış kenarı: hat bu kenara oturur. */
const odaKenarlari={
  perde:'M524 608V300Q526 290 540 288L572 286Q600 284 618 268Q645 244 673 244Q700 244 728 268Q746 284 774 286L806 288Q820 290 822 300V608Z',
  piyano:'M1106 384H1437V455H1448V608H1097V455H1106Z',
  pano:'M1200 170H1475Q1482 170 1482 177V297Q1482 305 1475 305H1200Q1193 305 1193 297V177Q1193 170 1200 170Z',
};
function odaParmagi(s:Sahne){
  if(s.kisim!=='oda'||s.sure<2600)return;
  const yer=odaYerleri.find(([ad])=>!s.yildizlar.has(ad))?.[1];
  return yer?.length?yer:undefined;
}
/** Yalnız ışığı yanan arkadaş örnek verir. Ses ile poz aynı süreyi okur. */
function odaVurusu(an:number){
  const tur=odaSirasi.length*ISIK;
  const no=Math.floor(an/ISIK)%odaSirasi.length;
  const ornek=odaSesleri.find(o=>o.yer===odaSirasi[no]);
  const fark=an%ISIK-600;
  if(ornek&&fark>=-hazirlikMs&&fark<bitisMs)return {...ornek,fark,sira:Math.floor(an/tur)*odaSirasi.length+no};
}
export interface Sahne {
  calgi:Calgi;
  kisim:'oda'|'serbest'|'kukla'|'dinle'|'sende'|'bravo'|'soru'|'yanki'|'konser'|'sarki'|'defter'|'heykel'|'canlar'|'flut'|'perde'|'kayit'|'sahne'|'paslas';
  topluluk?:Topluluk;
  kayit?:Kaset;
  tiyatro?:SahnePerdesi;
  sessiz:boolean;
  nefes?:Nefes;
  tren?:CanliTren;
  heykel?:Heykel;
  sure:number;
  tur:number;
  konusuyor:string;
  yildizlar:Set<Prova>;
  an:number;
  ipucu:number;
  hedefeKalan:number;
  notalar:number[];
  temaslar:({an:number}&DavulTemasi)[];
  ornek?:{ses:number; fark:number;ikinci?:number};
  alkis:number;
  yanlis:number;
  sonVurus:number;
  sonSes:number;
  ikili?:number;
  rulo?:number;
  perde:number;
  kukla:'fil'|'kus';
  kuklaDans:number;
  /** Odada parmağın altındaki yer: büyür ve hattı yanar */
  odaBasili?:OdaYeri;
  /** Hareket azaltma açık: hat kendiliğinden gezmez */
  durgun?:boolean;
 kusursuz:boolean;
}
/** Odanın iki yandan kesilmeyen en dar görünümü (tuval birimi). */
const enAzEn=1656;
export class Cizim {
  private ctx: CanvasRenderingContext2D;
  private atlas = new Map<string,HTMLImageElement>();
  private bekleyen = new Map<string,Promise<void>>();
  private oran=1;
  private sol=0;
  private ust=0;
  private goruntu='';
  private yakinda?:YakinCalgi;
  /** Heykel oyununun ön sırası: çalgıların durduğu çizgi, ksilofonun ölçeği ve yerler. */
  onSira={y:988,ksilo:ksiloOran,yerler:heykelYerleri};
  /** Kayıt cihazının önündeki ksilofon ile çevresindeki çalgılar. */
  kayitSirasi={ksilo:1,taban:ksiloDip+92,tuslar};
  klavye=klavyeYeri;
  private yaklasti=false;
  private parmaklar:{x:number;y:number;basili?:boolean}[]=[];
  constructor(private canvas:HTMLCanvasElement){
    this.ctx=canvas.getContext('2d',{alpha:false})!;
    canvas.addEventListener('contextrestored',()=>{this.hatlar.clear();this.boyut();});
    // Bellek daralınca hazır hatlar da silinebilir, her tarayıcı haber vermez. Öne gelince yeniden hazırlanırlar.
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.hatlar.clear();});
    this.boyut();
  }
  boyut(){
    this.goruntu='';
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    const d=Math.min(devicePixelRatio||1, 2350/w,1536/h);
    this.canvas.width=Math.round(w*d);this.canvas.height=Math.round(h*d);
    // 4:3 tablette (1366×1024) ksilofon, zil ve kayıt cihazı yandan kesiliyordu: sahne en az 1656 birim en gösterir, zemin alta oturur.
    this.oran=Math.max(w/2048,Math.min(h/1152,w/enAzEn));
    this.sol=(w-2048*this.oran)/2;
    // Taşan payın azı alttan kesilir: Bulut'un treni geniş telefonda alt kenara yapışıyordu (26 Aralık).
    this.ust=Math.max((h-1152*this.oran)*(h<1152*this.oran?.58:.5),h-1152*this.oran);
    // Yatay telefon: çubuklar 26–34 px kalıyordu. Sahne, en dar çubuk 44 px olana dek ksilofona yaklaşır.
    const yakin=Math.min(1.5,44.6/(75*this.oran));
    this.yaklasti=this.yakinda==='ksilofon'&&w>h&&yakin>1.03;
    if(this.yaklasti){
      this.oran*=yakin;
      this.sol=w/2-1060*this.oran;
      // Kısa telefonda pano sağ duvarda. Hem tokmak hem masa ayağı kadrajda.
      this.ust=h-(this.yanPano?1050:Math.min(1050,433+(h-84)/this.oran))*this.oran;
    }
    this.calgilariDiz(w,h);
    this.ctx.setTransform(d*this.oran,0,0,d*this.oran,this.sol*d,this.ust*d);
    this.ctx.imageSmoothingQuality='high';
  }
  private get yanPano(){
    const {clientWidth:w,clientHeight:h}=this.canvas;
    return w>=2*h&&h<=450;
  }
  private calgilariDiz(w:number,h:number){
    const oran=this.oran,kip=this.yakinda;
    const telefon=w/2048>=h/1152&&(kip==='heykel'||kip==='kayit'||kip==='piyano');
    const k=telefon?44.6/((kip==='piyano'?156:75)*oran):0;
    const dar=kip==='piyano'?k>klavyeYeri.olcek*1.03:k>(kip==='heykel'?ksiloOran:1)*1.03;
    this.onSira={y:988,ksilo:ksiloOran,yerler:heykelYerleri};
    this.kayitSirasi={ksilo:1,taban:ksiloDip+92,tuslar};
    this.klavye=klavyeYeri;
    if(dar){
      const bak=(y:number)=>{const ilk=Math.max(0,Math.min(y,1152-h/oran));this.ust=-ilk*oran;return ilk+h/oran;};
      if(kip==='heykel'){
        bak(140);
        const ksilo=Math.min(1.45,k),b=ksilo/ksiloOran,[davul,cubuk,flut,zil]=heykelYerleri;
        this.onSira={y:1054,ksilo,yerler:[{...davul,x:250},{...cubuk,x:931,en:cubuk.en*b,boy:cubuk.boy*b},{...flut,x:1612},{...zil,x:1884}]};
      }else if(kip==='kayit'){
        bak(160);
        const yer:Record<number,Partial<(typeof tuslar)[number]>>={8:{x:352,y:1040},9:{x:1702,y:1040},10:{x:1640},11:{x:415}};
        this.kayitSirasi={ksilo:Math.min(1.45,k),taban:1075,tuslar:tuslar.map(t=>({...t,...yer[t.no]}))};
      }else{
        const alt=bak(195),olcek=Math.min(.7,k);
        this.klavye={x:1024-1086*olcek,y:alt-14-724*olcek,olcek};
      }
    }
    // Hattın kalınlığı aynı kalsın diye büyüyen ksilofonun hattı yeniden hazırlanır.
    if(this.hatOlcegi!==this.onSira.ksilo){this.hatOlcegi=this.onSira.ksilo;this.hatlar.delete('ksilofon');}
  }
  private hatOlcegi=ksiloOran;
  /** Çalınan çalgıya göre sahneyi dizer; geniş ekranda her şey yerinde kalır. */
  yaklas(kip?:YakinCalgi){
    if(kip===this.yakinda)return;
    this.yakinda=kip;
    this.boyut();
  }
  kutu(x:number,y:number,en:number,boy:number){
    return {left:(this.sol+x*this.oran)+'px',top:(this.ust+y*this.oran)+'px',width:en*this.oran+'px',height:boy*this.oran+'px'};
  }
  nokta(x:number,y:number){
    return {x:(x-this.sol)/this.oran,y:(y-this.ust)/this.oran};
  }
  private getir(yol:string, oncelik:'high'|'low'='high'){
    if(!this.bekleyen.has(yol)){
      const im=new Image();
      if('fetchPriority' in im) (im as HTMLImageElement & { fetchPriority: string }).fetchPriority = oncelik;
      im.src=yol;
      const is=im.decode().then(()=>{
        // Ayrıldığımız provanın geç biten çözümlemesi belleği geri doldurmasın.
        if(this.bekleyen.get(yol)===is)this.atlas.set(yol,im);
      },hata=>{
        if(this.bekleyen.get(yol)===is)this.bekleyen.delete(yol);
        throw hata;
      });
      this.bekleyen.set(yol,is);
    }
    return this.bekleyen.get(yol)!;
  }
  /** Giriş odasının ilk karesinde gerçekten görünen resimler. Mino ile Duru'nun büyük sayfalarından yalnız ilk poz (`-ilk`, aynı piksel). */
  private odaAdresleri(){
    const katlar=['kino-uzat-on','fon-masasiz','tiyatro-perde','kino-uzat-arka','masa','cubuk','ksilofon-govde'];
    const tekler=['teyp','zipzip-vur','ceren-sef','mino-dinle-ilk','duru-flut-ilk','m59-fil-2','m59-kus-2',...davullar,'darbuka','oda-bulut-1',
      'sandalye','oda-lokum-2'];
    return new Set([...katlar.map(ad=>provaResmi(1,ad)),...tekler.map(resimYolu)]);
  }
  /** Giriş odasında ilk kare sonrası arkadan yüklenecek ek pozlar, parmak ipucu ve sevinç resimleri. */
  private sevincAdresleri(){
    return [...['ceren-alkis','kino-sevinc-arka','kino-sevinc-on'].map(ad=>provaResmi(1,ad)),...[kaynak.sevin.dosya,kaynak.cevir.dosya].map(resimYolu)];
  }
  /** Oyun bitip odaya dönülünce arkadaşların sevindiği pozlar; çizilmeden önce inmiş olmalı. */
  async sevincHazirla(){
    await Promise.all(this.sevincAdresleri().map(yol=>this.getir(yol,'high')));
  }
  private odaEkAdresler(){
    // Küçükler önce: oda birkaç dosyada canlanır. Kino'nun ağır sayfaları sonda, ilk örneği zaten kaçmış olur.
    return new Set([
      elYolu,...[...kuklaSayfalari,...Object.values(odaHareketleri).flat(),'mino-dinle','duru-flut'].map(resimYolu),
      provaResmi(1,'ceren-konus'),...this.sevincAdresleri(),
      ...['kino-dans','zip-dans',...Array.from({length:6},(_,i)=>'kutla-'+i)].map(resimYolu),
    ]);
  }
  private adresler(prova?:Prova){
    if(!prova)return this.odaAdresleri();
    if(prova==='davul'){
      // Oda zaten hazır. İlk örnekte ve çocuğun cevabında yalnız tek vuruşlar var.
      const mino:Mino[]=[...davullar,'sende','sapka','sevin','cevir'];
      return new Set([provaResmi(1,'ceren-konus'),provaResmi(1,'ceren-alkis'),elYolu,
        resimYolu('vurus-mino'),...mino.map(k=>resimYolu(kaynak[k].dosya))]);
    }
    const katlar=['fon-masasiz','tiyatro-perde','fil-iki-dans','kus-iki-dans','ceren-konus',
      'kino-uzat-arka','kino-uzat-on','masa','ksilofon-govde','cubuk'];
    const tekler=['mino-dinle',...davullar,'darbuka','zipzip-vur','flut',...canYolu];
    tekler.push('teyp','tef');
    tekler.push('kino-dans','zip-dans',...Array.from({length:6},(_,i)=>'kutla-'+i));
    if(prova==='ksilofon'||prova==='sahne')tekler.push('vurus-kino','vurus-uzan');
    if(prova==='heykel'||prova==='sahne')tekler.push('vurus-zipzip');
    if(prova==='sahne')tekler.push('vurus-mino');
    if(prova!=='canlar'&&prova!=='perde'&&prova!=='flut')tekler.push('vurus-on');
    if(prova==='kayit'){
      tekler.push('vurus-lokum','vurus-lokumsag',...kasetAdlari,'tus-beyaz','tus-siyah','defter');
    }else if(prova==='perde'||prova==='sahne'){
      if(prova==='sahne'){
        katlar.push(...sinif.map(k=>k+'-dinle'));
        tekler.push('mino-trampet','mino-zil',...ikili.slice(1).map(k=>kaynak[k].dosya));
        tekler.push(...konserAdlari,'defter','baba-alkis-ince',...selamlar.map(ad=>'selam-'+ad));
      }
      if(prova==='perde')tekler.push('mz-fon',...Object.keys(perdePozlari));
      else katlar.push('kino-cal-sol-on','kino-cal-sol-arka','kino-cal-sag-arka','kino-cal-sag-on','kino-bekle-arka','kino-bekle-on','kino-bas-salla-arka','kino-bas-salla-on','kino-sevinc-arka','kino-sevinc-on');
      if(prova==='sahne')tekler.push('duru-flut','bulut-can','mino-bas','mino-sevin','borazan');
    }else if(prova==='flut'){
      tekler.push(...flutAdlari,'flut-isik','kino-dans','zip-dans','borazan','defter');
    }else {
      if(prova==='ksilofon')for(const ad of new Set(Object.values(bilgiler).map(k=>String(k[0]))))
        if(/^(kino-|fil-|kus-)/.test(ad))katlar.push(ad);
      katlar.push('ceren-alkis');
      tekler.push('borazan','defter');
      if(prova==='heykel')tekler.push(...dansAdlari,'kino-dans','puskul',...Array.from({length:6},(_,i)=>'kutla-'+i));
      if(prova==='canlar')tekler.push(...trenAdlari);
    }
    if(prova==='flut'||prova==='sahne')tekler.push(...nefesSayfalari);
    if(prova==='ksilofon')tekler.push(...kuklaSayfalari);
    return new Set([...katlar.map(ad=>provaResmi(1,ad)),...tekler.map(resimYolu),elYolu]);
  }
  private istek=0;
  async hazirla(prova?:Prova){
    const istek=++this.istek;
    const adresler=[...this.adresler(prova)];
    let i=0;
    this.onIs++;
    const al=async()=>{
      while(i<adresler.length&&istek===this.istek){
        const yol=adresler[i++];
        await this.getir(yol,'high');
      }
    };
    try{
      await Promise.all(Array.from({length:Math.min(10,adresler.length)},al));
      if(prova==='davul'&&istek===this.istek){
        // İlk dinleme pozu odadan gelir. Çift vuruş ve rulo daha sonraki aşamalarda kullanılır.
        const sonra:Mino[]=['dinle',...ikili.slice(1),'rulo'];
        this.arkaSira.unshift(...sonra.map(k=>resimYolu(kaynak[k].dosya)));
      }
    }
    finally{this.onIs--;this.arkaIlerlet();}
    return istek===this.istek;
  }
  /** Giriş odası çizildikten sonra kalan oda pozları ve panoyu arkadan indirir. */
  odaArkaYukle(){
    this.arkaSira.push(...this.odaEkAdresler());this.arkaIlerlet();
  }
  /** Arka planda çalgı çizimlerini önbelleğe alır (oda ve blokflüt açılışta beklemesin). */
  onYukle(prova:Prova){
    this.arkaSira.push(...this.adresler(prova));this.arkaIlerlet();
  }
  private arkaSira:string[]=[];
  private arkada=0;
  private onIs=0;
  /** Arkadan aynı anda en çok iki resim iner. Çocuk bir çalgı seçince sıra onundur, kalanlar sonra sürer. */
  private arkaIlerlet(){
    while(!this.onIs&&this.arkada<2&&this.arkaSira.length){
      const yol=this.arkaSira.shift()!;
      if(this.bekleyen.has(yol))continue;
      this.arkada++;
      void this.getir(yol,'low').catch(()=>{}).then(()=>{this.arkada--;this.arkaIlerlet();});
    }
  }
  private varMi(adlar:string[]){return adlar.every(ad=>this.atlas.has(resimYolu(ad)));}
  private odaPozlari=new Map<string,boolean>();
  /** Sayfaları inene kadar `ilk` pozu sürer. Sıra yeniden o poza gelince harekete geçilir, poz sıçramaz. */
  private bekleyerek(sayfalar:string[],no:number,ilk:number,durgun=false){
    const ad=sayfalar[0],eski=this.odaPozlari.get(ad);
    if(eski)return no;
    const acik=this.varMi(sayfalar)&&(eski===undefined||no===ilk||durgun);
    this.odaPozlari.set(ad,acik);
    return acik?no:ilk;
  }
  private odaKararlari=new Map<OdaYeri,{sira:number;acik:boolean}>();
  private kararAni=0;
  /** Örnek başlarken sayfaları hazır değilse o sefer hiç oynamaz, ortasında poz değişmez. */
  private odaOynar(yer:OdaYeri,sira:number,an:number){
    if(an<this.kararAni)this.odaKararlari.clear();
    this.kararAni=an;
    let k=this.odaKararlari.get(yer);
    if(k?.sira!==sira)this.odaKararlari.set(yer,k={sira,acik:this.varMi(odaHareketleri[yer]??[])});
    return k!.acik;
  }
  /** Odada o an çalan örnek. Ses de poz da bunu okur. */
  odaVurusu(an:number){
    const v=odaVurusu(an);
    return v&&this.odaOynar(v.yer,v.sira,an)?v:undefined;
  }
  sadece(_prova?:Prova){
    this.istek++;
  }
  private kat(ad:string,dx=0,dy=0){
    const [atlas,x,y,w,h,left,top]=bilgiler[ad] as [string,number,number,number,number,number,number];
    const k=atlas.startsWith('kino-')?konserNetCarpan(atlas):1;
    this.ctx.drawImage(this.atlas.get(provaResmi(1,atlas))!,x*k,y*k,w*k,h*k,left+dx,top+dy,w,h);
  }
  private tek(ad:string,x:number,y:number,w:number,h:number){
    this.ctx.drawImage(this.atlas.get(resimYolu(ad))!,x,y,w,h);
  }
  private grup(x:number,y:number,k:number,ciz:()=>void){
    const c=this.ctx;c.save();c.translate(x,y);c.scale(k,k);ciz();c.restore();
  }
  private golgesiz=false;
  private temas(x:number,y:number,rx:number,ry:number,egim=0){
    if(this.golgesiz)return;
    const c=this.ctx;
    c.beginPath();c.ellipse(x,y,rx,ry,egim,0,Math.PI*2);c.fillStyle='rgba(124,64,10,.22)';c.fill();
  }
  private darbe(x:number,y:number,en:number,boy:number,fark:number,ipucu:boolean,_kalan:number){
    const c=this.ctx;
    if(fark>=0&&fark<290){
      const p=fark/290;
      c.save();c.globalAlpha=(1-p)*.85;c.strokeStyle='#fffdf1';c.lineWidth=9*(1-p)+2;
      c.beginPath();c.ellipse(x,y,en*(.22+.74*p),boy*(.22+.74*p),0,0,Math.PI*2);c.stroke();c.restore();
    }
    if(!ipucu)return;
    // İpucu her oyunda aynı: parmak, dokunulacak yere iner ve kalkar.
    // En üstte görünsün diye sahne bitince çizilir.
    const m=c.getTransform();
    this.parmaklar.push({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f});
  }
  private parmakCiz(an:number){
    const c=this.ctx,k=.4;
    const el=this.atlas.get(elYolu);
    if(!el)return;
    const {a,e,f}=c.getTransform();
    for(const p of this.parmaklar){
      // Basılı tutulacak ya da kaydırılacak yerde parmak kalkmaz.
      const bas=p.basili?0:Math.max(0,Math.sin(an/330))*26;
      c.drawImage(el,(p.x-e)/a-133*k,(p.y-f)/a-123*k+20-bas,315*k,700*k);
    }
  }
  private zar(s:Sahne,no:number,an:number,cx:number,ust:number,en:number,boy:number,ipucu=false){
    const x=cx,y=ust+boy*.265,rx=en*.46,ry=boy*.23,d=s.an-an;
    const iz=s.temaslar[no];
    if(!iz||iz.an!==an||d<0||d>=290){
      this.darbe(x,y,en*.42,ry,d,ipucu,s.hedefeKalan);
      return;
    }
    // Merkezde geniş, kenarda kısa ve keskin bir halka. Her iki elin
    // vuruşu da kendi dokunduğu noktadan başlayıp derinin içinde kalır.
    const c=this.ctx,px=x+iz.u*rx,py=y+iz.v*ry;
    const p=d/(iz.kenar?227:290);
    if(p<1){
      c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.clip();
      c.globalAlpha=1-p*p;
      const r=.1+(iz.kenar?.48:.94)*p;
      c.beginPath();c.ellipse(px,py,r*rx,r*ry,0,0,Math.PI*2);
      c.strokeStyle=iz.kenar?'#ab441b':'#99643d';c.lineWidth=12-6*p;c.stroke();
      c.strokeStyle=iz.kenar?'#ffd952':'#ffffff';c.lineWidth=8-6*p;c.stroke();c.restore();
    }
    if(ipucu)this.darbe(x,y,rx,ry,Infinity,true,s.hedefeKalan);
  }
  private davul(s:Sahne){
    const ornek=calinan(s);
    const faz=ornek?vurusKaresi(ornek.fark):99;
    const c=this.ctx;
    let hareket:Mino='dinle',ms=s.an;
    if(s.rulo!==undefined&&this.atlas.has(resimYolu(kaynak.rulo.dosya))){hareket='rulo';ms=s.rulo;}
    else if(ornek){
      const cift=ornek.ikinci!==undefined?ornek.ses+ornek.ikinci:ornek.fark===s.sonVurus?s.ikili:undefined;
      hareket=cift===undefined||!this.atlas.has(resimYolu(kaynak[ikili[cift]].dosya))?davullar[ornek.ses]:ikili[cift];
    }else if(s.yanlis<1235){hareket='sapka';ms=s.yanlis;}
    else if(s.kisim==='serbest'&&s.alkis<1080&&s.alkis===s.sonVurus){hareket='cevir';ms=s.alkis-225;}
    else if(s.kisim!=='serbest'&&s.alkis<900){hareket=s.kusursuz?'cevir':'sevin';ms=s.alkis;}
    else if((s.kisim==='sende'||s.kisim==='soru'||s.kisim==='paslas'&&s.ipucu>=0&&s.hedefeKalan< -505)&&s.sure%5150<1135){
      hareket='sende';ms=s.sure%5150;
    }
    const veri=kaynak[hareket];
    const vurus=ornek!==undefined&&hareket!=='rulo';
    const no=vurus?[0,0,1,2,3,4,5,5,0,1,0,0][faz+4]:hareket==='dinle'?this.odaMinosu(s):siradaki(veri.ms,ms,false);
    const sekme=vurus?[0,-1,-1,-1,-1,-1,-1,3,2,1,0,-1][faz+4]:-1;
    const [x,y,w,h,dx,dy]=veri.pozlar[no];
    const k=konserNetCarpan(veri.dosya);
    const mino=()=>{
      if(sekme<0)return c.drawImage((this.atlas.get(resimYolu(veri.dosya))??this.atlas.get(resimYolu('mino-dinle-ilk')))!,x*k,y*k,w*k,h*k,1000+dx*1.13,836+dy*1.13,w*1.13,h*1.13);
      const [ax,ay]=minoAyak[sekme];
      this.kesit('vurus-mino',[sekme%2*610,sekme<2?0:610,sekme%2?644:610,sekme<2?610:644],1000-ax*.95,836-ay*.95,.95);
    };
    this.temas(1000,829,187,23);mino();
    for(const i of [0,2,1]){
      const [cx,top,en,boy]=takim[i];
      const fark=s.an-s.notalar[i];
      this.temas(cx,top+boy-7,en*(i===2?.29:.47),15);
      const ipucu=s.ipucu===i;
      c.save();
      if(i===2){
        const genlik=s.yanlis<800?.19:.085;
        const aci=genlik*Math.exp(-fark/190)*Math.sin(fark/32);
        c.translate(cx,top+boy);c.rotate(aci);c.translate(-cx,-top-boy);
      }
      const ofset=i===2?0:Math.max(0,1-fark/150)*9;
      this.tek(davullar[i],cx-en/2,top+ofset,en,boy);
      c.restore();
      this.zar(s,i,s.notalar[i],cx,top+ofset,en,boy,ipucu);
    }
    // Sadece sopa ucunu, aynı temas karesinden davul derisinin önüne geçir.
    if(hareket==='rulo'||no===3&&(ciftMaske[hareket]||['bas','trampet','zil'].includes(hareket))){
      const maske=hareket==='rulo'?ruloMaske[no]:ciftMaske[hareket]??(hareket==='bas'
        ? 'M42 422 L130 327 L182 342 L165 399 Q153 423 126 413 L85 445 L82 464 L42 464 Z'
        :hareket==='zil'
        ? 'M376 338 L500 402 L490 451 L447 447 L398 391 L382 401 L352 378 Z'
        : 'M198 386 L238 395 L262 450 Q274 451 275 462 Q277 450 287 450 L309 395 L345 386 L337 408 L317 414 L297 455 Q309 478 287 477 L262 477 Q244 476 250 455 L229 413 L212 409 Z');
      c.save();
      const original=c.getTransform();
      c.translate(1000+dx*1.13,836+dy*1.13);c.scale(1.13,1.13);
      c.clip(typeof maske==='string'?new Path2D(maske):maske);c.setTransform(original);mino();c.restore();
    }
  }
  private dansPoz(ad:keyof typeof dans,n:number,cx:number,taban:number,olcek:number){
    const c=this.ctx;
    const [x,y,w,h,dx,dy]=dans[ad].pozlar[n];
    const k=konserNetCarpan(ad);
    c.save();
    c.translate(cx+dx*olcek,taban+dy*olcek);
    c.scale(olcek,olcek);
    c.drawImage(this.atlas.get(resimYolu(ad))!,x*k,y*k,w*k,h*k,0,0,w,h);
    c.restore();
  }
  /** Müzikli Heykel'in kendi sahnesi. Dört çalgı önde durur, dans arkalarında geçer. */
  private hatlar=new Map<string,HTMLCanvasElement>();
  /** Çalgının kendi kenarına oturan beyaz ve pembe hat. Bir kez hazırlanır, sonra resim gibi çizilir. */
  private hat(ad:string,en:number,boy:number,ciz:()=>void,renkler:readonly (readonly [string,number])[]=[['#ff4f9a',19],['#ffffff',11]],k=1){
    const pay=26;
    let hat=this.hatlar.get(ad);
    if(!hat){
      const asil=this.ctx;
      const yeni=()=>{
        const t=document.createElement('canvas');
        t.addEventListener('contextrestored',()=>this.hatlar.clear());
        t.width=Math.ceil((en+2*pay)*k);t.height=Math.ceil((boy+2*pay)*k);
        return t;
      };
      const siluet=yeni();
      hat=yeni();
      try{
        this.ctx=siluet.getContext('2d')!;
        this.ctx.setTransform(k,0,0,k,(en/2+pay)*k,(boy+pay)*k);
        ciz();
      }finally{this.ctx=asil;}
      const c=hat.getContext('2d')!;
      const boya=siluet.getContext('2d')!;
      boya.setTransform(1,0,0,1,0,0);boya.globalCompositeOperation='source-in';
      for(const [renk,r] of renkler){
        boya.fillStyle=renk;boya.fillRect(0,0,siluet.width,siluet.height);
        for(let i=0;i<20;i++)c.drawImage(siluet,Math.cos(i*Math.PI/10)*r*k,Math.sin(i*Math.PI/10)*r*k);
      }
      this.hatlar.set(ad,hat);
    }
    this.ctx.drawImage(hat,-en/2-pay,-boy-pay,en+2*pay,boy+2*pay);
  }
  private isinan=0;
  /** Donan Bulut'un ayağının altındaki ışık: tek renk, net kenar. */
  private sahneIsigi(x:number,guc:number){
    const c=this.ctx;
    c.save();c.fillStyle='#ffe39c';c.beginPath();
    c.ellipse(x,heykelTaban-2,216*guc,46*guc,0,0,Math.PI*2);c.fill();c.restore();
  }
  private flutCiz=()=>this.tek('flut',-155,-63,310,63);
  private zilCiz=()=>this.tek('zil',-108,-166,216,166);
  private ksiloCiz(an=0,h?:Heykel){
    const o=this.onSira.ksilo;
    this.grup(-ksiloOrta*o,-886*o,o,()=>{
      this.kat('ksilofon-govde');
      for(let i=0;i<8;i++){
        const d=h?an-(h.calinan.get(i)??-9999):9999;
        this.kat('cubuk-'+(i+1),0,d<185?Math.sin(d/34)*8*(1-d/185):0);
        if(h)this.darbe(xler[i],yler[i],33,55,d,false,0);
      }
    });
  }
  /** Hatlar oyunun başında, karede bir tane hazırlanır. Çalgı sahneye girerken takılma olmaz. */
  private hatHazirla(){
    const c=this.ctx;
    for(const [no,ciz] of [[1,()=>this.ksiloCiz()],[2,this.flutCiz],[3,this.zilCiz]] as const){
      const {ad,en,boy}=this.onSira.yerler[no];
      if(this.hatlar.has(ad))continue;
      c.save();c.translate(this.onSira.yerler[0].x,this.onSira.y-60);c.scale(.05,.05);this.hat(ad,en,boy,ciz);c.restore();
      return;
    }
    // Büyük çizimler ve kısılan ışık da ilk kullanımda beklemesin. Hepsi darbukanın arkasında kalır.
    const ad=heykelIsinma[this.isinan];
    if(ad){this.isinan++;this.tek(ad,this.onSira.yerler[0].x-14,this.onSira.y-120,28,28);}
    else if(this.isinan===heykelIsinma.length){
      this.isinan++;c.fillStyle='rgba(24,18,64,.004)';c.fillRect(0,0,2048,1152);
    }
  }
  /** Çalgı aşağıdan gelir, sırası gelince hattı yanar, basılınca büyür. */
  private onCalgi(s:Sahne,h:Heykel,yer:number,yanar:boolean,ciz:(fark:number)=>void,hatCiz=ciz){
    const g=h.giris[yer];
    if(g===undefined||s.an<g)return;
    const {ad,x,en,boy}=this.onSira.yerler[yer];
    const p=Math.min(1,(s.an-g)/430),gel=1-(1-p)**3*(1-1.7*p);
    const no=yer===1?Math.max(-9999,...[0,1,2,3,4,5,6,7].map(i=>h.calinan.get(i)??-9999)):h.calinan.get([DARBUKA,0,FLUT,ZIL][yer])??-9999;
    const fark=s.an-no;
    const basili=yer===2&&h.tutuyor;
    const buyu=basili?1.09:1+(fark<200?.075*Math.sin(Math.PI*Math.min(1,(fark+55)/255)):yanar?.022*Math.sin(s.an/170):0);
    const c=this.ctx;
    c.save();c.translate(x,this.onSira.y+(1-gel)*330);
    this.temas(0,-5,en*(yer===3?.27:yer===0?.33:.49),yer===0?15:11);
    if(basili)c.translate(Math.sin(s.an/19)*2.4,0);
    c.scale(buyu,buyu);
    if(yanar||fark<200||basili)this.hat(ad,en,boy,()=>hatCiz(9999));
    ciz(fark);
    c.restore();
  }
  /** Asılı çanların o anki yeri. Başta otururken Bulut'la gider, o inince kendi yerine sallanarak döner. */
  private canlar=[0,1].map(()=>({x:0,y:0,an:0,birak:-9999,basta:false}));
  private canTasi(s:Sahne,h:Heykel,no:number,nota:number,x:number,once:number,gec:number){
    const c=this.canlar[no],an=s.an;
    const alt=(n:number)=>heykelTaban-416-boylar[n]*bulutOlcek+10;
    const gelis=(1-Math.min(1,(an-(h.bolge==='zipla'?h.giris[1]-60:h.basla))/420))**2*330;
    const y=alt(once)+(alt(nota)-alt(once))*gec-gelis;
    const b=h.poz(an),{tx,ty}=bulutYerleri.pozlar[b.ad],o=bulutOlcek*bulutYerleri.olcek,tepe=heykelTaban-b.h-ty*o+canBinme;
    const once2=c.basta;
    c.basta=an-h.canAni[no]>=0&&h.canAni[no]>0&&(once2||h.saat(an)-h.canAni[no]<60)&&b.h>5&&Math.abs(b.x-x)<150&&tepe<=y+canBinme+30;
    if(c.basta){c.x=b.x+tx*o*b.yon;c.y=tepe;}
    else{
      if(once2)c.birak=an;
      // Donmuş sahnede çan da kıpırdamaz.
      const p=an-c.an>400||an-c.birak>900?1:h.donuk?0:1-Math.exp(-(an-c.an)/75);
      c.x+=(x-c.x)*p;c.y+=(y-c.y)*p;
    }
    c.an=an;
  }
  private asiliCan(s:Sahne,h:Heykel,no:number){
    const c=this.ctx,boyu=176,en=boyu*310/579,{x,y,birak,basta}=this.canlar[no];
    const sal=h.saat(s.an)-birak;
    c.save();c.translate(x,y-boyu-190);
    c.rotate(basta?0:sal>=0&&sal<1700?.2*Math.exp(-sal/470)*Math.sin(sal/68):.012*Math.sin(h.saat(s.an)/700+no));
    this.tek('puskul',-29,0,58,58*1108/280);
    this.tek(canYolu[no],-en/2,190,en,boyu);
    c.restore();
  }
  private canKonfeti(s:Sahne,h:Heykel,no:number){
    const c=this.ctx,f=h.saat(s.an)-h.canAni[no];
    if(f<0||f>=900)return;
    const {x,y}=this.canlar[no],p=f/900;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+.2,r=60+190*(1-(1-p)**2);
      c.save();c.globalAlpha=Math.min(1,(1-p)*2.2);
      c.translate(x+Math.cos(a)*r,y-60+Math.sin(a)*r*.8+150*p*p);c.rotate(i+f*.006);
      const d=30+(i%3)*8;
      this.tek('kutla-'+i%6,-d/2,-d/2,d,d);c.restore();
    }
  }
  private heykelSahnesi(s:Sahne,h:Heykel){
    const c=this.ctx,an=s.an,sahne=h.saat(an);
    this.tek('heykel-sahne',0,0,2048,1152);
    this.hatHazirla();
    // Son bölümde bayraklar yukarı çekilir, yerlerine çocuğun heykelleri gelir.
    const cekil=h.bolge==='dans'?Math.min(1,(an-h.basla)/520)**2:0;
    // Telefonda sahnenin üstü ekrana sığmaz; ip görünen üst kenara iner.
    const ustKenar=Math.max(0,-this.ust/this.oran);
    if(cekil<1)this.tek('heykel-bayrak',372,ustKenar-190*cekil,1305,172);
    if(h.bolge==='zipla'){
      const n=h.dizi,i=Math.min(h.canNo,n.length-1);
      this.canTasi(s,h,0,n[i],sinirlar.can,n[Math.max(0,i-1)],h.canNo?Math.min(1,Math.max(0,(an-h.canGecis-canBekler)/380)):1);
    }else if(h.canlar.length>1)for(const x of h.canlar)this.canTasi(s,h,x.no,x.nota,x.x,x.nota,1);
    const asili=h.bolge==='zipla'?[0]:h.canlar.length>1?[0,1]:[];
    const onde=(no:number)=>this.canlar[no].basta||h.saat(an)-this.canlar[no].birak<160;
    for(const no of asili)if(!onde(no))this.asiliCan(s,h,no);
    // Zıpzıp darbukanın başında oturur. Darbukaya her dokunuşta o vurur.
    const ipucu=h.ipucu(an);
    const yanan=ipucu?Heykel.yer(ipucu.no):-1;
    const darbe=an-(h.calinan.get(DARBUKA)??-9999);
    const {y:onSira,yerler:onYerler}=this.onSira,zk=onYerler[0];
    this.grup(zk.x-965*.95,onSira-1015*.95,.95,()=>{
      this.temas(965,832,165,22);
      this.zipVurus(darbe,false,h.darbukaVurusu);
    });
    if(an>=h.kinoAn&&h.kinoAn>0){
      const p=Math.min(1,(an-h.kinoAn)/760);
      const yol=(1-p)**2;
      const gel=p<1;
      this.dansci('kino-dans',1612+yol*620,heykelTaban-8-(gel?Math.abs(Math.sin(p*9.4))*34:0),1.04,
        gel?1+Math.floor(p*3):h.kinoAdim,gel?(p*760)%255:sahne-h.kinoVurus);
    }
    this.onSirayiCiz(s,h,darbe,yanan);
    // Zil çalınca sahnedeki her şey birlikte kararır, ışık yalnız Bulut'ta kalır. Sessizlik sürdükçe yavaşça geri açılır.
    if(h.donuk){
      const ilk=Math.min(1,(an-h.donduAn)/160),p=Math.min(1,(an-h.sonSes)/h.a.sus);
      c.fillStyle='rgba(24,18,64,'+(ilk*(h.bolge==='heykel'?.46-.3*p:.36)).toFixed(3)+')';
      c.fillRect(0,0,2048,1152);
      this.sahneIsigi(h.poz(an).x,ilk);
      // Sıradaki çalgı karanlıkta da parlar.
      if(yanan>=0)this.onSirayiCiz(s,h,darbe,yanan,yanan);
    }
    if(h.bolge==='dans')this.heykelDuvari(s,h);
    for(const no of asili)this.canKonfeti(s,h,no);
    this.heykelBulut(s,h);
    for(const no of asili)if(onde(no))this.asiliCan(s,h,no);
    if(ipucu&&an>=(h.giris[yanan]??Infinity)+430){
      const {x}=onYerler[yanan],o=this.onSira.ksilo;
      // Zilde parmak ucu yalnız kenara değer, zil görünür kalır.
      const px=yanan===1?x+(xler[0]+(xler[7]-xler[0])*ipucu.no/7-ksiloOrta)*o:yanan===3?x+62:x;
      const m=c.getTransform(),py=onSira-[258,86*o/ksiloOran,46,98][yanan];
      this.parmaklar.push({x:m.a*px+m.e,y:m.d*py+m.f,basili:ipucu.tut||h.bolge==='zipla'&&h.isabetsiz<2});
    }
  }
  /** Öndeki dört çalgı. tek verilirse yalnız o çizilir. */
  private onSirayiCiz(s:Sahne,h:Heykel,darbe:number,yanan:number,tek?:number){
    const c=this.ctx,an=s.an,gerek=(no:number)=>tek===undefined||tek===no;
    const {y:onSira,yerler:onYerler}=this.onSira,zk=onYerler[0];
    if(gerek(0)){
      this.onCalgi(s,h,0,yanan===0,()=>this.tek('darbuka',-134,-327,268,327));
      // Eller derinin üstüne insin.
      if(an>=h.giris[0])this.grup(zk.x-965*.95,onSira-1015*.95,.95,()=>this.zipVurus(darbe,true,h.darbukaVurusu));
    }
    if(gerek(1))this.onCalgi(s,h,1,yanan===1,()=>this.ksiloCiz(an,h),()=>this.ksiloCiz());
    if(gerek(2))this.onCalgi(s,h,2,yanan===2,this.flutCiz);
    if(gerek(3))this.onCalgi(s,h,3,yanan===3,fark=>{
      c.save();c.rotate(.12*Math.exp(-fark/235)*Math.sin(fark/42));this.zilCiz();c.restore();
    },this.zilCiz);
  }
  private bulutPoz(ad:DansPozu,k:number){
    const {x,y,en,boy,ax,ay}=bulutYerleri.pozlar[ad],o=k*bulutYerleri.olcek;
    this.ctx.drawImage(this.atlas.get(resimYolu('bulut'))!,x,y,en,boy,-ax*o,-ay*o,en*o,boy*o);
  }
  /** Duvardaki yerler. Sıradaki yerde Bulut'un beyaz gölgesi, dolanlarda çocuğun yaptığı heykelin çıkartması durur. */
  private heykelDuvari(s:Sahne,h:Heykel){
    const c=this.ctx,an=s.an,adet=h.hedefHeykel;
    const k=adet>4?.29:adet>3?.34:.42,aralik=adet>4?92:adet>3?116:158;
    const giris=Math.min(1,Math.max(0,(an-h.basla)/420));
    // Çıkartma yerine oturmadan yeni boş yer açılmaz.
    const sonuncu=h.heykeller.at(-1),bosYer=h.heykeller.length-(sonuncu&&an-sonuncu.an<1040?1:0);
    for(let i=0;i<adet;i++){
      const x=440+i*aralik,y=adet>3?296:312;
      const v=h.heykeller[i];
      const p=v?Math.min(1,Math.max(0,(an-v.an-420)/620)):0;
      if(p<1&&i<=bosYer){
        c.save();c.globalAlpha=giris*.62;c.translate(x,y);
        this.hat('golge'+k,400*k,470*k,()=>this.bulutPoz('dur',k),[['#ffffff',0]]);c.restore();
      }
      if(!v||an-v.an<420)continue;
      const e=1-(1-p)**3,boy=(bulutOlcek/k)*(1-e)+e;
      const f=an-h.ayni.an,salla=h.ayni.no===i&&f<900?Math.sin(f/38)*.22*(1-f/900):0;
      c.save();c.translate(v.x+(x-v.x)*e,heykelTaban-v.h+(y-heykelTaban+v.h)*e-Math.sin(Math.PI*e)*60);
      c.rotate(salla);c.scale(boy,boy);
      const ciz=()=>{const a=this.ctx;a.save();a.scale(v.yon,1);this.bulutPoz(v.ad,k);a.restore();};
      this.hat('duvar-'+k+v.ad+v.yon,420*k,500*k,ciz,[['#ffffff',8]]);ciz();
      c.restore();
    }
  }
  private heykelBulut(s:Sahne,h:Heykel){
    const c=this.ctx,an=s.an,{ad,yon,x,h:yuk}=h.poz(an);
    const k=bulutOlcek,yer=heykelTaban;
    const g=an-h.gidikAn;
    const titre=g>=0&&g<620?Math.sin(g/21)*8*(1-g/620):0;
    const havada=Math.min(1,yuk/170);
    this.temas(x,yer-3,100*(1-.42*havada),14*(1-.4*havada));
    // Dönerken ayağının dibinde iki kısa rüzgâr izi.
    if(h.tutuyor)for(let i=0;i<2;i++){
      const a=an*.012+i*Math.PI;
      c.save();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=9;c.lineCap='round';
      c.beginPath();c.ellipse(x,yer-26-i*52,168-i*14,34,0,a,a+1.25);c.stroke();c.restore();
    }
    c.save();c.translate(x+titre,yer-yuk);
    if(yon<0)c.scale(-1,1);
    this.bulutPoz(ad,k);
    c.restore();
  }
  /** Poz sayfasındaki koordinatlar korunur. İkinci geçişte yalnız
   * çalgının önünde kalan gerçek pati veya tokmak kesiti yer alır. */
  private kesit(ad:string,kutu:readonly [number,number,number,number],x:number,y:number,k:number,parca?:number){
    const [u,v,w,h]=kutu;
    const im=this.atlas.get(resimYolu(parca===undefined?ad:'vurus-on'));
    if(!im)return; // Sayfa inemediyse oda donmasın.
    this.ctx.drawImage(im,parca===undefined?u:parca*150,parca===undefined?v:0,w,h,x+u*k,y+v*k,w*k,h*k);
  }
  private zipVurus(ms:number,onde:boolean,sira:number){
    const faz=vurusKaresi(ms);
    // Sıra değiştikçe karşı pati iner. İki el de derinin orta çizgisine ulaşır.
    const temas=sira%2?1:sira%4===0?0:2;
    const poz=faz===0?temas:faz===2?3:-1;
    if(poz===-1){
      if(!onde){
        const n=[5,0,1,2,3,4,4,2,1,2,5,0][faz+4]??0;
        this.dansPoz('zipzip-vur',n,965,842,1.08);
      }
      return;
    }
    const veri=zipPoz[poz],k=.82;
    const x=965-veri.ayak[0]*k,y=802-veri.ayak[1]*k;
    if(!onde)this.kesit('vurus-zipzip',veri.kutu,x,y,k);
    else if('el' in veri)this.kesit('vurus-zipzip',veri.el,x,y,k,poz);
  }
  private darbuka(ms:number,sira=0){
    this.temas(965,832,165,22);
    this.zipVurus(ms,false,sira);
    this.temas(965,1008,87,16);
    this.tek('darbuka',824,671,282,344);
    this.zipVurus(ms,true,sira);
  }
  private tokmak(i:number,onde:boolean){
    const poz=tokmaklar[i],k=poz.oran;
    this.kesit(poz.ad,onde?poz.on:poz.kutu,xler[i]-poz.uc[0]*k,yler[i]-24-poz.uc[1]*k,k,onde?poz.parca:undefined);
  }
  private kino(s:Sahne){
    let hareket='kino-bekle',ms=s.an;
    const o=calinan(s),faz=o?vurusKaresi(o.fark):99;
    if(o)hareket=faz>=3||faz===-4?'kino-bekle':o.ses<4?'kino-cal-sol':'kino-cal-sag';
    else if(s.yanlis<810){hareket='kino-sasir';ms=s.yanlis;}
    else if(s.alkis<850){hareket='kino-sevinc';ms=s.alkis;}
    else if(s.kisim==='oda'||s.kisim==='serbest'&&s.sure<1800){hareket='kino-uzat';ms=s.an%3400;}
    else if(s.sonVurus<795){hareket='kino-bas-salla';ms=s.sonVurus;}
    const no=o?[0,0,1,2,0,o.ses<4?5:4,0,1,2,3,4,5][faz+4]:kare(hareket,ms,hareket==='kino-bekle');
    const n=hareket+'-'+no;
    this.kat(n+'-arka');
    if(o&&faz===0)this.tokmak(o.ses,false);
    else this.kat(n+'-on',0,22);
    this.kat('masa');this.kat('ksilofon-govde');
    for(let i=0;i<8;i++){
      const d=s.an-s.notalar[i];
      this.kat('cubuk-'+(i+1),0,d>=0&&d<185?Math.sin(d/34)*8*(1-d/185):0);
      this.darbe(xler[i],yler[i],33,55,d,s.ipucu===i,s.hedefeKalan);
    }
    if(o&&faz===0)this.tokmak(o.ses,true);
  }
  /** Bulut'un Çanlı Treni: sahne kendi dosyasında, fırça buradan gider. */
  private bosResim=new Image();
  private trenKamerasi?:{h:CanliTren;kamera:TrenKamera};
  private canliTren(s:Sahne,h:CanliTren){
    if(this.trenKamerasi?.h!==h)this.trenKamerasi={h,kamera:new TrenKamera()};
    // Hat hazırlanırken fırça başka tuvale geçer; c her seferinde yeniden okunur.
    const asil=()=>this.ctx;
    trenCiz({get c(){return asil();},resim:ad=>this.atlas.get(resimYolu(ad))??this.bosResim,temas:(x,y,rx,ry)=>this.temas(x,y,rx,ry),
      hat:(ad,en,boy,ciz,ince)=>ince?this.hat(ad+'-ince',en,boy,ciz,[['#ff4f9a',11],['#ffffff',7]]):this.hat(ad,en,boy,ciz),
      parmak:(x,y)=>this.darbe(x,y,0,0,-1,true,0),
      sol:-this.sol/this.oran,sag:2048+this.sol/this.oran},s,h,this.trenKamerasi.kamera);
  }
  /** Her notada bir dans adımı: tek notalar ilk figür, çift notalar ikinci figür. Sonra yerine döner. */
  private dansci(kim:'kino-dans'|'zip-dans',x:number,taban:number,olcek:number,adim:number,gecen:number){
    const d=teypDans[kim];
    const orta=kim==='kino-dans'?4:3;
    const kareler=adim%2?d.sira.slice(1,orta+1):d.sira.slice(orta+1);
    let no=0,kalan=gecen;
    if(adim>0&&gecen>=0)for(const k of kareler){
      if(kalan<d.ms[k]){no=k;break;}
      kalan-=d.ms[k];
    }
    this.temas(x,taban-4,118*olcek,13);
    this.ctx.drawImage(this.atlas.get(resimYolu(kim))!,no%4*d.w,Math.floor(no/4)*d.h,d.w,d.h,
      x-d.temas[0]*olcek,taban-d.temas[1]*olcek,d.w*olcek,d.h*olcek);
  }
  private duruNefes(n:number,x:number,y:number,r:number){
    const k=r*476/576;
    this.dortPoz(nefesSayfalari[n>>2],n,640,640,x-320*k,y-608*k,k);
  }
  private blokflut(s:Sahne,h:Nefes){
    const c=this.ctx,t=s.an;
    const kendi=h.bolge==='ornek'||h.bolge==='final';
    const i=kendi?h.notalar.findIndex((x,i)=>x-145<=t&&h.duruslar[i]+104>=t):-1;
    const fark=i<0?t-h.dokun:t-h.notalar[i];
    const bitis=i<0?h.aktif?t+300:Math.max(h.kaldir,h.dokun+enKisaNefes):h.duruslar[i];
    const caliyor=fark<0||t<bitis;
    const puf=Math.min(t-h.sis,t-h.yanlis);
    const komik=puf>=0&&puf<1015;
    const poz=komik?flutPoz.sis:flutPoz.normal;
    const no=komik?siradaki(poz.ms,puf,false):caliyor?fark<0?1:fark<90?2:fark<310?3:4:
      t-bitis<340?1:h.bolge==='alkis'||Math.floor(t/2600)%2?0:5;
    // Kısa ekranda nota tabelasının altında kulaklara da yer bırak.
    // Tüm nefes ve dinlenme pozlarında taban ve ölçek sabit.
    const [ax,ay]=poz.temas[no];
    const ustPay=Math.max(84,Math.min(158,this.canvas.clientHeight*.21));
    const r=Math.max(.76,Math.min(1.12,(800-(ustPay-this.ust)/this.oran)/485));
    this.dansci('kino-dans',470,800,1.12,h.adim,t-h.adimAni);
    this.dansci('zip-dans',1578,800,1.12,h.adim,t-h.adimAni);
    const fk=konserNetCarpan(poz.ad);
    if(!komik&&caliyor&&fark>=0&&!s.durgun)this.duruNefes(nefesKaresi(fark),1024,800,r);
    else c.drawImage(this.atlas.get(resimYolu(poz.ad))!,no%3*512*fk,Math.floor(no/3)*512*fk,512*fk,512*fk,
      1024-ax*r,800-ay*r,512*r,512*r);
    // Masa yakın planda. Kino, Zıpzıp ve Duru arkasında kalır.
    this.grup(1024,760,1.56,()=>this.kat('masa',-1006.5,-751));
    this.temas(1024,flutYeri.y+flutYeri.boy-22,520,13);
    this.tek('flut',flutYeri.x,flutYeri.y,flutYeri.en,flutYeri.boy);
    const parlak=h.parlayan(t);
    flutDelikleri.forEach((x,n)=>{
      const basili=h.aktif&&h.delik===n||kendi&&parlak===n;
      const yanan=parlak===n||basili;
      if(!yanan)return;
      // Pembe halkanın ortası açıktır, deliğin kendisi içinden görünür.
      const boy=(basili?138:126+8*Math.sin(t/190));
      this.tek('flut-isik',x-boy/2,delikY-boy/2,boy,boy);
    });
    if(h.bolge==='cocuk'&&parlak>=0&&!h.aktif)this.darbe(flutDelikleri[parlak],delikY,0,0,-1,true,0);
  }
  private perde(s:Sahne){
    this.kat('tiyatro-perde-'+s.perde);
    if(s.perde<5) return;
    const ikisi=s.kisim==='konser'||s.kisim==='sarki'||s.kisim==='defter'||s.kisim==='oda';
    for(const kim of ikisi?['fil','kus']:[s.kukla]){
      let ad=kim+'-cik',ms=s.sure;
      if(s.yanlis<970){ad=kim==='fil'?'fil-cik-sasir':'kus-sasir';ms=s.yanlis;}
      else if(ikisi||s.kuklaDans<1120){
        let n=s.durgun?0:kuklaKaresi(ikisi?s.sure:s.kuklaDans+600);
        if(s.kisim==='oda')n=this.bekleyerek(kuklaSayfalari.filter(ad=>ad.includes(kim)),n,8,s.durgun);
        this.dortPoz('m59-'+kim+'-'+(n>>2),n,256,256,(kim==='fil'?621:724)-64,326,.5);
        continue;
      }
      this.kat(ad+'-'+kare(ad,ms,ikisi||ad.endsWith('dans')));
    }
  }
  private ogretmen(s:Sahne){
    const ad=s.alkis<980?'ceren-alkis':'ceren-konus';
    const n=ad==='ceren-alkis'?kare(ad,s.alkis):s.konusuyor==='ceren'?kare(ad,s.an):2;
    if(s.calgi==='davul')this.grup(232,122,.86,()=>this.kat(ad+'-'+n));
    // Yakın bakışta Ceren halının gerisine çekilir: yüzü ses düğmesinin altında kalmaz.
    else if(this.yaklasti)this.grup(1640-1617*.62,(this.yanPano?951:879)-980*.62,.62,()=>this.kat(ad+'-'+n));
    else this.kat(ad+'-'+n);
  }
  private tekCalgi(ad:Tini,x:number,taban:number,carpan:number,fark:number,ipucu=false){
    const c=this.ctx;
    const [en,boy]={
      bas:[294,190],flut:[292,60],'el-cani-kirmizi':[115,215],ksilofon:[304,126],darbuka:[173,211],
    }[ad];
    const can=ad==='el-cani-kirmizi';
    const dokundu=fark>=0&&fark<480;
    const t=dokundu?Math.sin(Math.PI*fark/480):0;
    this.grup(x,taban,carpan,()=>{
      this.temas(0,-3,en*.45,10);
      c.save();
      c.translate(0,can?-66*t:ad==='flut'?-37*t:0);
      if(can&&dokundu)c.rotate(.25*Math.sin(fark/50)*t);
      if(ad==='ksilofon'){
        this.grup(-438,-390,.426,()=>{
          this.kat('ksilofon-govde');
          for(let i=0;i<8;i++)this.kat('cubuk-'+(i+1),0,i===3&&dokundu?Math.sin(fark/34)*10*t:0);
        });
      }else this.tek(ad,-en/2,-boy,en,boy);
      c.restore();
      this.darbe(0,ad==='flut'?-29:ad==='ksilofon'?-67:-boy*.75,en*.44,55,fark,ipucu,-fark);
    });
  }
  private muzikci(s:Sahne,ad:Tini,fark:number,ses?:number,ikinci?:number){
    const c=this.ctx;
    if(ad==='darbuka'){
      this.grup(404,42,.64,()=>this.darbuka(fark,Math.floor((s.an-fark)/200)));
    }else if(ad==='bas'||ad==='ksilofon'){
      const bas=ad==='bas';
      const n=ses??(bas?0:2);
      const an=Math.min(s.an,s.an-fark);
      const a:Sahne={...s,sonVurus:fark<0?9999:fark,sonSes:n,yanlis:9999,ipucu:-1,notalar:[],
        ornek:fark>=-hazirlikMs&&fark<bitisMs?{ses:n,fark,ikinci}:undefined};
      a.notalar=Array(8).fill(-3000);if(fark>=0)a.notalar[n]=an;
      if(ikinci!==undefined&&fark>=0)a.notalar[ikinci]=an;
      if(bas)this.grup(345,59,.665,()=>this.davul(a));
      else this.grup(82,-122,.927,()=>this.kino(a));
    }else if(ad==='flut'){
      const n=fark< -190||fark>340?5:fark<0?1:fark<160?3:4;
      const [ax,ay]=flutPoz.normal.temas[n];
      const k=konserNetCarpan('duru-flut');
      if(fark>=0&&fark<=340&&!s.durgun)this.duruNefes(nefesKaresi(fark),1024,695,.865);
      else c.drawImage(this.atlas.get(resimYolu('duru-flut'))!,n%3*512*k,Math.floor(n/3)*512*k,
        512*k,512*k,1024-ax*.865,695-ay*.865,443,443);
    }else{
      const poz=canPoz.ana;
      const j=siradaki(poz.ms,fark+156,false);
      const n=poz.sira[ses===1?1:0][j];
      const k=konserNetCarpan('bulut-can');
      c.drawImage(this.atlas.get(resimYolu('bulut-can'))!,n%3*500*k,Math.floor(n/3)*503*k,
        500*k,503*k,1024-poz.temas[0]*.87,694-poz.temas[1]*.87,435,438);
    }
  }
  /** Perde Arkası: perde kapalı, içeride biri çalar; altından yalnız ayakları görünür. */
  private perdeArkasi(s:Sahne,h:SahnePerdesi){
    const c=this.ctx,an=s.an,dt=an-h.basla,sasi=h.bolge==='burun',kaldi=h.takildi&&!!h.ters,bitis=h.bolge==='alkis'||h.bolge==='bitti';
    this.tek('mz-fon',0,0,2048,1152);
    const seving=h.bolge==='alkis'?Math.abs(Math.sin(dt/150))*Math.max(0,1-dt/950):0;
    const ac=h.aciklik(an,s.sessiz),{orta}=perdeYeri;
    c.save();c.beginPath();c.rect(orta-467,144,934,568);c.clip();
    // Her vuruşta çalanın ayakları hoplar, perde ürperir.
    const yerler=sahneYeri(h.kadro),tekil=h.tip==='tek';
    let son=9999;
    for(const t of h.kadro){
      const [x,k]=yerler.get(t)!,gecen=an-h.sonVurus(t,an);son=Math.min(son,gecen);
      const v=gecen<300&&ac<.95&&h.bolge!=='alkis'?1-gecen/300:0;
      this.temas(x,694,(tekil?150:125)*k,12);
      this.pozCiz(arkadas[t],h.kare(t,an),x,694-22*seving-(ac<.05||!tekil?13*Math.sin(Math.PI*v):0),k);
      // Bulunan çalgı arkadaşına uçtu; perdenin arkasına çekilir.
      const u=(an-(h.bulunan[t]??an))/ucus;
      if(!tekil&&h.tip==='iki'&&u>.8&&u<1.3&&ac<.05){
        const [en,boy]=perdePozlari[calgiResmi[t]];
        this.tek(calgiResmi[t],x-en*.15,694-boy*.3-100*yumusak((u-.8)/.5),en*.3,boy*.3);
      }
    }
    const vur=son<300&&ac<1&&h.bolge!=='alkis'?1-son/300:0;
    const titre=vur?Math.sin(son/21)*13*vur:0;
    const pay=(h.kadro.length===3?454:412)*ac;
    this.tek('mz-perde',orta-480-pay+titre,72,490,583);
    this.tek('mz-perde',orta-10+pay+titre,72,490,583);
    c.restore();
    // İpin üstü ekrandan taşar; çekilince boşluk görünmez.
    const ip=h.ip(an);
    c.save();c.translate(perdeYeri.ip,perdeYeri.halka+75*perdeYeri.ipBoy+ip);c.scale(perdeYeri.ipBoy,perdeYeri.ipBoy);
    if(h.bolge==='cek'||h.surukle){
      c.save();c.globalAlpha=h.surukle?1:.725+.275*Math.sin(an/210);this.hat('mz-ip',150,1200,()=>this.ipCiz());c.restore();
    }
    this.ipCiz();
    c.restore();
    // Zıpzıp dinler. Yanlış çalgı ona uçar; her çalgıyla başka türlü şaşırır, doğruda sevinir.
    const {konus,vurus,don}=saka,takili=!!h.ters&&(sasi&&dt>=konus&&(dt<don||kaldi)||!sasi&&kaldi&&!bitis);
    const vuruldu=takili&&sasi?dt-(vurus.filter(v=>v<=dt).at(-1)??0):9999,t=vuruldu<420?1-vuruldu/420:0;
    const zk=perdeYeri.zipBoy,zipYeri=Math.max(330,-this.sol/this.oran+6+178*zk),zy=perdeYeri.zipTaban;
    const oyun=h.ters?sakalar[h.ters]:sakalar['el-cani-kirmizi'];
    const zip=zipYeri+(takili?oyun.sag??0:bitis?30:0),oturan=takili&&(h.ters==='bas'||h.ters==='darbuka')?oyun.x*zk:0;
    const zipla=(boy:number)=>vuruldu<260?Math.sin(Math.PI*vuruldu/260)*boy:0;
    const no=vurus.filter(v=>v<=dt).length;
    this.temas(zip+oturan,zy-4,oturan?150:118,15);
    c.save();c.translate(zip,zy);
    if(takili){
      if(h.ters==='bas'){c.translate(0,-zipla(12));c.rotate(.09*t*(no%2?1:-1)*Math.sin(Math.PI*Math.min(1,vuruldu/420)));}
      else if(h.ters==='flut')c.translate(0,-zipla(10));
      else if(h.ters==='darbuka')c.translate((no%2?26:-26)*Math.sin(Math.PI*Math.min(1,vuruldu/420)),-zipla(46));
      else c.translate(Math.sin(vuruldu/(h.ters==='ksilofon'?15:24))*8*t,h.ters==='ksilofon'?0:-zipla(26));
    }
    this.pozCiz(takili?oyun.dosya:bitis?'mz-zip-b':'mz-zip',takili?oyun.kare:bitis?1:0,0,bitis?-22*seving:0,zk);
    c.restore();
    const ipucu=h.ipucu(an,s.sessiz),one=h.one(an),gelen=1-yumusak((an-h.turBasi-(h.tur?0:120))/gelis);
    const giden=h.bolge==='alkis'&&!h.sonTur?yumusak((dt-sevinc+120)/kapanis):0;
    h.liste.forEach((ad,i)=>{
      const dosya=calgiResmi[ad],[en,boy]=perdePozlari[dosya];
      const secilen=h.hedefler.includes(ad),bulundu=h.tip==='iki'?h.bulunan[ad]:undefined,fark=an-(h.sonNotalar[ad]??-3000);
      const bekleyen=h.liste.filter(t=>h.bulunan[t]===undefined);
      const sirada=h.bolge==='tahmin'&&!ipucu?bekleyen[Math.floor(an/760)%bekleyen.length]===ad:ad===ipucu;
      if(!secilen&&one===1&&!(kaldi&&h.ters===ad&&h.bolge==='alkis'))return;
      const dusen=kaldi&&h.ters===ad&&h.bolge==='alkis';
      if(kaldi&&!secilen&&!sasi&&!dusen)return;
      const onX=h.onX(ad);
      let x=h.x(i)+(secilen?(onX-h.x(i))*one:0),y=perdeYeri.taban+(secilen?(perdeYeri.onTaban-perdeYeri.taban)*one:420*one)+420*Math.max(gelen,secilen?giden:0);
      let k=(1+(Math.min(perdeYeri.buyuk,perdeYeri.enUzun/boy)-1)*(secilen?one:0))*(1+(fark<220?.07*Math.sin(Math.PI*fark/220):sirada?.025*Math.sin(an/150):0));
      if(bulundu!==undefined&&h.bolge!=='alkis'){
        // Bulunan çalgı, perdenin arkasındaki arkadaşının ayağına uçar; perde açılınca öne geri gelir.
        const p=(an-bulundu)/(ucus*.8);
        if(one>0){x=onX;y=perdeYeri.onTaban+420*(1-one);}
        else if(p>=1)return;
        else{
          const e=yumusak(p),[hx]=yerler.get(ad)!;
          x+=(hx-x)*e;y+=(694-y)*e-70*Math.sin(Math.PI*p);k*=1-.7*e;
        }
      }
      const can=ad==='el-cani-kirmizi',serbest=secilen&&h.bolge==='cevap';
      if(serbest&&can)this.canKayma+=(h.kayma-this.canKayma)*.45;
      if(dusen){
        // Zıpzıp sevinçle zıplayınca takılan çalgı fırlayıp düşer.
        const p=dt/700;if(p>1)return;
        x=zip+oyun.x*zk+240*p;y=zy+oyun.y*zk-420*p+1100*p*p;k=.88;
      }else if(sasi&&h.ters===ad){
        if(takili)return;
        // Zıpzıp'a uçar, şaka bitince yerine döner.
        const p=dt<konus?dt/konus:1-Math.min(1,(dt-don)/300),e=yumusak(p);
        x+=(zipYeri+(oyun.sag??0)+oyun.x*zk-x)*e;y+=(zy+oyun.y*zk-y)*e-130*Math.sin(Math.PI*p);k=1-.12*e;
      }else if(kaldi&&sasi&&!secilen){y+=420*yumusak((dt-1500)/500);
      }else if(bulundu===undefined||one){
        // Ksilofonun çubukları sağa doğru kısalır; gölge altlarını izler, kısa çubuk havada kalmaz.
        if(ad==='ksilofon')this.temas(x,y-14.6*k,en*k*.46,12,-.121);
        else this.temas(x+(serbest&&can?this.canKayma:0),y-4,en*k*.46,12);
      }
      if(serbest&&can){x+=this.canKayma;y-=Math.abs(this.canKayma)*.12;}
      else if(secilen&&can)this.canKayma=0;
      if(serbest&&ad==='flut'&&h.nefes>=0)y-=8;
      c.save();c.translate(x,y);
      if(can&&fark<520)c.rotate(.2*Math.sin(fark/45)*(1-fark/520));
      c.scale(k,k);
      const ciz=()=>this.tek(dosya,-en/2,-boy,en,boy);
      if(sirada||fark<220&&!sasi)this.hat(dosya,en,boy,ciz);
      ciz();
      // Vurulan çubuk kendi çiziminden hoplar; davul ve darbukada çalgının kendisi hoplar, üstüne leke düşmez.
      if(ad==='ksilofon'&&secilen&&h.cubuk>=0&&fark<220){
        const cx=ksiloCubugu(h.cubuk),yarim=[.101,.09,.081,.079,.079][h.cubuk]*en,b=1+.14*Math.sin(Math.PI*fark/220);
        c.save();c.translate(cx,-boy*.47);c.scale(b,b);c.translate(-cx,boy*.47);
        c.beginPath();c.rect(cx-yarim,-boy,yarim*2,boy);c.clip();ciz();c.restore();
      }
      c.restore();
      if(ad!==ipucu)return;
      // Parmak, çalgının nasıl çalınacağını gösterir.
      const is=h.bolge==='cevap'?elIsi[ad]:'vur',sal=Math.sin(an/330);
      const dx=is==='salla'?(h.hedefler.length===2?70:105)*sal:is==='kaydir'?-en*k*.36*Math.cos(Math.PI*(an%1500)/1500):is==='ikiEl'?(Math.floor(an/520)%2?1:-1)*en*k*.22:0;
      this.darbe(x+dx,y-boy*k*(ad==='bas'?.8:.66),0,0,-1,true,0);
      const el=this.parmaklar.at(-1);if(el)el.basili=is==='salla'||is==='kaydir'||is==='ufle';
    });
    if(h.bolge==='cek'&&!h.surukle){
      this.darbe(perdeYeri.ip,perdeYeri.halka+ip,0,0,-1,true,0);
      const el=this.parmaklar.at(-1);if(el)el.basili=true;
    }
  }
  private canKayma=0;
  private pozCiz(ad:string,no:number,x:number,taban:number,k=1){
    const im=this.atlas.get(resimYolu(ad))!,[en,boy,adet=1]=perdePozlari[ad];
    // Kesimde ayak tabanının altında birkaç piksel pay var.
    this.ctx.drawImage(im,no*im.width/adet,0,im.width/adet,im.height,x-en*k/2,taban-boy*k+5,en*k,boy*k);
  }
  private ipCiz(){
    const im=this.atlas.get(resimYolu('mz-ip'))!,c=this.ctx;
    // Düz ip parçası yukarı doğru bir kez daha eklenir; uç uca gelir, ek yerinde çizgi kalınlaşmaz.
    c.drawImage(im,0,im.height*.02,im.width,im.height*.6,-75,-783*1.59+1,150,783*.6);
    c.drawImage(im,0,im.height*.01,im.width,im.height*.99,-75,-783*.99,150,783*.99);
  }
  private klavyeyiCal(s:Sahne,h:Kaset){
    const c=this.ctx;
    const {x,y,olcek:k}=this.klavye;
    c.save();
    c.translate(x,y);c.scale(k,k);
    this.temas(1086,697,1015,21);
    this.tek('tuslu-piyano',0,0,2172,724);
    piyanoTuslari.forEach(({sol,sag,koyu,ust,alt},i)=>{
      const fark=s.an-h.tusZamani[i+piyanoIlk];
      const bosta=h.piyano&&h.bolge==='serbest'&&(s.an-h.son>2800)&&(s.sure>1200);
      const hedefTus=Math.floor(s.an/1200)%3*2;
      const goster=(h.bolge==='kurulu'&&Math.floor((s.an-h.basla)/370)%8===i)||(bosta&&!koyu&&i===hedefTus);
      const merkez=(sol+sag)*.5;
      const satir=koyu?301:470;
      if(fark>=0&&fark<410){
        // Basılmış tuşun çizimi tuşun yerine konur, bırakınca çabucak söner.
        c.save();
        c.globalAlpha=Math.min(1,(410-fark)/110);
        if(koyu)this.tek('tus-siyah',sol-3,ust-1,sag-sol+6,alt-ust+3);
        else {
          // Uç tuşlar dışa doğru açılıyor, komşu siyah tuşlar yerinde kalır.
          c.beginPath();c.moveTo(119,209);c.lineTo(2053,209);c.lineTo(2053,215);
          c.lineTo(2113,476);c.lineTo(2113,545);
          c.lineTo(59,545);c.lineTo(59,476);c.lineTo(119,215);c.closePath();
          for(const t of piyanoTuslari)if(t.koyu&&t.sag>=sol&&t.sol<=sag)c.roundRect(t.sol-2,ust-19,t.sag-t.sol+4,t.alt-ust+20,24);
          c.clip('evenodd');
          this.tek('tus-beyaz',sol-4,ust-6,sag-sol+8,alt-ust+8);
        }
        c.restore();
      }
      if(goster||fark<290)this.darbe(merkez,satir,61,38,fark,goster,h.basla-s.an);
    });
    c.restore();
  }
  private hoparlor(x:number,fark:number,no:number){
    if(fark<0||fark>=455)return;
    const c=this.ctx;
    const d=Math.min(1,fark/455);
    const ad=no>=piyanoIlk?'piyano':no>=8?
      ['bas','trampet','zil','darbuka','el-cani-kirmizi','el-cani-sari','flut'][no-8]:undefined;
    c.save();c.translate(x,474);
    c.strokeStyle='#b8edff';c.lineWidth=7-d*4;c.globalAlpha=1-d;
    c.beginPath();c.arc(0,0,75+20*d,0,Math.PI*2);c.stroke();
    c.globalAlpha=Math.min(1,(1-d)*3);
    if(ad){
      const img=this.atlas.get(resimYolu(ad))!;
      const k=106/Math.max(img.width,img.height);
      c.drawImage(img,-img.width*k/2,-img.height*k/2,img.width*k,img.height*k);
    }else{
      const kare='cubuk-'+(no+1);
      const [,, ,w,boy,left,top]=bilgiler[kare] as [string,number,number,number,number,number,number];
      const k=118/boy;c.scale(k,k);this.kat(kare,-left-w/2,-top-boy/2);
    }
    c.restore();
  }
  private kayitCihazi(s:Sahne,h:Kaset){
    const c=this.ctx;
    const aranan=h.sarma&&h.parca[h.sarma.sira];
    const ms=aranan?.an??(s.an-h.basla);
    const etkin=h.yaziyor||h.caliyor||!!aranan;
    if(h.piyano){
      let no=piyanoIlk;
      for(let i=piyanoIlk;i<h.tusZamani.length;i++){
        const an=h.tusZamani[i];
        if(an<=s.an&&(an>h.tusZamani[no]||h.tusZamani[no]>s.an))no=i;
      }
      const faz=vurusKaresi(s.an-h.tusZamani[no]);
      const sag=(piyanoTuslari[no-piyanoIlk].sol+piyanoTuslari[no-piyanoIlk].sag)>2172;
      const atak=[3,2,1,0,4,5,6,0][faz]??0;
      const ad=sag!==(atak>=4)?'vurus-lokumsag':'vurus-lokum';
      const j=atak%4,u=j%2*627,v=j<2?0:627;
      const k=Math.min(.72,Math.max(.2,(this.klavye.y-this.nokta(0,20).y)/720));
      const x=1024-(u===0?322:930)*k,y=this.klavye.y-(v+718)*k;
      this.kesit(ad,[u,v,627,627],x,y,k);
      this.tek('piyano',1024-225*k,this.klavye.y-230*k,450*k,230*k);
      if(faz===0)this.kesit(ad,[sag?955:749,1102,145,149],x,y,k,sag?6:5);
      return this.klavyeyiCal(s,h);
    }
    for(const kim of ['kino-dans','zip-dans'] as const){
      const d=teypDans[kim];
      const {w,b}= {w:d.w,b:d.h};
      const k=h.caliyor||aranan?dansKaresi(d,ms,h.adim):etkin||h.bolge==='kutla'?siradaki(d.ms,ms+(kim==='zip-dans'?74:0),true):
        s.an-h.son<425?1+Math.floor((s.an-h.son)/144):0;
      const [x,y]=d.sahne;
      this.temas(x,y,94,12);
      c.drawImage(this.atlas.get(resimYolu(kim))!,k%4*w,Math.floor(k/4)*b,w,b,
        x-d.temas[0]*d.olcek,y-d.temas[1]*d.olcek,w*d.olcek,b*d.olcek);
    }
    const teyp=this.atlas.get(resimYolu('teyp'))!;
    // Cihazın gerçek tuşlarıyla dokunma alanları aynı resme ait.
    c.drawImage(teyp,606,190,836,455);
    // Solda kayıttan duyulan ses, sağda çocuğun o anda çaldığı ses.
    // Öbür çalgı grubuna geçildiğinde de eşlik okunur.
    const once=h.parca[h.gorunen-1];
    if(aranan)this.hoparlor(739,0,aranan.ses);
    else if(h.caliyor&&once)this.hoparlor(739,ms-once.an,once.ses);
    if(h.dokunus)this.hoparlor(1305,s.an-h.elle,h.elleSes);
    // Parmak sıradaki işi gösterir: kırmızıya bas, çal, sarıyla bitir, yeşille dinle.
    const sira=h.bolge==='serbest'?h.notalar.length?1:0:h.bolge==='yaz'&&h.yeniAdet&&(h.yeniAdet>=6||s.an-h.elle>3000)?2:-1;
    if(sira>=0)this.darbe(teypler[sira].x,368,0,0,-1,true,0);
    if(etkin){
      if(h.dongu){
        // Dört vuruşu tutacağın içinde göster. İlk vuruş daha büyük.
        c.save();c.strokeStyle='#362831';c.lineWidth=4;
        for(let i=0;i<4;i++){
          const secili=ms>=0&&Math.floor(ms/h.adim)%4===i;
          c.fillStyle=secili?(h.yaziyor?'#fa4853':'#ffc733'):'#fff5db';
          c.beginPath();c.arc(906+79*i,210,secili?15:i===0?12:9,0,Math.PI*2);c.fill();c.stroke();
        }
        c.restore();
      }
      // Kayıt başına aynı iki makara, aynı eksende döner.
      for(const x of [948,1101]){
        c.save();c.translate(x,503);c.rotate(ms*.0038);
        c.beginPath();c.arc(0,0,34,0,Math.PI*2);c.clip();
        c.drawImage(teyp,606-x,190-503,836,455);
        c.restore();
      }
    }
    if(etkin||h.sarilabilir){
      const sure=h.sarilabilir?h.bantSuresi:h.sure;
      const p=etkin?Math.min(1,Math.max(0,ms/sure)):0;
      const {x,y,en}=bant;
      c.save();c.lineCap='round';
      for(const [kalinlik,renk,oran] of [[26,'#37253b',1],[19,'#f9ebe0',1],[16,h.yaziyor?'#fa4853':'#73cc4b',p]] as const){
        c.lineWidth=kalinlik;c.strokeStyle=renk;
        c.beginPath();c.moveTo(x,y);c.lineTo(x+oran*en,y);c.stroke();
      }
      if(h.sarilabilir){
        // Yakın notalar tek işaret. Tüm sesler özgün zamanlarıyla çalar.
        let son=x-32;
        for(const v of h.parca){
          const nokta=x+v.an*en/sure;
          if(nokta-son<23)continue;
          son=nokta;
          c.fillStyle='#5b4440';
          c.beginPath();c.arc(nokta,y,5,0,Math.PI*2);c.fill();
        }
        c.fillStyle=aranan?'#ff8d37':'#ffda42';c.strokeStyle='#37253b';c.lineWidth=5;
        c.beginPath();c.arc(x+p*en,y,aranan?24:18,0,Math.PI*2);c.fill();c.stroke();
      }
      c.restore();
    }
    if(h.piyano)return this.klavyeyiCal(s,h);
    const onDizi=this.kayitSirasi;
    for(const {x,y,no} of onDizi.tuslar){
      const d=s.an-h.tusZamani[no];
      const yukari=d<365?Math.sin(d/365*Math.PI):0;
      const govde=davulBoylari[no-8];
      const olcek=govde?.[2]??(no===11?.73:no===14?.90:.70);
      const ad=no===8?'bas':no===9?'trampet':no===10?'zil':no===11?'darbuka':
        no===12?'el-cani-kirmizi':no===13?'el-cani-sari':'flut';
      const kay=no===12||no===13?yukari*44:0;
      const [en,boy]=govde??{
        flut:[292,60],darbuka:[173,211],
        'el-cani-kirmizi':[115,215],'el-cani-sari':[115,215],
      }[ad as 'flut'|'darbuka'|'el-cani-kirmizi'|'el-cani-sari'];
      this.temas(x,y-5,en*.44*olcek,9);
      c.save();c.translate(x,y-kay);
      if(d<405&&(kay||no===10))c.rotate(.18*Math.sin(d/38)*yukari);
      this.tek(ad,-en*olcek/2,-boy*olcek,en*olcek,boy*olcek);
      c.restore();
      if(no===14&&h.nefesSuresi(s.an)>0){
        const pay=Math.min(1,h.nefesSuresi(s.an)/nefesSiniri);
        c.save();c.lineCap='round';
        for(const [renk,boy] of [['#573626',22],['#fffce1',16],['#348bac',14]] as const){
          c.strokeStyle=renk;c.lineWidth=boy;
          c.beginPath();c.moveTo(x-128,y-83);c.lineTo(x-128+256*(boy===14?pay:1),y-83);c.stroke();
        }
        c.restore();
      }
      if(govde)this.zar(s,no,h.tusZamani[no],x,y-boy*olcek,en*olcek,boy*olcek);
      else this.darbe(x,y-boy*olcek*.68,en*.4,48,d,false,0);
    }
    this.grup(ksiloOrta*(1-onDizi.ksilo),onDizi.taban-ksiloDip*onDizi.ksilo,onDizi.ksilo,()=>{
      this.kat('ksilofon-govde');
      for(let i=0;i<8;i++){
        const d=s.an-h.tusZamani[i];
        this.kat('cubuk-'+(i+1),0,d<180?Math.sin(d/34)*7*(1-d/180):0);
        this.darbe(xler[i],yler[i],36,54,d,h.bolge==='kurulu'&&i===3,0);
      }
    });
  }
  private konserPozu(ad:keyof typeof konserPoz,n:number,x:number,y:number,k:number){
    const poz=konserPoz[ad];
    const {nx,w,h}=poz;
    const [ax,ay]=poz.temas[n];
    const s=konserNetCarpan(ad);
    const dosya=ad==='baba-alkis'?'baba-alkis-ince':ad;
    this.ctx.drawImage(this.atlas.get(resimYolu(dosya))!,n%nx*w*s,Math.floor(n/nx)*h*s,w*s,h*s,x-ax*k,y-ay*k,w*k,h*k);
  }
  private aile(ms:number){
    for(const [i,ad] of (['anne-alkis','baba-alkis'] as const).entries()){
      const x=i?1259:789,k=i?1.51:1.43;
      const boy=k*318;
      this.temas(x,918,199,23);
      this.tek('sandalye',x-boy*.349,918-boy,boy*.698,boy);
      const n=siradaki(konserPoz[ad].ms,ms+i*117,true);
      this.konserPozu(ad,n,x,950,k);
    }
    for(let i=0;i<54;i++){
      const an=ms-(i*271%1660);
      if(an<0||an>2140)continue;
      const x=189+(i*317)%1670+33*Math.sin(an/254+i);
      const y=-13+an*(.33+.06*(i%5))+.00011*an*an;
      if(y<12||y>1162)continue;
      if((Math.abs(x-789)<172||Math.abs(x-1259)<178)&&y<834)continue;
      const d=32+(i%4)*7;
      const c=this.ctx;c.save();c.translate(x,y);c.rotate(i+an*(i%2?.004:-.005));
      this.tek('kutla-'+(i%6),-d/2,-d/2,d,d);c.restore();
    }
  }
  private dortPoz(ad:string,n:number,w:number,h:number,x:number,y:number,k:number){
    const u=n%2*w,v=(n>>1)%2*h;
    this.kesit(ad,[u,v,w,h],x-u*k,y-v*k,k);
  }
  private konserSelami(ms:number){
    selamlar.forEach((ad,i)=>{
      const x=[564,924,1278,1630,421,798,1180,1576][i];
      const y=i<4?579:1028;
      const k=[.69,.65,.70,.71,.76,.70,.75,.78][i];
      this.temas(x,y,86,10);
      // Lokum eğildikten sonra bere artık başında değil.
      this.dortPoz('selam-'+ad,ad==='zipzip'?zipzipSelami(ms):selamKaresi(ms,i===5),640,640,x-320*k,y-608*k,k);
    });
  }
  private topluluk(s:Sahne,h:Topluluk){
    this.tek('konser-fon',0,Math.max(0,-this.ust/this.oran)*.72,2048,1152);
    const ms=s.an-h.degisim;
    if(h.bolge==='alkis')return ms<1450&&!s.durgun?this.konserSelami(ms):this.aile(s.durgun?ms:ms-1450);
    const c=this.ctx;
    const ipucu=ms>=h.yardim||!!h.surukle||s.sessiz;
    const durak=h.siradaki;
    const v=h.zaman(s.an);
    const kalan=(Math.ceil(v)-v)*h.adim;
    yerler.forEach(({ad,x,y,olcek},i)=>{
      const {fark,nota,ikinci}=h.jest(i,s.an);
      if(h.tutulan?.i===i){
        const dolu=h.solo===i;
        const oran=dolu?1:Math.max(0,Math.min(1,(s.an-h.tutulan.an)/dinlemeEsigi));
        const rx=(i===1?218:i===0?187:116)+(dolu&&fark>=0?21*Math.max(0,1-fark/257):0);
        c.save();
        c.lineWidth=10;c.lineCap='round';c.strokeStyle='#fffef6';
        c.beginPath();c.ellipse(x,y-7,rx,32,0,-Math.PI/2,(2*oran-.5)*Math.PI);
        if(dolu){c.fillStyle='#ffb739';c.fill();}
        c.stroke();c.restore();
      }
      if(!h.hazirMi(i)){
        if(i===durak&&ipucu){
          c.lineWidth=9;c.strokeStyle='#fffdf3';c.fillStyle='#ffbe44';
          c.beginPath();c.ellipse(x,y-8,135+10*Math.sin(ms/150),32,0,0,Math.PI*2);c.fill();c.stroke();
        }
        if(ad==='tef'||ad==='piyano'){
          const t=ad==='tef';
          this.temas(x,y,97,11);
          this.tek(ad,x-(t?93:119),y-(t?186:122),t?186:238,t?186:122);
        }else this.tekCalgi(ad,x,y,ad==='flut'?.82:.89,fark);
        this.darbe(x,y-73,110,91,fark,false,0);
      }else if(ad==='tef'||ad==='piyano'){
        const poz=ad==='tef'?'mila-tef':'lokum-piyano';
        // Lokum'da alçak ve yüksek tuş için iki ayrı pati. Mila'da
        // tok sesin ilk karesi, patinin deriye değdiği 5. kare.
        const lokum=nota>=4&&nota<8||nota>=10;
        const faz=vurusKaresi(fark);
        const n=h.susuyor(i)?0:ad==='piyano'?
          [0,7,5,lokum?3:1,lokum?4:2,6,5,7,0,7][faz+4]??0:
          !h.kendi&&h.solo!==i&&!s.durgun?tefPozu(h.bolge==='birlikte'?s.an-h.sonTef:Infinity,fark)
          :fark>=410?0:siradaki(konserPoz[poz].ms,fark+377,false);
        this.temas(x,y,90,11);
        this.konserPozu(poz,n,x,y,olcek);
      }else{
        const taban=ad==='ksilofon'?842:ad==='darbuka'?692:696;
        this.grup(x-1024*olcek,y-taban*olcek,olcek,()=>this.muzikci(s,ad,fark,nota,ikinci));
      }
      if(h.kendi&&fark>=0&&fark<200){
        // Sessiz çalarken de aynı anda çalan arkadaşlar izlenebilir.
        const r=1-fark/200;
        c.save();c.globalAlpha=r;
        c.strokeStyle='#fffbe1';c.lineWidth=8;
        c.beginPath();c.ellipse(x,y-6,99+25*(1-r),14+11*(1-r),0,0,Math.PI*2);c.stroke();
        c.restore();
      }
    });
    this.temas(1655,529,66,12);
    const k=s.durgun?0:sefKaresi(v);
    this.konserPozu('ceren-sef',k,1655,530,.89);
    if(h.kendi&&h.kaset){
      const kirpma=Math.max(0,-this.ust/this.oran);
      const y=83+kirpma;
      const ilerleme=Math.max(0,v)%(4*h.kaset.olcu)/(4*h.kaset.olcu);
      c.save();c.translate(Math.min(106,kirpma),0);
      c.fillStyle='#fff7d9';c.strokeStyle='#61381c';c.lineWidth=5;
      c.beginPath();c.arc(1024,y,63,0,Math.PI*2);c.fill();c.stroke();
      c.lineWidth=11;c.strokeStyle='#258172';c.lineCap='round';
      c.beginPath();c.arc(1024,y,56,-Math.PI*.5,(2*ilerleme-.5)*Math.PI);c.stroke();
      if(h.kaset.defter)this.tek('defter',986,y-38,76,76);
      else this.tek('teyp',982,y-23,84,46);
      c.restore();
    }
    if(h.bolge==='yerles'){
      const kim=yerler[durak];
      const x=h.surukle?.x??1024,y=h.surukle?.y??1027;
      const a=sinif.indexOf(kim.kim.toLowerCase().replace('zıpzıp','zipzip'));
      const [ax,ay]=[[460,791],[606,744],[752,724],[1165,705],[1295,706],[1413,732]][a];
      const ad=sinif[a]+'-dinle';
      const k=330/[278,247,241,191,194,218][a];
      const davet=ipucu&&!h.surukle?konserDaveti(ms-(s.sessiz?0:h.yardim),kim.x,kim.y):undefined;
      if(davet){
        const m=c.getTransform();
        this.parmaklar.push({x:m.a*davet.x+m.e,y:m.d*davet.y+m.f});
      }
      this.temas(x,y,84,10);
      this.grup(x-ax*k,y-ay*k,k,()=>this.kat(ad+'-'+kare(ad,s.durgun?0:davet?.an??s.an)));
    }else{
      const d=s.an-h.sonTef;
      this.temas(1024,1036,119,12);
      c.save();c.translate(1024,899);c.rotate(d<310?.08*Math.sin(d/59):0);
      this.tek('tef',-130,-130,260,260);
      c.restore();
      this.darbe(1024,899,122,122,d,d>1800,kalan);
      if(h.kendi){
        // Altta çocuk çalar, üstte Mila önceki dört vuruşu yanıtlar.
        // Sıralar renk dışında dolu ve boş merkezlerle de ayırt edilir.
        const cevap=h.tefDeseni(Math.floor(v/4));
        for(let i=0;i<4;i++){
          const x=910+i*76;
          const sirada=v>=0&&Math.floor(v)%4===i;
          const vurdu=(h.tefYankisi.soru&(1<<i))!==0;
          const caliyor=(cevap&(1<<i))!==0;
          if(sirada){
            c.fillStyle='#fffde4';c.beginPath();c.roundRect(x-29,637,58,106,29);c.fill();
          }
          c.lineWidth=4;c.strokeStyle='#673519';
          c.fillStyle=caliyor?'#65dcae':'#fff4dc';
          c.beginPath();c.arc(x,664,sirada&&caliyor?21:16,0,Math.PI*2);c.fill();c.stroke();
          if(caliyor)this.tek('tef',x-15,649,30,30);
          c.fillStyle=vurdu?'#ff874f':'#fff4dc';
          c.beginPath();c.arc(x,717,sirada?21:17,0,Math.PI*2);c.fill();c.stroke();
          if(vurdu){c.fillStyle='#873515';c.beginPath();c.arc(x,717,7,0,Math.PI*2);c.fill();}
        }
        return;
      }
      const adet=h.serbest?4:h.hedef;
      const pas=252/(adet-1);
      for(let i=0;i<adet;i++){
        const aktif=h.serbest?i===Math.floor(v)%4:i<h.vurus;
        c.fillStyle=aktif?(s.an-h.sonTam<340?'#53bd8b':'#a4de61'):'#fff6cf';c.strokeStyle='#673519';c.lineWidth=4;
        c.beginPath();c.arc(898+pas*i,761,11,0,Math.PI*2);c.fill();c.stroke();
      }
    }
  }
  private ayniGoruntu(s:Sahne){
    // Yalnız seçim odası ve panoda aynı pozları tekrar boyamayı atla.
    // Oyunun saati, ses ve dokunma döngüsü her karede çalışmaya devam eder.
    let poz='';
    if(s.kisim==='oda'){
      const lPoz=odaPozu('lokum',s.an);
      poz=['oda',s.perde,kare('selam',s.sure),s.odaBasili??'',
        ...odaSirasi.map(y=>odaIsigi(s,y)),
        odaPozu('duru',s.an),
        lPoz,
        kuklaKaresi(s.sure),this.odaNefesi(s),this.odaSefi(s),
        kare('kino-uzat',s.an%3400,false),
        siradaki(kaynak.dinle.ms,s.an,true),
        vurusKaresi(this.odaVurusu(s.sure)?.fark??999)].join('/');
    }
    if(poz)poz+='/'+[...s.yildizlar].join('.');
    // Parmak hareket ederken her kare yeniden çizilir.
    if(odaParmagi(s))poz='';
    const ayni=poz!==''&&poz===this.goruntu;
    this.goruntu=poz;
    return ayni;
  }
  ciz(s:Sahne){
    this.parmaklar=[];
    this.sahne(s);
    this.tavan();
    if(this.parmaklar.length)this.parmakCiz(s.an);
    // Oyun denemeleri parmağın gösterdiği yere basarak ilerler.
    const yer=this.parmaklar.map(p=>Math.round(p.x*this.canvas.clientWidth/this.canvas.width)+','+Math.round(p.y*this.canvas.clientHeight/this.canvas.height)).join(' ');
    if(this.canvas.dataset.parmak!==yer)this.canvas.dataset.parmak=yer;
  }
  /** 4:3 tablette sahnenin üstünde kalan pay: çizimin kendi en üst satırı yukarı doğru sürer. */
  private tavan(){
    const c=this.ctx,pay=Math.ceil(this.ust*this.canvas.height/this.canvas.clientHeight);
    if(pay<1)return;
    c.save();c.setTransform(1,0,0,1,0,0);
    c.drawImage(this.canvas,0,pay+1,this.canvas.width,1,0,0,this.canvas.width,pay+1);
    c.restore();
  }
  /** Odadaki bir parça: sırası gelince kendi kenarına oturan hattı yanar, basılınca büyür. `anahtar` pozun adıdır, hat bir kez hazırlanır. */
  private odaParca(s:Sahne,yer:OdaYeri,anahtar:string,ciz:()=>void,[x,y,en,boy]:readonly number[]=odaKutulari[yer]){
    const c=this.ctx,isik=odaIsigi(s,yer),cx=x+en/2,taban=y+boy;
    const cizim=()=>this.grup(-cx,-taban,1,ciz);
    c.save();c.translate(cx,taban);
    if(s.odaBasili===yer)c.scale(1.045,1.045);
    if(isik){
      c.save();c.globalAlpha=isik;
      this.golgesiz=true;
      try{this.hat('oda-'+anahtar,en+36,boy+30,cizim,[['#ff5fa2',15],['#ffffff',9]],.6);}finally{this.golgesiz=false;}
      c.restore();
    }
    cizim();c.restore();
  }
  /** Fona boyalı parçayı kendi kenarından kesip yeniden basar: hattı fonun önünde, parça hattın önünde durur. */
  private fonParcasi(yer:keyof typeof odaKenarlari){
    const c=this.ctx,kenar=new Path2D(odaKenarlari[yer]);
    c.save();
    if(this.golgesiz){c.fillStyle='#000';c.fill(kenar);}
    else{c.clip(kenar);this.kat('fon-masasiz');}
    c.restore();
  }
  /** Giriş: her çalgının başında kendi arkadaşı. */
  private odaNefesi(s:Sahne){
    const dt=s.sure%(odaSirasi.length*ISIK)-odaSirasi.indexOf('flut')*ISIK-330;
    return !s.durgun&&dt>=0&&dt<540&&this.odaOynar('flut',Math.floor(s.sure/(odaSirasi.length*ISIK)),s.sure)?nefesKaresi(dt):-1;
  }
  private odaMinosu(s:Sahne){return this.bekleyerek(['mino-dinle'],siradaki(kaynak.dinle.ms,s.an,true),0);}
  private odaSefi(s:Sahne){
    const dt=s.sure%ISIK-600;
    return s.durgun||Math.abs(dt)>=400?0:sefKaresi(dt/800);
  }
  private oda(s:Sahne){
    this.odaParca(s,'pano','pano',()=>{this.fonParcasi('pano');});
    this.odaParca(s,'perde','perde',()=>{this.fonParcasi('perde');if(!this.golgesiz)this.perde(s);},[522,244,302,364]);
    const duru=this.bekleyerek(['duru-flut'],odaPozu('duru',s.an),0);
    const nefes=this.odaNefesi(s);
    this.odaParca(s,'flut',nefes<0?'duru-'+duru:'nefes-'+nefes,()=>{
      const [ax,ay]=flutPoz.normal.temas[duru],r=.6,k=konserNetCarpan('duru-flut');
      this.temas(381,515,96,10);
      if(nefes>=0)return this.duruNefes(nefes,381,518,r);
      this.ctx.drawImage((this.atlas.get(resimYolu('duru-flut'))??this.atlas.get(resimYolu('duru-flut-ilk')))!,duru%3*512*k,Math.floor(duru/3)*512*k,512*k,512*k,381-ax*r,518-ay*r,512*r,512*r);
    },[270,225,240,300]);
    this.odaParca(s,'kayit','teyp',()=>{this.temas(1714,463,108,7);this.tek('teyp',1599,340,230,125);},[1592,336,244,130]);
    const o=s.durgun?undefined:this.odaVurusu(s.sure);
    const faz=(yer:OdaYeri)=>o?.yer===yer?vurusKaresi(o.fark):99;
    const prova=(yer:OdaYeri):Sahne=>{
      if(!o||o.yer!==yer)return s;
      const notalar=Array(8).fill(-3000);
      if(o.fark>=0)notalar[o.ses]=s.an-o.fark;
      return {...s,ornek:o,notalar,sonVurus:9999,ipucu:-1};
    };
    // Her iki çalgıda da 4. indeks sesin başladığı kare.
    const j=o?.yer==='piyano'?faz('piyano')+4:this.bekleyerek(['oda-lokum-0'],odaPozu('lokum',s.an),11);
    const piyano=(n:number)=>{
      this.fonParcasi('piyano');this.temas(1274,610,96,9);
      const tabure=this.atlas.get(resimYolu('sandalye'))!;
      this.ctx.drawImage(tabure,0,tabure.height*.48,tabure.width,tabure.height*.52,1180,477,188,136);
      this.dortPoz('oda-lokum-'+(n>>2),n,655,600,1243-303*.408,305,.408);
    };
    const alan=[1090,300,366,318] as const;
    // İlk tuşun ışık maskesini ses başlamadan, el kalkarken önbelleğe al.
    if(o?.yer==='piyano'&&j<4&&!this.hatlar.has('oda-piyano-4')){
      this.ctx.save();
      this.ctx.globalAlpha=0;
      try{this.odaParca(s,'piyano','piyano-4',()=>piyano(4),alan);}
      finally{this.ctx.restore();}
    }
    this.odaParca(s,'piyano','piyano-'+j,()=>piyano(j),alan);
    this.konserPozu('ceren-sef',this.odaSefi(s),979,748,.97);
    this.odaParca(s,'ksilofon','kino-'+kare('kino-uzat',s.an%3400,false)+'-'+faz('ksilofon'),()=>this.grup(-128,316,.6,()=>this.kino(prova('ksilofon'))));
    this.odaParca(s,'davul','mino-'+this.odaMinosu(s)+'-'+faz('davul'),()=>this.grup(953,364,.6,()=>this.davul(prova('davul'))));
    this.odaParca(s,'heykel','zipzip-'+faz('heykel'),()=>this.grup(588,392,.56,()=>this.darbuka(o?.yer==='heykel'?o.fark:999)));
    const bulut=o?.yer==='canlar'?Math.min(7,faz('canlar')+4):7;
    this.odaParca(s,'canlar','bulut-'+bulut,()=>{this.temas(876,1035,116,10);this.dortPoz('oda-bulut-'+(bulut>>2),bulut,600,600,751,790,250/600);},[748,786,256,254]);
    const el=odaParmagi(s);
    if(el)this.darbe(el[0],el[1],0,0,-1,true,0);
  }
  private sahne(s:Sahne){
    if(this.ayniGoruntu(s))return;
    if(s.topluluk)return this.topluluk(s,s.topluluk);
    if(s.tiyatro)return this.perdeArkasi(s,s.tiyatro);
    if(s.heykel)return this.heykelSahnesi(s,s.heykel);
    if(s.tren)return this.canliTren(s,s.tren);
    this.kat('fon-masasiz');
    if(s.kisim==='oda'){this.oda(s);return;}
    this.perde(s);
    if(s.kayit)return this.kayitCihazi(s,s.kayit);
    if(s.nefes)return this.blokflut(s,s.nefes);
    if(s.calgi==='davul')this.davul(s);else this.kino(s);
    this.ogretmen(s);
  }
}
