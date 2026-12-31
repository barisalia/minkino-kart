import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import type dersler from './harfler.json';
import { oyunSesi } from './oyun-sesi';
import { cerenKaydiVar, cerenSustur } from './konusma-dersi';
import { heceKaydi } from './sozcuk-kaynagi';
import { kelimeResmi } from './kelime-resmi';
import { ISARET } from '../../src/ui/ortak-dugme';
import { bosBekleyici } from './bos-bekle';
import { gunlukYanlis } from './gunluk';
import { An, canlanmaCizimi, canlanmaKareleri, isikSac, kabaGore } from './canlanma';
import { oltaAcik, oltaCizimi } from './h14-cizimler';
import { resmiCanlandir } from './kesfet-canlanma';
import { bitisKutla, cerenSevinsin } from './cila';
import { efektKareleri, sozcukKareleri } from './a1-kareler';
import { tamDers } from './yas-grubu';
import { golEkleri, karistir, yerDegistir } from './miknatis-ikinci';
import './miknatis.css';
import './miknatis-olta.css';

type Ders = typeof dersler[number];
type Oku = (id:string, bitti?:()=>void, oynarken?:(saniye:number)=>void) => void;

function nesne<K extends keyof HTMLElementTagNameMap>(tur: K, sinif: string, metin = '') {
  const oge = document.createElement(tur);
  oge.className = sinif;
  oge.textContent = metin;
  return oge;
}

function oltaAnlatildi() {
  try { if (sessionStorage.getItem('minkino-olta-anlatildi')) return true; sessionStorage.setItem('minkino-olta-anlatildi', '1'); } catch { /* depolama kapalı */ }
  return false;
}

/**
 * ikinci: yeni turun sözcüğü (miknatis-ikinci.ts; harf Mıknatıslar'ı bir kez bitirince). Harf harf kurulur; Ceren'in
 * kayıtları mik-hedef-2-<harf>, mik-birlesti-2-<harf>.
 */
export function miknatisKur(container: HTMLElement, ders: Ders, play: Oku, next: () => void, sonDugme='Haritaya dön', ikinci?: string): () => void {
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sozcuk = ikinci ?? ders.word, sesEki = ikinci ? '2-' : '';
  const heceli = !ikinci && (ders.word.match(/[aeıioöuü]/g) ?? []).length > 1;
  const parcalar = heceli ? ders.units : [...sozcuk];
  const kayitAnahtari = 'minkino-miknatis-' + ders.id;
  function parcaSesi(parca: string) {
    const kod = [...parca].map(h => h.codePointAt(0)!.toString(16)).join('-');
    if (heceli && (parca === 'ör' || parca === 'dek')) return 'tren-parca-' + kod;
    const kendi = 'mik-parca-' + kod;
    // Kendi kaydı olmayan hece (yıl, dız, ro, bot…) Hece Panosu'nun kaydıyla okunur.
    return heceli && !cerenKaydiVar(kendi) ? heceKaydi(parca) ?? kendi : kendi;
  }
  const ekran = nesne('section', 'mik-ders');
  // Paket Harf-H14 (h14-cizimler.ts): çizimler gelince Mıknatıslı Olta. Parçalar gölette yüzen balıkların üstündedir;
  // doğru balığa dokununca olta iner, balığı tutar, parça yerine uçar. Ders, sesler ve kayıt aynı; yalnız görünüş ve an.
  const olta = oltaAcik();
  const ileri = tamDers && olta;
  if (ileri) ekran.classList.add('mik-secim');
  if (olta) ekran.classList.add('mik-olta', ...(heceli ? ['mik-hece'] : []));
  const resimOge = (sinif: string, src: string) => { const r = nesne('img', sinif) as HTMLImageElement; r.src = src; r.alt = ''; r.draggable = false; r.setAttribute('aria-hidden', 'true'); return r; };
  const baslik = nesne('h1', 'mik-baslik', 'Mıknatısları birleştir');
  const ornek = nesne('div', 'mik-ornek');
  const tekrar = nesne('button', 'mik-sozcuk', sozcuk);
  tekrar.type = 'button';
  tekrar.setAttribute('aria-label', sozcuk + ' kelimesini ve ne yapacağını dinle');
  const simge = nesne('span','mik-ses');
  simge.setAttribute('aria-hidden','true');
  simge.innerHTML=ISARET.dinle;
  tekrar.prepend(simge);
  const cizim = kelimeResmi(sozcuk);
  if (cizim) {
    const kucukResim = document.createElement('img');
    kucukResim.className = 'mik-ipucu-resim';
    kucukResim.src = cizim;
    kucukResim.alt = '';
    kucukResim.draggable = false;
    tekrar.prepend(kucukResim);
  }
  ornek.append(tekrar);
  const levha = nesne('div', 'mik-levha');
  levha.setAttribute('role', 'group');
  levha.setAttribute('aria-label', 'Mıknatıs yerleri');
  const yuvalar = parcalar.map((parca, i) => {
    const yuva = nesne('div', 'mik-yuva', parca);
    yuva.dataset.yuva = String(i);
    yuva.setAttribute('aria-label', (i + 1) + '. yer: ' + parca);
    return yuva;
  });
  const kelime = nesne('strong', 'mik-kelime', sozcuk);
  kelime.hidden = true;
  const odul = nesne('div', 'mik-odul');
  odul.hidden = true;
  odul.setAttribute('aria-hidden', 'true');
  if (cizim) odul.innerHTML = '<img src="' + cizim + '" alt="" draggable="false">';
  levha.append(...yuvalar, odul, kelime);
  const tepsi = nesne('div', 'mik-tepsi');
  const oltaResmi = olta ? resimOge('mik-olta-resmi', oltaCizimi('olta')) : undefined;
  const durum = nesne('p', 'mik-yon');
  durum.setAttribute('role', 'status');
  const bitir = nesne('button', 'mik-bitir od-genis', sonDugme);
  bitir.type = 'button';
  bitir.hidden = true;
  ekran.append(baslik, ornek, levha, tepsi, durum, bitir);
  if (oltaResmi) { ekran.prepend(resimOge('mik-gol-resmi', oltaCizimi('gol'))); ekran.append(oltaResmi); }
  container.replaceChildren(ekran);

  let sira = 0;
  let yanlisSayisi=0;
  let kapali = false;
  let gecildi = false;
  const ucuslar = new Set<HTMLElement>();
  const hareketler = new Set<Animation>();
  const an = new An();
  // Kenetlenme anı (H7): parça yerine oturunca, bir önceki parçayla birleştiği yerde mıknatıs kıvılcımı çakar.
  // Astra'nın kıvılcım kareleri (miknatis/kivilcim-0…2) gelene kadar küçük ışıklar saçılır.
  function kenetlen(yuva: HTMLElement, i: number) {
    if (sakin || kapali) return;
    const r = kabaGore(levha, yuva);
    isikSac(an, levha, i ? r.x - 2 : r.cx, r.cy, { uzaklik: r.h * .62, boy: r.h * .34,
      kareler: canlanmaKareleri('miknatis/kivilcim', 3), sure: 480 });
    an.hareket(yuva, [{ transform: 'scale(1)' }, { transform: 'scale(1.1,.92)', offset: .35 }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
  }
  // Birleşme anı (H7): sözcük tamamlanınca harflerin etrafında ışık halkası açılır, ışıklar saçılır.
  function birlesmeHalkasi() {
    if (sakin || kapali) return;
    // Halka: varsa kendi çizimi, yoksa Keşfet'in çizilmiş ses halkası. Levhanın içinde, sözcüğün arkasında açılır.
    const r = kabaGore(levha, kelime), cizim = canlanmaCizimi('miknatis/birlesme-halkasi') ?? efektKareleri('dalga')?.[1];
    if (cizim) {
      const w = Math.min(Math.max(r.w * 1.7, r.h * 3.2), levha.clientWidth), h = Math.min(w, levha.clientHeight);
      const halka = an.ekle(levha, document.createElement('img'));
      halka.className = 'mik-halka'; halka.setAttribute('aria-hidden', 'true'); halka.src = cizim; halka.alt = ''; halka.draggable = false;
      Object.assign(halka.style, { left: r.cx - w / 2 + 'px', top: r.cy - h / 2 + 'px', width: w + 'px', height: h + 'px' });
      an.hareket(halka, [{ transform: 'scale(.45)', opacity: 0 }, { transform: 'scale(.95)', opacity: 1, offset: .3 },
        { transform: 'scale(1)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 0 }],
        { duration: 1100, easing: 'ease-out', fill: 'forwards' }).finished.then(() => an.kaldir(halka), () => {});
    }
    isikSac(an, levha, r.cx, r.cy, { uzaklik: r.w * .78, boy: r.h * .36 });
    an.sonra(170, () => oyunSesi('parilti'));
  }
  /** Olta balığın üstüne iner. Tutarsa balık oltayla kalkar; tutmazsa (yanlış balık) balık silkinip suya kaçar. */
  function oltaIndir(balik: HTMLElement, tutar: boolean) {
    if (!oltaResmi || kapali) return;
    const e = ekran.getBoundingClientRect(), b = balik.getBoundingClientRect(), o = oltaResmi.getBoundingClientRect();
    // olta resmi 400 × 700; mıknatıs ucunun ortası (200, 640)
    const x = b.left + b.width * (balik.style.getPropertyValue('--yuz-yon') === '-1' ? .57 : .43) - e.left - o.width * .5, y = b.top + b.height * .24 - e.top - o.height * (640 / 700);
    oltaResmi.getAnimations().forEach(a => a.cancel());
    oltaResmi.style.left = x + 'px';
    if (sakin) return;
    const ust = -o.height;
    const h = oltaResmi.animate([
      { transform: 'translateY(' + ust + 'px)', opacity: 0 },
      { transform: 'translateY(' + y + 'px)', opacity: 1, offset: .38 },
      { transform: 'translateY(' + y + 'px)', opacity: 1, offset: .5 },
      { transform: 'translateY(' + (tutar ? ust * .35 : y - 30) + 'px)', opacity: tutar ? 1 : .9, offset: .8 },
      { transform: 'translateY(' + ust + 'px)', opacity: 0 }
    ], { duration: tutar ? 900 : 760, easing: 'ease-in-out' });
    hareketler.add(h);
    void h.finished.then(() => hareketler.delete(h), () => hareketler.delete(h));
    if (tutar) {
      balik.classList.add('mik-tutuldu');
      const t = tepsi.getBoundingClientRect();
      an.sonra(330, () => sicrat(b.left + b.width / 2 - t.left, b.top + b.height * .72 - t.top));
    }
  }
  /** Suyun bir noktasında iki karelik sıçrama. */
  function sicrat(x: number, y: number) {
    if (sakin || kapali) return;
    const s = an.ekle(tepsi, resimOge('mik-sicrama', oltaCizimi('sicrama-0'))) as HTMLImageElement;
    Object.assign(s.style, { left: x + 'px', top: y + 'px' });
    an.sonra(130, () => { s.src = oltaCizimi('sicrama-1'); });
    an.sonra(420, () => { s.src = oltaCizimi('sicrama-0'); });
    an.sonra(560, () => an.kaldir(s));
  }
  /** Sözcük kurulunca gölde su sıçrar ve resim sudan çıkar, kendi hareketiyle canlanır. */
  function suSicrat() {
    if (!olta || kapali) return;
    sicrat(tepsi.clientWidth / 2, tepsi.clientHeight * .86);
    // sözcüğün resmi sudan yükselir ve gölün üstünde kalır (levhadaki küçük ödül resmi yerine)
    if (cizim) { const r = an.ekle(tepsi, resimOge('mik-gol-odul', cizim)); r.getBoundingClientRect(); r.classList.add('mik-cikti'); an.sonra(950, () => resmiCanlandir(r, sozcuk, true, ikinci ? undefined : sozcukKareleri(ders.id))); }
  }
  let zaman = 0;
  let hayalet: HTMLElement | undefined;
  let aktifParmak: number | undefined;
  let tutusuBirak:(()=>void)|undefined;
  const durdurucu = new AbortController();
  const iptal = {signal: durdurucu.signal};
  const vazgec=()=>tutusuBirak?.();
  window.addEventListener('resize',vazgec,iptal);
  document.addEventListener('pointerdown',e=>{if(!e.isPrimary)vazgec();},{...iptal,capture:true});
  const serbest = () => !tepsi.inert && !kapali && sira < parcalar.length;
  // Çocuk bir süre hiçbir parçaya dokunmazsa Ceren sıradakini yeniden söyler; ikincisinde doğru taş ışır.
  const bos = bosBekleyici(() => {
    if (!serbest() || aktifParmak !== undefined) return;
    sesiKes();
    play(sira ? parcaSesi(parcalar[sira]) : 'mik-hedef-' + sesEki + ders.id, bosKur);
  }, undefined, () => {
    // 5 sn sessizlik: sıradaki taş zıplayarak kendini gösterir.
    if (!serbest() || aktifParmak !== undefined) return;
    ipucuGoster();
    const tas = dugmeler.find(t => !t.disabled && t.dataset.parca === parcalar[sira]);
    if (tas) return { nereden: tas, nereye: yuvalar[sira] };
  });
  function ipucuGoster() {
    for (const tas of dugmeler) {
      const bu = !tas.disabled && tas.dataset.parca === parcalar[sira];
      tas.classList.toggle('mik-ipucu', bu);
      if (bu && !sakin) an.hareket(tas, [{ translate: '0 0' }, { translate: '0 -14px', offset: .3 }, { translate: '0 0', offset: .5 }, { translate: '0 -9px', offset: .72 }, { translate: '0 0' }], { duration: 900, easing: 'ease-in-out' });
    }
  }
  // İşin nedeni görünür: resmin rengi kaçmıştır, her doğru parçayla biraz geri gelir, sözcük bitince tam renklenir.
  function rengiGetir() { ekran.style.setProperty('--mik-renk-orani', (sira / parcalar.length).toFixed(3)); }
  const bosKur = () => { if (serbest() && aktifParmak === undefined) bos.kur(); };
  const bekleyenSesler:{ses:string;yuva:HTMLElement}[]=[];
  let sesSirasi=0, parcaOkunuyor=false;
  function sesiKes(){
    sesSirasi++;bekleyenSesler.length=0;parcaOkunuyor=false;
    for(const yuva of yuvalar)yuva.classList.remove('mik-duyulan');
    cerenSustur();
  }
  function parcayiDinlet(ses:string,yuva:HTMLElement){
    bekleyenSesler.push({ses,yuva});
    if(parcaOkunuyor)return;
    parcaOkunuyor=true;
    const bu=sesSirasi;
    function siradaki(){
      if(kapali||bu!==sesSirasi)return;
      const parca=bekleyenSesler.shift();
      if(parca){
        let basladi=false;
        play(parca.ses,()=>{
          if(kapali||bu!==sesSirasi)return;
          parca.yuva.classList.remove('mik-duyulan');
          siradaki();
        },()=>{
          if(basladi||kapali||bu!==sesSirasi)return;
          basladi=true;parca.yuva.classList.add('mik-duyulan');
        });
        return;
      }
      parcaOkunuyor=false;
      if(sira===parcalar.length)tamamla();
      else bosKur();
    }
    siradaki();
  }

  function yuvayiGoster() {
    rengiGetir();
    yuvalar.forEach((y, i) => {
      y.classList.toggle('mik-sirada', i === sira);
      if (i === sira) y.setAttribute('aria-current', 'step');
      else y.removeAttribute('aria-current');
    });
  }

  function ilerle() {
    if (kapali || gecildi || kelime.hidden) return;
    gecildi = true;
    dersKaydiniYaz(kayitAnahtari,null);
    next();
  }

  function tamamla() {
    if (kapali) return;
    levha.classList.add('mik-birlesik');
    // Ceren sevinir (cila mıknatıs sesinde Ceren'i atlar: her taşta değil, sözcük bitince), levhada kutlama.
    cerenSevinsin();
    if (!sakin) window.setTimeout(() => { if (!kapali) bitisKutla(levha); }, 520);
    durum.textContent = '';
    zaman = window.setTimeout(() => {
      kelime.hidden = false;
      if (!sakin) {
        let karakter = 0;
        for (const [i, yuva] of yuvalar.entries()) {
          const hedef = document.createRange();
          hedef.setStart(kelime.firstChild!, karakter);
          karakter += parcalar[i].length;
          hedef.setEnd(kelime.firstChild!, karakter);
          const harf = hedef.getBoundingClientRect(), kutu = yuva.getBoundingClientRect();
          const dx = harf.x + harf.width / 2 - (kutu.x + kutu.width / 2);
          const hareket = yuva.animate([
            {transform:'translateX(0) scale(1)',opacity:1},
            {transform:'translateX(' + dx + 'px) scale(.72)',opacity:0}
          ],{duration:250,easing:'ease-in',fill:'forwards'});
          hareketler.add(hareket);
        }
      }
      levha.classList.add('mik-okundu');
      // Sonuç çocuğun uğraştığı resmin kendisidir (14 Aralık: ayrı küçük ödül resmi levhanın üstünde kesiliyordu): rengi
      // gelen resim yerinde büyür ve kendi hareketiyle canlanır.
      if (olta) { odul.hidden = !cizim; ornek.style.visibility = 'hidden'; }
      else {
        const resim = ekran.querySelector<HTMLElement>('.mik-ipucu-resim');
        resmiCanlandir(resim, sozcuk, true, (ikinci ? undefined : sozcukKareleri(ders.id)));
        if (resim && !sakin) { const r = kabaGore(ornek, resim); isikSac(an, ornek, r.cx, r.cy, { uzaklik: r.w * .7, boy: Math.max(22, r.h * .2) }); }
      }
      oyunSesi('birles');
      birlesmeHalkasi();
      suSicrat();
      // Söylenen sözcük, panoda artık tek bir sözcük olarak duruyor.
      zaman = window.setTimeout(() => {
        for (const yuva of yuvalar) yuva.hidden = true;
        bitir.hidden = true; // sözcük okununca ders kendiliğinden ilerler; ikinci bir yazılı düğme yok
        durum.textContent = 'Kelime tamamlandı.';
        play('mik-birlesti-' + sesEki + ders.id, () => {
          if (!kapali && !gecildi) zaman = window.setTimeout(ilerle, 550);
        });
      }, sakin ? 180 : 330);
    }, sakin ? 80 : 180);
  }

  function tasi(dugme: HTMLButtonElement, hedef: HTMLElement, bas?: {x:number; y:number}, gecikme = 0) {
    const h = hedef.getBoundingClientRect();
    // Olta'da parça balığın karnından çıkar: uçan kutu yuvanın boyundadır, balığın değil.
    const k = dugme.getBoundingClientRect(), karin = dugme.querySelector('.mik-balik-harf')?.getBoundingClientRect();
    const b = karin ? new DOMRect(karin.left + karin.width / 2 - h.width / 2, karin.top + karin.height / 2 - h.height / 2, h.width, h.height) : k;
    const x = bas ? bas.x - b.width / 2 : b.left;
    const y = bas ? bas.y - b.height / 2 : b.top;
    if (sakin) return;
    const tas = nesne('div', 'mik-ucan', dugme.textContent ?? '');
    tas.style.setProperty('--mik-renk', dugme.style.getPropertyValue('--mik-renk'));
    if (karin) tas.style.fontSize = getComputedStyle(hedef).fontSize;
    Object.assign(tas.style, {width:b.width+'px',height:b.height+'px',left:x+'px',top:y+'px'});
    tas.setAttribute('aria-hidden','true');
    document.body.append(tas); ucuslar.add(tas);
    hedef.classList.add('mik-geliyor');
    const dx=h.left+h.width/2-x-b.width/2, dy=h.top+h.height/2-y-b.height/2;
    const hareket = tas.animate([
      {transform:'translate(0,0) rotate(0)'},
      {transform:'translate(' + dx*.6 + 'px,' + (dy*.6-8) + 'px) rotate(-3deg)',offset:.62},
      {transform:'translate(' + dx + 'px,' + dy + 'px) rotate(0)'}
    ], {duration:bas ? 120 : 220,delay:gecikme,easing:'cubic-bezier(.25,.8,.3,1)',fill:'both'});
    hareketler.add(hareket);
    void hareket.finished.then(() => {
      if (!kapali) hedef.classList.remove('mik-geliyor');
      hareketler.delete(hareket); ucuslar.delete(tas); tas.remove();
    }).catch(() => {});
  }

  function yerlestir(dugme: HTMLButtonElement, yuva?: Element | null, bas?: {x:number; y:number}) {
    if (!serbest() || dugme.disabled) return;
    bos.dur();
    const beklenen = parcalar[sira];
    if (dugme.dataset.parca !== beklenen) {
      yanlisSayisi++;gunlukYanlis(ders.id);
      if (ileri) {
        const acik = yuzenler();
        const odak = document.activeElement === dugme;
        tepsi.inert = true;
        an.sonra(sakin ? 250 : 460, () => {
          if (kapali) return;
          tepsi.append(...yerDegistir(acik, t => t.dataset.parca === beklenen, acik.indexOf(dugme)));
          tepsi.inert = false;
          if (odak && document.activeElement === document.body) dugme.focus({preventScroll:true});
          if (yanlisSayisi >= 2) ipucuGoster();
          bosKur();
        });
      } else if (yanlisSayisi === 2) ipucuGoster();
      const tur = heceli ? 'hecesini' : 'harfini';
      durum.textContent = 'Şimdi ' + beklenen + ' ' + tur + ' bulalım.';
      yuvalar[sira].classList.add('mik-bak');
      if (!sakin) {
        const itme = dugme.animate([
          {transform:'translateX(0) rotate(0)'},
          {transform:'translateX(-7px) rotate(-5deg)'},
          {transform:'translateX(6px) rotate(4deg)'},
          {transform:'translateX(0) rotate(0)'}
        ], {duration:260, easing:'ease-in-out'});
        hareketler.add(itme);
        void itme.finished.then(() => hareketler.delete(itme), () => hareketler.delete(itme));
      }
      oltaIndir(dugme, false);
      oyunSesi('geri');
      sesiKes();
      play(parcaSesi(beklenen), bosKur);
      return;
    }
    // Doğru parça yanlış yuvaya bırakılırsa geri çevrilmez: parça doğru (ışıklı) yuvaya uçar (denetçi, 26 Kasım: sürükleme
    // tepkisiz görünüyordu; çocuk parçayı sözcüğün yanına bıraktı, sıra kuralı onu sessizce geri yolluyordu).
    if (yuva !== undefined && yuva !== yuvalar[sira]) bas = undefined;
    yanlisSayisi=0;
    bos.sifirla();
    for(const tas of dugmeler)tas.classList.remove('mik-ipucu');
    const dolan = yuvalar[sira];
    dolan.style.setProperty('--mik-renk', dugme.style.getPropertyValue('--mik-renk'));
    // olta kipinde (dokunuşla) olta önce balığı tutar, parça sonra uçar
    const oltayla = olta && !bas && !sakin;
    if (oltayla) oltaIndir(dugme, true);
    tasi(dugme, dolan, bas, oltayla ? 380 : 0);
    const yerlesen = sira;
    an.sonra(sakin ? 0 : bas ? 120 : oltayla ? 600 : 220, () => kenetlen(dolan, yerlesen));
    dolan.classList.add('mik-dolu');
    dolan.classList.remove('mik-bak');
    const odak = document.activeElement === dugme;
    dugme.disabled = true;
    dugme.classList.add('mik-alindi');
    sira++;
    if (ileri) {
      tepsi.inert = true;
      an.sonra(oltayla ? 930 : 300, () => {
        if (kapali) return;
        dugme.remove();
        goluDoldur();
        if (sira < parcalar.length) {
          tepsi.inert = false;
          if (odak && document.activeElement === document.body) yuzenler()[0]?.focus({preventScroll:true});
          bosKur();
        }
      });
    }
    dersKaydiniYaz(kayitAnahtari,JSON.stringify({kelime:sozcuk,sira}));
    yuvayiGoster();
    oyunSesi('miknatis');
    if (sira === parcalar.length) {
      tekrar.disabled = true;
      if (ustTekrar) ustTekrar.disabled = true;
    }else{
      durum.textContent = 'Sırada ' + parcalar[sira] + ' var.';
    }
    parcayiDinlet(parcaSesi(beklenen),dolan);
  }

  function tasKur(parca:string, i:number) {
    const dugme = nesne('button', 'mik-tas', parca);
    dugme.type = 'button';
    dugme.dataset.parca = parca;
    dugme.style.setProperty('--mik-renk', ['#ffc971','#a7dccc','#f1aaa2','#bcd9f0'][i % 4]);
    if (olta) {
      const harf = nesne('span', 'mik-balik-harf', parca);
      dugme.replaceChildren(resimOge('mik-balik', oltaCizimi((['balik-0', 'balik-1', 'balik-2'] as const)[i % 3])), harf);
      dugme.style.setProperty('--yuz-gecikme', (-i * 1.3).toFixed(1) + 's');
      dugme.style.setProperty('--yuz-yon', i % 2 ? '-1' : '1');
      dugme.style.setProperty('--harf-boy', ['.22', '.22', '.165', '.12', '.095'][Math.min(4, parca.length)]);
    }
    dugme.setAttribute('aria-label', parca + (heceli ? ' hecesini' : ' harfini') + ' yerleştir');
    let bas: {x: number, y: number} | undefined;
    let suruklendi = false;
    dugme.addEventListener('pointerdown', e => {
      if(!e.isPrimary){suruklendi=true;return;}
      if (!serbest() || aktifParmak !== undefined || e.button !== 0) return;
      aktifParmak = e.pointerId;
      bos.dur();
      tutusuBirak=()=>{suruklendi=true;sonlandir();};
      bas = {x: e.clientX, y: e.clientY};
      suruklendi = false;
      dugme.setPointerCapture(e.pointerId);
    }, iptal);
    dugme.addEventListener('pointermove', e => {
      if (e.pointerId !== aktifParmak || !bas) return;
      if (!suruklendi && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) < 6) return;
      if (!hayalet) {
        hayalet = nesne('div', 'mik-hayalet', parca);
        hayalet.setAttribute('aria-hidden', 'true');
        hayalet.style.setProperty('--mik-renk', dugme.style.getPropertyValue('--mik-renk'));
        document.body.append(hayalet);
      }
      suruklendi = true;
      hayalet.style.left = e.clientX + 'px';
      hayalet.style.top = e.clientY + 'px';
    }, iptal);
    function sonlandir() {
      const id=aktifParmak;
      bas = undefined;
      aktifParmak = undefined;
      tutusuBirak=undefined;
      hayalet?.remove();
      hayalet = undefined;
      if(id!==undefined&&dugme.hasPointerCapture(id))dugme.releasePointerCapture(id);
      bosKur();
    }
    dugme.addEventListener('pointerup', e => {
      if (e.pointerId !== aktifParmak || !bas) return;
      sonlandir();
      const hedef=document.elementFromPoint(e.clientX,e.clientY)?.closest('.mik-yuva');
      if (suruklendi&&hedef) yerlestir(dugme,hedef,{x:e.clientX,y:e.clientY});
    }, iptal);
    dugme.addEventListener('lostpointercapture', e => {
      if (e.pointerId === aktifParmak) vazgec();
    }, iptal);
    dugme.addEventListener('pointercancel', e => {
      if (e.pointerId === aktifParmak) vazgec();
    }, iptal);
    dugme.addEventListener('click', e => {
      if (!suruklendi || e.detail === 0) yerlestir(dugme);
      suruklendi = false;
    }, iptal);
    return dugme;
  }
  const dugmeler = karistir(parcalar).map(tasKur);
  const ekler = ileri ? golEkleri(parcalar, heceli) : [];
  const yuzenler = () => [...tepsi.querySelectorAll<HTMLButtonElement>('.mik-tas:not(:disabled)')];
  function goluDoldur() {
    if (sira === parcalar.length) {
      for (const t of yuzenler()) t.remove();
      return;
    }
    const kalan = dugmeler.filter(t => !t.disabled);
    const tekrarli = parcalar.indexOf(parcalar[sira],sira+1) !== -1;
    const sayi = sira || tekrarli || parcalar.length === 4 ? 5 : 4;
    while (kalan.length < sayi && ekler.length) {
      const ek = tasKur(ekler.pop()!, dugmeler.length);
      dugmeler.push(ek);
      kalan.push(ek);
    }
    tepsi.append(...karistir(kalan));
  }
  if (!ileri) tepsi.append(...dugmeler);
  const ustTekrar = container.closest('main')?.querySelector<HTMLButtonElement>('[data-is="tekrar"]');
  // İlk sözcük duyulmadan yapılan seri dokunuşlar yönergeyi kesmesin.
  let ilkSoz = ileri;
  if (ilkSoz) tepsi.inert = true;
  function soyleninceAc() {
    if (!ilkSoz || kapali) return;
    ilkSoz = false;
    tepsi.inert = false;
  }
  function dinlet() {
    if (kapali || sira === parcalar.length) return;
    bos.dur();
    sesiKes();
    const kayit = sira ? parcaSesi(parcalar[sira]) : 'mik-hedef-' + sesEki + ders.id;
    play(kayit, () => { soyleninceAc(); bosKur(); }, saniye => {
      if (saniye >= .85) soyleninceAc();
    });
  }
  tekrar.addEventListener('click', dinlet, iptal);
  ustTekrar?.addEventListener('click', dinlet, iptal);
  bitir.addEventListener('click', ilerle, iptal);
  durum.textContent = 'Parçaya dokun ya da onu ışıklı yere götür.';
  try {
    const kayit = JSON.parse(dersKaydiniOku(kayitAnahtari) || 'null');
    if (kayit?.kelime === sozcuk && Number.isInteger(kayit.sira) && kayit.sira>0 && kayit.sira<=parcalar.length) {
      for (; sira<kayit.sira; sira++) {
        const tas = dugmeler.find(b => !b.disabled && b.dataset.parca===parcalar[sira])!;
        tas.disabled = true; tas.classList.add('mik-alindi');
        yuvalar[sira].style.setProperty('--mik-renk',tas.style.getPropertyValue('--mik-renk'));
        yuvalar[sira].classList.add('mik-dolu');
      }
    }
  } catch {}
  if (ileri) goluDoldur();
  yuvayiGoster();
  if (sira===parcalar.length) { tekrar.disabled=true; tamamla(); }
  // Olta ilk kez açıldığında (oturumda bir kez) Ceren oyunu tek cümleyle anlatır, sonra sözcüğü söyler.
  else if (olta && !oltaAnlatildi()) play('olta-yonerge', dinlet);
  else if (cizim && !olta && sira === 0) play('mik-renk', dinlet);
  else dinlet();
  return () => {
    kapali = true;
    bos.kapat();
    durdurucu.abort();
    clearTimeout(zaman);
    hayalet?.remove();
    for (const h of hareketler) h.cancel();
    an.durdur();
    for (const tas of ucuslar) tas.remove();
    if (ustTekrar) ustTekrar.disabled = false;
  };
}
