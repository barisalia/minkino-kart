import type {Masa,Parca} from './tepsi-fisleri';
import {menemenIstegi,menemenKivami} from './menemen-tarifi';
import {omletIstegi,omletKivami} from './omlet-tarifi';
import {mantiKivami} from './manti-tarifi';
import {simitRengi} from './simit-tarifi';
import {servisYuzu} from './sis-pisme';
import {cigTart,tartEksigi,tartIsteginiOku} from './tart-tarifi';
import {kekFarki} from './minik-kek';
import {kremaEksigi} from './kurabiye-tepsisi';
import type {RestoranKarakteri} from './restoran-karakterleri';
import salonReplikleri from './salon-replikleri.json';

/** Kabağın suyu bundan az sıkıldıysa mücverin içi sulu kalır. */
export const SULU_SINIRI=55;
export const suluMucver=(sikma=100)=>sikma<SULU_SINIRI;

/** Tabaktaki yemek çiğ mi kaldı ya da yandı mı? İstekteki malzeme, sos ve süs farkı burada sayılmaz. */
export function pismesiKotu(masa:Masa,p:Parca,menuId:string):boolean{
  const y=masa.tabaklar[p];
  if(!y)return false;
  if(p==='tavuk')return masa.tavukPuani!==3;
  if(p==='manti')return !!masa.mantiServisi&&mantiKivami(masa.mantiServisi.sure)!=='tam';
  if(p==='simit')return !!masa.simitServisi&&simitRengi(masa.simitServisi.isi)!=='altin';
  if(p==='tost')return masa.tostServisi?.kizartma==='acik'||masa.tostServisi?.kizartma==='fazla';
  if(p==='sutlac')return !!masa.sutlacServisi&&masa.sutlacServisi.kivam!=='ipeksi';
  // Az pişmiş omlet ya da menemen isteyen konuk da var; ona yumuşak gelen yemek kötü değildir.
  if(p==='omlet'&&masa.omletServisi){const k=omletKivami(masa.omletServisi.sure);return k==='koyu'||k==='yumusak'&&omletIstegi(menuId).kivam!=='yumusak';}
  if(p==='menemen'&&masa.menemenServisi){const k=menemenKivami(masa.menemenServisi.sure);return k==='koyu'||k==='sulu'&&menemenIstegi(menuId).kivam!=='sulu';}
  if(p==='minik-kek')return !!masa.tatliFazlaPisti||!!masa.kekServisi?.cig;
  if(p==='kurabiye')return !!masa.tatliFazlaPisti||!!masa.kurabiyeTepsisi?.cig;
  if(p==='meyveli-tart')return !!masa.tatliFazlaPisti||cigTart(masa.tartDilimleri);
  if(y===true)return false;
  if(y.tarifId==='pizza')return !!y.kivam&&y.kivam!=='tam';
  if(y.tarifId==='makarna')return !!y.makarna?.porsiyon?.kivamlar.some(k=>k!=='tam');
  const t='tercih' in y?y.tercih:undefined;
  if(t?.tarifId==='sis')return !!t.yuzler&&servisYuzu(t.yuzler)!=='tam';
  if(t?.tarifId==='krep')return !!t.porsiyon&&t.porsiyon.kizarma!=='iyi';
  return t?.tarifId==='mucver'&&(t.kizarma===2||suluMucver(t.sikma));
}
/** Konuğun tabağa bakışı: tam isabette teşekkür, pişmesi kötüyse beğenmedi, yalnız istek eksikse tadım. */
export const sofraYuzu=(masa:Masa,parcalar:readonly Parca[],menuId:string,yildiz:number)=>
  yildiz===3?'tesekkur':parcalar.some(p=>pismesiKotu(masa,p,menuId))?'begenmedi':'tadim';
/** Salondaki konuğun lokmaya tepkisi: çiğ ya da yanık lokmada yıldız kaç olursa olsun yüzünü buruşturur. */
export const lokmaTepkisi=(masa:Masa,p:Parca,menuId:string,puan:number)=>pismesiKotu(masa,p,menuId)?1:puan;
/** Tatlının süsü siparişe uyuyor, tek kusuru çiğ kalması ya da yanması. */
export function yalnizPismesiKotu(masa:Masa,p:Parca):boolean{
  if(p==='minik-kek')return !!masa.kekServisi&&(!!masa.kekServisi.cig||!!masa.tatliFazlaPisti)&&!kekFarki({...masa.kekServisi,cig:false},masa.kekFisi??'cilek');
  if(p==='meyveli-tart')return !!masa.tartDilimleri&&(cigTart(masa.tartDilimleri)||!!masa.tatliFazlaPisti)&&!tartEksigi(masa.tartDilimleri,tartIsteginiOku(masa.tartIstegi));
  if(p!=='kurabiye'||!masa.kurabiyeTepsisi)return false;
  const istek=masa.kurabiyeIstegi??'yildiz';
  return (!!masa.kurabiyeTepsisi.cig||!!masa.tatliFazlaPisti)&&(masa.kurabiyeSekli??'yildiz')===istek&&!kremaEksigi(masa.kurabiyeTepsisi,istek);
}
/** Çiğ ya da yanık yemekte konuğun söyleyeceği kayıtlı söz. Başka bir kayıtlı cümlesi olan hâllerde boş döner. */
export function pismeSozu(masa:Masa,p:Parca,kim:RestoranKarakteri):string|undefined{
  let ad='';
  if(yalnizPismesiKotu(masa,p)){
    const yemek=p==='minik-kek'?'kek':p==='meyveli-tart'?'tart':'kurabiye';
    ad=yemek+(masa.tatliFazlaPisti?'-yanik':'-cig');
  }else{
    const y=masa.tabaklar[p];
    if(!y||y===true)return;
    const kivamlar=y.tarifId==='makarna'?y.makarna?.porsiyon?.kivamlar:undefined;
    if(kivamlar?.some(k=>k!=='tam'))ad=kivamlar.includes('sert')?'makarna-sert':'makarna-yumusak';
    const kizarma=y.tarifId==='krep'&&y.tercih?.tarifId==='krep'?y.tercih.porsiyon?.kizarma:undefined;
    if(kizarma&&kizarma!=='iyi')ad=kizarma==='erken'?'krep-cig':'krep-yanik';
  }
  return ad?(salonReplikleri as Record<string,string>)[kim+'-'+ad]:undefined;
}
