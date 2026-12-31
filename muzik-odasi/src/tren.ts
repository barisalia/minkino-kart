import type { Yas } from './ritim';

/** Bulut'un Çanlı Treni. Çocuk iki çanı çalar, tren tam onun hızında gider:
 * uyuyan ineğin yanından yavaş, tepeden hızlı. Trene binen her arkadaş da
 * çocuğun vuruşuna uyar. Hızı belirleyen tek şey çocuğun elidir. */
export type Dost='bas'|'darbuka'|'tef';
export type Durum='sec'|'sur'|'son'|'alkis'|'bitti';
export type Vurucu=Dost|'inek';
/** Trende o an çalınacak ses. bekle: şimdiden sonra kaç ms. */
export type Ses={calgi:'davul'|'darbuka'|'tef'|'inek'|'can';ses:number;guc:number;bekle:number};
export type Haber='kim'|'cal'|'yavas'|'uyudu'|'uyandi'|'hizli'|'kaydi'|'yuppi'|'geldik'|'inek'|'puf'|'kay';
export const canAdi=['Kırmızı çan','Sarı çan'];
export const canYolu=['el-cani-kirmizi','el-cani-sari'];
export const dostlar:Dost[]=['bas','darbuka','tef'];
export const dostAdi:Record<Dost,string>={bas:'Mino',darbuka:'Zıpzıp',tef:'Mila'};

/** Bir çan vuruşunda alınan yol. */
export const adim=132;
/** Vagonların lokomotife uzaklığı: önce iki arkadaş, en arkada boş vagon. */
export const vagonlar=[-452,-768,-1084];
export const tepeEni=2400,tepeBoyu=266;
const ayarlar:Record<Yas,{uyanir:number;tahammul:number;tepe:number}>={
  // uyanir: bundan sık vuruş ineği uyandırır. tepe: bundan seyrek vuruş treni tepeye çıkarmaz.
  '2-3':{uyanir:300,tahammul:4,tepe:640},
  '4':{uyanir:370,tahammul:3,tepe:520},
  '5+':{uyanir:470,tahammul:3,tepe:350},
};
const egimEnCok=tepeBoyu*Math.PI/tepeEni;
const yumusa=(p:number)=>p<=0?0:p>=1?1:p*p*(3-2*p);

export class CanliTren {
  bolge:Durum='sec';
  basla=0;
  /** Lokomotifin ortası, yol boyunca. */
  yer=0;
  hiz=0;
  /** Son vuruşların arası, ms. Müziğin hızı bu. */
  ara=620;
  sonCan=-10000;
  canlar=[-10000,-10000];
  say=0;
  binen:Dost[]=[];
  binis:Partial<Record<Dost,number>>={};
  /** Durakta bekleyenlerin yeri. */
  readonly bekleyen:Record<Dost,number>;
  vuruslar:Record<Vurucu,number[]>={bas:[],darbuka:[],tef:[],inek:[]};
  readonly inekYeri:number;
  readonly durak:number;
  readonly tepe:number;
  readonly son:number;
  readonly duraklar:number[];
  durakNo=0;
  inek:'uyur'|'sicrar'|'trende'='uyur';
  inekAni=-10000;
  kipir=-10000;
  gecti=false;
  hizliSay=0;
  kayis=-10000;
  kayiyor=false;
  inis=false;
  tepeBitti=false;
  dumanlar:{x:number;y:number;an:number}[]=[];
  kutlama:number[]=[];
  sevinc=-10000;
  finalSay=0;
  readonly a:{uyanir:number;tahammul:number;tepe:number};
  private saat:number;
  private yolda=0;
  private dedi=new Set<Haber>();
  private takilan=0;
  private geride=false;
  constructor(readonly yas:Yas,an:number,ters=false){
    this.a={...ayarlar[yas]};
    this.saat=this.basla=an;
    // İkinci gelişte önce tepe, sonra inek.
    [this.inekYeri,this.durak,this.tepe,this.son]=ters?[5150,3900,820,7250]:[1560,3080,3620,7050];
    this.duraklar=[0,this.durak,this.son];
    this.kaplumbaga.x=this.inekYeri-1060;this.tavsan.x=this.tepe-120;
    this.bekleyen={bas:0,darbuka:0,tef:0};
    this.dizil();
  }
  /** Binmeyenler sıradaki durakta yan yana bekler. */
  private dizil(){
    const kalan=dostlar.filter(d=>!this.binen.includes(d)),bas=this.duraklar[this.durakNo];
    kalan.forEach((d,i)=>{this.bekleyen[d]=bas+(kalan.length===3?[-740,-380,-20]:kalan.length===2?[-600,-140]:[-930])[i];});
  }
  get kalanlar(){return dostlar.filter(d=>!this.binen.includes(d));}
  get calinir(){return this.bolge==='sur'||this.bolge==='son';}
  /** İneğin yanından geçerken yavaş çalınır. */
  get inekYaninda(){return this.inek==='uyur'&&this.yer>this.inekYeri-420&&this.yer<this.inekYeri+980;}
  get tepede(){return !this.tepeBitti&&this.yer>this.tepe-260;}
  /** O yerde istenen vuruş aralığı. El ve parıltı bu hızda gösterir. */
  get istenen(){return this.inekYaninda?900:this.tepede?290:540;}
  yol(x:number){
    const p=(x-this.tepe)/tepeEni;
    return p<=0||p>=1?0:tepeBoyu*Math.sin(Math.PI*p)**2;
  }
  egim(x:number){
    const p=(x-this.tepe)/tepeEni;
    return p<=0||p>=1?0:tepeBoyu*Math.PI/tepeEni*Math.sin(2*Math.PI*p);
  }
  kaplumbaga={x:0};
  tavsan={x:0,kosu:0,yon:1 as 1|-1,durdu:-9999};
  private de(h:Haber,haber:(h:Haber)=>void){
    if(this.dedi.has(h))return;
    this.dedi.add(h);haber(h);
  }
  private gec(b:Durum,an:number){this.bolge=b;this.basla=an;}
  /** Arkadaşa dokununca çalgısını çalıp trene atlar. */
  bindir(d:Dost,an:number){
    if(this.bolge!=='sec'||this.binen.includes(d)||an-this.basla<250||this.binen.length>this.durakNo)return false;
    this.binen.push(d);this.binis[d]=an+330;
    this.vuruslar[d].push(an,an+170);
    return true;
  }
  /** Bir çan sesi. Dönen dizi, trendekilerin aynı vuruşa kattığı sesler. */
  vur(no:0|1,an:number):Ses[]|undefined{
    if(!this.calinir)return;
    const once=an-this.sonCan;
    this.canlar[no]=an;
    // İki elle birden vurmak tek adımdır.
    if(once<80)return [];
    if(once>1500)this.ara=this.inekYaninda?800:560;
    else this.ara=this.ara*.4+once*.6;
    this.sonCan=an;
    if(this.inekYaninda&&this.yer>this.inekYeri-150){
      if(once<this.a.uyanir){this.hizliSay++;this.kipir=an;}
      else if(once<1500)this.hizliSay=Math.max(0,this.hizliSay-1);
    }
    if(this.bolge==='son'){this.finalSay++;this.kutlama.push(an);}
    return this.vurus(an,Math.min(620,this.ara));
  }
  /** Tren bir adım atar: duman çıkar, arkadaşlar kendi vuruşunu yapar. */
  private vurus(an:number,ara:number):Ses[]{
    const n=this.say++,cift=n%2===0,sesler:Ses[]=[];
    this.dumanlar.push({x:this.yer+205,y:-395,an});
    if(this.dumanlar.length>9)this.dumanlar.shift();
    const ekle=(v:Vurucu,calgi:Ses['calgi'],ses:number,guc:number,bekle:number)=>{
      if(v!=='inek'&&(this.binis[v]===undefined||an<this.binis[v]!+620))return;
      const liste=this.vuruslar[v];liste.push(an+bekle);
      if(liste.length>8)liste.shift();
      sesler.push({calgi,ses,guc,bekle});
    };
    ekle('bas','davul',cift?0:1,cift?.8:.55,0);
    ekle('darbuka','darbuka',cift?0:1,.52,cift?0:ara/2);
    if(!cift)ekle('darbuka','darbuka',1,.4,ara*.75);
    ekle('tef','tef',0,cift?.3:.5,cift?ara/2:0);
    if(this.inek==='trende'&&n%4===3)ekle('inek','inek',0,.7,0);
    return sesler;
  }
  /** Sahnedeki bütün hareket. cal: çanlar kendiliğinden çalınca (tepeden inerken). */
  ilerlet(an:number,haber:(h:Haber)=>void,cal:(sesler:Ses[])=>void){
    let kalan=Math.min(400,an-this.saat);
    this.saat=an;
    while(kalan>0){const dt=Math.min(16,kalan);kalan-=dt;this.adimla(an-kalan,dt/1000,haber,cal);}
    this.dumanlar=this.dumanlar.filter(d=>an-d.an<1000);
    this.kutlama=this.kutlama.filter(t=>an-t<1000);
  }
  /** Hız arkadaşları: kaplumbağa ineğe kadar ağır ağır, tavşan tepeye koşarak yolu gösterir. */
  private yurut(an:number,dt:number){
    const k=this.kaplumbaga,t=this.tavsan;
    if(this.yer>k.x-480&&k.x<this.inekYeri-330&&this.inek==='uyur')k.x+=146*dt;
    const doruk=this.tepe+tepeEni/2-20,hedef=Math.max(this.tepe-120,Math.min(doruk,this.yer+300));
    const v=this.yer>this.tepe-560?Math.max(-900,Math.min(this.kayiyor?700:760,(hedef-t.x)*7)):0;
    if(Math.abs(v)>30){t.x+=v*dt;t.kosu+=Math.abs(v)*dt;t.yon=v<0?-1:1;t.durdu=an;}
  }
  private adimla(an:number,dt:number,haber:(h:Haber)=>void,cal:(sesler:Ses[])=>void){
    this.yurut(an,dt);
    if(this.bolge==='sec'){
      if(this.durakNo?an-this.basla>1500&&this.binen.length===1:an-this.basla>500)this.de('kim',haber);
      const son=this.binen.at(-1);
      if(this.binen.length>this.durakNo&&son&&an>this.binis[son]!+640){
        this.gec('sur',an);this.sonCan=-10000;this.durakNo++;this.geride=true;
        if(this.durakNo===1)this.de('cal',haber);
      }
      return;
    }
    if(this.bolge==='alkis'){if(an-this.basla>1500)this.gec('bitti',an);return;}
    if(this.bolge==='bitti')return;
    if(this.bolge==='son'){
      if(this.finalSay>=20||this.finalSay>=14&&an-this.sonCan>420||this.finalSay>=6&&an-this.basla>7500&&an-this.sonCan>420||an-this.basla>9000&&an-Math.max(this.basla,this.sonCan)>3000){
        this.gec('alkis',an);this.sevinc=an;
      }
      return;
    }
    const hedef=this.duraklar[this.durakNo];
    // Binmeyenler ekrandan inince kestirmeden sıradaki durağa koşar.
    if(this.geride&&an-this.basla>450){this.geride=false;this.dizil();}
    this.inekle(an,haber);
    const egim=this.egim(this.yer);
    if(this.kayiyor){
      // Yeterince hızlı çalınmadı: tren tepeden geri kayar, dipte hoplayıp durur.
      this.hiz+=(-640-this.hiz)*(1-Math.exp(-dt/.32));
      this.yer+=this.hiz*dt;
      if(this.yer<=this.tepe-40){
        this.yer=this.tepe-40;this.hiz=0;this.kayiyor=false;this.kayis=an;this.takilan=0;this.sonCan=-10000;
        this.a.tepe*=1.6;
        // Dipte vagonlar birbirine toslar, bacadan duman topu çıkar.
        for(let i=0;i<4;i++)this.dumanlar.push({x:this.yer+150+i*38,y:-380+(i%2)*34,an:an+i*45});
        haber('kaydi');
      }
      return;
    }
    if(this.inis){
      // Tepeden aşağı çanlar kendi kendine çalar, müzik trenle birlikte hızlanır.
      this.hiz=Math.min(860,this.hiz+(egim<0?Math.max(420,-egim*2600):-260)*dt);
      this.yer+=this.hiz*dt;this.yolda+=this.hiz*dt;
      if(this.yolda>=adim*1.15){
        this.yolda=0;
        const no=this.say%2;
        this.canlar[no]=an;
        cal([{calgi:'can',ses:no,guc:.6,bekle:0},...this.vurus(an,1000*adim*1.15/this.hiz)]);
      }
      if(this.yer>this.tepe+tepeEni-60&&(this.hiz<520||this.hiz>=Math.sqrt(Math.max(0,2*330*(hedef-this.yer))))){this.inis=false;this.tepeBitti=true;this.sonCan=an-300;this.ara=420;}
      return;
    }
    const sessiz=an-this.sonCan;
    let v=sessiz<Math.max(420,this.ara*1.55)?1000*adim/this.ara:0;
    if(this.inek==='sicrar')v=Math.min(v,110);
    // Durağa yaklaşınca tren kendisi yavaşlar.
    v=Math.min(v,Math.sqrt(Math.max(0,2*330*(hedef-this.yer))));
    // Dik yer yolun beşte birinde başlar: yavaş çalan da biraz tırmanır, sonra geri kayar.
    if(egim>0)v-=1000*adim/this.a.tepe*egim/egimEnCok*yumusa(((this.yer-this.tepe)/tepeEni-.08)/.14);
    this.hiz+=(v-this.hiz)*(1-Math.exp(-dt/(v>this.hiz?.13:.24)));
    this.yer+=this.hiz*dt;
    if(this.yer<this.tepe-40&&this.yer>this.tepe-900)this.de('hizli',haber);
    if(egim>.05){
      if(this.hiz<26)this.takilan+=dt;else this.takilan=Math.max(0,this.takilan-dt*2);
      if(this.hiz<-30||this.takilan>.75){this.kayiyor=true;haber('kay');}
    }
    if(!this.tepeBitti&&this.yer>this.tepe+tepeEni/2+30){
      this.inis=true;this.yolda=0;this.hiz=Math.max(this.hiz,200);this.sevinc=an;haber('yuppi');
    }
    if(hedef-this.yer<4){
      this.yer=hedef;this.hiz=0;
      if(this.durakNo===this.duraklar.length-1){
        // Son durakta bekleyen arkadaş da boş yere atlar, topluluk tamamlanır.
        this.gec('son',an);
        for(const d of this.kalanlar){this.binen.push(d);this.binis[d]=an+250;}
        this.sonCan=-10000;
        this.de('geldik',haber);
      }else this.gec('sec',an);
    }
  }
  private inekle(an:number,haber:(h:Haber)=>void){
    if(this.inek==='uyur'){
      if(this.yer>this.inekYeri-700)this.de('yavas',haber);
      if(this.hizliSay>=this.a.tahammul){
        this.inek='sicrar';this.inekAni=an;haber('inek');
        return;
      }
      if(!this.gecti&&this.yer>this.inekYeri+980){this.gecti=true;this.de('uyudu',haber);}
    }else if(this.inek==='sicrar'){
      if(an-this.inekAni>520)this.de('uyandi',haber);
      if(an-this.inekAni>1500){this.inek='trende';this.vuruslar.inek.push(an);haber('inek');}
    }
  }
  /** Sıçrayan inek: önce olduğu yerde havaya, sonra yay çizerek son vagona. */
  inekKonumu(an:number,varis:{x:number;y:number}){
    const t=an-this.inekAni,bas={x:this.inekYeri,y:770};
    if(t<620){const p=t/620;return {x:bas.x,y:bas.y-210*Math.sin(p*Math.PI*.62)};}
    const p=yumusa((t-620)/880),ilk=bas.y-210*Math.sin(Math.PI*.62);
    return {x:bas.x+(varis.x-bas.x)*p,y:ilk+(varis.y-ilk)*p-150*Math.sin(Math.PI*p)};
  }
  /** Sırası gelen çan ya da arkadaş. Çalmaya başlayınca el çekilir. */
  ipucu(an:number):{can?:0|1;dost?:Dost}|undefined{
    if(this.bolge==='sec'&&this.binen.length===this.durakNo){
      const k=this.kalanlar,t=an-this.basla;
      return t<1300?undefined:{dost:k[Math.floor((t-1300)/1150)%k.length]};
    }
    if(!this.calinir||this.kayiyor||this.inis||an-this.basla<400)return;
    if(an-this.sonCan<(this.inekYaninda?1500:950))return;
    return {can:Math.floor((an-this.basla)/this.istenen)%2 as 0|1};
  }
  duraklat(an:number){this.saat=an;this.hiz=0;this.sonCan=-10000;}
}
