import type {Hamur,Yas} from '../bahce-ekmegi/tarif';
import type {Tarif} from '../gozleme/tarif';

export type Yemek={tur:'ekmek';urun:Hamur}|{tur:'gozleme';urun:Tarif};
export const iki=[0,1] as const;
export type Yon=typeof iki[number];
export const meyveler=['cilek','kivi','armut','mandalina'] as const;
export type Meyve=typeof meyveler[number];
export type Hedef=Yon|null;
export interface Sofra {
  bolundu:boolean;
  yarim:[Hedef,Hedef];
  ciftler:Meyve[];
  tabak:Hedef[];
  yuva:(number|null)[];
  sunuldu:[boolean,boolean];
}
export const yeni=():Sofra=>({bolundu:false,yarim:[null,null],ciftler:[],tabak:[],yuva:[],sunuldu:[false,false]});
export const adet=(y:Yas)=>y==='2-3'?1:y==='4'?2:3;
export const taneler=(m:Sofra)=>[...m.ciftler,...m.ciftler.slice().reverse()];
// Tablodaki iki orta sıra, seçilen son çiftin iki kopyasıdır.
export function ciftEkle(m:Sofra,t:Meyve){
  const i=m.ciftler.length;
  m.ciftler.push(t);
  m.tabak.splice(i,0,null,null);
  m.yuva.splice(i,0,null,null);
}
export function sonCiftiCikar(m:Sofra){
  if(!m.ciftler.length)return;
  const i=m.ciftler.length-1;
  const k=m.tabak[i];
  if(k!==null&&m.tabak[i+1]===k){
    // Aynı meyve iki kez seçilmişse son çiftin dilimleri bir tabakta olabilir.
    // Öteki tabaktan da bir dilim kaldırırken kalan dilimin yerine dokunma.
    const es=taneler(m).findIndex((t,j)=>t===m.ciftler[i]&&m.tabak[j]===1-k);
    if(es!==-1){
      m.tabak[es]=k;
      m.yuva[es]=m.yuva[i];
    }
  }
  m.ciftler.pop();
  m.tabak.splice(i,2);
  m.yuva.splice(i,2);
  m.sunuldu=[false,false];
}
export function adim(y:Yas,m:Sofra){
  if(!m.bolundu)return 'bol';
  if(m.yarim.includes(null))return 'pay';
  if(m.ciftler.length<adet(y))return 'sec';
  if(m.tabak.includes(null))return 'dagit';
  return m.sunuldu.every(Boolean)?'son':'sun';
}
// Aynı meyveden iki çift seçmek serbest. Her tabakta her türden yarısı olmalı.
export function uygun(m:Sofra,i:number,hedef:Yon){
  const hepsi=taneler(m),a=hepsi[i];
  const pay=m.ciftler.filter(t=>t===a).length;
  return !!a&&hepsi.filter((v,j)=>j!==i&&v===a&&m.tabak[j]===hedef).length<pay;
}
export function kaldir(m:Sofra){
  const i=m.yarim.findIndex(p=>p!==null);
  if(i!==-1)m.yarim[i]=null;
}
export function bosYerler(m:Sofra,k:Yon){
  return m.ciftler.map((_,j)=>j).filter(j=>!m.yuva.some((s,i)=>s===j&&m.tabak[i]===k));
}
/** Tabağın boş yerlerini, karşı tabakta eşi bekleyen gerçek meyvelerle eşleştir.
 * Aynı türden iki çift de olsa her meyve en fazla bir yerde gösterilir. */
export function bekleyenEsler(m:Sofra,k:Yon){
  const meyve=taneler(m);
  const burada=m.tabak.flatMap((t,i)=>t===k?[i]:[]);
  const disarida=m.tabak.flatMap((t,i)=>t===null?[i]:[]);
  const diger=m.tabak.flatMap((t,i)=>t===1-k?[i]:[]);
  const bos=bosYerler(m,k);
  const konum=(i:number)=>m.yuva[i]!;
  const adaylar:number[]=[];
  for(const i of diger){
    const s=burada.findIndex(j=>meyve[j]===meyve[i]&&konum(j)===konum(i));
    if(s>=0)burada.splice(s,1);
    else adaylar.push(i);
  }
  const eksik=adaylar.filter(i=>{
    const s=burada.findIndex(j=>meyve[j]===meyve[i]);
    if(s<0)return true;
    burada.splice(s,1);return false;
  });
  // Uygunsa iki tarafta da aynı boşluğa koy. Dolu yuvanın eşini en yakına öner.
  eksik.sort((a,b)=>Number(bos.includes(konum(b)))-Number(bos.includes(konum(a))));
  const ipucu=new Map<number,number>();
  for(const i of eksik){
    const es=disarida.findIndex(j=>meyve[j]===meyve[i]);
    if(es<0||!bos.length)continue;
    const yer=bos.sort((a,b)=>Math.abs(a-konum(i))-Math.abs(b-konum(i)))[0];
    ipucu.set(yer,disarida.splice(es,1)[0]);bos.splice(0,1);
  }
  return ipucu;
}

function dogru(y:Yas,m:Sofra){
  const gecerli=(a:Hedef[],n:number)=>Array.isArray(a)&&a.length===n&&a.every(k=>k===null||k===0||k===1);
  if(!m||typeof m.bolundu!=='boolean'||!gecerli(m.yarim,2)||
    !Array.isArray(m.sunuldu)||m.sunuldu.length!==2||m.sunuldu.some(a=>typeof a!=='boolean')||
    !Array.isArray(m.ciftler)||m.ciftler.length>adet(y)||!m.ciftler.every(a=>meyveler.includes(a))||
    !gecerli(m.tabak,2*m.ciftler.length)||!Array.isArray(m.yuva)||m.yuva.length!==m.tabak.length)return false;
  if(!m.bolundu&&m.yarim.some(k=>k!==null)||m.yarim[0]!==null&&m.yarim[0]===m.yarim[1])return false;
  if(m.yarim.includes(null)&&m.ciftler.length)return false;
  if((m.tabak.includes(null)||m.ciftler.length!==adet(y))&&m.sunuldu.some(Boolean))return false;
  return m.tabak.every((a,i)=>{
    const s=m.yuva[i];
    if(a===null)return s===null;
    return uygun(m,i,a)&&s!==null&&Number.isInteger(s)&&s>=0&&s<adet(y)&&
      !m.yuva.some((b,j)=>j!==i&&b===s&&m.tabak[j]===a);
  });
}
export function defter(y:Yas,yemek:Yemek){
  const anahtar='minkino-sef-sofra-v1-'+yemek.tur+'-'+y;
  // Tarifte bir malzeme bile değiştiğinde başka bir günün tabaklarını geri getirme.
  const tarif=JSON.stringify(yemek);
  function oku():Sofra{
    try{
      const d=JSON.parse(localStorage.getItem(anahtar)??'null');
      if(d?.tarif===tarif&&dogru(y,d.sofra))return d.sofra;
    }catch{/* Özel tarama veya eksik kayıt. */}
    return yeni();
  }
  function yaz(sofra:Sofra){
    try{localStorage.setItem(anahtar,JSON.stringify({tarif,sofra}));}catch{/* Sahne bellekte devam eder. */}
  }
  return {oku,yaz};
}
