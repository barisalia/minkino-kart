import type { Yemek } from './yemekler';
import type { TarifTezgahi } from './tarif-tezgahlari';
import type { TatliId } from './tatli-atolyesi';

/* Çizimler, kullanılacakları adımdan önce gelir: rafta o an parlayan tarif arkada hazırlanır,
 * karta dokununca o tarif öne alınır. Böylece boş daire ya da sonradan beliren malzeme görünmez;
 * hiç açılmayan mutfak da yüklenmez. */

const dosyalar=import.meta.glob<string>([
  '../../assets/sef/{sahneler,nesneler,misafir,firin,makarna,krep,mucver,sis,durum,kumpir,manti,tost,simit,smoothie,menemen,omlet}/*.webp',
  '../../assets/sef/{tatli,kurabiye,dondurma-tezgahi,minik-kek,krema,sutlac,fis-minyaturleri,tepsi,yikama}/*.webp',
  '../../assets/sef/ikon-atolyesi/{simge,ic,servis}/*.webp',
  '../../assets/sef/tepsi/{gelis,tavuk,icecek}/*.webp','../../assets/sef/salon/*.webp','../../assets/sef/firin/dilimler/*.webp',
  '../../assets/sef/salon/oyuncular/{kino,lokum}-yuru-*.webp','../../assets/sef/dekor-magazasi/cicek.webp','../../assets/sef/suslemeler/sus-{035,037,039}.webp',
],{eager:true,query:'?url',import:'default'});

// Raf kapakları `no-inline` adresiyle çiziliyor; aynı adres ısıtılmalı.
const kapaklar=import.meta.glob<string>('../../assets/sef/{ikon-atolyesi/tarif,bahce-ekmegi,gozleme,isaret,agiz,tepsi/tadim}/*.webp',{eager:true,query:'?url&no-inline',import:'default'});

// Yemek bitince sofraya gelen misafir: ısırma, çiğneme, yudum pozları, salon ve masa.
const tadim=import.meta.glob<string>([
  '../../assets/sef/salon/oyuncular/*-tat-*.webp','../../assets/sef/salon/{salon,masa}.webp',
  '../../assets/sef/sofra-tepki/*-{eksi,eksi-kapali,eksi-konus}.webp',
  '../../assets/sef/arabali-servis/iki-katli-araba.webp','../../assets/hazirlik/kres/cember-zipzip-*.webp',
],{eager:true,query:'?url',import:'default'});

const klasorler=new Map<string,string[]>(),tekler=new Map<string,string>();
for(const [dosya,adres] of Object.entries({...dosyalar,...kapaklar})){
  if(dosya.endsWith('-uzun.webp'))continue;
  tekler.set(dosya.slice('../../assets/sef/'.length,-'.webp'.length),adres);
  // Servisten sonra görünen yüzler açılışa binmez; tadım çizimleriyle birlikte gelir.
  const klasor=/\/misafir\/(\w+-begenmedi|kino-tadim)\.webp$/.test(dosya)?'servis-yuzu':dosya.slice('../../assets/sef/'.length,dosya.lastIndexOf('/'));
  const liste=klasorler.get(klasor);
  if(liste)liste.push(adres);else klasorler.set(klasor,[adres]);
}

klasorler.set('tadim',Object.values(tadim));

// Sipariş tabelası her tarifin ilk karesindedir.
const tabelalar=Object.values(import.meta.glob<string>('../../assets/ortak/dugme/{tabela,tabela-genis,geri,ileri,anahtar,album}.webp',{eager:true,query:'?url',import:'default'}));

export type Grup='ortak'|'tadim'|'restoran'|'tatli'|'bahce-ekmegi'|'gozleme'|'koz'|Yemek|TarifTezgahi;
/** Tepsideki her parça bir gruba düşer; tatlıların hepsi pastanenin çizimlerini kullanır. */
export const parcaGrubu=(parca:Yemek|TarifTezgahi|TatliId):Grup=>Object.hasOwn(gruplar,parca)?parca as Grup:'tatli';
const gruplar:Record<Grup,string[]>={
  koz:[], // Koçanlar ve tadım kareleri kozHazir ile ayrı yüklenir.
  ortak:['isaret','ikon-atolyesi/tarif','ikon-atolyesi/simge','sahneler','nesneler','misafir'],
  tadim:['tadim','servis-yuzu'],
  restoran:['salon','salon/oyuncular','tepsi','tepsi/gelis','fis-minyaturleri'],
  tatli:['tatli','kurabiye','dondurma-tezgahi','minik-kek','krema','sutlac'],
  corba:['sahneler','nesneler','yikama'],salata:['sahneler','nesneler','yikama'],
  pizza:['firin','firin/dilimler','ikon-atolyesi/servis','servis-yuzu'],makarna:['makarna'],krep:['krep'],mucver:['mucver'],sis:['sis'],
  durum:['durum'],kumpir:['kumpir'],manti:['manti'],tost:['tost'],simit:['simit'],tavuk:['tepsi/tavuk'],
  icecek:['smoothie','tepsi/icecek'],menemen:['menemen'],omlet:['omlet','ikon-atolyesi/ic'],
  'bahce-ekmegi':['bahce-ekmegi'],gozleme:['gozleme','bahce-ekmegi'],
};

/** Karta dokununca ilk ekranda görünenler. Rafta beklerken önce bunlar, sonra grupların tamamı yüklenir. */
const ilkler:Partial<Record<Grup,string>>={
  koz:'sis/izgara sis/tezgah sis/eldiven sis/tabak sis/servis-masasi',
  restoran:'salon/salon salon/masa salon/giris-kapisi salon/oyuncular/kino-yuru-0 salon/oyuncular/lokum-yuru-0 tepsi/bistro tepsi/fis',
  tatli:'tatli/pastane-ic dekor-magazasi/cicek dondurma-tezgahi/dondurma-cilek krep/cirpici krep/karisim-kasesi sutlac/ornek tatli/kurabiye tatli/meyveli-tart',
  corba:'sahneler/mutfak sahneler/dolap nesneler/sepet nesneler/domates nesneler/havuc nesneler/marul nesneler/patates nesneler/salatalik',
  salata:'sahneler/mutfak sahneler/dolap nesneler/sepet nesneler/domates nesneler/havuc nesneler/marul nesneler/patates nesneler/salatalik',
  pizza:'firin/tezgah firin/hamur firin/merdane firin/dilimler/biber firin/dilimler/mantar firin/dilimler/peynir',
  makarna:'makarna/tezgah makarna/makarna makarna/mandal makarna/altin-yaprak makarna/ispanak-yaprak makarna/pancar-yaprak',
  krep:'krep/hazirlik krep/krep krep/karisim-kasesi krep/kavanoz-fis krep/krep-adim-tava krep/meyve-sepeti krep/cevir-el krep/sut-sise krep/un-olcek krep/yumurta',
  mucver:'mucver/tezgah mucver/mucver mucver/mucver-fis mucver/mucver-pismis mucver/rende mucver/kabak mucver/havuc mucver/yogurt',
  sis:'sis/tezgah sis/sis sis/su-kabi sis/igne-kuru sis/biber-taze sis/kabak-taze sis/mantar-taze sis/misir-taze sis/sos-feslegen',
  durum:'sahneler/tahta durum/lavas durum/marul durum/domates durum/peynir durum/salatalik firin/zeytin',kumpir:'sahneler/tahta kumpir/kapali kumpir/acik kumpir/misir kumpir/tursu',
  manti:'sahneler/tahta tepsi/tavuk/ocak manti/tabak manti/kat-0 manti/ici manti/kapali-cig manti/kapali manti/peynir manti/un manti/yogurt',
  tost:'sahneler/tahta tost/ekmek tost/izgara-altin tost/kasar nesneler/domates-dilim',simit:'sahneler/tahta simit/susam simit/susamlik',
  'bahce-ekmegi':'bahce-ekmegi/masa bahce-ekmegi/kase-ici bahce-ekmegi/surahi bahce-ekmegi/su-gol bahce-ekmegi/firin-govde bahce-ekmegi/bahce tepsi/tadim/mino-tepki-3 tepsi/tadim/mino-tepki-4 tepsi/tadim/lokum-tepki-3 tepsi/tadim/lokum-tepki-4 agiz/mino-tesekkur-kapali agiz/lokum-tesekkur-kapali',
  gozleme:'bahce-ekmegi/masa bahce-ekmegi/taban bahce-ekmegi/hamur-yumak bahce-ekmegi/merdane gozleme/gozleme gozleme/sofra',
  tavuk:'tepsi/tavuk/ocak tepsi/tavuk/tava tepsi/tavuk/masa tepsi/tavuk/kesme tepsi/tavuk/fileto',
  icecek:'smoothie/fon smoothie/motor smoothie/surahi smoothie/bardak krep/sut-sise suslemeler/sus-035 suslemeler/sus-037 suslemeler/sus-039',
  menemen:'sahneler/tahta menemen/ocak menemen/sahan menemen/tam menemen/biber menemen/biber-halka menemen/mantar',
  omlet:'krep/tezgah krep/karisim-kasesi krep/tabak krep/yumurta omlet/katli ikon-atolyesi/ic/domates ikon-atolyesi/ic/peynir',
};

const tutulan=new Map<string,HTMLImageElement>();
const biten=new Map<string,Promise<void>>();
const bekleyenler=new Map<string,()=>void>();
let sira:string[]=[],calisan=0;
const AYNI_ANDA=4;

// Önden gelen çizimler sayfanın kendi açılışını geciktirmesin: sıra, sayfa yüklendikten sonra yürür.
let acildi=document.readyState==='complete';
if(!acildi)addEventListener('load',()=>{acildi=true;yurut();},{once:true});

function yurut(){
  if(!acildi)return;
  while(calisan<AYNI_ANDA&&sira.length){
    const adres=sira.shift()!,bitti=bekleyenler.get(adres);
    if(!bitti)continue;
    bekleyenler.delete(adres);calisan++;
    const resim=new Image();
    // Resim bellekte kalır; işi biten iki dinleyicisi kalmasın.
    resim.onload=resim.onerror=()=>{resim.onload=resim.onerror=null;calisan--;bitti();yurut();};
    resim.src=adres;tutulan.set(adres,resim);
  }
}
function sirala(adresler:string[],once:boolean):Promise<void> {
  for(const adres of adresler)if(!biten.has(adres))biten.set(adres,new Promise(r=>bekleyenler.set(adres,r)));
  const yeni=adresler.filter(a=>bekleyenler.has(a)),kume=new Set(yeni);
  if(once)sira=[...yeni,...sira.filter(a=>!kume.has(a))];
  else{const sirada=new Set(sira);sira.push(...yeni.filter(a=>!sirada.has(a)));}
  yurut();
  return Promise.all(adresler.map(a=>biten.get(a))).then(()=>{});
}
/** Grubun çizimlerini sıraya koyar; `once` ise bekleyenlerin önüne geçer. Söz, son çizim gelince çözülür. */
export const onyukle=(grup:Grup,once=false)=>sirala(gruplar[grup].flatMap(k=>klasorler.get(k)??[]),once);
/** Yalnız ilk ekranda görünenler. */
export const ilkEkraniYukle=(grup:Grup,once=false)=>
  sirala(ilkAdresler(grup),once);

const ilkAdresler=(grup:Grup)=>[...tabelalar,...(ilkler[grup]?.split(' ')??[]).flatMap(ad=>tekler.get(ad)??[])];
/** Dokunulan tarif ilk ekranı gelip çözülünce açılır; boş tahta görünmez, ilk karede çözme beklenmez. Bulunamayan dosya
 * bekletmez (onerror); hiç yanıt vermeyen bir dosya da çocuğu en çok 2,5 sn tutar. */
export const ilkEkranHazir=(grup:Grup)=>Promise.race([
  ilkEkraniYukle(grup,true).then(()=>Promise.all(ilkAdresler(grup).map(a=>tutulan.get(a)?.decode().catch(()=>{})))).then(()=>{}),
  new Promise<void>(r=>window.setTimeout(r,2500)),
]);

/** Öbür rafın kapakları: ok düğmesine basılınca hepsi yerinde olsun. */
export const kapaklariYukle=()=>sirala([...(klasorler.get('ikon-atolyesi/tarif')??[]),...(tekler.get('gozleme/raf')?[tekler.get('gozleme/raf')!]:[])],false);
/** Grubun kendi klasörleri: fonlarının kenarları öbürlerinden önce hazırlanır. */
export const grupKlasorleri=(grup:Grup)=>gruplar[grup];

/** Tarifin ilk sahnesinin fonu: listede hep başta yazılıdır. */
export const ilkFon=(grup:Grup)=>tekler.get(ilkler[grup]?.split(' ')[0]??'');

/** Yeni eklenen çizimin çözülmesi sahnenin karesinden sonraya kalmasın. */
export function cizimleriAyniKaredeGoster(kok:HTMLElement){
  const ayarla=(d:Node)=>{
    if(d instanceof HTMLImageElement)d.decoding='sync';
    else if(d instanceof HTMLElement)for(const im of d.querySelectorAll('img'))im.decoding='sync';
  };
  ayarla(kok);
  new MutationObserver(l=>{for(const m of l)m.addedNodes.forEach(ayarla);}).observe(kok,{subtree:true,childList:true});
}
