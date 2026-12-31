import {cevir} from '../../../src/dil';
import {h} from '../../../src/ui/dom';
import {ikon} from '../gorsel';
import {merkez} from '../hareket';
import {buton,koy,rozet} from '../bahce-ekmegi/cizim';
import {hatirlat,parlat,sek} from '../bahce-ekmegi/hareket';
import {adlar,type Malzeme} from './tarif';
import {gruplar,sayDefteri} from './say-defter';
import {bireBir} from './esle';
import {eksigiBul,soruDugmesi} from './eksik';
import {kartDugmesi} from './siparis';
import {ic,koordinat,type Tezgah} from './cizim';

function satir(tat:Malzeme,adet:number){
  return h('span.gz-dizi',{},...Array.from({length:adet},()=>ic(tat)));
}

/** Fotoğrafa bakıp tahmin ettirme. Çocuk kendi yerleştirdiği her parçaya bir kez dokunur. */
export function sayalim(o:Tezgah,y:HTMLElement,don:()=>void,tasarla:()=>void){
  const {sahne,m,yas}=o;
  const icindekiler=m.harc.filter((a):a is Malzeme=>!!a);
  const n=icindekiler.length;
  const sayi=(t:Malzeme)=>icindekiler.filter(a=>a===t).length;
  const turler=gruplar(icindekiler);
  const defter=sayDefteri(o),kayit=defter.oku();
  const soru=h('div.gz-istek');
  const pano=h('div.gz-sayim');
  const secimler=h('div.gz-adetler');
  const cik=rozet(cevir('Sofraya dön','Back to the table'),'kapat',don,'gz-say-cik');
  const z=h('div.gz-say-oyunu',{},y,soru,pano,secimler,cik);
  sahne.replaceChildren(z);
  let tur=kayit.tur,bulunan=0,tamam=0,tekrar=0;
  const secilen=kayit.bulunan.slice();
  const yerler=icindekiler.map((t,i)=>{
    const b=buton(adlar[t]+' '+(i+1),'gz-secim',()=>bul(i));
    b.dataset.tat=t;koy(b,koordinat(n,i));y.append(b);return b;
  });
  function ipucu(){
    const ilk=yerler.find(b=>!b.disabled&&b.dataset.tat===turler[tur]);
    if(ilk)o.ipucu(ilk);
  }
  function sor(){
    const aranan=turler[tur];bulunan=secilen.length;
    for(const [i,b] of yerler.entries())b.disabled=turler.indexOf(icindekiler[i])<tur||secilen.includes(i);
    const simge=ic(aranan);
    soru.dataset.tat=aranan;
    soru.replaceChildren(simge,h('span',{},adlar[aranan]));
    sek(soru);o.baslik(cevir('Aynı olanları bul','Find all the matches'));
    o.say(tamam,n);
    if(bulunan===sayi(aranan))kac(aranan,yerler[secilen[0]]);
    else ipucu();
  }
  function bul(i:number){
    const t=turler[tur],b=yerler[i];
    if(!t||b.disabled)return;
    if(t!==icindekiler[i]){hatirlat(b);sek(soru);ipucu();return;}
    b.disabled=true;bulunan++;tamam++;
    b.dataset.buldu='1';b.append(ikon('onay'));sek(b);
    o.ses('sira',tamam/n);o.say(tamam,n);
    secilen.push(i);defter.kaydet(tur,secilen);
    if(bulunan<sayi(t)){ipucu();return;}
    kac(t,b);
  }
  function kac(t:Malzeme,b:HTMLElement){
    yerler.forEach(e=>e.disabled=true);
    if(yas==='2-3'){ekle(t,b);return;}
    o.baslik(cevir('Kaç tane buldun?','How many did you find?'));
    const alternatif=yas==='4'?2:3;
    const kiyas=bireBir(o,yerler.filter(b=>b.dataset.tat===t));
    // Sayı sırası küçükten büyüğe, doğru kartın yeri her zaman aynı kalmaz.
    const sira=(tur+m.tur+1)%alternatif;
    const bas=Math.max(1,Math.min(n-alternatif+1,bulunan-sira));
    for(let a=bas;a<bas+alternatif;a++){
      const kutu=buton(String(a)+' '+adlar[t],'gz-adet',()=>{
        if(a===bulunan){kiyas.temizle();ekle(t,kutu);return;}
        kiyas.goster(kutu);
        o.ipucu(secimler.children[bulunan-bas] as HTMLElement);
      },h('span',{},String(a)),satir(t,a));
      kutu.dataset.adet=String(a);secimler.append(kutu);sek(kutu);
    }
    o.ipucu(secimler.children[bulunan-bas] as HTMLElement);
  }
  function ekle(t:Malzeme,b:HTMLElement){
    o.kilitle(async()=>{
      const bas=merkez(b);
      const sonuc=toplam(t);
      pano.append(sonuc);
      const hedef=merkez(sonuc);
      secimler.replaceChildren();o.ses('ding');
      await o.hareket(sonuc,[{transform:'translate('+(bas.x-hedef.x)+'px,'+(bas.y-hedef.y)+'px) scale(.75)'},{transform:'none'}],395);
      tur++;secilen.length=0;defter.kaydet(tur);
      if(tur<turler.length){sor();return;}
      delete soru.dataset.tat;soru.hidden=true;
      o.baslik(cevir('Hepsini saydın!','You counted them all!'));o.ses('bitir');parlat(o,{x:50,y:42});
      son();
    });
  }
  function toplam(t:Malzeme){
    return h('div.gz-toplam',{'data-tat':t},h('span',{},String(sayi(t))),satir(t,sayi(t)));
  }
  function basla(){
    soru.hidden=true;delete soru.dataset.tat;
    z.querySelector('.gz-eksik-ac')?.remove();
    eksigiBul(o,y,pano,secimler,son,tekrar++);
  }
  function son(){
    const bitir=buton(cevir('Sofraya dön','Back to the table'),'gz-say-don',don,ikon('onay'),h('span',{},cevir('Sofraya dön','Back to the table')));
    secimler.replaceChildren(bitir,kartDugmesi(tasarla));sek(bitir);
    z.append(soruDugmesi(basla));o.ipucu(bitir);
  }
  for(const t of turler.slice(0,tur))pano.append(toplam(t));
  for(const [i,b] of yerler.entries()){
    if(turler.indexOf(icindekiler[i])>=tur&&!secilen.includes(i))continue;
    b.disabled=true;b.dataset.buldu='1';b.append(ikon('onay'));tamam++;
  }
  if(kayit.eksik.length)basla();else sor();
}
