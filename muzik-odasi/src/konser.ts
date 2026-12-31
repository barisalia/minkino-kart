import type { Yas } from './ritim';
import type { Tini } from './perde';
import type { Jest, Partisyon } from './partisyon';

export type Calan = Tini|'piyano'|'tef';
export interface Yer { kim:string; ad:Calan; x:number; y:number; olcek:number }
// Aynı sıra hem dokunma bölgelerini hem sahne çizimini yönetir.
export const yerler:Yer[]=[
  {kim:'Kino',ad:'ksilofon',x:470,y:520,olcek:.6},
  {kim:'Mino',ad:'bas',x:975,y:505,olcek:.68},
  {kim:'Bulut',ad:'el-cani-kirmizi',x:1350,y:512,olcek:.78},
  {kim:'Duru',ad:'flut',x:440,y:880,olcek:.84},
  {kim:'Lokum',ad:'piyano',x:745,y:850,olcek:.77},
  {kim:'Mila',ad:'tef',x:1285,y:850,olcek:.79},
  {kim:'Zıpzıp',ad:'darbuka',x:1560,y:900,olcek:.86}
];
export const isim:Record<Calan,string>={
  ksilofon:'Ksilofon',bas:'Bas davul','el-cani-kirmizi':'Kırmızı çan',flut:'Blokflüt',
  piyano:'Piyano',tef:'Tef',darbuka:'Darbuka'
};
type Bolge='yerles'|'birlikte'|'yonet'|'alkis'|'bitti';
type Cal=(ad:Calan,nota:number,ms:number,sure?:number,kenar?:boolean)=>void;
const ayarlar={
  '2-3':{sira:[1,2,5],adim:750,katilim:3},
  '4':{sira:[1,3,6,2,5],adim:626,katilim:5},
  '5+':{sira:[1,2,6,4,3,5],adim:534,katilim:7}
};
export const konserAdimi=(yas:Yas)=>ayarlar[yas].adim;
const mila=5;
export const dinlemeEsigi=430;

/** Dört zamanlık bir soru, ardından aynı yerlerde tef yanıtı. Çocuk
 * dilerse bu yanıtı dinlerken yeni ölçüde başka bir soru çalabilir. */
export class TefYankisi{
  private onceki=0;
  private yazilan=-1;
  soru=0;
  ayarlandi=false;
  cevap(olcu:number){
    return olcu>this.yazilan&&this.soru?this.soru:this.onceki;
  }
  hazirRitim(){
    if(!this.ayarlandi)this.onceki=0b1010;
    this.ayarlandi=true;
  }
  vur(v:number){
    this.ayarlandi=true;
    const olcu=Math.floor(v/4);
    if(olcu!==this.yazilan){
      this.onceki=this.cevap(olcu);
      this.yazilan=olcu;
      this.soru=0;
    }
    this.soru|=1<<(v%4);
  }
  cal(v:number){return v>=0&&!!(this.cevap(Math.floor(v/4))&(1<<(v%4)));}
  basa(){
    this.onceki=this.soru||this.onceki;
    this.soru=0;
    this.yazilan=-1;
  }
}
// Frère Jacques, ilk sekiz ölçü. Esler omuz hareketi ile sesi birlikte durdurur.
// Bas, piyano ve çanlar melodinin her sesini ikiye katlamaz.
const ezgi=[0,1,2,0, 0,1,2,0, 2,3,4,-1, 2,3,4,-1,
  4,4,2,0, 4,4,2,0, 0,4,0,-1, 0,4,0,-1];
const yildiz=[0,0,4,4,5,5,4,-1,3,3,2,2,1,1,0,-1,4,4,3,3,2,2,1,-1,
  4,4,3,3,2,2,1,-1,0,0,4,4,5,5,4,-1,3,3,2,2,1,1,0,-1];
function nota(ad:Calan,v:number,motif:number[],ikinci:boolean){
  if(v<0)return -1;
  const i=v%(ikinci?yildiz.length:ezgi.length);
  if(ikinci){
    if(ad==='ksilofon')return i%16<8?yildiz[i]:-1;
    if(ad==='flut')return i%16>=8?yildiz[i]:-1;
    if(ad==='piyano')return i%2===0?yildiz[i]:-1;
    if(ad==='el-cani-kirmizi')return i%16===0?0:-1;
  }
  switch(ad){
    case 'ksilofon':return i<16?ezgi[i]:i%4===0?ezgi[i]:-1;
    case 'flut':return i>=16?ezgi[i]:(i%4===2?ezgi[i]:-1);
    case 'piyano':return i%4===0?0:i%4===2?4:-1;
    case 'bas':return motif.length&&i%8<4?(motif[i%4]??-1):i%2===0?0:-1;
    case 'tef':return i%2===1?0:-1;
    case 'el-cani-kirmizi':return i%8===0?0:-1;
    case 'darbuka':return i%4===3?1:-1;
  }
}

export class Topluluk{
  private readonly tempo:number;
  kendi=false;
  private carpan=1;
  private sonSesAni=-Infinity;
  private gecis?:{son:number;baslangic:number;adim:number};
  get hiz(){return this.carpan;}
  get adim(){return (this.kendi&&this.kaset?this.kaset.adim:this.tempo)/this.carpan;}
  readonly sira:number[];
  readonly hedef:number;
  readonly yardim:number;
  bolge:Bolge='yerles';
  etkin=0;
  baslangic:number;
  degisim:number;
  surukle?:{id:number;x:number;y:number};
  sonTef=-9000;
  sonTam=-9000;
  vurus=0;
  dogru=0;
  secilen=-1;
  secimAni=-9000;
  readonly motif:number[];
  private readonly ekSes:number[];
  readonly susan=new Set<number>();
  tutulan?:{id:number;i:number;an:number};
  private ornek?:{an:number;nota:number};
  private tek=-1;
  get solo(){return this.tek;}
  susuyor(i:number){return this.tek>=0?this.tek!==i:this.susan.has(i);}
  tut(i:number,id:number,an:number){
    if(!this.serbest||!yerler[i]||this.tutulan||Number.isFinite(this.bitis))return false;
    this.tutulan={id,i,an};
    return true;
  }
  birak(){
    this.tutulan=undefined;
    this.ornek=undefined;
    this.tek=-1;
  }
  private dinlet(an:number,ses:Cal){
    const t=this.tutulan;
    if(!t||an-t.an<dinlemeEsigi||this.tek>=0)return;
    const i=this.tek=t.i;
    // Çalgı uzun bir es içindeyse ilk sesini bir defa duyur.
    // Sıradaki vuruş yakınsa onun kendi zamanını koru.
    const j=this.jest(i,an);
    if(j.fark<0||(j.fark<280&&!this.susan.has(i)))return;
    const ilk=this.kendi?this.kaset?.ilkSes(i):undefined;
    const nota=ilk?.nota??Math.max(0,this.nota(i,0));
    this.ornek={an,nota};
    ses(yerler[i].ad,nota,0,190,ilk?.kenar);
  }
  tefDeseni(olcu:number){
    if(this.susuyor(mila))return 0;
    if(this.tek===mila&&!this.tefYankisi.ayarlandi)return 0b1010;
    return this.tefYankisi.cevap(olcu);
  }
  private tefCal(v:number){return v>=0&&!!(this.tefDeseni(Math.floor(v/4))&(1<<(v%4)));}
  tefYankisi=new TefYankisi();
  ikinci=false;
  private son=-1;
  private hazir=0;
  private bitis=Infinity;
  private beraber=Infinity;
  readonly kaset?:Partisyon;
  private readonly kasnak:number[];
  constructor(yas:Yas,an:number,motif:number[]=[],kaset?:Partisyon,ikinciBaget:number[]=[],kenarlar:number[]=[]){
    this.kaset=kaset;
    this.motif=motif.length>1&&motif.length<=4&&motif.every(i=>Number.isInteger(i)&&i>=0&&i<=2)?[...motif]:[];
    this.ekSes=this.motif.map((n,i)=>{
      const k=ikinciBaget[i];
      return Number.isInteger(k)&&k>=0&&k<=2&&k!==n?k:-1;
    });
    this.kasnak=this.motif.map((_,i)=>kenarlar[i]??0);
    const a=ayarlar[yas];
    this.sira=a.sira;this.tempo=a.adim;this.hedef=a.katilim;
    this.baslangic=an+550;this.degisim=an;
    this.yardim=yas==='2-3'?0:yas==='4'?950:1600;
  }
  get siradaki(){return this.sira[this.etkin];}
  hazirMi(i:number){return this.sira.indexOf(i)<this.etkin;}
  zaman(an:number){
    const g=this.gecis;
    if(g&&an<g.son)return (an-g.baslangic)/g.adim;
    return (an-this.baslangic)/this.adim;
  }
  /** Ceren'in çubuğu. Sıradaki ses kartına iletilmişse o vuruşa
   * kadar önceki tempoyu sürdür. Nota atlama veya çift tetikleme olmaz. */
  tempoDegistir(an:number){
    if(!this.serbest||Number.isFinite(this.bitis)||this.gecis&&this.gecis.son>an)return false;
    const son=Math.max(an,this.sonSesAni);
    const v=this.zaman(son);
    this.gecis={son,baslangic:this.baslangic,adim:this.adim};
    this.carpan=this.carpan===1?.78:this.carpan<1?1.2:1;
    if(v>=0)this.baslangic=son-v*this.adim;
    return true;
  }
  get serbest(){return this.bolge==='yonet';}
  yonet(an:number,kendi=false){
    if(this.bolge!=='yerles'&&this.bolge!=='birlikte'&&!this.serbest)return;
    this.kendi=kendi&&!!this.kaset;
    this.tefYankisi=new TefYankisi();
    this.susan.clear();
    if(this.kendi)yerler.forEach((_,i)=>{if(!this.kaset?.calan.has(i))this.susan.add(i);});
    this.etkin=this.sira.length;
    this.bolge='yonet';this.degisim=an;
    this.surukle=undefined;
    this.bitis=Infinity;
    this.yeniden(an);
  }
  yeniden(an:number){
    if(!this.serbest)return;
    this.birak();
    this.gecis=undefined;this.sonSesAni=-Infinity;
    this.kaset?.konum(0);
    this.tefYankisi.basa();
    this.bitis=Infinity;this.sonTef=this.sonTam=-9000;
    this.vurus=this.dogru=0;
    this.baslangic=an+400;this.hazir=0;this.son=-1;
    this.secilen=-1;this.secimAni=-9000;
  }
  degis(an:number){
    if(!this.serbest)return;
    if(this.kendi){
      this.kendi=false;this.susan.clear();
    }else this.ikinci=!this.ikinci;
    this.yeniden(an);
  }
  sustur(i:number,an:number){
    if(!this.serbest||!yerler[i])return;
    if(i===mila&&this.kendi)this.tefYankisi.hazirRitim();
    if(this.susan.has(i)){
      this.susan.delete(i);this.secilen=i;this.secimAni=an;
    }else this.susan.add(i);
  }
  bitir(an:number){
    this.birak();
    if(this.serbest)this.bitis=Math.ceil(this.zaman(an)+.24);
  }
  nota(i:number,v:number){
    return nota(yerler[i].ad,v,this.motif,this.ikinci);
  }
  private baget(i:number,v:number){
    const k=i===1&&v>=0?this.ekSes[v%8]:-1;
    return k>=0?k:undefined;
  }
  jest(i:number,an:number):Jest{
    if(!this.hazirMi(i)||this.susuyor(i))return {fark:3000,nota:0};
    if(this.ornek&&an-this.ornek.an<185)return {fark:an-this.ornek.an,nota:this.ornek.nota};
    if(this.secilen===i&&an-this.secimAni<288&&!this.kendi)return {fark:an-this.secimAni,nota:0};
    const v=this.zaman(an),k=Math.floor(v);
    if(this.kendi&&this.kaset){
      if(i!==mila)return this.kaset.jest(i,v*this.kaset.adim,this.carpan);
      const once=(v-k)*this.adim,sonra=this.adim-once;
      if(sonra<255&&this.tefCal(k+1))return {fark:-sonra,nota:0};
      return {fark:this.tefCal(k)?once:3000,nota:0};
    }
    if(this.nota(i,k+1)>=0&&(k+1-v)*this.adim<230)return {fark:(v-k-1)*this.adim,nota:this.nota(i,k+1),ikinci:this.baget(i,k+1)};
    if(this.nota(i,k)>=0)return {fark:(v-k)*this.adim,nota:this.nota(i,k),ikinci:this.baget(i,k)};
    return {fark:3000,nota:0};
  }
  sec(i:number,an:number){
    if(this.bolge!=='yerles'||!yerler[i])return false;
    this.secilen=i;this.secimAni=an;
    if(this.siradaki!==i)return false;
    this.etkin++;
    this.degisim=an;
    if(this.etkin===this.sira.length){
      this.bolge='birlikte';
      this.beraber=Math.ceil(this.zaman(an));
    }
    return true;
  }
  tef(an:number){
    if((this.bolge!=='birlikte'&&!this.serbest)||an-this.sonTef<95)return false;
    this.sonTef=an;
    const v=this.zaman(an),k=this.kendi?Math.max(0,Math.round(v)):Math.round(v);
    if((this.serbest||k>=this.beraber)&&k>this.son){
      this.son=k;this.vurus++;
      if(this.kendi){
        // İlk vuruş bir davettir. Çocuk Mila'yı susturursa bu tercihi koru.
        if(!this.tefYankisi.ayarlandi)this.susan.delete(mila);
        this.tefYankisi.vur(k);
      }
      if(Math.abs(v-k)<.33){this.sonTam=an;this.dogru++;}
      // Vuruş kaçırınca topluluk bölünmez. En yakın tam ölçüde bitir.
      if(!this.serbest&&this.vurus>=this.hedef&&!Number.isFinite(this.bitis)){
        this.bitis=4*Math.ceil(Math.max(k+1,this.beraber+8)/4);
      }
    }
    return true;
  }
  /** Canlı gösterimde ekran uzun süre kare vermezse çocuk bir nota kaybetmesin.
   * Tamamlanmış vuruşları yineleme, okunmamış ilk olayı şimdi çal. Sonraki
   * notalara ve tefe aynı saat farkını uygulayarak aralıkları koru. */
  sahnede(an:number,ses:Cal){
    if(this.serbest&&this.kendi&&this.kaset&&!Number.isFinite(this.bitis)){
      const ilk=this.kaset.siradakiAn(this.carpan);
      const tef=this.tefCal(this.hazir)?this.hazir*this.adim:Infinity;
      const gecikme=an-this.baslangic-Math.min(ilk,tef);
      if(gecikme>85)this.baslangic+=gecikme;
    }
    this.ilerlet(an,ses);
  }
  ilerlet(an:number,ses:Cal){
    if(this.bolge==='alkis'){
      if(an-this.degisim>=3550)this.bolge='bitti';
      return;
    }
    if(this.zaman(an)>=this.bitis){
      ses('piyano',0,0);ses('ksilofon',7,0);ses('el-cani-kirmizi',0,0);
      this.bolge='alkis';this.degisim=an;return;
    }
    const cal:Cal=(ad,n,ms,sure,kenar)=>{
      this.sonSesAni=Math.max(this.sonSesAni,an+ms);
      ses(ad,n,ms,sure,kenar);
    };
    this.dinlet(an,cal);
    if(this.kendi&&this.kaset){
      this.kaset.ilerlet(an-this.baslangic,this.bitis*this.adim,(i,n,ms,sure,kenar)=>{
        if(!this.susuyor(i))cal(yerler[i].ad,n,ms,sure,kenar);
      },this.carpan);
      this.hazir=Math.max(this.hazir,Math.floor(this.zaman(an)));
      while(this.hazir<this.bitis&&this.baslangic+this.hazir*this.adim<=an+85){
        const v=this.hazir++,ms=this.baslangic+v*this.adim-an;
        if(ms>=-120&&this.tefCal(v))cal('tef',0,Math.max(0,ms));
      }
      return;
    }
    // Donma sonrasında eski vuruşları sıkıştırma. Kısa bir pencereyi önceden çal.
    this.hazir=Math.max(this.hazir,Math.floor(this.zaman(an)*2));
    while(this.hazir<this.bitis*2&&this.baslangic+this.hazir*this.adim/2<=an+110){
      const v=this.hazir++/2,ms=this.baslangic+v*this.adim-an;
      if(ms< -122)continue;
      if(v%1!==0){
        const i=v%32;
        if(!this.ikinci&&i>16&&i<24&&i%4<2&&this.hazirMi(3)&&!this.susuyor(3))cal('flut',i%4<1?5:3,Math.max(0,ms));
        continue;
      }
      yerler.forEach(({ad},i)=>{
        if(!this.hazirMi(i)||this.susuyor(i))return;
        const n=this.nota(i,v);
        const kenar=ad==='bas'?this.kasnak[v%8]??0:0;
        if(n>=0)cal(ad,n,Math.max(0,ms),undefined,!!(kenar&1));
        const diger=this.baget(i,v);
        if(diger!==undefined)cal(ad,diger,Math.max(0,ms),undefined,!!(kenar&2));
      });
    }
  }
  duraklat(an:number){
    this.birak();
    const v=this.zaman(an);
    if(this.gecis&&an<this.gecis.son&&v>=0)this.baslangic=an-v*this.adim;
    this.gecis=undefined;this.sonSesAni=-Infinity;
    if(this.kendi&&this.kaset)this.kaset.konum(v*this.kaset.adim);
    this.hazir=Math.max(0,Math.ceil(v*(this.kendi?1:2)));
    this.surukle=undefined;
  }
}
