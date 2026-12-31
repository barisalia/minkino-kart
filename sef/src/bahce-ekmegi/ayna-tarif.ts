import {tatlar,type Ekmek,type Sekil,type Sus,type Tat,type Yas} from './tarif';

// Çiğ ve pişmiş kalıbın ortak yüzeyi. Yüzde koordinatları en geniş biber
// halkasına ve sağ yarıdaki eşine aynı anda yer bırakır.
const alanlar:Record<Sekil,[number,number][]>={
  kalp:[[34,24],[17,47],[35,69]],
  cicek:[[34,27],[21,53],[35,78]],
  ayi:[[17,17],[33,45],[32,77]],
  yildiz:[[15,40],[36,58],[26,84]]
};
export function merkezler(sekil:Sekil,yas:Yas){
  const no=yas==='2-3'?[1]:yas==='4'?[0,2]:[0,1,2];
  return no.map(i=>{const [x,y]=alanlar[sekil][i];return {x,y};});
}
export function raf(yas:Yas,ornek:Ekmek){
  return [...new Set([...ornek.sus.map(s=>s.tat),...tatlar])].slice(0,yas==='2-3'?3:yas==='4'?4:6);
}
export interface Islem{yer:number;tat:Tat}
export function eklenir(tur:Islem[],adet:number,a:Islem):boolean{
  if(!Number.isInteger(a.yer)||a.yer<0||a.yer>=adet*2||tur.some(b=>b.yer===a.yer))return false;
  if(tur.length<adet)return a.yer<adet;
  return a.yer>=adet&&tur.some(b=>b.yer===a.yer-adet&&b.tat===a.tat);
}
export function malzeme(tur:Islem[],sekil:Sekil,yas:Yas):Sus[]{
  const yerler=merkezler(sekil,yas);
  return tur.map(({yer,tat})=>{
    const i=yer%yerler.length,{x,y}=yerler[i],aci=[-12,4,14][i];
    return yer<yerler.length?{x,y,tat,aci}:{x:100-x,y,tat,aci:-aci,ayna:true};
  });
}
export function aynaDefteri(yas:Yas,ornek:Ekmek){
  const kod=JSON.stringify(ornek);
  const ad='minkino-sef-ekmek-ayna-v1-'+yas;
  const adet=merkezler(ornek.sekil,yas).length;
  const tat=raf(yas,ornek);
  function oku():Islem[]{
    try{
      const k=JSON.parse(localStorage.getItem(ad)??'null');
      if(k?.kod!==kod||!Array.isArray(k.tur)||k.tur.length>2*adet)return [];
      const hazir:Islem[]=[];
      for(const a of k.tur){
        if(!a||!tat.includes(a.tat)||!eklenir(hazir,adet,a))return [];
        hazir.push({tat:a.tat,yer:a.yer});
      }
      return hazir;
    }catch{return [];}
  }
  function yaz(tur:Islem[]){
    try{localStorage.setItem(ad,JSON.stringify({kod,tur}));}catch{/* Tur bellekte devam eder. */}
  }
  return {oku,yaz};
}