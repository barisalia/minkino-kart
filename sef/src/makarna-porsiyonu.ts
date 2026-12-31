/** Makarna tabağının dolu porsiyonu: tezgâhta, tabak defterinde ve salonda aynı yerleşim kullanılır. */
export interface FiyonkYeri {x:number;y:number;aci:number}
/** Çocuğun yaptığı üç fiyonk: en üstte durur, sosu tek tek dökülür. */
export const anaFiyonklar:readonly FiyonkYeri[]=[
  {x:.385,y:.45,aci:-12},{x:.625,y:.44,aci:13},{x:.505,y:.62,aci:-4},
];
/** Tabağı dolduran öbür fiyonklar: altta üst üste oturur. `es`, birlikte yenen ve aynı kıvamda pişen ana fiyonktur. */
export const esFiyonklar:readonly (FiyonkYeri&{es:number})[]=[
  {x:.38,y:.27,aci:9,es:0},{x:.61,y:.265,aci:-8,es:1},{x:.225,y:.42,aci:-24,es:0},
  {x:.775,y:.42,aci:27,es:1},{x:.30,y:.62,aci:15,es:2},{x:.705,y:.625,aci:-17,es:2},
];
export const FIYONK_ENI=.27;
/** Tek fiyonk soslanınca ötekiler sade kalır; üçü de soslanınca bütün tabak soslanır. */
export const esSoslu=(soslanan=7)=>(soslanan&7)===7;
