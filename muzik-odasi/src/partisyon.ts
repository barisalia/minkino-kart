import type { Calgi, Vurus } from './ritim';

interface Olay { an:number; kisi:number; nota:number; sure?:number; kenar?:boolean }
export interface Jest { fark:number; nota:number; ikinci?:number }

function dagit({ses,an,sure,kenar}:Vurus):Olay{
  if(ses<8)return {an,kisi:0,nota:ses};
  if(ses<11)return {an,kisi:1,nota:ses-8,kenar};
  if(ses===11)return {an,kisi:6,nota:0};
  if(ses<14)return {an,kisi:2,nota:ses-12};
  if(ses===14)return {an,kisi:3,nota:2,sure:sure??359};
  return {an,kisi:4,nota:ses-15};
}

// Bir akordaki parmak aralıklarını tempo sanma. Çocuğun cümlesini
// değiştirmeden yalnızca eşlik için uygun bir dörtlük seç.
function adimBul(kayit:Vurus[],temel:number){
  const aralar:number[]=[];
  let son=kayit[0].an;
  for(const {an} of kayit){
    let ara=an-son;
    if(ara<130)continue;
    son=an;
    if(ara>temel*3)continue;
    while(ara<temel*.69)ara*=2;
    while(ara>temel*1.38)ara/=2;
    aralar.push(ara);
  }
  aralar.sort((a,b)=>a-b);
  return Math.round(aralar[Math.floor(aralar.length/2)]??temel);
}

/** Aynı kaset kayıt cihazında ve sahnede aynı ölçüyle döner. */
export function kayitOlcusu(kayit:Vurus[],temel:number){
  if(!kayit.length)throw Error('Boş kaset');
  const adim=adimBul(kayit,temel);
  const son=Math.max(...kayit.map(v=>v.an+Math.max(adim*.72,340,v.ses===14?(v.sure??359)+120:0)));
  const olcu=Math.ceil(son/(4*adim));
  return {adim,olcu,sure:adim*olcu*4};
}

/** Kaydın aralıkları, eş zamanlı notaları ve özgün çalgıları değişmez.
 * Eksik arkadaşlar düğmeleri açıldığında katılır. Eşlik asla kasete yazılmaz. */
export class Partisyon {
  readonly calan=new Set<number>();
  readonly adim:number;
  readonly sure:number;
  readonly olcu:number;
  private readonly sesler:Olay[];
  private readonly partiler:Olay[][]=Array.from({length:7},()=>[]);
  private sirada=0;
  private tur=0;
  readonly defter?:Calgi;
  constructor(kayit:Vurus[],temel:number,defter?:Calgi){
    this.defter=defter;
    const ritim=kayitOlcusu(kayit,temel);
    this.adim=ritim.adim;this.olcu=ritim.olcu;this.sure=ritim.sure;
    const asil=kayit.map(dagit);
    this.sesler=asil.slice();
    for(const {kisi} of asil)this.calan.add(kisi);
    const sesEkle=(an:number,kisi:number,nota:number)=>{
      if(!this.calan.has(kisi))this.sesler.push({an,kisi,nota});
    };
    // Davul ilk ve üçüncü vuruşta. Tef çocuğun yanıtına ayrıldı. Darbuka
    // ölçüyü kapatır. Ezgi çalgıları kayıttan seçilen sesleri yankılar.
    let solfej=0;
    const ezgi=asil.filter(s=>s.kisi===0||s.kisi===3||s.kisi===2||s.kisi===4&&s.nota<8);
    for(let v=0;v<4*this.olcu;v++){
      const an=v*this.adim;
      if(v%2===0)sesEkle(an,1,0);
      if(v%4===3)sesEkle(an,6,1);
      while(solfej+1<ezgi.length&&ezgi[solfej+1].an<=an+75)solfej++;
      const s=ezgi[solfej];
      const n=s?s.kisi===2?s.nota*4:s.nota:v%4===2?4:0;
      if(v%2===0){
        sesEkle(an,0,n);sesEkle(an,4,n);
      }else sesEkle(an,3,n);
      if(v%4===0)sesEkle(an,2,n===4?1:0);
    }
    this.sesler.sort((a,b)=>a.an-b.an);
    for(const s of this.sesler)this.partiler[s.kisi].push(s);
  }

  // Uzun bir es sırasında çocuğa çalgının kendi ilk sesini tanıt.
  // Okuma imleci ile kayıt bu kısa ön dinlemeden etkilenmez.
  ilkSes(i:number){return this.partiler[i]?.[0];}

  // Ses motoruna henüz gönderilmemiş ilk olayın zamanda yeri.
  siradakiAn(hiz:number){
    return (this.tur*this.sure+this.sesler[this.sirada].an)/hiz;
  }

  // Sahne saati durduğunda geleceğe kurulmuş sesler kesilir.
  // Sırayı ilk duyulmamış notaya geri al.
  konum(ms:number){
    this.tur=Math.max(0,Math.floor(ms/this.sure));
    this.sirada=0;
    while(this.sirada<this.sesler.length&&this.sesler[this.sirada].an<ms-this.tur*this.sure)this.sirada++;
    if(this.sirada===this.sesler.length){this.sirada=0;this.tur++;}
  }
  // Nota anları kasetin özgün saatinde kalır. Yalnızca dinleme
  // aralığı ve nefes süresi şefin seçtiği tempoya uyarlanır.
  ilerlet(ms:number,son:number,cal:(kisi:number,nota:number,gecikme:number,sure?:number,kenar?:boolean)=>void,hiz=1){
    if(ms*hiz-this.tur*this.sure>this.sure+120*hiz)this.konum((ms-120)*hiz);
    while(true){
      const s=this.sesler[this.sirada];
      const an=(this.tur*this.sure+s.an)/hiz;
      if(an>ms+85||an>=son)return;
      if(an>=ms-120)cal(s.kisi,s.nota,Math.max(0,an-ms),s.sure===undefined?undefined:s.sure/hiz,s.kenar);
      if(++this.sirada===this.sesler.length){this.sirada=0;this.tur++;}
    }
  }
  jest(kisi:number,ms:number,hiz=1):Jest{
    const dizi=this.partiler[kisi];
    if(!dizi.length)return {fark:3000,nota:0};
    const t=ms<0?ms:ms%this.sure;
    let sol=0,sag=dizi.length;
    while(sol<sag){
      const orta=(sol+sag)>>>1;
      if(dizi[orta].an<=t)sol=orta+1;else sag=orta;
    }
    const son=sol-1,gelecek=sol%dizi.length;
    const fark=son<0?Infinity:(t-dizi[son].an)/hiz;
    if(kisi===3&&son>=0&&fark<(dizi[son].sure??0)/hiz)
      return {fark:Math.min(135,fark),nota:dizi[son].nota};
    const kalan=(dizi[gelecek].an+(sol===dizi.length?this.sure:0)-t)/hiz;
    const hazir=kalan<=245&&fark>108;
    if(!hazir&&fark>455)return {fark:3000,nota:0};
    const i=hazir?gelecek:son;
    const {nota,an}=dizi[i];
    const es=kisi===1?[dizi[i-1],dizi[i+1]].find(o=>o&&o.nota!==nota&&Math.abs(o.an-an)<=75):undefined;
    return {fark:hazir?-kalan:fark,nota,ikinci:es?.nota};
  }
}
