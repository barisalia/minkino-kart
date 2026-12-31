import type { YasKumesi } from '../deney-mantik';
import { EGIM, type Duzen } from './akis';

// Sadece çocuk tarafından kurulan bahçe. Alıştırmaların yıldızları ve
// sonraki görev ayrı kayıttadır. Damlalar, süre ve dokunuşlar tutulmaz.
const anahtar=(yas:YasKumesi)=>'minkino.deney.bahcem.1.'+yas;
export type Bahcem={x:number;yon:number[];cins:number[];su:number[];sira:number[]};
export function bahceOku(yas:YasKumesi,d:Duzen):Bahcem|undefined{
  try{
    const x=JSON.parse(localStorage.getItem(anahtar(yas))||'null');
    if(!x||!Number.isFinite(x.x)||x.x<d.sinir[0]||x.x>d.sinir[1])return;
    const sayilar=(a:unknown,adet:number,alt:number,ust:number)=>
      Array.isArray(a)&&a.length===adet&&a.every(i=>Number.isInteger(i)&&i>=alt&&i<=ust);
    const n=d.saksilar.length;
    if(!sayilar(x.yon,d.oluklar.length,-1,1)||!sayilar(x.cins,n,0,2)||!sayilar(x.su,n,0,d.gereken))return;
    const sayi=x.su.filter((v:number)=>v===d.gereken).length;
    if(!sayilar(x.sira,sayi,0,n-1)||new Set(x.sira).size!==sayi||x.sira.some((i:number)=>x.su[i]!==d.gereken))return;
    return x as Bahcem;
  }catch{return;}
}
export function bahceYaz(yas:YasKumesi,d:Duzen,cins:number[],su:number[],sira:number[]){
  const veri:Bahcem={x:d.bulut,yon:d.oluklar.map(o=>Math.round(o.hedef/EGIM)),cins,su,sira};
  try{localStorage.setItem(anahtar(yas),JSON.stringify(veri));}catch{/* Aynı oturumda oynamayı sürdür. */}
}
