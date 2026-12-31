import {h} from '../../src/ui/dom';
import {dilimIcleri,durumIstegi,type Kat,type Durum,type DurumIci} from './durum-tarifi';
import './durum.css';

const resimler=import.meta.glob<string>(['../../assets/sef/durum/{lavas,rulo,rulo-don-*,dilim-sarmal,servis-tabagi,marul,salatalik,domates,peynir,bicak,kesit-*}.webp','../../assets/sef/sahneler/tahta.webp','../../assets/sef/firin/zeytin.webp'],{eager:true,query:'?url',import:'default'});
export const durumSrc=(yol:string)=>resimler['../../assets/sef/'+yol+'.webp'];
export const durumResmi=(yol:string,sinif='')=>h('img',{src:durumSrc(yol),alt:'',class:sinif,draggable:false});
/** Lavaş, rulo, bıçak ve malzemeler ekranda aynı çizgi kalınlığındadır; kopyaları ekip/sef/cizgi-esitle.py üretir. */
const icYollari:Record<DurumIci,string>={domates:'durum/domates',marul:'durum/marul',salatalik:'durum/salatalik',peynir:'durum/peynir',zeytin:'firin/zeytin'};
export function durumIc(tur:DurumIci){const im=durumResmi(icYollari[tur],'dr-ic');im.dataset.tur=tur;return im;}
export function diziliKat(k:Kat){
  const im=durumIc(k.tur);im.classList.add('dr-dizili');
  im.style.left=k.x+'%';im.style.top=k.y+'%';im.style.rotate=(k.x*1.3+k.y)%50-25+'deg';return im;
}
/** Kesilmiş yüzde görünen içler: lavaşa konan sırayla birbirinin üstüne biner, yüzün ovalini doldurur. */
function kesitDolgusu(t:Durum,i:number){
  const katlar=dilimIcleri(t,i).sort((a,b)=>a.y-b.y);
  if(!katlar.length)return;
  const ic=h('span.dr-kesit-yuvasi');
  for(const [j,k] of katlar.entries()){
    const dolgu=h('span.dr-kesit-kati',{'data-tur':k.tur});
    const resim=k.tur==='zeytin'?durumIc(k.tur):durumResmi('durum/kesit-'+k.tur);
    const n=katlar.length,dikey=n===1?50:n===2?38+26*j:27+46*j/(n-1);
    dolgu.style.left=(katlar.length===1?50:j%2===0?46:54)+(k.x-50)*.08+'%';
    dolgu.style.top=dikey+'%';
    dolgu.style.rotate=((j%2===0?-1:1)*(9+(k.y%12)))+'deg';
    dolgu.append(resim);ic.append(dolgu);
  }
  return ic;
}
export function durumDilimi(t:Durum,i:number){
  const kesit=h('span.dr-kesit',{'data-dilim':i},durumResmi('durum/dilim-sarmal','dr-hamur'));
  const ic=kesitDolgusu(t,i);
  if(ic)kesit.append(ic);
  return kesit;
}
/** Kesik yerleri, rulonun enine oranla. */
export const kesikler=[33,67] as const;
/** Rulonun sol ucundaki yuvarlak yüzün yarı eni (resmin enine oranla); IC_*, dış çizgisinin iç kenarı. */
const UC=6.85,IC_EN=6.24,IC_BOY=44;
/** Rulo resminin kendi yuvarlak ucu, istenen kesiğe taşınmış hâli. `no`, hangi kesikten sonra görüneceğidir. */
function ruloUcu(orta:number,no:number,sinif='',ic?:HTMLElement){
  const uc=h('span.dr-uc',{class:'dr-uc '+sinif,'data-no':no},durumResmi('durum/rulo'));
  uc.style.left=orta-UC+'%';uc.style.width=2*UC+'%';
  if(ic)uc.append(ic);
  return uc;
}
/** Rulonun üç parçasından biri. Bitişik durunca bütün rulodur; ayrılınca kesik yüzü ve içi görünür. */
export function ruloParcasi(t:Durum,i:0|1|2){
  const sinir=[0,...kesikler,100],bas=sinir[i],son=sinir[i+1],dik=i?bas-.2:0;
  const govde=durumResmi('durum/rulo','dr-rulo-govde');
  // Parçanın arka ucu da yuvarlaktır: gövde, uçtaki çizginin içine kadar gelir, çizgi arkadaki uçtan görünür.
  const kavis=i<2?Array.from({length:33},(_,k)=>{const a=Math.PI*k/32,ince=k<16?1.7*(1-Math.sin(a))**4:0;return (son+IC_EN*Math.sin(a)).toFixed(2)+'% '+(49.5-IC_BOY*Math.cos(a)-ince).toFixed(2)+'%';}):['100% 0','100% 100%'];
  govde.style.clipPath='polygon('+[dik+'% 0',son+'% 0',...kavis,son+'% 100%',dik+'% 100%'].join(',')+')';
  const p=h('span.dr-parca',{'data-parca':i});
  p.style.transformOrigin=(bas+son)/2+'% 50%';
  if(i<2)p.append(ruloUcu(son,i+1,'dr-uc-arka'));
  p.append(govde,ruloUcu(i?bas:UC,i,'',kesitDolgusu({...t,kesimler:[...kesikler]},i)));
  return p;
}
/** Sarılırken dönen rulonun kareleri; yoksa tek resim. */
export const ruloKareleri=[durumSrc('durum/rulo'),...Object.keys(resimler).filter(k=>k.includes('/rulo-don-')).sort().map(k=>resimler[k])];
export function durumTabagi(t:Durum){
  return h('span.dr-tabak',{},durumResmi('durum/servis-tabagi','dr-porselen'),...[0,1,2].map(i=>durumDilimi(t,i)));
}
export function durumOrnegi(id:string){
  const hedef=durumIstegi(id);
  return durumTabagi({evre:'sun',sarma:1,kesimler:[34,66],katlar:hedef.flatMap((tur,j)=>[0,1,2].map(i=>({tur,x:24+26*i,y:36+j*14})))});
}
