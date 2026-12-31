import type { Seviye, YasKumesi } from '../deney-mantik';

export type Vurus=[seviye:Seviye,an:number];
export const CAM_RENGI=['#53d4ea','#24bfea','#169fed','#3578e8'] as const;
export const KUS_KARE_MS=[36,32,30,75,52,38,30,42] as const;
export const notaSayisi=(k:YasKumesi)=>k==='minik'?3:k==='dort'?5:8;
export const vurusArasi=(ms:number)=>Math.max(385,Math.min(925,ms));
const anahtar=(k:YasKumesi)=>'minkino.deney.bardak-notalari.1.'+k;

export function ezgiyiOku(k:YasKumesi):Vurus[]{
  try {
    const onceki:unknown=JSON.parse(localStorage.getItem(anahtar(k))||'null');
    if(!Array.isArray(onceki)||!onceki.length||onceki.length>notaSayisi(k))return [];
    if(onceki.some((v,n)=>!Array.isArray(v)||v.length!==2||![1,2,3,4].includes(v[0])||
      !Number.isSafeInteger(v[1])||v[1]<0||v[1]>3600000||(n>0?v[1]<onceki[n-1][1]:v[1]!==0)))return [];
    return onceki as Vurus[];
  }catch{return [];}
}

// Bir sonraki gelişte bardaklar farklı yerde olabilir. Sol/sağ değil,
// su seviyesi ile ilk vuruştan itibaren geçen süre saklanır.
export function ezgiyiYaz(k:YasKumesi,vuruslar:Vurus[]){
  try {localStorage.setItem(anahtar(k),JSON.stringify(vuruslar));} catch {/* Geçici oturum. */}
}
