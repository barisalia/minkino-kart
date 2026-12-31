import { efekt } from '../../src/audio/ses';
import { cevir } from '../../src/dil/tercih';
import { h } from '../../src/ui/dom';
import { yuvarlakDugme } from '../../src/ui/ortak';
import { CIZIM } from '../../src/ui/ortak-dugme';
import { Tuval } from '../../src/ui/tuval';
import type { Ekran, Uygulama } from '../../src/uygulama';
import { parmakIpucu } from './nokta';
import { eksikIz, ilerleme, type HazirOyku } from './oyku';
import { ornekle } from './puan';
import type { Nokta } from './resimler';
import './oyku.css';

/** Yalnız seçili sahnenin tam karelerini aç. Liste sadece ilk duruşu kullanır. */
export function oykuEkrani(app: Uygulama, o: HazirOyku, yas: number): Ekran {
  // Edge sürükleme sonrasındaki ilk dokunuşta bazen click göndermiyor.
  // Normal tıklamaya öncelik ver, böylece dokunuş sonraki ekrana geçmez.
  let dokunus = 0;
  function arac(resim: string, ad: string, is: () => void) {
    const b = yuvarlakDugme(resim, ad, () => {
      clearTimeout(dokunus);
      if (!kapandi && !b.hidden) is();
    });
    b.addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch' || !e.isPrimary || !b.contains(document.elementFromPoint(e.clientX, e.clientY))) return;
      clearTimeout(dokunus);
      dokunus = window.setTimeout(() => {
        if (!kapandi && !b.hidden) b.click();
      }, 380);
    });
    return b;
  }
  const tuval = new Tuval();
  tuval.kalinlik = yas <= 4 ? .031 : .024;
  tuval.renk = '#7b278e';
  const tol = yas <= 4 ? .072 : .054;
  const kagit = h('div.cc-kagit.oy-kagit', { 'aria-label': o.ad });
  const alan = h('div.cc-alan', {}, kagit);
  const gorev = h('div.oy-gorev', { 'aria-live': 'polite' }, o.ciz);
  const ipucu = parmakIpucu(kagit);
  const geri = arac(CIZIM.geri, cevir('Resimler', 'Pictures'), () => app.git('liste'));
  const geriAl = arac(CIZIM.geriAl, cevir('Geri al', 'Undo'), () => tuval.geriAl());
  const temizle = arac(CIZIM.silgi, cevir('Temizle', 'Clear'), () => tuval.temizle());
  const tekrar = arac(CIZIM.yeniden, cevir('Yeniden çiz', 'Draw again'), () => {
    if (asama === 'hata') app.git('ciz', { id: o.id });
    else if (asama === 'son') cizimeDon();
  });
  const oynat = arac(CIZIM.oynat, cevir('Bir daha yap', 'Try again'), () => {
    if (asama === 'son') hazirla();
  });
  const el = h('div.cc-oyku', { 'data-oyku': o.id }, geri, alan, gorev, h('div.oy-arac', {}, geriAl, temizle, tekrar, oynat));
  const kareler = o.kareler.map(src => h('img.oy-kare', { src, alt: '', draggable: 'false' }));
  const ilk = kareler[0];
  const ornek = typeof o.ornek === 'number' ? o.kareler[o.ornek - 1] : o.ornek;
  const model = ornek ? h('img.oy-kare', { src: ornek, alt: '', draggable: 'false' }) : ilk;
  kagit.prepend(ilk, tuval.el);
  if (model !== ilk) kagit.prepend(model);
  let asama: 'ciz' | 'bekle' | 'tut' | 'oyna' | 'basamak' | 'son' | 'hata' = 'ciz';
  let kapandi = false, yuklendi = false;
  let parmak: number | null = null;
  let bas: Nokta = [0, 0];
  let zaman = 0, raf = 0, sira = 0;

  function asamayaGec(a: typeof asama, metin: string) {
    clearTimeout(zaman);
    ipucu.gizle();
    asama = a;
    el.dataset.asama = a;
    gorev.textContent = metin;
    tuval.el.hidden = geriAl.hidden = temizle.hidden = a !== 'ciz';
    if (model !== ilk) {
      model.hidden = a !== 'ciz';
      ilk.hidden = a === 'ciz';
    }
    tekrar.hidden = a !== 'son' && a !== 'hata';
    oynat.hidden = a !== 'son';
  }

  function goster(i: number) {
    if (i !== sira) kareler[sira].replaceWith(kareler[i]);
    sira = i;
    kagit.dataset.kare = String(i + 1);
  }

  function cizimeDon() {
    goster(0);
    const [x, y, en] = o.pencere;
    model.style.cssText = `width:${100/en}%;height:${100/en}%;left:${-100*x/en}%;top:${-100*y/en}%`;
    asamayaGec('ciz', o.ciz);
    tuval.temizle();
  }

  function hazirla() {
    if (kapandi || !yuklendi) return;
    ilk.style.cssText = '';
    goster(0);
    asamayaGec('tut', o.yap);
    zaman = window.setTimeout(() => ipucu.goster(ornekle(o.yon, .007)), 550);
  }

  tuval.el.addEventListener('pointerdown', () => {
    clearTimeout(zaman);
    ipucu.gizle();
  });
  tuval.onDegisim = neden => {
    if (kapandi || asama !== 'ciz') return;
    clearTimeout(zaman);
    ipucu.gizle();
    const eksik = eksikIz(o.izler, tuval.cizgiler, tol);
    if (eksik) {
      zaman = window.setTimeout(() => ipucu.goster(eksik), neden === 'cizgi' ? 1200 : 600);
      return;
    }
    // Biten resmi kısa süre göster. Bu arada silme/geri alma yeni denetim başlatır.
    zaman = window.setTimeout(() => {
      if (yuklendi) hazirla();
      else asamayaGec('bekle', cevir('Hazırlanıyor…', 'Getting ready…'));
    }, 600);
  };
  cizimeDon();
  void Promise.all(kareler.map(async resim => {
    await resim.decode();
    if (resim.naturalWidth !== 1254 || resim.naturalHeight !== 1254) throw new Error('Kare boyutu');
  })).then(() => {
    yuklendi = true;
    if (asama === 'bekle') hazirla();
  }).catch(() => {
    if (!kapandi) asamayaGec('hata', cevir('Yeniden dene', 'Try again'));
  });

  function konum(e: PointerEvent): Nokta {
    const r = kagit.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }

  // Yavaş çekişte ilk duruşlar eli izler. Hızlı çekişte de hiçbir ara çizim atlanmaz.
  let hedef = 0, sonraki = 0;
  function bolumuOynat() {
    parmak = null;
    asamayaGec('oyna', '');
    const durak = o.duraklar?.find(d => d.kare > sira + 1);
    hedef = (durak?.kare ?? kareler.length) - 1;
    efekt.secim();
    if (!raf) raf = requestAnimationFrame(ilerlet);
  }
  function ilerlet(t: number) {
    raf = 0;
    if (kapandi) return;
    if (sira < hedef && t >= sonraki) {
      goster(sira + 1);
      sonraki = Math.max(t - 16, sonraki) + 1000 / 12;
    }
    if (sira < hedef) raf = requestAnimationFrame(ilerlet);
    else if (asama === 'oyna') {
      const durak = o.duraklar?.find(d => d.kare === sira + 1);
      if (!durak) return asamayaGec('son', o.sonuc);
      asamayaGec('basamak', cevir('Sıradaki basamağa dokun.', 'Tap the next rung.'));
      ipucu.goster([durak.nokta]);
    }
  }
  function basamakta([x, y]: Nokta) {
    const d = o.duraklar?.find(d => d.kare === sira + 1);
    return d && Math.abs(x - d.nokta[0]) <= .12 && Math.abs(y - d.nokta[1]) <= .061;
  }
  kagit.addEventListener('pointerdown', e => {
    if (parmak !== null || e.button !== 0 || !e.isPrimary) return;
    const [x, y] = konum(e);
    if (asama === 'basamak') {
      if (basamakta([x, y])) {
        kagit.setPointerCapture(e.pointerId);
        parmak = e.pointerId;
      }
      return;
    }
    if (asama !== 'tut') return;
    const [x0, y0, x1, y1] = o.tut;
    if (x < x0 || x > x1 || y < y0 || y > y1) return;
    if (o.id === 'miknatis' && x > .22 && x < .36 && y > .26) return;
    if (o.id === 'anahtar' && Math.hypot(x - o.yon[0][0], y - o.yon[0][1]) > .115) return;
    clearTimeout(zaman);
    ipucu.gizle();
    kagit.setPointerCapture(e.pointerId);
    parmak = e.pointerId;
    bas = [x, y];
    sonraki = performance.now() + 1000 / 12;
    hedef = 0;
  });
  function surukle(e: PointerEvent) {
    if (e.pointerId !== parmak || asama !== 'tut') return;
    const oran = ilerleme(o.yon, bas, konum(e), o.esik);
    if (oran === 1) return bolumuOynat();
    hedef = Math.round(oran * (o.hazirlik - 1));
    if (!raf && hedef > sira) raf = requestAnimationFrame(ilerlet);
  }
  function birak(e: PointerEvent) {
    if (e.pointerId !== parmak) return;
    parmak = null;
    if (asama === 'basamak') {
      if (e.type === 'pointerup' && basamakta(konum(e))) {
        sonraki = performance.now() + 1000 / 12;
        bolumuOynat();
      }
      return;
    }
    cancelAnimationFrame(raf);
    raf = 0;
    hazirla();
  }
  kagit.addEventListener('pointermove', surukle);
  kagit.addEventListener('pointerup', e => { surukle(e); birak(e); });
  kagit.addEventListener('pointercancel', birak);
  kagit.addEventListener('lostpointercapture', birak);

  return { el, kapat() {
    kapandi = true;
    clearTimeout(dokunus);
    clearTimeout(zaman);
    cancelAnimationFrame(raf);
    ipucu.gizle();
    tuval.kapat();
  } };
}
