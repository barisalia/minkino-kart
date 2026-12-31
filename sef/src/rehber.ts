import { h, TEST_MODU } from '../../src/ui/dom';
import { elResmi } from './gorsel';
import type { Ekran } from './kayit';
import type { MalzemeId } from './tarif';
import { sahnedenAyrilinca, type Nokta } from './hareket';

const merkez = (el: Element, x = .5, y = .5): Nokta => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width * x, y: r.top + r.height * y };
};
/** Çocuk 5 saniye duraklarsa o an yapabileceği tek hareketi göster; dokunana kadar arayla yinele. */
export function mutfakRehberi(alan: HTMLElement, gerek: () => readonly MalzemeId[]) {
  function yol(ekran: Ekran): Nokta[] {
    const bul = (selector: string) => alan.querySelector<HTMLElement>(selector);
    const ileri = bul('.ileri');
    // Mutfakta el zaten doğru yerin üstünde durur.
    if (ekran === 'mutfak') return [];
    if (ekran === 'dolap') {
      const toplama=bul('.bostan');
      if(toplama){
        const aktar=bul('.bostan-aktar:not([hidden])');
        if(aktar)return [merkez(aktar)];
        const sepet=bul('.bostan-sepet');
        const uygun=gerek().map(id=>bul('.bostan-urun[data-urun="'+id+'"]:not([hidden]):enabled')).find(Boolean);
        if(uygun&&sepet)return [merkez(uygun),merkez(sepet)];
        const iade=bul('.bostan-fazla:enabled');
        if(iade)return [merkez(iade)];
        const eksik=bul('.bostan-ipucu:not([data-hazir])');
        if(eksik&&alan.querySelectorAll('.bostan-iade').length<3)return [merkez(eksik)];
        const devam=bul('.bostan-ileri')??bul('.bostan-yan');return devam?[merkez(devam)]:[];
      }
      const hedef = bul('.sepet');
      // Sepet doluyken gösterilen sonraki hareket, kesme tahtasına geçmektir.
      // Dördüncü sebzeyi sürükleme ipucu bu noktada yapılamaz.
      if(ileri&&hedef?.querySelectorAll('.sepette-sebze').length===3)return [merkez(ileri)];
      for (const id of gerek()) {
        const sebze = bul(`[data-sebze="${id}"]`);
        if (hedef && sebze) return [merkez(sebze), merkez(hedef, .5, .63)];
      }
    }
    if (ekran === 'tahta') {
      if(bul('.sebze-lavabosu')){
        const onay=bul('.lavabo-onay:not([hidden])');
        if(onay)return [merkez(onay)];
        const musluk=bul('.lavabo-musluk[aria-pressed="false"]');
        if(musluk)return [merkez(musluk)];
        const leke=bul('.lavabo-leke:not([hidden])');
        if(leke)return [.26,.74,.26,.74].map(x=>merkez(leke,x));
        return [];
      }
      const topla = bul('[data-topla]'), tabak = bul('.dograma-tabagi');
      if (topla && tabak) return [merkez(topla),merkez(tabak)];
      const uclar = alan.querySelectorAll('.kesim-ucu');
      if (uclar.length === 2) return Array.from(uclar, el => merkez(el));
    }
    if (ekran === 'kase' || ekran === 'ocak') {
      const blender=bul('.corba-blender'),tane=bul('[data-ez]');
      const patates=bul('[data-ez=patates]');
      if(blender&&patates&&bul('[data-istenen-kivam=patates]'))return [merkez(blender),merkez(patates)];
      if(blender&&tane&&bul('[data-istenen-kivam="puruzsuz"]'))return [merkez(blender),merkez(tane)];
      const porsiyon = bul('[data-porsiyon-al]'), hedef = bul('[data-porsiyon-birak]');
      if (porsiyon && hedef) return [merkez(porsiyon), merkez(hedef)];
      const parca = bul('[data-aktar]'), kap = bul('.kap-alani');
      if (parca && kap) return [merkez(parca), merkez(kap)];
      if (bul('.karistirma') && kap) {
        return Array.from({ length: 17 }, (_, i) => {
          const a = i * Math.PI / 8;
          return merkez(kap, .5 + .26 * Math.cos(a), .5 + .26 * Math.sin(a));
        });
      }
    }
    if (ekran === 'servis') {
      const istek=bul('.ozel-istek')?.dataset.istek;
      const sus=istek?bul('[data-sus="'+istek+'"]'):undefined;
      if(sus&&sus.getAttribute('aria-pressed')!=='true')return [merkez(sus),merkez(bul('[data-sun]')??sus,.5,.37)];
      const zil = bul('[data-zil]')??bul('.sus-sec');
      if (zil) return [merkez(zil)];
    }
    return ileri ? [merkez(ileri)] : [];
  }
  return hareketRehberi(alan,()=>yol(alan.dataset.ekran as Ekran),()=>alan.dataset.ekran!=='siparis').planla;
}

const ILK_BEKLEME=5000,ARA=2600;
export function hareketRehberi(alan:HTMLElement,yol:()=>Nokta[],acik:()=>boolean,soyle?:()=>void){
  let soylendi=false;
  let saat:number|undefined;
  let imlec:HTMLElement|undefined;
  let oynuyor:Animation|undefined;
  const sakin=matchMedia('(prefers-reduced-motion: reduce)');
  const dinleme=new AbortController();
  function durdur() {
    clearTimeout(saat);
    oynuyor?.cancel();
    imlec?.remove();
    imlec=undefined;oynuyor=undefined;
  }
  function goster() {
    if(!alan.isConnected)return;
    if (document.hidden || 'salonYakin' in document.documentElement.dataset || alan.closest('[hidden],[inert]') || document.querySelector('[data-yanlis-konuk]') || !acik() || alan.querySelector('dialog[open]')) { bekle(); return; }
    const noktalar = yol();
    if (!noktalar.length) { bekle(); return; }
    if(!soylendi){soylendi=true;soyle?.();}
    const r = alan.getBoundingClientRect();
    const el = h('span.rehber-el', { 'aria-hidden': 'true' }, h('img',{src:elResmi,alt:'',draggable:false}));
    imlec = el;
    alan.append(el);
    // Parmak hedefin merkezinde kalır. Bileğe altta yer yoksa eli ters yönden yaklaştır.
    if(alan.matches('.tepsi-sahnesi[data-salon=servis]')&&noktalar.some(n=>n.y+el.offsetHeight>window.innerHeight-16)){
      const resim=el.querySelector('img')!;
      resim.style.rotate='180deg';
    }
    const konum = (n: Nokta) => `translate(${n.x - r.left}px, ${n.y - r.top}px)`;
    const yolBoyu = noktalar.length > 1;
    const son = noktalar[noktalar.length - 1];
    if (sakin.matches) {
      el.style.transform = konum(noktalar[0]);
      saat = window.setTimeout(()=>{durdur();tekrarla();}, 1600);
      return;
    }
    const kareler: Keyframe[] = [
      { transform: konum(noktalar[0]), opacity: 0, offset: 0 },
      { transform: konum(noktalar[0]), opacity: .95, offset: .13 },
      ...noktalar.map((n, i) => ({
        transform: konum(n), opacity: .95, offset: .27 + .53 * i / Math.max(1, noktalar.length - 1),
      })),
      { transform: konum(son), opacity: .95, offset: .84 },
      { transform: konum(son), opacity: 0, offset: 1 },
    ];
    oynuyor = el.animate(kareler, { duration: yolBoyu ? 1850 : 1250, easing: 'ease-in-out', iterations: 2 });
    void oynuyor.finished.then(() => { el.remove(); tekrarla(); }, () => el.remove());
  }
  /** Hedef henüz hazır değil (animasyon sürüyor): bir tam süre daha beklemeden az sonra yine bak. */
  function bekle(){clearTimeout(saat);if(alan.isConnected)saat=window.setTimeout(goster,600);}
  function tekrarla(){clearTimeout(saat);if(alan.isConnected)saat=window.setTimeout(goster,ARA);}
  function planla() {
    durdur();soylendi=false;
    if (!TEST_MODU) saat = window.setTimeout(goster, ILK_BEKLEME);
  }
  const dinle={capture:true,signal:dinleme.signal};
  document.addEventListener('pointerdown',durdur,dinle);
  document.addEventListener('pointerup',planla,dinle);
  document.addEventListener('pointercancel',planla,dinle);
  document.addEventListener('keydown',planla,dinle);
  document.addEventListener('visibilitychange',planla,dinle);
  const kapat=()=>{durdur();dinleme.abort();};
  // Telefonun geri tuşu tezgâhın kendi geri düğmesinden geçmez: sahne kalkınca dinleyiciler de bırakılır.
  queueMicrotask(()=>{if(alan.isConnected)sahnedenAyrilinca(alan,kapat);});
  return {planla,kapat};
}

/** Tezgâhın o an istediği tek hareket: `data-el` taşıyan ilk açık nesne. Değer "x,y x,y" yüzdeleridir; `data-el-hedef` bırakılacak yerdir. */
export function isaretliYol(alan:HTMLElement):Nokta[]{
  for(const el of alan.querySelectorAll<HTMLElement>('[data-el]')){
    const r=el.getBoundingClientRect();
    if(!r.width||el.matches(':disabled')||getComputedStyle(el).visibility==='hidden')continue;
    const yol=(el.dataset.el||'50,50').split(' ').map(p=>p.split(',').map(Number)).map(([x,y])=>({x:r.left+r.width*x/100,y:r.top+r.height*y/100}));
    const hedef=el.dataset.elHedef?alan.querySelector(el.dataset.elHedef):null;
    return hedef?[...yol,merkez(hedef)]:yol;
  }
  return [];
}
