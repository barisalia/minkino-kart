export type SuYolu = 'minik'|'dort'|'bes';
export type SuCevabi = 'sol'|'sag'|'esit';
export type Olcum = readonly [number, number, number, number];
// Soldaki ve sağdaki su miktarı, ardından kapların eşit derinlikteki taban genişlikleri.
const olcumler: Record<SuYolu, readonly Olcum[]> = {
  minik: [[1,3,1,1],[3,1,1,1],[1,2,1,1],[2,1,1,1],[1,1,1,1],[2,3,1,1],[3,2,1,1],[2,2,1,1]],
  dort: [[2,4,1,1],[3,1,1,1],[2,2,1,1],[2,3,1,1.5],[4,2,2,1],[2,2,1,1.5],[3,4,1,2],[3,2,1.5,1],[1,3,1,1.5],[3,3,2,1]],
  bes: [[2,4,1,1],[3,3,1,1.5],[2,3,1,2],[4,2,2,1],[3,4,1,2],[4,4,2,1],[2,1,2,1],[3,2,2,1],[4,3,2,1],[1,2,1,2],[2,2,2,1],[3,4,1,1.5]],
};
export const suYolu = (yas: number): SuYolu => yas<4?'minik':yas===4?'dort':'bes';
export const suAnahtari = (yol: SuYolu) => 'minkino-su-olcusu-v1-' + yol;
export const suSayisi = (yol: SuYolu) => olcumler[yol].length;
export const suTuru = (yol: SuYolu, tur: number) => olcumler[yol][tur];
export function suCevabi([sol,sag]: Olcum): SuCevabi {
  return sol===sag?'esit':sol>sag?'sol':'sag';
}
const paylar:Record<SuYolu,readonly (readonly [number,number])[]> = {
  minik:[[0,2],[2,0],[1,3],[3,1]],
  dort:[[1,3],[4,0],[0,2],[3,1],[0,4],[2,4]],
  bes:[[4,0],[1,3],[2,4],[0,4],[3,1],[4,2],[2,0],[0,2]],
};
export const paySayisi=(yol:SuYolu)=>paylar[yol].length;
export const payTuru=(yol:SuYolu,no:number)=>paylar[yol][no%paySayisi(yol)];
export function birOlcuTasi(sol:number,toplam:number,yon:-1|1) {
  const yeni=sol+yon;
  if(yeni<0||yeni>4||toplam-yeni<0||toplam-yeni>4)return sol;
  return yeni;
}
export type PayKaydi={tur:number;sol:number;toplam:number;deneyden?:true};
export type FarkDurumu={eslenen:number;buldu:boolean;ilkTaraf?:0|1};
export function esitPayMumkun(sol:number,sag:number){return sol!==sag&&(sol+sag)%2===0;}
export type KapDeneyi = { aktarilan:number; ters:boolean; buldu:boolean };
export type Tamamlama = {eklenen:number; onaylandi:boolean; kap?: KapDeneyi};
export function suKaydi(yol: SuYolu, ham: string|null):{tur:number;olculen:number;bitti:boolean;pay?:PayKaydi;bitirilen:number;tahmin?:SuCevabi;fark?:FarkDurumu;tamamlama?:Tamamlama} {
  try {
    const d=JSON.parse(ham??'null');
    if (d && Number.isInteger(d.tur) && d.tur>=0 && d.tur<suSayisi(yol)) {
      const bitti=d.bitti===true;
      const olculen=bitti?3:Number.isInteger(d.olculen)&&d.olculen>=0&&d.olculen<=3?d.olculen:0;
      const yapilan=d.tur+Number(bitti);
      const bitirilen=Number.isInteger(d.bitirilen)&&d.bitirilen>=yapilan&&d.bitirilen<=suSayisi(yol)?d.bitirilen:yapilan;
      const p=d.pay;
      let pay:PayKaydi|undefined;
      if(bitti&&p&&Number.isInteger(p.tur)&&p.tur>=0&&p.tur<paySayisi(yol)&&Number.isInteger(p.sol)){
        const [a,b]=suTuru(yol,d.tur);
        const deneyden=p.deneyden===true&&esitPayMumkun(a,b);
        const konu=deneyden?[a,b]:payTuru(yol,p.tur), toplam=konu[0]+konu[1];
        if(p.sol>=0&&p.sol<=4&&toplam-p.sol>=0&&toplam-p.sol<=4)pay={tur:p.tur,sol:p.sol,toplam,...(deneyden?{deneyden:true as const}:{})};
      }
      const tahmin = ['sol','sag','esit'].includes(d.tahmin) ? d.tahmin as SuCevabi : undefined;
      const [sol,sag]=suTuru(yol,d.tur),eslenen=d.fark?.eslenen;
      const fark:FarkDurumu|undefined=bitti&&!pay&&yol!=='minik'&&Number.isInteger(eslenen)&&eslenen>=0&&eslenen<=Math.min(sol,sag)?
        {eslenen,buldu:d.fark.buldu===true&&eslenen===Math.min(sol,sag)}:undefined;
      if(fark && eslenen<Math.min(sol,sag) && (d.fark.ilkTaraf===0 || d.fark.ilkTaraf===1)) fark.ilkTaraf=d.fark.ilkTaraf;
      const eklenen=d.tamamlama?.eklenen, eksik=Math.abs(sol-sag);
      const tamamlama:Tamamlama|undefined=bitti&&!pay&&(!fark||fark.buldu)&&Number.isInteger(eklenen)&&eklenen>=0&&eklenen<=eksik?
        {eklenen,onaylandi:d.tamamlama.onaylandi===true&&eklenen===eksik}:undefined;
      const kap=d.tamamlama?.kap;
      if (yol!=='minik' && tamamlama?.onaylandi && kap &&
        Number.isInteger(kap.aktarilan) && kap.aktarilan>=0 && kap.aktarilan<=Math.max(sol,sag)) {
        tamamlama.kap={aktarilan:kap.aktarilan,ters:kap.ters===true,buldu:kap.buldu===true&&kap.aktarilan===Math.max(sol,sag)};
      }
      return {tur:Number(d.tur),olculen,bitti,pay,bitirilen,tahmin,fark,tamamlama};
    }
  } catch { /* İlk gelişte boş tezgâh. */ }
  return {tur:0,olculen:0,bitti:false,bitirilen:0};
}
