/**
 * Alphabet Train (Polly's ABC içinde, 21 Kasım 2026): 26 harf sırayla vagonlarda. Çocuk vagona dokundukça Polly harfin
 * adını söyler ve vagon zıplar; hepsine dokununca tren yola çıkar. 5+ yaşta ardından üç "eksik vagon" turu: beş ardışık
 * harften biri boş, üç seçenekten doğrusu boş vagona oturur.
 * Çizimler: Paket 28 (lokomotif, vagon, ray) ve Paket 27'nin resimli harfleri. Çizimler gelmeden gerçek oyunda görünmez
 * (`trenHazir`); taslak ve test kipinde yer tutucuyla oynanır.
 */
import { h, TEST_MODU } from '../../../src/ui/dom';
import { dokunDaveti } from '../../../hazirlik/src/parlat';
import { DUGME, bekle, cizim, dugme, hareket, ipucuKur, isaret, kutla, salla, simgeDugme } from '../kit';
import { efektCal, konus, konusmaDuyulur, sesHazirla, sus, tik } from '../ses';
import { ISARET_URL } from '../../../src/ui/ortak-dugme';
import { kucukYol, resim, sesAdresi, TASLAK } from '../varlik';
import type { Yas } from '../plan';
import { ABC, abcBul, abcPlani, ikinciOrnek, kayitliOrnek, hatirlatmaCifti, sesKaydi, sozKaydi, trenEksikTurlari, trenSesleri, type AbcHarf } from './abc-veri';
import { oyuncak, rayDose, tabanaOturt } from './abc-vagon';
import { peronKur } from './abc-peron';
import { hedefeSurukle } from '../adimlar/vapur-surukle';
import './abc-tren.css';

export function trenHazir(): boolean {
  if (TASLAK || TEST_MODU) return true;
  return ['tren-lokomotif', 'tren-vagon', 'tren-ray'].every((ad) => !!resim(`abc/${ad}`)) && trenSesleri().every((id) => !!sesAdresi(id));
}

function vagon(harf: string, bos = false): HTMLElement {
  const govde = cizim('abc/tren-vagon', 'ing-tren-vagon-resim');
  const tabela = h('span.ing-tren-tabela', {}, bos ? h('span.ing-tren-bos', {}, '?') : (cizim(kucukYol(`abc/harf-${harf}`), 'ing-tren-harf') ?? h('b.ing-tren-harf-yazi', {}, harf.toUpperCase())));
  return h('span.ing-tren-vagon', { 'data-yer-tutucu': govde ? null : 'true' }, ...(govde ? [govde] : []), tabela);
}
/** Yüklü vagonun tabelası: "M m" ve "W w" geniş harflerdir, tabeladan taşmasın diye bir boy küçük yazılır */
const yukHarfi = (id: string) => h('b.ing-tren-yuk-harfi', { 'data-genis': 'mw'.includes(id) ? 'true' : null }, `${id.toUpperCase()} ${id}`);
function lokomotif(): HTMLElement {
  const kabin = h('span.ing-tren-kabin', {}, cizim('abc/polly-goster'));
  return h('span.ing-tren-lokomotif', { 'aria-hidden': 'true' }, kabin, cizim('abc/tren-lokomotif') ?? h('span.ing-tren-loko-yer', {}, 'Polly'));
}

export function alfabeTreni(kok: HTMLElement, git: { ana(): void; yas: Yas }, secilenYuk?: AbcHarf): () => void {
  let acik = true;
  if (konusmaDuyulur()) sesHazirla(trenSesleri());
  const soyle = async (...idler: string[]) => {
    if (!acik) return false;
    if (konusmaDuyulur()) await konus(...idler);
    return acik;
  };
  const yanitla = async (...idler: string[]) => {
    if (konusmaDuyulur()) return soyle(...idler);
    await bekle(620);
    return acik;
  };
  const iz = (x: string) => { if (TEST_MODU) ((window as unknown as { __tren?: string[] }).__tren ??= []).push(x); };
  let davetiKapat: (() => void) | undefined;
  const sayac = h('div.ing-ust-sag.ing-tren-sayac');
  const geriDon = simgeDugme('geri', 'Ana ekrana dön', () => { if (acik) git.ana(); }, 'ing-geri');
  // Bazı dokunmatik tarayıcılarda vagon sürüklemesinden sonraki ilk dokunuşta click üretilmiyor.
  let geriBaslangici: { id: number; x: number; y: number } | undefined;
  geriDon.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.pointerType === 'touch') geriBaslangici = { id:e.pointerId, x:e.clientX, y:e.clientY };
  });
  geriDon.addEventListener('pointercancel', () => { geriBaslangici = undefined; });
  geriDon.addEventListener('pointerup', e => {
    const bas = geriBaslangici;
    geriBaslangici = undefined;
    if (bas?.id === e.pointerId && Math.hypot(bas.x-e.clientX,bas.y-e.clientY) < 10 &&
        geriDon.contains(document.elementFromPoint(e.clientX,e.clientY))) {
      window.setTimeout(() => { if (acik && geriDon.isConnected) geriDon.click(); }, 350);
    }
  });
  const ust = h('header.ing-ust', {}, geriDon, h('div.ing-ust-orta', {}, h('h1.ing-baslik', {}, 'Alphabet Train')), sayac);
  ust.classList.add('ing-abc-ust');
  const ray = resim('abc/tren-ray');
  const yol = h('div.ing-tren-yol');
  if (ray) yol.style.backgroundImage = `url("${ray}")`;
  // soldan sağa A…Z, lokomotif en önde (sağda); tren sağa doğru yola çıkar
  const tren = h('div.ing-tren');
  const kaydir = h('div.ing-tren-kaydir', {}, h('div.ing-tren-hat', {}, tren, yol));
  const alan = h('section.ing-tren-alan', {}, kaydir);
  rayDose(alan);
  alan.style.setProperty('--tren-ok', `url("${ISARET_URL.ileri}")`);
  const kir = resim('abc/peron-fon') ?? resim('sahne/ciftlik');
  const yolcular = peronKur(alan);
  if (yolcular.istasyon) alan.prepend(yolcular.istasyon);
  if (kir) alan.style.backgroundImage = `url("${kir}")`;
  kok.append(ust, alan);

  const anahtar = 'minkino-ingilizce-tren-v1-' + git.yas;
  let onceki: string[] = [], bitenSoru = 0;
  let soruTohumu = 0;
  let yuk = secilenYuk;
  let yuklendi = false;
  const tasinan = new Map<string,AbcHarf>();
  const ara = new Set<string>();
  let hatirlandi = false, hatirlaniyor = false;
  let paketSorusu: AbcHarf | undefined;
  let paketTohumu = 0, hata = 0;
  let paketiTekrarla: (() => void) | undefined;
  try {
    const kayit = JSON.parse(localStorage.getItem(anahtar) ?? '{}');
    if (!secilenYuk) {
      yuk = kayitliOrnek(kayit.yuk,kayit.soz);
      yuklendi = !!yuk && kayit.yuklendi === true;
      if (Number.isInteger(kayit.paketTohumu) && kayit.paketTohumu>0 && kayit.paketTohumu<2147483647) paketTohumu=kayit.paketTohumu;
      if (kayit.hata===1 || kayit.hata===2) hata=kayit.hata;
      if (yuklendi) {
        hatirlandi = kayit.hatirlandi === true;
        if (Array.isArray(kayit.ara)) {
          for (const id of kayit.ara) if (abcBul(id) && id !== yuk?.id) ara.add(id);
        }
        hatirlaniyor = !hatirlandi && (kayit.hatirlaniyor === true || ara.size >= 2);
      }
    }
    if (Array.isArray(kayit.harfler)) onceki = kayit.harfler.filter((id: unknown) => ABC.some(x => x.id === id));
    for (const id of onceki) {
      const k = kayitliOrnek(id,kayit.yukler?.[id]);
      if (k && k.soz===kayit.yukler?.[id] && id!==secilenYuk?.id) tasinan.set(id,k);
    }
    if (yuklendi && yuk) tasinan.set(yuk.id,yuk);
    if (!secilenYuk && !hatirlaniyor && (!yuk || yuklendi) && abcBul(kayit.paket) && !tasinan.has(kayit.paket)) {
      paketSorusu=abcBul(kayit.paket);
    }
    if (Number.isInteger(kayit.bitenSoru)) bitenSoru = Math.min(3, Math.max(0, kayit.bitenSoru));
    if (Number.isInteger(kayit.soruTohumu) && kayit.soruTohumu > 0 && kayit.soruTohumu < 2147483647) soruTohumu = kayit.soruTohumu;
  } catch { /* Depo kapalıysa aynı oturumda oynanır. */ }
  const dokunulan = new Set(onceki);
  const kaydet = () => {
    try { localStorage.setItem(anahtar, JSON.stringify({ harfler: [...dokunulan], bitenSoru, soruTohumu,
      yuk: yuk?.id, soz:yuk?.soz, yuklendi, ara:[...ara], hatirlaniyor, hatirlandi,
      paket:paketSorusu?.id, paketTohumu, hata,
      yukler:Object.fromEntries([...tasinan].map(([id,k])=>[id,k.soz])) })); } catch { /* geçici oturum */ }
  };
  // Aynı yük sorusu yeniden açıldığında vagonların yerleri de aynı kalır.
  function paketSirasi() {
    if (!paketTohumu) paketTohumu=1+Math.floor(Math.random()*2147483646);
    let n=paketTohumu;
    return ()=>(n=n*48271%2147483647)/2147483647;
  }
  function paketBitti() {
    paketSorusu=undefined; paketiTekrarla=undefined; paketTohumu=0; hata=0;
  }
  function yanlis() { hata=Math.min(2,hata+1); kaydet(); }
  if (secilenYuk) kaydet();
  let kalkiyor = false, ilkDokunus = false;
  let yukuBirak: (() => void) | undefined;
  const yukOlaylari = new AbortController();
  let sonHarf = ABC[0];
  const istasyon = dugme('ing-tren-istasyon', 'Seçtiğin kelimeyi dinle', () => {
    if (kalkiyor) return;
    ilkDokunus = true;
    if (paketiTekrarla) paketiTekrarla();
    else if (yuk && !yuklendi) void soyle(sozKaydi(yuk), sesKaydi(yuk), `en/abc-ad-${yuk.id}`);
    else void soyle(sozKaydi(sonHarf));
  });
  istasyon.hidden = true;
  const serbest = dugme('ing-tren-serbest od-genis', 'Vagonları serbestçe gez', () => {
    tren.querySelector('.ing-tren-hedef')?.classList.remove('ing-tren-hedef');
    yuk = undefined;
    yuklendi = false;
    paketBitti();
    yukuBirak?.();
    yukOlaylari.abort();
    alan.classList.remove('ing-tren-yukleme');
    serbest.hidden = true; istasyon.hidden = true;
    kaydet(); sus();
    if (dokunulan.size === ABC.length) { kalkiyor = true; void yolaCik(); }
  }, 'Serbest gez');
  serbest.hidden = true;
  const yukler = h('div.ing-tren-yukler.ing-abc-hat');
  const peron = h('div.ing-tren-peron',{},istasyon,serbest,yukler);
  alan.append(yolcular.kadro, peron);

  function vagonuBul(id:string) {
    return tren.querySelector<HTMLButtonElement>(`[data-harf="${id}"]`)!;
  }
  function hatirlatmaSesi(k: AbcHarf) {
    const soru = 'en/q-' + k.soz;
    return soyle(sesAdresi(soru) ? soru : sozKaydi(k));
  }

  // Adı duyulan yükü geri getir. İki seçenek aynı sesi taşıyabilir, doğru olan tam sözcüktür.
  function hatirlat(k: AbcHarf) {
    if (!acik || kalkiyor || hatirlandi || dokunulan.size === ABC.length) return;
    if (!hatirlaniyor) paketBitti();
    hatirlaniyor = true;
    const cift=hatirlatmaCifti(k,paketSirasi());
    kaydet();
    alan.classList.add('ing-tren-hatirla');
    const d = vagonuBul(k.id);
    d.scrollIntoView({block:'nearest',inline:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    const v = d.querySelector<HTMLElement>('.ing-tren-vagon')!;
    v.querySelector('.ing-tren-yuk')?.remove();
    v.classList.add('ing-tren-aranan');
    istasyon.hidden=false;
    istasyon.setAttribute('aria-label','Yükü tekrar dinle');
    istasyon.replaceChildren(h('span',{},h('strong',{},k.id.toUpperCase()+' '+k.id),h('i',{html:DUGME.hoparlor})));
    const ipucu=()=>{
      istasyon.replaceChildren(cizim(kucukYol(k.resim),'ing-tren-golge')!,h('span',{},h('strong',{},k.id.toUpperCase()+' '+k.id),h('small',{lang:'en'},k.soz)));
    };
    if (hata>=2 || !konusmaDuyulur() || git.yas==='2-3') ipucu();
    paketiTekrarla=()=>{ if (hata) ipucu(); void hatirlatmaSesi(k); };
    yukler.replaceChildren(...cift.map(aday=>{
      const kart=dugme('ing-tren-paket',aday.soz+' yükü',()=>{
        if (!acik || !hatirlaniyor || kalkiyor) return;
        if (aday.soz!==k.soz) {
          salla(kart);
          kart.classList.add('ing-abc-dene');
          yanlis();
          if (hata>=2) ipucu();
          void soyle(sozKaydi(aday),sesKaydi(k),sozKaydi(k));
          return;
        }
        hatirlaniyor=false; hatirlandi=true;
        paketBitti();
        alan.classList.remove('ing-tren-hatirla');
        v.classList.remove('ing-tren-aranan');
        d.scrollIntoView({block:'nearest',inline:'center'});
        yukuKoy(v,k,kart.querySelector('img')?.getBoundingClientRect());
        istasyonuGoster(k);
        yukler.replaceChildren();
        kaydet(); kutla(v); yolcular.sevin();
        void soyle('en/abc-ad-'+k.id,sesKaydi(k),sozKaydi(k)).then(ok=>{ if (ok) void yurut(v); });
      },cizim(kucukYol(aday.resim)),h('small',{lang:'en'},aday.soz));
      kart.dataset.soz=aday.soz;
      return oyuncak(kart,aday.soz);
    }));
    void hatirlatmaSesi(k);
  }

  function yukSec(x: AbcHarf, v: HTMLElement) {
    if (paketSorusu?.id!==x.id) paketBitti();
    paketSorusu=x;
    const rnd=paketSirasi();
    const hedef = ikinciOrnek(x);
    const diger = abcPlani('4', ABC.indexOf(x), 1,rnd)[0].bul!.find(id=>id!==x.id)!;
    const rakip = abcBul(diger)!;
    const adaylar = rnd()<.5 ? [hedef,rakip] : [rakip,hedef];
    const sesler = [`en/abc-ad-${x.id}`,sesKaydi(x),x.sonda?'en/g-abc-which-x':'en/g-abc-which',sesKaydi(x)];
    const ipucu=()=>{
      istasyon.replaceChildren(cizim(kucukYol(hedef.resim),'ing-tren-golge')!,h('span',{},h('strong',{},x.id.toUpperCase()+' '+x.id),h('small',{lang:'en'},hedef.soz)));
    };
    if (hata>=2 || !konusmaDuyulur()) ipucu();
    else if (hedef.soz===x.soz) {
      istasyon.replaceChildren(h('span',{},h('strong',{},x.id.toUpperCase()+' '+x.id),h('i',{html:DUGME.hoparlor})));
    }
    istasyon.setAttribute('aria-label','Yük sorusunu tekrar dinle');
    paketiTekrarla=()=>{ if (hata) ipucu(); void soyle(...sesler); };
    yukler.replaceChildren();
    for (const aday of adaylar) {
      const secim = dugme('ing-tren-paket',aday.soz + ' yükü',()=>{
        if (!acik || kalkiyor || sonHarf !== x || hatirlaniyor) return;
        if (aday.id !== x.id) {
          salla(secim);
          secim.classList.remove('ing-abc-ortulu');
          secim.classList.add('ing-abc-dene');
          yanlis();
          if (hata>=2) ipucu();
          void soyle(...(x.sonda ? [] : [sesKaydi(aday)]),sozKaydi(aday),sesKaydi(x));
          return;
        }
        const bas=secim.querySelector('img')?.getBoundingClientRect();
        paketBitti();
        yukler.replaceChildren();
        v.scrollIntoView({block:'nearest',inline:'center'});
        yukuKoy(v,hedef,bas);
        istasyonuGoster(hedef);
        tik.yapis(); yolcular.sevin();
        if (!yuk || hatirlandi) {
          yuk=hedef; yuklendi=true; hatirlandi=false; ara.clear();
        }
        kaydet();
        yeniYukler.push(x.id);
        const yanit = yanitla(sesKaydi(x), sozKaydi(hedef));
        vagonuTamamla(x, vagonuBul(x.id), yanit);
        void yanit.then(ok => {
          if (sonHarf===hedef && yuk && yuk.id!==x.id && !hatirlaniyor) hatirlat(yuk);
          if (ok && !hatirlaniyor) void yurut(v);
        });
      }, cizim(kucukYol(aday.resim)), h('small',{lang:'en'},aday.soz));
      if (hedef.soz===x.soz && konusmaDuyulur()) secim.classList.add('ing-abc-ortulu');
      secim.dataset.yuk=aday.id;
      secim.dataset.soz=aday.soz;
      yukler.append(oyuncak(secim,aday.soz));
    }
    kaydet();
    return soyle(...sesler);
  }
  function istasyonuGoster(harf: typeof sonHarf) {
    sonHarf = harf;
    istasyon.hidden = false;
    istasyon.setAttribute('aria-label', harf.soz + ', kelimeyi dinle');
    istasyon.replaceChildren(cizim(kucukYol(harf.resim)) ?? document.createTextNode(''),
      h('span', {}, h('strong', {}, harf.id.toUpperCase() + ' ' + harf.id), h('small', {lang:'en'}, harf.soz)));
  }

  const sayacYaz = () => { sayac.textContent = `${dokunulan.size} / ${ABC.length}`; };
  sayacYaz();
  function vagonuTamamla(x: AbcHarf, d: HTMLElement | null | undefined, ses: Promise<boolean>) {
    if (dokunulan.has(x.id) && dokunulan.size < ABC.length) return;
    dokunulan.add(x.id);
    kaydet();
    if (d) {
      d.setAttribute('aria-pressed', 'true');
      d.classList.add('ing-tren-dokunuldu');
    }
    sayacYaz();
    iz('vagon ' + x.id);
    if (dokunulan.size === ABC.length) {
      kalkiyor = true;
      void ses.then(ok => { if (ok) void yolaCik(); });
    }
  }
  function yukuKoy(v: HTMLElement, x: AbcHarf, bas?: DOMRect) {
    tasinan.set(x.id,x);
    v.querySelector('.ing-tren-yuk')?.remove();
    v.querySelector('.ing-tren-tabela')!.replaceChildren(yukHarfi(x.id));
    const res = cizim(kucukYol(x.resim), 'ing-tren-yuk');
    if (!res) return;
    tabanaOturt(res,x.soz); v.append(res);
    if (!bas || TEST_MODU || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Rayın kaydırma sınırı peronu keser. Nesneyi o kısa yol boyunca ön planda tut.
    const zemin=alan.getBoundingClientRect(), hedef=res.getBoundingClientRect();
    const dx=bas.left+bas.width/2-hedef.left-hedef.width/2;
    const dy=bas.top+bas.height/2-hedef.top-hedef.height/2;
    const yolcu=res.cloneNode() as HTMLImageElement;
    yolcu.className='ing-tren-tasiniyor';
    yolcu.style.cssText=`left:${hedef.left-zemin.left}px;top:${hedef.top-zemin.top}px;width:${hedef.width}px;height:${hedef.height}px`;
    alan.append(yolcu);
    res.style.visibility='hidden';
    const anim=yolcu.animate([
      { transform:`translate(${dx}px,${dy}px) scale(${Math.min(bas.width,bas.height)/hedef.width})` },
      { transform:`translate(${dx*.22}px,${-hedef.height*.18}px)`,offset:.74 },
      { transform:'translate(0,0)' }
    ], {duration:420,easing:'ease-out'});
    const kes=()=>anim.cancel();
    const birak=()=>{kaydir.removeEventListener('scroll',kes);yolcu.remove();res.style.visibility=''};
    anim.onfinish=anim.oncancel=birak;
    kaydir.addEventListener('scroll',kes,{once:true,signal:sinirOlaylari.signal});
  }
  const sinirOlaylari=new AbortController();
  let surukleme:DOMRect|undefined;
  for (const x of ABC) {
    const v = vagon(x.id);
    const oncekiYuk=tasinan.get(x.id);
    if (oncekiYuk) yukuKoy(v, oncekiYuk);
    else if (yuk?.id===x.id) v.querySelector('.ing-tren-tabela')!.replaceChildren(h('b.ing-tren-yuk-harfi',{},x.id.toUpperCase()));
    const d = dugme('ing-tren-dugme', `${x.id.toUpperCase()} vagonu`, () => {
      if (kalkiyor) return;
      ilkDokunus = true; tik.dokun();
      const yukTasiniyor = !!yuk && !yuklendi;
      if (yuk && !yuklendi) {
        if (x.id !== yuk.id) {
          salla(v);
          yanlis();
          if (hata>=2) hedefiGoster(yuk);
          void soyle(`en/abc-ad-${x.id}`, sesKaydi(x), sesKaydi(yuk), sozKaydi(yuk));
          return;
        }
        yuklendi = true;
        hata=0;
        v.classList.remove('ing-tren-hedef');
        serbest.hidden = true;
        alan.classList.remove('ing-tren-yukleme');
        yukuBirak?.();
        yukOlaylari.abort();
        yeniYukler.push(yuk.id);
        yolcular.sevin();
        yukuKoy(v, yuk, surukleme ?? istasyon.querySelector('img')?.getBoundingClientRect());
        kaydet();
      }
      const goster = tasinan.get(x.id) ?? x;
      if (yuk && yuklendi && !hatirlandi && x.id!==yuk.id && !hatirlaniyor) {
        ara.add(x.id);
        kaydet();
      }
      if (!hatirlaniyor) istasyonuGoster(goster);
      const geriSor = !hatirlandi && ara.size>=2 && !hatirlaniyor;
      const secimVar = !yukTasiniyor && !tasinan.has(x.id) &&
        !hatirlaniyor && !geriSor && (dokunulan.size<ABC.length-1 || dokunulan.has(x.id));
      if (!secimVar && !hatirlaniyor) { yukler.replaceChildren(); paketBitti(); kaydet(); }
      v.classList.remove('ing-tren-zipla'); void v.offsetWidth; v.classList.add('ing-tren-zipla');
      const adSesi = hatirlaniyor && yuk?.id===x.id ? hatirlatmaSesi(yuk)
        : secimVar ? yukSec(x,v) : yanitla(`en/abc-ad-${x.id}`, sesKaydi(x), sozKaydi(goster));
      if (yukTasiniyor) void adSesi.then(ok => { if (ok) void yurut(v); });
      if (geriSor) void adSesi.then(()=>{ if (sonHarf===goster && yuk && !hatirlaniyor) hatirlat(yuk); });
      // hatırlama sorusu beklerken dokunulan boş vagon adını söyler ama dolu sayılmaz; soru bitince kendi yükünü seçtirir
      const sirada = (hatirlaniyor || geriSor) && !yukTasiniyor && x.id !== yuk?.id && !dokunulan.has(x.id);
      if (!secimVar && !sirada) vagonuTamamla(x, d, adSesi);
    }, v);
    d.dataset.harf = x.id;
    d.classList.toggle('ing-tren-dokunuldu', dokunulan.has(x.id));
    d.setAttribute('aria-pressed', String(dokunulan.has(x.id)));
    tren.append(d);
  }
  tren.addEventListener('keydown', e => {
    const el = e.target;
    if (!(el instanceof HTMLButtonElement) || !el.dataset.harf) return;
    const i = ABC.findIndex(x => x.id === el.dataset.harf);
    const yon = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 :
      e.key === 'Home' ? 0 : e.key === 'End' ? ABC.length - 1 : undefined;
    if (yon === undefined) return;
    e.preventDefault();
    const id = ABC[Math.max(0, Math.min(ABC.length - 1, yon))].id;
    tren.querySelector<HTMLButtonElement>(`button[data-harf="${id}"]`)?.focus();
  });
  tren.append(lokomotif());
  const kaydirma = (yon: number) => kaydir.scrollBy({ left: yon * kaydir.clientWidth * .72,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  const geri = simgeDugme('onceki', 'Önceki vagonlar', () => kaydirma(-1), 'ing-tren-ok');
  const ileri = simgeDugme('sonraki', 'Sonraki vagonlar', () => kaydirma(1), 'ing-tren-ok ing-tren-ileri');
  const yonler = h('nav.ing-tren-yonler', { 'aria-label': 'Vagonlar' }, geri, ileri);
  alan.append(yonler);
  const sinir = () => {
    geri.disabled = kaydir.scrollLeft < 2;
    ileri.disabled = kaydir.scrollLeft + kaydir.clientWidth >= kaydir.scrollWidth - 2;
  };
  kaydir.addEventListener('scroll', sinir, { passive: true });
  const boyut = new ResizeObserver(sinir);
  boyut.observe(kaydir);
  const devam = paketSorusu ?? yuk ?? ABC.find(x => !dokunulan.has(x.id));
  if ((onceki.length || yuk) && devam) tren.querySelector<HTMLElement>(`[data-harf="${devam.id}"]`)?.scrollIntoView({block:'nearest',inline:'center'});
  sinir();
  // 14 Aralık: bekleyen çocuğa el sıradaki dokunuşu gösterir (doğru yük, yükün vagonu ya da görünen ilk boş vagon)
  ipucuKur(()=>{
    if (!acik || kalkiyor || !alan.contains(kaydir)) return null;
    const aranan = hatirlaniyor ? yuk && `[data-soz="${yuk.soz}"]` : paketSorusu && `[data-yuk="${paketSorusu.id}"]`;
    const paket = aranan && yukler.querySelector(aranan);
    if (paket) return paket;
    const ekran = kaydir.getBoundingClientRect();
    const gorunen = (e: HTMLElement) => { const k=e.getBoundingClientRect(); return k.left>=ekran.left-2 && k.right<=ekran.right+2; };
    if (yuk && !yuklendi) return vagonuBul(yuk.id);
    const bos = ABC.filter(x=>!dokunulan.has(x.id)).map(x=>vagonuBul(x.id));
    return bos.find(gorunen) ?? (bos.some(e=>e.getBoundingClientRect().left>ekran.left) ? ileri : geri);
  },5000);
  function hedefiGoster(k: AbcHarf) {
    const hedef = vagonuBul(k.id);
    hedef.scrollIntoView({block:'nearest',inline:'center'});
    hedef.querySelector('.ing-tren-vagon')?.classList.add('ing-tren-hedef');
  }

  /**
   * Çocuğun doldurduğu vagonlar yükleriyle ilerler (14 Aralık 2026, Barış). Her yükten sonra tren olduğu yerde bir adım
   * yürür, yükler sallanır; üç yeni yükte bir o üç vagon lokomotifin ardında ekranı baştan sona geçer, Polly yükleri sayar.
   */
  const yeniYukler: string[] = [];
  let yuruyor = false;
  async function yurut(v: HTMLElement) {
    const uygun = () => acik && !kalkiyor && !yuruyor && !hatirlaniyor && !paketSorusu && dokunulan.size < ABC.length;
    if (!uygun()) return;
    if (yeniYukler.length < 3) {
      if (TEST_MODU || azHareket()) return;
      v.classList.add('ing-tren-sallan');
      tren.animate([{ transform: 'none' }, { transform: 'translateX(2.2cqw)', offset: .45 }, { transform: 'translateX(1.8cqw)', offset: .6 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' });
      await bekle(1200);
      v.classList.remove('ing-tren-sallan');
      return;
    }
    yuruyor = true;
    const giden = yeniYukler.splice(0).slice(-3).sort();
    iz('gezi ' + giden.join(' '));
    await gecir(giden, 5200, giden.map(id => sozKaydi(tasinan.get(id) ?? abcBul(id)!)));
    yuruyor = false;
  }
  const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Verilen vagonlar yükleriyle soldan girip sağdan çıkar; bu sırada duran tren ve peron görünmez (dokunulmaz). */
  async function gecir(idler: string[], ms: number, sozler: string[]) {
    const giden = h('div.ing-tren.ing-tren-gecen', { 'aria-hidden': 'true' }, ...idler.map(id => {
      const v = vagon(id), k = tasinan.get(id);
      const res = k && cizim(kucukYol(k.resim), 'ing-tren-yuk');
      if (k && res) {
        v.querySelector('.ing-tren-tabela')!.replaceChildren(yukHarfi(id));
        tabanaOturt(res, k.soz); v.append(res);
      }
      return v;
    }), lokomotif());
    alan.append(giden);
    alan.classList.add('ing-tren-geziyor');
    const en = alan.clientWidth, boy = giden.offsetWidth;
    if (!TEST_MODU) void efektCal('efekt/train');
    const yol = TEST_MODU ? bekle(50) : azHareket() ? bekle(1500) : giden.animate(
      [{ transform: `translateX(${-boy}px)` }, { transform: `translateX(${en}px)` }], { duration: ms, fill: 'forwards' }).finished.then(() => {}, () => {});
    const ses = sozler.length ? bekle(TEST_MODU ? 0 : 1300).then(() => soyle(...sozler)) : Promise.resolve(true);
    await Promise.all([yol, ses]);
    giden.remove();
    alan.classList.remove('ing-tren-geziyor');
  }

  async function yolaCik() {
    yukler.replaceChildren();
    if (hatirlaniyor && yuk) {
      // yarım kalan hatırlama sorusu ekranda takılmasın: yük vagonuna döner
      hatirlaniyor = false; hatirlandi = true;
      alan.classList.remove('ing-tren-hatirla');
      const v = vagonuBul(yuk.id).querySelector<HTMLElement>('.ing-tren-vagon')!;
      v.classList.remove('ing-tren-aranan');
      yukuKoy(v, yuk);
    }
    yonler.hidden = true; istasyon.hidden = true;
    await bekle(350);
    if (!(await soyle('en/g-tren-go'))) return;
    void hareket('polly', 'sevin');
    iz('yola cikti');
    // yirmi altı vagonun hepsi yükleriyle geçer
    await gecir(ABC.map(x => x.id), 11000, []);
    tren.style.visibility = 'hidden';
    if (!acik) return;
    if (git.yas === '5+') await eksikTurlari(); else bitir();
  }

  async function eksikTurlari() {
    // Yarıda çıkılırsa aynı boş vagon ve seçenekler geri gelir.
    if (!soruTohumu) { soruTohumu = 1 + Math.floor(Math.random() * 2147483646); kaydet(); }
    let sayi = soruTohumu;
    const turlar = trenEksikTurlari(3, () => {
      sayi = (sayi * 48271) % 2147483647;
      return sayi / 2147483647;
    });
    alan.replaceChildren();
    const kisa = h('div.ing-tren.ing-tren-kisa');
    const secimler = h('div.ing-tren-secimler.ing-abc-hat');
    alan.append(...(yolcular.istasyon ? [yolcular.istasyon] : []), h('div.ing-tren-kaydir', {}, kisa, h('div.ing-tren-yol')), yolcular.kadro, secimler);
    if (ray) (alan.querySelector('.ing-tren-yol') as HTMLElement).style.backgroundImage = `url("${ray}")`;
    for (const [no, t] of turlar.entries()) {
      if (no < bitenSoru) continue;
      sayac.textContent = `${no + 1} / ${turlar.length}`;
      // önceki turun seçenekleri soru sırasında kalmasın (ölü düğme olmasın)
      secimler.replaceChildren(); secimler.dataset.kilit = 'true';
      // Önce iki komşuyu dinleyebilir. Boş vagona dokunmak soruyu tekrarlar.
      kisa.replaceChildren(...t.dizi.map((x) => {
        const bos=x===t.eksik;
        const el=dugme('ing-tren-dugme',bos?'Eksik harfi tekrar dinle':x.toUpperCase()+' vagonu',()=>{
          if (!acik || secimler.dataset.kilit==='true') return;
          if (!bos) { void soyle('en/abc-ad-'+x); return; }
          if (hata || !konusmaDuyulur()) ipucu();
          void soyle(hata ? 'en/abc-ad-'+t.eksik : 'en/g-tren-missing');
        },vagon(x,bos));
        el.dataset.harf=x;
        return el;
      }), lokomotif());
      const bosVagon = kisa.querySelector<HTMLElement>(`[data-harf="${t.eksik}"]`)!;
      bosVagon.classList.add('ing-tren-eksik');
      function ipucu() {
        bosVagon.querySelector('.ing-tren-tabela')!.replaceChildren(h('b.ing-tren-iz',{},t.eksik.toUpperCase()));
      }
      if (hata>=2) ipucu();
      if (!(await soyle('en/g-tren-missing'))) return;
      iz('eksik ' + t.eksik);
      await new Promise<void>((coz) => {
        secimler.replaceChildren(...t.secenekler.map((x) => {
          const d = dugme('ing-tren-secim', `${x.toUpperCase()} harfi`, async () => {
            if (secimler.dataset.kilit === 'true') return;
            if (x !== t.eksik) {
              secimler.dataset.kilit = 'true'; yanlis(); salla(d);
              d.classList.add('ing-abc-dene');
              if (!(await yanitla('en/g-no', `en/abc-ad-${x}`))) return;
              if (hata>=2) ipucu();
              secimler.dataset.kilit = 'false';
              return;
            }
            secimler.dataset.kilit = 'true';
            ipucuKur(undefined);
            tik.yapis();
            bosVagon.replaceChildren(vagon(x));
            bosVagon.setAttribute('aria-label',x.toUpperCase()+' vagonu');
            bosVagon.classList.remove('ing-tren-eksik');
            kutla(bosVagon); yolcular.sevin();
            void hareket('polly', 'sevin');
            bitenSoru = no + 1; hata=0; kaydet();
            await yanitla('en/g-yes', `en/abc-ad-${x}`);
            secimler.replaceChildren();
            coz();
          }, cizim(kucukYol(`abc/harf-${x}`), 'ing-tren-secim-resim') ?? h('b', {}, x.toUpperCase()));
          d.dataset.harf = x;
          return oyuncak(d);
        }));
        secimler.dataset.kilit = 'false';
        ipucuKur(()=>secimler.querySelector(`[data-harf="${t.eksik}"]`),5000);
      });
      if (!acik) return;
      iz('dogru ' + t.eksik);
      kisa.classList.add('ing-tren-gidiyor');
      await bekle(TEST_MODU ? 50 : 1400);
      if (!acik) return;
      kisa.classList.remove('ing-tren-gidiyor');
    }
    bitir();
  }

  function bitir() {
    if (!acik) return;
    try { localStorage.removeItem(anahtar); } catch { /* geçici oturum */ }
    iz('bitti');
    geriDon.hidden = true;
    // tren istasyonda durur, son vagonlar yükleriyle görünür (ekran boş kalmaz)
    const kisa = h('div.ing-tren.ing-tren-kisa.ing-tren-varis', { 'aria-hidden': 'true' }, ...ABC.slice(-5).map((x) => { const v = vagon(x.id); yukuKoy(v, tasinan.get(x.id) ?? x); return v; }), lokomotif());
    const yol = h('div.ing-tren-yol');
    if (ray) yol.style.backgroundImage = `url("${ray}")`;
    const anaDugme = dugme('ing-ana-dugme od-genis od-pembe', 'Back to home', () => { tik.sec(); git.ana(); }, isaret('geri'), h('span', { lang: 'en-US' }, 'Home'));
    alan.replaceChildren(
      ...(yolcular.istasyon ? [yolcular.istasyon] : []),
      h('div.ing-tren-kaydir', {}, kisa, yol),
      yolcular.kadro,
      h('div.ing-tren-son', {}, h('h2', { lang: 'en-US' }, 'Choo choo! All aboard!'), anaDugme),
    );
    davetiKapat?.();
    davetiKapat = dokunDaveti(alan, () => [anaDugme], { ilk: 1200, ara: 2100, dursun: () => !acik });
    ipucuKur(() => anaDugme, 6000);
    void soyle('en/g-great-job');
  }

  void (async () => {
    if (yuk && !yuklendi) {
      istasyonuGoster(yuk);
      if (hata>=2) hedefiGoster(yuk);
      alan.classList.add('ing-tren-yukleme');
      serbest.hidden = false;
      const hedef = tren.querySelector<HTMLButtonElement>(`[data-harf="${yuk.id}"]`)!;
      yukuBirak = hedefeSurukle(istasyon, hedef, alan, t => {
        const r=istasyon.querySelector('img')!.getBoundingClientRect();
        surukleme=new DOMRect(r.left+t.x,r.top+t.y,r.width,r.height);
        hedef.click();
        surukleme=undefined;
      }, undefined, yukOlaylari.signal);
      await soyle(sozKaydi(yuk), sesKaydi(yuk), `en/abc-ad-${yuk.id}`);
      return;
    }
    if (dokunulan.size === ABC.length) {
      kalkiyor = true;
      if (git.yas === '5+' && soruTohumu) await eksikTurlari();
      else await yolaCik();
      return;
    }
    if (yuk && hatirlaniyor) { hatirlat(yuk); return; }
    if (paketSorusu) {
      istasyonuGoster(paketSorusu);
      await yukSec(paketSorusu,vagonuBul(paketSorusu.id).querySelector<HTMLElement>('.ing-tren-vagon')!);
      return;
    }
    if (yuk && yuklendi) { istasyonuGoster(yuk); await soyle(sesKaydi(yuk),sozKaydi(yuk)); return; }
    if (await soyle('tr/c-tren-giris') && !ilkDokunus) await soyle('en/g-tren-aboard');
  })();
  return () => { acik = false; davetiKapat?.(); yolcular.birak(); ipucuKur(undefined); yukuBirak?.(); yukOlaylari.abort(); sinirOlaylari.abort(); boyut.disconnect(); sus(); };
}
