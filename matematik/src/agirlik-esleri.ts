import type { TartimYasi } from './paket-terazisi-mantik';

/** Sol taraftaki bağlı küpler. Sağda aynı toplam farklı büyüklükte gruplarla yapılır. */
const solGruplar = {
  dort: [[1,1],[2,1],[2,2],[1,1,1],[2,2,1],[2,1,1]],
  bes: [[1,1,1],[2,2],[3,2],[3,3],[2,2,1],[3,3,1],[2,2,2,2],[3,2,2]],
} as const;
export type EsTuru = { tur:number; sag:number[]; paketten?:true };
export function esSorulari(yas:TartimYasi) {
  return yas==='minik'?[]:solGruplar[yas];
}
export const esTaslari = (yas:TartimYasi) => yas==='bes'?[1,2,3]:[1,2];
export function ayniGruplar(a:readonly number[],b:readonly number[]) {
  return a.length===b.length && [1,2,3].every(n=>a.filter(x=>x===n).length===b.filter(x=>x===n).length);
}
export function esKaydi(yas:TartimYasi, d:unknown):EsTuru|undefined {
  if(!d||typeof d!=='object'||!('tur' in d)||!('sag' in d))return;
  const {tur,sag}=d;
  if(typeof tur!=='number'||!Number.isInteger(tur)||tur<0||tur>=esSorulari(yas).length||!Array.isArray(sag))return;
  if(sag.length>9||sag.some(n=>!esTaslari(yas).includes(n))||sag.reduce((t,n)=>t+n,0)>9)return;
  return {tur,sag:[...sag],...(('paketten' in d && d.paketten===true)?{paketten:true as const}:{})};
}
