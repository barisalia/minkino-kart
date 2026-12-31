import ev from '../../assets/ortak/dugme/ev.webp?url';
import geri from '../../assets/ortak/dugme/geri.webp?url';
import geriAl from '../../assets/ortak/dugme/geri-al.webp?url';
import silgi from '../../assets/ortak/dugme/silgi.webp?url';
import kapat from '../../assets/ortak/dugme/kapat.webp?url';
import ileri from '../../assets/ortak/dugme/ileri.webp?url';
import oynat from '../../assets/ortak/dugme/oynat.webp?url';
import onay from '../../assets/ortak/dugme/onay.webp?url';
import yenidenDene from '../../assets/ortak/dugme/yeniden-dene.webp?url';
import yenidenDinle from '../../assets/ortak/dugme/yeniden-dinle.webp?url';
import sesAcik from '../../assets/ortak/dugme/ses-acik.webp?url';
import sesKapali from '../../assets/ortak/dugme/ses-kapali.webp?url';
// Bütün uygulamanın ortak düğmeleri; main.ts → canliDugmeleriBagla() bunları kendiliğinden canlandırır
const ortak:Record<string,string>={ev,geri,'geri-al':geriAl,silgi,kapat,ileri,oynat,tamam:onay,ok:onay,yenile:yenidenDene,ses:yenidenDinle,kulak:yenidenDinle,'ses-acik':sesAcik,sessiz:sesKapali};
// Odadan odaya geçen kapılar
const dugmeler=import.meta.glob<string>(['../../assets/hazirlik/dugmeler/oda-*.webp','../../assets/hazirlik/dugmeler/sahne-kapisi.webp'],{eager:true,query:'?url',import:'default'});
export function simge(id:string){
  const dosya=ortak[id]??dugmeler['../../assets/hazirlik/dugmeler/'+id+'.webp'];
  return '<img class="oyuncak-dugme" src="'+dosya+'" draggable="false" alt="">';
}
// Sabah eşyaları: assets/hazirlik/sabah (ham çizim: ekip/uygulama/siparis-2412/S3-sabah)
const sabah=import.meta.glob<string>('../../assets/hazirlik/sabah/*.webp',{eager:true,query:'?url',import:'default'});
export const sabahUrl=(ad:string)=>sabah['../../assets/hazirlik/sabah/'+ad+'.webp'];
const esya=(ad:string)=>'<img class="sabah-esya" src="'+sabahUrl(ad)+'" draggable="false" alt="">';
export const ray=esya('ray'),tahta=esya('tahta'),tepsi=esya('tepsi'),tabak=esya('tabak'),askilik=esya('askilik');
export const katliPecete=esya('pecete-katli'),acikPecete=esya('pecete-acik');
