import tablo from './yeme-kareleri.json';
import type {RestoranKarakteri} from './restoran-karakterleri';
import type {Parca} from './tepsi-fisleri';

/** Astra'nın çatallı on yeme karesi: 0–2 çatal ağza gelir, 3 ısırır, 4–7 çiğner, 8 yutar, 9 sevinir. */
const kareler=import.meta.glob<string>('../../assets/sef/salon/yeme/*.webp',{eager:true,query:'?url',import:'default'});
export const YEME_KARESI=10;
/** Isırığın karesi: porsiyon bu anda azalır. */
export const ISIRMA=3;
export const yemeKaresi=(kim:RestoranKarakteri,i:number)=>kareler['../../assets/sef/salon/yeme/'+kim+'-'+i+'.webp'];
/** Milisaniye süreler ve ilk karede çatalın ucundaki lokmanın yeri (beden kutusunun enine ve boyuna oranla). */
export const yemeOlcusu=(kim:RestoranKarakteri)=>(tablo as unknown as Record<RestoranKarakteri,{sure:number[];uc:[number,number]}>)[kim];
const CATALLI=new Set<Parca>(['makarna','krep','mucver','sis','salata','tavuk','omlet','manti']);
/** Kaşıkla, bardakla ya da elle yenen yemeklerde çizimdeki çatal yanlış olur; onlar kendi pozlarıyla sürer. */
export const catallaYenir=(p:Parca)=>CATALLI.has(p);
/** Tam puanda sevinç karesine dek sürer; istek eksikse yutunca biter; kötü lokmada ısırınca yüz buruşur. */
export const sonYemeKaresi=(puan:number)=>puan>=3?9:puan<2?ISIRMA+1:8;
