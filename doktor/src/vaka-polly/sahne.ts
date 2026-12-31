import { kenarUzat } from '../vaka/etki';
import { TEST_MODU } from '../../../src/ui/dom';
import { ingilizce } from '../../../src/dil';
import { GERI_DUGMESI, TEKRAR_DUGMESI } from '../vaka-kit/dugme';
import { altaYasliOlcek } from '../vaka-kit/yerlesim';
import { doktorEli } from '../vaka-kit/el';
import { acilisCizimleri, onyukleKaydet } from '../vaka-kit/onyukle';
import { cevirUyarisi } from '../vaka-kit/cevir-uyarisi';
import { anaMenuyeDon } from '../../../src/uygulama';
import { baglam, kanalDuzeyi, konus, konusuyor, sesYukle, efekt, sesiUyandir, sesleriYukle } from '../ses';
import type { Yas } from '../vaka/veri';
import './polly.css';

// Bekleme odasındaki 'polly-ses' vakası (klinik/veri.ts). Tüm yollar uygulamanın yerel katmanlarıdır.
const kaynak = import.meta.glob<string>([
  '../../../assets/doktor/polly/*.webp',
  '../../../assets/doktor/usume/{fincan-dolu-mavi,ihlamur-dal}.webp',
  '../../../assets/doktor/ates/{buz-0,buhar-[0-4]}.webp',
  '../../../assets/doktor/hapsu/atki.webp',
  '../../../assets/doktor/dis/bardak-dolu.webp',
  '../../../assets/doktor/vaka/kabarcik-[0-3].webp',
  '../../../assets/doktor/kanat/nota-[0-2].webp',
], { eager: true, query: '?url', import: 'default' });
const adres = (ad: string) => kaynak['../../../assets/doktor/' + (ad.includes('/') ? '' : 'polly/') + ad + '.webp'];
const dizi = (ad: string, n: number) => Array.from({ length: n }, (_, i) => ad + i);
const fis = dizi('fis-',4), yudum = dizi('yudum-',4), irkil = dizi('sicak-',3);
const keyif = dizi('keyif-',3), gargaraPoz = dizi('gargara-',6), sarki = dizi('ot-',8);
const buhar = dizi('ates/buhar-', 5);
const notalar = dizi('kanat/nota-', 3), kabarcik = dizi('vaka/kabarcik-', 4);
const fon = 'oda', cay = 'usume/fincan-dolu-mavi', su = 'dis/bardak-dolu';
const sesler = ['e-fis', 'kl-kus', 'a-yudum', 'k-dugum', 'y-baloncuk', 'k-pit', 'e-hihi', 'e-pof',
  'kl-ipucu-1', 'kh-yavas-ic', 'kl-ipucu-3', 'kp-yavas-2', 'kl-ipucu-2', 'pp-konus'];
const dosyalar = [fon, cay, su, 'dinle', 'muayene', 'kino', 'fener', 'usudu-0', 'usudu-1',
  'atki', 'hapsu/atki', 'usume/ihlamur-dal',
  'ates/buz-0', ...fis, ...yudum, ...irkil, ...keyif, ...gargaraPoz, ...sarki, ...buhar, ...notalar, ...kabarcik];
export const eksikCizimler = () => dosyalar.filter(ad => !adres(ad));
export const onYukle = (_yas: Yas) => onyukleKaydet('polly', dosyalar.map(adres), sesleriYukle(sesler));

type Adim = 'fener' | 'ihlamur' | 'atki' | 'dola' | 'gargara' | 'sarki' | 'son';
/** Kino'nun başka vakalardaki kayıtlarından her adıma uyanı (yeni ses yok): "Hadi, bir dene!", "Yavaş yavaş içelim.", "Sen yaparsın, doktor!",
 *  "Yavaşça, yavaşça.", "Zıplayan alete dokun, birlikte yapalım!" */
const sozler: Partial<Record<Adim, string>> = { fener: 'kl-ipucu-1', ihlamur: 'kh-yavas-ic', atki: 'kl-ipucu-3', dola: 'kp-yavas-2', gargara: 'kl-ipucu-2' };
/** boşta kalan çocuğa Kino adımın sözünü yineler (ms); bir adımda en çok iki kez */
const BOSTA = 7000;
const dil = (tr: string, en: string) => (ingilizce() ? en : tr);
const agiz = { x: 890, y: 493 }, boyun = { x: 890, y: 631 };
const kareMs = 100;
export function baslat(kok: HTMLElement, yas: Yas, secenek: { bitince?: () => void; onyukle?: boolean } = {}) {
  if (secenek.onyukle) { void onYukle(yas); return; }
  if (eksikCizimler().length) throw Error(eksikCizimler().join(', '));
  const sahne = document.createElement('div');
  sahne.className = 'pl-oda';
  const geri = document.createElement('button');
  geri.className = 'vk-geri'; geri.type = 'button'; geri.ariaLabel = dil('Geri', 'Back');
  geri.innerHTML = GERI_DUGMESI;
  Object.assign(kok.dataset, { oyun: 'polly', durum: 'yukleniyor', asama: 'giris' });
  delete kok.dataset.eksik;
  kok.replaceChildren(sahne, geri);
  cevirUyarisi(kok);
  const kapat = new AbortController();
  const { signal } = kapat;
  function canli() { return !signal.aborted && sahne.isConnected; }
  function sonra(ms: number, fn: () => void) {
    const id = window.setTimeout(() => { if (canli()) fn(); }, ms);
    signal.addEventListener('abort', () => clearTimeout(id), { once: true });
  }
  function birak() { kapat.abort(); }
  geri.onclick = () => { birak(); if (kok.dataset.klinik !== 'vaka') anaMenuyeDon(); };
  let S = 1;
  function boyut() {
    const { s, sol, ust } = altaYasliOlcek(kok.clientWidth, kok.clientHeight);
    S = s;
    sahne.style.setProperty('--ty', Math.max(0,sol/s)+'px');
    sahne.style.setProperty('--td', Math.max(0,ust/s)+'px');
    sahne.style.transform = 'translate(' + sol + 'px,' + ust + 'px) scale(' + s + ')';
  }
  const izleyici = new ResizeObserver(boyut);
  izleyici.observe(kok); boyut();
  const cikis = new MutationObserver(() => { if (!canli()) birak(); });
  cikis.observe(kok, { childList: true });
  signal.addEventListener('abort', () => { izleyici.disconnect(); cikis.disconnect(); clearTimeout(sozBekle); el.duraklat(true); });
  const px = (n: number) => n + 'px';
  function koy(e: HTMLElement, x: number, y: number, w: number, h: number) {
    Object.assign(e.style, { left: px(x), top: px(y), width: px(w), height: px(h) });
  }
  function resim(ad: string, x: number, y: number, w: number, h: number, ust: HTMLElement = sahne) {
    const img = new Image();
    img.src = adres(ad); img.alt = ''; img.draggable = false; img.decoding = 'sync'; img.dataset.kat = ad;
    koy(img, x, y, w, h); ust.append(img); return img;
  }
  const oda = resim(fon, 0, 0, 2048, 1152);
  const hasta = document.createElement('div');
  koy(hasta, 0, 0, 2048, 919);
  hasta.className = 'pl-hasta'; sahne.append(hasta);
  const kus = resim('dinle', 239, 10, 1303, 1207, hasta);
  const kino = resim('kino', 1390, 312, 626, 607, hasta);
  kino.style.filter='drop-shadow(0 0 1px black)';
  const atki = resim('atki', 688, 570, 464, 126, hasta);
  atki.hidden = true;
  const aletler = document.createElement('div');
  aletler.className = 'pl-aletler'; sahne.append(aletler);
  let adim: Adim = 'fener', mesgul = false, parmak: number | null = null;
  let ipucu: HTMLElement | null = null, varis: typeof agiz | undefined;
  const el = doktorEli(sahne, () => S, () => ipucu && { dugme: ipucu, varis }, 2800);
  /** dokunulacak yerin hattı yalnız sıra çocuktayken parlar (polly.css) */
  function parla(ac: boolean) { sahne.classList.toggle('pl-sira', ac); }
  let sozBekle = 0, sozAni = 0, kalanSoz = 0;
  /** adımın sözü; boşta kalınırsa yinelenir. Dokunuş bekleyeni düşürür. */
  function sozSoyle(gecikme: number) {
    clearTimeout(sozBekle);
    const ad = sozler[adim];
    if (!ad || !kalanSoz) return;
    sozBekle = window.setTimeout(() => {
      if (!canli() || mesgul || parmak !== null) return;
      if (konusuyor() && performance.now() - sozAni < 9000) { sozSoyle(600); return; }
      sozAni = performance.now(); kalanSoz--;
      void konus(ad); esne(); sozSoyle(BOSTA);
    }, gecikme);
  }
  function yeniSoz(gecikme: number) { sozAni = performance.now(); kalanSoz = 3; sozSoyle(gecikme); }
  function bekle() { mesgul = false; el.duraklat(false); parla(true); sozSoyle(BOSTA); }
  function kilitle() { mesgul = true; clearTimeout(sozBekle); el.duraklat(true); parla(false); }
  function hopla(e: Element | null | undefined, y = 26) {
    e?.animate([{ translate: '0 0' }, { translate: '0 ' + -y + 'px', offset: .4 }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' });
  }
  /** Kino gülünce yerinde esner; bel çizgisi masanın arkasında kalır, kesik altı görünmez */
  function esne() {
    kino.style.transformOrigin = '50% 100%';
    kino.animate([{ scale: '1 1' }, { scale: '1.03 .95' }, { scale: '.98 1.06' }, { scale: '1.02 .97' }, { scale: '1 1' }], { duration: 520, easing: 'ease-in-out' });
  }
  /** Yanlış yere dokunuş ya da bırakış: Kino güler, Polly ötmeyi dener ama yalnız "fıss" çıkar; sonra sıradaki şey zıplar. */
  function yanlis(x: number, y: number) {
    if (x > 1400 && y > 320 && y < 919) { esne(); efekt('e-hihi', .7); }
    else if (x > 500 && x < 1180 && y < 919 && adim !== 'gargara') { oyna([...fis, 'fis-1', 'fis-0']); efekt('e-fis', .5); }
    else efekt('e-pof', .35);
    sonra(260, () => { if (!mesgul && parmak === null) hopla(ipucu?.isConnected ? ipucu : null); });
  }
  sahne.addEventListener('pointerdown', e => {
    if (mesgul || parmak !== null || !e.isPrimary || e.button !== 0 || (e.target as Element).closest('button')) return;
    const r = sahne.getBoundingClientRect();
    yanlis((e.clientX - r.left) / S, (e.clientY - r.top) / S);
  });
  function tus(id: string, ad: string, x: number, genislik: number) {
    const t = document.createElement('button');
    t.type = 'button'; t.dataset.alet = id; t.ariaLabel = ad;
    koy(t, x - genislik / 2, 924, genislik, 224);
    aletler.append(t); return t;
  }
  function gecici(ad: string, x: number, y: number, w: number, h: number, ms: number) {
    const e = resim(ad, x, y, w, h);
    sonra(ms, () => e.remove()); return e;
  }
  function oynat(img: HTMLImageElement, kareler: string[], tekrar: number) {
    for (let i = 0; i < tekrar * kareler.length; i++) {
      const ad = kareler[i % kareler.length];
      sonra(i * kareMs, () => { img.src = adres(ad); img.dataset.kat = ad; });
    }
  }
  // Sürükleme araya girerse eski tepki yeni duruşun üstüne yazılmaz.
  let hareket = 0;
  function poz(ad: string) {
    if (kus.dataset.kat === ad) return;
    kus.src = adres(ad);
    kus.dataset.kat = ad;
  }
  function oyna(dizi: string[]) {
    const id = ++hareket;
    poz(dizi[0]);
    function ilerle(i: number) {
      if (i >= dizi.length) return;
      sonra(kareMs, () => {
        if (hareket !== id) return;
        poz(dizi[i]);
        ilerle(i+1);
      });
    }
    ilerle(1);
  }
  /** Sırası gelen çocuk beklerken Polly donuk durmaz: adımın duruşundan çıkar, kıpırdar, aynı duruşa döner (kendi kareleriyle) */
  const kipirti: Partial<Record<Adim, string[]>> = {
    fener: ['fis-0', 'fis-1', 'fis-3', 'fis-2', 'fis-2', 'fis-1', 'fis-0'],
    ihlamur: ['dinle', 'fis-1', 'fis-0', 'fis-0', 'fis-0', 'fis-1', 'dinle'],
    atki: ['yudum-3', 'keyif-0', 'keyif-0', 'keyif-0', 'keyif-0', 'keyif-1', 'yudum-3'],
    dola: ['yudum-3', 'keyif-0', 'keyif-0', 'keyif-0', 'keyif-0', 'keyif-1', 'yudum-3'],
    gargara: ['keyif-2', 'keyif-1', 'keyif-0', 'keyif-0', 'keyif-1', 'keyif-2'],
  };
  function kipirda() {
    sonra(2600, () => {
      const k = kipirti[adim];
      if (k && !mesgul && parmak === null && kus.dataset.kat === k[0]) oyna(k);
      kipirda();
    });
  }
  function ses(uzun: boolean, nota = true) {
    // Aynı sözsüz ötüşün önce tek hecesi, sonra daha uzun bölümü.
    if (!TEST_MODU || new URLSearchParams(location.search).has('sesli')) {
      void sesYukle('kl-kus').then(tampon => {
        if (!tampon || !canli() || document.hidden || !kanalDuzeyi('efekt')) return;
        const ctx = baglam(), kaynak = ctx.createBufferSource(), seviye = ctx.createGain();
        const sure = uzun ? .74 : .25;
        kaynak.buffer = tampon;
        kaynak.connect(seviye).connect(ctx.destination);
        seviye.gain.setValueAtTime(kanalDuzeyi('efekt') * (uzun ? .62 : .45), ctx.currentTime);
        seviye.gain.setTargetAtTime(0,ctx.currentTime+sure-.04,.008);
        kaynak.start(0,.39,sure);
        signal.addEventListener('abort',()=>kaynak.stop(),{once:true});
      });
    }
    if (!nota) return;
    const n = gecici(notalar[0], 1100, 435, 168, 168, 600);
    oynat(n, notalar, 2);
    n.animate([{translate:'0 0'}, {translate:'100px -125px'}], {duration:600,fill:'forwards'});
  }
  function cayVer(id: string) {
    if (id !== 'ilik') {
      sahne.dataset.tepki = id;
      if (id === 'sicak') {
        oyna(irkil); efekt('e-fis');
        for (const x of [442, 1035]) {
          const e = gecici(buhar[0], x, 110, 300, 450, 1000);
          oynat(e, buhar, 2);
        }
      } else {
        ++hareket; poz('dinle'); efekt('k-pit');
        const e = gecici('usudu-0', 812, 367, 158, 217, 1000);
        oynat(e, ['usudu-0', 'usudu-1'], 5);
      }
      sonra(1000, () => { poz('dinle'); delete sahne.dataset.tepki; bekle(); });
      return;
    }
    efekt('a-yudum');
    oyna(yudum);
    const fincan = gecici(cay, 820, 493, 300, 300, 400);
    fincan.animate([{translate:'0 22px'},{translate:'0 -10px'},{translate:'-12px -32px'},{translate:'8px 100px'}],{duration:400,fill:'forwards'});
    sonra(550, () => { ses(false); kur('atki'); });
  }
  // Serbest bırakma ve parmak iptali farklıdır. Hareket etmeden dokunmak motor desteğidir.
  function surukle(t: HTMLButtonElement, hedef: typeof agiz, tamam: () => void) {
    t.onpointerdown = e => {
      if (mesgul || parmak !== null || !e.isPrimary || e.button !== 0) return;
      sesiUyandir(); parmak = e.pointerId; t.setPointerCapture(parmak); el.duraklat(true); parla(false); clearTimeout(sozBekle);
      const r = sahne.getBoundingClientRect();
      const nokta = (q: PointerEvent) => ({ x:(q.clientX-r.left)/S, y:(q.clientY-r.top)/S });
      const bas = nokta(e), hayalet = t.cloneNode(true) as HTMLButtonElement;
      hayalet.removeAttribute('data-alet'); hayalet.className = 'pl-elde'; hayalet.tabIndex = -1;
      let gitti = false;
      const fener = adim === 'fener';
      if (fener) hayalet.style.rotate = '16deg';
      function hareket(q: PointerEvent) {
        const p = nokta(q);
        if (!gitti && Math.hypot(p.x-bas.x,p.y-bas.y) < 19) return;
        gitti = true;
        if (!hayalet.parentNode) { sahne.append(hayalet); t.style.opacity = '.3'; }
        hayalet.style.left = px(p.x - (fener ? 330 : t.offsetWidth/2));
        hayalet.style.top = px(p.y - 112);
      }
      t.onpointermove = hareket;
      function son(q: PointerEvent) {
        if (q.pointerId !== parmak) return;
        parmak = null; t.onpointermove = t.onpointerup = t.onpointercancel = t.onlostpointercapture = null;
        hayalet.remove(); t.style.opacity = '';
        const p = nokta(q);
        if (Math.hypot(p.x-bas.x,p.y-bas.y)>=19) gitti=true;
        const yakin = (x:number,y:number) => Math.hypot(x-hedef.x,y-hedef.y) < (yas==='2-3'?200:146);
        if (q.type !== 'pointerup' || (gitti && !yakin(p.x,p.y) && !(fener && yakin(p.x-270,p.y-75)))) { bekle(); if (q.type === 'pointerup') yanlis(p.x, p.y); return; }
        kilitle(); tamam();
      }
      t.onpointerup = t.onpointercancel = t.onlostpointercapture = son;
    };
    t.onclick = e => { if (!e.detail && !mesgul && parmak===null) { sesiUyandir(); kilitle(); tamam(); } };
  }
  function sar() {
    adim = 'dola'; kok.dataset.asama = adim; atki.hidden = false;
    let oran = 0;
    const hedef = document.createElement('button');
    hedef.type = 'button'; hedef.ariaLabel = dil('Atkıyı boynuna dola', 'Wrap the scarf'); hedef.dataset.alet = 'dola';
    koy(hedef, 593, 519, 602, 238); aletler.append(hedef);
    ipucu = hedef; varis = {x:1120,y:640};
    // Atkının sarılmamış ucu parmağın altında toplu durur; sarıldıkça onunla yürür
    const uc = resim('hapsu/atki', 688, 556, 176, 176, hasta); uc.className = 'pl-uc';
    function ilerle(n: number) {
      oran = Math.max(oran, Math.min(1,n));
      atki.style.clipPath = 'inset(-40px '+ (oran < 1 ? 100-oran*100 + '%' : '-40px') +' -40px -40px)';
      uc.style.left = px(688 + 464 * oran - 100);
      hedef.dataset.pay = String(oran);
      if (oran === 1) {
        kilitle(); parmak = null; hedef.remove(); uc.remove(); efekt('k-dugum');
        oyna(keyif);
        sonra(350, () => { ses(true); kur('gargara'); });
      }
    }
    ilerle(.25); bekle(); yeniSoz(350);
    hedef.onpointerdown = e => {
      if (parmak !== null || !e.isPrimary || mesgul) return;
      parmak=e.pointerId; hedef.setPointerCapture(parmak); el.duraklat(true); parla(false); clearTimeout(sozBekle);
      const bas = e.clientX, once = oran;
      hedef.onpointermove = q => {
        if (parmak===q.pointerId && Math.abs(q.clientY-e.clientY)<170*S) ilerle(once + (q.clientX-bas)/S/420);
      };
      hedef.onpointerup = hedef.onpointercancel = hedef.onlostpointercapture = q => {
        if (parmak!==q.pointerId) return;
        parmak=null;
        if (q.type==='pointerup' && Math.hypot(q.clientX-bas,q.clientY-e.clientY)<10) ilerle(once+.25);
        if (oran<1) bekle();
      };
    };
    hedef.onclick = e => { if (!e.detail && !mesgul) ilerle(oran+.25); };
  }
  function final() {
    adim = 'sarki'; sahne.dataset.adim = kok.dataset.asama = adim; kilitle(); aletler.replaceChildren();
    // Şapkanın yukarı çıkacağı alanı ilk hecede aç. Atkı aynı omuz noktasını izler.
    koy(atki,726,706,375,102);
    kus.style.transformOrigin = '651px 1175px';
    atki.style.transformOrigin = '164px 479px';
    for (const kat of [kus,atki]) kat.animate([{scale:'1.235'},{scale:'1'}],{duration:255, easing:'ease-out'});
    oyna(sarki);
    ses(false, false);
    sonra(210, () => efekt('kl-kus',1,.95));
    // Üç nota üç ayrı yana uçar; üst üste binmez
    for (const [i, [x, y, dx, dy]] of [[1090, 520, 170, -90], [540, 500, -90, -190], [1070, 420, 40, -260]].entries()) sonra(220+i*185, () => {
      const nota = gecici(notalar[i], x, y, 183, 183, 680);
      nota.animate([{translate:'0 0'},{translate:dx+'px '+dy+'px'}], {duration:680,fill:'forwards'});
    });
    sonra(1450, () => {
      adim = 'son'; sahne.dataset.adim = kok.dataset.asama = adim;
      // Sesi geldi: ilk sözü kendi kaydıyla "I can talk!"; gagası sözle birlikte oynar
      void konus('pp-konus');
      for (let i = 0; i < 8; i++) sonra(120 + i * 150, () => poz(i % 2 ? 'ot-7' : 'ot-2'));
      if (secenek.bitince) { secenek.bitince(); return; }
      const t=tus('tekrar',dil('Yeniden oyna', 'Play again'),1024,220);
      const simge=new Image(); simge.src=TEKRAR_DUGMESI; simge.alt=''; koy(simge,20,20,180,180); t.append(simge);
      t.onclick=() => { birak(); baslat(kok,yas,secenek); };
    });
  }
  function gargara() {
    const t = tus('su',dil('Gargara için basılı tut', 'Hold to gargle'),1024,288);
    resim(su,34,2,220,220,t); ipucu=t; varis=undefined;
    const balon = resim(kabarcik[0],838,407,184,184);
    balon.hidden=true;
    let toplam=0, raf=0, kare=-1, birakildi=false, asgari=0;
    const gereken = yas==='2-3'?1000:yas==='4'?1400:1800;
    function dur() {
      cancelAnimationFrame(raf); parmak=null; birakildi=false;
      if (adim==='gargara' && toplam<gereken) bekle();
    }
    /** Basılı tutamayıp yalnız dokunan çocuk da ilerler: her dokunuş yarım saniyelik köpürtme sayılır. */
    function birakti() { if (toplam>=asgari) dur(); else birakildi=true; }
    function bas(id: number) {
      if (mesgul || adim!=='gargara' || (parmak!==null && !birakildi)) return;
      cancelAnimationFrame(raf); birakildi=false; asgari=toplam+500;
      ++hareket; parmak=id; sesiUyandir(); el.duraklat(true); parla(false); clearTimeout(sozBekle); balon.hidden=false;
      let son = performance.now();
      function yuksel(an:number) {
        if (!canli() || parmak===null) return;
        if (document.hidden) { dur(); return; }
        toplam+=Math.max(0,Math.min(60,an-son)); son=an;
        const i=Math.floor(toplam/kareMs);
        if (kare!==i) {
          // Köpükte bekle, bırakınca aynı kareden devam et.
          if (i<5) poz(gargaraPoz[i]);
          if (toplam>=gereken-kareMs) poz(gargaraPoz[5]);
          kare=i; balon.src=adres(kabarcik[i%4]); balon.dataset.kat=kabarcik[i%4];
          if (i%5===0) efekt('y-baloncuk',.55);
        }
        const oran=Math.min(1,toplam/gereken);
        if (birakildi && toplam>=asgari && oran<1) { dur(); return; }
        balon.style.translate= (330*Math.min(1,oran*3.5))+'px '+(-325*Math.max(0,(oran-.26)/.74))+'px';
        t.dataset.pay=oran.toFixed(3);
        if (oran===1) { parmak=null; balon.remove(); kilitle(); sonra(kareMs, final); }
        else raf=requestAnimationFrame(yuksel);
      }
      raf=requestAnimationFrame(yuksel);
    }
    t.onpointerdown=e=>{ if (e.isPrimary && e.button===0 && (parmak===null || birakildi)) { t.setPointerCapture(e.pointerId); bas(e.pointerId); }};
    t.onpointerup=t.onpointercancel=t.onlostpointercapture=e=>{ if(e.pointerId===parmak) birakti(); };
    t.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();bas(-1);}};
    t.onkeyup=()=>{if(parmak===-1)birakti();};
    window.addEventListener('blur',dur,{signal});
    document.addEventListener('visibilitychange',()=>{if(document.hidden && parmak!==null) dur();},{signal});
    signal.addEventListener('abort',()=>cancelAnimationFrame(raf));
  }
  function kur(a: Adim) {
    adim=a; sahne.dataset.adim=kok.dataset.asama=a; aletler.replaceChildren(); varis=agiz;
    if (a==='fener') {
      const t=tus('fener',dil('Boğaza ışık tut', 'Shine the light'),1024,540);
      resim('fener',0,21,540,182,t); ipucu=t;
      oyna([...fis, 'fis-1', 'fis-0']);
      sonra(170,()=>{ if(adim==='fener' && !mesgul) efekt('e-fis',.6); });
      surukle(t,agiz,()=>{
        ++hareket; t.hidden=true; poz('muayene');
        const fener = gecici('fener',847,430,400,135,1500);
        const isik = gecici('fener',847,430,400,135,1500);
        for (const parca of [fener,isik]) {
          parca.style.transformOrigin = '43px 65px';
          parca.style.rotate = '17deg';
        }
        // Var olan huzmeyi renksiz ışık olarak uygula, fener gövdesini koru.
        fener.style.clipPath='inset(0 0 0 46%)';
        isik.style.clipPath='inset(0 54% 0 0)';
        isik.style.filter='grayscale(1) brightness(1.5)';
        isik.style.mixBlendMode='screen';
        efekt('k-pit'); sonra(1500,()=>{poz('dinle');kur('ihlamur');});
      });
    } else if (a==='ihlamur') {
      for (const [i,id] of ['soguk','ilik','sicak'].entries()) {
        const t=tus(id,[dil('Soğuk ıhlamur','Cold tea'),dil('Ilık ıhlamur','Warm tea'),dil('Sıcak ıhlamur','Hot tea')][i],564+i*460,380);
        resim(cay,65,-14,250,250,t);
        if (i===0) resim('ates/buz-0',66,70,117,117,t);
        if (i===1) { ipucu=t; resim('usume/ihlamur-dal',58,56,120,120,t); }
        if (i===2) resim('ates/buhar-2',87,-129,210,236,t);
        surukle(t,agiz,()=>cayVer(id));
      }
    } else if (a==='atki') {
      const t=tus('atki',dil('Atkıyı boynuna getir', 'Bring the scarf'),1024,300);
      resim('hapsu/atki',38,0,224,224,t); ipucu=t; varis=boyun;
      surukle(t,boyun,()=>{ t.remove(); sar(); });
    } else if (a==='gargara') gargara();
    bekle(); yeniSoz(a==='fener' ? 1100 : 350);
  }
  const hazir=acilisCizimleri(dosyalar.map(adres),new Set([fon,...fis,'dinle','kino','fener'].map(adres)));
  void hazir.hepsi.then(imgs=>{
    if (!canli()) return;
    if (imgs.some(i=>!i.naturalWidth)) {
      sahne.dataset.adim='eksik'; kok.dataset.durum='eksik'; sahne.style.visibility='visible';
      const t=tus('tekrar',dil('Tekrar yükle', 'Try again'),1024,220);
      t.innerHTML='<img class="dr-dugme" src="'+TEKRAR_DUGMESI+'" alt="">'; t.onclick=()=>{birak();baslat(kok,yas,secenek);};
      return;
    }
    kenarUzat(sahne, [[oda, {sol:0,ust:0,g:2048,y:1152}]]);
    requestAnimationFrame(() => { if (canli()) { sahne.style.visibility='visible'; kur('fener'); kipirda(); kok.dataset.durum='hazir'; } });
  });
}
