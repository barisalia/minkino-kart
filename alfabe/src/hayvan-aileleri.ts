import narResmi from '../../assets/alfabe/17.webp';
import naneResmi from '../../assets/sef/nesneler/corba-nane.webp';
import uzumResmi from '../../assets/alfabe/26.webp';
import utuResmi from '../../assets/alfabe/kelime/utu.webp';
import bocekResmi from '../../assets/alfabe/kelime/ugur-bocegi.webp';
type Aile=[ad:string,yavru:string,ipucu:string];
export const aileler:Record<string,Aile>={
  A:['Aslan','Aslan yavrusu','Kocaman bir yelem var. Kükreyince sesim çok uzağa gider.'],
  B:['Balina','Balina yavrusu','Denizde yaşarım. Nefes almak için suyun üstüne çıkarım.'],
  C:['Ceylan','Ceylan yavrusu','İnce bacaklarımla çayırda koşarım. Adım ceylan.'],
  Ç:['Çita','Çita yavrusu','Beneklerim var. Çok hızlı koşarım.'],
  D:['Deve','Deve yavrusu','Sırtımda hörgücüm var. Kumda yürürüm.'],
  E:['Eşek','Eşek yavrusu','Uzun kulaklarımı diker, anırırım.'],
  F:['Fil','Fil yavrusu','Uzun hortumumla su içerim. Kocaman kulaklarımı sallarım.'],
  G:['Geyik','Geyik yavrusu','Ormanda yaşarım. Dallara benzeyen boynuzlarım var.'],
  H:['Horoz','Horoz yavrusu','Başımda kırmızı bir ibik var. Sabahları öterim.'],
  I:['Istakoz','Istakoz yavrusu','Denizin dibinde yürürüm. İki kıskacım var.'],
  İ:['İnek','İnek yavrusu','Çayırda otlar, möö diye seslenirim.'],
  J:['Jaguar','Jaguar yavrusu','Benekli büyük bir kediyim. Adım jaguar.'],
  K:['Kelebek','Kelebek yavrusu','Renkli kanatlarımla çiçeklere konarım. Büyümeden önce bir tırtıldım.'],
  L:['Leylek','Leylek yavrusu','Uzun gagam, uzun bacaklarım var. Çatıda yuva kurabilirim.'],
  M:['Maymun','Maymun yavrusu','Dallara tutunup ağaçlara tırmanırım. Adım maymun.'],
  N:['Nar','Nane','Kabuğumun içinde bir sürü kırmızı tane var.'],
  O:['Orangutan','Orangutan yavrusu','Turuncu tüylerim var. Uzun kollarımla dallara tutunurum.'],
  Ö:['Ördek','Ördek yavrusu','Perdeli ayaklarımla gölde yüzerim. Vak vak!'],
  P:['Penguen','Penguen yavrusu','Bir kuşum. Kanatlarımla suyun içinde yüzerim.'],
  R:['Rakun','Rakun yavrusu','Gözlerimin çevresinde koyu bir maske, kuyruğumda halkalar var.'],
  S:['Sincap','Sincap yavrusu','Kabarık kuyruğumla dallarda dengede dururum. Fındığa bayılırım.'],
  Ş:['Şahin','Şahin yavrusu','Kanatlarımı açıp gökte süzülürüm. Adım şahin.'],
  T:['Tavşan','Tavşan yavrusu','Uzun kulaklarımı diker, arka ayaklarımla hoplarım.'],
  U:['Uğur böceği','Minik uğur böceği','Kırmızıyım, sırtımda siyah beneklerim var.'],
  Ü:['Üzüm','Ütü','Salkım salkım, tane taneyim.'],
  V:['Vaşak','Vaşak yavrusu','Kulaklarımın ucunda küçük siyah püsküller var.'],
  Y:['Yunus','Yunus yavrusu','Denizde sürümle yüzer, sudan sıçrarım. Adım yunus.'],
  Z:['Zebra','Zebra yavrusu','Atlara benzerim. Siyah beyaz çizgilerim var.'],
};
/** Çocuğun bildiği hayvanı olmayan harfler (23 Aralık 2026: Nil timsahı, uskumru, üveyik çıkarıldı). N ve Ü'de büyük harf
 *  bir eşyayı, küçük harf başka bir eşyayı çağırır; U'da uğur böceği ve küçüğü gelir. */
export const nesneMi=(h:string)=>h==='N'||h==='Ü';
const ozel:Record<string,[string,string]>={N:[narResmi,naneResmi],Ü:[uzumResmi,utuResmi],U:[bocekResmi,bocekResmi]};
const dosyalar=import.meta.glob<string>('../../assets/alfabe/hayvan-cagirma/*.webp',{eager:true,query:'?url',import:'default'});
export function sahneResmi(ad:string){return dosyalar['../../assets/alfabe/hayvan-cagirma/'+ad+'.webp'];}
/** Hayvan adından hareket karesi adı: küçük harf, Türkçe harfler sadeleşir, boşluk tire ("Uğur böceği" → "ugur-bocegi"). */
export const hareketAdi=(ad:string)=>ad.toLocaleLowerCase('tr').replace(/[çğıöşü]/g,(c)=>({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'} as Record<string,string>)[c]).replace(/\s+/g,'-');
export function aileResmi(h:string,yavru:boolean){
  if(ozel[h])return ozel[h][yavru?1:0];
  const kok=({A:'aslan',O:'orangutan',F:'fil'} as Record<string,string>)[h]??String(h.codePointAt(0));
  return sahneResmi(kok+(yavru?'-yavru':''));
}
export function yasamAlani(h:string){
  if('BIY'.includes(h))return 'deniz';
  if(h==='P')return 'buz';
  return 'ÖL'.includes(h)?'kiyi':'orman';
}
