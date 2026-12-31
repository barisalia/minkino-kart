export const meyveTurleri=['elma','armut','portakal','kivi','muz','muz-dilim','karpuz','uzum','yaprak'] as const;
export type MeyveTuru=typeof meyveTurleri[number];
export type Nokta=[number,number];
/** Çocuğun parmağıyla çizdiği yol, meyve çiziminin kendi pikseliyle. yan: yolun hangi tarafı kaldı. */
export interface Kesik {yol:Nokta[];yan:0|1}
/** Tabağın ortası 0,0; yarıçapı 500. kok: aynı meyveden kesilen parçalar aynı sayıyı taşır. */
export interface TabakParcasi {tur:MeyveTuru;kok:number;kesikler:Kesik[];x:number;y:number;aci:number}
export interface MeyveHayvan {tur:number;tabak:TabakParcasi[];gozler:Nokta[];canli:boolean;hatira:string|null}
export const yeniHayvan=():MeyveHayvan=>({tur:0,tabak:[],gozler:[],canli:false,hatira:null});

export type Arkadas='mino'|'zipzip';
export type Istek='kelebek'|'balik'|'tavsan'|'tirtil';
export interface Tur {kim:Arkadas;istek?:Istek;tepsi:MeyveTuru[];ilk:MeyveTuru;enCok:number}
// 2-3-4 yaş: istek yok, üç iri meyve, en çok dört parça. 5-6 yaş: arkadaş bir hayvan ister.
const kolay:Tur[]=[
  {kim:'mino',tepsi:['elma','muz','portakal'],ilk:'elma',enCok:4},
  {kim:'zipzip',tepsi:['karpuz','portakal','yaprak'],ilk:'portakal',enCok:4},
  {kim:'mino',tepsi:['armut','kivi','yaprak'],ilk:'armut',enCok:4},
  {kim:'zipzip',tepsi:['muz','kivi','elma'],ilk:'kivi',enCok:4},
];
const zor:Tur[]=[
  {kim:'mino',istek:'kelebek',tepsi:['muz','elma','portakal','yaprak'],ilk:'elma',enCok:8},
  {kim:'zipzip',istek:'balik',tepsi:['portakal','kivi','yaprak','karpuz'],ilk:'kivi',enCok:8},
  {kim:'mino',istek:'tavsan',tepsi:['armut','yaprak','portakal','uzum'],ilk:'portakal',enCok:8},
  {kim:'zipzip',istek:'tirtil',tepsi:['portakal','kivi','muz-dilim','yaprak'],ilk:'portakal',enCok:8},
];
export const turu=(d:MeyveHayvan,buyuk:boolean)=>(buyuk?zor:kolay)[d.tur%4];
export const sesOnu=(kim:Arkadas)=>kim==='mino'?'mino_hayvan_':'zip_hayvan_';
/** Dinle düğmesi ve uzun beklemede söylenen yönerge */
export function hayvanSozu(d:MeyveHayvan,buyuk:boolean){
  const t=turu(d,buyuk),on=sesOnu(t.kim);
  if(d.canli)return on+'acik';
  return d.tabak.length>=(buyuk?5:2)?on+'goz':on+(t.istek??'basla');
}
const sayi=(n:unknown,en:number)=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=en;
const nokta=(n:unknown,en:number):n is Nokta=>Array.isArray(n)&&n.length===2&&sayi(n[0],en)&&sayi(n[1],en);
const kesikMi=(k:Kesik)=>!!k&&(k.yan===0||k.yan===1)&&Array.isArray(k.yol)&&k.yol.length>1&&k.yol.length<=12&&k.yol.every(n=>nokta(n,1400));
export function hayvaniOku(a?:Partial<MeyveHayvan>):MeyveHayvan{
  const d=yeniHayvan();if(!a||typeof a!=='object')return d;
  if(Number.isInteger(a.tur)&&a.tur!>=0)d.tur=a.tur!%1000;
  if(typeof a.hatira==='string'&&/^data:image\/(png|webp);base64,/.test(a.hatira)&&a.hatira.length<200000)d.hatira=a.hatira;
  if(Array.isArray(a.tabak))d.tabak=a.tabak.filter(p=>p&&meyveTurleri.includes(p.tur)&&Number.isInteger(p.kok)&&sayi(p.x,500)&&sayi(p.y,500)&&sayi(p.aci,100)&&Array.isArray(p.kesikler)&&p.kesikler.length<4&&p.kesikler.every(kesikMi)).slice(0,8);
  if(d.tabak.length&&Array.isArray(a.gozler))d.gozler=a.gozler.filter(g=>nokta(g,500)).slice(0,2);
  d.canli=a.canli===true&&d.gozler.length>0;
  return d;
}
