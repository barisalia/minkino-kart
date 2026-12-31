import type { Vurus } from './ritim';

export type KasetDurum='serbest'|'kurulu'|'yaz'|'dinle'|'eslik'|'kutla';
export const sinir=15000;
export const nefesSiniri=2000;
export const nefesEnAz=130;
const kayitSiniri=192;
// En hızlı birleşik bestelerde bile çocuğun kendi eşliğine yer kalsın.
const eslikPayi=48;
// İlk 15 ses eski kayıtlardaki sırada. Piyanoda Do4–Do5 ve beş diyez.
export const piyanoIlk=15;
export const yarimSes=[0,2,4,5,7,9,11,12,1,3,6,8,10];
export const piyanoSesi=(no:number)=>261.625565*2**(yarimSes[no]/12);
export const klavye={x:438,y:653,olcek:.54};
const beyaz=[52,352,622,879,1136,1397,1650,1881,2118];
const siyah=[369,635,1150,1419,1688];
export const piyanoTuslari=[
  ...beyaz.slice(0,-1).map((sol,i)=>({sol,sag:beyaz[i+1],ust:215,alt:539,koyu:false})),
  ...siyah.map(x=>({sol:x-78,sag:x+78,ust:196,alt:395,koyu:true})),
];
export function piyanoKutu(i:number,yer=klavye){
  const {sol,sag,koyu}=piyanoTuslari[i];
  const {x,y,olcek:k}=yer;
  return [x+sol*k,y+(koyu?157:211)*k,(sag-sol)*k,(koyu?238:404)*k];
}
/** Sahne ve kayıt cihazında iki çalgının da ilk vuruşu aynı anda. */
export function defterNotalari(davul:Vurus[],ksilofon:Vurus[]){
  const giris:Vurus[]=[];
  for(const {an,ses,ikinci,kenar,ikinciKenar} of davul){
    giris.push({an:Math.round(an),ses:ses+8,...(kenar?{kenar:true}:{})});
    if(ikinci!==undefined)giris.push({an:Math.round(an),ses:ikinci+8,...(ikinciKenar?{kenar:true}:{})});
  }
  for(const {an,ses} of ksilofon)giris.push({an:Math.round(an),ses});
  return giris.sort((a,b)=>a.an-b.an);
}
/** Kayıt cihazı için tekrarları hazırla. Defteri ve kaseti değiştirme. */
export function defterParcasi(davul:Vurus[],ksilofon:Vurus[]){
  const giris=defterNotalari(davul,ksilofon);
  if(!giris.length)return [];
  const tekrar:Vurus[]=[];
  const son=giris.at(-1)!.an;
  const aralar=giris.slice(1).map((v,i)=>v.an-giris[i].an).filter(v=>v>=145).sort((a,b)=>a-b);
  const olcu=son+Math.max(420,aralar[Math.floor(aralar.length/2)]??720);
  for(let t=0;t+son<sinir&&t<olcu*8&&t<10800;t+=olcu){
    if(tekrar.length+giris.length>kayitSiniri-eslikPayi)break;
    for(const v of giris)tekrar.push({...v,an:t+v.an});
  }
  return tekrar;
}
export const tuslar=[
  {ad:'Bas davul',no:8,x:454,y:981,en:284,boy:159},
  {ad:'Trampet',no:9,x:1583,y:981,en:266,boy:159},
  {ad:'Zil',no:10,x:1580,y:804,en:262,boy:153},
  {ad:'Darbuka',no:11,x:468,y:803,en:224,boy:152},
  {ad:'Kırmızı çan',no:12,x:748,y:802,en:226,boy:153},
  {ad:'Sarı çan',no:13,x:1290,y:802,en:226,boy:153},
  {ad:'Blokflüt',no:14,x:1018,y:809,en:286,boy:144},
];
export const teypler=[{x:931,ad:'Kaydet'},{x:1026,ad:'Kaydı dinle'},{x:1124,ad:'Durdur'}];
export const bant={x:817,y:599,en:414};

function dinlemeSuresi(parca:Vurus[]){
  return Math.min(sinir+750,Math.max(1350,...parca.map(v=>v.an+Math.max(940,(v.sure??0)+250))));
}

/** İki parmağın aynı anda çıkardığı sesi ortasından bölme. */
export function notaBul(parca:Vurus[],ms:number){
  if(!parca.length)return 0;
  let i=0;
  while(i+1<parca.length&&ms>(parca[i].an+parca[i+1].an)/2)i++;
  const son=parca[i].an;
  while(i>0&&son-parca[i-1].an<=44)i--;
  return i;
}

// Çizimle temas hesabı aynı davul ölçülerini kullanır.
export const davulBoylari=[[294,190,.82],[350,190,.70],[264,203,.70]] as const;

// İki dansçının çizimlerinde alkış ve adım farklı kareler. Her iki
// teması da vuruşa bağla, aradaki pozların kendi süre oranını koru.
export function dansKaresi(d:{ms:number[];alkis:number;adim:number},t:number,vurus:number){
  const n=d.ms.length;
  if(t<0)return (d.alkis+n-1)%n;
  const ikinci=t%(2*vurus)>=vurus;
  const ilk=ikinci?d.adim:d.alkis,son=ikinci?d.alkis:d.adim;
  let toplam=0;
  for(let i=ilk;i!==son;i=(i+1)%n)toplam+=d.ms[i];
  let kalan=t%vurus/vurus*toplam;
  for(let i=ilk;i!==son;i=(i+1)%n)if((kalan-=d.ms[i])<0)return i;
  return (son+n-1)%n;
}

/** Kişisel kaset ve tek geri alma hakkı. Mikrofon olmadan, en fazla 15 saniyelik yerel notalar.
 * Kayıt ilk dokunuşla başlar. Dinlerken kırmızıya basınca ikinci kat eklenebilir. */
export class Kaset {
  adim=626;
  // İlk nota bir sonraki kareyi beklemesin. Önceden çalınan akoru
  // yeni turun başında ikinci kez kurmamak için imleci de taşı.
  dongu?:{tur:number;ileride:number;bitis:number};
  bolge:KasetDurum='serbest';
  readonly ad:string;
  notalar:Vurus[]=[];
  private taslak?:Vurus[];
  get parca(){return this.taslak??this.notalar;}
  sarma?:{id:number;bas:number;sira:number;sure:number};
  get sarilabilir(){return (this.bolge==='serbest'||this.bolge==='dinle')&&this.parca.length>1;}
  get bantSuresi(){return this.sarma?.sure??(this.caliyor?this.sure:dinlemeSuresi(this.parca));}
  sar(id:number,oran:number,an:number){
    if(!this.sarilabilir||this.tutuyor||this.sarma&&this.sarma.id!==id)return false;
    if(!this.sarma){
      this.duraklat(an);
      this.sarma={id,bas:an,sira:0,sure:this.bantSuresi};
    }
    this.sarma.sira=notaBul(this.parca,oran*this.sarma.sure);
    return true;
  }
  sarmaBitir(an:number,iptal:boolean){
    const s=this.sarma;
    if(!s)return;
    this.sarma=undefined;
    if(iptal){
      // İptalde parmak makaranın üstündeyken geçen süreyi düş.
      this.basla+=Math.max(0,an-s.bas);
      return;
    }
    if(this.bolge==='serbest'){
      this.ilk=this.kutlanacak=false;
      this.dinlet(an);
    }
    this.basla=an-this.parca[s.sira].an;
    this.calinan=this.gorunen=s.sira;
    this.tusZamani.fill(-10000);
    this.uzunluk=0;
    if(this.dongu)this.dongu.ileride=0;
  }
  get defterden(){return !!this.taslak;}
  defterAc(parca:Vurus[],an:number){
    if(this.bolge!=='serbest'||!parca.length)return;
    this.taslak=parca;this.kutlanacak=false;this.dinlet(an);
  }
  onceki:Vurus[]=[];
  yeni:Vurus[]=[];
  basla:number;
  piyano=false;
  tusZamani=Array<number>(piyanoIlk+yarimSes.length).fill(-10000);
  son=-10000;
  elle=-10000;
  elleSes=0;
  private nefes?:{id:number;bas:number;vurus?:Vurus};
  private uzunluk=0;
  get tutuyor(){return !!this.nefes;}
  nefesSuresi(an:number){
    if(this.nefes)return Math.min(nefesSiniri,an-this.nefes.bas);
    const t=an-this.tusZamani[14];
    return t>=0&&t<this.uzunluk?t:0;
  }
  sure=sinir;
  calinan=0;
  gorunen=0;
  dokunus=0;
  kutlanacak=false;
  ilk=true;
  constructor(yas:string,an:number,bellek?:Pick<Kaset,'notalar'|'onceki'>){
    this.ad='minkino-muzik-kaset-v1-'+yas;
    this.basla=an;
    this.notalar=bellek?.notalar??this.oku(this.ad);
    if(this.notalar.length)this.onceki=bellek?.onceki??this.oku(this.ad+'-onceki');
  }
  private oku(ad:string):Vurus[]{
    try {
      const d=JSON.parse(localStorage.getItem(ad)??'null');
      if(Array.isArray(d)&&d.length<=kayitSiniri&&d.every((v,i)=>Number.isInteger(v?.ses)&&v.ses>=0&&v.ses<this.tusZamani.length
        &&Number.isInteger(v.an)&&v.an>=0&&v.an<sinir&&(!i||v.an>=d[i-1].an)
        &&(v.kenar===undefined||v.kenar===true&&v.ses>=8&&v.ses<=10)
        &&(v.sure===undefined||v.ses===14&&Number.isInteger(v.sure)&&v.sure>0&&v.sure<=nefesSiniri&&v.an+v.sure<=sinir)))return d;
    }catch{/* Kapalı depolamada oturum içinde çalışır. */}
    return [];
  }
  get caliyor(){return this.bolge==='dinle'||this.bolge==='eslik';}
  get yeniAdet(){return this.yeni.length;}
  get yaziyor(){return this.bolge==='yaz'||this.bolge==='eslik';}
  get dugme(){return this.bolge==='kurulu'||this.yaziyor?0:this.caliyor?1:2;}
  private kaydet(){
    try{
      localStorage.setItem(this.ad,JSON.stringify(this.notalar));
      localStorage.setItem(this.ad+'-onceki',JSON.stringify(this.onceki));
    }catch{/* Depo kilitliyse iki sürüm de aynı oda oturumunda erişilir. */}
  }
  private gec(b:KasetDurum,an:number){this.bolge=b;this.basla=an;}
  private dinlet(an:number){
    this.sarma=undefined;
    this.dongu=undefined;
    this.gec('dinle',an+240);this.calinan=this.gorunen=0;
    this.sure=dinlemeSuresi(this.parca);
  }
  tekrarla(an:number,olcu:{adim:number;sure:number}){
    if(this.bolge!=='serbest'||!this.notalar.length||!(olcu.sure>0))return;
    this.ilk=false;this.kutlanacak=false;
    this.dinlet(an);
    this.adim=olcu.adim;this.sure=olcu.sure;
    this.dongu={tur:0,ileride:0,bitis:Infinity};
  }
  get bastanEkle(){
    // Çok uzun bir kaydın son ölçüsündeki boşluk, 15 saniyenin dışına
    // yeni nota yazdırmamalı. Normal uzun kaset gibi baştan eşlik et.
    return !!this.dongu&&this.sure>sinir&&this.parca.length<kayitSiniri;
  }
  private birlestir(){
    if(!this.yeni.length)return;
    this.onceki=this.notalar;
    this.notalar=this.bolge==='eslik'?[...this.parca,...this.yeni].sort((a,b)=>a.an-b.an):this.yeni;
    this.taslak=undefined;
    this.yeni=[];this.kutlanacak=true;this.kaydet();
  }
  geri(an:number){
    if(this.bolge!=='serbest'||!this.onceki.length)return;
    [this.notalar,this.onceki]=[this.onceki,this.notalar];
    this.kaydet();this.kutlanacak=false;this.dinlet(an);
  }
  islem(no:number,an:number){
    if(this.bolge==='kutla')return;
    this.sarmaBitir(an,true);
    this.birak(an);
    this.ilk=false;
    if(no===0){
      if(this.bolge==='dinle'&&this.parca.length<kayitSiniri){
        if(this.bastanEkle)this.dinlet(an);
        if(this.dongu)this.dongu.bitis=Math.max(an,this.basla)+this.sure;
        else this.sure=sinir;
        this.bolge='eslik';
      }else if(this.bolge==='dinle'){
        return;
      }else if(this.yaziyor)this.bitir(an);
      else if(this.bolge==='kurulu')this.gec('serbest',an);
      else {this.gec('kurulu',an);this.sure=sinir;}
    }else if(no===1){
      this.birlestir();
      if(this.parca.length)this.dinlet(an);
      else this.gec('kurulu',an);
    }else{
      this.birlestir();this.taslak=undefined;this.dongu=undefined;this.gec('serbest',an);
    }
  }
  oyna(ses:number,an:number,id?:number,kenar=false){
    if(this.sarma)return false;
    if(!Number.isInteger(ses)||ses<0||ses>=this.tusZamani.length)return false;
    if(ses===14&&this.nefes)return false;
    if((this.elleSes===ses&&an-this.elle<52)||this.bolge==='kutla')return false;
    if(this.bolge==='kurulu')this.gec('yaz',an);
    this.elle=an;this.elleSes=ses;
    this.son=this.tusZamani[ses]=an;this.dokunus++;
    if(ses===14){
      this.uzunluk=359;
      if(id!==undefined)this.nefes={id,bas:an};
    }
    if(this.yaziyor){
      const ms=Math.max(0,Math.round(an-this.basla));
      const t=this.dongu?ms%this.sure:ms;
      const n=this.yeni.length+(this.caliyor?this.parca.length:0);
      if(n<kayitSiniri&&t<sinir&&(!this.dongu||an<this.dongu.bitis)){
        const vurus={ses,an:t,...(kenar&&ses>=8&&ses<=10?{kenar:true}:{})};
        this.yeni.push(vurus);
        if(this.nefes&&ses===14)this.nefes.vurus=vurus;
        // Süreden önce nota alanı biterse kayıt ışığını açık bırakma.
        if(n+1===kayitSiniri)this.bitir(an);
      }
    }
    return true;
  }
  birak(an:number,id?:number,iptal=false){
    const nefes=this.nefes;
    if(!nefes||id!==undefined&&id!==nefes.id)return false;
    this.nefes=undefined;
    const v=nefes.vurus;
    this.uzunluk=0;
    if(v){
      if(iptal){
        this.yeni=this.yeni.filter(n=>n!==v);
        if(!this.yeni.length&&this.bolge==='yaz')this.gec('kurulu',an);
      }else v.sure=Math.min(sinir-v.an,nefesSiniri,Math.max(nefesEnAz,Math.round(an-nefes.bas)));
    }
    return true;
  }
  private bitir(an:number){
    this.birak(an);
    this.birlestir();if(this.parca.length)this.dinlet(an);
    else this.gec('serbest',an);
  }
  ilerlet(an:number,cal:(ses:number,ms:number,sure?:number,kenar?:boolean)=>void){
    if(this.sarma)return false;
    let t=an-this.basla;
    if(this.bolge==='kutla')return t>1040;
    const dongu=this.dongu;
    if(dongu){
      if(an>=dongu.bitis){
        this.birak(dongu.bitis);
        if(this.yeni.length){this.bitir(an);return false;}
        this.bolge='dinle';dongu.bitis=Infinity;
      }
      if(t>=this.sure){
        const atla=Math.floor(t/this.sure);
        this.basla+=atla*this.sure;
        t=an-this.basla;
        this.calinan=atla===1?dongu.ileride:0;
        this.gorunen=0;dongu.ileride=0;dongu.tur+=atla;
      }
    }
    if(this.caliyor){
      const son=dongu&&this.yeni.length?Math.min(t+119,dongu.bitis-this.basla-1):t+119;
      while(this.calinan<this.parca.length&&this.parca[this.calinan].an<=son){
        const n=this.parca[this.calinan++];
        if(t-n.an<=176)cal(n.ses,n.an-t,n.sure,n.kenar);
      }
      if(dongu)while(dongu.ileride<this.parca.length&&this.sure+this.parca[dongu.ileride].an<=son){
        const n=this.parca[dongu.ileride++];
        cal(n.ses,this.sure+n.an-t,n.sure,n.kenar);
      }
      while(this.gorunen<this.parca.length&&this.parca[this.gorunen].an<=t){
        const n=this.parca[this.gorunen++];
        this.son=this.tusZamani[n.ses]=this.basla+n.an;
        if(n.ses===14)this.uzunluk=n.sure??359;
      }
    }
    if(t>=this.sure){
      if(this.yaziyor)this.bitir(an);
      else if(this.caliyor){
        this.taslak=undefined;
        this.gec(this.kutlanacak?'kutla':'serbest',an);
        this.kutlanacak=false;
      }
    }
    return false;
  }
  duraklat(an:number){
    this.sarmaBitir(an,true);
    if(this.dongu)this.dongu.ileride=0;
    if(this.caliyor)this.calinan=this.parca.filter(v=>v.an<an-this.basla).length;
  }
  ayril(){this.birlestir();}
}
