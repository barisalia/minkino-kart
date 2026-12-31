import { cevir } from '../../src/dil';
import { efekt, konus, sus } from '../../src/audio/ses';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { geriDinle } from '../../src/kabuk/yon';
import { h, svg, sure } from '../../src/ui/dom';
import { azHareket } from '../../src/ui/hareket';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { sesDugmesi } from '../../src/ui/ortak';
import type { Ekran, Uygulama } from '../../src/uygulama';
import { canliCizim } from './canlandir';
import { boyalariKoy, sonEser, type MuzeEseri } from './muze';
import { resim, yasModu } from './resimler';
import { gokyuzum } from './gokyuzum';
import { yildizAynasi } from './yildiz-aynasi';
import { ezgiyiCal } from './gok-ezgisi';
import { YILDIZ } from './yildiz';
import { asama, perde, kapasite, kaydiOku, rotalar, ucus, YONLER, type Nokta, type Yon } from './rota';
import roket from '../../assets/matematik/roket-geri-sayim/roket.webp';
import alev from '../../assets/matematik/roket-geri-sayim/alev.webp';
import './yildiz-rotasi.css';
import './gokyuzum.css';
import './yildiz-aynasi.css';

const POZLAR = import.meta.glob<string>('../../assets/canlan/yildiz-rotasi/mino-*.webp',
  { eager: true, query: '?url', import: 'default' });
const SVG = 'http://www.w3.org/2000/svg';
const yonAdi = (y: Yon) => cevir(YONLER[y][0], YONLER[y][1]);
const ok = (y: Yon) => {
  // çizilmiş ok sağa bakar; yönler yukarıdan saat yönünde sayılır
  const simge = svg(ISARET.ileri, 'yr-ok');
  simge.style.rotate = y * 45 - 90 + 'deg';
  return simge;
};
function dugme(sinif: string, ad: string, ic: HTMLElement, is: () => void) {
  return h(`button.${sinif}`, { type: 'button', 'aria-label': ad, onclick: is }, ic);
}

function ucacakResim(eser?: MuzeEseri) {
  if (eser && eser.parcalar.length && eser.donusum.s > 0) {
    const c = canliCizim(resim('roket')!, eser.parcalar, eser.donusum, eser);
    const el = h('div.yr-roket.yr-benim', { 'aria-hidden': 'true' }, c.el);
    // Rota hareketi kendi yönetir. Müzede serbestçe yükselen animasyonu burada başlatma.
    boyalariKoy(eser, c);
    return el;
  }
  return h('div.yr-roket', { 'aria-hidden': 'true' },
    h('img.yr-alev', { src: alev, alt: '' }), h('img.yr-govde', { src: roket, alt: '' }));
}

export function yildizRotasi(app: Uygulama): Ekran {
  const yas = menuYasiOku() ?? 3;
  const tur = asama(yas);
  const tum = rotalar(tur);
  const anahtar = 'minkino-yildiz-rotasi-v1-' + tur;
  let ham = null;
  try { ham = localStorage.getItem(anahtar); } catch { /* gizli sekme */ }
  const kayit = kaydiOku(tur, ham);
  let { sira, adim } = kayit;
  const biten = new Set(kayit.biten);
  let rota = tum[sira];
  let komutlar: Yon[] = [];
  let asildi = false, ucuyor = false, kapandi = false;
  let kare = 0, pozZamani = 0, ipucuZamani = 0;
  let nesil = 0;
  let roketAci = 0;
  let yardim = false;
  let atolye: ReturnType<typeof gokyuzum | typeof yildizAynasi> | undefined;
  let aynaAcik = false;
  let ezgiyiDurdur: (() => void) | undefined;
  let eseri: MuzeEseri | undefined;
  try { eseri = sonEser('roket'); } catch { /* Hasarlı bir kayıt uçuşu engellemesin. */ }
  const gemi = ucacakResim(eseri);
  const pozlar = Array.from({ length: 6 }, (_, i) => h('img', {
    src: POZLAR['../../assets/canlan/yildiz-rotasi/mino-' + i + '.webp'], alt: '', hidden: i !== 0, draggable: 'false',
  }));
  const mino = h('button.yr-mino', { type: 'button', 'aria-label': cevir('Mino’dan yardım al', 'Ask Mino for help'), onclick: () => ipucu(true) }, ...pozlar);
  const ad = h('span.yr-ad');
  const sayi = h('span.yr-sayi');
  const baslik = h('button.od-genis.yr-baslik', { type: 'button', 'aria-label': cevir('Yıldız Defteri', 'Star book'), onclick: defter },
    svg(ISARET.album), ad, sayi);
  const geri = dugme('yr-yuvarlak', cevir('Resimlere dön', 'Back to drawings'), svg(CIZIM.geri), cik);
  const kalem = dugme('yr-yuvarlak', cevir('Kendi roketini çiz', 'Draw your own rocket'),
    svg(CIZIM.kalem), () => {
      app.git('ciz', { id: 'roket', mod: yasModu(Math.max(yas, 3)) });
    });
  const ses = sesDugmesi();
  const serbest = dugme('yr-yuvarlak.yr-serbest', cevir('Kendi gökyüzünü çiz', 'Draw your own sky'), svg(CIZIM.yildiz), () => atolyeAc(false));
  const ayna = dugme('yr-yuvarlak.yr-ayna', cevir('Yıldız Aynası', 'Mirror Stars'), svg(CIZIM.ayna), () => atolyeAc(true));
  const ust = h('div.yr-ust', {}, geri, serbest, ayna, baslik, kalem, ses);
  const iz = document.createElementNS(SVG, 'svg');
  iz.classList.add('yr-iz');
  iz.setAttribute('aria-hidden', 'true');
  const bicim = document.createElementNS(SVG, 'polygon');
  const yol = h('div.yr-yol', { 'aria-hidden': 'true' });
  const cizgi = document.createElementNS(SVG, 'polyline');
  const canli = document.createElementNS(SVG, 'line');
  iz.append(bicim, cizgi, canli);
  const yildizlar = h('div.yr-yildizlar');
  const gok = h('div.yr-gok', {}, yol, iz, yildizlar, gemi);
  const yazi = h('div.yr-mesaj', { role: 'status' });
  const alan = h('div.yr-alan', {}, gok, yazi);
  const yonTuslari = h('div.yr-yonler');
  const kutular = h('div.yr-kutular');
  const geriAl = dugme('yr-sil', cevir('Son oku geri al', 'Undo the last arrow'), svg(CIZIM.geriAl), () => {
    if (ucuyor || !komutlar.length) return;
    komutlar.pop();
    efekt.dokunma();
    guncelle();
  });
  const firla = dugme('yr-firla', cevir('Roketi uçur', 'Launch rocket'), svg(CIZIM.oynat), oynat);
  const kumanda = h('div.yr-kumanda', {}, h('div.yr-plan', {}, kutular, geriAl), yonTuslari);
  const yine = dugme('yr-yine', cevir('Yeniden çiz', 'Draw again'), svg(CIZIM.yeniden), () => basla(sira));
  const devam = dugme('yr-devam', cevir('Sonraki şekil', 'Next shape'), svg(CIZIM.ileri), () => {
    if (sira + 1 < tum.length) basla(sira + 1);
    else defter();
  });
  const dinle = dugme('yr-ezgi', cevir('Şeklin ezgisini dinle', 'Hear the shape’s tune'), svg(CIZIM.dinle), ezgi);
  dinle.setAttribute('aria-pressed', 'false');
  const son = h('div.yr-son', { hidden: true }, devam, dinle, yine);
  const oyun = h('div.yr-oyun', {}, mino, alan, kumanda, son);
  const el = h('div.yr-ekran', { 'data-tur': tur }, ust, oyun);
  let kitap: HTMLElement | undefined;
  const dugmeler = new Map<string, HTMLButtonElement>();
  const tuslar = new Map<Yon, HTMLButtonElement>();
  const kod = (p: Nokta) => p.join(',');
  const yer = (p: Nokta) => ({ x: 100 * p[0] / rota.genislik + '%', y: 100 * p[1] / rota.yukseklik + '%' });
  const ciz = (n: Nokta[]) => n.map(kod).join(' ');

  /** Gidilecek yol: her parçada çizilmiş kesik hattın eşit aralıklı çizgileri. Birim kare aralığıdır (--kare). */
  function yolCiz() {
    yol.replaceChildren(...rota.komutlar.map((_, i) => {
      const [a, b] = [rota.noktalar[i], rota.noktalar[i + 1]];
      const boy = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const { x, y } = yer(a);
      return h('span', { style: `left:${x};top:${y};--boy:${boy};rotate:${Math.atan2(b[1] - a[1], b[0] - a[0])}rad` },
        ...Array.from({ length: Math.max(1, Math.round((boy - .5) * 4.4)) }, () => h('i')));
    }));
  }
  function kaydet() {
    const secim = asildi ? (sira + 1) % tum.length : sira;
    try { localStorage.setItem(anahtar, JSON.stringify({ sira: secim, adim: asildi ? 0 : adim, biten: [...biten] })); }
    catch { /* Oturum açıkken kaldığı yer korunur. */ }
  }
  function poz(i: number) {
    pozlar.forEach((r, k) => { r.hidden = i !== k; });
  }
  function goster() {
    window.clearTimeout(pozZamani);
    if (azHareket() || document.hidden) return;
    const sira = [1, 2, 3, 4, 3, 5, 0];
    const sureler = [150, 155, 550, 125, 170, 180];
    function gec(i: number) {
      if (kapandi || kitap || document.hidden) return;
      poz(sira[i]);
      if (i < sureler.length) pozZamani = window.setTimeout(() => gec(i + 1), sureler[i]);
    }
    gec(0);
  }
  function dur() {
    ezgiyiDurdur?.();
    nesil++;
    cancelAnimationFrame(kare);
    window.clearTimeout(pozZamani);
    window.clearTimeout(ipucuZamani);
    ucuyor = false;
    el.classList.remove('yr-ucuyor', 'yr-hata');
    canli.style.visibility = 'hidden';
    poz(0);
  }
  function hatirlat(ms = 6200) {
    window.clearTimeout(ipucuZamani);
    if (!asildi && !ucuyor && !kitap && !atolye && !document.hidden) ipucuZamani = window.setTimeout(() => ipucu(false), ms);
  }
  function ipucu(sesli: boolean) {
    if (atolye) { atolye.ipucu(sesli); return; }
    if (ucuyor || kitap || kapandi || ezgiyiDurdur) return;
    window.clearTimeout(ipucuZamani);
    goster();
    if (asildi) {
      if (sesli) void konus(rota.kayit ?? 'Harika!');
      return;
    }
    yardim = true;
    if (sesli) {
      efekt.tink();
      void konus(tur === 'dokun' ? 'Noktaları birleştir!' : 'Yolu takip et!');
    }
    guncelle();
  }
  function boyutlandir() {
    const w = alan.clientWidth, h = alan.clientHeight;
    if (w < 1 || h < 1) return;
    const bosluk = Math.min(62, Math.max(32, Math.min(w, h) * .14));
    const aralik = Math.max(1, Math.min((w - bosluk * 2) / rota.genislik, (h - bosluk * 2 - 15) / rota.yukseklik));
    gok.style.setProperty('--kare', aralik + 'px');
    gok.style.width = aralik * rota.genislik + 'px';
    gok.style.height = aralik * rota.yukseklik + 'px';
    const boyut = Math.min(tur === 'dokun' ? 84 : 68, Math.max(26, aralik * .83), bosluk * 1.66);
    gok.style.setProperty('--yildiz', boyut + 'px');
    gok.style.setProperty('--roket', Math.max(40, boyut * 1.35) + 'px');
  }
  function gemiyiKoy(p: Nokta, yeniAci?: number) {
    const { x, y } = yer(p);
    gemi.style.left = x;
    gemi.style.top = y;
    if (yeniAci !== undefined) {
      // Sola dönerken en kısa yayı seç. 315° → 0° tam tur atmaz.
      const fark = (yeniAci - roketAci) % 360;
      roketAci += fark > 180 ? fark - 360 : fark < -180 ? fark + 360 : fark;
      gemi.style.rotate = roketAci + 'deg';
    }
  }
  function basla(no: number, ilk = false) {
    dur();
    sira = no;
    rota = tum[sira];
    if (!ilk) adim = 0;
    komutlar = [];
    asildi = false;
    yardim = false;
    el.dataset.sira = String(sira);
    el.style.setProperty('--resim', rota.renk);
    ad.textContent = cevir('Yıldız Rotası', 'Star Trail');
    sayi.textContent = (sira + 1) + ' / ' + tum.length;
    iz.setAttribute('viewBox', '0 0 ' + rota.genislik + ' ' + rota.yukseklik);
    yolCiz();
    bicim.setAttribute('points', rota.kapali ? ciz(rota.noktalar) : '');
    yildizlar.replaceChildren();
    dugmeler.clear();
    rota.noktalar.forEach((p, i) => {
      const id = kod(p);
      if (dugmeler.has(id)) return;
      const d = dugme('yr-yildiz', cevir('Yıldız ', 'Star ') + (i + 1), svg(YILDIZ, 'cift-yildiz'), () => hedefSec(id));
      const { x, y } = yer(p);
      d.style.left = x;
      d.style.top = y;
      d.dataset.nokta = id;
      dugmeler.set(id, d);
      yildizlar.append(d);
    });
    // İlk kez girildiğinde de, kayıtlı şekle dönüldüğünde de kalkış noktası aynıdır.
    boyutlandir();
    gemiyiKoy(rota.noktalar[adim], rota.komutlar[adim] * 45);
    guncelle();
    kaydet();
    hatirlat(1800);
    if (ilk) void konus(tur === 'dokun' ? 'Noktaları birleştir!' : 'Yolu takip et!');
    else efekt.sayfa();
  }
  function hedefSec(id: string) {
    if (ucuyor || kitap) return;
    if (asildi) {
      if (ezgiyiDurdur) return;
      const p = rota.noktalar.find(n => kod(n) === id)!;
      efekt.nota(perde(p[1], rota.yukseklik));
      if (!azHareket()) dugmeler.get(id)?.querySelector('.ikon')?.animate(
        [{ scale: 1 }, { scale: 1.32 }, { scale: 1 }], { duration: 380 });
      return;
    }
    // Büyük çocuk yıldızı gösterdiğinde Mino oku işaret eder. Komutu çocuk seçer.
    if (tur !== 'dokun') { ipucu(false); return; }
    const i = adim + komutlar.length;
    if (rota.noktalar[i + 1] && kod(rota.noktalar[i + 1]) === id) ekle(rota.komutlar[i]);
    else {
      efekt.baloncuk();
      ipucu(false);
    }
  }
  function guncelle() {
    el.dataset.adim = String(adim);
    el.classList.toggle('yr-bitti', asildi);
    el.classList.toggle('yr-ucuyor', ucuyor);
    el.classList.toggle('yr-yardim', yardim);
    [...yol.children].forEach((p, i) => p.classList.toggle('yr-gecti', i < adim));
    cizgi.setAttribute('points', ciz(rota.noktalar.slice(0, adim + 1)));
    // Yanlış bir komut henüz gidilmeyen bir yıldızı seçili gösteremez.
    const plan = ucus(rota, adim, komutlar);
    const secilen = plan.adim;
    const duzelt = yardim && plan.hata !== null;
    const hazir = komutlar.length >= kapasite(sira, adim, tur);
    const hedef = !asildi && !ucuyor && (!hazir || duzelt) && rota.noktalar[secilen + 1] ? kod(rota.noktalar[secilen + 1]) : '';
    const gecmis = new Set(rota.noktalar.slice(0, adim + 1).map(kod));
    const bekleyen = new Set(rota.noktalar.slice(adim + 1, secilen + 1).map(kod));
    for (const [id, d] of dugmeler) {
      d.classList.toggle('yr-gecildi', gecmis.has(id));
      d.classList.toggle('yr-secildi', bekleyen.has(id));
      d.classList.toggle('yr-hedef', hedef === id);
      d.tabIndex = asildi || hedef === id ? 0 : -1;
      if (hedef === id) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    }
    for (const [y, tus] of tuslar) {
      tus.classList.toggle('yr-oneri', yardim && !duzelt && !hazir && rota.komutlar[secilen] === y);
      // Dört yaşta yalnız gereken ok ailesini göster. Doğru ve ters yön hep beraber bulunur.
      tus.hidden = tur === 'yon' ? y % 2 !== rota.komutlar[adim] % 2 :
        y % 2 === 1 && !rota.komutlar.some(komut => komut % 2 === 1);
      tus.disabled = hazir || ucuyor;
    }
    kutular.replaceChildren();
    for (let i = 0; i < kapasite(sira, adim, tur); i++) {
      const y = komutlar[i];
      const kutu = h('span.yr-kutu', { 'aria-label': y === undefined ? String(i + 1) : yonAdi(y) }, y === undefined ? String(i + 1) : ok(y));
      kutu.classList.toggle('yr-duzelt', duzelt && adim + i === secilen);
      kutular.append(kutu);
    }
    firla.disabled = !komutlar.length || ucuyor;
    geriAl.disabled = !komutlar.length || ucuyor;
    firla.classList.toggle('yr-bekliyor', !duzelt && !ucuyor && hazir);
    geriAl.classList.toggle('yr-bekliyor', duzelt);
    kumanda.hidden = tur === 'dokun' || asildi;
    son.hidden = !asildi;
    yazi.textContent = asildi ? cevir(rota.ad, rota.en) :
      tur === 'dokun' ? cevir('Parlayan yıldıza dokun', 'Tap the shining star') :
      duzelt ? cevir('Son oku geri al', 'Undo the last arrow') :
      hazir ? cevir('Uçur!', 'Launch!') :
      tur === 'plan' ? cevir('Okları diz, roketi uçur', 'Plan a path and launch') :
      cevir('Yıldızı gösteren oku bul', 'Find the arrow to the star');
  }
  function ekle(y: Yon) {
    if (ucuyor || asildi || kitap || komutlar.length >= kapasite(sira, adim, tur)) return;
    yardim = false;
    komutlar.push(y);
    if (tur !== 'plan') { oynat(); return; }
    efekt.secim();
    guncelle();
    hatirlat();
  }

  function ilerle(a: Nokta, b: Nokta, hata: boolean, sonra: () => void) {
    const surum = nesil;
    const mesafe = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const zaman = azHareket() ? 0 : sure(hata ? 460 : Math.min(670, 265 + 75 * mesafe));
    let baslangic: number | undefined;
    if (!hata) {
      canli.setAttribute('x1', String(a[0]));
      canli.setAttribute('y1', String(a[1]));
    }
    function animasyon(t: number) {
      if (kapandi || nesil !== surum) return;
      baslangic ??= t;
      const oran = zaman ? Math.min(1, (t - baslangic) / zaman) : 1;
      const miktar = hata ? Math.sin(oran * Math.PI) * .23 : oran * oran * (3 - 2 * oran);
      const p: Nokta = [a[0] + (b[0] - a[0]) * miktar, a[1] + (b[1] - a[1]) * miktar];
      gemiyiKoy(p);
      if (!hata) {
        canli.style.visibility = 'visible';
        canli.setAttribute('x2', String(p[0]));
        canli.setAttribute('y2', String(p[1]));
      }
      if (oran < 1) kare = requestAnimationFrame(animasyon);
      else {
        canli.style.visibility = 'hidden';
        sonra();
      }
    }
    kare = requestAnimationFrame(animasyon);
  }

  function oynat() {
    if (!komutlar.length || ucuyor || asildi || kitap) return;
    window.clearTimeout(ipucuZamani);
    ucuyor = true;
    yardim = false;
    const sonuc = ucus(rota, adim, komutlar);
    guncelle();
    if (tur === 'plan') efekt.ucus();
    function adimAt() {
      const y = komutlar[0];
      const p = rota.noktalar[adim];
      gemiyiKoy(p, y * 45);
      if (adim === sonuc.adim) {
        // İlk ters komut yalnızca kısa bir deneme yapar. Başarılı çizgiler silinmez.
        el.classList.add('yr-hata');
        const aci = y * Math.PI / 4;
        efekt.yanlis();
        ilerle(p, [p[0] + Math.sin(aci), p[1] - Math.cos(aci)], true, () => {
          komutlar = [];
          ucuyor = false;
          el.classList.remove('yr-hata');
          gemiyiKoy(p, rota.komutlar[adim] * 45);
          ipucu(false);
        });
        return;
      }
      ilerle(p, rota.noktalar[adim + 1], false, () => {
        adim++;
        komutlar.shift();
        efekt.nota(perde(rota.noktalar[adim][1], rota.yukseklik));
        ucuyor = komutlar.length > 0;
        asildi = adim === rota.komutlar.length;
        if (asildi) {
          biten.add(sira);
          ad.textContent = cevir(rota.ad, rota.en);
          goster();
          efekt.dogru();
          void konus(rota.kayit ?? 'Harika!');
        }
        kaydet();
        guncelle();
        if (ucuyor) adimAt();
        else hatirlat();
      });
    }
    adimAt();
  }
  function ezgi() {
    if (!asildi || kitap || kapandi) return;
    if (ezgiyiDurdur) { ezgiyiDurdur(); return; }
    sus();
    let parlak: HTMLElement | undefined;
    const sakin = azHareket();
    dinle.setAttribute('aria-pressed', 'true');
    dinle.querySelector('.ikon')!.innerHTML = CIZIM.duraklat;
    dinle.setAttribute('aria-label', cevir('Ezgiyi durdur', 'Stop the tune'));
    el.classList.toggle('yr-dinliyor', !sakin);
    if (!sakin) goster();
    ezgiyiDurdur = ezgiyiCal(rota.noktalar, rota.yukseklik, {
      konum: gemiyiKoy,
      vurgu(i) {
        parlak?.classList.remove('yr-nota');
        parlak = dugmeler.get(kod(rota.noktalar[i]));
        parlak?.classList.add('yr-nota');
      },
      bitti() {
        ezgiyiDurdur = undefined;
        parlak?.classList.remove('yr-nota');
        el.classList.remove('yr-dinliyor');
        dinle.setAttribute('aria-pressed', 'false');
        dinle.querySelector('.ikon')!.innerHTML = CIZIM.dinle;
        dinle.setAttribute('aria-label', cevir('Şeklin ezgisini dinle', 'Hear the shape’s tune'));
      },
    });
  }
  // Dersteki yarım plan yerinde kalır. Çizimler ayrı bir defterde saklanır.
  function atolyeAc(aynaMi: boolean) {
    if (atolye || kitap || ucuyor) return;
    dur();
    sus();
    efekt.sayfa();
    ust.hidden = oyun.hidden = true;
    aynaAcik = aynaMi;
    const sahne = { tur, mino, ses, gemi: ucacakResim(eseri), goster, geri: cik };
    atolye = aynaMi ? yildizAynasi(sahne) : gokyuzum({ ...sahne, ikinciGemi: () => ucacakResim(eseri) });
    el.append(atolye.el);
    atolye.el.querySelector<HTMLElement>('.gy-don')?.focus({ preventScroll: true });
  }
  function atolyeKapat() {
    if (!atolye) return;
    atolye.kapat();
    atolye = undefined;
    dur();
    sus();
    oyun.prepend(mino);
    ust.append(ses);
    ust.hidden = oyun.hidden = false;
    boyutlandir();
    hatirlat();
    (aynaAcik ? ayna : serbest).focus({ preventScroll: true });
  }
  function defteriKapat() {
    kitap?.remove();
    kitap = undefined;
    oyun.inert = ust.inert = false;
    hatirlat();
    baslik.focus({ preventScroll: true });
  }
  function defter() {
    if (ucuyor || kitap) return;
    dur();
    sus();
    efekt.sayfa();
    const geri = dugme('yr-yuvarlak', cevir('Kapat', 'Close'), svg(CIZIM.kapat), defteriKapat);
    const pano = h('div.yr-ornekler');
    tum.forEach((r, i) => {
      const ornek = document.createElementNS(SVG, 'svg');
      ornek.setAttribute('viewBox', '-.35 -.35 ' + (r.genislik + .7) + ' ' + (r.yukseklik + .7));
      ornek.setAttribute('aria-hidden', 'true');
      const yol = document.createElementNS(SVG, 'polyline');
      yol.setAttribute('points', ciz(r.noktalar));
      yol.setAttribute('fill', biten.has(i) && r.kapali ? r.renk : 'none');
      yol.setAttribute('vector-effect', 'non-scaling-stroke');
      ornek.append(yol);
      const ad = cevir(r.ad, r.en);
      const d = h('button.yr-ornek', {
        type: 'button', 'aria-label': ad, 'aria-current': i === sira ? 'true' : 'false',
        'data-tamam': String(biten.has(i)),
        onclick: () => {
          defteriKapat();
          if (i !== sira || asildi) basla(i);
        },
      }, ornek, h('span', {}, ad), biten.has(i) && svg(ISARET.yildizDolu));
      pano.append(d);
    });
    kitap = h('div.yr-defter', { role: 'dialog', 'aria-modal': 'true', 'aria-label': cevir('Yıldız Defteri', 'Star book') },
      h('div.yr-sayfa', {}, h('div.yr-defter-ust', {}, svg(ISARET.yildizDolu),
        h('span', {}, cevir('Yıldız Defteri', 'Star book') + ' · ' + biten.size + ' / ' + tum.length), geri), pano));
    oyun.inert = ust.inert = true;
    el.append(kitap);
    geri.focus({ preventScroll: true });
  }
  function cik() {
    if (atolye && 'cizimeDon' in atolye && atolye.cizimeDon()) return;
    if (atolye) atolyeKapat();
    else if (kitap) defteriKapat();
    else app.git('liste');
  }
  function tus(e: KeyboardEvent) {
    if (e.key === 'Escape') { e.preventDefault(); cik(); return; }
    if (kitap || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (atolye) {
      if (e.key === 'Backspace') { e.preventDefault(); if ('geriAl' in atolye) atolye.geriAl(); }
      return;
    }
    const yonler: Record<string, Yon> = { ArrowUp: 0, ArrowRight: 2, ArrowDown: 4, ArrowLeft: 6, Home: 7, End: 5, PageUp: 1, PageDown: 3 };
    if (Object.hasOwn(yonler, e.key)) {
      e.preventDefault();
      ekle(yonler[e.key]);
    }
    if (e.key === 'Backspace') { e.preventDefault(); geriAl.click(); }
  }
  function gorunurluk() {
    if (atolye) {
      if (document.hidden) { dur(); sus(); }
      atolye.gorunurluk();
      return;
    }
    if (document.hidden) {
      dur();
      sus();
      if (asildi) return;
      komutlar = [];
      gemiyiKoy(rota.noktalar[adim], rota.komutlar[adim] * 45);
      guncelle();
    } else hatirlat();
  }
  for (let i = 0; i < 8; i++) {
    const y = i as Yon;
    const d = dugme('yr-yon.od-yuvarlak-yazi', yonAdi(y), ok(y), () => ekle(y));
    d.dataset.yon = String(i);
    d.style.gridArea = ['1/2','1/3','2/3','3/3','3/2','3/1','2/1','1/1'][i];
    tuslar.set(y, d);
    yonTuslari.append(d);
  }
  if (tur === 'plan') yonTuslari.append(firla);
  else kutular.parentElement!.hidden = true;
  // İkinci parmak planda fazladan ok eklemesin.
  kumanda.addEventListener('touchstart', e => {
    if (e.touches.length > 1 && e.cancelable) e.preventDefault();
  }, { passive: false });
  basla(sira, true);
  const boyut = new ResizeObserver(boyutlandir);
  boyut.observe(alan);
  const birak = geriDinle(() => { cik(); return true; });
  document.addEventListener('visibilitychange', gorunurluk);
  document.addEventListener('keydown', tus);
  return {
    el,
    kapat() {
      kapandi = true;
      atolye?.kapat();
      dur();
      boyut.disconnect();
      birak();
      document.removeEventListener('visibilitychange', gorunurluk);
      document.removeEventListener('keydown', tus);
    },
  };
}
