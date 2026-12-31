import { arkaPlanDinle } from '../../../src/kabuk/yon';
import { cevir } from '../../../src/dil';
import { h, svg, sure, TEST_MODU } from '../../../src/ui/dom';
import { azHareket } from '../../../src/ui/hareket';
import { CIZIM, ISARET } from '../../../src/ui/ortak-dugme';
import elSimge from '../../../assets/ortak/dugme/el.webp?url';
import { AD, VAKA_HASTASI } from '../klinik/veri';
import { SERBEST } from '../serbest/veri';
import { efekt, konus, sesleriYukle, sus } from '../ses';
import { kenarUzat } from '../vaka/etki';
import type { Yas } from '../vaka/veri';
import { DIKEY_SORGU, hizaliOlcek, hizaUygula, otoSimge, simgeOlcegi, simgeYerlestir } from '../vaka-kit/yerlesim';
import { rafBoyu, rafMasasi, rafTurlari, RAFLAR, type Esya, type RafAdi } from './raf-veri';
import oda from '../../../assets/doktor/karne/raf-odasi.webp';
import perde from '../../../assets/doktor/karne/raf-perdesi.webp';
import './raf.css';

const resimler = import.meta.glob<string>([
  '../../../assets/doktor/vaka/{buyutec,bant-yildiz,sabun-0,damga}.webp',
  '../../../assets/doktor/dis/{firca,bardak-dolu,el-aynasi,kurabiye}.webp',
  '../../../assets/doktor/ates/{termometre,yelpaze-acik,kase,torba-kapali}.webp',
  '../../../assets/doktor/boya/{ayna,sunger,kova,sprey-sise}.webp',
  '../../../assets/doktor/hapsu/{atki,demlik,mendil-kutusu,papatya-kavanoz}.webp',
  '../../../assets/doktor/kanat/{tarak,sapka,tuy-egik,kraker-0}.webp',
  '../../../assets/doktor/karin/{kasik,fincan-3,sicak-torba,karin-steto}.webp',
  '../../../assets/doktor/kuzu/{dugme-goz,kurdele-fiyonk-0,yama-kalp,kuzu-firca}.webp',
  '../../../assets/doktor/bocek/{yaprak,bocek-otur-0,firca,pencere-dal-0}.webp',
  '../../../assets/doktor/cingirak/{cingirak-top,eldiven,cep-fermuar-0}.webp',
  '../../../assets/doktor/hickirik/{balon-mavi,kupa-dolu,tuy,nota-hik}.webp',
  '../../../assets/doktor/serbest/sb-*-{bekle-0,bekle-1,mutlu,merak,kalp}.webp',
], { eager: true, query: '?url', import: 'default' });
const resimAdresi = (id: string) => resimler['../../../assets/doktor/' + id + '.webp'];
const img = (src: string) => h('img', { src, alt:'', draggable:'false' });
const POZ = ['bekle-0','bekle-1','merak','mutlu','kalp'] as const;
type Poz = (typeof POZ)[number];
const SIRA = 1343;
const RAFTA = 552;
const MASADA = 1070;
type Evre = 'diz' | 'hazir' | 'yukle' | 'goster' | 'perde' | 'bul' | 'yerles' | 'kutla' | 'son' | 'hata';

export function rafOyunu(kok: HTMLElement, vaka: RafAdi, yas: Yas, kazandi: () => void, geri: () => void) {
  const hasta = VAKA_HASTASI[vaka];
  const anahtar = 'minkino-doktor-sira-v1-' + yas + '-' + vaka;
  let sonSira: unknown;
  try { sonSira = JSON.parse(localStorage.getItem(anahtar) ?? 'null'); } catch { /* Özel pencere */ }
  const panolar = rafTurlari(vaka, yas, Math.random, sonSira);
  const alan = h('section.kr-raf', { role: 'dialog', 'aria-label': cevir('Rafta ne eksik?', 'What is missing?') });
  const sahne = h('div.vk-sahne.kr-raf-sahne');
  const fon = img(oda);
  fon.className = 'vk-fon';
  const kapak = img(perde);
  const rulo = h('div.kr-rulo', {}, kapak);
  const arkadas = h('button.kr-arkadas', { type:'button', 'aria-label': AD[hasta], onclick: yardim });
  const nesneler = h('div.kr-nesneler');
  const yazi = h('div.kr-yazi', { role:'status' });
  const ilerleme = h('div.kr-ilerleme', { 'aria-hidden': 'true' }, ...panolar.map(() => svg(ISARET.yildiz + ISARET.yildizDolu)));
  const ipucu = h('button.kr-ipucu', { type:'button', 'aria-label':cevir('Tekrar göster', 'Show again'), onclick:yardim }, svg(CIZIM.goz));
  const tekrar = h('button.kr-tekrar', { type:'button', 'aria-label':cevir('Yeniden oyna', 'Play again'),
    onclick: () => { if (evre !== 'son' && evre !== 'hata') return; panolar.splice(0, panolar.length, ...rafTurlari(vaka,yas,Math.random,sonSira)); tur = 0; void hazirla(); },
  }, svg(CIZIM.yeniden));
  const don = h('button.kr-deftere', { type:'button', 'aria-label':cevir('Karneye dön', 'Back to the book'), onclick: geri }, svg(CIZIM.album));
  const kur = h('button.kr-kur.od-genis', { type:'button', onclick:dizimeGir }, h('img.kr-kur-simge', { src: elSimge, alt: '', draggable: 'false' }), h('span', {}, cevir('Rafımı kur', 'My shelf')));
  const duzelt = h('button.kr-ipucu.kr-duzelt', { type:'button', hidden:true, onclick:geriAl,
    'aria-label':cevir('Son eşyayı geri al','Undo last item') }, svg(CIZIM.geriAl));
  const onay = h('button.kr-ipucu.kr-onay', { type:'button', hidden:true, onclick:sirayiSor,
    'aria-label':cevir('Sıramı hatırlayayım','Remember my order') }, svg(CIZIM.onay));
  const sonuc = h('div.kr-raf-son', { hidden:true }, tekrar, kur, don);
  const pozlar = new Map(POZ.map(p => [p, img(resimAdresi('serbest/' + SERBEST.hasta[hasta][p]))]));
  const gorsel = new Map<Esya,HTMLImageElement>();
  const yuvalar = new Map<Esya, HTMLElement>();
  const secenekler = new Map<Esya, HTMLButtonElement>();
  const eksik = new Set<Esya>();
  const saatler = new Set<number>();
  let tur = 0, evre: Evre = 'yukle', acik = true, olcek = 1;
  let elde: { id: number; x: number; y: number; d: HTMLButtonElement } | undefined;
  let pozSaati = 0, uyariSaati = 0, gozSaati = 0;
  const durgun = azHareket();
  const dikey = matchMedia(DIKEY_SORGU);
  let arkada = false;
  const gizli = () => arkada || document.hidden || dikey.matches;
  // Çocuk önce kendi sırasını kurar. Onayladığında aynı eşyalar masada
  // karışır ve bu kez yalnız sıradaki boşluğun cevabı kabul edilir.
  const sira: Esya[] = [];
  const numaralar: HTMLElement[] = [];
  const adet = rafBoyu(yas);
  let kendi = false;
  const masaGenislik = (n: number) => n === 4 ? 278 : 375;
  const rafX = (i: number, n: number) => SIRA + (i - (n-1)/2)*Math.min(380,1100/n);
  function masayiKur() {
    for (const d of secenekler.values()) d.remove();
    secenekler.clear();
    const masa = rafMasasi(vaka,sira);
    masa.forEach((n,i) => yerlestir(n,i,masa.length,true));
  }
  function dizimeGir() {
    if (!acik || evre !== 'son' || gizli()) return;
    sus();
    iptal(uyariSaati);
    kendi = true;
    alan.dataset.kendi = 'evet';
    sira.length = numaralar.length = 0;
    yuvalar.clear();
    nesneler.replaceChildren();
    for (let i = 0; i < adet; i++) {
      const no = h('div.kr-numara', {'aria-hidden':'true'}, String(i+1));
      no.style.left = rafX(i,adet)+'px';
      numaralar.push(no);
      nesneler.append(no);
    }
    masayiKur();
    for (const d of secenekler.values()) d.hidden = false;
    poz('merak',900);
    sirayiBekle();
  }
  function sirayiBekle() {
    numaralar.forEach((d,i) => {
      d.hidden = i < sira.length;
      d.classList.toggle('kr-siradaki', i === sira.length);
    });
    if (sira.length === adet) {
      degis('hazir', cevir('Hazır mısın?', 'Ready?'));
      for (const d of secenekler.values()) d.hidden = true;
      poz('mutlu',900);
      onay.focus({preventScroll:true});
    } else degis('diz', sira.length ? cevir('Sırada hangisi?', 'Which one next?') : cevir('Rafını kur', 'Fill your shelf'));
  }
  function geriAl() {
    if (!acik || gizli() || elde || (evre !== 'diz' && evre !== 'hazir')) return;
    const n = sira.pop();
    if (!n) return;
    yuvalar.get(n)?.remove();
    yuvalar.delete(n);
    for (const [a,d] of secenekler) d.hidden = sira.includes(a);
    efekt('e-tik',.5);
    sirayiBekle();
  }
  function sirayiSor() {
    if (!acik || gizli() || evre !== 'hazir') return;
    masayiKur();
    for (const n of sira) eksik.add(n);
    goster();
  }
  function sirayiHatirlat() {
    const hedef = eksik.values().next().value;
    if (!hedef) return;
    yuvalar.get(hedef)!.classList.add('kr-golge');
    secenekler.get(hedef)!.classList.add('kr-secim-ipucu');
  }
  function siradakiYer() {
    for (const [n,d] of yuvalar) d.classList.toggle('kr-siradaki', n === eksik.values().next().value);
    if (yas === '2-3') sirayiHatirlat();
  }
  function duzeniKaydet() {
    sonSira = sira.map(n=>n.id);
    try { localStorage.setItem(anahtar,JSON.stringify(sonSira)); } catch { /* Bu oturumda hatırla. */ }
  }

  function sonra(fn: () => void, ms: number, gercek = false) {
    const saat = window.setTimeout(() => { saatler.delete(saat); if (acik) fn(); }, gercek ? ms : sure(ms));
    saatler.add(saat);
    return saat;
  }
  function iptal(saat: number) { window.clearTimeout(saat); saatler.delete(saat); }
  function boyut() {
    const o = hizaliOlcek(kok.clientWidth, kok.clientHeight);
    olcek = o.s;
    // Tablette boş payı duvar ve masa arasında böl. Hasta ve dolap birlikte kalır.
    const inis = o.ustPay * .5;
    hizaUygula(sahne, { ...o, ust:o.ust / 2, ustPay:inis, altPay:inis });
    alan.style.setProperty('--raf-pay', Math.min(145,inis*.52) + 'px');
  }
  function poz(p: Poz, bekle = 0) {
    iptal(pozSaati);
    for (const [ad, im] of pozlar) im.hidden = ad !== p;
    if (bekle) pozSaati = sonra(() => poz('bekle-0'), bekle, true);
  }
  function kirp() {
    if (!gizli() && !durgun && !pozlar.get('bekle-0')!.hidden) poz('bekle-1',145);
    gozSaati = sonra(kirp, 3000 + Math.random()*1900, true);
  }
  function degis(e: Evre, metin?: string) {
    alan.dataset.evre = evre = e;
    alan.dataset.tur = String(tur);
    ipucu.hidden = e !== 'bul';
    arkadas.disabled = e !== 'bul';
    sonuc.hidden = e !== 'son';
    kur.hidden = e === 'hata';
    duzelt.hidden = !(e === 'hazir' || (e === 'diz' && sira.length));
    onay.hidden = e !== 'hazir';
    if (metin) yazi.textContent = metin;
    for (const d of secenekler.values()) d.disabled = e !== 'bul' && e !== 'diz';
    Array.from(ilerleme.children).forEach((y,i) => y.classList.toggle('dolu', kendi || i < tur || (i === tur && (e === 'kutla' || e === 'son'))));
  }
  function anim(e: HTMLElement, kareler: Keyframe[], ms: number) {
    if (durgun) return Promise.resolve();
    return e.animate(kareler, { duration:sure(ms), easing:'ease-in-out' }).finished.catch(() => undefined);
  }
  // Şeffaf tuval boyundan bağımsız yerleşim. Her eşyanın gerçek alt çizgisi rafa oturur.
  function yerlestir(n: Esya, i: number, sayi: number, masa: boolean) {
    const boy = masa ? 274 : Math.min(268, 1060/sayi);
    const x = masa ? SIRA + (i-(sayi-1)/2) * masaGenislik(sayi) : rafX(i,sayi);
    const y = masa ? MASADA : RAFTA;
    const a = gorsel.get(n)!.cloneNode() as HTMLImageElement;
    const d = masa ? h('button.kr-parca.kr-aday', { type:'button','aria-label':cevir(n.tr,n.en) }) : h('div.kr-parca.kr-yuva');
    d.dataset.esya = n.id;
    const b = { g:boy, y:boy };
    const hedef = { g:boy*.92, y:boy*.92 };
    const s = otoSimge(gorsel.get(n));
    if (s) {
      const duz = { ...s, aci:0 };
      simgeYerlestir(a, duz, b, hedef);
      a.style.top = parseFloat(a.style.top) + (boy - (s.dolu[3] - s.dolu[1]) * simgeOlcegi(duz,hedef)) / 2 + 'px';
    }
    Object.assign(d.style, { width: boy+'px', height:boy+'px', left:(x-boy/2)+'px', top:(y-boy)+'px' });
    d.append(a);
    if (d instanceof HTMLButtonElement) {
      secenekler.set(n,d);
      d.hidden = true;
      dokun(d,n);
    } else yuvalar.set(n,d);
    nesneler.append(d);
  }
  function birak() {
    if (!elde) return;
    const {d,id} = elde;
    elde = undefined;
    if (d.hasPointerCapture(id)) d.releasePointerCapture(id);
    d.classList.remove('kr-elde');
    d.style.translate = '';
  }
  function dokun(d: HTMLButtonElement, n: Esya) {
    // Seçimi pointerup tamamlar. Özellikle hareket azaltıldığında eşyanın
    // yerinde beliren sonuç düğmesine aynı dokunuşla bir click daha gitmesin.
    d.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault(); }, {passive:false});
    d.addEventListener('pointerdown', e => {
      if (!e.isPrimary || gizli() || elde || (evre !== 'bul' && evre !== 'diz') || e.button !== 0 || !acik) return;
      elde = {id:e.pointerId, x:e.clientX, y:e.clientY, d};
      try { d.setPointerCapture(e.pointerId); } catch { /* İptal ve çıkışta elde tutulanı bırak. */ }
      d.classList.add('kr-elde');
    });
    d.addEventListener('pointermove', e => {
      if (!elde || e.pointerId !== elde.id) return;
      d.style.translate = (e.clientX-elde.x)/olcek + 'px ' + (e.clientY-elde.y)/olcek + 'px';
    });
    for (const tip of ['pointercancel','lostpointercapture'] as const) {
      d.addEventListener(tip, e => { if (elde?.id === e.pointerId) birak(); });
    }
    d.addEventListener('pointerup', e => {
      if (!elde || e.pointerId !== elde.id) return;
      const x = (e.clientX-elde.x)/olcek, y = (e.clientY-elde.y)/olcek;
      const surukle = Math.hypot(x,y)*olcek > 14;
      birak();
      if (surukle) {
        const r = sahne.getBoundingClientRect();
        const a = (e.clientX-r.left)/olcek, b = (e.clientY-r.top)/olcek;
        // Geri bırakma bir hata sayılmaz. Rafta iki boş yer varsa her birinin kendi yeri korunur.
        if (a < 710 || a > 1990 || b < 110 || b > 676) return;
        const hedef = yuvalar.get(n);
        if (hedef && eksik.has(n) && Math.abs(a - hedef.offsetLeft - hedef.offsetWidth/2) > (eksik.size > 1 ? 145 : 350)) {
          yardim();
          return;
        }
      }
      void sec(n,d,x,y);
    });
    d.addEventListener('click', e => { if (e.detail === 0) void sec(n,d,0,0); });
  }
  function yardim() {
    if (!acik || gizli() || evre !== 'bul' || elde) return;
    poz('merak',1100);
    if (kendi) sirayiHatirlat();
    else for (const n of eksik) yuvalar.get(n)!.classList.add('kr-golge');
    efekt('e-tik',.6);
  }
  function yildizUcur(hedef: HTMLElement) {
    if (durgun || gizli()) return;
    const yildiz = ilerleme.children[tur] as HTMLElement;
    const x = hedef.offsetLeft + hedef.offsetWidth/2 - ilerleme.offsetLeft - yildiz.offsetLeft + ilerleme.offsetWidth/2 - yildiz.offsetWidth/2;
    const y = RAFTA - hedef.offsetHeight/2 - ilerleme.offsetTop - yildiz.offsetHeight/2;
    void anim(yildiz, [
      { translate: x+'px '+y+'px', rotate:'-30deg', scale:.55 },
      { translate: (x*.55)+'px '+(y*.32)+'px', rotate:'12deg', scale:1.18, offset:.62 },
      { translate:'0 0', rotate:'0deg', scale:1 },
    ],640);
  }
  async function sec(n: Esya, d: HTMLButtonElement, x: number, y: number) {
    if (!acik || gizli() || elde || (evre !== 'bul' && evre !== 'diz') || d.hidden) return;
    const kuruyor = evre === 'diz';
    iptal(uyariSaati);
    degis('yerles');
    const bas = { transform:'translate(' + x + 'px,' + y + 'px)' };
    if (kuruyor) {
      yerlestir(n, sira.length, adet, false);
      yuvalar.get(n)!.hidden = true;
    } else if (!eksik.has(n) || (kendi && n !== eksik.values().next().value)) {
      poz('merak',1300);
      void konus('kr-bir-daha');
      efekt('e-pof',.48);
      await anim(d,[bas,{transform:'translateY(-38px)'},{transform:'none'}],380);
      if (!acik) return;
      degis('bul');
      yardim();
      return;
    }
    const hedef = yuvalar.get(n)!;
    const dx = hedef.offsetLeft - d.offsetLeft + (hedef.offsetWidth - d.offsetWidth)/2;
    const dy = RAFTA - d.offsetTop - d.offsetHeight;
    d.classList.remove('kr-secim-ipucu');
    d.classList.add('kr-elde');
    efekt('e-cin',.55,kendi ? .85 + .12 * (kuruyor ? sira.length : sira.indexOf(n)) : 1.1);
    await anim(d, [bas, {transform:'translate('+(dx+x)/2+'px,'+((dy+y)/2-78)+'px)'},
      {transform:'translate('+dx+'px,'+dy+'px)'}], 470);
    if (!acik) return;
    d.hidden = true;
    d.classList.remove('kr-elde');
    if (kuruyor) {
      hedef.hidden = false;
      sira.push(n);
      sirayiBekle();
      return;
    }
    hedef.classList.remove('kr-bos','kr-golge','kr-siradaki');
    eksik.delete(n);
    poz('mutlu',980);
    if (eksik.size) {
      if (kendi) siradakiYer();
      degis('bul', kendi ? cevir('Sırada hangisi?', 'Which one next?') : cevir('Bir tane daha!', 'One more!'));
      uyariSaati = sonra(yardim,6500,true);
      return;
    }
    const son = tur === panolar.length - 1;
    degis('kutla',cevir('Buldun!', 'You found it!'));
    for (const [a,k] of secenekler) if (n !== a) k.hidden = true;
    yildizUcur(hedef);
    if (!gizli()) void konus(son ? 'kr-harika' : 'kr-buldun');
    if (son) {
      poz('mutlu');
      if (kendi) duzeniKaydet();
      else kazandi();
      degis('son', kendi ? cevir('Sıranı hatırladın!', 'You remembered!') : cevir('Hepsi yerinde!', 'All back in place!'));
      tekrar.focus({preventScroll:true});
    } else sonra(() => { tur++; basla(); }, 1500);
  }

  let tanitim = 0, gosterim = 0;
  function basla() {
    kendi = false;
    delete alan.dataset.kendi;
    const p = panolar[tur];
    yuvalar.clear();
    secenekler.clear();
    nesneler.replaceChildren();
    eksik.clear();
    for (const o of p.kayip) eksik.add(o);
    p.raf.forEach((n,i) => yerlestir(n,i,p.raf.length,false));
    p.masa.forEach((n,i) => yerlestir(n,i,p.masa.length,true));
    goster();
  }
  function goster() {
    iptal(tanitim);
    const no = ++gosterim;
    kapak.style.translate = '0 -102%';
    for (const d of yuvalar.values()) d.classList.remove('kr-bos','kr-golge','kr-siradaki');
    degis('goster', kendi ? cevir('Sırana iyi bak!', 'Watch your order!') : cevir('İyi bak!', 'Look closely!'));
    poz('bekle-0');
    if (gizli()) return;
    void konus('kr-bak');
    [...yuvalar.values()].forEach((d,i) => {
      sonra(() => {
        if (no !== gosterim || evre !== 'goster' || gizli()) return;
        if (kendi) {
          d.classList.add('kr-siradaki');
          efekt('e-cin', .5, .85 + .12*i);
          sonra(() => { if (no === gosterim) d.classList.remove('kr-siradaki'); }, 590);
        }
        void anim(d,[{translate:'0 0'},{translate:'0 -28px'},{translate:'0 0'}],410);
      }, kendi ? 850 + 670*i : 320*i);
    });
    tanitim = sonra(() => void sakla(no), kendi ? 1800 + yuvalar.size*670 : 2400 + yuvalar.size * 270);
  }
  async function sakla(no: number) {
    if (!acik || evre !== 'goster' || gizli()) return;
    degis('perde');
    poz('merak', 1600);
    kapak.style.translate = '0 0';
    if (!durgun) await anim(kapak, [{translate:'0 -102%'},{translate:'0 0'}], 470);
    if (!acik || no !== gosterim) return;
    for (const n of eksik) {
      const d = yuvalar.get(n)!;
      d.classList.add('kr-bos');
      if (yas === '2-3') d.classList.add('kr-golge');
    }
    if (!gizli()) efekt('e-tik', .65);
    sonra(async () => {
      if (no !== gosterim) return;
      kapak.style.translate = '0 -102%';
      await anim(kapak, [{translate:'0 0'},{translate:'0 -102%'}],420);
      if (!acik || no !== gosterim) return;
      for (const d of secenekler.values()) {
        d.hidden = false;
        void anim(d,[{translate:'0 110px',opacity:0},{translate:'0 0',opacity:1}],310);
      }
      if (kendi) siradakiYer();
      degis('bul', kendi ? cevir('Önce hangisi?', 'Which comes first?') : eksik.size === 1 ? cevir('Rafta ne eksik?', 'What is missing?') : cevir('İki eşyayı bul!', 'Find two objects!'));
      if (!kendi && !gizli()) void konus(eksik.size === 1 ? 'kr-eksik' : 'kr-iki');
      uyariSaati = sonra(yardim, yas === '2-3' ? 4500 : 7900, true);
    }, 430);
  }
  async function hazirla() {
    degis('yukle', cevir('Birazdan…', 'One moment…'));
    poz('bekle-0');
    nesneler.replaceChildren();
    const cizimler = new Set([...RAFLAR[vaka], ...panolar.flatMap(t => [...t.raf, ...t.masa])]);
    gorsel.clear();
    for (const n of cizimler) gorsel.set(n,img(resimAdresi(n.id)));
    try {
      await Promise.all([fon, kapak, ...gorsel.values(), ...pozlar.values()].map(r => r.decode()));
    } catch {
      if (!acik) return;
      degis('hata',cevir('Yeniden dene', 'Try again'));
      sonuc.hidden = false;
      return;
    }
    if (!acik) return;
    if (!sahne.querySelector('.vk-tasma')) kenarUzat(sahne, [[fon,{sol:0,ust:0,g:2048,y:1152}]]);
    basla();
  }
  function gorunurluk() {
    if (gizli()) {
      birak();
      sus();
      iptal(tanitim);
      if (evre === 'perde' || evre === 'goster') {
        gosterim++;
        kapak.getAnimations().forEach(a => a.cancel());
        degis('goster');
      }
    }
    else if (evre === 'goster') goster();
    else if (evre === 'bul') yardim();
  }
  sus();
  arkadas.append(...pozlar.values());
  sahne.append(fon, arkadas, nesneler, rulo, ilerleme, yazi, ipucu, duzelt, onay, sonuc);
  alan.append(sahne);
  kok.append(alan);
  boyut();
  const birakArka = arkaPlanDinle(deger => { arkada = deger; gorunurluk(); });
  window.addEventListener('resize', boyut);
  document.addEventListener('visibilitychange', gorunurluk);
  dikey.addEventListener('change', gorunurluk);
  void sesleriYukle(['kr-bak','kr-eksik','kr-iki','kr-bir-daha','kr-buldun','kr-harika','e-cin','e-pof','e-tik']);
  void hazirla();
  if (!TEST_MODU && !durgun) kirp();
  return () => {
    acik = false;
    birakArka();
    sus();
    birak();
    iptal(gozSaati);
    for (const s of saatler) window.clearTimeout(s);
    sahne.getAnimations({subtree:true}).forEach(a => a.cancel());
    document.removeEventListener('visibilitychange', gorunurluk);
    dikey.removeEventListener('change', gorunurluk);
    window.removeEventListener('resize', boyut);
    alan.remove();
  };
}
