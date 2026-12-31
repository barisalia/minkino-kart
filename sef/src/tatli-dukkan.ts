import {sutlacKasesi,sutlacSrc} from './sutlac-gorseli';
import type {SutlacPorsiyonu} from './sutlac-tarifi';
import {minikKek,type KekPorsiyonu} from './minik-kek';
import {kurabiyeDizisi,type KurabiyeTepsisi} from './kurabiye-tepsisi';
import { h } from '../../src/ui/dom';
import {meyveliTartGorseli,type TartDilimi} from './tart-tarifi';
import { ikon, ortakDugmeYap } from './gorsel';
import { merkez } from './hareket';
import { hareketRehberi } from './rehber';
import { tatliResmi } from './tatli-gorsel';
import { tatliKademeler, tatliMi, type KurabiyeSekli,type DondurmaTadi } from './tatli-ekonomi';
import './tatli-dukkan.css';

type TatliId = Parameters<typeof tatliResmi>[0];

export function jetonSimge() {
  return h('span.tatli-jeton', {'aria-hidden': true}, ikon('yildiz'));
}

const anahtar = new URL('../../assets/ortak/dugme/anahtar.webp', import.meta.url).href;
const kilit = new URL('../../assets/ortak/dugme/kilit.webp', import.meta.url).href;
const aletler: Record<TatliId,string> = {
  sutlac:sutlacSrc('elek'),
  kurabiye:new URL('../../assets/sef/firin/merdane.webp',import.meta.url).href,
  dondurma:new URL('../../assets/sef/dondurma-tezgahi/kepce.webp',import.meta.url).href,
  'minik-kek':new URL('../../assets/sef/tatli/krema-torbasi.webp',import.meta.url).href,
  'meyveli-tart':new URL('../../assets/sef/krep/spatula-yan.webp',import.meta.url).href,
};

export function tatliDukkan(bakiye: number, seviye: number, al: () => void, geri: () => void, pisir?: (id: TatliId) => void, stok:Partial<Record<TatliId,number>>={},sonKurabiye?:KurabiyeSekli,sonTart?:TartDilimi[],kurabiye?:KurabiyeTepsisi,kek?:KekPorsiyonu,sonDondurma?:DondurmaTadi,sonTartKavruk=false,sonSutlac?:SutlacPorsiyonu,sonKekYanik=false): HTMLElement {
  const sahne = h('section.tatli-dukkan', {'aria-label': 'Tatlı Dükkânı','data-pastane':seviye<0?'kapali':'acik'});
  const raf = h('div.tatli-raf');
  const baslik = h('header.tatli-vitrin-ust', {},
    h('button.tatli-geri', {type:'button','aria-label':'Mutfağa dön',onclick:geri}, ikon('geri')),
    h('h2', {}, 'Tatlı Dükkânı'),
    h('span.tatli-cuzdan', {'aria-label': bakiye+' jeton',role:'status'}, jetonSimge(), String(bakiye)));
  for (const [i, kademe] of tatliKademeler.entries()) {
    // Vitrinde yalnız açılmış tatlılar ve sıradaki tek kilitli tatlı durur.
    if (i===0 || i>Math.max(seviye,0)+1) continue;
    const tarif = tatliMi(kademe.simge) ? kademe.simge : undefined;
    const acik = i <= seviye;
    const sirada = i === seviye + 1;
    const alinabilir = sirada && bakiye >= kademe.fiyat;
    const denenebilir = acik && !!tarif && !!pisir;
    const durum = acik ? 'acik' : sirada ? 'sirada' : 'kilitli';
    const adet=tarif && acik ? stok[tarif]??0 : 0;
    const bas = acik ? (denenebilir ? 'Hazırla' : 'Açık')
      : sirada ? (alinabilir ? 'Kilidi aç' : (kademe.fiyat-bakiye)+' jeton eksik')
      : 'Önce '+tatliKademeler[i-1].ad+' açılmalı';
    const kart = h('button.tatli-vitrin-karti', {
      type:'button', disabled:!alinabilir&&!denenebilir, 'data-durum':durum, 'data-kademe': i,
      'aria-label': kademe.ad+' · '+bas+(acik?' · rafta '+adet+' tane':' · '+kademe.fiyat+' jeton'),
    });
    const durumIsareti = acik ? null : h('img.tatli-raf-kilit', {src:alinabilir?anahtar:kilit,alt:'',draggable:false});
    const cizim = !tarif ? null
      : h('span.tatli-raf-istasyon',{},seviye<0?null:h('img.tatli-raf-arac',{src:aletler[tarif],alt:'',draggable:false,decoding:'sync'}),tarif==='sutlac'&&sonSutlac?sutlacKasesi(sonSutlac):tarif==='minik-kek'&&kek?minikKek(kek,sonKekYanik):tarif==='kurabiye'&&kurabiye?kurabiyeDizisi(sonKurabiye??'yildiz',kurabiye):tarif==='meyveli-tart'&&sonTart?meyveliTartGorseli(sonTart,sonTartKavruk):tatliResmi(tarif,tarif==='dondurma'?sonDondurma:undefined,sonKurabiye));
    const rozet = acik ? null : h('span.tatli-vitrin-rozet', {}, jetonSimge(), String(kademe.fiyat));
    kart.append(h('span.tatli-vitrin-cizim',{},cizim),h('strong',{},kademe.ad),...[durumIsareti,rozet].filter(el=>!!el));

    if (sirada && !alinabilir) {
      const ilerleme=h('progress.tatli-birikim',{value:bakiye,max:kademe.fiyat,'aria-label':kademe.ad+' için biriken jeton'});
      kart.append(ilerleme);
    }
    if (alinabilir) kart.addEventListener('click',()=>{kart.disabled=true; al();},{once:true});
    if (denenebilir && tarif) kart.addEventListener('click',()=>pisir?.(tarif));
    raf.append(kart);
  }
  sahne.append(baslik, raf);
  const don=baslik.querySelector<HTMLElement>('.tatli-geri');if(don)ortakDugmeYap(don);
  const isaret=hareketRehberi(sahne,()=>{
    const hazir=raf.querySelectorAll('.tatli-vitrin-karti:enabled'),son=hazir[hazir.length-1];
    return son?[merkez(son.querySelector('.tatli-vitrin-cizim')!)]:don?[merkez(don)]:[];
  },()=>sahne.isConnected);
  isaret.planla();
  return sahne;
}
