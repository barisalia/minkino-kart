import { efekt, konus, sus } from '../../src/audio/ses';
import { cevir } from '../../src/dil';
import { h, svg } from '../../src/ui/dom';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { ikizUcus } from './ikiz-ucus';
import { ezgiyiCal } from './gok-ezgisi';
import { eklenebilir, gecilenYildizlar, gokDefteriniOku, izgara } from './gok-tahtasi';
import { perde, type Asama, type Nokta } from './rota';

interface Sahne {
  tur: Asama;
  mino: HTMLElement;
  gemi: HTMLElement;
  ikinciGemi: () => HTMLElement;
  ses: HTMLElement;
  goster: () => void;
  geri: () => void;
}

// Düşükten yükseğe. Sesi kapalı çocuk da aynı yüksekliğin aynı notayı verdiğini görür.
const RENK = ['#ffbe44', '#ff9389', '#ff95e0', '#dda9ff', '#6adeff', '#7df2b7'];

export function gokyuzum({ tur, mino, gemi, ikinciGemi, ses, goster, geri }: Sahne) {
  const g = izgara(tur);
  const w = g.sutun - 1, hgt = g.satir - 1;
  const anahtar = 'minkino-gokyuzum-v1-' + tur;
  let ham = null;
  try { ham = localStorage.getItem(anahtar); } catch { /* Oturum belleği */ }
  const defter = gokDefteriniOku(ham, g);
  let yol = defter.yollar[defter.sayfa];
  let silinen: Nokta[] = [];
  let durdur: (() => void) | undefined;
  let cizim: { id: number; son: Nokta; bas: number } | undefined;
  let onerilen: HTMLElement | undefined;
  let ikiz: ReturnType<typeof ikizUcus> | undefined;
  let esGemi: HTMLElement | undefined;
  let bekleme = 0, donus = 0;
  const dugmeler: HTMLButtonElement[] = [];
  const btn = (sinif: string, ad: string, ikon: string, sec: () => void) =>
    h<'button'>(`button.yr-yuvarlak.${sinif}`, { type: 'button', 'aria-label': ad, onclick: sec }, svg(ikon));

  const don = btn('gy-don', cevir('Yıldız Rotası’na dön', 'Back to Star Trail'), CIZIM.geri, () => { if (!cizimeDon()) geri(); });
  const once = btn('gy-once', cevir('Önceki çizim', 'Previous drawing'), CIZIM.onceki, () => sayfa(-1));
  const sonra = btn('gy-sonra', cevir('Sonraki çizim', 'Next drawing'), CIZIM.sonraki, () => sayfa(1));
  const adet = h('span.yr-sayi');
  const ad = h('span', {}, cevir('Gökyüzüm', 'My sky'));
  const baslik = h('div.gy-baslik', { role: 'status' }, svg(ISARET.yildizDolu), ad, adet);
  const ust = h('div.yr-ust.gy-ust', {}, don, h('div.gy-sayfalar', {}, once, baslik, sonra), ses);
  const ezgi = btn('gy-cal', cevir('Yıldızları çal', 'Play the stars'), CIZIM.nota, cal);
  const al = btn('gy-geri-al', cevir('Son yıldızı geri al', 'Undo last star'), CIZIM.geriAl, geriAl);
  const sil = btn('gy-sil', cevir('Çizimi sil', 'Erase drawing'), CIZIM.silgi, temizle);
  const ayna = btn('gy-ikiz', cevir('İkiz uçuş', 'Twin flight'), CIZIM.ayna, eslestir);
  const ip = btn('gy-ip', cevir('Eşini göster', 'Show the reflection'), CIZIM.goz, () => ipucu());
  const yine = btn('gy-yine', cevir('Yeniden eşleştir', 'Match again'), CIZIM.yeniden, () => {
    durdur?.();
    ikiz?.yeniden();
    guncelle();
  });
  const ciz = btn('gy-ciz', cevir('Çizime dön', 'Back to drawing'), CIZIM.kalem, () => cizimeDon());
  const panel = h('div.gy-panel', {}, ezgi, ayna, al, sil, ip, yine, ciz);
  const mesaj = h('div.yr-mesaj', { role: 'status' });
  const iz = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  iz.setAttribute('aria-hidden', 'true');
  iz.setAttribute('viewBox', '0 0 ' + w + ' ' + hgt);
  iz.setAttribute('preserveAspectRatio', 'none');
  const cizgi = document.createElementNS(iz.namespaceURI!, 'polyline');
  cizgi.setAttribute('vector-effect', 'non-scaling-stroke');
  iz.append(cizgi);
  gemi.hidden = true;
  const gok = h('div.gy-ag', {}, iz, gemi);
  const tahta = h('div.gy-tahta', {}, gok);
  const alan = h('div.gy-alan', {}, tahta, mesaj);
  const el = h('div.gy-ekran', {}, ust, h('div.gy-oyun', {}, mino, alan, panel));
  const dugme = (p: Nokta) => dugmeler[p[1] * g.sutun + p[0]];
  const yer = (el: HTMLElement, p: Nokta) => {
    el.style.left = 100 * p[0] / w + '%';
    el.style.top = 100 * p[1] / hgt + '%';
  };
  function kaydet() {
    try { localStorage.setItem(anahtar, JSON.stringify(defter)); } catch { /* Sayfa açıkken çizmeye devam. */ }
  }
  function boyutlandir() {
    if (cizim) birak(true);
    const hucre = Math.min(tahta.clientWidth / g.sutun, tahta.clientHeight / g.satir);
    if (hucre < 1) return;
    gok.style.width = hucre * w + 'px';
    gok.style.height = hucre * hgt + 'px';
    gok.style.setProperty('--hucre', hucre + 'px');
  }
  function hatirlatmayiKaldir() {
    window.clearTimeout(bekleme);
    onerilen?.classList.remove('gy-oneri');
    onerilen = undefined;
    ezgi.classList.remove('yr-bekliyor');
  }
  function ipucu(sesli = true) {
    if (durdur || cizim || document.hidden) return;
    if (ikiz) { ikiz.ipucu(); return; }
    hatirlatmayiKaldir();
    goster();
    if (yol.length >= 2) {
      ezgi.classList.add('yr-bekliyor');
    } else {
      const ilk = yol[0];
      const p: Nokta = ilk ? [ilk[0] < w / 2 ? ilk[0]+1 : ilk[0]-1, ilk[1] ? ilk[1]-1 : 1] : [1, hgt-1];
      onerilen = dugme(p);
      onerilen.classList.add('gy-oneri');
      if (sesli) void konus('Noktaları birleştir!');
    }
  }
  function eslestir() {
    if (ikiz || cizim || durdur || yol.length < 2) return;
    hatirlatmayiKaldir();
    sus();
    efekt.sayfa();
    goster();
    el.classList.add('gy-eslestir');
    ad.textContent = cevir('İkiz uçuş', 'Twin flight');
    don.setAttribute('aria-label', cevir('Gökyüzüm’e dön', 'Back to My sky'));
    ikiz = ikizUcus({g, yol, iz, dugme, mesaj, adet, goster, bitti: cal});
    guncelle();
    ip.focus({preventScroll:true});
  }
  function cizimeDon() {
    if (!ikiz) return false;
    durdur?.();
    ikiz.kapat();
    ikiz = undefined;
    esGemi?.remove();
    esGemi = undefined;
    el.classList.remove('gy-eslestir');
    ad.textContent = cevir('Gökyüzüm', 'My sky');
    don.setAttribute('aria-label', cevir('Yıldız Rotası’na dön', 'Back to Star Trail'));
    guncelle();
    ayna.focus({preventScroll:true});
    return true;
  }
  function guncelle() {
    al.hidden = sil.hidden = once.hidden = sonra.hidden = !!ikiz;
    ayna.hidden = !!ikiz || yol.length < 2;
    ayna.disabled = !!durdur || !!cizim;
    ciz.hidden = !ikiz;
    ip.hidden = !ikiz || ikiz.tamam();
    yine.hidden = !ikiz?.tamam();
    ezgi.hidden = !!ikiz && !ikiz.tamam();
    if (ezgi.getAttribute('aria-pressed') !== String(!!durdur)) ezgi.querySelector('.ikon')!.innerHTML = durdur ? CIZIM.duraklat : CIZIM.nota;
    ezgi.setAttribute('aria-pressed', String(!!durdur));
    ezgi.setAttribute('aria-label', durdur ? cevir('Ezgiyi durdur', 'Stop the tune') : cevir('Yıldızları çal', 'Play the stars'));
    if (ikiz) return;
    adet.textContent = (defter.sayfa + 1) + ' / ' + defter.yollar.length;
    el.dataset.adet = String(yol.length);
    el.dataset.sayfa = String(defter.sayfa);
    cizgi.setAttribute('points', yol.map(p => p.join(',')).join(' '));
    for (const d of dugmeler) d.classList.remove('gy-secildi', 'gy-son');
    for (const p of yol) dugme(p).classList.add('gy-secildi');
    if (yol.length) dugme(yol[yol.length-1]).classList.add('gy-son');
    const geriYukle = !yol.length && silinen.length > 0;
    ezgi.disabled = yol.length < 2 || !!cizim;
    al.disabled = (!yol.length && !geriYukle) || !!durdur || !!cizim;
    sil.disabled = !yol.length || !!durdur || !!cizim;
    al.setAttribute('aria-label', geriYukle ? cevir('Çizimi geri getir', 'Restore drawing') : cevir('Son yıldızı geri al', 'Undo last star'));
    al.classList.toggle('gy-geri-yukle', geriYukle);
    mesaj.textContent = durdur ? cevir('Yıldızların ezgisi', 'Your star tune') :
      yol.length < 2 ? cevir('Yıldızları birleştir', 'Connect the stars') :
      yol.length === g.sinir ? cevir('Ezgini dinle', 'Play your tune') : cevir('Çiz veya dinle', 'Draw or listen');
    hatirlatmayiKaldir();
    if (!durdur && !cizim && !document.hidden) bekleme = window.setTimeout(() => ipucu(false), yol.length ? 4500 : 1200);
  }
  function sayfa(fark: number) {
    if (cizim || ikiz) return;
    durdur?.();
    defter.sayfa = (defter.sayfa + fark + defter.yollar.length) % defter.yollar.length;
    yol = defter.yollar[defter.sayfa];
    silinen = [];
    efekt.sayfa();
    guncelle();
    kaydet();
  }
  function geriAl() {
    if (durdur || cizim || ikiz || (!silinen.length && !yol.length)) return;
    if (yol.length) yol.pop();
    else { yol.push(...silinen); silinen = []; }
    efekt.dokunma();
    guncelle();
    kaydet();
  }
  function temizle() {
    if (durdur || cizim || ikiz || !yol.length) return;
    silinen = yol.splice(0);
    efekt.sayfa();
    guncelle();
    kaydet();
  }
  function ekle(noktalar: Nokta[]) {
    const once = yol.length;
    for (const p of noktalar) {
      if (eklenebilir(yol, p, g)) yol.push(p);
    }
    if (once === yol.length) return;
    const p = yol[yol.length - 1];
    efekt.nota(perde(p[1], hgt));
    guncelle();
  }
  function cal() {
    if (durdur) { durdur(); return; }
    if (cizim || yol.length < 2 || (ikiz && !ikiz.tamam())) return;
    if (ikiz && !esGemi) {
      esGemi = ikinciGemi();
      esGemi.hidden = true;
      esGemi.classList.add('gy-es-roket');
      gok.append(esGemi);
    }
    sus();
    goster();
    let vurgu: HTMLElement | undefined, esVurgu: HTMLElement | undefined;
    durdur = ezgiyiCal(yol, hgt, {
      konum(p, derece) {
        gemi.hidden = false;
        yer(gemi, p);
        if (derece !== undefined) {
          const fark = (derece - donus) % 360;
          donus += fark > 180 ? fark - 360 : fark < -180 ? fark + 360 : fark;
          gemi.style.rotate = donus + 'deg';
        }
        if (ikiz && esGemi) {
          const q = ikiz.yansit(p);
          yer(esGemi, q);
          // Aynanın üzerinde tek roket görünsün.
          esGemi.hidden = Math.hypot(p[0] - q[0], p[1] - q[1]) < .56;
          esGemi.style.rotate = ((ikiz.yatay ? 180 : 0) - donus) + 'deg';
        }
      },
      vurgu(i) {
        vurgu?.classList.remove('yr-nota');
        vurgu = dugme(yol[i]);
        vurgu.classList.add('yr-nota');
        esVurgu?.classList.remove('yr-nota');
        if (ikiz) {
          const es = ikiz.yansit(yol[i]);
          esVurgu = dugme(es);
          esVurgu.classList.add('yr-nota');
          if (es[1] !== yol[i][1]) efekt.nota(perde(es[1], hgt));
        }
      },
      bitti() {
        durdur = undefined;
        gemi.hidden = true;
        if (esGemi) esGemi.hidden = true;
        esVurgu?.classList.remove('yr-nota');
        vurgu?.classList.remove('yr-nota');
        guncelle();
      },
    });
    guncelle();
  }
  // Dokunma bir bütün olarak işlenir. İptalde yalnız yarıda kalan çizgi geri alınır.
  function hedef(e: PointerEvent): Nokta {
    const r = gok.getBoundingClientRect();
    return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * hgt / r.height];
  }
  function birak(iptal: boolean) {
    if (!cizim) return;
    const { id, bas } = cizim;
    cizim = undefined;
    if (tahta.hasPointerCapture(id)) tahta.releasePointerCapture(id);
    if (iptal) yol.length = bas;
    else if (yol.length > bas) { silinen = []; kaydet(); }
    guncelle();
  }
  function hareket(e: PointerEvent) {
    if (!cizim || e.pointerId !== cizim.id) return;
    const p = hedef(e);
    ekle(gecilenYildizlar(cizim.son, p, g));
    cizim.son = p;
  }
  tahta.addEventListener('pointerdown', e => {
    if (ikiz || cizim || durdur || !e.isPrimary || e.button !== 0) return;
    if (yol.length >= g.sinir) { ipucu(false); return; }
    tahta.setPointerCapture(e.pointerId);
    const p = hedef(e);
    cizim = { id: e.pointerId, son: p, bas: yol.length };
    // Her hücrenin tamamına tek dokunulabilir. Sürüklemede daha dar tut ki komşusu seçilmesin.
    const ilk: Nokta = [Math.round(p[0]), Math.round(p[1])];
    ekle([ilk]);
  });
  tahta.addEventListener('pointermove', hareket);
  tahta.addEventListener('pointerup', e => {
    if (e.pointerId !== cizim?.id) return;
    hareket(e);
    birak(false);
  });
  for (const tur of ['pointercancel', 'lostpointercapture'] as const) {
    tahta.addEventListener(tur, e => { if (e.pointerId === cizim?.id) birak(true); });
  }
  for (let y = 0; y <= hgt; y++) for (let x = 0; x <= w; x++) {
    const p: Nokta = [x, y];
    const ad = cevir('Yıldız ', 'Star ') + (x+1) + ', ' + (y+1);
    const d = h('button.gy-nokta', { type: 'button', 'aria-label': ad, 'data-p': p.join(',') }, svg(ISARET.yildiz));
    d.style.setProperty('--nota', RENK[perde(y, hgt)]);
    yer(d, p);
    d.addEventListener('click', e => {
      if (ikiz) {
        if (!durdur) ikiz.sec(p);
        return;
      }
      // Klavye ve ekran okuyucu. Dokunma ve fare pointer olaylarıyla işlendi.
      if (e.detail || cizim || durdur || !eklenebilir(yol, p, g)) return;
      ekle([p]);
      silinen = [];
      kaydet();
    });
    d.addEventListener('keydown', e => {
      const komut: Record<string, Nokta> = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
      if (!Object.hasOwn(komut, e.key)) return;
      e.preventDefault();
      const yon = komut[e.key];
      const q: Nokta = [x + yon[0], y + yon[1]];
      if (eklenebilir([], q, g)) dugme(q).focus({ preventScroll: true });
    });
    dugmeler.push(d);
    gok.append(d);
  }
  const boyut = new ResizeObserver(boyutlandir);
  boyut.observe(tahta);
  guncelle();
  return {
    el, ipucu, geriAl, cizimeDon,
    gorunurluk() {
      ikiz?.guncelle();
      if (document.hidden) {
        durdur?.();
        birak(true);
        hatirlatmayiKaldir();
      } else guncelle();
    },
    kapat() {
      durdur?.();
      birak(true);
      hatirlatmayiKaldir();
      ikiz?.kapat();
      boyut.disconnect();
      el.remove();
    },
  };
}
