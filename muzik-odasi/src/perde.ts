import type { Yas } from './ritim';

export const tinilar=['bas','flut','el-cani-kirmizi','ksilofon','darbuka'] as const;
export type Tini=typeof tinilar[number];
export const ad:Record<Tini,string>={
 bas:'Bas davul',flut:'Blokflüt','el-cani-kirmizi':'Çan',ksilofon:'Ksilofon',darbuka:'Darbuka'
};
/** Perde açılınca çocuk çalgıyı kendi eliyle çalar; her çalgının işi başka. */
export const elIsi:Record<Tini,'vur'|'ufle'|'salla'|'kaydir'|'ikiEl'>={
 bas:'vur',flut:'ufle','el-cani-kirmizi':'salla',ksilofon:'kaydir',darbuka:'ikiEl'
};
const vurusSayisi:Record<Tini,number>={bas:4,flut:4,'el-cani-kirmizi':5,ksilofon:5,darbuka:6};
/** Perdenin ortası, halkanın ve Zıpzıp'ın yeri; çalgılar önde durur.
 * onTaban, enUzun: öne gelen çalgının yeri ve boyu. Sahnedeki arkadaşın ayakları (y 700) hep açıkta kalır; telefonda çalgının pembe hattı ekranın altına değmez.
 * ip, ipBoy: halkanın deliği sahnenin sağ direğine (x 1559–1640) sığar; direğin çizgileri kırmızının arkasında kalır. */
export const yer={orta:1084,ip:1599.5,ipBoy:.84,halka:628,zipTaban:1026,zipBoy:.92,taban:1012,buyuk:1.15,onTaban:1018,enUzun:274};
/** Yanlış çalgı Zıpzıp'a uçar, üç kez çalar, yerine döner. */
export const saka={konus:300,vurus:[0,560,1120],don:1760,sure:2100,takildi:3300};
/** Perdenin sözleri (ses-metinleri.json, perde-…). */
export const sozler=['kim','cek','ip','takildi','vur','ufle','salla','kaydir','ikiEl','iki','kalan','sustu','susan'].map(a=>'perde-'+a);
/** Tutulan flütte her nefes payı bir nota sayılır. */
export const nefesAraligi=430;
type Bolge='dinle'|'tahmin'|'burun'|'bulundu'|'cek'|'aciliyor'|'cevap'|'alkis'|'bitti';
type Dinlet=(ses:Tini,ms:number,nota:number)=>void;
type Olay={an:number;ses:Tini;nota:number};
/** tek: kim çalıyor. iki: birlikte çalan iki çalgının ikisi de bulunur. sustu: üçü çalarken biri susar. */
export type Tur={tip:'tek'|'iki'|'sustu';kadro:Tini[];hedefler:Tini[];liste:Tini[]};
/** aralik: tek çalgının vuruş arası; vurus: birlikte çalarken bir vuruş (ms). */
const zorluk={'2-3':{aralik:820,vurus:640},'4':{aralik:680,vurus:560},'5+':{aralik:560,vurus:440}};
/** Her gelişte başka sıra: tek · iki · iki (5-6 yaşta üç: susan, öteki, ilk turdaki). Beş arkadaş da çıkar. */
const siralar=[[0,2,4,1,3],[2,0,1,4,3],[1,0,3,2,4],[3,4,1,0,2]];
/** Sesi birbirine benzeyenler: küçükte yan yana gelmez, 5-6 yaşta ilk çeldiricidir. */
const benzer:Partial<Record<Tini,Tini>>={bas:'darbuka',darbuka:'bas','el-cani-kirmizi':'ksilofon',ksilofon:'el-cani-kirmizi'};
/** Uzun çınlayan çalgı seyrek, kısa sesli çalgı sık vurur; ikisi üst üste binince de ayrılır. */
const agirlik:Tini[]=['bas','el-cani-kirmizi','flut','ksilofon','darbuka'];
const tonlar=[0,2,4,2];
export const sevinc=1350,kapanis=480,gelis=520,ucus=700;
/** Yeni işin sözü bitmeden çalgılar başlamaz (ms). */
export const sozPayi:Record<Tur['tip'],number>={tek:0,iki:3200,sustu:3850};
const kisit=(n:number)=>Math.max(0,Math.min(1,n));
export const yumusak=(oran:number)=>.5-.5*Math.cos(Math.PI*kisit(oran));

function turlariKur(yas:Yas,tekrar:number):Tur[]{
  const s=siralar[tekrar%4].map(i=>tinilar[i]);
  const celdirici=(kadro:Tini[],adet:number,no:number)=>{
    const yakin=(t:Tini)=>kadro.some(k=>benzer[k]===t),kalan=tinilar.filter(t=>!kadro.includes(t));
    const don=kalan.map((_,i)=>kalan[(i+tekrar+no)%kalan.length]);
    return don.sort((a,b)=>(+yakin(a)-+yakin(b))*(yas==='5+'?-1:1)).slice(0,adet);
  };
  const tur=(tip:Tur['tip'],kadro:Tini[],hedefler:Tini[],no:number):Tur=>{
    if(tip==='sustu')return {tip,kadro,hedefler,liste:kadro.map((_,i)=>kadro[(i+tekrar+1)%3])};
    const liste=celdirici(kadro,tip==='iki'?1:yas==='5+'?2:1,no);
    // Doğrular her turda başka yerde durur.
    kadro.forEach((k,i)=>liste.splice((tekrar+no*2+i*2+1)%(liste.length+1),0,k));
    return {tip,kadro,hedefler,liste};
  };
  return [
    tur('tek',[s[0]],[s[0]],0),
    tur('iki',[s[1],s[2]],[s[1],s[2]],1),
    yas==='5+'?tur('sustu',[s[3],s[4],s[0]],[s[3]],2):tur('iki',[s[3],s[4]],[s[3],s[4]],2),
  ];
}

/** Duy, seç, perdeyi çek, birlikte çal. Üç tur, her turda kulağın işi başka. */
export class SahnePerdesi{
  readonly yas:Yas;
  readonly turlar:Tur[];
  readonly sure:number;
  /** Konuşma kapalıysa sözün payı beklenmez. */
  sozlu=true;
  tur=0;
  bolge:Bolge='dinle';
  basla:number;
  /** Turun açıldığı an: çalgılar aşağıdan yükselir. */
  turBasi:number;
  cek=0;
  surukle=false;
  hatalar=0;
  /** Bulunan çalgılar ve bulundukları an. */
  bulunan:Partial<Record<Tini,number>>={};
  /** Zıpzıp'a giden yanlış çalgı. */
  ters?:Tini;
  /** Çocuğun her çalgıdan çıkardığı ses sayısı. */
  sayi:Partial<Record<Tini,number>>={};
  /** Arkadaşların elleri, çanın yatay kayması ve son basılan ksilofon çubuğu. */
  poz:Partial<Record<Tini,number>>={};
  kayma=0;
  cubuk=-1;
  /** Flüte üflenen anın başı; üflenmiyorsa -1. */
  nefes=-1;
  /** Her çalgıya son dokunulan (ya da eşlik eden arkadaşın çaldığı) an. */
  sonNotalar:Partial<Record<Tini,number>>={};
  olaylar:Olay[]=[];
  private readonly vurus:number;
  private hazir=0;
  private sonNefes=0;
  private cekildi=-5000;
  private son=-3000;
  private baslangic=-1;
  private birakilan=0;
  private hatirlatma=0;
  /** Bu aşamada söylenen son söz; bazı sözler oyunda bir kez. */
  private soylenen='';
  private denen=new Set<string>();
  private kendi=0;
  constructor(yas:Yas,tekrar:number,an:number,sozlu=true){
    this.yas=yas;this.sure=zorluk[yas].aralik;this.vurus=zorluk[yas].vurus;this.sozlu=sozlu;
    this.turlar=turlariKur(yas,tekrar);
    this.basla=this.turBasi=an;
    // Önce ses: perde kapalıyken içeride biri çalar.
    this.kur(an+1100);
  }
  get toplam(){return this.turlar.length;}
  get simdiki(){return this.turlar[this.tur];}
  get tip(){return this.simdiki.tip;}
  get liste(){return this.simdiki.liste;}
  /** Perdenin arkasındaki arkadaşlar. */
  get kadro(){return this.simdiki.kadro;}
  /** Bulunacak, perde açılınca da çocuğun çalacağı çalgılar. */
  get hedefler(){return this.simdiki.hedefler;}
  private get kalanlar(){return this.hedefler.filter(t=>this.bulunan[t]===undefined);}
  get yanit(){return this.hedefler.reduce((n,t)=>n+(this.sayi[t]??0),0);}
  private get sonAn(){return this.olaylar.at(-1)?.an??-1000;}
  private get sonDokunus(){return Math.max(-3000,...this.hedefler.map(t=>this.sonNotalar[t]??-3000));}
  gerek(t:Tini){
    if(this.tip==='iki')return this.yas==='2-3'?2:t==='ksilofon'||t==='darbuka'?4:3;
    return this.yas==='2-3'?3:vurusSayisi[t];
  }
  private get eksik(){return this.hedefler.filter(t=>(this.sayi[t]??0)<this.gerek(t));}
  get ipeIzin(){return this.bolge==='tahmin'||this.bolge==='cek';}
  /** İkinci yanlışta çalgı Zıpzıp'ta takılı kalır, geriye yalnız doğrular kalır. */
  get takildi(){return this.hatalar>=2;}
  get sonTur(){return this.tur+1===this.toplam;}
  private get ara(){return this.liste.length===2?420:350;}
  x(i:number){return yer.orta+(i-(this.liste.length-1)/2)*this.ara;}
  /** Öne gelen çalgının ortası. */
  onX(t:Tini){return yer.orta+(this.hedefler.length===2?(this.hedefler.indexOf(t)?1:-1)*240:0);}
  /** 0: çalgı sırasında, 1: seçilen çalgı öne gelip büyümüş, ötekiler çekilmiş. */
  one(an:number){
    return this.bolge==='aciliyor'?yumusak((an-this.basla)/520):this.bolge==='cevap'||this.bolge==='alkis'||this.bolge==='bitti'?1:0;
  }
  private gec(b:Bolge,an:number){this.bolge=b;this.basla=an;this.soylenen='';this.kendi=0;}
  bas(y:number){
    if(!this.ipeIzin||this.surukle)return false;
    this.baslangic=y;this.cek=0;this.surukle=true;return true;
  }
  tasi(y:number){if(this.surukle)this.cek=kisit((y-this.baslangic)/140);}
  birak(an:number,iptal=false){
    if(!this.surukle)return false;
    this.surukle=false;
    const oldu=this.cek>=.33||this.cek<.08;
    this.birakilan=this.cek;this.cekildi=an;
    this.cek=0;
    if(iptal||!oldu||!this.ipeIzin)return false;
    // Seçimden sonra perdeyi çocuk açar; önceden çekerse sesi bir daha duyar.
    if(this.bolge==='cek'){this.ac(an);return true;}
    this.dinle(an);return true;
  }
  private ac(an:number){this.gec('aciliyor',an);this.goster(an+760);}
  dinle(an:number){this.gec('dinle',an);this.kur(an+430);}
  private diz(l:Olay[]){this.olaylar=l.sort((a,b)=>a.an-b.an);this.hazir=0;}
  private solo(t:number,ses:Tini,ara=this.sure):Olay[]{
    return [0,1,2].map((k,i)=>({an:t+k*ara,ses,nota:tonlar[i]}));
  }
  /** Seyrek çalan ile sık çalan sırayla girer; vuruşları hiç aynı ana düşmez. */
  private ikili(t:number,vurus:readonly (readonly number[])[]):Olay[]{
    const [agir,hizli]=[...this.kadro].sort((a,b)=>agirlik.indexOf(a)-agirlik.indexOf(b));
    return [agir,hizli].flatMap((ses,n)=>vurus[n].map((k,i)=>({an:t+k*this.vurus,ses,nota:n?[4,2][i%2]:0})));
  }
  /** Üç çalgı döner: bir, iki, üç vuruş. İki dönüşten sonra biri susar, yeri boş kalır. */
  private uclu(t:number):Olay[]{
    const susan=this.hedefler[0],[a,b]=this.kadro.filter(k=>k!==susan).sort((x,y)=>agirlik.indexOf(x)-agirlik.indexOf(y));
    const sira=agirlik.indexOf(susan)<3?[a,susan,b]:[a,b,susan],kalip=[[0],[1,1.5],[2.1,2.43,2.76]];
    return [0,1,2,3].flatMap(tur=>sira.flatMap((ses,n)=>tur>1&&ses===susan?[]:
      kalip[n].map((k,i)=>({an:t+(tur*3.6+k)*this.vurus,ses,nota:n===0?0:[4,2,4][i]}))));
  }
  /** İçeridekiler çalar. */
  private kur(t:number){
    const kalan=this.kalanlar;
    this.diz(this.tip==='sustu'?this.uclu(t):this.tip==='tek'?this.solo(t,this.hedefler[0]):
      // Biri bulunduysa ve çocuk zorlanıyorsa kalan tek başına çalar.
      kalan.length===1&&(this.yas==='2-3'||this.hatirlatma>1||this.hatalar>1)?this.solo(t,kalan[0]):
      this.ikili(t,[[0,2,4],[1,1.5,3,3.5]]));
  }
  /** Perde açılınca nasıl çalındığını gösterirler. */
  private goster(t:number){this.diz(this.tip==='iki'?this.ikili(t,[[0,2],[1,1.5]]):this.solo(t,this.hedefler[0]));}
  ip(an:number){
    if(this.surukle)return this.cek*144;
    const dt=an-this.cekildi;
    return dt<340?144*this.birakilan*(1-yumusak(dt/340)):this.bolge==='cek'?38*Math.pow(Math.max(0,Math.sin((an-this.basla)/381)),2):0;
  }
  aciklik(an:number,sessiz:boolean){
    const dt=an-this.basla;
    switch(this.bolge){
      case 'cek':return this.surukle?.8*this.cek:.8*this.birakilan*(1-yumusak((an-this.cekildi)/300));
      case 'aciliyor':return .8*this.birakilan+(1-.8*this.birakilan)*yumusak(dt/580);
      case 'cevap':case 'bitti':return 1;
      // Sıradaki arkadaş kapalı perdenin arkasında yerini alır.
      case 'alkis':return this.sonTur?1:yumusak((sevinc+kapanis-dt)/kapanis);
      // Ses kapalıysa çocuk duyamaz, içeridekileri aralıktan görür.
      case 'dinle':case 'tahmin':case 'bulundu':return sessiz?(this.tip==='tek'?.45:1)*yumusak((an-this.turBasi)/420):0;
      default:return 0;
    }
  }
  /** O çalgının perdenin arkasında inen vuruşları. */
  private inen(t:Tini,an:number){return this.olaylar.filter(o=>o.ses===t&&o.an<=an);}
  sonVurus(t:Tini,an:number){return this.inen(t,an).at(-1)?.an??-9999;}
  /** Arkadaşın karesi: dinletirken vuruşa, birlikte çalarken çocuğun eline uyar. */
  kare(t:Tini,an:number){
    const calan=this.bolge==='alkis'||this.bolge==='bitti'||
      // Çocuk çalmayı bıraktıysa arkadaşı çalıp gösterir.
      this.bolge==='cevap'&&!(this.olaylar.length&&an>=this.olaylar[0].an&&an<this.sonAn+300);
    if(calan)return t==='flut'?(this.nefes>=0||an-(this.sonNotalar.flut??-3000)<300?1:0):this.poz[t]??0;
    return t==='flut'?(an-this.sonVurus(t,an)<300?1:0):this.inen(t,an).length%2;
  }
  /** Parmağın göstereceği çalgı. */
  ipucu(an:number,sessiz:boolean):Tini|undefined{
    if(this.bolge==='cevap')return an-Math.max(this.basla-1500,this.sonDokunus)>1500&&this.nefes<0?this.eksik[0]:undefined;
    if(this.bolge==='tahmin'&&(this.takildi||sessiz||this.hatirlatma>1||an-this.basla>7200))return this.kalanlar[0];
  }
  sec(i:number,an:number):'bekle'|'burun'|'bulundu'|'buldu'{
    const t=this.liste[i],dogru=this.hedefler.includes(t);
    if(!t||an-this.son<130||this.surukle||this.bolge!=='tahmin'||this.bulunan[t]!==undefined||this.takildi&&!dogru)return 'bekle';
    this.son=an;this.sonNotalar[t]=an;
    if(!dogru){
      this.hatalar++;this.ters=t;this.gec('burun',an);
      return 'burun';
    }
    this.bulunan[t]=an;this.hatirlatma=0;
    if(this.kalanlar.length){
      // Bulunan bir kez tek başına çalar; kalanı ayırmak kolaylaşır.
      this.gec('bulundu',an);this.diz(this.solo(an+ucus,t,this.sure*.75));return 'bulundu';
    }
    this.birakilan=0;this.olaylar=[];this.gec('cek',an);return 'buldu';
  }
  /** Birlikte çalarken bir ses. */
  cal(t:Tini,an:number,poz=1-(this.poz[t]??0)){
    if(this.bolge!=='cevap'||!this.hedefler.includes(t))return false;
    this.olaylar=[];this.hazir=0;this.poz[t]=poz;this.sonNotalar[t]=an;
    this.sayi[t]=(this.sayi[t]??0)+1;
    // Tek çalgıya takılan çocuk da ilerler.
    if(!this.eksik.length||this.yanit>=12){this.nefes=-1;this.gec('alkis',an);}
    return true;
  }
  /** "Kim sustu?"da öteki arkadaşlar uyanan çalgıya katılır. */
  eslikci():Tini|undefined{const l=this.kadro.filter(t=>!this.hedefler.includes(t));return l[this.yanit%Math.max(1,l.length)];}
  eslik(t:Tini,an:number){this.poz[t]=1-(this.poz[t]??0);this.sonNotalar[t]=an;}
  ufle(an:number){
    if(this.bolge!=='cevap'||this.nefes>=0)return false;
    this.nefes=this.sonNefes=an;return this.cal('flut',an);
  }
  /** Parmak basılıyken sıradaki nota zamanı geldiyse çalar. */
  nefesSur(an:number){
    if(this.nefes<0||an-this.sonNefes<nefesAraligi)return false;
    this.sonNefes=an;return this.cal('flut',an);
  }
  nefesBirak(){this.nefes=-1;}
  /** Aşamanın sözü: yapılacak işi ilk kez gelince söyler, sonra yalnız bekleyen çocuğa. */
  private soz(an:number):string{
    const dt=an-this.basla,bir=(s:string)=>this.denen.has(s)&&this.soylenen!==s?'':s,hatirlat=this.hatirlatma===2;
    switch(this.bolge){
      case 'dinle':return this.tip!=='tek'&&this.basla===this.turBasi&&dt>=250?bir(this.tip):'';
      case 'tahmin':
        if(dt<60)return '';
        if(this.tip==='sustu')return hatirlat?'susan':bir('susan');
        if(this.tip==='iki')return this.kalanlar.length===1?(hatirlat?'kalan':bir('kalan')):'';
        return !this.hatalar&&!this.hatirlatma||hatirlat?'kim':'';
      case 'cek':return dt>=5700?'ip':!this.tur&&dt>=380&&dt<2000?'cek':'';
      case 'burun':return this.takildi&&dt>=saka.vurus[2]+saka.konus+280?'takildi':'';
      case 'cevap':{
        // Önce ilk çalgının işi; ikincisi, çocuk duraklayınca.
        const t=this.eksik[0];
        return !t||dt<60?'':!this.yanit||!(this.sayi[t]??0)&&this.nefes<0&&an-this.sonDokunus>1700?elIsi[t]:'';
      }
      default:return '';
    }
  }
  ilerlet(an:number,cal:Dinlet,soyle:(ad:string)=>void=()=>{}){
    const dt=an-this.basla,soz=this.soz(an);
    if(soz&&soz!==this.soylenen){this.soylenen=soz;this.denen.add(soz);soyle('perde-'+soz);}
    while(this.hazir<this.olaylar.length&&an+137>=this.olaylar[this.hazir].an){
      const o=this.olaylar[this.hazir++],fark=o.an-an;
      if(fark>=-230)cal(o.ses,fark,o.nota);
    }
    if(this.bolge==='dinle'||this.bolge==='aciliyor'||this.bolge==='bulundu'){
      if(an>=this.sonAn+450){
        for(const t of this.kadro)this.poz[t]=this.inen(t,an).length%2;
        this.kayma=0;this.cubuk=-1;
        this.gec(this.bolge==='aciliyor'?'cevap':'tahmin',an);
      }
    }else if(this.bolge==='burun'&&dt>=(this.takildi?saka.takildi:saka.sure))this.dinle(an);
    // Perdeye dokunmayan çocuk: içeridekiler bir daha çalar, sonra perdeyi kendileri açar.
    else if(this.bolge==='cek'&&!this.surukle&&dt>3400&&!this.kendi){this.kendi=1;this.goster(an+150);}
    else if(this.bolge==='cek'&&!this.surukle&&dt>9600)this.ac(an);
    // Çalmayan çocuğa arkadaşı çalıp gösterir.
    else if(this.bolge==='cevap'&&this.nefes<0&&this.kendi<3&&an-Math.max(this.basla,this.sonDokunus,this.sonAn)>6500){
      this.kendi++;this.diz(this.solo(an+150,this.eksik[0]));
    }
    // Çocuk seçmeden beklerse içeridekiler birkaç kez daha çalar, ikincisinde parmak gösterir.
    else if(this.bolge==='tahmin'&&dt>4200&&this.hatirlatma<5&&!this.surukle){this.hatirlatma++;this.dinle(an);}
    else if(this.bolge==='alkis'&&dt>sevinc+(this.sonTur?0:kapanis)){
      if(this.sonTur)this.gec('bitti',an);
      else{
        this.tur++;this.hatalar=this.hatirlatma=0;this.sonNotalar={};this.sayi={};this.poz={};this.bulunan={};this.ters=undefined;
        this.turBasi=an;this.gec('dinle',an);
        this.kur(an+(this.sozlu&&!this.denen.has(this.tip)?Math.max(800,sozPayi[this.tip]):800));
      }
    }
  }
  duraklat(an:number){
    this.birak(an,true);this.nefesBirak();
    this.hazir=this.olaylar.filter(o=>o.an<an).length;
  }
}
