/** Sesli Maceralar ekranları: açılış (bölüm seçimi), büyükler (mikrofon izni), bölüm */
import { cevir, metinCevir } from '../../src/dil';
import M from '../../content/macera.json';
import A from '../../content/macera-anlatici.json';
import { efekt, konus, konusuyorMu, KINO_SESI, MACERA_SESI, tekrarSoyle } from '../../src/audio/ses';
import { karakterCumleleri, normal } from '../../src/audio/cumleler';
import { durum } from '../../src/engine/ilerleme';

import { erisimVarMi, kilitleriKur } from '../../src/abonelik/kilit';
import { h, svg, TEST_MODU } from '../../src/ui/dom';
import { sesDugmesi, yuvarlakDugme } from '../../src/ui/ortak';
import type { Ekran, Uygulama } from '../../src/uygulama';
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { kulak } from './kulak';
import { dogumGunu, dokunma, type BolumArayuz } from './dogumgunu';

import BN from '../../content/macera-banyo.json';
import { banyoBolumu } from './banyo';



import E from '../../content/macera-ege.json';
import { egeUyuyor } from './ege';

import EL from '../../content/macera-elektrik.json';
import { elektrikKesildi } from './elektrik';

import SL from '../../content/macera-salincak.json';
import { salincakKimin } from './salincak';

import { adimBasladi } from './ipucu-sira';
import { posta } from './posta';
import { kaldiginYer, sessizDevam } from './ara';

/** Oynanacak bölüm (açılışta seçilir; test/önizlemede ?bolum=banyo | ?bolum=ege) */
type BolumAdi = 'dogumgunu' | 'banyo' | 'ege' | 'elektrik' | 'salincak' | 'posta';
const BOLUM_PARAM = new URLSearchParams(location.search).get('bolum');
let secilenBolum: BolumAdi = BOLUM_PARAM === 'banyo' || BOLUM_PARAM === 'ege' || BOLUM_PARAM === 'elektrik' || BOLUM_PARAM === 'salincak' || BOLUM_PARAM === 'posta' ? BOLUM_PARAM : 'dogumgunu';
import evResmi from '../../assets/macera14/ev/ev.webp';
import salincakResmi from '../../assets/macera14/ev/salincak-dik.webp';
import kopukResmi from '../../assets/canlan/sahne-sus/kabarcik.webp';
import kalpResmi from '../../assets/canlan/kalp.webp';
import yildizResmi from '../../assets/macera/uyku/yildiz.webp';
import balonResmi from '../../assets/macera/dogumgunu/balon.webp';
import postaResmi from '../../assets/macera14/ev/posta.webp';
import bahceFon from '../../assets/macera-ates/bahce.webp';
import bahceDikey from '../../assets/macera-ates/bahce-dikey.webp';
import { CIZIM } from '../../src/ui/ortak-dugme';
import kulakResmi from '../../assets/macera/isaret/kulak.webp?url';
import elResmi from '../../assets/ingilizce/ui/el.webp?url';
import mikrofonResmi from '../../assets/macera/isaret/mikrofon.webp?url';
const IZIN_ANAHTAR = 'minkino-macera-izin';
function dokunmayaGec() {
  kulak.mikrofonsuz();
  try { localStorage.removeItem(IZIN_ANAHTAR); } catch { /* gizli sekme */ }
}
const izinVar = () => {
  try {
    return localStorage.getItem(IZIN_ANAHTAR) === '1';
  } catch {
    return false;
  }
};

// ---------------------------------------------------------------- Açılış
export function acilisEkrani(app: Uygulama): Ekran {
  const basla = (bolum: BolumAdi = 'dogumgunu') => {
    // abonelikli bölüm (yalnız uygulamada): Premium sayfası
    if (!erisimVarMi(`macera/${bolum}`, app.kok)) return;
    const gir=()=>{
      secilenBolum = bolum;
      efekt.secim();
      if (!durum.i.yas) app.git('yas', { sonra: 'izin' });
      else if (sessizDevam(bolum) || kulak.acik || kulak.durum === 'yok' || TEST_MODU) app.git('bolum');
      else app.git('izin');
    };
    if (bolum==='posta') kaldiginYer(app.kok,bolum,gir);
    else gir();
  };
  // Evin 1088×1061 çizimindeki odalar ve her odanın kendi hareketli ayrıntısı.
  const ODALAR: [BolumAdi, string, string, string, number, number, number, number][] = [
    ['banyo','bn-bolum-kart',BN.baslik,kopukResmi,5.147,28.935,44.669,33.553],
    ['ege','eg-bolum-kart',E.baslik,kalpResmi,50.919,28.935,44.669,33.553],
    ['elektrik','el-bolum-kart',EL.baslik,yildizResmi,5.147,63.619,44.669,33.553],
    ['dogumgunu','mc-bolum-kart',M.bolumler.dogumgunu,balonResmi,50.919,63.619,44.669,33.553],
  ];
  const BAHCE: [BolumAdi, string, string, string][] = [
    ['salincak','sl-bolum-kart',SL.baslik,salincakResmi],
    ['posta','ps-kart',cevir('Kino’nun Sesli Postası','Kino’s Sound Mail'),postaResmi],
  ];
  // Sıra: göz soldan sağa, yukarıdan aşağı gezsin; her parça sırayla parlar.
  const SIRA: BolumAdi[] = ['posta','banyo','ege','salincak','dogumgunu','elektrik'];
  const sira = (ad: BolumAdi) => SIRA.indexOf(ad);
  const ev = h('div.mc-ev', {}, h('img.mc-ev-resim', { src: evResmi, alt: '', draggable: 'false' }));
  const odaDugmeleri = ODALAR.map(([ad, sinif, isim, ayrinti, x, y, en, boy]) => {
    const etiket = metinCevir(isim);
    const kesit = h('span.mc-kesit', { 'aria-hidden': 'true' });
    Object.assign(kesit.style, {
      backgroundImage: 'url("'+evResmi+'")',
      backgroundSize: 10000/en+'% '+10000/boy+'%',
      backgroundPosition: x*100/(100-en)+'% '+y*100/(100-boy)+'%',
    });
    const d = h('button.mc-yer.mc-oda', {
      type:'button', 'data-bolum':ad, 'aria-label':etiket, onclick:()=>basla(ad),
      style:`left:${x}%;top:${y}%;width:${en}%;height:${boy}%;--sira:${sira(ad)}`,
    }, kesit, h('img.mc-ayrinti', { src: ayrinti, alt: '', draggable: 'false' }),
    h('i.mc-cerceve', { 'aria-hidden': 'true' }));
    d.classList.add(sinif);
    ev.append(d);
    return d;
  });
  const bahceDugmeleri = BAHCE.map(([ad, sinif, isim, resim]) => {
    const etiket = metinCevir(isim);
    const d = h('button.mc-yer.mc-bahce', {
      type:'button', 'data-bolum':ad, 'aria-label':etiket, onclick:()=>basla(ad), style:`--sira:${sira(ad)}`,
    },
    h('img.mc-parilti-resim', { src: resim, alt: '', draggable: 'false', 'aria-hidden': 'true' }),
    h('img.mc-bahce-resim', { src: resim, alt: '', draggable: 'false' }));
    d.classList.add(sinif, 'mc-'+ad);
    return d;
  });
  const fon = h('img.mc-harita',{src:bahceFon,alt:'',draggable:'false'}) as HTMLImageElement;
  const sahne = h('div.mc-mahalle', {},
    fon,
    ...bahceDugmeleri, ev,
    h('div.ust-cubuk.mc-sag-ust', {}, app.secenekler.cikis ? yuvarlakDugme(CIZIM.ev, 'Minkino’ya dön', () => app.secenekler.cikis?.(), 'kucuk cizili') : h('div'), sesDugmesi()));
  // Yerleşim: yatayda ev ortada, posta solda, salıncak sağda; dikeyde ev üstte, bahçe altta.
  const yerlestir = () => {
    const W = sahne.clientWidth, H = sahne.clientHeight;
    if (!W || !H) return;
    const koy = (el: HTMLElement, x: number, y: number, w: number, hh: number) =>
      Object.assign(el.style, { left: x+'px', top: y+'px', width: w+'px', height: hh+'px' });
    const [sal, pos] = bahceDugmeleri;
    const dik = W < H;
    sahne.classList.toggle('dik', dik);
    const fonAdres = dik ? bahceDikey : bahceFon;
    if (fon.getAttribute('src') !== fonAdres) fon.src = fonAdres;
    const pay = 20;
    if (!dik) {
      // Ayaklı salıncak ve posta aynı çim çizgisine basar.
      const evH = Math.min(H*0.95, W*0.6*1061/1088), evW = evH*1088/1061;
      koy(ev, (W-evW)/2, H-evH-H*0.015, evW, evH);
      const yan = (W-evW)/2;
      const en = Math.min(H*0.49, yan-pay-4);
      const x = (yan+pay-en)/2, taban = H-Math.max(pay,H*0.055);
      koy(sal, W-x-en, taban-en*372/416, en, en*372/416);
      koy(pos, x, taban-en*294/403, en, en*294/403);
    } else {
      // dik: ev üstte, hemen altında bahçe (posta · ayaklı salıncak); ikisi birlikte dikeyde ortalanır
      const ust = Math.min(96, H*0.1), evW = Math.min(W*0.96, (H*0.6)*1088/1061), evH = evW*1061/1088;
      const A = H-ust-evH-H*0.02-pay;
      const olc = (sw: number, w: number, hh: number) => Math.min(sw/w, A/hh);
      const gS = olc(W*0.44, 416, 372), gP = olc(W*0.4, 403, 294);
      const bahceH = Math.max(372*gS, 294*gP);
      const bos = Math.max(0, A-bahceH);
      const evY = ust + bos*0.35;
      koy(ev, (W-evW)/2, evY, evW, evH);
      const taban = evY+evH+H*0.02+bahceH;
      const ara = (W-2*pay-416*gS-403*gP)/3;
      koy(sal, W-pay-ara-416*gS, taban-372*gS, 416*gS, 372*gS);
      koy(pos, pay+ara, taban-294*gP, 403*gP, 294*gP);
    }
  };
  const gozcu = new ResizeObserver(yerlestir);
  gozcu.observe(sahne);
  const duraklar = [...odaDugmeleri, ...bahceDugmeleri];
  const sor = () => { if (!konusuyorMu()) void konus(A.menu[0], MACERA_SESI.ceren); };
  const soran = window.setTimeout(sor, 500);
  // Boş yere dokununca parlama sırası baştan başlar ve soru yinelenir
  sahne.addEventListener('click', (e) => {
    if ((e.target as Element).closest('button,dialog')) return;
    sahne.classList.add('mc-bastan'); void sahne.offsetWidth; sahne.classList.remove('mc-bastan');
    sor();
  });
  const kilitBirak = kilitleriKur(duraklar.map(d=>[d,'macera/'+d.dataset.bolum]));
  return {
    el: sahne,
    kapat() {
      clearTimeout(soran);
      gozcu.disconnect();
      app.kok.querySelector<HTMLDialogElement>('.mc-mola')?.remove();
      kilitBirak();
    },
  };
}

// ---------------------------------------------------------------- Büyükler: mikrofon izni
export function izinEkrani(app: Uygulama): Ekran {
  let ayrildi = false;
  const durumYazi = h('p.mc-izin-durum',{role:'status'});
  const ac = h('button.od-genis.od-pembe', { type: 'button' }, h('img.od-isaret', { src: mikrofonResmi, alt: '', draggable: 'false' }), 'Mikrofonu aç') as HTMLButtonElement;
  const dokun = h('button.od-genis', { type: 'button' }, h('img.od-isaret', { src: elResmi, alt: '', draggable: 'false' }), 'Mikrofonsuz oyna (dokunarak)');
  ac.addEventListener('click', async () => {
    ac.setAttribute('disabled', '');
    durumYazi.textContent = metinCevir('Bir saniye sessiz olalım: ortamın sesini ölçüyorum…');
    const hazir = await kulak.ac();
    if (ayrildi) return;
    if (hazir) {
      try {
        localStorage.setItem(IZIN_ANAHTAR, '1');
      } catch {
        /* gizli sekme */
      }
      app.git('bolum');
    } else {
      durumYazi.textContent = metinCevir('Mikrofon açılamadı. Tarayıcı ayarlarından izin verebilir ya da parmakla oynayabilirsiniz.');
      ac.removeAttribute('disabled');
    }
  });
  dokun.addEventListener('click', () => {
    dokunmayaGec();
    app.git('bolum');
  });
  // Çocuğun önünde duvar gibi yazı durmaz: üstte iki resimli düğme, el sırayla parlar (dokunarak hemen oynanır).
  // Mikrofon açıklaması eksiksiz ve izin sorulmadan önce, hemen altında (ekip/uygulama/PAKET-PLANI.md → İzinler).
  const el = h(
      'div.mc-izin',
      {},
      h('div.ust-cubuk', {}, yuvarlakDugme(CIZIM.geri, 'Geri', () => app.git('acilis'), 'kucuk cizili'), h('div'), h('div')),
      h(
        'div.mc-izin-kart',
        {},
        h('div.mc-izin-secim', {}, dokun, ac),
        durumYazi,
        h('h2', {}, 'Büyükler için'),
        h('p', {}, 'Bu oyun nefesle, sesle ve alkışla oynanır. Bunun için mikrofon gerekir.'),
        h('ul', {}, h('li', {}, 'Ses kaydedilmez, telefondan dışarı çıkmaz; her an işlenip silinir.'), h('li', {}, 'Kelimeler değil, sesin şekli dinlenir: üfleme, alkış, ince-kalın ses, sessizlik.'), h('li', {}, 'Her adım parmakla da oynanabilir.')),
      ),
    );
  dokunDaveti(el, '.mc-izin-secim button:first-child', { ilk: 400, ara: 1900, dursun: () => ayrildi || ac.disabled });
  return {
    el,
    kapat() {
      ayrildi = true;
      if (kulak.durum === 'aciliyor') kulak.kapat();
    },
  };
}

// ---------------------------------------------------------------- Bölüm
export function bolumEkrani(app: Uygulama): Ekran {
  const bolum = secilenBolum;
  const omur = new AbortController();
  const yazi = h('span.mc-yazi');
  let sonYazi = '';
  // Tekrar dinle: cümle, ilk söyleyenin sesiyle yinelenir (anne ve Mila kendi cümlelerinde, gerisi bölümün anlatıcısı)
  const soyleyen = karakterCumleleri();
  const kinoCumleleri = new Set(soyleyen.kino);
  const ceren = bolum === 'posta' || bolum === 'dogumgunu';
  const sesi = (t: string) => {
    const n = normal(t);
    if (bolum === 'dogumgunu' && soyleyen['lokumun-arkadasi']?.includes(n)) return MACERA_SESI.mila;
    if (bolum === 'ege' && soyleyen.anne?.includes(n)) return MACERA_SESI.anne;
    if (!ceren && kinoCumleleri.has(n)) return KINO_SESI;
    return ceren ? MACERA_SESI.ceren : MACERA_SESI.mino;
  };
  // şarkı / tekerleme sözü seslendirilmez (kayıt yok): hoparlör cihaz sesiyle şarkının üstüne okumasın
  // (alt yazıda tek satır ya da art arda iki satır birlikte görünür)
  const sarkiSatirlari = new Set(
    [M.sarki.satirlar, EL.sarki, SL.sarki].flatMap((l) => l.flatMap((s, i) => [normal(s), normal(`${s} ${l[i + 1] ?? ''}`)])),
  );
  const sarkiSozu = (t: string) => sarkiSatirlari.has(normal(t));
  const tekrarDinle = () => {
    if (bolum === 'posta') void tekrarSoyle(sonYazi, { ...MACERA_SESI.ceren, cihazSesi: false });
    else if (!sarkiSozu(sonYazi)) void tekrarSoyle(sonYazi, sesi(sonYazi));
  };
  const balon = h('div.baslik-balon.mc-altyazi', {}, yuvarlakDugme(CIZIM.dinle, 'Tekrar dinle', tekrarDinle, 'kucuk'), yazi);
  const noktalar = h('div.mc-ilerleme');
  const ipucu = h('div.mc-ipucu');
  const kulakEl = bolum === 'posta'
    ? h('button.mc-kulak.mc-mik-kapat', {
      type:'button', 'data-durum':'yok', onclick:dokunmayaGec,
      'aria-label':cevir('Mikrofonu kapat ve dokunarak devam et','Turn off the microphone and keep playing by touch'),
    }, h('i.mc-kulak-halka'), svg(CIZIM.mikrofonKapali))
    : h('div.mc-kulak', {}, h('img', { src: kulakResmi, alt: '', draggable: 'false' }));
  const dugmeYeri = h('div.mc-dugme-yeri');
  const sahneKok = h('div.mc-sahne-kok');
  const el = h(
    'div.mc-bolum',
    // Ege ve banyo yatay ekranda sahneyi ortada dikey bir bantta oynatır, yazılar yanlara geçer (macera.css)
    { 'data-bolum': bolum },
    sahneKok,
    h('div.ust-cubuk.mc-ust', {}, yuvarlakDugme(CIZIM.geri, 'Çık', () => app.git('acilis')), h('div.orta', {}, balon), noktalar),
    h('div.mc-alt', {}, kulakEl, ipucu),
    dugmeYeri,
  );
  let kapandi = false;
  let dugmeCoz: (() => void) | null = null;
  const ui: BolumArayuz = {
    yazi(t) {
      sonYazi = t;
      yazi.textContent = metinCevir(t);
      balon.classList.remove('yeni');
      void balon.offsetWidth;
      balon.classList.add('yeni');
    },
    ipucu(t) {
      // K2: görev yazısı (çip) ekranda gösterilmez; anlatıcı durumu anlatır, çocuk dener. Yalnız adım saati
      // (ipucu sırası: 25 sn hale, 40 sn parmak) ve testler için hangi görevde olunduğu tutulur.
      if (t && t !== ipucu.dataset.gorev) adimBasladi();
      ipucu.dataset.gorev = t ?? '';
    },
    dugme(etiket) {
      return new Promise<void>((coz) => {
        const b = h('button.od-genis.mc-buyuk-dugme', { type: 'button' }, etiket);
        b.addEventListener('pointerdown', (e) => e.stopPropagation());
        b.addEventListener('click', () => coz());
        dugmeCoz = coz;
        dugmeYeri.replaceChildren(b);
      });
    },
    dugmeKaldir() {
      dugmeYeri.replaceChildren();
      dugmeCoz = null;
    },
    ilerleme(n, toplam) {
      noktalar.replaceChildren(...Array.from({ length: toplam }, (_, i) => h(`i${i < n ? '.dolu' : ''}`)));
      noktalar.classList.toggle('acik', n < toplam);
    },
    kapandiMi: () => kapandi,
  };
  // dokunma: her adımın parmak karşılığı
  const hedefDugme = (e: Event) => !!(e.target as Element).closest?.('button');
  let basili: number | null = null;
  el.addEventListener('pointerdown', (e) => {
    if (bolum !== 'dogumgunu' || hedefDugme(e) || basili !== null || !e.isPrimary || e.button !== 0) return;
    basili = e.pointerId;
    el.setPointerCapture(e.pointerId);
    dokunma?.bas();
  });
  const birak = (e: PointerEvent) => {
    if (basili !== e.pointerId) return;
    basili = null;
    dokunma?.birak();
  };
  el.addEventListener('pointerup', birak);
  el.addEventListener('pointercancel', birak);
  el.addEventListener('lostpointercapture', birak);
  // kulak göstergesi
  let raf = requestAnimationFrame(function d() {
    const durumK = kulak.acik ? (kulak.dinliyor ? 'dinliyor' : 'bekliyor') : 'yok';
    kulakEl.dataset.durum = durumK;
    kulakEl.style.setProperty('--s', String(kulak.dinliyor ? 1 + kulak.seviye * 0.9 : 1));
    raf = requestAnimationFrame(d);
  });

  void (async () => {
    // Ege ve banyo sahnenin ölçüsünü kurulurken okur: ekran sayfaya eklensin (yatay ekranda sahne dar bir bant,
    // pencerenin eni değil)
    if (bolum !== 'dogumgunu') await Promise.resolve();
    if (kapandi) return;
    if (bolum === 'posta') await posta(sahneKok, ui, omur.signal);
    else if (bolum === 'dogumgunu') await dogumGunu(sahneKok, ui, omur.signal);
    else await (bolum === 'salincak' ? salincakKimin : bolum === 'elektrik' ? elektrikKesildi : bolum === 'ege' ? egeUyuyor : banyoBolumu)(sahneKok, ui);
    if (kapandi) return;
    kulak.kapat();
    const tekrar = h('button.yuvarlak', { type: 'button', 'aria-label': metinCevir('Bir daha') }, svg(CIZIM.yeniden));
    const cik = h('button.yuvarlak', { type: 'button', 'aria-label': metinCevir('Ana sayfa') }, svg(CIZIM.geri));
    // Önceki izinden yola çıkıp boş sahnede tarayıcıyı bekleme.
    // Mikrofon seçilmişse dokunma seçeneği yeni istek boyunca da ulaşılabilir.
    tekrar.addEventListener('click', () => {
      if (!TEST_MODU && kulak.durum !== 'yok' && izinVar()) app.git('izin');
      else app.git('bolum');
    });
    cik.addEventListener('click', () => app.git('acilis'));
    dugmeYeri.replaceChildren(h('div.mc-son', {}, tekrar, cik));
  })();

  return {
    el,
    kapat() {
      kapandi = true;
      omur.abort();
      dugmeCoz?.();
      cancelAnimationFrame(raf);
      kulak.kapat();
    },
  };
}
