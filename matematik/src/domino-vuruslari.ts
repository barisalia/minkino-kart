import type { Grup } from './muzikli-domino-mantik';

const vuruslar: Record<Grup,readonly number[]> = {
  minik: [1,2,2,1,3,2],
  dort: [2,3,1,4,3,5,2,4],
  buyuk: [3,2,4,1,5,3,6,4,2,5],
};
export const vurusSayisi = (grup: Grup) => vuruslar[grup].length;
export function vurusSorusu(grup: Grup, tur: number, secilen?: number) {
  const sorular=vuruslar[grup];
  const sayi=secilen ?? sorular[tur%sorular.length];
  const enBuyuk=grup==='minik' ? (tur<4 && sayi<=2 ? 2:3) : grup==='dort' ? 5:6;
  // Sessiz ölçü yalnız sıfır yüzü seçildiğinde sorulur.
  const enKucuk=sayi===0?0:1;
  const sayilar=Array.from({length:enBuyuk-enKucuk+1},(_,i)=>i+enKucuk).filter(n=>n!==sayi);
  const celdiriciler = sayilar.sort((a,b)=>Math.abs(a-sayi)-Math.abs(b-sayi) || (tur%2 ? a-b : b-a));
  const adaylar=[sayi,...celdiriciler.slice(0,grup==='minik'?1:2)];
  const basla=(tur+1)%adaylar.length;
  return {sayi,adaylar:adaylar.slice(basla).concat(adaylar.slice(0,basla)),toplam:sorular.length};
}
