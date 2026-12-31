// Yalnız ad dizini. Özellikle mobil önizlemede her dönüş için yüzlerce
// ayrı ses modülü isteme. Dinlenmeyen kayıtlar indirilmez.
const yollar = Object.keys(import.meta.glob([
  '../../assets/deney/{maceralar,ceren,defter}/ses/*.mp3',
  '../../assets/deney/ses/*.mp3',
  '../../assets/deney/parkur/ses/c-bilim-*.mp3',
]));
const dizin = new Map(yollar.map(yol=>[yol.slice(yol.lastIndexOf('/')+1,-4),yol]));
export const sozMevcut = (id:string)=>dizin.has(id);
export async function sozCoz(id:string,ctx:AudioContext):Promise<AudioBuffer|null>{
  const yol=dizin.get(id);
  if(!yol)return null;
  try{
    const url=import.meta.env.DEV ? new URL(yol,import.meta.url).href : (await import('./soz-adresleri')).adresler[yol];
    if(!url)return null;
    const sonuc=await fetch(url);
    return sonuc.ok ? await ctx.decodeAudioData(await sonuc.arrayBuffer()) : null;
  }catch{return null;}
}
