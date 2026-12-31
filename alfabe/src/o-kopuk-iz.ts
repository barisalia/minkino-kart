// Açıklık boyunca iki ucun konumu [0, 1]. Ekran pikseli saklanmaz.
export type KopukIzi = {sol:number; sag:number};
export const acikHalka = ():KopukIzi => ({sol:0,sag:1});
export function oIziOku(veri:unknown):KopukIzi {
  const {sol,sag}=(veri??{}) as Partial<KopukIzi>;
  return typeof sol==='number' && typeof sag==='number' && sol>=0 && sol<=sag && sag<=1
    ? {sol,sag} : acikHalka();
}
export type Uc = keyof KopukIzi;
export function ucuTasi(iz:KopukIzi, uc:Uc, mesafe:number, yardim:boolean):KopukIzi {
  // Bir dokunma, ters yönde çekme veya küçük parmak titremesi halkayı kapatmaz.
  const ileri=uc==='sol'?mesafe:-mesafe;
  if(!Number.isFinite(ileri)||ileri<.045) return iz;
  const kalan=iz.sag-iz.sol;
  const yol=ileri+(yardim?.19:.065)>=kalan?kalan:ileri;
  if(uc==='sol') return {sol:yol===kalan?iz.sag:iz.sol+yol,sag:iz.sag};
  return {sol:iz.sol,sag:yol===kalan?iz.sol:iz.sag-yol};
}

