import {cevir} from '../../../src/dil';
// Bahçe Ekmeği kendi küçük atölyesinde oynanır. Masadaki restoran siparişini değiştirmez.
export const sekiller = ['cicek', 'kalp', 'ayi', 'yildiz'] as const;
export const tatlar = ['domates', 'halka-sari', 'saksi-feslegen', 'zeytin', 'halka-biber', 'misir'] as const;
export type Sekil = typeof sekiller[number];
export type Tat = typeof tatlar[number];
export type Yas = '2-3' | '4' | '5+';
export type Asama = 'su' | 'karistir' | 'ac' | 'kalip' | 'susle' | 'firin' | 'pisir' | 'cikar' | 'sun' | 'tadim' | 'son';
export const adlar:Record<Sekil|Tat,string> = {
  cicek:cevir('Çiçek','Flower'), kalp:cevir('Kalp','Heart'), ayi:cevir('Ayıcık','Teddy bear'), yildiz:cevir('Yıldız','Star'), domates:cevir('Domates','Tomato'), 'halka-sari':cevir('Sarı biber','Yellow pepper'),
  'saksi-feslegen':cevir('Fesleğen','Basil'), zeytin:cevir('Zeytin','Olive'), 'halka-biber':cevir('Kırmızı biber','Red pepper'), misir:cevir('Mısır','Corn')
};
export const genislik:Record<Tat,number> = {
  domates:19, 'halka-sari':24, 'saksi-feslegen':22, zeytin:14, 'halka-biber':24, misir:23
};
export interface Sus { tat:Tat; x:number; y:number; aci:number; ayna?:boolean }
export interface Ekmek { sekil:Sekil; sus:Sus[] }
export interface Hamur extends Ekmek {
  adim:Asama; tur:number; su:number; donus:number; merdane:number;
  paylas?:boolean; ilkAlan?:'mino'|'lokum';
}
export const olcu = {
  '2-3': {su:1, donus:0.7, merdane:2, cesit:3},
  '4': {su:2, donus:1.5, merdane:3, cesit:5},
  '5+': {su:3, donus:2.25, merdane:4, cesit:6},
};
export function basla(tur:number):Hamur {
  return {adim:'su', tur, sekil:'cicek', sus:[], su:0, donus:0, merdane:0};
}
export function istek(yas:Yas, tur:number):Tat[] {
  const s = tatlar;
  const ikili = [[0,2],[1,0],[4,2],[3,1],[5,0],[4,5]][tur%6];
  const a = s[ikili[0]], b = s[ikili[1]];
  if(yas==='2-3')return [];
  if(yas==='4')return tur%2?[a,b,b]:[a,a,b];
  return tur%3===2?[a,a,b,a,a,b]:[a,b,a,b];
}
export function eslesme(yas:Yas,hedef:Tat[],sus:Sus[]) {
  const bos = sus.slice();
  return hedef.map((tat,i)=>{
    if(yas==='5+')return sus[i]?.tat===tat;
    const j=bos.findIndex(o=>o.tat===tat);
    if(j<0)return false;
    bos.splice(j,1);return true;
  });
}
/** Yer sayısı dolunca süsleme biter; konanlar karta uymasa da ekmek fırına gider. */
export function tamam(yas:Yas, h:Hamur) {
  return h.sus.length>=(yas==='2-3'?2:istek(yas,h.tur).length);
}
/** Ekmek kartın istediği gibi mi? Ayna tezgâhından gelen ekmeğin kartı yoktur. */
export function begenilir(yas:Yas,h:Hamur) {
  return h.sus.some(s=>s.ayna)||eslesme(yas,istek(yas,h.tur),h.sus).every(Boolean);
}
/** Elin göstereceği malzeme. Çocuğun başka bir şey seçmesini engellemez. */
export function siradakiTat(yas:Yas,h:Hamur,raf:Tat[]):Tat|undefined {
  if(yas==='2-3')return raf[0];
  const hedef=istek(yas,h.tur);
  if(yas==='5+')return hedef[h.sus.length];
  const dolu=eslesme(yas,hedef,h.sus);
  return raf.find(tat=>hedef.some((t,i)=>t===tat&&!dolu[i]));
}
export function secenekler(yas:Yas, tur:number):Tat[] {
  const gerekli = istek(yas,tur);
  const ilk = tur%tatlar.length;
  const dizi = [...tatlar.slice(ilk),...tatlar.slice(0,ilk)];
  const list = [...new Set([...gerekli,...dizi])].slice(0,olcu[yas].cesit);
  return dizi.filter(t=>list.includes(t));
}
const anahtar=(yas:Yas)=>'minkino-sef-bahce-ekmegi-v1-'+yas;
export interface Defter { hamur:Hamur; tabaklar:Ekmek[] }
const adimlar:Asama[]=['su','karistir','ac','kalip','susle','firin','pisir','cikar','sun','tadim','son'];
function urunMu(e:Ekmek):boolean{
  return !!e&&sekiller.includes(e.sekil)&&Array.isArray(e.sus)&&e.sus.length<=20&&e.sus.every(s=>
    s&&tatlar.includes(s.tat)&&(s.ayna===undefined||typeof s.ayna==='boolean')&&[s.x,s.y,s.aci].every(Number.isFinite)&&s.x>=0&&s.x<=100&&s.y>=0&&s.y<=100);
}
export function oku(yas:Yas):Defter{
  try{
    const d=JSON.parse(localStorage.getItem(anahtar(yas))??'null') as Defter|null;
    if(d&&urunMu(d.hamur)&&Array.isArray(d.tabaklar)&&d.tabaklar.every(urunMu)){
      const m=d.hamur, o=olcu[yas];
      if(adimlar.includes(m.adim)&&Number.isSafeInteger(m.tur)&&m.tur>=0&&
          Number.isInteger(m.su)&&m.su>=0&&m.su<=o.su&&Number.isFinite(m.donus)&&m.donus>=0&&m.donus<=o.donus&&
          Number.isInteger(m.merdane)&&m.merdane>=0&&m.merdane<=o.merdane){
        if(m.adim==='tadim')m.adim='sun';
        return d;
      }
    }
  }catch{ /* Çevrimdışı veya özel pencere. */ }
  return {hamur:basla(0),tabaklar:[]};
}
export function sakla(yas:Yas,d:Defter) {
  try{localStorage.setItem(anahtar(yas),JSON.stringify(d));}catch{ /* Tur bellekte sürer. */ }
}
