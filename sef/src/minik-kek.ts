import {h} from '../../src/ui/dom';
import {dugme} from './gorsel';
import {hareket,jest,merkez,icinde,zaman} from './hareket';
import {kremaTorbasi,kremalar,type Krema} from './kurabiye-tepsisi';
import {tartResmi,tartMeyveAdi} from './tart-tarifi';
import './minik-kek.css';

export type KekFisi='cilek'|'orman'|'muz';
type Meyve='cilek'|'yaban'|'muz';
interface KremaCicegi {tat:Krema;boy:number}
export interface KekPorsiyonu {cig?:boolean;cicekler:(KremaCicegi|null)[];meyveler:(Meyve|null)[]}
const fisler:Record<KekFisi,{tat:Krema;meyve:Meyve}>={cilek:{tat:'cilek',meyve:'cilek'},orman:{tat:'kakao',meyve:'yaban'},muz:{tat:'vanilya',meyve:'muz'}};
export const kekFisiniOku=(v:unknown):KekFisi=>v==='orman'||v==='muz'?v:'cilek';
const kremaMi=(v:unknown):v is Krema=>v==='cilek'||v==='kakao'||v==='vanilya';
const meyveMi=(v:unknown):v is Meyve=>v==='cilek'||v==='yaban'||v==='muz';
const dosyalar=import.meta.glob<string>('../../assets/sef/minik-kek/*.webp',{eager:true,query:'?url',import:'default'});
const cicek=(tat:Krema)=>h('img.mk-rozet',{src:dosyalar['../../assets/sef/minik-kek/'+tat+'.webp'],alt:'',draggable:false,'data-tat':tat});
const meyve=(tat:Meyve)=>h('img.mk-meyve',{src:tartResmi(tat),alt:'',draggable:false,'data-meyve':tat});
const tabanlar={
  tam:new URL('../../assets/sef/tatli/kek-sade.webp',import.meta.url).href,
  cig:new URL('../../assets/sef/tatli/kek-cig.webp',import.meta.url).href,
  yanik:new URL('../../assets/sef/tatli/kek-yanik.webp',import.meta.url).href,
};
const yerler=[{x:28,y:45},{x:51,y:36},{x:73,y:46}];
export function kekPorsiyonunuOku(v?:Partial<KekPorsiyonu>):KekPorsiyonu{
  const cicekler=yerler.map((_,i)=>{const c=v?.cicekler?.[i];return c&&kremaMi(c.tat)&&Number.isFinite(c.boy)?{tat:c.tat,boy:Math.min(1,Math.max(.48,c.boy))}:null;});
  const meyveler=yerler.map((_,i)=>{const m=v?.meyveler?.[i];return meyveMi(m)?m:null;});
  return {cicekler,meyveler,...(v?.cig===true?{cig:true}:{})};
}
export function kekOrnegi(fis:KekFisi){
  const p=kekPorsiyonunuOku(),istek=fisler[fis];
  p.cicekler[0]={tat:istek.tat,boy:.93};p.cicekler[2]={tat:istek.tat,boy:.93};p.meyveler[1]=istek.meyve;
  return p;
}
export function kekFarki(p:KekPorsiyonu,fis:KekFisi){
  const istek=fisler[fis],c=p.cicekler.filter(Boolean),m=p.meyveler.filter(Boolean);
  return Number(c.length!==2||c.some(rozet=>rozet?.tat!==istek.tat))+Number(m.length!==1||m[0]!==istek.meyve)+Number(!!p.cig);
}
export function kekFisRozeti(fis:KekFisi){
  const {tat,meyve:m}=fisler[fis];
  return h('span.mk-fis',{role:'img','aria-label':'İki '+{cilek:'çilekli',kakao:'kakaolu',vanilya:'vanilyalı'}[tat]+' krema çiçeği ve bir '+tartMeyveAdi[m].toLocaleLowerCase('tr')},cicek(tat),cicek(tat),meyve(m));
}
function dekor(k:HTMLElement,p:KekPorsiyonu){
  k.querySelectorAll('.mk-dekor').forEach(el=>el.remove());
  for(const i of [1,0,2]){
    const c=p.cicekler[i],m=p.meyveler[i],yer=yerler[i];
    if(c){const r=cicek(c.tat);r.classList.add('mk-dekor');r.dataset.yer=String(i);r.style.left=yer.x+'%';r.style.top=yer.y+'%';r.style.width=(19+c.boy*20)+'%';k.append(r);}
    if(m){const r=meyve(m);r.classList.add('mk-dekor');r.style.left=yer.x+'%';r.style.top=(yer.y-(c?7:2))+'%';k.append(r);}
  }
}
export function minikKek(p:KekPorsiyonu,fazlaPisti=false){
  const k=h('span.mk-kek',{role:'img','aria-label':'Hazırladığın minik kek'},h('img.mk-taban',{src:tabanlar[fazlaPisti?'yanik':p.cig?'cig':'tam'],alt:'',draggable:false}));
  dekor(k,p);return k;
}
/** Torbaya ya da meyveye dokun, süs kekin sıradaki yerine kendi gider; yerler dolunca adım kapanır. */
export function kekSusle(alan:HTMLElement,raf:HTMLElement,p:KekPorsiyonu,kremaAdimi:boolean,kaydet:()=>void,ileri:()=>void,istek?:KekFisi,fazlaPisti=false){
  const sunum=minikKek(p,fazlaPisti),stand=h('img.mk-stand',{src:dosyalar['../../assets/sef/minik-kek/stand.webp'],alt:'',draggable:false});
  const tezgah=h('div.mk-tezgah',{},stand,sunum);
  const kalip=h('div.mk-kaynaklar',{role:'group','aria-label':kremaAdimi?'Krema torbaları':'Meyveler'});
  const istenen=kremaAdimi?fisler[istek??'cilek'].tat:fisler[istek??'cilek'].meyve;
  const bosYer=()=>kremaAdimi?[0,2].find(i=>!p.cicekler[i]):[1].find(i=>!p.meyveler[i]);
  let mesgul=false;
  const bitti=()=>{if(bosYer()===undefined){mesgul=true;window.setTimeout(()=>{if(tezgah.isConnected)ileri();},zaman(650));}};
  for(const k of kremaAdimi?(['cilek','kakao','vanilya'] as const):(['cilek','yaban','muz'] as const)){
    const b=dugme(kremaAdimi?kremalar[k as Krema].ad+' kremasını sık':tartMeyveAdi[k as Meyve]+' koy','mk-kaynak',kremaAdimi?kremaTorbasi(k as Krema):meyve(k as Meyve));
    b.dataset.tur=k;if(k===istenen){b.dataset.el='';b.dataset.elHedef='.mk-tezgah .mk-kek';}
    const koy=()=>{
      const yer=bosYer();if(mesgul||yer===undefined)return;
      mesgul=true;b.style.translate='';
      const r=sunum.getBoundingClientRect(),m=merkez(b);
      const dx=r.left+r.width*yerler[yer].x/100-m.x,dy=r.top+r.height*(yerler[yer].y-(kremaAdimi?14:4))/100-m.y;
      const git={translate:dx+'px '+dy+'px'};
      b.classList.add('mk-ucan');
      void hareket(b,kremaAdimi?[{translate:'0 0'},{...git,offset:.45},{...git,offset:.8,scale:'.92'},{translate:'0 0'}]:[{translate:'0 0'},git],kremaAdimi?760:340).then(()=>{
        if(!tezgah.isConnected)return;
        b.classList.remove('mk-ucan');
        if(!kremaAdimi)p.meyveler[yer]=k as Meyve;
        mesgul=false;kaydet();dekor(sunum,p);bitti();
      });
      if(kremaAdimi)window.setTimeout(()=>{if(tezgah.isConnected){p.cicekler[yer]={tat:k as Krema,boy:.93};dekor(sunum,p);}},zaman(520));
    };
    jest(b,{tasi:(n,ilk)=>{if(!mesgul)b.style.translate=(n.x-ilk.x)+'px '+(n.y-ilk.y)+'px';},
      birak:(n,_ilk,tik)=>{b.style.translate='';if(tik||icinde(sunum,n,20))koy();},iptal:()=>{b.style.translate='';},klavye:koy});
    kalip.append(b);
  }
  alan.append(tezgah);raf.append(kalip);bitti();
}
