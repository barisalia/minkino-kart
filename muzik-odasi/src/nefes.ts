import type { Yas } from './ritim';

/** Duru'nun flütü. Sıradaki delik parlar, çocuk dokunur, nota çalar ve
 * Kino ile Zıpzıp o notayla bir dans adımı atar. Süre ölçülmez: kısa dokunuş
 * da uzun basış da doğru sayılır. Yanlış delik de ses verir, oyunu durdurmaz. */
export type NefesTuru = 'ornek'|'cocuk'|'alkis'|'final'|'bitti';
type Sonuc = 'dogru'|'baska'|'serbest'|'yok';
// Ezgi her turda uzar; son turda bütünü çalınır.
const ezgiler:Record<Yas,number[][]>={
  '2-3':[[0,1],[0,1,2],[0,1,2,3],[0,1,2,3,2]],
  '4':[[0,1,2],[0,1,2,1],[0,1,2,1,3],[0,1,2,1,3,2]],
  '5+':[[0,1,2,1],[0,1,2,1,3],[0,1,2,1,3,2],[0,1,2,1,3,2,0]],
};
/** Dört deliğin notası: Do, Mi, Sol, kalın değil ince Do. */
export const delikNotasi=[0,2,4,7];
/** Hızlı dokunuşta da nota duyulsun, Duru üflerken görülsün. */
export const enKisaNefes=260;
const vurus=480;
export class Nefes {
  readonly dizi:number[][];
  bolge:NefesTuru='ornek';
  tur=0;
  hedef=0;
  basla=0;
  /** Örnekte ve finalde kendiliğinden çalan notalar. */
  notalar:number[]=[];
  duruslar:number[]=[];
  private calan:number[]=[];
  private sesli=0;
  sis=-10000;
  yanlis=-10000;
  dokun=-10000;
  kaldir=-10000;
  aktif=false;
  /** Son basılan delik ve dans adımlarının sayısı. */
  delik=-1;
  adim=0;
  adimAni=-10000;
  constructor(readonly yas:Yas,an:number){
    this.dizi=ezgiler[yas];
    this.goster(an);
  }
  get olcu(){return this.dizi[this.tur];}
  get nota(){return delikNotasi[Math.max(0,this.delik)];}
  private gec(bolge:NefesTuru,an:number){
    this.bolge=bolge;this.basla=an;this.sesli=0;
  }
  private kur(dizi:number[],an:number){
    this.calan=dizi;
    this.notalar=dizi.map((_,i)=>an+i*vurus);
    this.duruslar=this.notalar.map((t,i)=>t+(i===dizi.length-1?720:360));
  }
  goster(an:number){
    this.gec('ornek',an);
    this.hedef=0;this.aktif=false;this.sis=-10000;
    this.kur(this.olcu,an+(this.tur?420:900));
  }
  /** O anda parlayan delik. */
  parlayan(an:number){
    if(this.bolge==='ornek'||this.bolge==='final'){
      const i=this.notalar.findIndex((t,i)=>t<=an&&an<this.duruslar[i]);
      return i<0?-1:this.calan[i];
    }
    if(this.bolge!=='cocuk')return -1;
    // Büyükler ezgiyi önce kendileri hatırlar. İlk turda ve duraksayınca delik yine parlar.
    const bekle=this.yas==='5+'&&this.tur&&an-Math.max(this.basla,this.dokun)<1700&&an-this.yanlis>1700;
    return bekle?-1:this.olcu[this.hedef];
  }
  bas(an:number,n:number):Sonuc{
    if(this.aktif||this.bolge==='final'||this.bolge==='bitti'||an-this.dokun<90)return 'yok';
    this.dokun=an;this.aktif=true;this.sis=-10000;this.delik=n;
    // Örneği dinlemeden başlayan çocuğu bekletme.
    if(this.bolge==='ornek')this.gec('cocuk',an);
    if(this.bolge!=='cocuk')return 'serbest';
    if(n!==this.olcu[this.hedef]){this.yanlis=an;return 'baska';}
    this.hedef++;this.yanlis=-10000;
    this.adim++;this.adimAni=an;
    if(this.hedef===this.olcu.length)this.gec('alkis',an);
    return 'dogru';
  }
  birak(an:number){
    if(!this.aktif)return;
    this.aktif=false;this.kaldir=an;
  }
  ilerlet(an:number,cal:(nota:number,ms:number,ileri:number)=>void){
    if(this.bolge==='ornek'||this.bolge==='final'){
      while(this.sesli<this.notalar.length&&an+140>=this.notalar[this.sesli]){
        const i=this.sesli++;
        if(an-this.notalar[i]<190)
          cal(delikNotasi[this.calan[i]],this.duruslar[i]-this.notalar[i],Math.max(0,this.notalar[i]-an));
        this.adim++;this.adimAni=this.notalar[i];
      }
      if(an>=(this.duruslar.at(-1)??0)+(this.bolge==='ornek'?220:700))
        this.gec(this.bolge==='ornek'?'cocuk':'bitti',an);
    }else if(this.bolge==='alkis'&&!this.aktif&&an-this.basla>=1300){
      if(this.tur+1<this.dizi.length){
        this.tur++;this.goster(an);
      }else{
        // Çocuğun çaldığı bütün ezgiler arka arkaya. Arkadaşlar sonuna kadar dans eder.
        this.gec('final',an);
        this.kur(this.dizi.flat(),an+500);
      }
    }
  }
  tekrarBasla(an:number){
    if(this.bolge==='ornek')this.goster(an);
    else if(this.bolge==='final'){this.gec('final',an);this.kur(this.calan,an+500);}
  }
}
