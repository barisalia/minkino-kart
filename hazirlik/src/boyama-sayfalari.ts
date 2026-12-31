// Boyama sayfalarının çizgileri Astra'nın çizimi (assets/hazirlik/okul: yelken, bahce, kelebek; 1800×1200).
import {okulUrl} from './okul-cizim';
export const sayfalar=['bos','yelken','bahce','kelebek'] as const;
export type ResimSayfasi=typeof sayfalar[number];
export const sayfaAdlari={bos:'Boş kâğıt',yelken:'Yelkenli',bahce:'Limon ağacı',kelebek:'Kelebek'};
const resimler=new Map<ResimSayfasi,HTMLImageElement>();
/** Çizgiler defter açılmadan çözülür; tuval ilk karede dolu gelir. */
export function sayfalariHazirla(){
  return Promise.all(sayfalar.filter(ad=>ad!=='bos').map(ad=>{
    let im=resimler.get(ad);
    if(!im){im=new Image();im.src=okulUrl(ad);resimler.set(ad,im)}
    return im.decode().catch(()=>{});
  }));
}
export function sayfayiCiz(ctx:CanvasRenderingContext2D,sayfa:ResimSayfasi){
  const im=resimler.get(sayfa);
  if(im?.complete&&im.naturalWidth)ctx.drawImage(im,0,0,ctx.canvas.width,ctx.canvas.height);
}
