import { adlar, resim, tuval } from './sahne';
import { karisimBul, renkBilgisi, type AnaBoya, type KarisimId } from './boya-karistir/renkler';
import type { Rgb } from './kase';

export const ek = adlar(import.meta.glob<string>('../../assets/resim/boya-karistir/bahce/*.webp', { eager:true, query:'?url', import:'default' }));
const bilgiler = import.meta.glob<Record<string,number[]>>('../../assets/resim/boya-karistir/bahce/*.json',{eager:true,import:'default'});
export const kagitlar = ['cicek','gok','golet','cayir'];
export type Renkler = Record<string,KarisimId>;
export const renk = (b?: readonly AnaBoya[]) => karisimBul(b ?? [])?.id;
export function rgb(id: KarisimId='beyaz'): Rgb {
  const n = parseInt(renkBilgisi(id).hex.slice(1),16);
  return [n>>>16, (n>>>8)&255,n&255];
}
export function gorsel(src:string, sinif='') {
  const im = new Image();
  im.src=src; im.alt=''; im.className=sinif; im.draggable=false;
  return im;
}

const W=760,H=870;
/** `pad`, `ust`: 760×870'lik çizimin bu kalıptaki yeri. */
export type Kalip={hat:HTMLImageElement|HTMLCanvasElement; adlar:string[]; bolge:Uint8Array; canli:boolean; w:number; h:number; pad:number; ust:number};
const hazir = new Map<string, Promise<Kalip>>();
export function yukle(ad:string) {
  if (!hazir.has(ad)) hazir.set(ad, oku(ad).catch(e => { hazir.delete(ad); throw e; }));
  return hazir.get(ad)!;
}
async function oku(ad:string):Promise<Kalip> {
  const yeni=kagitlar.includes(ad);
  const hat=gorsel((yeni?ek:resim)[ad+'-hat']);
  const maske=gorsel((yeni?ek:resim)[ad==='kelebek'?'bolge':ad+'-bolge']);
  await Promise.all([maske.decode(),hat.decode()]);
  const [,g]=tuval(W,H,true);
  g.imageSmoothingEnabled=false;
  g.drawImage(maske,0,0,W,H);
  const veri=g.getImageData(0,0,W,H).data;
  const bolge=new Uint8Array(W*H);
  for(let i=0;i<bolge.length;i++) bolge[i]=yeni?veri[4*i]:Math.round(veri[4*i]/40);
  const adlar:string[]=[];
  if(yeni){
    const tablo=bilgiler['../../assets/resim/boya-karistir/bahce/'+ad+'.json'];
    for(const [k,l] of Object.entries(tablo))for(const n of l)adlar[n]=k;
  }else if(ad==='kelebek')adlar.push('','solUst','ust','solAlt','alt','govde');
  else if(ad==='kurbaga')adlar.push('','sirt','bacak','bacak','bacak','karin');
  else if(ad==='bulut')adlar.push('','ust','alt','ust','alt','alt');
  else if(ad==='salyangoz')adlar.push('','kabuk','bas','iz','bas');
  else adlar.push('','saz','govde');
  if(!yeni){
    // Canlının dışı ayrı bir yerdir: siyah çizgi duvar sayılır, kenardan içeri yürünür. Kalan boşluk (göz akı) hep beyazdır.
    g.clearRect(0,0,W,H);g.drawImage(hat,0,0,W,H);
    const cizgi=g.getImageData(0,0,W,H).data;
    adlar[ZEMIN]='zemin';
    const acik=(i:number)=>!bolge[i]&&cizgi[4*i+3]<128;
    const yigin:number[]=[];
    const gir=(i:number)=>{if(acik(i)){bolge[i]=ZEMIN;yigin.push(i)}};
    for(let x=0;x<W;x++){gir(x);gir(W*(H-1)+x)}
    for(let y=0;y<H;y++){gir(y*W);gir(y*W+W-1)}
    while(yigin.length){
      const i=yigin.pop()!,x=i%W;
      if(x)gir(i-1);if(x<W-1)gir(i+1);if(i>=W)gir(i-W);if(i<W*(H-1))gir(i+W);
    }
    for(let i=0;i<bolge.length;i++)if(acik(i))bolge[i]=AK;
  }
  return {hat,adlar,bolge,canli:!yeni,w:W,h:H,pad:0,ust:0};
}
/** Her çizimin dolu satırları [ilk, son]: üstündeki ve altındaki boşluk kırpılır, resim kâğıdı doldurur. */
const DOLU:Record<string,readonly [number,number]>={cicek:[185,870],gok:[8,815],golet:[85,840],cayir:[170,835],kelebek:[220,775],bulut:[205,755],kurbaga:[160,800],salyangoz:[205,755]};
/** Yatay kâğıt: çizim kendi oranında ortada durur, iki yanında kenar sütunu sürer (gök, zemin ve zeminin çizgisi). */
export function genislet(k:Kalip,ad:string,oran:number):Kalip{
  const [ust,son]=DOLU[ad],h=son-ust,w=Math.round(h*oran),pad=Math.round((w-W)/2);
  const bolge=new Uint8Array(w*h);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)
    bolge[i]=k.bolge[(y+ust)*W+Math.max(0,Math.min(W-1,x-pad))];
  const [hat,g]=tuval(w,h);
  g.drawImage(k.hat,0,ust,W,h,pad,0,W,h);
  if(pad>0){g.drawImage(k.hat,0,ust,1,h,0,0,pad,h);g.drawImage(k.hat,W-1,ust,1,h,pad+W,0,w-pad-W,h)}
  return {...k,hat,bolge,w,h,pad,ust};
}
const ZEMIN=8,AK=9;

// Boya yalnız çizimdeki kapalı alanlara uygulanır. En üst kat her zaman özgün siyah çizgidir.
export class Yuzey {
  readonly kat:ReturnType<typeof tuval>;
  private readonly boya:ImageData;
  private readonly davet:ReturnType<typeof tuval>;
  private imza='';
  /** `hale`: davet yalnız bölgenin çevresinde halka olur, örneğin rengi solmaz. */
  constructor(readonly kalip:Kalip,private readonly hale=false){
    const {w,h}=kalip;
    this.kat=tuval(w,h);this.davet=tuval(w,h);this.boya=this.kat[1].createImageData(w,h);
    this.kat[0].className='rs-hat';
    this.davet[0].className=hale?'rs-isik rs-hale':'rs-isik';
  }
  ekle(e:HTMLElement){e.append(this.kat[0],this.davet[0])}
  /** Renk bölgenin adıyla (örnek) ya da '#numara' ile (özgür boyama, her taç yaprağı ayrı) verilir. */
  goster(renkler:Renkler, hedef=''){
    const imza=JSON.stringify(renkler)+'/'+hedef;
    if(imza===this.imza)return;
    this.imza=imza;
    const {adlar,bolge,hat,canli,w:W,h:H}=this.kalip;
    const tablo=Array.from({length:256},(_,i)=>{
      if(!i||adlar[i]==='zemin')return undefined; // zemini arkadaki yaprak taşır
      const id=renkler['#'+i]??renkler[adlar[i]];
      return id?rgb(id):canli?rgb():undefined;
    });
    const d=this.boya.data;
    for(let i=0,j=0;i<bolge.length;i++,j+=4){
      const r=tablo[bolge[i]];
      if(r){d[j]=r[0]; d[j+1]=r[1];d[j+2]=r[2];d[j+3]=255}
      else d[j+3]=0;
    }
    const g=this.kat[1];
    g.putImageData(this.boya,0,0);
    g.drawImage(hat,0,0,W,H);
    const [el,ctx]=this.davet;
    el.hidden=!hedef;
    if(!hedef)return;
    for(let i=0,j=0;i<bolge.length;i++,j+=4){
      const secili=adlar[bolge[i]]===hedef;
      d[j]=d[j+1]=d[j+2]=255;d[j+3]=secili?255:0;
    }
    if(!this.hale){ctx.putImageData(this.boya,0,0);return}
    const [m,mg]=tuval(W,H),halka=(r:number,renk:string)=>{
      const [t,tg]=tuval(W,H);
      for(let i=0;i<24;i++)tg.drawImage(m,r*Math.cos(i*Math.PI/12),r*Math.sin(i*Math.PI/12));
      tg.globalCompositeOperation='source-in';tg.fillStyle=renk;tg.fillRect(0,0,W,H);ctx.drawImage(t,0,0);
    };
    mg.putImageData(this.boya,0,0);
    ctx.clearRect(0,0,W,H);halka(30,'#ff2985');halka(15,'#fff');
    ctx.globalCompositeOperation='destination-out';ctx.drawImage(m,0,0);ctx.globalCompositeOperation='source-over';
  }
  /** Parmağın altındaki bölgenin numarası; çizgiye değince en yakın bölge. */
  no(x:number,y:number){
    const {adlar,bolge,w:W,h:H}=this.kalip;
    const yerde=(u:number,v:number)=>u<0||v<0||u>=W||v>=H?0:bolge[Math.floor(v)*W+Math.floor(u)];
    const n=yerde(x,y);
    if(adlar[n])return n;
    for(let r=3;r<=70;r+=3)for(let i=0;i<24;i++){
      const a=i*Math.PI/12,k=yerde(x+r*Math.cos(a),y+r*Math.sin(a));
      if(adlar[k]&&adlar[k]!=='zemin')return k;
    }
    return 0;
  }
  bul(x:number,y:number,aday:string[],enCok=52){
    const {adlar,bolge,w:W,h:H}=this.kalip;
    const yerde=(u:number,v:number)=>u<0||v<0||u>=W||v>=H?'':adlar[bolge[Math.floor(v)*W+Math.floor(u)]];
    const ad=yerde(x,y);
    if(ad&&aday.includes(ad))return ad;
    // İnce şeritler ve küçük beneklerde dokunmayı en yakın seçilebilir bölgeye ver.
    for(let r=4;r<=enCok;r+=4)for(let i=0;i<24;i++){
      const a=i*Math.PI/12, k=yerde(x+r*Math.cos(a),y+r*Math.sin(a));
      if(k&&aday.includes(k))return k;
    }
    return '';
  }
}
