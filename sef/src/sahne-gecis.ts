import {TEST_MODU} from '../../src/ui/dom';

const tutulan=new Map<string,HTMLImageElement>();

/** Çizimleri indirip çözer. Yeni fon bu söz dolunca takılır; yoksa birkaç kare boş tezgâh ya da boş fırın görünür.
 * Bağlantı yavaşsa oyun beklemez: `enCok` ms sonra söz yine çözülür. */
export function cizimHazirla(adresler:readonly (string|undefined)[],enCok=1200):Promise<void>{
  const hepsi=Promise.all(adresler.map(adres=>{
    if(!adres)return;
    let resim=tutulan.get(adres);
    if(!resim){resim=new Image();resim.decoding='sync';resim.src=adres;tutulan.set(adres,resim);}
    return resim.decode().catch(()=>{});
  }));
  return Promise.race([hepsi.then(()=>{}),new Promise<void>(r=>{window.setTimeout(r,enCok);})]);
}

/** Aynı mekânda adım değişince eski sahne iki kare daha üstte kalır. Yeni kurulan resimler ilk karede
 * ekrana yetişmeyebilir; o karede tahta ya da kâse bir an yok olup geri geliyordu. */
export function sahneyiDegistir(eski:HTMLElement|null|undefined,yeni:HTMLElement,kutu:HTMLElement,ayniYer:boolean){
  kutu.querySelectorAll('.sahne-giden').forEach(el=>{if(el!==eski)el.remove();});
  if(!eski?.isConnected){kutu.append(yeni);return;}
  if(!ayniYer||TEST_MODU){eski.replaceWith(yeni);return;}
  eski.classList.add('sahne-giden');eski.inert=true;eski.setAttribute('aria-hidden','true');eski.style.pointerEvents='none';
  eski.before(yeni);
  const kaldir=()=>eski.remove();
  requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(kaldir)));
  // Arka plandaki sekmede kare gelmez; eski sahne yine de kalmasın.
  window.setTimeout(kaldir,120);
}
