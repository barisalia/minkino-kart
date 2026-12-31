import salincak from '../../assets/muzik/salincak.json';
import type { Vurus } from './ritim';

// Herkesin kolayca duyabildiği sekiz hece başlangıcı. Uydurma zaman kodu yok.
// "Sal-la" girişindeki Si4, Do5–Do6 aralığının altında olduğundan ilk Do'da başlıyoruz.
const dizilim = [60,62,64,65,67,69,71,72];
export const nakarat:Vurus[]=[1,5,9,13,16,20,23,28].map(i=>{
  const h=salincak.heceler[i];
  return {ses:dizilim.indexOf(h.midi),an:h.basla_ms};
});
export const sarkiSure=salincak.sure_ms;
export function sarkiHedef(ms:number){
  const yer=ms%sarkiSure;
  const tur=Math.floor(ms/sarkiSure);
  const i=nakarat.findIndex(v=>yer<=v.an+260);
  if(i<0)return undefined;
  const v=nakarat[i];
  const kalan=v.an-yer;
  if(kalan>1090)return undefined;
  return {i,ses:v.ses,kalan,tur};
}
