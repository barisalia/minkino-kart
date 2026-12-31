import {sutlacKasesi} from './sutlac-gorseli';
import {sutlacOrnegi,type SutlacPorsiyonu} from './sutlac-tarifi';
import {minikKek,type KekPorsiyonu} from './minik-kek';
import {kurabiyeDizisi,type KurabiyeTepsisi} from './kurabiye-tepsisi';
import {cigTart,kremaliTart,tartMeyvesiniCiz,type TartDilimi} from './tart-tarifi';
import {h} from '../../src/ui/dom';
import {dugme,ikon} from './gorsel';
import {hareket,icinde,jest,merkez,zaman} from './hareket';
import {tatliResmi} from './tatli-gorsel';
import {susBul,suslemeler} from './susleme-katalog';
import type {TatliCesidi as TatliId,TabakRengi,DondurmaTadi,KurabiyeSekli} from './tatli-ekonomi';
import './tatli-sunumu.css';

const tabaklar={
  nane:new URL('../../assets/sef/sis/tabak-nane.webp',import.meta.url).href,
  sari:new URL('../../assets/sef/sis/tabak-sari.webp',import.meta.url).href,
  beyaz:new URL('../../assets/sef/sis/tabak.webp',import.meta.url).href
};
// Coordinates on the uncropped food artwork, shared by the plate and the customer's bite.
const temelKonum={
  sutlac:{oran:1.5,x:50,y:44,en:28},
  kurabiye:{oran:560/524,x:50,y:52,en:36},
  dondurma:{oran:420/851,x:58,y:18,en:37},
  'minik-kek':{oran:490/417,x:51,y:47,en:24},
  'meyveli-tart':{oran:900/600,x:51,y:54,en:25}
} as const;
const gofretler=new Set(['sus-026','sus-027','sus-028','sus-029','sus-030','sus-031']);
export function susKonumu(tarif:TatliId,sus?:string){
  const k=temelKonum[tarif];
  // Wafers tuck into the side of the scoop, exposing their decorative top.
  if(tarif==='dondurma'&&sus&&gofretler.has(sus)){
    return {...k,x:76,y:12,en:46,aci:18,gomulu:.16};
  }
  return {...k,aci:0,gomulu:0};
}
function susuGoster(katlar:HTMLElement,tarif:TatliId,sus:string|undefined){
  katlar.querySelector('.tatli-susu')?.remove();
  const secim=susBul(sus);
  if(!secim)return;
  const k=susKonumu(tarif,sus);
  katlar.style.setProperty('--sus-x',k.x+'%');katlar.style.setProperty('--sus-y',k.y+'%');
  katlar.style.setProperty('--sus-en',k.en+'%');katlar.style.setProperty('--sus-aci',k.aci+'deg');
  katlar.style.setProperty('--sus-gomulu',k.gomulu*100+'%');
  const cizim=h('img.tatli-susu',{src:secim.resim,alt:secim.ad,draggable:false,'data-sus':secim.id});
  katlar.append(cizim);
}
export function tatliSunumu(id:TatliId,renk:TabakRengi,fazlaPisti=false,sus?:string,tat?:DondurmaTadi,sekil?:KurabiyeSekli,tart?:TartDilimi[],kurabiye?:KurabiyeTepsisi,kek?:KekPorsiyonu,sutlac?:SutlacPorsiyonu){
  if(id==='sutlac'){
    const p=sutlac??sutlacOrnegi(),kase=sutlacKasesi(p);
    return h('span.pastane-porsiyonu.sutlac-porsiyonu',{'data-tur':id,'data-tabak':renk,'data-desen':p.desen},
      h('span.tatli-yiyecek',{},h('span.tatli-katlari',{},kase)));
  }
  const yemek=tatliResmi(id,tat,sekil);
  if(id==='meyveli-tart'&&tart)yemek.src=kremaliTart(fazlaPisti,cigTart(tart));
  yemek.classList.add('tabaktaki-tatli');
  const katlar=h('span.tatli-katlari',{},id==='kurabiye'&&kurabiye?kurabiyeDizisi(sekil??'yildiz',kurabiye):id==='minik-kek'&&kek?minikKek(kek,fazlaPisti):yemek);
  if(id==='meyveli-tart'&&tart)katlar.append(...tart.map(tartMeyvesiniCiz));
  katlar.style.setProperty('--oran',String(id==='kurabiye'&&kurabiye?2.1:id==='minik-kek'&&kek?0.98:temelKonum[id].oran));
  susuGoster(katlar,id,sus);
  return h('span.pastane-porsiyonu',{'data-kek-porsiyon':kek?'true':undefined,'data-kurabiye-tepsi':kurabiye?'true':undefined,'data-tabak':renk,'data-sekil':id==='kurabiye'?sekil??'yildiz':undefined,'data-tur':id,'data-tat':id==='dondurma'?tat??'cilek':undefined,'data-fazla':String(fazlaPisti)},
    h('img.pastane-porsiyon-tabagi',{src:tabaklar[renk],alt:'',draggable:false}),
    h('span.tatli-yiyecek',{},katlar));
}
export function susIstegiRozeti(id:string,uydu?:boolean){
  const s=susBul(id);
  if(!s)return;
  const rozet=h('span.sus-istek-rozeti',{role:'img','data-sus':s.id,'aria-label':s.ad+' ile bir bonus jeton'},
    h('img',{src:s.resim,alt:'',draggable:false}),h('b',{},uydu?ikon('onay'):'+1'));
  if(uydu)rozet.dataset.uydu='true';
  return rozet;
}
/** Dört süs: birine dokununca tatlının üstüne konar ve tatlı hazırdır. Müşterinin istediği süs bonus getirir, başkası da konur. */
export function tatliSunumTezgahi(id:TatliId,tabak:TabakRengi,susSec:(s:string|undefined)=>void,bitir:()=>void,istek?:string,tat?:DondurmaTadi,sekil?:KurabiyeSekli,tart?:TartDilimi[],kurabiye?:KurabiyeTepsisi,kek?:KekPorsiyonu,fazlaPisti=false){
  const porsiyon=tatliSunumu(id,tabak,fazlaPisti,undefined,tat,sekil,tart,kurabiye,kek);
  const katlar=porsiyon.querySelector<HTMLElement>('.tatli-katlari')!;
  const liste=suslemeler(id),sayfa=Math.max(0,Math.floor(liste.findIndex(s=>s.id===istek)/4));
  const raf=h('div.tatli-sus-gozleri',{role:'group','aria-label':'Tatlı süsleri'});
  let mesgul=false;
  const gozler=liste.slice(sayfa*4,sayfa*4+4);
  gozler.forEach((s,i)=>{
    const b=dugme(s.ad,'tatli-sus-dugmesi',h('img',{src:s.resim,alt:'',draggable:false}));
    b.dataset.sus=s.id;if(istek?istek===s.id:i===0){b.dataset.el='';b.dataset.elHedef='.pastane-porsiyonu';}
    const koy=()=>{
      if(mesgul)return;
      mesgul=true;b.style.translate='';
      const r=porsiyon.getBoundingClientRect(),m=merkez(b);
      void hareket(b,[{translate:'0 0'},{translate:(r.left+r.width/2-m.x)+'px '+(r.top+r.height*.35-m.y)+'px',scale:'.7'}],340).then(()=>{
        if(!porsiyon.isConnected)return;
        b.style.visibility='hidden';susSec(s.id);susuGoster(katlar,id,s.id);
        porsiyon.dispatchEvent(new CustomEvent('pastane-sus-yerlesti',{bubbles:true,detail:s.id===istek}));
        window.setTimeout(()=>{if(porsiyon.isConnected)bitir();},zaman(1100));
      });
    };
    jest(b,{tasi:(p,ilk)=>{if(!mesgul)b.style.translate=(p.x-ilk.x)+'px '+(p.y-ilk.y)+'px';},
      birak:(p,_ilk,tik)=>{b.style.translate='';if(tik||icinde(porsiyon,p,20))koy();},iptal:()=>{b.style.translate='';},klavye:koy});
    raf.append(b);
  });
  if(!gozler.length)window.setTimeout(()=>{if(porsiyon.isConnected)bitir();},zaman(1100));
  return {sunum:h('div.pastane-sunum',{},porsiyon),secimler:raf};
}
