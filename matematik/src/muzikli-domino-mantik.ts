import { vurusSayisi } from './domino-vuruslari';

export type Tas = readonly [number, number];
export type Grup = 'minik' | 'dort' | 'buyuk';
export function grupSec(yas: number): Grup {
  return yas < 4 ? 'minik' : yas === 4 ? 'dort' : 'buyuk';
}

// Her dizi ardışık taşların ortak uçlarını verir. Sonraki sağ uç, yeni ölçünün sesidir.
const eserler: Record<Grup, number[][]> = {
  minik: [[1,2,1,2], [2,1,2,3], [1,3,1,2], [3,2,3,1], [1,1,2,3], [2,3,2,1], [3,1,3,2], [1,2,3,3]],
  dort: [[1,2,3,1], [2,3,1,4], [4,2,3,2,1], [1,4,3,2,4], [3,1,5,2,3], [5,2,2,4,1], [4,5,3,2,5], [2,5,1,3,4], [1,3,4,5,2], [5,3,2,4,1]],
  buyuk: [[1,3,2,4,1], [2,5,3,1,4], [4,2,6,3,5], [1,4,2,5,3], [3,0,2,4,1], [0,4,6,2,5], [4,1,5,0,3], [3,6,0,2,5], [6,2,4,5,3], [2,5,1,6,0], [0,3,6,4,2], [5,1,4,0,6]],
};
export const eserSayisi = (grup: Grup) => eserler[grup].length;
export const dominoAnahtari = (grup: Grup) => 'minkino-domino-v1-' + grup;
export function beste(grup: Grup, tur: number) {
  return eserler[grup][tur % eserSayisi(grup)];
}
export type Soru = { sol: number; sag?: number; yer: number; secenekler: Tas[] };
export function boslukTuru(grup: Grup, tur: number) {
  return (grup === 'dort' && tur >= 6 && tur % 2 === 0) || (grup === 'buyuk' && tur >= 3 && tur % 2 === 1);
}
export function soruKur(grup: Grup, tur: number, adim: number): Soru {
  const dizi = beste(grup, tur);
  const bosluk = boslukTuru(grup, tur);
  const yer = bosluk ? 1 + tur % (dizi.length - 3) : adim + 1;
  const sol = dizi[yer], sag = dizi[yer + 1];
  const az = grup === 'buyuk' && tur >= 4 ? 0 : 1;
  const cok = grup === 'minik' ? (tur === 0 ? 2 : 3) : grup === 'dort' ? (tur < 4 ? 4 : 5) : 6;
  const diger = Array.from({ length: cok - az + 1 }, (_,i) => az + i).filter(n => n !== sol);
  const a = diger[(tur + adim) % diger.length], b = diger[(tur + adim + 1) % diger.length];
  const aday: Tas[] = [grup !== 'minik' && (tur + yer) % 2 === 0 ? [sag,sol] : [sol,sag], [a,b]];
  if (grup !== 'minik') {
    if (bosluk) {
      const farkli = diger.find(n => n !== sag) ?? sol;
      aday[1] = [sol,farkli];
      aday.push([diger.find(n => n !== sag && n !== farkli) ?? a,sag]);
    } else aday.push([b,b]);
  }
  const offset = (tur * 5 + adim + 1) % aday.length;
  return { yer, sol, sag: bosluk ? sag : undefined, secenekler: aday.slice(offset).concat(aday.slice(0,offset)) };
}
export function yerlestir(s: Soru, t: Tas): Tas | undefined {
  for (const [a,b] of [t,[t[1],t[0]]]) {
    if (a === s.sol && (s.sag === undefined || b === s.sag)) return [a,b];
  }
}
export function adimSayisi(grup: Grup, tur: number) {
  return boslukTuru(grup,tur) ? 1 : beste(grup,tur).length - 2;
}
// Ortak uçların sayısı aynı olsa da çocuk hangi yüzü işaretlediyse o yüz korunur.
export function ucDegeri(grup: Grup, tur: number, uc?: number): number | undefined {
  const seri=beste(grup,tur);
  if (uc===undefined || !Number.isInteger(uc) || uc<0 || uc >= (seri.length-1)*2) return undefined;
  return seri[Math.ceil(uc/2)];
}

// İki komşu yüz tek notayı paylaşır. Sıfır da bir süre kaplar, ses çıkarmaz.
export function calimSirasi(grup: Grup, tur: number, ritimUcu?:number) {
  const secili=ucDegeri(grup,tur,ritimUcu)===undefined ? -1 : Math.ceil(ritimUcu!/2);
  return beste(grup,tur).flatMap((nota,yer)=>{
    const katki=yer===secili;
    const adet=katki ? Math.max(1,nota) : 1;
    return Array.from({length:adet},(_,i)=>({nota,yer,katki,vurus:i+1}));
  });
}

type DominoKaydi = { tur: number; adim: number; bitirilen: number; hatali: boolean; uc?: number; ekli?: true; ritim?: { tur: number; buldu: boolean; calinan?:number } };
export function kayitOku(grup: Grup, ham: string | null): DominoKaydi {
  try {
    const v = JSON.parse(ham ?? '{}');
    if (v && Number.isInteger(v.tur) && v.tur >= 0 && v.tur < eserSayisi(grup) && Number.isInteger(v.adim) && v.adim >= 0 && v.adim <= adimSayisi(grup,v.tur)) {
      const ilkBitirilen = v.tur + Number(v.adim === adimSayisi(grup,v.tur));
      const bitirilen = Number.isInteger(v.bitirilen) && v.bitirilen >= ilkBitirilen && v.bitirilen <= eserSayisi(grup) ? v.bitirilen : ilkBitirilen;
      const kayit: DominoKaydi = { tur: Number(v.tur), adim: Number(v.adim), bitirilen: Number(bitirilen), hatali: v.hatali===true };
      if (v.adim===adimSayisi(grup,v.tur) && ucDegeri(grup,v.tur,v.uc)!==undefined) {
        kayit.uc=v.uc;
        if(v.ekli===true) kayit.ekli=true;
      }
      if(v.adim===adimSayisi(grup,v.tur) && Number.isInteger(v.ritim?.tur) && v.ritim.tur>=0 && v.ritim.tur<vurusSayisi(grup)) {
        kayit.ritim={tur:v.ritim.tur,buldu:v.ritim.buldu===true};
        if(kayit.ritim.buldu&&Number.isInteger(v.ritim.calinan)&&v.ritim.calinan>=0&&v.ritim.calinan<=6)kayit.ritim.calinan=v.ritim.calinan;
      }
      return kayit;
    }
  } catch { /* Silinmiş veya eski kayıtta ilk ölçüden başla. */ }
  return { tur: 0, adim: 0, bitirilen: 0, hatali: false };
}
