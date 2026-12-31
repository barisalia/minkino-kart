// Türkçe 1.2 · Günlük sürprizin oyunu: Ceren'in tahtasında "günün sözcüğü" (gunun-sozcugu.ts). Yaklaşık bir dakika:
// tam ekran sınıf (surpriz/sozcuk-sinif.webp): tahtada sözcüğün resmi tebeşir beyazı bir gölge, masada harf taşları. Çocuk taşa
// dokunur ya da taşı tahtaya sürükler; doğru taş uçup yuvasına oturur ve resmin bir dilimi renklenir, yanlış taş sekip masaya döner. Sözcük tamamlanınca Ceren heceleri, sonra sözcüğü okur; ardından
// tam ekran sahnede yeşil yıldızlı kutudan sürpriz rafının yeni eşyası çıkar, büyür; altta iki canlı düğme (harita, raf).
// Yaşa göre: 2–3 ve 4 yaşta yuvalarda harfin silik izi durur (eşleştirme); 5+ yaşta iz yok ve iki çeldirici harf var.
// Ders tekrarı değildir: aynı gün ikinci kez oynanmaz, harflerin dersindeki işlerden hiçbiri yoktur.
import { harfleri, yuvaSiralari } from './gunun-sozcugu';
import { bitisKutla, cerenSevinsin, parilti } from './cila';
import { oyunSesi } from './oyun-sesi';
import { azHareket } from './canlanma';
import { canliDugme } from '../../src/ui/canli-dugme';
import { surprizCizimi, type Kutu } from './surpriz-raf';
import './gunun-sozcugu.css';

const tasCizimi = Object.values(import.meta.glob<string>('../../assets/alfabe/harita/tas.webp', { eager: true, query: '?url', import: 'default' }))[0];
const kutuCizimi = Object.values(import.meta.glob<string>('../../assets/alfabe/oda/kutu.webp', { eager: true, query: '?url', import: 'default' }))[0];
const sahneFonu = Object.values(import.meta.glob<string>('../../assets/alfabe/hayvan-cagirma/kiyi.webp', { eager: true, query: '?url', import: 'default' }))[0];

export type GununSozcuguSecenek = {
  sozcuk: { ad: string; gorsel: string; ses: string; heceler: readonly string[]; heceSesleri: readonly string[] };
  yas: '2-3' | '4' | '5+';
  /** Çocuğun bitirdiği harfler (büyük): çeldiriciler bunlardan. */
  bitenHarfler: readonly string[];
  konus: (id: string, sonra?: () => void) => void;
  sesVar: (id: string) => boolean;
  /** Sözcük tamamlandı: kutudan çıkan eşya. Raf doluysa yeni eşya yoktur, raftakilerden biri çıkar (dolu: true). */
  bitti: () => { ad: string; resim: string; dolu?: boolean };
  /** Rafa git: eşyanın ekrandaki yeri verilir, rafta oradan kendi gözüne uçar. */
  rafAc: (yer: Kutu) => void;
  haritaya: () => void;
};

/** Güne bağlı, tekrarlanabilir karıştırma (aynı gün aynı dizilim). */
function karistir<T>(dizi: T[], tohum: string): T[] {
  let h = 2166136261; for (const c of tohum) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Üstünde ya da altında işareti olan harf taşın yüzüne biraz küçük oturur (gunun-sozcugu.css). */
const isaret = (h: string) => 'ĞİÖÜÂÎÛ'.includes(h) ? ' data-isaret="ust"' : 'ÇŞ'.includes(h) ? ' data-isaret="alt"' : '';

export function gununSozcuguKur(kok: HTMLElement, o: GununSozcuguSecenek): () => void {
  const harf = harfleri(o.sozcuk.ad), n = harf.length;
  const celdiriciSayisi = o.yas === '5+' ? 2 : o.yas === '4' ? 1 : 0;
  const celdirici = karistir(o.bitenHarfler.filter((h) => !harf.includes(h)), o.sozcuk.ad).slice(0, celdiriciSayisi);
  const taslar = karistir([...harf, ...celdirici].map((h, i) => ({ h, i })), o.sozcuk.ad + '-tas');
  const iz = o.yas !== '5+';
  kok.classList.add('gs');
  kok.dataset.sozcuk = o.sozcuk.ad;
  kok.style.setProperty('--n', String(n));
  const siralar = yuvaSiralari(o.sozcuk.heceler, n);
  kok.style.setProperty('--m', String(Math.max(...siralar)));
  kok.style.setProperty('--r', String(siralar.length));
  /** Yuvanın sırası (--sr), sıradaki yeri (--k) ve o sıranın boyu (--u). */
  const yuvaYeri = (i: number) => { const sr = i < siralar[0] ? 0 : 1; return '--sr:' + sr + ';--k:' + (sr ? i - siralar[0] : i) + ';--u:' + siralar[sr]; };
  kok.style.setProperty('--t', String(taslar.length));
  const sinif = surprizCizimi('sozcuk-sinif');
  kok.innerHTML =
    '<div class="gs-yan" style="background-image:url(' + sinif + ')"></div>' +
    '<div class="gs-sinif"><img class="gs-zemin" src="' + sinif + '" alt="" draggable="false"><div class="gs-tahta"></div>' +
      '<div class="gs-resim">' + harf.map((_, i) =>
        '<img class="gs-dilim" style="--i:' + i + '" src="' + o.sozcuk.gorsel + '" alt="" draggable="false">').join('') + '</div>' +
      '<ol class="gs-yuvalar" aria-label="Günün sözcüğü, ' + n + ' harf">' + harf.map((h, i) =>
        '<li data-i="' + i + '" style="' + yuvaYeri(i) + '"><img src="' + tasCizimi + '" alt="" draggable="false"><b' + isaret(h) + (iz ? ' data-iz="' + h + '"' : '') + '></b></li>').join('') + '</ol>' +
    '<div class="gs-taslar" role="group" aria-label="Harf taşları">' + taslar.map((t, i) =>
      '<button type="button" class="gs-tas" style="--i:' + i + '" data-harf="' + t.h + '" aria-label="' + t.h + ' harfi">' +
      (tasCizimi ? '<img src="' + tasCizimi + '" alt="" draggable="false">' : '') + '<b' + isaret(t.h) + '>' + t.h + '</b></button>').join('') + '</div></div>' +
    '<div class="gs-hediye" hidden>' + '<img class="gs-fon" src="' + sahneFonu + '" alt="" draggable="false">' +
      '<div class="gs-sahne"><img class="gs-kutu" src="' + kutuCizimi + '" alt="" draggable="false"><img class="gs-esya" alt="" draggable="false">' +
      '<img class="gs-kutu gs-kutu-on" src="' + kutuCizimi + '" alt="" draggable="false"></div>' +
      '<div class="gs-dugmeler"></div></div>';
  let kapali = false;
  const zamanlar: number[] = [], sonra = (ms: number, f: () => void) => {
    if (!kapali) zamanlar.push(window.setTimeout(f, ms));
  };
  const az = azHareket();
  const yuvalar = [...kok.querySelectorAll<HTMLElement>('.gs-yuvalar li')];
  const seritler = [...kok.querySelectorAll<HTMLElement>('.gs-dilim')];
  const tasDugmeleri = [...kok.querySelectorAll<HTMLButtonElement>('.gs-tas')];
  const dolu = harf.map(() => false);
  let oturan = 0, yanlis = 0, bitti = false, sonDokunus = performance.now();
  const siradaki = () => dolu.indexOf(false);
  kok.dataset.evre = 'topla';
  o.konus('surpriz-giris');

  const ipucu = () => {
    // İki yanlıştan sonra sıradaki harfin taşı hafifçe zıplar (2–3 ve 4 yaşta bir yanlış yeter).
    kok.querySelectorAll('.gs-ipucu').forEach((e) => e.classList.remove('gs-ipucu'));
    if (yanlis >= (iz ? 1 : 2)) kok.querySelector<HTMLElement>('.gs-tas:not([data-kullanildi])[data-harf="' + harf[siradaki()] + '"]')?.classList.add('gs-ipucu');
  };
  // Dokunan olmazsa masadaki taşlar soldan sağa sırayla hoplar: dokunulacak yer belli olsun.
  const kipirda = () => {
    if (bitti) return;
    if (!document.hidden && performance.now() - sonDokunus > 4500 && !kok.querySelector('.gs-ipucu'))
      tasDugmeleri.filter((b) => !b.dataset.kullanildi).forEach((b, i) => b.animate(
        [{ translate: '0 0' }, { translate: '0 -14%' }, { translate: '0 0' }], { duration: 420, delay: i * 110, easing: 'ease-in-out' }));
    sonra(4500, kipirda);
  };
  if (!az) sonra(4500, kipirda);

  /** Taşın (sürüklendiği yerden) bir noktaya kavisli uçuşu; k: varıştaki boy. */
  const kavis = (x0: number, y0: number, x1: number, y1: number, k0: number, k1: number, tepe: number): Keyframe[] =>
    Array.from({ length: 13 }, (_, j) => {
      const t = j / 12, e = t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t), kabar = Math.sin(e * Math.PI);
      return { translate: (x0 + (x1 - x0) * e) + 'px ' + (y0 + (y1 - y0) * e - tepe * kabar) + 'px', scale: String(k0 + (k1 - k0) * e + .1 * kabar), offset: t };
    });
  /** Animasyon bitince (sekme gizliyse en geç süre + 400 ms'de) bir kez çağırır. */
  const bitince = (a: Animation, ms: number, f: () => void) => {
    let oldu = false;
    const bir = () => { if (oldu || kapali || !kok.isConnected) return; oldu = true; f(); };
    a.onfinish = bir; sonra(ms + 400, bir);
  };
  /** Taşın masadaki yerinden yuvaya uzaklığı. */
  const uzaklik = (b: HTMLElement, yuva: HTMLElement) => {
    const m = (e: HTMLElement) => { let x = e.offsetWidth / 2, y = e.offsetHeight / 2; for (let p: HTMLElement | null = e; p && p !== kok; p = p.offsetParent as HTMLElement | null) { x += p.offsetLeft; y += p.offsetTop; } return { x, y }; };
    const a = m(b), y = m(yuva);
    return { x: y.x - a.x, y: y.y - a.y, k: yuva.offsetWidth / b.querySelector<HTMLElement>('img')!.offsetWidth };
  };

  function yerlestir(b: HTMLButtonElement, i: number, x: number, y: number) {
    yanlis = 0;
    dolu[i] = true;
    b.dataset.kullanildi = '1';
    b.disabled = true;
    kok.querySelectorAll('.gs-ipucu').forEach((e) => e.classList.remove('gs-ipucu'));
    const yuva = yuvalar[i];
    const otur = () => {
      b.classList.add('gs-gitti');
      yuva.querySelector('b')!.textContent = harf[i];
      yuva.dataset.dolu = '1';
      seritler[i].classList.add('gs-kalk');
      oyunSesi('kagit');
      parilti(yuva, 5);
      if (++oturan === n) tamam();
    };
    if (az) { otur(); return; }
    const h = uzaklik(b, yuva), yol = Math.hypot(h.x - x, h.y - y), ms = Math.min(520, 180 + yol * .7);
    b.classList.add('gs-ucan');
    bitince(b.animate(kavis(x, y, h.x, h.y, x || y ? 1.08 : 1, h.k, Math.min(46, yol * .18)), { duration: ms, fill: 'forwards' }), ms, otur);
  }
  /** Masaya dönüş: kavisle iner, değince hafif ezilir. */
  function masayaDon(b: HTMLButtonElement, x: number, y: number, k = 1) {
    b.style.translate = '';
    const son = () => { delete b.dataset.ucuyor; b.classList.remove('gs-ucan'); };
    if (az) { son(); return; }
    b.dataset.ucuyor = '1';
    b.classList.add('gs-ucan');
    const ms = Math.min(460, 200 + Math.hypot(x, y) * .7);
    bitince(b.animate(kavis(x, y, 0, 0, k, 1, Math.min(40, Math.hypot(x, y) * .2)), { duration: ms }), ms, () => {
      son();
      b.animate([{ scale: '1 1' }, { scale: '1.12 .8', offset: .3 }, { scale: '.96 1.06', offset: .65 }, { scale: '1 1' }], { duration: 300, easing: 'ease-out' });
    });
  }
  function dene(b: HTMLButtonElement, x: number, y: number, ustunde = -1) {
    const s = siradaki();
    // Son taş havadayken bütün yuvalar ayrıldı, animasyon henüz bitmedi.
    if (s < 0) { if (x || y) masayaDon(b, x, y); return; }
    const i = ustunde >= 0 && !dolu[ustunde] && harf[ustunde] === b.dataset.harf ? ustunde : harf[s] === b.dataset.harf ? s : -1;
    if (i >= 0) { yerlestir(b, i, x, y); return; }
    yanlis++;
    if (az) { b.style.translate = ''; oyunSesi('geri'); ipucu(); return; }
    // Yanlış taş yuvaya çarpar, "boing" diye geri seker.
    const h = uzaklik(b, yuvalar[s]), ms = Math.min(420, 160 + Math.hypot(h.x - x, h.y - y) * .55);
    b.dataset.ucuyor = '1';
    b.classList.add('gs-ucan');
    bitince(b.animate(kavis(x, y, h.x, h.y, 1, h.k, 24), { duration: ms, fill: 'forwards' }), ms, () => {
      oyunSesi('geri');
      yuvalar[s].animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 320 });
      b.getAnimations().forEach((a) => a.cancel());
      masayaDon(b, h.x, h.y, h.k);
      ipucu();
    });
  }
  // Taşa dokunmak yeter; sürüklenen taş tahtanın üstünde bırakılınca denenir, başka yerde bırakılırsa masaya döner.
  tasDugmeleri.forEach((b) => {
    let tut: { id: number; x: number; y: number } | undefined, suruklendi = false;
    const serbest = () => !bitti && !b.dataset.kullanildi && !b.dataset.ucuyor;
    b.onclick = (e) => {
      sonDokunus = performance.now();
      if (suruklendi && e.detail > 0) { suruklendi = false; return; }
      if (serbest()) dene(b, 0, 0);
    };
    b.onpointerdown = (e) => {
      sonDokunus = performance.now(); suruklendi = false;
      if (!e.isPrimary || e.button !== 0 || !serbest()) return;
      tut = { id: e.pointerId, x: e.clientX, y: e.clientY };
      b.setPointerCapture(e.pointerId);
    };
    b.onpointermove = (e) => {
      if (tut?.id !== e.pointerId) return;
      const x = e.clientX - tut.x, y = e.clientY - tut.y;
      if (!suruklendi && Math.hypot(x, y) < 9) return;
      suruklendi = true;
      b.classList.add('gs-ucan', 'gs-tutuldu');
      b.style.translate = x + 'px ' + y + 'px';
    };
    const birak = (e: PointerEvent, iptal: boolean) => {
      if (tut?.id !== e.pointerId) return;
      const x = e.clientX - tut.x, y = e.clientY - tut.y;
      tut = undefined;
      sonDokunus = performance.now();
      if (!suruklendi) return;
      b.classList.remove('gs-tutuldu');
      const t = kok.querySelector('.gs-tahta')!.getBoundingClientRect(), icinde = (r: DOMRect) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (iptal || !icinde(t)) { masayaDon(b, x, y, 1.08); return; }
      b.style.translate = '';
      dene(b, x, y, yuvalar.findIndex((l) => icinde(l.getBoundingClientRect())));
    };
    b.onpointerup = (e) => birak(e, false);
    b.onpointercancel = (e) => birak(e, true);
  });

  function tamam() {
    bitti = true;
    kok.dataset.evre = 'oku';
    kok.querySelector('.gs-resim')!.classList.add('gs-acildi');
    cerenSevinsin();
    // Ceren önce heceleri (yuvalar hece hece parlar), sonra sözcüğü okur.
    const heceler = o.sozcuk.heceler.length === o.sozcuk.heceSesleri.length ? o.sozcuk.heceler : [];
    let bas = 0;
    const gruplar = heceler.map((h) => { const g = yuvalar.slice(bas, bas + harfleri(h).length); bas += harfleri(h).length; return g; });
    const hece = (k: number) => {
      kok.querySelectorAll('.gs-hece').forEach((e) => e.classList.remove('gs-hece'));
      if (k >= heceler.length || !o.sesVar(o.sozcuk.heceSesleri[k])) { sozcuk(); return; }
      gruplar[k].forEach((e) => e.classList.add('gs-hece'));
      o.konus(o.sozcuk.heceSesleri[k], () => sonra(160, () => hece(k + 1)));
    };
    const sozcuk = () => {
      kok.querySelectorAll('.gs-hece').forEach((e) => e.classList.remove('gs-hece'));
      yuvalar.forEach((e) => e.classList.add('gs-hece'));
      if (o.sesVar(o.sozcuk.ses)) o.konus(o.sozcuk.ses, () => sonra(350, hediye)); else sonra(900, hediye);
    };
    sonra(az ? 200 : 700, () => hece(0));
  }

  function hediye() {
    kok.dataset.evre = 'hediye';
    const esya = o.bitti();
    const ekran = kok.querySelector<HTMLElement>('.gs-hediye')!, yer = kok.querySelector<HTMLImageElement>('.gs-esya')!;
    yer.src = esya.resim; yer.alt = esya.ad;
    const boy = 'clamp(76px, 15cqh, 124px)';
    const raf = canliDugme('ileri', { etiket: 'Sürpriz rafıma git', sinif: 'gs-raf', boy, bekle: 260, tikla: () => o.rafAc(yer.getBoundingClientRect()) });
    kok.querySelector('.gs-dugmeler')!.append(canliDugme('geri', { etiket: 'Haritaya dön', sinif: 'gs-harita', boy, tikla: o.haritaya }), raf);
    ekran.hidden = false;
    // Kutu sallanır, eşya içinden fırlar, kutu aşağı kayar, eşya kumun üstüne konup yaylanır (gunun-sozcugu.css); sonra düğmeler.
    const bitis = () => {
      ekran.classList.add('gs-acik');
      kok.dataset.evre = 'bitti';
      parilti(yer, 12);
      bitisKutla(ekran);
      raf.focus({ preventScroll: true });
    };
    const cik = () => {
      ekran.classList.add('gs-cikti');
      oyunSesi('parilti');
      o.konus(esya.dolu ? 'surpriz-dolu' : 'surpriz-bitti');
      if (az) bitis(); else { sonra(900, () => oyunSesi('kutu')); sonra(1150, bitis); }
    };
    if (az) cik(); else { sonra(450, () => oyunSesi('kutu')); sonra(900, () => oyunSesi('kutu')); yer.decode().catch(() => undefined).then(() => sonra(1350, cik)); }
  }
  return () => { kapali = true; zamanlar.forEach(clearTimeout); };
}
