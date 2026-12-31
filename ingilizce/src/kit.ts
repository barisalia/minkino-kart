/**
 * Arayüz takımı: karakterler (Ceren, Polly, Kino), kelime resmi ve bandı, düğmeler, kutlama, ipucu eli.
 * Karakter ve nesne çizimleri Astra'nındır (assets/ingilizce, assets/alfabe); burada yalnız yerleştirilir ve oynatılır.
 * Kartlar, bantlar, düğme zeminleri ve ilerleme noktaları kodla çizilir (KULLANICI-KURALLARI · 16 Kasım 2026).
 */
import { kareAkisi, kareAkisiVar } from './kare-akisi';
import { h, TEST_MODU } from '../../src/ui/dom';
import { IKON } from '../../src/ui/ikonlar';
import { ISARET_URL, type IsaretAdi } from '../../src/ui/ortak-dugme';
import type { Kelime } from './icerik';
import type { Kim } from './ses';
import { efektCal, sus, tik } from './ses';
import { cerenKonusma, kareler, kelimeKareleri, kelimeResmiAdresi, resim, sesAdresi, ortakDugme } from './varlik';

export const azHareket = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, TEST_MODU ? Math.min(ms, 20) : ms));
const rastgele = (a: number, b: number) => a + Math.random() * (b - a);

/** Uygulamanın kök öğesi (üst katman parçaları buraya eklenir) */
export const kok = (): HTMLElement => document.querySelector<HTMLElement>('.ing')!;

// ---------------------------------------------------------------- karakterler

const HAREKET_SETLERI: Record<Kim, string[]> = {
  ceren: ['selam', 'alkis', 'dinle'],
  polly: ['selam', 'sevin', 'saskin', 'durbun', 'dinle', 'posta', 'sarki'],
  kino: ['kart', 'sevin', 'hata'],
};

function konusmaKareleri(kim: Kim): string[] {
  if (kim === 'ceren') return cerenKonusma();
  if (kim === 'polly') return kareler('kisi/polly-konus');
  return kareler('kisi/kino');
}

/**
 * Karakter: konuşma kareleri üst üste durur, ses çalarken ağız karesi değişir (ses.ts → agizAyarla).
 * Çizimi gelmiş hareket setleri (el sallama, sevinme …) de aynı kutuda gizli bekler.
 */
export function kisi(kim: Kim, sinif = '', hareketler: readonly string[] = HAREKET_SETLERI[kim]): HTMLElement {
  const konus = konusmaKareleri(kim);
  const el = h('span.ing-kisi', { 'data-kim': kim, 'data-agiz': '0', 'data-agiz-sayisi': konus.length || 1, role: 'img', 'aria-label': kim === 'ceren' ? 'Ceren Öğretmen' : kim === 'polly' ? 'Polly' : 'Kino' });
  el.classList.add(`ing-${kim}`);
  if (sinif) el.classList.add(...sinif.split(' ').filter(Boolean));
  konus.forEach((src, i) => el.append(h('img', { src, alt: '', draggable: 'false', 'data-kare': `konus-${i}`, hidden: i > 0 })));
  for (const set of hareketler) {
    kareler(`kisi/${kim}-${set}`).forEach((src, i) => el.append(h('img', { src, alt: '', draggable: 'false', 'data-kare': `${set}-${i}`, hidden: true })));
  }
  if (kim === 'ceren') {
    const kapali = resim('kisi/ceren-goz-kapali');
    if (kapali) { el.append(h('img', { src: kapali, alt: '', draggable: 'false', 'data-kare': 'goz', hidden: true })); gozKirp(el); }
  }
  return el;
}

/**
 * Ceren Öğretmen tam boy (26 Kasım 2026, oturtma işi; Barış: "yarım kafa kalkar"): ana ekranın sınıf çizimleri
 * (sahne-ana/ceren-0…4, Paket ING-UI-A). 0–2 konuşma ağzı, 3–4 el sallama (selam seti), göz kırpma karesi. Ayakları
 * kutunun dibinde (tuvalin altı); altında tek yumuşak temas gölgesi (CSS). Çizimler yoksa null (yarım boy Ceren kalır).
 */
export function cerenTamBoy(sinif = ''): HTMLElement | null {
  const yollar = [0, 1, 2, 3, 4].map((i) => resim(`sahne-ana/ceren-${i}`));
  if (yollar.some((y) => !y)) return null;
  const el = h('span.ing-kisi.ing-ceren.ing-tam-boy', { 'data-kim': 'ceren', 'data-agiz': '0', 'data-agiz-sayisi': 3, role: 'img', 'aria-label': 'Ceren Öğretmen' });
  if (sinif) el.classList.add(...sinif.split(' ').filter(Boolean));
  yollar.slice(0, 3).forEach((src, i) => el.append(h('img', { src: src!, alt: '', draggable: 'false', 'data-kare': `konus-${i}`, hidden: i > 0 })));
  el.append(h('img', { src: yollar[3]!, alt: '', draggable: 'false', 'data-kare': 'selam-0', hidden: true }), h('img', { src: yollar[4]!, alt: '', draggable: 'false', 'data-kare': 'selam-1', hidden: true }));
  const kapali = resim('sahne-ana/ceren-kirp');
  if (kapali) { el.append(h('img', { src: kapali, alt: '', draggable: 'false', 'data-kare': 'goz', hidden: true })); gozKirp(el); }
  return el;
}

/**
 * Polly kütüğünde (26 Kasım; denetçi: "Polly havada duruyor"): ana ekranın sınıf çizimleri (sahne-ana/polly-0…4, kirp).
 * 0–2 konuşma ağzı, 3 kanat açıp hoplama (sevin, selam), 4 başı yana eğik (şaşkın, dinle), göz kırpma karesi. Kütüğün dibi
 * kutunun dibinde; altında tek temas gölgesi (CSS). Çizimler yoksa uçan Polly (kisi) döner.
 */
export function pollyKutukte(sinif = ''): HTMLElement {
  const y = [0, 1, 2, 3, 4].map((i) => resim(`sahne-ana/polly-${i}`));
  if (y.some((x) => !x)) return kisi('polly', sinif);
  const el = h('span.ing-kisi.ing-polly.ing-polly-kutuk', { 'data-kim': 'polly', 'data-agiz': '0', 'data-agiz-sayisi': 3, role: 'img', 'aria-label': 'Polly' });
  if (sinif) el.classList.add(...sinif.split(' ').filter(Boolean));
  y.slice(0, 3).forEach((src, i) => el.append(h('img', { src: src!, alt: '', draggable: 'false', 'data-kare': `konus-${i}`, hidden: i > 0 })));
  for (const [set, kare] of [['sevin', 3], ['selam', 3], ['saskin', 4], ['dinle', 4]] as const) el.append(h('img', { src: y[kare]!, alt: '', draggable: 'false', 'data-kare': `${set}-0`, hidden: true }));
  const kapali = resim('sahne-ana/polly-kirp');
  if (kapali) { el.append(h('img', { src: kapali, alt: '', draggable: 'false', 'data-kare': 'goz', hidden: true })); gozKirp(el); }
  return el;
}

/** Sakin duruşta arada bir göz kırpma (çizimi geldiyse) */
function gozKirp(el: HTMLElement) {
  if (azHareket() || TEST_MODU) return;
  const kur = () => window.setTimeout(() => {
    if (!el.isConnected) return;
    const goz = el.querySelector<HTMLImageElement>('img[data-kare="goz"]');
    const dinlenme = el.querySelector<HTMLImageElement>('img[data-kare="konus-0"]');
    if (goz && dinlenme && !dinlenme.hidden && !el.dataset.hareket) {
      goz.hidden = false; dinlenme.hidden = true;
      window.setTimeout(() => { if (!el.dataset.hareket && el.dataset.agiz === '0') dinlenme.hidden = false; goz.hidden = true; }, 130);
    }
    kur();
  }, rastgele(2600, 5200));
  // karakter sayfaya eklendikten sonra başlasın
  window.setTimeout(kur, 0);
}

/**
 * Karaktere bir hareket yaptırır (el sallama, sevinme, şaşırma …). Çizilmiş kareler varsa saniyede 8 pozla oynar;
 * yoksa aynı anlamı taşıyan küçük bir gövde hareketi yapılır. Bittikten sonra dinlenme karesine döner.
 */
export function hareket(kim: Kim, set: string, tur = 1): Promise<void> {
  const hedefler = [...document.querySelectorAll<HTMLElement>(`.ing-kisi[data-kim="${kim}"]`)];
  if (!hedefler.length || azHareket()) return Promise.resolve();
  return Promise.all(hedefler.map((el) => tekHareket(el, set, tur))).then(() => undefined);
}

async function tekHareket(el: HTMLElement, set: string, tur: number): Promise<void> {
  const kareler = [...el.querySelectorAll<HTMLImageElement>(`img[data-kare^="${set}-"]`)];
  // iki kareli hareket (el sallama, alkış) bir turda iki kez gidip gelir
  const cerceveler = kareler.length === 2 ? [...kareler, ...kareler] : kareler;
  if (!cerceveler.length) {
    el.classList.remove('ing-h-zipla'); void el.offsetWidth; el.classList.add('ing-h-zipla');
    await bekle(620);
    el.classList.remove('ing-h-zipla');
    return;
  }
  const no = String(Date.now() + Math.random());
  el.dataset.hareket = no;
  const hepsi = [...el.querySelectorAll<HTMLImageElement>('img')];
  for (let t = 0; t < tur; t++) {
    for (const c of cerceveler) {
      if (el.dataset.hareket !== no || !el.isConnected) return;
      hepsi.forEach((img) => { img.hidden = img !== c; });
      await bekle(125);
    }
  }
  if (el.dataset.hareket !== no) return;
  delete el.dataset.hareket;
  el.dataset.agiz = '0';
  hepsi.forEach((img) => { img.hidden = img.dataset.kare !== 'konus-0'; });
}

// ---------------------------------------------------------------- kelime resmi ve bandı

/**
 * Kelimenin resmi. Zıplama kareleri çizilmiş kelimelerde (çiftlik hayvanları) ilk kare gösterilir ki zıplarken
 * çizim yer değiştirmesin. Çizimi gelmemiş kelime taslak görünümünde yer tutucuyla durur.
 */
export function kelimeResmi(w: Kelime, sinif = ''): HTMLElement {
  const el = h('span.ing-resim', { 'data-kelime': w.id });
  if (sinif) el.classList.add(...sinif.split(' ').filter(Boolean));
  const zip = kelimeKareleri(w);
  const adres = zip[0] ?? kelimeResmiAdresi(w);
  if (adres) el.append(h('img', { src: adres, alt: '', draggable: 'false' }));
  else el.append(h('span.ing-yer-tutucu', {}, w.tr));
  return el;
}

/** Çizimin altındaki boş pay (0–1): güvertede duran şey havada kalmasın */
function altBosluk(img: HTMLImageElement): number {
  const n = 80, t = document.createElement('canvas');
  t.width = t.height = n;
  const c = t.getContext('2d', { willReadFrequently: true });
  if (!c) return 0;
  c.drawImage(img, 0, 0, n, n);
  const d = c.getImageData(0, 0, n, n).data;
  for (let i = n * n - 1; i >= 0; i--) if (d[i * 4 + 3] > 60) return (n - 1 - Math.floor(i / n)) / n;
  return 0;
}
/** Resmi durduğu yüzeye oturtur: alttaki boş payı `--taban` olarak yazar */
export function tabanaKoy(el: HTMLElement) {
  const img = el.querySelector('img');
  if (!img) return;
  void img.decode().then(() => {
    const pay = altBosluk(img) * Math.min(1, img.naturalHeight / img.naturalWidth);
    el.style.setProperty('--taban', `${(pay * 100).toFixed(1)}%`);
  }).catch(() => {});
}

/** Çıkartma ve albüm için kelimenin duran resmi (kadrajı dolduran çizim) */
export function cikartmaResmi(w: Kelime, sinif = ''): HTMLElement {
  const el = h('span.ing-resim', { 'data-kelime': w.id });
  if (sinif) el.classList.add(...sinif.split(' ').filter(Boolean));
  // rengi sorulan resim soldurulmaz (stil.css)
  if (w.tur === 'renk') el.classList.add('ing-renk-kelimesi');
  const adres = kelimeResmiAdresi(w);
  if (adres) el.append(h('img', { src: adres, alt: '', draggable: 'false' }));
  else el.append(h('span.ing-yer-tutucu', {}, w.tr));
  return el;
}

/** Çizilmiş pozu olan hayvan kendi tuvalinde, diğer nesneler kısa bir kart hareketiyle oynar. */
export async function ziplat(el: HTMLElement | null, w?: Kelime): Promise<void> {
  if (!el?.isConnected || azHareket()) return;
  if (w && kelimeKareleri(w).length === 4) {
    await kareZipla(el, w);
    return;
  }
  el.classList.remove('ing-zipla');
  void el.offsetWidth;
  el.classList.add('ing-zipla');
  await bekle(480);
  el.classList.remove('ing-zipla');
}

const kareOlculeri = new Map<string, Promise<number>>();
function kareOrani(adres: string): Promise<number> {
  let yuklenen = kareOlculeri.get(adres);
  if (!yuklenen) {
    yuklenen = new Promise<number>(tamam => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => tamam(im.naturalWidth / im.naturalHeight);
      im.onerror = () => { kareOlculeri.delete(adres); tamam(0); };
      im.src = adres;
    });
    kareOlculeri.set(adres, yuklenen);
  }
  return yuklenen;
}

export function kareleriHazirla(kelimeler: readonly Kelime[]) {
  for (const w of kelimeler) {
    const duran = kelimeResmiAdresi(w);
    if (duran) void kareOrani(duran);
    kelimeKareleri(w).forEach(kareOrani);
  }
}

const ziplamalar = new WeakMap<HTMLImageElement, { duran: string }>();
const suren = new WeakMap<HTMLImageElement, { id: string; bitis: Promise<void> }>();
/**
 * Hayvanın kendi sesi (assets/ingilizce/ses/efekt/<ad>.mp3; 23 Kasım 2026'dan beri yüz hayvanın hepsinde): dosyası varsa kimliği.
 * Ses çıkarmayan hayvanlarda (balık, kelebek, salyangoz…) çizgi film hareket sesidir.
 */
export const hayvanSesi = (w: Kelime): string | null => (sesAdresi(`efekt/${w.id}`) ? `efekt/${w.id}` : null);
/** Hayvan sesi ve ardından adı: dokunulan hayvan önce kendi sesini çıkarır (kısa), sonra Polly adını söyler */
export async function sesVeAd(w: Kelime, soyle: (...idler: string[]) => Promise<boolean>, ...sonra: string[]): Promise<boolean> {
  const e = hayvanSesi(w);
  if (e) await Promise.race([efektCal(e), bekle(1100)]);
  return soyle(...sonra);
}

/** Hayvan çömelir, zıplar, iner. Zıplarken yeniden dokunulursa süren zıplama biter (ortasında kesilip baştan başlamaz). */
export function kareZipla(el: HTMLElement | null, w: Kelime | undefined): Promise<void> {
  const img = el?.querySelector<HTMLImageElement>('img');
  if (!img?.isConnected || !w || azHareket()) return Promise.resolve();
  const once = suren.get(img);
  if (once?.id === w.id) return once.bitis;
  const bitis = kareZiplaBasla(img, w).finally(() => { if (suren.get(img)?.bitis === bitis) suren.delete(img); });
  suren.set(img, { id: w.id, bitis });
  return bitis;
}

async function kareZiplaBasla(img: HTMLImageElement, w: Kelime): Promise<void> {
  const zip = kelimeKareleri(w), kaynak = kelimeResmiAdresi(w);
  if (zip.length !== 4 || !kaynak) return;
  const hareket = { duran: ziplamalar.get(img)?.duran ?? img.src };
  ziplamalar.set(img, hareket);
  let beklenenResim = img.src;
  const guncel = () => img.isConnected && img.src === beklenenResim && ziplamalar.get(img) === hareket;
  try {
    const [duran, ...kareler] = await Promise.all([kaynak, ...zip].map(kareOrani));
    if (!guncel() || !duran || kareler.some(k => Math.abs(k - duran) >= .01)) return;
    // Toplanma, havada kalma ve iniş süreleri (ms).
    const sureler = ['butterfly', 'dragonfly', 'bee', 'bat'].includes(w.id) ? [85, 160, 85]
      : ['rabbit', 'frog', 'squirrel'].includes(w.id) ? [95, 170, 105]
      : ['bear', 'cow', 'elephant', 'rhino', 'hippo'].includes(w.id) ? [165, 145, 170]
      : [125, 155, 115];
    if (!TEST_MODU && kareAkisiVar(w.id)) {
      await kareAkisi(img, w.id, [hareket.duran, ...zip.slice(1)], sureler, guncel, (adres) => { img.src = adres; beklenenResim = img.src; });
      return;
    }
    for (let i = 0; i < sureler.length; i++) {
      if (!guncel()) return;
      img.src = zip[i + 1];
      beklenenResim = img.src;
      await bekle(sureler[i]);
    }
  } finally {
    if (ziplamalar.get(img) === hareket) {
      if (guncel() && img.src !== hareket.duran) img.src = hareket.duran;
      ziplamalar.delete(img);
    }
  }
}

/** Kelime bandı: büyük İngilizce (harfler ayrı ayrı, söylenirken sırayla yanar) + küçük Türkçe */
export function kelimeBandi(w: Kelime, sinif = ''): HTMLElement {
  const en = h('strong', { lang: 'en-US' });
  for (const harf of w.en) en.append(harf === ' ' ? h('span.ing-bosluk', {}, ' ') : h('span', {}, harf));
  const el = h('div.ing-bant', { 'data-kelime': w.id }, en, h('small', { lang: 'tr' }, w.tr));
  if (sinif) el.classList.add(...sinif.split(' ').filter(Boolean));
  return el;
}

/** Bandın harflerini süre boyunca soldan sağa yakar (kelime söylenirken) */
export function harfleriYak(bant: HTMLElement | null, sureMs: number) {
  if (!bant) return;
  const harfler = [...bant.querySelectorAll<HTMLElement>('strong > span:not(.ing-bosluk)')];
  harfler.forEach((s) => s.classList.remove('ing-yandi'));
  const adim = (TEST_MODU ? 5 : sureMs) / Math.max(1, harfler.length);
  harfler.forEach((s, i) => window.setTimeout(() => { if (s.isConnected) s.classList.add('ing-yandi'); }, i * adim));
}

// ---------------------------------------------------------------- düğmeler

const dugmeHtml = (ad: string) => `<img class="ing-cizim" src="${ortakDugme(ad)}" alt="" draggable="false">`;
/** Çizilmiş ortak düğmeler (assets/ortak/dugme); `html` olarak konur */
export const DUGME = {
  geri: dugmeHtml('geri'), ileri: dugmeHtml('ileri'), ev: dugmeHtml('ev'), hoparlor: dugmeHtml('yeniden-dinle'),
  oynat: dugmeHtml('oynat'), onay: dugmeHtml('onay'), kapat: dugmeHtml('kapat'),
  kilit: dugmeHtml('kilit'), anahtar: dugmeHtml('anahtar'),
  mikrofon: dugmeHtml('mikrofon'), goz: dugmeHtml('goz'), ipucu: dugmeHtml('ipucu'), album: dugmeHtml('album'), yildiz: dugmeHtml('yildiz'),
  onceki: dugmeHtml('onceki'), sonraki: dugmeHtml('sonraki'), yavas: dugmeHtml('kaplumbaga'), ay: dugmeHtml('ay'),
} as const;

/** Basılmayan rozet ve süsler: aynı işaretler, düğmesiz */
const susHtml = (ad: IsaretAdi) => `<img class="ing-cizim" src="${ISARET_URL[ad]}" alt="" draggable="false">`;
export const SUS = { kilit: susHtml('kilit'), onay: susHtml('onay'), hoparlor: susHtml('dinle'), mikrofon: susHtml('mikrofon'), album: susHtml('album') } as const;

/** Yazılı düğmenin (od-genis) içine giren düğmesiz işaret */
export const isaret = (ad: IsaretAdi): HTMLElement => h('img.od-isaret', { src: ISARET_URL[ad], alt: '', draggable: 'false' });

/** Yuvarlak düğme: zemini ve simgesi tek çizim */
export function simgeDugme(simge: keyof typeof DUGME, etiket: string, tikla: () => void, sinif = ''): HTMLButtonElement {
  const b = h('button.ing-simge', { type: 'button', 'aria-label': etiket, html: DUGME[simge] });
  if (sinif) b.classList.add(...sinif.split(' ').filter(Boolean));
  b.addEventListener('click', () => { tik.dokun(); tikla(); });
  return b;
}

/** Resimli düğme: içine çizim ve / veya yazı girer */
export function dugme(sinif: string, etiket: string, tikla: () => void, ...icerik: (Node | string | null | undefined)[]): HTMLButtonElement {
  const b = h('button', { type: 'button', 'aria-label': etiket });
  b.className = sinif;
  for (const c of icerik) if (c) b.append(c);
  b.addEventListener('click', tikla);
  return b;
}

export const cizim = (yol: string, sinif = ''): HTMLImageElement | null => {
  const adres = resim(yol);
  if (!adres) return null;
  const img = h('img', { src: adres, alt: '', draggable: 'false' });
  if (sinif) img.className = sinif;
  return img;
};

/** Adım ilerleme noktaları */
export function noktalar(toplam: number, dolu: number): HTMLElement {
  const etiket = dolu >= toplam ? `Son kontrol, ${toplam} adım tamamlandı` : `${dolu + 1}. adım, toplam ${toplam}`;
  const el = h('span.ing-noktalar', { 'aria-label': etiket });
  for (let i = 0; i < toplam; i++) el.append(h(i < dolu ? 'i.ing-dolu' : i === dolu ? 'i.ing-simdi' : 'i'));
  return el;
}

/** Yıldız sırası (kazanılanlar dolu) */
export function yildizlar(kazanilan: number, toplam = 3, sinif = ''): HTMLElement {
  const el = h('span.ing-yildizlar', { 'aria-label': `${kazanilan} yıldız` });
  if (sinif) el.classList.add(...sinif.split(' ').filter(Boolean));
  const adres = resim('ui/yildiz');
  for (let i = 0; i < toplam; i++) {
    const y = adres ? h('img', { src: adres, alt: '', draggable: 'false' }) : h('span', { html: IKON.yildiz });
    y.classList.add(i < kazanilan ? 'ing-dolu' : 'ing-bos');
    (y as HTMLElement).style.setProperty('--n', String(i));
    el.append(y);
  }
  return el;
}

// ---------------------------------------------------------------- kutlama, uçuş, ipucu

function ustParca(src: string, sinif: string): HTMLImageElement {
  const img = h('img', { src, alt: '', 'aria-hidden': 'true', draggable: 'false' });
  img.className = sinif;
  kok().append(img);
  return img;
}

/** Doğru cevapta: verilen öğenin (ya da noktanın) çevresine yıldız saçılır */
export function kutla(hedef?: Element | { x: number; y: number } | null) {
  // doğru cevap süren sözü (soru, komut, yönerge) keser: cevabın sözü ve hayvan sesi ondan sonra, onun altında kalmadan gelir
  // (26 Kasım, dokunuş-ses denetimi; kutla'dan önce başlatılmış söz yok, çağıranlar sözü kutla'dan sonra başlatır)
  sus();
  tik.dogru();
  misafirSevinsin();
  // doğru cevaba anında karakter tepkisi (Barış'ın "tak tak" kuralı, 22 Kasım): Polly her seferinde sevinir; adımın
  // kendi hareket çağrısı varsa o bunun yerine geçer (hareket() yenisini oynatır)
  void hareket('polly', 'sevin');
  const yildiz = resim('ui/yildiz');
  const zemin = kok();
  if (!yildiz || !zemin || azHareket()) return;
  const s = zemin.getBoundingClientRect();
  let x = s.width / 2, y = s.height / 2;
  if (hedef instanceof Element) { const r = hedef.getBoundingClientRect(); x = r.left + r.width / 2 - s.left; y = r.top + r.height / 2 - s.top; }
  else if (hedef) { x = hedef.x; y = hedef.y; }
  const adet = 10;
  for (let i = 0; i < adet; i++) {
    const p = ustParca(yildiz, 'ing-parca');
    const boy = s.width * rastgele(0.022, 0.04), aci = (i / adet) * Math.PI * 2 + rastgele(-0.3, 0.3), uzak = s.width * rastgele(0.06, 0.13);
    const dx = Math.cos(aci) * uzak, dy = Math.sin(aci) * uzak - s.height * 0.03;
    p.style.cssText = `left:${x}px;top:${y}px;width:${boy}px;height:${boy}px`;
    p.animate([
      { transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.1) rotate(${rastgele(-140, 140)}deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(calc(-50% + ${dx * 1.1}px),calc(-50% + ${dy * 1.1 + s.height * 0.05}px)) scale(.5) rotate(${rastgele(-220, 220)}deg)`, opacity: 0 },
    ], { duration: rastgele(700, 1000), easing: 'cubic-bezier(.15,.8,.3,1)' }).onfinish = () => p.remove();
  }
}

/**
 * Adanın misafiri (ders sahnesinde sırasında oturan Lokum, adimlar/ortak.ts) doğru cevaba sevinir: el kaldırma karesi ve
 * küçük bir zıplama, sonra duruşa döner.
 */
function misafirSevinsin() {
  for (const el of document.querySelectorAll<HTMLElement>('.ing-misafir')) {
    const kareler = [...el.querySelectorAll<HTMLImageElement>('img[data-kare]')];
    if (kareler.length < 2) continue;
    const no = String(Date.now());
    el.dataset.sevinc = no;
    el.classList.remove('ing-misafir-sevin'); void el.offsetWidth; el.classList.add('ing-misafir-sevin');
    kareler.forEach((k, i) => { k.hidden = i !== 1; });
    window.setTimeout(() => { if (el.dataset.sevinc !== no) return; kareler.forEach((k, i) => { k.hidden = i !== 0; }); el.classList.remove('ing-misafir-sevin'); }, TEST_MODU ? 30 : 900);
  }
}

/** Ders ve ünite sonunda: yukarıdan yıldız yağar */
export function yildizYagmuru() {
  tik.konfeti();
  const yildiz = resim('ui/yildiz');
  const zemin = kok();
  if (!yildiz || !zemin || azHareket() || TEST_MODU) return;
  const s = zemin.getBoundingClientRect();
  for (let i = 0; i < 26; i++) {
    const p = ustParca(yildiz, 'ing-parca');
    const boy = s.width * rastgele(0.025, 0.05);
    p.style.cssText = `left:${rastgele(3, 97)}%;top:0;width:${boy}px;height:${boy}px`;
    p.animate([
      { transform: 'translate(-50%,-120%) rotate(0deg)', opacity: 1 },
      { transform: `translate(calc(-50% + ${rastgele(-60, 60)}px),${s.height * 0.86}px) rotate(${rastgele(-360, 360)}deg)`, opacity: 1, offset: 0.85 },
      { transform: `translate(-50%,${s.height * 1.05}px) rotate(${rastgele(-400, 400)}deg)`, opacity: 0 },
    ], { duration: rastgele(1500, 2500), delay: rastgele(0, 800), easing: 'cubic-bezier(.3,.1,.7,1)', fill: 'backwards' }).onfinish = () => p.remove();
  }
}

/** Bir resmi bir yerden başka bir öğenin üstüne uçurur (çıkartma albüme, kart Obur'a). Bitince çözülür. */
export function ucur(kaynak: Element, hedef: Element, o: { sure?: number; kucul?: number } = {}): Promise<void> {
  const zemin = kok();
  const img = kaynak.querySelector('img') ?? (kaynak instanceof HTMLImageElement ? kaynak : null);
  if (!zemin || !img || !hedef.isConnected || azHareket() || TEST_MODU) return Promise.resolve();
  const s = zemin.getBoundingClientRect(), a = kaynak.getBoundingClientRect(), b = hedef.getBoundingClientRect();
  const ucan = ustParca(img.src, 'ing-ucan');
  ucan.style.cssText = `left:${a.left - s.left}px;top:${a.top - s.top}px;width:${a.width}px;height:${a.height}px`;
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const olcek = o.kucul ?? Math.max(0.15, Math.min(1, b.width / Math.max(1, a.width)));
  tik.ucus();
  return new Promise((coz) => {
    const ucus = ucan.animate([
      { transform: 'translate(0,0) scale(1)' },
      { transform: `translate(${dx * 0.5}px,${dy * 0.5 - s.height * 0.14}px) scale(${(1 + olcek) / 2 + 0.12})`, offset: 0.5 },
      { transform: `translate(${dx}px,${dy}px) scale(${olcek})` },
    ], { duration: o.sure ?? 700, easing: 'cubic-bezier(.4,0,.3,1)' });
    ucus.oncancel = ucus.onfinish = () => { ucan.remove(); coz(); };
  });
}

let ipucuZamani = 0, el: HTMLImageElement | null = null, hedefBul: (() => Element | null | undefined) | undefined;
let ipucuGorundu: (() => void) | undefined;
function ipucuGoster() {
  ipucuKaldir();
  const hedef = hedefBul?.();
  const adres = resim('ui/el');
  const zemin = kok();
  if (!hedef?.isConnected || !adres || !zemin) return;
  if (document.documentElement.dataset.konusan) { ipucuZamani = window.setTimeout(ipucuGoster, 700); return; }
  const s = zemin.getBoundingClientRect(), r = hedef.getBoundingClientRect();
  const sinif = hedef.closest('.ing-ana-sahne') !== null;
  // yazılı düğmede el yazıyı örtmesin: data-el-y parmak ucunun yüksekliğini söyler (0 üst, 1 alt). El alttan taşacaksa
  // (telefon) hedefin sağ ucuna geçer ve bütün görünecek kadar yukarı çıkar.
  const pay = Number((hedef as HTMLElement).dataset?.elY ?? 0.5);
  const yer = (z: DOMRect, k: DOMRect): [number, number, number] => {
    const gen = Math.min(z.width * 0.06, z.height * 0.11);
    const elBoyu = gen * 2.22;
    if (sinif && k.bottom + elBoyu * 1.1 > z.bottom - 16) {
      const en = Math.min(gen, z.height * .077);
      return [k.right - z.left - en * .35, Math.min(k.top - z.top + k.height * .3, z.height - 17 - en * 2.46), en];
    }
    const y = k.top - z.top + k.height * pay - gen * 0.22;
    const tasar = pay > 0.5 && y + elBoyu > z.height;
    return [k.left - z.left + k.width * (tasar ? 1 : 0.5) - gen * (tasar ? 0.5 : 0.38),
      // alttaki hedefte el ekrandan taşmasın diye yukarı çıkar, ama parmak ucu hedefin içinde kalır
      Math.max(k.top - z.top - gen * 0.1, Math.min(y, z.height - elBoyu)), tasar ? gen * 0.84 : gen]; // sığmayan yerde el biraz küçülür, kesilmez
  };
  const [ilkX, ilkY, ilkEn] = yer(s, r);
  el = ustParca(adres, 'ing-el');
  // parmak ucu çizimin üstünde, soldan üçte birde: hedefin ortasına gelsin
  el.style.cssText = `left:${ilkX}px;top:${ilkY}px;width:${ilkEn}px`;
  // hedef kıpırdıyorsa (balon, salınan kart) el onunla gider; hedef kalkarsa el de kalkar
  const bu = el;
  const izle = () => {
    if (el !== bu) return;
    if (!hedef.isConnected) { ipucuKaldir(); return; }
    const z = zemin.getBoundingClientRect(), k = hedef.getBoundingClientRect();
    const [x, y, en] = yer(z, k);
    bu.style.width = `${en}px`;
    bu.style.left = `${x}px`;
    bu.style.top = `${y}px`;
    requestAnimationFrame(izle);
  };
  requestAnimationFrame(izle);
  ipucuGorundu?.();
}
export function ipucuKaldir() { el?.remove(); el = null; }

/** Çocuk bir süre dokunmazsa ipucu eli sıradaki dokunulacak yeri gösterir. Her dokunuşta süre yeniden başlar. */
export function ipucuKur(bul: (() => Element | null | undefined) | undefined, ms = 6500, gorundu?: () => void) {
  hedefBul = bul;
  ipucuGorundu = gorundu;
  clearTimeout(ipucuZamani);
  ipucuKaldir();
  // 14 Aralık (Barış: "çocuk nasıl anlayacak?"): çocuk 5 saniye hiçbir şey yapmazsa hedef her oyunda kendini gösterir
  if (bul && !TEST_MODU) ipucuZamani = window.setTimeout(ipucuGoster, Math.min(ms, 5000));
}
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', () => { if (hedefBul) ipucuKur(hedefBul, 6500, ipucuGorundu); }, true);
}

/** Yanlış seçimde öğeyi hafifçe sallar (ceza değil, "bir daha bak") */
export function salla(elm: Element) {
  elm.classList.remove('ing-salla');
  void (elm as HTMLElement).offsetWidth;
  elm.classList.add('ing-salla');
  tik.yanlis();
  // yanlışa ceza yok, komik karşılık: kart jöle gibi esner ("boing"), Polly şaşkın bakar
  void hareket('polly', 'saskin');
}

/** Karakteri belli bir karede tutar (ör. Ceren dinlerken el kulakta). Çizimi yoksa yalnız sınıf eklenir. */
export function pozTut(kim: Kim, kare: string) {
  for (const elm of document.querySelectorAll<HTMLElement>(`.ing-kisi[data-kim="${kim}"]`)) {
    elm.classList.add(`ing-poz-${kare.replace(/-\d+$/, '')}`);
    const hedef = elm.querySelector<HTMLImageElement>(`img[data-kare="${kare}"]`);
    if (!hedef) continue;
    elm.dataset.hareket = 'tut';
    elm.querySelectorAll<HTMLImageElement>('img').forEach((img) => { img.hidden = img !== hedef; });
  }
}

export function pozBirak(kim: Kim) {
  for (const elm of document.querySelectorAll<HTMLElement>(`.ing-kisi[data-kim="${kim}"]`)) {
    for (const s of [...elm.classList]) if (s.startsWith('ing-poz-')) elm.classList.remove(s);
    if (elm.dataset.hareket !== 'tut') continue;
    delete elm.dataset.hareket;
    elm.dataset.agiz = '0';
    elm.querySelectorAll<HTMLImageElement>('img').forEach((img) => { img.hidden = img.dataset.kare !== 'konus-0'; });
  }
}
