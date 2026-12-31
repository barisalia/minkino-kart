import {sutlacDesenAdi} from './sutlac-tarifi';
import {dugme} from './gorsel';
import {kalipAdi,type TatliCesidi} from './tatli-ekonomi';
import {tatliSunumu} from './tatli-sunumu';
import type {TatliPorsiyonu} from './pastane-kaydi';
import {susBul} from './susleme-katalog';
import {dondurmaAdlari} from './dondurma-kepcesi';
import {kekFarki} from './minik-kek';

function tabak(tur:TatliCesidi,p:TatliPorsiyonu){
  return tatliSunumu(tur,p.tabak,p.fazlaPisti,p.sus,p.tat,p.sekil,p.tart,p.kurabiye,p.kek,p.sutlac);
}

function porsiyonAdi(tur:TatliCesidi,p:TatliPorsiyonu){
  const isim=tur==='sutlac'&&p.sutlac?sutlacDesenAdi[p.sutlac.desen]+' desenli sütlaç':tur==='kurabiye'?kalipAdi[p.sekil??'yildiz']+' kurabiye':
    tur==='dondurma'?dondurmaAdlari[p.tat??'cilek']+' dondurma':
    tur==='minik-kek'?(p.kek&&kekFarki(p.kek,'orman')===0?'Kakaolu, yaban mersinli minik kek':p.kek&&kekFarki(p.kek,'muz')===0?'Vanilyalı, muzlu minik kek':p.kek&&kekFarki(p.kek,'cilek')===0?'Çilekli minik kek':'Minik kek'):'Meyveli tart';
  const sus=susBul(p.sus);
  return sus?isim+', '+sus.ad:isim;
}

/** Tatlı dükkânında yapılmış, müşterinin tam istediği porsiyon: dokununca tepsiye konar. */
export function vitrindenAl(tur:TatliCesidi,p:TatliPorsiyonu,al:()=>void){
  const giris=dugme(porsiyonAdi(tur,p)+', tepsiye al','vitrinden-sun',tabak(tur,p));
  giris.onclick=al;return giris;
}
