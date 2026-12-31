import type {Istek,Kesik,MeyveTuru,Nokta} from './meyve-hayvan-kaydi';
import {carp,uygula,yerlestir,type Bicim,type Mat} from './meyve-canli';
import damla from '../../assets/deney/volkan/damla.webp?url';

const dosyalar=import.meta.glob<string>('../../assets/hazirlik/meyve-tabagi/*.webp',{eager:true,query:'?url',import:'default'});
export const cizim=(ad:string)=>dosyalar['../../assets/hazirlik/meyve-tabagi/'+ad+'.webp'];
interface Bilgi {ad:string;olcek:number;su:string;bag?:Nokta}
// olcek: çizimin bir pikseli tabakta kaç birim (tabak 1000 birim). bag: gövdeye değen ucu.
export const bilgi:Record<MeyveTuru,Bilgi>={
  elma:{ad:'Elma',olcek:.6,su:'#fff0b8'},armut:{ad:'Armut',olcek:.56,su:'#dcea7c'},portakal:{ad:'Portakal',olcek:.6,su:'#ffa033'},
  kivi:{ad:'Kivi',olcek:.5,su:'#a4d23f'},muz:{ad:'Muz',olcek:.44,su:'#fbeaac',bag:[0,-1]},'muz-dilim':{ad:'Muz dilimi',olcek:.44,su:'#fbeaac'},
  karpuz:{ad:'Karpuz',olcek:.48,su:'#f2494f',bag:[0,-1]},uzum:{ad:'Üzüm',olcek:.92,su:'#b7dc5a'},yaprak:{ad:'Yaprak',olcek:.4,su:'#62c667',bag:[0,1]},
};
const KONTUR=15;
const resimler=new Map<string,HTMLImageElement>();
const parcaAdlari=['elma','armut','elma-sapsiz','armut-sapsiz','portakal','kivi','muz','muz-dilim','karpuz','uzum','yaprak','goz-ak','goz-bebek','goz-kapali','tabak','ortu'];
let yukleme:Promise<void>|undefined;
export function cizimleriYukle(){
  return yukleme??=Promise.all([...parcaAdlari.map(ad=>[ad,cizim(ad)]),['damla',damla]].map(async([ad,url])=>{
    const im=new Image();im.src=url;await im.decode();resimler.set(ad,im);
  })).then(()=>{},e=>{yukleme=undefined;throw e});
}

export interface Parca extends Bicim {
  tur:MeyveTuru;kok:number;kesikler:Kesik[];
  ana:HTMLCanvasElement;hat:HTMLCanvasElement;golge:HTMLCanvasElement;
  /** Tuvalin birim ölçüsü ve parçanın ağırlık merkezinin tuvaldeki yeri */
  en:number;boy:number;mx:number;my:number;
  /** Ağırlık merkezi çizimin pikseliyle; u: bir pikselin birim karşılığı */
  cx:number;cy:number;u:number;
  /** Bütün meyvenin kaçta kaçı */
  oran:number;
  /** Gövdeye değmesi gereken yön; yuvarlak bütün meyvede yok */
  bag?:Nokta;
}
/** Kesik ucunda kalan kıl kadar ince şeritleri (ör. yarılan elma sapı) alır; kalın yerlere dokunmaz. */
function kilcikSil(v:Uint8Array,w:number,h:number,tam:HTMLCanvasElement){
  const acik=(x:number,y:number,r:number)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(a*a+b*b<=r*r+1&&!v[(y+b)*w+x+a])return false;return true};
  const c=tuval(w,h),g=c.getContext('2d')!,d=g.createImageData(w,h);
  for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++)if(acik(x,y,3))for(let b=-5;b<=5;b++)for(let a=-5;a<=5;a++)if(a*a+b*b<=26){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<w&&Y<h)d.data[(Y*w+X)*4+3]=255}
  for(let i=0;i<v.length;i++)if(!d.data[i*4+3])v[i]=0;
  g.putImageData(d,0,0);const t=tam.getContext('2d')!;t.globalCompositeOperation='destination-in';t.drawImage(c,0,0,tam.width,tam.height);t.globalCompositeOperation='source-over';
}
/** Sapın çizimdeki kutusu. Kesik saptan geçerse iki yarı da sapsız meyveden kesilir; ince sap yarısı havada kalmaz. */
const SAP:Partial<Record<MeyveTuru,[number,number,number,number]>>={elma:[205,0,332,205],armut:[182,0,296,160]};
function saptanGecer(tur:MeyveTuru,kesikler:Kesik[]){
  const s=SAP[tur];if(!s)return false;
  return kesikler.some(({yol})=>yol.some((p,i)=>{
    const o=yol[i-1]??p,n=Math.max(1,Math.ceil(Math.hypot(p[0]-o[0],p[1]-o[1])/8));
    for(let k=0;k<=n;k++){const x=o[0]+(p[0]-o[0])*k/n,y=o[1]+(p[1]-o[1])*k/n;if(x>s[0]&&x<s[2]&&y>s[1]&&y<s[3])return true}
    return false;
  }));
}
const tuval=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
/** Yolun bir yanını kaplayan alan. Yol iki ucundan meyvenin çok dışına uzar. */
function yanAlani({yol,yan}:Kesik){
  const a=yol[0],z=yol[yol.length-1],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1,ux=(z[0]-a[0])/l,uy=(z[1]-a[1])/l,s=yan?1:-1,U=3000;
  const bas:Nokta=[a[0]-ux*U,a[1]-uy*U],son:Nokta=[z[0]+ux*U,z[1]+uy*U];
  return {hat:[bas,...yol,son] as Nokta[],alan:[bas,...yol,son,[son[0]-uy*s*U,son[1]+ux*s*U],[bas[0]-uy*s*U,bas[1]+ux*s*U]] as Nokta[]};
}
function yolCiz(g:CanvasRenderingContext2D,p:Nokta[],kapali:boolean){
  g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(kapali)g.closePath();
}
function boya(c:HTMLCanvasElement,renk:string){
  const g=c.getContext('2d')!;g.globalCompositeOperation='source-in';g.fillStyle=renk;g.fillRect(0,0,c.width,c.height);return c;
}
/** Hat ve gölge, çizimin kendi siluetidir. */
export function gozTakimi(){
  const im=resimler.get('goz-ak')!,c=tuval(150,150);c.getContext('2d')!.drawImage(im,0,0,150,150);const bir=150/GOZ,pay=HAT_PAYI*bir;
  const hat=siluet(c,pay,21*bir,'#ff5fa2');hat.getContext('2d')!.globalCompositeOperation='source-over';hat.getContext('2d')!.drawImage(siluet(c,pay,11*bir,'#ffffff'),0,0);
  return {hat,golge:siluet(c,0,0,'#1d5a4b')};
}
/** Çizimin kendi siluetini istenen kalınlıkta büyütüp tek renge çevirir. */
function siluet(kaynak:HTMLCanvasElement,pay:number,kalin:number,renk:string){
  const c=tuval(kaynak.width+pay*2,kaynak.height+pay*2),g=c.getContext('2d')!;
  if(!kalin)g.drawImage(kaynak,pay,pay);
  else for(let i=0;i<28;i++)g.drawImage(kaynak,pay+Math.cos(i*Math.PI/14)*kalin,pay+Math.sin(i*Math.PI/14)*kalin);
  return boya(c,renk);
}
export const HAT_PAYI=30,GOZ=140;
export function parcaKur(tur:MeyveTuru,kesikler:Kesik[]=[],kok=0,buyutme=1):Parca|null{
  const im=resimler.get(saptanGecer(tur,kesikler)?tur+'-sapsiz':tur)!,W=im.naturalWidth,H=im.naturalHeight,k=Math.min(1,620/Math.max(W,H)),u=bilgi[tur].olcek*buyutme;
  const tam=tuval(W*k,H*k),g=tam.getContext('2d')!;
  g.save();g.scale(k,k);
  for(const kesik of kesikler){yolCiz(g,yanAlani(kesik).alan,true);g.clip()}
  g.drawImage(im,0,0);
  // Kesik kenar, meyvenin kendi siyah çizgisi kalınlığında kapanır.
  g.globalCompositeOperation='source-atop';g.strokeStyle='#040404';g.lineWidth=KONTUR*2;g.lineJoin='round';
  for(const kesik of kesikler){yolCiz(g,yanAlani(kesik).hat,false);g.stroke()}
  g.restore();
  // Küçük kopyadan alan, ağırlık merkezi ve kenar noktaları okunur.
  const o=Math.min(1,110/Math.max(W,H)),kw=Math.ceil(W*o),kh=Math.ceil(H*o),kucuk=tuval(kw,kh),kg=kucuk.getContext('2d',{willReadFrequently:true})!;
  const dolu=(ciz:()=>void)=>{kg.clearRect(0,0,kw,kh);ciz();const d=kg.getImageData(0,0,kw,kh).data,v=new Uint8Array(kw*kh);let n=0;for(let i=0;i<v.length;i++)if(d[i*4+3]>110){v[i]=1;n++}return {v,n}};
  const butun=kesikler.length?dolu(()=>kg.drawImage(im,0,0,kw,kh)).n:0,{v,n}=dolu(()=>kg.drawImage(tam,0,0,kw,kh));
  if(n<24)return null;
  if(kesikler.length)kilcikSil(v,kw,kh,tam);
  let sx=0,sy=0,x0=kw,y0=kh,x1=0,y1=0;const kenar:Nokta[]=[];
  for(let y=0;y<kh;y++)for(let x=0;x<kw;x++)if(v[y*kw+x]){
    sx+=x;sy+=y;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
    if(!x||!y||x===kw-1||y===kh-1||!v[y*kw+x-1]||!v[y*kw+x+1]||!v[(y-1)*kw+x]||!v[(y+1)*kw+x])kenar.push([x+.5,y+.5]);
  }
  const cx=(sx/n+.5)/o,cy=(sy/n+.5)/o;
  // Boş kenarlar atılır: parça tuvali kendi boyunda kalır.
  const bx=Math.max(0,Math.floor(x0/o*k)-3),by=Math.max(0,Math.floor(y0/o*k)-3),bw=Math.min(tam.width,Math.ceil((x1+1)/o*k)+3)-bx,bh=Math.min(tam.height,Math.ceil((y1+1)/o*k)+3)-by;
  const ana=tuval(bw,bh);ana.getContext('2d')!.drawImage(tam,-bx,-by);
  const yarim=tuval(bw/2,bh/2);yarim.getContext('2d')!.drawImage(ana,0,0,yarim.width,yarim.height);
  const bir=k/u/2,pay=HAT_PAYI*bir,pembe=siluet(yarim,pay,21*bir,'#ff5fa2');
  pembe.getContext('2d')!.globalCompositeOperation='source-over';pembe.getContext('2d')!.drawImage(siluet(yarim,pay,11*bir,'#ffffff'),0,0);
  // Çevre açıya göre sıralanır; seyreltince her yandan nokta kalır.
  const ox=cx*o,oy=cy*o;kenar.sort((a,b)=>Math.atan2(a[1]-oy,a[0]-ox)-Math.atan2(b[1]-oy,b[0]-ox));const adim=Math.max(1,Math.floor(kenar.length/64));
  const son=kesikler[kesikler.length-1];let bag=bilgi[tur].bag;
  if(son){
    // Kesik yüzünün dik yönü: parça kesik yüzüyle gövdeye dayanır.
    const a=son.yol[0],z=son.yol[son.yol.length-1],l=Math.hypot(z[0]-a[0],z[1]-a[1])||1,s=son.yan?-1:1;bag=[-(z[1]-a[1])/l*s,(z[0]-a[0])/l*s];
  }
  return {tur,kok,kesikler,ana,hat:pembe,golge:siluet(yarim,0,0,'#1d5a4b'),en:bw/k*u,boy:bh/k*u,mx:(cx-bx/k)*u,my:(cy-by/k)*u,cx,cy,u,
    cevre:kenar.filter((_,i)=>i%adim===0).map(([x,y])=>[(x/o-cx)*u,(y/o-cy)*u] as Nokta),alan:n/o/o*u*u,oran:butun?n/butun:1,bag,
    ic:(x,y)=>{const a=Math.floor((x/u+cx)*o),b=Math.floor((y/u+cy)*o);return a>=0&&b>=0&&a<kw&&b<kh&&v[b*kw+a]===1}};
}
/** Parçanın kendi merkezinden ölçülen birim noktayı çizimin pikseline çevirir. */
export const resimNoktasi=(p:Parca,x:number,y:number):Nokta=>[Math.round(p.cx+x/p.u),Math.round(p.cy+y/p.u)];

/** Meyvenin suyu: var olan damla çizimi meyvenin rengine çevrilir. */
export function suDamlasi(tur:MeyveTuru){
  const im=resimler.get('damla')!,c=tuval(im.naturalWidth*.55,im.naturalHeight*.55),g=c.getContext('2d')!;
  // Ekranda küçük durduğu için küçük tuvale çizilir; kenarı tırtıklanmaz.
  g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);g.globalCompositeOperation='multiply';g.fillStyle=bilgi[tur].su;g.fillRect(0,0,c.width,c.height);
  g.globalCompositeOperation='destination-in';g.drawImage(im,0,0,c.width,c.height);return c;
}
export interface Dizi {p:Parca;m:Mat}
/** Parçaları ve gözleri tek resimde birleştirir (istek balonu ve anı resmi). */
export function topluResim(parcalar:Dizi[],gozler:Nokta[],boy:number){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const {p,m} of parcalar)for(const n of p.cevre){const [x,y]=uygula(m,...n);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  for(const [x,y] of gozler){x0=Math.min(x0,x-GOZ/2);x1=Math.max(x1,x+GOZ/2);y0=Math.min(y0,y-GOZ/2);y1=Math.max(y1,y+GOZ/2)}
  x0-=10;y0-=10;x1+=10;y1+=10;const s=boy/Math.max(x1-x0,y1-y0),c=tuval((x1-x0)*s,(y1-y0)*s),g=c.getContext('2d')!;
  for(const {p,m} of parcalar){const n=carp([s,0,0,s,-x0*s,-y0*s],m);g.setTransform(...n);g.drawImage(p.ana,-p.mx,-p.my,p.en,p.boy)}
  g.setTransform(1,0,0,1,0,0);
  for(const [x,y] of gozler){const d=GOZ*s,X=(x-x0)*s-d/2,Y=(y-y0)*s-d/2;g.drawImage(resimler.get('goz-ak')!,X,Y,d,d);const b=resimler.get('goz-bebek')!,k=d/300;g.drawImage(b,X+d/2-b.naturalWidth*k/2,Y+d/2-b.naturalHeight*k/2,b.naturalWidth*k,b.naturalHeight*k)}
  return c;
}
/** Kesim yolunu meyvenin ortasından dik geçirir (örnek resimler için). */
function duzKesik(tur:MeyveTuru,yan:0|1):Kesik{
  const im=resimler.get(tur)!,w=im.naturalWidth,h=im.naturalHeight;
  return {yol:[[w/2,-20],[w/2,h+20]],yan};
}
/** İstenen hayvanın dizilişi. yuz: kesik yüzün baktığı açı (yalnız yarım parçada). Listenin sonundaki parça en üstte durur. boy: tabakta kaç kat büyük durur. */
export interface Yuva {tur:MeyveTuru;x:number;y:number;aci?:number;yuz?:number}
const D=Math.PI;
export const ornekler:Record<Istek,{boy:number;yuvalar:Yuva[];sira:number[];goz:[Nokta,Nokta]}>={
  // İki çift eş kanat ve onları tutan muz gövde
  kelebek:{boy:1.2,yuvalar:[{tur:'elma',x:-148,y:-92,yuz:-.35},{tur:'elma',x:138,y:-92,yuz:D+.35},{tur:'portakal',x:-126,y:142,yuz:.3},{tur:'portakal',x:116,y:142,yuz:D-.3},{tur:'muz',x:4,y:24,aci:.12}],sira:[0,1,4,2,3],goz:[[-54,-112],[66,-112]]},
  // Bir kivinin iki yarısı yüzgeç, iki yaprak kuyruk olur
  balik:{boy:1.25,yuvalar:[{tur:'kivi',x:-126,y:-142,yuz:D/2},{tur:'kivi',x:-126,y:142,yuz:-D/2},{tur:'yaprak',x:102,y:-70,aci:.95},{tur:'yaprak',x:102,y:70,aci:D-.95},{tur:'portakal',x:-126,y:0}],sira:[0,1,4,2,3],goz:[[-196,-42],[-74,-42]]},
  // Bir portakalın iki yarısı ayak olur
  tavsan:{boy:1.08,yuvalar:[{tur:'yaprak',x:-68,y:-234,aci:-.2},{tur:'yaprak',x:68,y:-234,aci:.2},{tur:'portakal',x:-92,y:236,yuz:D/2},{tur:'portakal',x:92,y:236,yuz:D/2},{tur:'armut',x:0,y:34}],sira:[2,3,4,0,1],goz:[[-60,30],[60,30]]},
  tirtil:{boy:1,yuvalar:[{tur:'portakal',x:300,y:14},{tur:'kivi',x:94,y:-12},{tur:'portakal',x:-116,y:14},{tur:'kivi',x:-322,y:-14}],sira:[2,1,0,3],goz:[[-380,-44],[-264,-44]]},
};
/** Yuvaya oturan parçanın açısı: yarımda kesik yüz gövdeye döner. */
export const yuvaAcisi=(p:Parca,n:Yuva)=>{const a=n.yuz===undefined?n.aci??0:n.yuz-Math.atan2(p.bag![1],p.bag![0]);return Math.atan2(Math.sin(a),Math.cos(a))};
/** Arkadaşın istediği hayvanın küçük resmi: gerçek parçalardan kurulur. */
export function ornekResmi(istek:Istek,boy:number){
  const {yuvalar,goz}=ornekler[istek];
  return topluResim(yuvalar.map(n=>{const p=parcaKur(n.tur,n.yuz===undefined?[]:[duzKesik(n.tur,Math.cos(n.yuz)>-.01?1:0)])!;return {p,m:yerlestir(n.x,n.y,yuvaAcisi(p,n))}}),goz,boy);
}
