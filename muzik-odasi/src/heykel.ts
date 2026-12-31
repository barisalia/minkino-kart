import type { Yas } from './ritim';

/** Müzikli Heykel. Çocuğun çaldığı her ses Bulut'u başka türlü oynatır:
 * darbuka yürütür (hızlı çalınca koşturur), ksilofon zıplatır (ince ses yükseğe),
 * blokflüt üflendikçe döndürür, zil o anki duruşta dondurur.
 * Çalgılar sahneye tek tek gelir: 2-4 yaşta darbuka ve ksilofon, 5-6 yaşta dördü.
 * Sonda dördü de açılır, çocuk en çok on saniye kendi heykellerini yapar: oynatır,
 * istediği anda zile vurur. Aynı heykel duvara ikinci kez yazılmaz.
 * Bulut'un her duruşu çizilmiş karedir. Kod onu yalnız taşır; eğmez, germez.
 * Sesler birbirine eklenir: çömelip zıplayan daha yükseğe çıkar, koşup zıplayan ileri
 * uçar, dönerken zıplayan havada döner. */
export type Bolge='yuru'|'zipla'|'don'|'sersem'|'heykel'|'dans'|'tamam';
/** Bulut'un sekiz çizimi. 'yuru', 'kos' ve 'yan' sağa bakar, sola dönünce aynalanır. */
export type DansPozu='dur'|'comel'|'yuru'|'kos'|'yan'|'arka'|'sersem'|'zipla';
export interface Poz{ad:DansPozu;yon:number;x:number;h:number}
export interface HeykelPozu extends Poz{an:number}
export type Tepki='yok'|'yuru'|'kos'|'zipla'|'cokel'|'don'|'dondu'|'ayni'|'gidik'|'cal';

export const DARBUKA=8,FLUT=9,ZIL=10;
const ayar={
  '2-3':{adim:100,canlar:[3,5],usta:[4,6],ogren:2,nefes:1250,sus:1100,heykel:2},
  '4':{adim:72,canlar:[3,5,7],usta:[4,7,3],ogren:2,nefes:1700,sus:1700,heykel:3},
  '5+':{adim:64,canlar:[3,5,7],usta:[7,3,6],ogren:4,nefes:2150,sus:2500,heykel:4},
};
/** Ksilofonun her çubuğu Bulut'u kendi yüksekliğine çıkarır. Kalın seste yalnız çömelir. */
export const boylar=[0,10,28,50,76,104,134,166];
export const sinirlar={sol:790,sag:1290,basla:800,can:1240};
/** Dans bölümünde sahnede iki çan asılı kalır: [x, çalan en kalın çubuk]. */
export const dansCanlari=[[890,4],[1240,6]] as const;
/** Çan Bulut'un başında bu kadar kalır, sonra bir üst yere çekilir. */
export const canBekler=520;
const kosEsigi=430;
/** Kendi dansı: ilk sesten bu kadar sonra müzik biter, Bulut olduğu gibi kalır. Kapanışla on saniyeyi geçmez. */
const dansSuresi=8500,kapanis=1400;
/** Sersem Bulut duramaz: gözleri döner, sonra bir tur daha atar. */
const sersemTur=1130,sersemYuz=690;
/** Dansta duruşlar biraz uzun kalır, tek parmak zile yetişsin. */
const cokelme={ders:330,dans:760},asili={ders:240,dans:430};

export class Heykel{
  readonly yas:Yas;
  readonly toplam=5;
  /** Duvarda dolacak yer sayısı. Oyunu bilen çocuğa bir yer fazla açılır. */
  readonly hedefHeykel:number;
  readonly heykeller:HeykelPozu[]=[];
  /** Aynı duruş yeniden yapılınca duvardaki eşi sallanır. */
  ayni={no:-1,an:-9999};
  bolge:Bolge='yuru';
  basla:number;
  x=sinirlar.basla;
  yon=1;
  /** Son adım. Bulut iki darbe arasında x0'dan x1'e gider. */
  adim={an:-9999,sure:900,x0:sinirlar.basla,x1:sinirlar.basla,ayak:0,kos:false};
  h=0;
  private hiz=0;
  private hedefH=0;
  /** Koşudan zıplayınca havada ileri gider. */
  private ucus=0;
  private tut=-9999;
  cokeldi=-9999;
  /** Blokflüt: basılıyken döner. aci tam sayı olunca bir poz ilerler, 4 poz bir turdur. */
  tutuyor=false;
  nefes=0;
  aci=0;
  private birakAn=-9999;
  sersemAn=-9999;
  sersemSon=-9999;
  /** Zil: bütün sahne bu pozda kalır. */
  donuk?:Poz;
  donduAn=-9999;
  gidikAn=-9999;
  gidik=0;
  private hopAn=-9999;
  /** Dansta çıkan ilk ses. Süre buradan işler. */
  dansAn=0;
  sayi=0;
  darbukaVurusu=0;
  sonSes:number;
  readonly giris:number[]=[];
  readonly calinan=new Map<number,number>();
  readonly kullanilan=new Set<number>();
  canNo=0;
  readonly canAni=[-9999,-9999];
  canGecis=-9999;
  private canDegdi=[false,false];
  isabetsiz=0;
  kinoAn=-9999;
  kinoAdim=0;
  kinoVurus=-9999;
  private son:number;
  private readonly canDizisi:readonly number[];
  constructor(yas:Yas,an:number,usta=false){
    this.yas=yas;this.basla=this.sonSes=this.son=an;
    this.hedefHeykel=ayar[yas].heykel+(usta?1:0);
    // İkinci gelişinde çanlar başka sırayla asılır, duvara bir heykel fazla sığar.
    this.canDizisi=usta?ayar[yas].usta:ayar[yas].canlar;
    this.giris=[an];
  }
  get a(){return ayar[this.yas];}
  get tur(){return ({yuru:0,zipla:1,don:2,sersem:3,heykel:3,dans:4,tamam:4})[this.bolge];}
  /** Çalgı sahnedeyse sırası: 0 darbuka, 1 ksilofon, 2 flüt, 3 zil. */
  static yer(no:number){return no<8?1:no===DARBUKA?0:no===FLUT?2:3;}
  acik(no:number,an:number){const g=this.giris[Heykel.yer(no)];return g!==undefined&&an>=g;}
  get canlar():{x:number;nota:number;no:number}[]{
    if(this.bolge==='dans'||this.bolge==='tamam')return dansCanlari.map(([x,nota],no)=>({x,nota,no}));
    return [{x:sinirlar.can,nota:this.canDizisi[Math.min(this.canNo,this.canDizisi.length-1)],no:0}];
  }
  get sersem(){return this.bolge==='sersem'||this.son<this.sersemSon;}
  private gec(b:Bolge,an:number){this.bolge=b;this.basla=an;this.sonSes=an;this.isabetsiz=0;}
  private get dansta(){return this.bolge==='dans';}
  /** Duvar doldu ya da süre bitti: Bulut artık son duruşunda kalır. */
  private get dolu(){return this.heykeller.length>=this.hedefHeykel||this.dansAn>0&&this.son-this.dansAn>=dansSuresi;}
  /** Çanların asılacağı yükseklikler, çalınma sırasıyla. */
  get dizi(){return this.canDizisi;}
  private coz(an:number){
    if(!this.donuk)return;
    const v=this.donuk;
    this.donuk=undefined;this.x=v.x;this.h=v.h;this.hiz=this.ucus=0;this.tut=an;this.hopAn=-9999;
    this.adim={...this.adim,an:-9999,x0:v.x,x1:v.x};
    this.nefes=0;this.sersemSon=-9999;
  }
  /** 0–7 ksilofon, 8 darbuka, 10 zil. */
  vur(no:number,an:number):Tepki{
    if(!this.acik(no,an)||this.bolge==='tamam')return 'yok';
    if(this.dansta&&!this.dansAn)this.dansAn=an;
    this.sonSes=an;this.calinan.set(no,an);this.sayi++;
    if(no===DARBUKA)this.darbukaVurusu++;
    this.kullanilan.add(Heykel.yer(no));
    // Son heykel de yapıldı: ses çıkar ama poz bozulmaz, oyun kendi biter.
    if(this.dolu&&this.donuk)return 'cal';
    if(no!==ZIL&&this.bolge!=='heykel'){this.kinoVurus=an;this.kinoAdim=no===DARBUKA?1:2;}
    if(no===ZIL)return this.dondur(an);
    if(this.bolge==='heykel')return this.gidikla(an);
    if(this.bolge==='sersem')return 'cal';
    this.coz(an);
    // Yere ait bir hareket gelince Bulut havada oyalanmaz, hemen iner.
    if(this.h>0&&(no===DARBUKA||no<=1)){this.tut=-9999;this.hiz=Math.max(this.hiz,1.1);}
    const donuyor=this.tutuyor||this.aci>=1;
    this.sersemSon=-9999;this.hopAn=-9999;
    if(no===DARBUKA){
      if(!this.tutuyor)this.aci=0;
      const ara=an-this.adim.an,kos=ara<=kosEsigi;
      const sure=Math.max(170,Math.min(kos?420:640,ara));
      const boy=this.a.adim*(kos?1.45:1);
      let x1=this.x+this.yon*boy;
      if(this.bolge==='yuru')x1=Math.min(sinirlar.can,x1);
      else if(this.bolge!=='dans')x1=this.x;
      else if(x1>sinirlar.sag||x1<sinirlar.sol){this.yon*=-1;x1=this.x+this.yon*boy;}
      this.adim={an,sure,x0:this.x,x1,ayak:1-this.adim.ayak,kos};
      return kos?'kos':'yuru';
    }
    const kosuyor=this.adim.kos&&an-this.adim.an<this.adim.sure+850;
    const yay=an-this.cokeldi<900&&this.h<2;
    if(this.h<2)this.ucus=0;
    this.adim.an=-9999;
    if(no<=1){
      if(!this.tutuyor)this.aci=0;
      this.cokeldi=an;this.isabetsiz++;return 'cokel';
    }
    this.cokeldi=-9999;
    this.hedefH=boylar[no]*(yay?1.3:1);this.tut=an+(this.dansta?asili.dans:asili.ders);
    if(kosuyor&&this.dansta){
      if(this.x+this.yon*230>sinirlar.sag||this.x+this.yon*230<sinirlar.sol)this.yon*=-1;
      this.ucus=this.yon*.36;
    }
    if(!donuyor)this.aci=0;
    if(this.h<2){this.canDegdi=[false,false];}
    if(this.bolge==='zipla'&&no<this.canlar[0].nota)this.isabetsiz++;
    return 'zipla';
  }
  private gidikla(an:number):Tepki{
    this.gidikAn=an;
    // Her ses heykeli kıpırdatır. Üçüncüden sonra sessizlik yeniden başlamaz, çocuk takılmaz.
    if(++this.gidik<=3)this.basla=an;
    return 'gidik';
  }
  private dondur(an:number):Tepki{
    this.tutuyor=false;
    if(this.donuk)return this.bolge==='heykel'?this.gidikla(an):'cal';
    const p=this.poz(an);
    this.donuk=p;this.donduAn=an;
    if(this.dansta){
      // Aynı duruş iki kez sayılmaz.
      const no=this.heykeller.findIndex(h=>h.ad===p.ad);
      if(no>=0){this.ayni={no,an};return 'ayni';}
      this.heykeller.push({...p,an});
    }
    if(this.bolge==='sersem'){this.gidik=0;this.gec('heykel',an);}
    return 'dondu';
  }
  ufle(an:number):boolean{
    if(!this.acik(FLUT,an)||this.tutuyor||this.bolge==='tamam')return false;
    if(this.dansta&&!this.dansAn)this.dansAn=an;
    this.sonSes=an;this.calinan.set(FLUT,an);this.sayi++;this.kullanilan.add(2);
    this.kinoVurus=an;this.kinoAdim=2;
    if(this.bolge==='heykel'){this.gidikla(an);return true;}
    if(this.bolge==='sersem'||this.dolu&&this.donuk)return true;
    this.coz(an);
    this.adim.an=-9999;this.sersemSon=-9999;
    this.tutuyor=true;
    return true;
  }
  birak(an:number){
    if(!this.tutuyor)return;
    this.tutuyor=false;this.birakAn=this.sonSes=an;
    this.aci=Math.floor(this.aci)%4;
  }
  /** Bulut'a dokunuldu mu? Gıdıklanır: ayaktayken çömelip kıkırdar, heykelken titrer. Oyunu ilerletmez, geriletmez. */
  dokun(x:number,y:number,taban:number,an:number){
    const b=this.poz(an),ust=taban-b.h;
    if(this.bolge==='tamam'||Math.abs(x-b.x)>150||y>ust+20||y<ust-450||an-this.gidikAn<700)return false;
    this.gidikAn=an;
    if(!this.donuk&&!this.tutuyor&&this.h<2)this.cokeldi=an;
    return true;
  }
  /** Bir kare ilerlet. Çana değince cal(çan), nefes bitince ufKes çağrılır. */
  ilerlet(an:number,cal:(can:number)=>void,ufKes:()=>void):Bolge{
    const dt=Math.min(50,Math.max(0,an-this.son));this.son=an;
    if(!this.donuk){
      const p=Math.min(1,(an-this.adim.an)/this.adim.sure);
      if(p>=0&&this.adim.an>0)this.x=this.adim.x0+(this.adim.x1-this.adim.x0)*(1-(1-p)**2);
      if(this.ucus&&this.h>4)this.x=Math.max(sinirlar.sol,Math.min(sinirlar.sag,this.x+this.ucus*dt));
      if(an<this.tut){this.h+=(this.hedefH-this.h)*(1-Math.exp(-dt/52));this.hiz=0;}
      else if(this.h>0){this.hiz+=.0021*dt;this.h=Math.max(0,this.h-this.hiz*dt);if(!this.h){this.ucus=0;if(this.adim.an<0&&an-this.cokeldi>400)this.cokeldi=an-(this.dansta?cokelme.dans:cokelme.ders)+180;}}
      for(const c of this.canlar){
        const y=boylar[c.nota]*.93;
        if(this.h>=y&&Math.abs(this.x-c.x)<92&&!this.canDegdi[c.no]&&this.canVar(an)){
          this.canDegdi[c.no]=true;this.canAni[c.no]=an;cal(c.no);
          if(this.bolge==='zipla'){this.canNo++;this.canGecis=an;this.isabetsiz=0;this.basla=an;}
        }else if(this.h<y*.7)this.canDegdi[c.no]=false;
      }
      if(this.tutuyor){
        this.nefes+=dt;this.sonSes=an;
        this.aci+=dt*(.0056+.0064*Math.min(1,this.nefes/1300));
        if(this.nefes>=this.a.nefes){
          this.tutuyor=false;ufKes();this.sersemAn=an;this.nefes=0;this.aci=0;
          if(this.bolge==='don'){this.gec('sersem',an);this.giris[3]=an+250;}
          else this.sersemSon=an+1900;
        }
      }else{
        this.nefes=Math.max(0,this.nefes-dt*.35);
        // Yarım kalan dönüş bir süre öyle durur, sonra Bulut kendisi önüne döner.
        if(this.aci>0&&this.h>4)this.aci+=dt*.013;
        else if(this.aci>0&&an-this.birakAn>1500){this.aci+=dt*.009;if(this.aci>=4)this.aci=0;}
      }
    }
    if(this.bolge==='yuru'&&this.x>=sinirlar.can-6){
      this.x=sinirlar.can;this.giris[1]=an+60;this.gec('zipla',an);
    }else if(this.bolge==='zipla'&&this.canNo>=this.canDizisi.length&&an-this.canGecis>900){
      if(this.a.ogren>2){this.giris[2]=an+60;this.gec('don',an);}
      else{this.giris[2]=an+250;this.giris[3]=an+600;this.dansaGec(an);}
    }else if(this.bolge==='heykel'&&an-this.basla>=this.a.sus){
      this.dansaGec(an);
    }else if(this.bolge==='dans'&&this.dolu){
      // Süre dolunca müzik susar, Bulut o an nasılsa öyle heykel olur.
      if(!this.donuk){if(this.tutuyor){this.birak(an);ufKes();}this.dondur(an);}
      else if(an-this.donduAn>=kapanis)this.bolge='tamam';
    }
    return this.bolge;
  }
  private dansaGec(an:number){
    this.coz(an);this.h=0;this.adim.an=this.cokeldi=-9999;this.hopAn=this.kinoAn=an;this.sayi=0;
    this.kullanilan.clear();this.gec('dans',an);
  }
  /** Geri okuna basıldı: çocuk heykelini yaptıysa dansını bitirmiş sayılır. */
  bitir(){
    if(!this.dansta||!this.heykeller.length)return false;
    this.bolge='tamam';return true;
  }
  /** Çan bir üst yüksekliğe çekilirken bir an çalmaz. */
  private canVar(an:number){return this.bolge!=='zipla'||this.canNo<this.canDizisi.length&&an-this.canGecis>canBekler+300;}
  /** Sahnenin saati. Zil çalınca Kino ve Zıpzıp da bu anda kalır. */
  saat(an:number){return this.donuk?this.donduAn:an;}
  poz(an:number):Poz{
    if(this.donuk)return this.donuk;
    const {x,h,yon}=this,duz={x,h,yon:1};
    // Yeniden kıpırdayınca iki kez hoplar: çömel, zıpla.
    const hop=an-this.hopAn;
    if(hop>=0&&hop<1000){
      const p=(hop%500-140)/360;
      return p<0?{...duz,ad:'comel'}:{...duz,ad:'zipla',h:Math.sin(Math.PI*p)*70};
    }
    if(this.sersem){
      const t=(an-this.sersemAn)%sersemTur;
      return t<sersemYuz?{...duz,h:0,ad:'sersem'}:{...this.donus((t-sersemYuz)/110,x,0)};
    }
    if(this.tutuyor)return this.donus(this.aci,x,h);
    if(h>5)return this.aci>=1?this.donus(this.aci,x,h):this.ucus?{ad:'kos',yon,x,h}:{...duz,ad:'zipla'};
    if(an-this.cokeldi<(this.dansta?cokelme.dans:cokelme.ders))return {...duz,ad:'comel'};
    const g=an-this.adim.an;
    if(g>=0&&g<this.adim.sure){
      const {kos,sure}=this.adim,p=g/sure;
      // Koşuda iki ayağı yerden kesilir, yürürken biri hep basar.
      if(kos)return p<.62?{ad:'kos',yon,x,h:Math.sin(Math.PI*p/.62)*14}:{ad:'yuru',yon,x,h};
      return {ad:p>=.18&&p<.7?'yuru':'yan',yon,x,h};
    }
    // Dansta son hareket biraz sürer: koşan yerinde koşar, yürüyen ayağını havada tutar.
    if(this.dansta&&g>=0&&g<this.adim.sure+850){
      const {kos,sure}=this.adim,t=(g-sure)%260;
      return !kos?{ad:'yuru',yon,x,h}:t<160?{ad:'kos',yon,x,h:Math.sin(Math.PI*t/160)*14}:{ad:'yuru',yon,x,h};
    }
    if(this.aci>=1)return this.donus(this.aci,x,h);
    return {...duz,ad:'dur'};
  }
  /** Kendi çevresinde: önden, sağdan, arkadan, soldan. */
  private donus(aci:number,x:number,h:number):Poz{
    const f=Math.floor(aci)%4;
    return {ad:(['dur','yan','arka','yan'] as const)[f],yon:f===3?-1:1,x,h};
  }
  /** Parmağın göstereceği çalgı. Ksilofonda kesirli sayı, parmağın kaydığı yeri verir. */
  ipucu(an:number):{no:number;tut?:boolean}|undefined{
    if(this.tutuyor)return;
    const bos=an-this.sonSes;
    switch(this.bolge){
      case 'yuru':return bos>900||this.sayi===0&&bos>500?{no:DARBUKA}:undefined;
      case 'zipla':{
        if(bos<1500||this.canNo>=this.canDizisi.length)return;
        if(this.isabetsiz>=2)return {no:this.canlar[0].nota};
        const p=(bos-1500)%2300/1700;
        return {no:Math.min(7,Math.max(0,p*7))};
      }
      case 'don':return bos>700?{no:FLUT,tut:true}:undefined;
      case 'sersem':return bos>900?{no:ZIL}:undefined;
      case 'dans':{
        if(this.dolu)return;
        if(bos<(this.sayi?1500:1300))return;
        // Oynattıysa sıra zilde. Donduysa daha az çaldığı bir çalgı yanar.
        if(!this.donuk&&this.sayi&&bos<9000)return {no:ZIL};
        const s=[0,1,2].find(i=>!this.kullanilan.has(i))??this.heykeller.length%3;
        return s===0?{no:DARBUKA}:s===1?{no:5}:{no:FLUT,tut:true};
      }
    }
  }
}
