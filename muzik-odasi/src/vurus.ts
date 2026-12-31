/** Çizimin saati sesin kendi zaman damgasıdır. Hazırlık -4…-1,
 * temas 0, geri sekme ve dinlenme 1…7. Dokunma ilk karede karşılık bulur. */
const hiz=15;
export const hazirlikMs=4000/hiz,bitisMs=8000/hiz;
export const vurusKaresi=(ms:number)=>Math.floor(ms*hiz/1000);
// Sıfır anında değnek en altta, hortum ve kanat yukarıda.
export const sefKaresi=(vurus:number)=>[1,5,6,7,0,4,3,2][Math.floor((vurus-Math.floor(vurus))*8)];
export const kuklaKaresi=(ms:number)=>Math.floor((ms+800)%1200/100);
export const nefesKaresi=(ms:number)=>Math.max(0,Math.min(7,vurusKaresi(ms)));
// Eğilme sonrası Lokum bereyi tutar, diğerleri doğrulma pozundan geçer.
export const selamKaresi=(ms:number,lokum:boolean)=>
  ms<350?0:ms<450?1:ms<650?2:ms<750&&!lokum?1:3;

// Herkes doğrulurken Zıpzıp bir an durup bir selam daha verir.
export const zipzipSelami=(ms:number)=>
  ms<750?selamKaresi(ms,false):ms<900?0:ms<985?1:ms<1100?2:ms<1185?1:3;

// 4 temastır. Yeni bir dokunuş, geri sekmeyi beklemez.
export function tefPozu(dokunma:number,eslik:number){
  const d=Math.min(dokunma,eslik>=0?eslik:Infinity);
  if(d>=0&&d<360)return d<90?4:d<166?5:d<256?6:7;
  return eslik<0&&eslik>=-230?eslik< -150?1:eslik< -74?2:3:0;
}

// El hedefe doğru yola çıkmadan önce arkadaşın göz kırpması biter.
export function konserDaveti(ms:number,hedefX:number,hedefY:number){
  const an=Math.max(0,ms)%2200;
  const yan=hedefX<1024?-1:1;
  const q=Math.min(1,Math.max(0,(an-420)/930));
  const bas=1024+yan*185;
  return {x:bas+(hedefX-bas)*q,y:846+(hedefY-74-846)*q,an:Math.min(1100,an*1.6)};
}
export type Vurus={ses:number;fark:number;ikinci?:number};
export function calinan(s:{ornek?:Vurus;sonSes:number;sonVurus:number}):Vurus|undefined {
  const ornek=s.ornek, d=s.sonVurus;
  if(d>=0&&d<bitisMs&&(!ornek||d<Math.abs(ornek.fark)))return {ses:s.sonSes,fark:d};
  if(ornek&&ornek.fark>=-hazirlikMs&&ornek.fark<bitisMs)return ornek;
}

const pozlar=import.meta.glob<string>(['../pozlar/*.webp','!../pozlar/*pamuk*.webp'],{eager:true,query:'?url',import:'default'});
export const pozYolu=(ad:string)=>pozlar[`../pozlar/${ad}.webp`];
type Kesit=readonly [x:number,y:number,en:number,boy:number];
type Tokmak={ad:string;kutu:Kesit;uc:readonly [number,number];oran:number;on:Kesit;parca?:number};
// Kol ve tokmak aynı pozdan gelir. Gövde masanın gerisinde kalır.
const sol:Tokmak={ad:'vurus-kino',kutu:[0,0,627,627],uc:[68,546],oran:.60,on:[0,405,227,222]};
const ortaSol:Tokmak={ad:'vurus-kino',kutu:[627,0,627,627],uc:[855,563],oran:.59,on:[787,462,125,148],parca:3};
const ortaSag:Tokmak={ad:'vurus-kino',kutu:[0,627,627,627],uc:[416,1201],oran:.59,on:[350,1110,127,140],parca:4};
const sag:Tokmak={ad:'vurus-kino',kutu:[627,627,627,627],uc:[1187,1194],oran:.60,on:[1014,1078,240,176]};
export const tokmaklar:readonly Tokmak[]=[sol,sol,ortaSol,ortaSol,ortaSag,sag,
  {ad:'vurus-uzan',kutu:[0,0,887,887],uc:[721,800],oran:.48,on:[425,556,450,331]},
  {ad:'vurus-uzan',kutu:[887,0,887,887],uc:[1701,799],oran:.49,on:[1300,566,474,321]},
];
export const zipPoz=[
  {kutu:[0,0,600,623],ayak:[328,588],el:[229,390,125,125]},
  {kutu:[600,0,619,623],ayak:[906,588],el:[888,390,125,120]},
  {kutu:[0,623,600,667],ayak:[321,1234],el:[229,1035,125,130]},
  {kutu:[600,623,619,667],ayak:[912,1234]},
] as const;
export const minoAyak=[[348,578],[922,578],[348,1194],[925,1194]] as const;
export const odaSesleri=[
  {yer:'ksilofon',calgi:'ksilofon',ses:2},
  {yer:'heykel',calgi:'darbuka',ses:0},
  {yer:'davul',calgi:'davul',ses:1},
  {yer:'canlar',calgi:'can',ses:1},
  {yer:'piyano',calgi:'piyano',ses:3},
] as const;

