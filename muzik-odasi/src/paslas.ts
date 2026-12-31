import type { Yas } from './ritim';

// 0, 1, 2 bas, trampet ve zil. "-" tam vuruş sus. Her satırda
// çocuğa ayrılmış yerler hem örnek hem çalma sırasında aynı kutuda.
type Orgu=readonly [string,readonly number[]];
const oruntuler:Record<Yas,Orgu[]>={
  '2-3':[['0000',[3]],['0202',[1,3]],['1122',[1,3]],['001122',[1,3,5]]],
  '4':[['0101',[1,3]],['002002',[2,5]],['0-10-1',[2,5]],['120120',[1,2,5]],['00120012',[2,3,6,7]]],
  '5+':[['001001',[2,5]],['01-201-2',[3,7]],['102102',[1,2,4,5]],['0-120-12',[2,3,6,7]],['01201102',[2,3,6,7]],['0120-012',[1,2,5,6,7]]],
};
export type PasDurum='ornek'|'birlikte'|'bekle'|'alkis'|'son';
export type Isaret={ses:number;fark:number};
type Tetik=(ses:number,ms:number,ince:boolean)=>void;
export class Paslasma {
  readonly yas:Yas;
  readonly cevir:number;
  readonly toplam:number;
  tur=0;
  bolge:PasDurum='ornek';
  adim=0;
  bas=0;
  dizi:number[]=[];
  yerler:readonly number[]=[];
  dolu=new Set<number>();
  private oncekiDolu=new Set<number>();
  agir=0;
  gizle=false;
  private hazir=0;
  private sonDokunus=-1000;
  private gecis=0;
  constructor(yas:Yas, tekrar:number, an:number){
    this.yas=yas;
    this.toplam=oruntuler[yas].length;
    this.cevir=Math.max(0,tekrar-1)%3;
    this.kur(an);
  }
  private kur(an:number){
    const [oruntu,yerler]=oruntuler[this.yas][this.tur];
    this.dizi=[...oruntu].map(n=>n==='-'?-1:(Number(n)+this.cevir)%3);
    this.yerler=yerler;
    this.dolu.clear();this.agir=0;
    this.gizle=this.yas==='5+'&&this.tur>=2;
    this.goster(an);
  }
  private baslat(an:number){
    this.bas=an;
    this.hazir=0;
    this.adim=Math.round(({'2-3':965,'4':764,'5+':606}[this.yas]-this.tur*17)*(1+this.agir*.17));
  }
  goster(an:number,yavas=false){
    if(yavas){this.agir=Math.min(2,this.agir+1);this.gizle=false;}
    this.baslat(an+635);this.bolge='ornek';
  }
  get kalan(){return this.yerler.find(i=>!this.dolu.has(i))??-1;}
  get hedef(){return this.bas+this.adim*this.kalan;}
  get son(){return this.bas+this.dizi.length*this.adim;}
  get pay(){return this.adim*(this.yas==='2-3'?.54:this.yas==='4'?.41:.34);}
  get gorunsun(){return !this.gizle||this.bolge!=='birlikte';}
  mino(i:number){
    return this.bolge==='ornek'||(this.bolge==='birlikte'&&(!this.yerler.includes(i)||this.oncekiDolu.has(i)));
  }
  indis(an:number){
    if(this.bolge==='bekle')return this.kalan;
    if(this.bolge==='alkis'||this.bolge==='son')return -1;
    return Math.min(Math.floor((an-this.bas+Math.min(124,this.adim*.18))/this.adim),this.dizi.length-1);
  }
  private alkis(an:number){
    this.bolge='alkis';this.gecis=an+1610;
  }
  vur(ses:number,an:number){
    if(this.bolge!=='bekle'&&this.bolge!=='birlikte'||this.kalan<0||an-this.sonDokunus<105)return 'dinle';
    this.sonDokunus=an;
    const i=this.kalan;
    if(this.bolge!=='bekle'&&an<this.hedef-this.pay)return 'erken';
    if(this.dizi[i]!==ses){this.gizle=false;return 'farkli';}
    this.dolu.add(i);
    if(this.kalan<0){
      if(this.bolge==='bekle'||i===this.dizi.length-1)this.alkis(an);
      return 'tam';
    }
    if(this.bolge==='bekle'){
      // Kaçırılan notadan sonra başka bir ritme atlama. Çocuğun vurduğu
      // andan yeniden say, bir sonraki notaya biraz daha süre ver.
      this.agir=Math.min(2,this.agir+1);
      this.baslat(an);this.bas-=i*this.adim;
      this.hazir=i+1;this.bolge='birlikte';
    }
    return 'tam';
  }
  ilerlet(an:number,tetik:Tetik):Isaret|undefined{
    if(this.bolge==='alkis'){
      if(an>=this.gecis){
        if(++this.tur>=this.toplam)this.bolge='son';
        else this.kur(an);
      }
      return;
    }
    if(this.bolge==='son'||this.bolge==='bekle')return;
    if(this.bolge==='birlikte'&&this.kalan>=0&&an>this.hedef+this.pay){
      this.bolge='bekle';this.gizle=false;
      return;
    }
    if(an>=this.son){
      if(this.bolge==='ornek'){
        this.bolge='birlikte';this.oncekiDolu=new Set(this.dolu);this.baslat(an+540);
      }else if(this.kalan<0)this.alkis(an);
      return;
    }
    while(this.hazir<this.dizi.length&&this.bas+this.adim*this.hazir<=an+106){
      const i=this.hazir++,ses=this.dizi[i],ms=this.bas+i*this.adim-an;
      if(ms< -133||ses<0)continue;
      if(this.mino(i))tetik(ses,ms,false);
      else tetik(i%2?4:0,ms,true);
    }
    const i=Math.round((an-this.bas)/this.adim);
    const fark=an-this.bas-i*this.adim;
    // “Dolu” yanıtı aynı turda ikinci bir vuruş gibi oynatma.
    if(i>=0&&i<this.hazir+1&&i<this.dizi.length&&this.dizi[i]>=0&&
        this.mino(i)&&fark>=-247&&fark<=268)return {ses:this.dizi[i],fark};
  }
}

