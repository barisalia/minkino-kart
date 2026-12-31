import type { Grup } from './muzikli-domino-mantik';
import { oyuncular, type Solist } from './gol-ritim';

export type Yol = {
  tur: number;
  fener: number;
  sira: number;
  oda: boolean;
  lamba: number | null;
  uyudu: boolean;
};

export const ilkYol = (tur=0): Yol => ({tur,fener:0,sira:0,oda:false,lamba:null,uyudu:false});
export const yolAnahtari = (grup:Grup) => 'minkino-pirpir-v1-'+grup;

// Her ses bir kez fener sahibi olur. Bir önceki fenerin sesi sonraki soruya bağlanır.
// Odadaki lambalar, çocuğun yolda yaktığı sırayla ve aynı hayvanlarla gelir.
export function yolKur(grup:Grup,tur:number): Solist[][] {
  const ilk=oyuncular[(tur+1)%3],ikinci=oyuncular[(tur+(tur%2?2:0))%3];
  const son=oyuncular.find(k=>k!==ilk&&k!==ikinci)!;
  if(grup==='minik')return [[ilk],[ikinci],[son]];
  return [[ilk],[ilk,ikinci],grup==='dort'?[ikinci,son]:[ikinci,ilk,son]];
}
export function ilerle(y:Yol,grup:Grup,k:Solist):Yol {
  const seri=yolKur(grup,y.tur)[y.fener];
  if(!seri||seri[y.sira]!==k)return y;
  if(y.sira+1<seri.length)return {...y,sira:y.sira+1};
  return {...y,sira:0,fener:y.fener+1};
}
export function yolOku(ham:string|null,grup:Grup):Yol {
  try {
    const v=JSON.parse(ham??'null');
    if(!v)return ilkYol();
    const {tur,fener,sira,oda,lamba,uyudu}=v;
    if(!Number.isSafeInteger(tur)||tur<0||tur>1000000||!Number.isInteger(fener)||fener<0||fener>3||
      !Number.isInteger(sira)||sira<0||sira>=(yolKur(grup,tur)[fener]?.length??1)||
      typeof oda!=='boolean'||typeof uyudu!=='boolean'||(oda&&fener!==3)||
      (lamba!==null&&(!oda||!Number.isInteger(lamba)||lamba<0||lamba>2))||
      (uyudu&&lamba===null))return ilkYol();
    return {tur,fener,sira,oda,lamba,uyudu};
  } catch {return ilkYol();}
}

