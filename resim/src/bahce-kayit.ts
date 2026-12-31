import {baslat,type Durum} from './boya-karistir/bolumler';
import {ANA_BOYALAR,karisimBul,renkBilgisi} from './boya-karistir/renkler';
import type {Renkler} from './bahce-kagit';

export const ANAHTAR='minkino-resim-bolum-v1';
export type Bahce={
  d:Durum;
  pano:Renkler[];
  dost:Renkler[];
  tamam:boolean[];
  takim:('A'|'B')[];
  serbest:string;
};
export function ilk(buyuk:boolean):Bahce{
  return {d:baslat(1,buyuk,'A'),pano:[{},{},{},{}],dost:[{},{},{},{}],
    tamam:[false,false,false,false],takim:['A','A','A','A'],serbest:'ilk'};
}
export const sayfa=(no:number)=>Math.floor((no-1)/3);
export function oku(buyuk:boolean):Bahce{
  try{
    const k:Bahce=JSON.parse(localStorage.getItem(ANAHTAR)??'null');
    if(!k)return ilk(buyuk);
    const {d}=k;
    if(![k.tamam,k.takim,k.pano,k.dost].every(l=>Array.isArray(l)&&l.length===4)
      || !k.tamam.every(t=>typeof t==='boolean') || !k.takim.every(t=>t==='A'||t==='B')
      || ![...k.pano,...k.dost].every(r=>Object.values(r).every(a=>renkBilgisi(a)?.hex))
      || !Number.isInteger(d.no)||d.no<1||d.no>12||d.takim!==k.takim[sayfa(d.no)]
      || !Array.isArray(d.canaklar)||d.canaklar.length>4
      || ![d.kase,d.firca,...d.canaklar,...Object.values(d.boya)].every(l=>Array.isArray(l)&&(!l.length||karisimBul(l)))
      || !ANA_BOYALAR.every(a=>Number.isInteger(d.kalan[a])&&d.kalan[a]>=0&&d.kalan[a]<=2)
      || typeof k.serbest!=='string')return ilk(buyuk);
    if((d.bitti||buyuk!==d.buyuk)&&!k.tamam.every(Boolean)) k.d=baslat(d.no,buyuk,d.takim,d.canaklar);
    return k;
  }catch{return ilk(buyuk)}
}
export function kaydet(k:Bahce){
  try{localStorage.setItem(ANAHTAR,JSON.stringify(k))}catch{/* Depolama kapalıyken oturum sürer. */}
}
export function yeniden(k:Bahce,i:number,buyuk:boolean){
  k.tamam[i]=false;
  k.takim[i]=k.takim[i]==='A'?'B':'A';
  k.pano[i]={};k.dost[i]={};
  if(i===3)k.serbest=Date.now().toString(36);
  k.d=baslat(i*3+1,buyuk,k.takim[i]);
  kaydet(k);
}
export function ilerle(k:Bahce){
  const {d}=k,i=sayfa(d.no);
  if(d.no%3===0)k.tamam[i]=true;
  if(!k.tamam.every(Boolean)){
    const n=k.tamam[i]?k.tamam.indexOf(false)*3+1:d.no+1;
    k.d=baslat(n,d.buyuk,k.takim[sayfa(n)],d.canaklar);
  }
  kaydet(k);
}
