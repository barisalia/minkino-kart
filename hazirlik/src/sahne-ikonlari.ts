import {okulUrl} from './okul-cizim';
import {ISARET_URL} from '../../src/ui/ortak-dugme';
import mikrofon from '../../assets/hazirlik/kres/sahne-mikrofon.webp';
import kurdele from '../../assets/hazirlik/kres/sahne-kurdele.webp';
import zil from '../../assets/hazirlik/kres/siir-tusu-zil.webp';
import gunes from '../../assets/hazirlik/kres/siir-tusu-gunes.webp';
import ay from '../../assets/hazirlik/kres/siir-tusu-ay.webp';
import kupa from '../../assets/hazirlik/kres/odul-yildiz-kupasi.webp';
import kulak from '../../assets/hazirlik/etkinlik/sergi-dinle.webp';

const resim=(kaynak:string)=>'<img class="gosteri-esya-resmi" alt="" draggable="false" src="'+kaynak+'">';

export const sahneIkon={
  mikrofon:resim(mikrofon),
  kurdele:resim(kurdele),
  alkis:resim(okulUrl('sahne-alkis')),
  adim:resim(okulUrl('sahne-adim')),
  isik:resim(okulUrl('sahne-isik')),
  zil:resim(zil),
  gunes:resim(gunes),
  ay:resim(ay),
  kupa:resim(kupa),
  yildiz:resim(ISARET_URL.yildizDolu),
  bosYildiz:resim(ISARET_URL.yildiz),
  kulak:resim(kulak),
};
