import type { Sahne } from './cizim';
import { CanliTren, canYolu, tepeBoyu, tepeEni, vagonlar, type Dost } from './tren';
import ray from '../../assets/ingilizce/abc/tren-ray.webp';
import istasyon from '../../assets/ingilizce/abc/peron-istasyon.webp';
import inek from '../../assets/etkinlik/koro/inek.webp';
import inekSoyle from '../../assets/etkinlik/koro/inek-soyle.webp';

const yeni=import.meta.glob<string>('../../assets/muzik-odasi/prova9/*.webp',{eager:true,query:'?url',import:'default'});
/** Bu oyunun çizimleri. Adları öbür provalarla karışmasın diye "tr-" ile başlar. */
export const trenResimleri:Record<string,string>={
  'tr-ray':ray,'tr-istasyon':istasyon,'tr-inek':inek,'tr-inek-soyle':inekSoyle,
  ...Object.fromEntries(Object.entries(yeni).map(([yol,adres])=>['tr-'+yol.split('/').at(-1)!.replace('.webp',''),adres])),
};
/** Yola çıkmadan yüklenenler. */
export const trenAdlari=[...Object.keys(trenResimleri),'bulut-can','mino-trampet','mila-tef','zipzip-vur','trampet','darbuka',...canYolu,
  ...Array.from({length:6},(_,i)=>'kutla-'+i)];

/** Ray, çimenin üstündeki çizgi. Çanlar öndeki çimende durur. */
export const rayY=700,canTaban=1040;
export const canYerleri=[862,1186];
const canBoyu=272,canEni=canBoyu*310/579;
const lokoEn=600,lokoBoy=382,vagonEn=320;

export interface Firca {
  c:CanvasRenderingContext2D;
  resim(ad:string):HTMLImageElement;
  temas(x:number,y:number,rx:number,ry:number):void;
  /** ince: sırası gelmemiş ama dokunulur olanın hattı. */
  hat(ad:string,en:number,boy:number,ciz:()=>void,ince?:boolean):void;
  parmak(x:number,y:number):void;
  /** Ekranda görünen ilk ve son x, sahne biriminde. */
  sol:number;
  sag:number;
}
/** Kamera: lokomotifin ekrandaki yeri ve tepedeki yükseliş. */
export class TrenKamera {
  x=1400;
  y=0;
  private an=-1;
  izle(h:CanliTren,an:number){
    const hedef=h.bolge==='sec'?1400:h.bolge!=='sur'?1452:h.inek!=='uyur'&&!h.tepede?1390:h.inekYaninda&&h.hizliSay?1330:1200;
    const y=h.yol(h.yer-180)*.78;
    if(this.an<0){this.x=hedef;this.y=y;}
    const dt=Math.min(100,an-this.an);
    this.x+=(hedef-this.x)*(1-Math.exp(-dt/520));
    this.y+=(y-this.y)*(1-Math.exp(-dt/160));
    this.an=an;
  }
}
/** Arkadaşların çalma pozları: [vuruş, kalkış, dinlenme]. Hücre, ölçek ve ayak noktası. */
const pozlar:Record<Dost,{dosya:string;w:number;sutun:number;k:number;ax:number;ay:number;kalk:number;vur:number;in:number;dur:number}>={
  bas:{dosya:'mino-trampet',w:1024,sutun:3,k:.33,ax:556,ay:960,kalk:1,vur:2,in:4,dur:0},
  darbuka:{dosya:'zipzip-vur',w:1024,sutun:3,k:.325,ax:540,ay:968,kalk:1,vur:3,in:4,dur:0},
  tef:{dosya:'mila-tef',w:887,sutun:4,k:.37,ax:450,ay:845,kalk:2,vur:4,in:5,dur:3},
};
function kare(h:CanliTren,d:Dost,an:number){
  const p=pozlar[d];
  let onceki=9999,sonraki=9999;
  for(const t of h.vuruslar[d]){if(t<=an)onceki=Math.min(onceki,an-t);else sonraki=Math.min(sonraki,t-an);}
  if(onceki<95)return p.vur;
  if(sonraki<110)return p.kalk;
  if(onceki<190)return p.in;
  if(h.kayiyor)return p.kalk;
  if(h.inis||h.bolge==='alkis')return Math.floor(an/190)%2?p.kalk:p.dur;
  return p.dur;
}
/** Arkadaş ile çalgısı. Ayakları (0,0) noktasında, boyu 300. */
function dost(f:Firca,h:CanliTren,d:Dost,an:number){
  const c=f.c,p=pozlar[d],no=kare(h,d,an),vurdu=no===p.vur;
  c.drawImage(f.resim(p.dosya),no%p.sutun*p.w,Math.floor(no/p.sutun)*p.w,p.w,p.w,-p.ax*p.k,-p.ay*p.k,p.w*p.k,p.w*p.k);
  if(d==='bas')c.drawImage(f.resim('trampet'),-79,-84+(vurdu?5:0),158,91);
  if(d==='darbuka'){
    c.drawImage(f.resim('darbuka'),-54,-84+(vurdu?5:0),108,131);
    // Patiler derinin üstüne insin.
    if(vurdu)c.drawImage(f.resim(p.dosya),350,1024+700,330,120,(350-p.ax)*p.k,(700-p.ay)*p.k,330*p.k,120*p.k);
  }
}
const gecen=(h:CanliTren,an:number,gec:number)=>{
  // Vuruş lokomotiften arkaya doğru dalga gibi yayılır.
  const t=an-Math.max(...h.canlar)-gec;
  return t>=0&&t<230?Math.sin(Math.PI*t/230):0;
};
export function trenCiz(f:Firca,s:Sahne,h:CanliTren,kamera:TrenKamera){
  const c=f.c,an=s.an;
  kamera.izle(h,an);
  const kx=kamera.x-h.yer,ky=kamera.y;
  /** Yol boyunca bir noktanın ekrandaki yeri. */
  const X=(x:number)=>x+kx,Y=(x:number)=>rayY-h.yol(x)+ky;
  // Gök ve uzak tepeler ağır akar.
  const fon=f.resim('tr-fon-uzun'),fe=4096,kay=((-h.yer*.3)%fe-fe)%fe;
  for(let x=kay-200;x<2048;x+=fe)if(x+fe>0)c.drawImage(fon,x,ky*.32-92,fe+1,1152+92);
  c.drawImage(fon,2000,1100,2,2,-10,rayY-30+ky*.32,2068,1152);
  const gorunur=(x:number,en:number)=>X(x)+en>f.sol&&X(x)-en<f.sag;
  // İstasyonlar rayın arkasında.
  h.duraklar.forEach((x,i)=>{
    const yer=x+(i===1?-330:-420);
    if(gorunur(yer,330))c.drawImage(f.resim('tr-istasyon'),X(yer)-300,rayY-12-453+ky,600,453);
  });
  if(X(h.tepe)<f.sag&&X(h.tepe+tepeEni)>f.sol){
    c.drawImage(f.resim('tr-tepe'),X(h.tepe),rayY+ky+7-14-tepeBoyu);
  }
  // Yakındaki otlar trenle aynı hızda geçer: gidişin hızı yerden de okunur.
  for(let i=Math.floor((h.yer-1500)/470);i*470<h.yer+1000;i++){
    const x=i*470+(i*i*97%210),y=880+(i*i*61%190);
    if(gorunur(x,60))c.drawImage(f.resim('tr-ot'),X(x)-36,y-22+ky*.2);
  }
  raylar(f,h,X,Y);
  for(const d of h.dumanlar){
    const t=an-d.an;if(t<0)continue;
    const p=t/1000,b=(.45+.75*(1-(1-p)**2))*(.8+(d.an%3)*.13);
    c.save();c.globalAlpha=Math.min(1,(1-p)*2.6);
    c.translate(X(d.x)-26*p,Y(d.x)+d.y-190*(1-(1-p)**2)-20);c.scale(b,b);
    c.drawImage(f.resim('tr-duman'),-78,-63,156,126);c.restore();
  }
  // En arkadaki vagondan öne doğru; bağlantı kancaları üst üste oturur.
  for(let i=vagonlar.length-1;i>=0;i--)vagon(f,h,an,i,X,Y);
  lokomotif(f,h,an,X,Y);
  if(gorunur(h.tavsan.x,200))tavsan(f,h,an,X(h.tavsan.x),Y(h.tavsan.x)+100,Math.atan2(Y(h.tavsan.x+20)-Y(h.tavsan.x-20),40));
  if(gorunur(h.kaplumbaga.x,200))kaplumbaga(f,h,an,X(h.kaplumbaga.x),780+ky*.2);
  if(h.inek==='uyur'&&gorunur(h.inekYeri,300)){
    // İnek çanla birlikte ninni gibi soluk alır; hızlanınca yerinde kıpırdar.
    const k=an-h.kipir<420?Math.sin((an-h.kipir)/24)*8*(1-(an-h.kipir)/420):0;
    const t=an-h.sonCan,nefes=t<1500?Math.sin(Math.PI*Math.min(1,t/760))*.03:.018*(1+Math.sin(an/620));
    f.temas(X(h.inekYeri),770+ky*.2,188,17);
    c.save();c.translate(X(h.inekYeri)+k,773+ky*.2);c.scale(1-nefes*.4,1+nefes);
    c.drawImage(f.resim('tr-inek-uyur'),-205,-240,410,240);c.restore();
  }else if(h.inek==='sicrar'){
    const x=h.yer+vagonlar[2]+(h.binis.bas!==undefined&&h.binen.length>2?66:0),y=Y(x)-108;
    const yer=h.inekKonumu(an,{x,y}),t=an-h.inekAni;
    c.save();c.translate(X(yer.x),yer.y);c.rotate(.09*Math.sin(t/70));
    c.drawImage(f.resim('tr-inek-sicra'),-126,-344,252,344);c.restore();
  }
  // Durakta bekleyenler önde, çocuğun parmağının altında.
  const ip=h.ipucu(an);
  for(const d of h.kalanlar){
    // Yalnız seçim sırasında öndeler: aşağıdan zıplayıp gelir, tren kalkınca iner. Çanlarla üst üste binmezler.
    const x=h.bekleyen[d],t=an-h.basla-(h.bolge==='sec'?80+dostSirasi(d)*120:0);
    if(h.bolge!=='sec'&&(h.bolge!=='sur'||t>=330||!h.durakNo))continue;
    const p=Math.max(0,Math.min(1,t/(h.bolge==='sec'?440:330)));
    const as=h.bolge==='sec'?420*(1-(1-(1-p)**3*(1-1.9*p))):420*p*p,yanan=ip?.dost===d;
    f.temas(X(x),onTaban+2+as,118,15);
    c.save();c.translate(X(x),onTaban+as);
    const b=yanan?1.05+.025*Math.sin(an/150):1;c.scale(b,b);
    if(h.bolge==='sec'&&h.binen.length===h.durakNo){
      f.hat('tren-'+d,330,340,()=>dost(f,h,d,-1e6),!yanan);
    }
    dost(f,h,d,an);c.restore();
    if(yanan)f.parmak(X(x)+10,onTaban-80);
  }
  h.binen.forEach((d,i)=>{
    const t=an-h.binis[d]!;
    if(t>=560)return;
    const p=Math.max(0,t/560),e=p*p*(3-2*p),bas=h.bekleyen[d],son=h.yer+vagonlar[i]+yanYer(h,i);
    const ilk=h.bolge==='son'?1440:onTaban;
    c.save();c.translate(X(bas+(son-bas)*e),ilk+(Y(son)-otur-ilk)*e-230*Math.sin(Math.PI*p));
    c.rotate(.22*Math.sin(Math.PI*2*p));dost(f,h,d,an);c.restore();
  });
  if(h.calinir)canlar(f,h,an,ip?.can);
  for(const t of h.kutlama)konfeti(f,an-t,t);
}
/** Vagonda oturanların ayağı raydan bu kadar yukarıda. */
const otur=112;
/** Durakta seçilmeyi bekleyenlerin ayağı. */
const onTaban=996;
const dostSirasi=(d:Dost)=>d==='bas'?0:d==='darbuka'?1:2;
const yanYer=(h:CanliTren,i:number)=>i===2&&h.inek!=='uyur'?-62:0;
function raylar(f:Firca,h:CanliTren,X:(x:number)=>number,Y:(x:number)=>number){
  const c=f.c,im=f.resim('tr-ray'),k=.42,tam=1600*k;
  const parca=(x:number,en:number,egri:boolean)=>{
    const u=((x%tam)+tam)%tam;
    if(X(x)>f.sag+60||X(x)+en<f.sol-60)return;
    if(!egri){c.drawImage(im,u/k,28,en/k,88,X(x),Y(x)-1,en+.8,88*k);return;}
    c.save();c.translate(X(x),Y(x));c.rotate(Math.atan2(Y(x+en)-Y(x),en));
    c.drawImage(im,u/k,28,(en+3)/k,88,0,-1,en+3,88*k);c.restore();
  };
  const bas=h.yer-1500;
  for(let x=Math.floor(bas/tam)*tam;x<h.yer+1100;){
    const tepede=x+1>h.tepe&&x<h.tepe+tepeEni;
    const sinir=tepede?24:x<h.tepe?Math.min(h.tepe-x,tam-((x%tam)+tam)%tam):tam-((x%tam)+tam)%tam;
    const en=Math.max(1,Math.min(sinir,tam-((x%tam)+tam)%tam));
    parca(x,en,tepede);x+=en;
  }
}
/** Aracı iki tekerinin bastığı yere göre oturtur. */
function arac(f:Firca,x:number,teker:number,hop:number,X:(x:number)=>number,Y:(x:number)=>number,ciz:()=>void){
  const c=f.c,a=Y(x-teker),b=Y(x+teker);
  c.save();c.translate(X(x),(a+b)/2);c.rotate(Math.atan2(b-a,2*teker));c.translate(0,-hop);ciz();c.restore();
}
function vagon(f:Firca,h:CanliTren,an:number,i:number,X:(x:number)=>number,Y:(x:number)=>number){
  const tos=an-h.kayis,x=h.yer+vagonlar[i]+(tos<700?26*(i+1)*Math.exp(-tos/170)*Math.sin(tos/52):0),c=f.c;
  if(X(x)+240<f.sol)return;
  const g=gecen(h,an,70+i*55),kay=h.kayiyor?Math.sin(an/38+i)*3:0;
  arac(f,x,96,g*5+kay,X,Y,()=>{
    const d=h.binen[i],indi=d?an-h.binis[d]!-560:-1;
    if(i===2&&h.inek==='trende'){
      const v=an-(h.vuruslar.inek.at(-1)??-9999),mo=v>=0&&v<760;
      c.save();c.translate(d?64:0,-otur+26-g*8);c.scale(1+(mo?.03:0),1+(mo?.05*Math.sin(Math.PI*v/760):0));
      c.drawImage(f.resim(mo?'tr-inek-soyle':'tr-inek'),-104,-338,208,338);c.restore();
    }
    if(d&&indi>=0){
      const bas=indi<240?Math.sin(Math.PI*indi/240)*.09:0;
      c.save();c.translate(yanYer(h,i),-otur-g*9);c.scale(1+bas,1-bas);
      if(h.kayiyor)c.rotate(.12+.03*Math.sin(an/60+i));
      else if(tos<1300)c.rotate(.13*Math.exp(-tos/420)*Math.sin(tos/95+i));
      dost(f,h,d,an);c.restore();
    }
    const im=f.resim('tr-vagon-'+i);c.drawImage(im,-vagonEn/2,-vagonEn*im.height/im.width,vagonEn,vagonEn*im.height/im.width);
  });
}
function lokomotif(f:Firca,h:CanliTren,an:number,X:(x:number)=>number,Y:(x:number)=>number){
  const c=f.c,g=gecen(h,an,0);
  arac(f,h.yer,190,g*6+(h.kayiyor?Math.sin(an/40)*4:0),X,Y,()=>{
    c.drawImage(f.resim('tr-lokomotif'),-lokoEn/2,-lokoBoy,lokoEn,lokoBoy);
    // Bulut pencereden sarkar; gövdesi pencerenin eşiğinde biter, çanlı kolu dışarı uzanır.
    const [l,r]=[an-h.canlar[0],an-h.canlar[1]],no=h.inis&&an%360<180||h.bolge==='alkis'?5:l<210&&l<=r?2:r<210?4:l<330?1:r<330?3:0;
    const k=.385,x=-160,esik=-lokoBoy+203;
    c.save();c.beginPath();
    c.rect(x-300,-lokoBoy-120,600,esik+lokoBoy+120);
    if(no)c.rect(x-300,-lokoBoy-120,216,520),c.rect(x+84,-lokoBoy-120,220,520);
    c.clip();
    const im=f.resim('bulut-can');
    c.drawImage(im,no%3*1000,Math.floor(no/3)*1006,1000,1006,x-500*k,esik-505*k-g*7,1000*k,1006*k);
    c.restore();
  });
}
/** Ayağı yere basan, yana dönebilen küçük arkadaş. */
function arkadas(f:Firca,ad:string,x:number,y:number,boy:number,yon:number,don=0,kalk=0){
  const im=f.resim(ad),en=boy*im.width/im.height,c=f.c;
  f.temas(x,y+2,en*.4*(1-Math.min(.5,kalk/90)),9);
  c.save();c.translate(x,y-kalk);c.rotate(don);c.scale(yon,1);c.drawImage(im,-en/2,-boy,en,boy);c.restore();
}
function kaplumbaga(f:Firca,h:CanliTren,an:number,x:number,y:number){
  // İnek uyanırsa kabuğuna çekilir.
  if(h.inek!=='uyur'||an-h.kipir<650){
    const t=an-Math.max(h.kipir,h.inekAni);
    arkadas(f,'tr-kabuk',x,y,104,1,t<500?.07*Math.sin(t/32)*(1-t/500):0);return;
  }
  const yurur=h.kaplumbaga.x<h.inekYeri-330,p=an/900*Math.PI*2;
  arkadas(f,'tr-kaplumbaga',x,y,132,1,yurur?.045*Math.sin(p):0,yurur?4*Math.abs(Math.sin(p)):0);
}
function tavsan(f:Firca,h:CanliTren,an:number,x:number,y:number,egim:number){
  const t=h.tavsan;
  if(an-t.durdu<60){
    // Her sıçrayışta bir gövde boyu yol alır.
    const p=t.kosu/170%1;
    arkadas(f,p<.22?'tr-tavsan-1':p<.62?'tr-tavsan-2':'tr-tavsan-3',x,y,p<.22?138:132,t.yon,egim,34*Math.sin(Math.PI*p));return;
  }
  // Treni bekler: arada zıplayıp çağırır.
  const p=(an-t.durdu)%1500,zip=p>700&&p<1240;
  arkadas(f,zip?'tr-tavsan-zipla':'tr-tavsan-1',x,y,zip?176:138,zip?1:-1,zip?0:egim,zip?62*Math.sin(Math.PI*(p-700)/540):0);
}
/** Öndeki iki çan. Sıradaki çanın hattı yanar; istenen hızda sırayla. */
function canlar(f:Firca,h:CanliTren,an:number,ipucu?:number){
  const c=f.c,gel=h.bolge==='sur'?1-(1-Math.max(0,Math.min(1,(an-h.basla-260)/360)))**3:1;
  for(const no of [0,1]){
    const d=an-h.canlar[no],x=canYerleri[no],yanan=ipucu===no;
    const kalk=d<430?Math.sin(Math.PI*d/430)*34:0,don=d<900?.42*Math.exp(-d/260)*Math.sin(d/47)*(no?1:-1):0;
    f.temas(x,canTaban-3+(1-gel)*330,60-kalk*.5,10);
    c.save();c.translate(x,canTaban-kalk+(1-gel)*330);
    c.translate(0,-canBoyu);c.rotate(don);c.translate(0,canBoyu);
    const b=d<200?1+.09*Math.sin(Math.PI*d/200):yanan?1.05:1;c.scale(b,b);
    // Dokunulur olduğu hep belli: ince hat her an durur, sırası gelende ve çalanda kalınlaşır.
    f.hat('tren-can-'+no,canEni,canBoyu,()=>c2(f,no),!yanan&&d>=200);
    c2(f,no);c.restore();
    if(yanan)f.parmak(x+4,canTaban-150);
  }
}
const c2=(f:Firca,no:number)=>f.c.drawImage(f.resim(canYolu[no]),-canEni/2,-canBoyu,canEni,canBoyu);
function konfeti(f:Firca,t:number,tohum:number){
  if(t<0||t>=1000)return;
  const c=f.c,p=t/1000,bx=560+(Math.floor(tohum)*137)%940;
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9+tohum%7,r=40+230*(1-(1-p)**2),d=34+(i%3)*9;
    c.save();c.globalAlpha=Math.min(1,(1-p)*2.4);
    c.translate(bx+Math.cos(a)*r,300+Math.sin(a)*r*.7+190*p*p);c.rotate(i+t*.005);
    c.drawImage(f.resim('kutla-'+i%6),-d/2,-d/2,d,d);c.restore();
  }
}
