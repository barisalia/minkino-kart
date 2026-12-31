import {cevir} from '../../../src/dil';
import {olcu,type Yas} from '../bahce-ekmegi/tarif';

export const malzemeler=['peynir','ispanak','domates','misir'] as const;
export type Malzeme=typeof malzemeler[number];
export const adlar:Record<Malzeme,string>={
  peynir:cevir('Peynir','Cheese'),ispanak:cevir('Ispanak','Spinach'),
  domates:cevir('Domates','Tomato'),misir:cevir('Mısır','Corn')
};
export const adimlar=['ac','doldur','katla','kapat','tava','bir','cevir','iki','al','susle','sun','tadim','son'] as const;
export type Adim=typeof adimlar[number];

export interface Tabak {
  harc:(Malzeme|null)[];
  sus:Malzeme[];
}
export interface Tarif extends Tabak {
  adim:Adim;
  tur:number;
  merdane:number;
  izler:number[];
  sonYerler:number[];
  kendi?:Malzeme[];
}

export function boy(y:Yas){
  return y==='2-3'?{yer:2,cesit:2,iz:3,sus:1}:y==='4'?{yer:4,cesit:3,iz:5,sus:2}:{yer:6,cesit:4,iz:7,sus:3};
}

export function ilk(y:Yas,tur=0):Tarif{
  return {adim:'ac',tur,merdane:0,harc:Array(boy(y).yer).fill(null),sus:[],izler:[],sonYerler:[]};
}

export function renkler(y:Yas,tur:number){
  const n=malzemeler.length;
  return Array.from({length:boy(y).cesit},(_,i)=>malzemeler[(i+tur)%n]);
}
export function istek(y:Yas,tur:number):Malzeme[]{
  const [a,b,c,d]=renkler(y,tur);
  if(y==='2-3')return [];
  if(y==='4')return tur%2?[a,b,b,c]:[a,a,b,c];
  return [[a,a,a,b,b,c],[a,a,b,c,c,d],[a,b,c,c,c,d],[a,a,b,b,d,d]][tur%4];
}
export function siparis(y:Yas,m:Tarif){
  return m.kendi?.slice()??istek(y,m.tur);
}
export function tezgahtakiler(y:Yas,m:Tarif){
  if(!m.kendi)return renkler(y,m.tur);
  const secilen=[...new Set(m.kendi)];
  const fazla=malzemeler.filter(t=>!secilen.includes(t));
  const hepsi=[...secilen,...fazla].slice(0,Math.max(secilen.length,boy(y).cesit));
  return malzemeler.filter(t=>hepsi.includes(t));
}
export function kalan(y:Yas,m:Tarif){
  const eksik=siparis(y,m);
  for(const parca of m.harc)if(parca){
    const i=eksik.indexOf(parca);
    if(i>=0)eksik.splice(i,1);
  }
  return eksik;
}

const anahtar=(y:Yas)=>'minkino-sef-gozleme-v1-'+y;
const tamsayi=(n:number,ust:number)=>Number.isSafeInteger(n)&&n>=0&&n<ust;
const tekil=(a:number[],ust:number)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(i=>tamsayi(i,ust));
export function oku(y:Yas):Tarif{
  try{
    const m=JSON.parse(localStorage.getItem(anahtar(y))||'null') as Tarif;
    const k=boy(y);
    if(!m||!adimlar.includes(m.adim)||!tamsayi(m.tur,Number.MAX_SAFE_INTEGER)||
      !tamsayi(m.merdane,olcu[y].merdane+1)||!tekil(m.izler,k.iz)||!tekil(m.sonYerler,k.yer)||
      !Array.isArray(m.harc)||m.harc.length!==k.yer||!Array.isArray(m.sus)||m.sus.length>k.sus||
      !m.sus.every(a=>malzemeler.includes(a)))return ilk(y);
    if(m.kendi!==undefined&&(!Array.isArray(m.kendi)||m.kendi.length!==k.yer||
        !m.kendi.every(a=>malzemeler.includes(a))))return ilk(y);
    const cesitler=tezgahtakiler(y,m);
    for(const [i,t] of m.harc.entries()){
      if((t!==null)!==m.sonYerler.includes(i))return ilk(y);
      if(t===null)continue;
      // Fişe uymayan harç da çocuğun gözlemesidir; tur silinmez.
      if(!cesitler.includes(t))return ilk(y);
    }
    const no=adimlar.indexOf(m.adim);
    if(no>=2&&m.harc.includes(null)||no>=4&&m.izler.length!==k.iz||no>=10&&m.sus.length!==k.sus)return ilk(y);
    return m;
  }catch{return ilk(y);}
}
export function kaydet(y:Yas,m:Tarif){
  try{localStorage.setItem(anahtar(y),JSON.stringify(m));}catch{/* Özel taramada tur bellekte devam eder. */}
}
