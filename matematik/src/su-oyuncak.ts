import { cevir } from '../../src/dil';
import tip from '../../assets/ortak/dugme/buyutec.webp';
import ordek from '../../assets/banyo/ordek.webp';
import olcek from '../../assets/matematik/su-olcusu/kulplu-olcek.webp';
import ikili from '../../assets/matematik/su-olcusu/simge.webp';
import ileri from '../../assets/ortak/dugme/ileri.webp';
import tamam from '../../assets/ortak/dugme/onay.webp';
import yeniden from '../../assets/ortak/dugme/yeniden-dene.webp';
import geri from '../../assets/ortak/dugme/geri.webp';
import vana from '../../assets/banyo/musluk-mavi.webp';
import damla from '../../assets/deney/maceralar/damla.webp';
import type { SuCevabi } from './su-olcusu-mantik';

const araclar={tahmin:ordek,olc:damla,devam:ileri,tamam,tekrar:yeniden,karsilastir:tip,geri,paylas:ikili,ekle:olcek,esle:ikili};
/** İlk karede görünen çizimler (main.ts önceden çözer). */
export const suAracCizimleri=[vana,damla,ordek];
type Arac=keyof typeof araclar;
function resim(adres:string,sinif:string) {
  const img=new Image();
  img.src=adres;img.className=sinif;img.alt='';img.draggable=false;
  return img;
}

// Aynı genişlikte bir düğme kabuğu yerine her eylemin kendi nesnesini göster.
export function arac(b:HTMLButtonElement,tur:Arac,ad:string) {
  b.classList.add('su-arac');b.dataset.arac=tur;
  const oyuncak=document.createElement('span');
  oyuncak.className='su-oyuncak';oyuncak.setAttribute('aria-hidden','true');
  oyuncak.append(resim(araclar[tur],'su-resim'));
  if(tur==='tahmin'||tur==='ekle'){
    const isaret=document.createElement('b');
    isaret.textContent={tahmin:'?',ekle:'+1'}[tur];
    oyuncak.append(isaret);
  }
  const aciklama=document.createElement('span');
  aciklama.textContent=ad;aciklama.className='su-arac-adi';
  b.replaceChildren(oyuncak,aciklama);
  return b;
}

export function musluk() {
  const el=document.createElement('span');
  el.className='su-oluk';el.append(resim(vana,'su-vana'));
  return el;
}

// Eşitlik can simidi iki kabın tam ortasında durur. Diğer iki yanıt kabın kendisidir.
export function esitTusu(a:HTMLButtonElement) {
  a.classList.add('su-simit');a.dataset.yon='esit';
  const halka=document.createElement('span');
  halka.setAttribute('aria-hidden','true');
  halka.className='su-halka';
  const ad=document.createElement('span');
  ad.textContent=cevir('Eşit','Equal');
  a.append(halka,ad);
}

export function tahminIsareti(kaplar:HTMLElement, secim:SuCevabi) {
  const isaret=document.createElement('span');
  isaret.className='su-ordek';isaret.dataset.yon=secim;
  isaret.setAttribute('aria-hidden','true');
  isaret.append(resim(ordek,'su-isaret-ordek'));
  if(secim==='esit'){kaplar.append(isaret);return;}
  const olculdu=kaplar.parentElement?.classList.contains('su-olculdu');
  const kap=kaplar.querySelectorAll(olculdu?'.su-istasyon > .su-hazne':'.su-aktar .su-hazne');
  kap[secim==='sol'?0:1].append(isaret);
}

export function damlalariGoster(kaplar:HTMLElement,miktarlar:readonly number[]) {
  kaplar.querySelectorAll('.su-istasyon').forEach((ist,i)=>{
    if(ist.querySelector('.su-es-olcu'))return;
    const sira=document.createElement('div');
    sira.className='su-es-olcu';sira.setAttribute('aria-hidden','true');
    for(let n=0;n<miktarlar[i];n++){
      const birim=document.createElement('i');
      birim.style.setProperty('--sira',String(n));
      if(n>=miktarlar[1-i])birim.className='su-artan';
      sira.append(birim);
    }
    const adet=document.createElement('strong');
    adet.textContent=String(miktarlar[i]);sira.append(adet);ist.append(sira);
  });
}
