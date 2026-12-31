// Deney masası ve Su Bahçesi aynı çiçek ve dört bölgelik paleti kullanır.
// Yayın görseli değişmez. Yerelde sadece dört renk adı tutulur.
import kaynakCicek from '../../assets/deney/ceren/rk-cicek.webp';
export const RENK_KODU = {su:'#bceeff',sari:'#ffce0d',mavi:'#169eff',kirmizi:'#ff2037',yesil:'#73c62c',turuncu:'#ff7612',mor:'#a439e8',kahve:'#a95522'};
export type Renk = keyof typeof RENK_KODU;
export type Pigment = Exclude<Renk,'su'>;

export const BOLGE=['yesil','turuncu','mor','kahve'] as const;
export type Bolge = typeof BOLGE[number];
type Cizim=Record<Bolge,Pigment|null>;
const bos=():Cizim=>({yesil:null,turuncu:null,mor:null,kahve:null});
export const KAYIT='minkino.deney.renk-resmi.1';
export function onceki():Cizim|null {
  try{
    const c=JSON.parse(localStorage.getItem(KAYIT)??'null');
    if (c && BOLGE.every(b=>typeof c[b]==='string' && Object.hasOwn(RENK_KODU,c[b]) && c[b]!=='su')){
      return Object.fromEntries(BOLGE.map(b=>[b,c[b]])) as Cizim;
    }
  }catch{/* Bu aygıtta kayıt kapalı olabilir. */}
  return null;
}


export async function cicekKur(gereken:readonly Bolge[]){
  const kagit=document.createElement('canvas');
  const kaynak=new Image();
  kaynak.src=kaynakCicek;
  await kaynak.decode();
  const w=kagit.width=kaynak.naturalWidth, h=kagit.height=kaynak.naturalHeight;
  const ctx=kagit.getContext('2d',{willReadFrequently:true})!;
  ctx.drawImage(kaynak,0,0);
  const im=ctx.getImageData(0,0,w,h);
  const bolgeler=new Uint8Array(w*h), kenar=new Uint8ClampedArray(w*h);
  const renkler=bos();
  for(const b of BOLGE)if(!gereken.includes(b))renkler[b]=b;
  for(let n=0;n<w*h;n++){
    const i=n*4, r=im.data[i],g=im.data[i+1],b=im.data[i+2];
    if(!im.data[i+3])continue;
    // Kaynak çizimin düz dolgu alanı 253–254 alfa taşıyor. Boyayı
    // opak bas, saydam fonu ve ince kenardaki geçişi olduğu gibi tut.
    if(im.data[i+3]>=253)im.data[i+3]=255;
    const sinif=g>r&&g>b?0:b>r?2:n>w*h*.703?3:1;
    bolgeler[n]=sinif+1;
    // Kenar yumuşatmasını ve siyah mürekkebi koru.
    kenar[n]=Math.max(0,(Math.max(r,g,b)-14)*255/([188,215,216,135][sinif]-14));
  }
  const yenile=()=>{
    const palet=BOLGE.map(k=>parseInt(renkler[k]?RENK_KODU[renkler[k]!].slice(1):'ffffff',16));
    for(let n=0;n<w*h;n++){
      if(!bolgeler[n])continue;
      const rgb=palet[bolgeler[n]-1],i=n*4,v=kenar[n]/255;
      im.data[i]=v*(rgb>>16);im.data[i+1]=v*((rgb>>8)&255);im.data[i+2]=v*(rgb&255);
    }
    ctx.putImageData(im,0,0);
  };
  yenile();
  return {kagit,renkler,bolgeler,renklendir:yenile};
}

export async function hatiraCicegi(){
  const eski=onceki();
  if(!eski)return null;
  const c=await cicekKur([]);
  Object.assign(c.renkler,eski);
  c.renklendir();
  return c.kagit;
}
