import {esKaydi, type EsTuru} from './agirlik-esleri';

export type TartimYasi = 'minik'|'dort'|'bes';
export type TartimSorusu = { paket: number; taslar: readonly number[]; damgalar: readonly number[] };
export const tartimYasi = (yas:number): TartimYasi => yas<4?'minik':yas===4?'dort':'bes';
const agirliklar: Record<TartimYasi, readonly number[]> = {
  minik:[1,2,1,3,2,3], dort:[2,3,1,4,3,5,2,4], bes:[3,5,4,6,2,7,4,8,5,7],
};
export const paketSayisi = (yas:TartimYasi) => agirliklar[yas].length;
export function tartimSorusu(yas:TartimYasi,tur:number):TartimSorusu {
  const paket=agirliklar[yas][tur];
  const taslar=yas==='bes'&&tur>=2?[1,2,3]:yas==='minik'||tur<2?[1]:[1,2];
  const yanlis=paket===1?2:paket-1;
  const damgalar=yas==='minik'?[paket,yanlis]:[paket,yanlis,paket===1?3:paket+1];
  const ilk=(tur+1)%damgalar.length;
  return {paket,taslar,damgalar:[...damgalar.slice(ilk),...damgalar.slice(0,ilk)]};
}
export type PaketKaydi = { tur:number; yuklu:boolean; taslar:number[]; damgalandi:boolean; bitirilen:number; es?:EsTuru };
export const tartimAnahtari=(yas:TartimYasi)=>'minkino-paket-terazisi-v1-'+yas;
export const kutle = (taslar:readonly number[])=>taslar.reduce((a,b)=>a+b,0);
export function tartimKaydi(yas:TartimYasi, ham:string|null):PaketKaydi {
  const ilk={tur:0,yuklu:false,taslar:[],damgalandi:false,bitirilen:0};
  try {
    const d=JSON.parse(ham??'null');
    if(!d||!Number.isInteger(d.tur)||d.tur<0||d.tur>=paketSayisi(yas))return ilk;
    const soru=tartimSorusu(yas,d.tur), yuklu=d.yuklu===true;
    const taslar=yuklu&&Array.isArray(d.taslar)&&d.taslar.length<=9&&d.taslar.every((n:number)=>soru.taslar.includes(n))&&kutle(d.taslar)<=9?[...d.taslar] as number[]:[];
    const damgalandi=d.damgalandi===true&&yuklu&&kutle(taslar)===soru.paket;
    const enAz=d.tur+Number(damgalandi);
    const bitirilen=Number.isInteger(d.bitirilen)&&d.bitirilen>=enAz&&d.bitirilen<=paketSayisi(yas)?d.bitirilen:enAz;
    const es=damgalandi?esKaydi(yas,d.es):undefined;
    if(es?.paketten && soru.paket<2)delete es.paketten;
    return {tur:d.tur,yuklu,taslar,damgalandi,bitirilen,...(es?{es}:{})};
  }catch{return ilk;}
}
