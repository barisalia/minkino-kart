// Kutudaki Kaçak (30 Aralık 2026, ekip/alfabe/KUTUDAKI-KACAK.md): "Dinle ve söyle" adımının içi.
// Harfin kutusu masada tıkırdar, kapağı kapanmaz. Çocuk dokundukça içinden eşyalar fırlayıp masaya oturur (durum: dokun);
// biri kaçaktır, adında bu harf yoktur. Çocuk harfin eşyalarını geri koyar (durum: koy), kaçak konursa kutu onu yine
// fırlatır. Hepsi girince kapak kapanır, kaçak üstüne oturur (durum: dogru).
// Çizimlerin 13'ü de gelmeden açılmaz; o zamana kadar konusma-dersi.ts eski kutuyu sürdürür.
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { TEST_MODU } from '../../src/ui/dom';
import { efektKareleri, sozcukKareleri } from './a1-kareler';
import { bosBekleyici } from './bos-bekle';
import { An, azHareket, isikSac, kabaGore } from './canlanma';
import { cerenTepkisi } from './ceren-tepki';
import { sesKutusuAcik } from './h14-cizimler';
import { elGoster, elSakla } from './ipucu-eli';
import { resmiCanlandir } from './kesfet-canlanma';
import { CIPLAK_SESLER, kacakTuru, type KacakNesne } from './kutu-kacagi-secim';
import { oyunSesi } from './oyun-sesi';
import { surukleBirak } from './surukle-birak';
import odaZemini from '../../assets/alfabe/oda/zemin.webp?url';
import './kutu-kacagi.css';

const cizimler = import.meta.glob<string>('../../assets/alfabe/kutu-kacagi/*.webp', { eager: true, query: '?url', import: 'default' });
const FIRLAT = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => 'firlat-' + n);
export const KUTU_KACAGI_CIZIMLERI: readonly string[] = ['kutu-arka', 'kutu-on', 'kutu-kapak', ...FIRLAT, 'masa', 'golge'];
/** Test kipinde test kendi çizimini verebilir (window.__kutuKacagi); uygulamada yalnız assets. */
const cizim = (ad: string) => (TEST_MODU ? (window as { __kutuKacagi?: Record<string, string> }).__kutuKacagi?.[ad] : undefined)
  ?? cizimler['../../assets/alfabe/kutu-kacagi/' + ad + '.webp'];
/** Test kipinde ?kacak=0 eski üç dokunuşlu kutuyu açar (o kod silinene kadar kendi testleri için). */
const kapaliIstendi = () => TEST_MODU && new URLSearchParams(location.search).get('kacak') === '0';
export const kutuKacagiAcik = () => !kapaliIstendi() && sesKutusuAcik() && KUTU_KACAGI_CIZIMLERI.every((ad) => !!cizim(ad));

export type KutuKonus = (id: string, sonra?: () => void, oynarken?: (saniye: number) => void, kazanc?: number) => void;
type Durum = 'ornek' | 'dokun' | 'koy' | 'dogru';
type Yer = { x: number; y: number; s: number; r?: number };
type Alan = { x: number; y: number; w: number; h: number };
type Esya = {
  n: KacakNesne; kacak: boolean; yer: 'kutuda' | 'masada' | 'icerde';
  goz: HTMLElement; el: HTMLButtonElement; ic: HTMLElement; img: HTMLImageElement; alan: Alan;
};

/** Sahnenin kendi sözlerinin kazancı: tablodaki adlarla aynı düzeye (-18 LUFS) gelsin. */
const SOZ_KAZANCI = { 'soyle-kutu-dokun': .97, good: .8, success: .97 };
const KARE = 1000 / 12;
/** Kapağın açıları: menteşe sağ kenarda, sol ucu kalkar. */
const ARALIK = 9, ACIK = 108;
/** Kutu şişerken etiketteki harf de onunla büyür (firlat-1…8). */
const HARF_BOYU = [1.04, 1.09, 1.14, 1.18, .96, .88, .98, 1];
/** Etiketin ortası her karede başka yerdedir (çizimin boyuna oranla kayma: x, y); harf etiketten ayrılmaz. */
const HARF_YERI = [[0, 13], [0, 22], [-3, 31], [-4, 46], [-3, -45], [-8, 59], [-2, 10], [0, 0]].map((y) => y.map((n) => n / 1200));

const alanlar = new Map<string, Promise<Alan>>();
/** Resmin saydam olmayan alanı (0–1): eşya masaya kenar boşluğuyla değil, kendi tabanıyla oturur. */
function gorunenAlan(url: string): Promise<Alan> {
  let is = alanlar.get(url);
  if (!is) alanlar.set(url, is = (async () => {
    const tam = { x: 0, y: 0, w: 1, h: 1 };
    try {
      const img = new Image(); img.src = url; await img.decode();
      const B = 160, t = document.createElement('canvas'); t.width = t.height = B;
      const c = t.getContext('2d', { willReadFrequently: true })!;
      c.drawImage(img, 0, 0, B, B);
      const p = c.getImageData(0, 0, B, B).data;
      let x0 = B, y0 = B, x1 = -1, y1 = -1;
      for (let i = 0; i < B * B; i++) if (p[i * 4 + 3] > 60) {
        const x = i % B, y = (i - x) / B;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      return x1 < 0 ? tam : { x: x0 / B, y: y0 / B, w: (x1 - x0 + 1) / B, h: (y1 - y0 + 1) / B };
    } catch { return tam; }
  })());
  return is;
}
const resimHtml = (ad: string, sinif = '') => '<img class="' + sinif + '" src="' + cizim(ad) + '" alt="" draggable="false">';

/**
 * Sahneyi `kok`a (konusma-dersi.ts'in bölümü) kurar; `basla` çağrılana kadar kutu yalnız tıkırdar.
 * erkenDokunus: örnek ya da mikrofon sürerken kutuya dokunulunca.
 */
export function kutuKacagiKur(kok: HTMLElement, ayar: {
  harfId: string; harf: string; zor: boolean; gelis: number; konus: KutuKonus; erkenDokunus: () => void; bitti: () => void;
}) {
  const { harf, zor, konus } = ayar, tur = kacakTuru(ayar.harfId, zor, ayar.gelis), an = new An();
  const nesneler = [...tur.sozcukler]; nesneler.splice(tur.kacakSirasi, 0, tur.kacak);
  let durum: Durum = 'ornek', nesil = 0, cikan = 0, soyledi = false, kapandi = false;
  /** Kutu ya da Ceren meşgul: dokunuş kutuyu sallar, en çok biri sıraya girer. */
  let mesgul = false, bekleyen = false, yonergede = false;
  let konusan = false, ucan = 0, sallandi = 0;
  /** Kutuya giren ama adı daha söylenmeyenler: hızlı çocuğun doğru eşyası geri çevrilmez, adlar sırayla söylenir. */
  let adSirasi: Esya[] = [];

  // ---- sahne ----
  kok.classList.add('kk');
  const sahne = document.createElement('div');
  sahne.className = 'kk-sahne';
  sahne.innerHTML = resimHtml('masa', 'kk-masa') + '<div class="kk-sira"></div>';
  const sira = sahne.querySelector<HTMLElement>('.kk-sira')!;
  const kutu = document.createElement('button');
  kutu.type = 'button'; kutu.className = 'kk-kutu'; kutu.setAttribute('aria-label', harf + ' kutusu');
  kutu.innerHTML = '<span class="kk-kat kk-arka">' + resimHtml('kutu-arka') + '</span>' +
    // Kutunun içindeki eşya: ucu görünürken, yükselirken ve içeri düşerken arka ile ön yüzün arasındadır.
    '<span class="kk-icte"><span class="kk-uc"><img alt="" draggable="false"></span></span>' +
    '<span class="kk-kat kk-on">' + resimHtml('kutu-on') + FIRLAT.map((ad) => resimHtml(ad, 'kk-firlat')).join('') + '<b class="kk-harf">' + harf + '</b></span>' +
    '<span class="kk-kat kk-kapak">' + resimHtml('kutu-kapak') + '</span>';
  const kutuGoz = document.createElement('div');
  kutuGoz.className = 'kk-goz kk-kutu-goz'; kutuGoz.innerHTML = resimHtml('golge', 'kk-golge'); kutuGoz.append(kutu);
  const uc = kutu.querySelector<HTMLElement>('.kk-uc')!, ucImg = uc.querySelector('img')!;
  const katlar = [...kutu.querySelectorAll<HTMLElement>('.kk-kat')], hareketli = [...katlar, uc.parentElement!], kapak = kutu.querySelector<HTMLElement>('.kk-kapak>img')!;
  const kareler = [...kutu.querySelectorAll<HTMLElement>('.kk-firlat')], etiket = kutu.querySelector<HTMLElement>('.kk-harf')!;
  const esyalar = nesneler.map((n): Esya => {
    const goz = document.createElement('div'); goz.className = 'kk-goz';
    goz.innerHTML = resimHtml('golge', 'kk-golge') + '<button type="button" class="kk-esya" disabled aria-label="' + n.ad + '"><span class="kk-ic"><img src="' + n.gorsel + '" alt="" draggable="false"></span></button>';
    const el = goz.querySelector<HTMLButtonElement>('.kk-esya')!;
    return { n, kacak: n === tur.kacak, yer: 'kutuda', goz, el, ic: el.querySelector<HTMLElement>('.kk-ic')!, img: el.querySelector('img')!, alan: { x: 0, y: 0, w: 1, h: 1 } };
  });
  const kacak = esyalar.find((e) => e.kacak)!;
  // Eşyalar kutunun iki yanına sırayla oturur; kaçağın yeri hep masanın sağ ucu.
  const sol: Esya[] = [], sag: Esya[] = [];
  esyalar.filter((e) => !e.kacak).forEach((e, i) => { if (i % 2) sag.push(e); else sol.unshift(e); });
  sira.append(...sol.map((e) => e.goz), kutuGoz, ...sag.map((e) => e.goz), kacak.goz);
  sira.style.setProperty('--sol', String(sol.length)); sira.style.setProperty('--sag', String(sag.length + 1));
  kok.append(sahne);

  /** Noktalı ve kuyruklu harfin işareti etiketin dışına taşmaz: harf biraz küçülür, işaretiyle birlikte ortalanır. */
  const [harfBoy, harfOrta] = 'ĞİÖÜ'.includes(harf) ? [.46, .55] : 'ÇŞ'.includes(harf) ? [.48, .47] : [.56, .5];

  // ---- yerleşim: her şey görünen kenarına göre ölçülür ----
  let on: Alan = { x: 0, y: 0, w: 1, h: 1 }, kap: Alan = on;
  const olcu = { kat: 0, x: 0, agiz: 0, taban: 0, en: 0, boy: 0, kapakUst: 0 };
  function yerlesim() {
    const g = kutuGoz.getBoundingClientRect(), s = sira.getBoundingClientRect();
    if (!g.width) return;
    const C = Math.min(g.width / on.w, g.height / on.h);
    for (const k of katlar) Object.assign(k.style, { width: C + 'px', height: C + 'px', left: g.width / 2 - (on.x + on.w / 2) * C + 'px', bottom: -(1 - on.y - on.h) * C + 'px' });
    Object.assign(etiket.style, { left: (on.x + on.w / 2) * 100 + '%', top: (on.y + on.h * harfOrta) * 100 + '%', fontSize: on.h * C * harfBoy + 'px' });
    kapak.style.transformOrigin = (kap.x + kap.w) * 100 + '% ' + (kap.y + kap.h) * 100 + '%';
    Object.assign(olcu, { kat: C, x: g.left - s.left + g.width / 2, taban: s.height, agiz: s.height - on.h * C, en: on.w * C, boy: on.h * C, kapakUst: s.height - (on.y + on.h - kap.y) * C });
    kutuGoz.style.setProperty('--golge', on.w * C * 1.06 + 'px');
    for (const e of esyalar) {
      const r = e.goz.getBoundingClientRect(), iw = e.img.naturalWidth || 1, ih = e.img.naturalHeight || 1, a = e.alan;
      const k = Math.min(r.width * .92 / (a.w * iw), r.height / (a.h * ih));
      Object.assign(e.img.style, { width: iw * k + 'px', height: ih * k + 'px', left: r.width / 2 - (a.x + a.w / 2) * iw * k + 'px', bottom: -(1 - a.y - a.h) * ih * k + 'px' });
      e.goz.style.setProperty('--golge', a.w * iw * k * .9 + 'px');
    }
    ciz();
  }
  // Önce masa, kutu ve oda (Ceren masasız, yarım gövdeyle görünmez), sonra eşyalar. Hiç inmeyen resim oyunu durdurmaz.
  const enCok = (is: Promise<unknown>, ms: number) => Promise.race([is, new Promise((t) => window.setTimeout(t, ms))]);
  const oda = new Image(); oda.src = odaZemini;
  const sahneHazir = enCok(Promise.all([
    gorunenAlan(cizim('kutu-on')!).then((a) => { on = a; }), gorunenAlan(cizim('kutu-kapak')!).then((a) => { kap = a; }), oda.decode().catch(() => {}),
    ...[...sahne.querySelectorAll<HTMLImageElement>('.kk-masa,.kk-golge,.kk-kat>img')].map((i) => i.decode().catch(() => {})),
  ]), 4000).then(() => { if (kapandi) return; yerlesim(); kok.classList.add('kk-hazir'); });
  const hazir = Promise.all([sahneHazir, enCok(Promise.all(esyalar.map(async (e) => { e.alan = await gorunenAlan(e.n.gorsel); await e.img.decode().catch(() => {}); })), 4000)])
    .then(() => { if (!kapandi) yerlesim(); });
  const gozcu = new ResizeObserver(yerlesim); gozcu.observe(kok);

  const merkez = (e: Esya) => { const r = e.goz.getBoundingClientRect(), s = sira.getBoundingClientRect(); return r.left - s.left + r.width / 2; };
  /** Sıradaki bir noktayı eşyanın kendi yerine göre dönüşüme çevirir. */
  const donusum = (e: Esya, y: Yer) => 'translate(' + (y.x - merkez(e)) + 'px,' + (y.y - olcu.taban) + 'px) rotate(' + (y.r ?? 0) + 'deg) scale(' + y.s + ')';
  const evi = (e: Esya): Yer => ({ x: merkez(e), y: olcu.taban, s: 1 });
  /** Kutunun ağzına sığan boy. */
  const kucuk = (e: Esya) => Math.min(.72, olcu.en * .62 / Math.max(1, e.goz.clientWidth), olcu.boy * .92 / Math.max(1, e.goz.clientHeight));
  const agizda = (e: Esya, cikma = 0): Yer => { const s = kucuk(e); return { x: olcu.x, y: olcu.agiz + e.goz.clientHeight * s * (1 - cikma), s }; };

  /** Kapağın aralığından sıradaki eşyanın yalnız ucu görünür. */
  const ucuYeri = (e: Esya): Yer => ({ ...agizda(e, .24), x: olcu.x - olcu.en * .16 });

  /** Eşyayı kutunun içinde gösterir; `once` verilirse oradan kayarak gelir. */
  function icte(e: Esya, y: Yer, once?: Yer, ms = 0) {
    const t = (n: Yer) => 'translate(' + (n.x - olcu.x) + 'px,' + (n.y - olcu.taban) + 'px) scale(' + n.s + ')';
    uc.hidden = false;
    if (ucImg.src !== e.img.src) ucImg.src = e.img.src;
    ucImg.style.cssText = e.img.style.cssText;
    Object.assign(uc.style, { width: e.goz.clientWidth + 'px', height: e.goz.clientHeight + 'px', marginLeft: -e.goz.clientWidth / 2 + 'px', transform: t(y) });
    if (once && !azHareket()) an.hareket(uc, [{ transform: t(once) }, { transform: t(y) }], { duration: ms, easing: 'ease-in-out' });
  }

  /** Her şeyi mantıktaki yerine koyar: hareketlerin sonunda, yeniden boyutlanınca ve arka plandan dönünce. */
  function ciz() {
    for (const e of esyalar) {
      e.el.classList.remove('kk-ucan'); e.el.style.transform = '';
      e.el.style.visibility = e.yer === 'masada' ? '' : 'hidden';
      e.goz.classList.toggle('kk-oturdu', e.yer === 'masada');
    }
    if (durum === 'dogru') kapagaOtur();
    if (esyalar[cikan]) icte(esyalar[cikan], ucuYeri(esyalar[cikan])); else uc.hidden = true;
    kareGoster(-1);
    kapakYap(durum === 'dogru' ? 0 : durum === 'koy' ? ACIK : ARALIK);
  }
  const bekle = (ms: number) => new Promise<void>((t) => an.sonra(azHareket() ? Math.min(ms, 60) : ms, t));
  function kapakYap(aci: number) {
    kapak.style.transform = (aci > 60 ? 'translate(-16%,2%)' : 'translate(0%,0%)') + ' rotate(' + aci + 'deg) scale(' + (aci > 60 ? .86 : 1) + ')';
    kapak.parentElement!.classList.toggle('kk-acik', aci > 60);
  }
  /** Kutunun katları birlikte hareket eder; eşya arka ile ön arasından geçebilsin diye kutu tek parça hareket ettirilmez. */
  function kutuHareket(k: Keyframe[], ms: number) { if (!azHareket()) for (const kat of hareketli) an.hareket(kat, k, { duration: ms, easing: 'ease-in-out' }); }
  const salla = () => kutuHareket([{ transform: 'none' }, { transform: 'rotate(-4deg) translateY(-2%)', offset: .2 }, { transform: 'rotate(3.5deg)', offset: .45 }, { transform: 'rotate(-2deg)', offset: .7 }, { transform: 'none' }], 420);
  const bas = () => kutuHareket([{ transform: 'none' }, { transform: 'scale(1.06,.9)', offset: .3 }, { transform: 'scale(.97,1.05)', offset: .62 }, { transform: 'none' }], 320);
  function kareGoster(i: number) {
    kutu.classList.toggle('kk-sisiyor', i >= 0);
    kareler.forEach((k, n) => k.classList.toggle('kk-gorunur', n === i));
    const [x, y] = HARF_YERI[i] ?? [0, 0];
    etiket.style.scale = String(HARF_BOYU[i] ?? 1); etiket.style.transform = 'translate(' + x * olcu.kat + 'px,' + y * olcu.kat + 'px)';
  }

  /** Eşya a'dan b'ye kavis çizer; sonunda b'de kalır. */
  function ucur(e: Esya, a: Yer, b: Yer, ms: number, tepe: number) {
    e.el.style.transform = donusum(e, b);
    if (azHareket()) return bekle(ms);
    const c = 2 * (Math.min(a.y, b.y) - tepe) - (a.y + b.y) / 2, N = 16;
    an.hareket(e.el, Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N, u = 1 - t, ara = (p: number, q: number) => p + (q - p) * t;
      return { transform: donusum(e, { x: ara(a.x, b.x), y: u * u * a.y + 2 * u * t * c + t * t * b.y, s: ara(a.s, b.s), r: ara(a.r ?? 0, b.r ?? 0) }) };
    }), { duration: ms, easing: 'linear' });
    return bekle(ms);
  }
  function kon(e: Esya) {
    e.goz.classList.add('kk-oturdu'); oyunSesi('damla');
    if (!azHareket()) an.hareket(e.ic, [{ transform: 'scale(1.16,.8)' }, { transform: 'scale(.94,1.08)', offset: .4 }, { transform: 'scale(1.04,.97)', offset: .7 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
  }
  const tepe = () => sira.clientHeight * .34;
  const ceren = (poz: Parameters<typeof cerenTepkisi>[1], ms: number) => cerenTepkisi(kok.querySelector<HTMLElement>('.alf-ceren') ?? undefined, poz, ms);

  /** Kutunun ağzından yükselip masadaki yerine atlar. */
  async function disariAtla(e: Esya) {
    const bu = nesil, dip = ucuYeri(e), agiz = agizda(e, .82);
    kapakYap(ACIK); bas(); icte(e, agiz, dip, 170);
    await bekle(170); if (bu !== nesil) return;
    uc.hidden = true; e.el.style.visibility = ''; e.el.classList.add('kk-ucan');
    await ucur(e, agiz, evi(e), 480, tepe()); if (bu !== nesil) return;
    e.el.classList.remove('kk-ucan'); kon(e);
  }
  /** Kutu şişer (1–4), kaçağı masanın öbür ucuna fırlatır (5), söner (6–8). */
  async function firlat(e: Esya) {
    const bu = nesil;
    kapakYap(ACIK); e.el.style.visibility = 'hidden'; uc.hidden = true;
    for (let i = 0; i < 4 && !azHareket(); i++) { kareGoster(i); await bekle(KARE); if (bu !== nesil) return; }
    oyunSesi('geri'); ceren('sasirma', 1700);
    const pof = efektKareleri('pof'), k = kabaGore(kok, kutu);
    if (pof && !azHareket()) isikSac(an, kok, k.cx, k.y, { kareler: pof, boy: olcu.en * .24, sure: 330 });
    void (async () => { for (let i = 4; i < 8 && !azHareket(); i++) { kareGoster(i); await bekle(KARE); if (bu !== nesil) return; } kareGoster(-1); })();
    e.el.classList.add('kk-ucan'); e.el.style.visibility = '';
    await ucur(e, agizda(e, .9), { ...evi(e), r: 360 }, 620, tepe() * 1.25); if (bu !== nesil) return;
    e.el.style.transform = ''; e.el.classList.remove('kk-ucan'); kon(e);
  }
  /** Eşya bulunduğu yerden (sürüklendiyse parmağın bıraktığı yerden) kutuya girer. */
  async function iceriGir(e: Esya) {
    const bu = nesil, r = e.el.getBoundingClientRect(), s = sira.getBoundingClientRect(), agiz = agizda(e, .95);
    e.el.disabled = true; e.el.classList.add('kk-ucan'); e.goz.classList.remove('kk-oturdu');
    await ucur(e, { x: r.left - s.left + r.width / 2, y: r.bottom - s.top, s: 1 }, agiz, 400, tepe() * .5); if (bu !== nesil) return;
    e.el.classList.remove('kk-ucan'); e.el.style.visibility = 'hidden'; icte(e, agizda(e), agiz, 150);
    await bekle(150); if (bu !== nesil) return;
    uc.hidden = true; bas(); oyunSesi('kutu');
  }

  // ---- söz: resim, ses gerçekten başlayınca canlanır ----
  function soyle(id: string, kazanc = 1, basladi?: () => void) {
    return new Promise<void>((bitti) => {
      let oldu = false;
      const basla = () => { if (!oldu) { oldu = true; basladi?.(); } };
      konus(id, () => { basla(); bitti(); }, (sn) => { if (sn > 0) basla(); }, kazanc);
    });
  }
  const adi = (e: Esya) => soyle(e.n.ses, e.n.kazanc, () => resmiCanlandir(e.img, e.n.ad, false, sozcukKareleri(e.n.kaynak)));

  // ---- 1: kutuya dokun, eşya çıksın ----
  async function cikar() {
    const e = esyalar[cikan++], bu = nesil;
    mesgul = true; bos.sifirla();
    e.yer = 'masada';
    await (e.kacak ? firlat(e) : disariAtla(e)); if (bu !== nesil) return;
    const s = esyalar[cikan];
    if (s) {
      kapakYap(ARALIK);
      icte(s, ucuYeri(s), agizda(s), 260);
    }
    await adi(e); if (bu !== nesil) return;
    mesgul = false;
    if (cikan === esyalar.length) koyAsamasi();
    else siradaki();
  }
  function siradaki() { if (bekleyen) { bekleyen = false; void cikar(); } else bos.kur(); }
  async function yonerge() {
    const bu = nesil;
    mesgul = yonergede = true; bos.dur();
    await soyle('soyle-kutu-dokun', SOZ_KAZANCI['soyle-kutu-dokun']); if (bu !== nesil) return;
    mesgul = yonergede = false; siradaki();
  }
  kutu.onclick = () => {
    if (durum === 'dogru') return;
    kutu.classList.remove('hat-parla'); bos.dur(); salla();
    if (durum === 'ornek') { ayar.erkenDokunus(); return; }
    if (durum === 'koy') { if (!konusan) bos.kur(); return; }
    if (mesgul) bekleyen = cikan < esyalar.length; else void cikar();
  };

  // ---- 2: harfin eşyalarını geri koy ----
  function koyAsamasi() {
    durum = 'koy'; kok.dataset.durum = durum; bekleyen = false; ciz();
    for (const e of esyalar) e.el.disabled = e.yer !== 'masada';
    if (!zor) {
      const ilk = esyalar.find((e) => !e.kacak && e.yer === 'masada');
      // El bir kez gösterir; çocuk dokununca zaten kalkar.
      if (ilk) an.sonra(350, () => { if (konusan || ucan || kok.querySelector('.suruklenen')) return; elGoster({ nereden: ilk.el, nereye: kutu }); an.sonra(2080, elSakla); });
    }
    bos.kur();
  }
  async function adSoyle(e: Esya) {
    const bu = nesil;
    konusan = true; await adi(e); if (bu !== nesil) return;
    konusan = false;
    const s = adSirasi.shift();
    if (s) void adSoyle(s); else bitirDene();
  }
  async function koy(e: Esya) {
    if (durum !== 'koy' || e.el.disabled) return;
    const bu = nesil;
    bos.sifirla(); e.ic.classList.remove('hat-parla');
    if (!e.kacak) {
      e.yer = 'icerde';
      if (konusan) adSirasi.push(e); else void adSoyle(e);
    }
    ucan++;
    await iceriGir(e); if (bu !== nesil) return;
    if (e.kacak) { await firlat(e); if (bu !== nesil) return; e.el.disabled = false; }
    ucan--; bitirDene();
  }
  function bitirDene() {
    // Bir parmak hâlâ bir eşyayı tutuyorsa kapak onu bekler; bırakınca yeniden denenir.
    if (durum !== 'koy' || konusan || ucan || kok.querySelector('.suruklenen')) return;
    if (esyalar.every((e) => e.kacak || e.yer === 'icerde')) void bitir(); else bos.kur();
  }
  for (const e of esyalar) {
    surukleBirak(e.el, () => [kutu], () => void koy(e));
    e.el.onclick = () => void koy(e);
    e.el.addEventListener('pointerdown', () => { e.ic.classList.remove('hat-parla'); bos.dur(); });
    // Parmak kalktı (bırakma ve dokunuş işlendikten sonra): bitiş onu bekliyorsa sürer, yoksa sessizlik yeniden sayılır.
    e.el.addEventListener('lostpointercapture', () => an.sonra(0, bitirDene));
  }

  // ---- 3: kapak kapanır, kaçak üstüne oturur ----
  function kapagaOtur() { kacak.el.style.transform = donusum(kacak, kapakUstu()); kacak.el.classList.add('kk-ucan'); kacak.goz.classList.remove('kk-oturdu'); }
  /** Fiyongun ortasına oturur (kulaklarının ucunda durmaz). Kapağın üstüne sığan boy: kısa ekranda kaçağın başı sahnenin dışına taşmaz. */
  const kapakUstu = (): Yer => { const y = olcu.kapakUst + olcu.boy * .14; return { x: olcu.x, y, s: Math.min(1, olcu.en * .8 / kacak.goz.clientWidth, (y - olcu.taban * .05) / kacak.goz.clientHeight) }; };
  async function bitir() {
    const bu = nesil;
    durum = 'dogru'; kok.dataset.durum = durum; bos.dur(); kacak.el.disabled = true; kacak.ic.classList.remove('hat-parla');
    kapakYap(0); await bekle(230); if (bu !== nesil) return;
    oyunSesi('kutu'); bas(); await bekle(180); if (bu !== nesil) return;
    kacak.el.classList.add('kk-ucan'); kacak.goz.classList.remove('kk-oturdu');
    await ucur(kacak, evi(kacak), kapakUstu(), 460, tepe() * .7); if (bu !== nesil) return;
    kon(kacak); kacak.goz.classList.remove('kk-oturdu'); bas();
    oyunSesi('birles'); kok.classList.add('alf-alkis'); an.sonra(1700, () => kok.classList.remove('alf-alkis'));
    const k = kabaGore(kok, kutu);
    if (!azHareket()) isikSac(an, kok, k.cx, k.y - olcu.boy * .2, { uzaklik: olcu.en * .6, sure: 900 });
    if (tur.ciplakSes) { await soyle(tur.ciplakSes, CIPLAK_SESLER[ayar.harfId]?.kazanc); if (bu !== nesil) return; }
    const son = soyledi ? 'success' : 'good'; await soyle(son, SOZ_KAZANCI[son]); if (bu !== nesil) return;
    ayar.bitti();
  }

  // Sessizlik: 5 sn'de hat ve el; 12 sn'de dokunma aşamasında söz bir kez, geri koymada yalnız kutu sallanır.
  const ipucu = () => durum === 'dokun' ? { nereden: kutu }
    : durum === 'koy' ? { nereden: esyalar.find((e) => !e.kacak && e.yer === 'masada')!.el, nereye: kutu } : undefined;
  const bos = bosBekleyici((kacinci) => {
    salla();
    if (durum === 'dokun' && kacinci === 1) void yonerge(); else bos.kur();
  }, undefined, () => { salla(); return ipucu(); });
  const davetiKapat = dokunDaveti(kok, () => durum === 'dokun' ? [kutu] : esyalar.filter((e) => !e.el.disabled).map((e) => e.ic), {
    ilk: 300, ara: 1700,
    dursun: () => (durum !== 'dokun' && durum !== 'koy') || (mesgul && !yonergede) || ucan > 0 || !!kok.querySelector('.suruklenen'),
  });
  // Söz ve mikrofon sürerken kutu masada tıkırdar.
  function tikirda() { an.sonra(1500, () => { if (durum === 'ornek') { salla(); tikirda(); } }); }

  function durdur() {
    nesil++; an.durdur(); bos.dur(); elSakla();
    mesgul = bekleyen = yonergede = konusan = false; adSirasi = []; ucan = 0; sallandi = 0;
    kok.classList.remove('alf-alkis');
    ciz();
  }
  tikirda();
  return {
    /** Kutu sırası çocukta. dokundu: çocuk yönergeyi beklemeden kutuya dokundu. */
    basla(o: { soyledi: boolean; dokundu?: boolean }) {
      const bu = nesil;
      soyledi = o.soyledi;
      void hazir.then(() => {
        if (kapandi || bu !== nesil || durum !== 'ornek') return;
        durum = 'dokun'; kok.dataset.durum = durum; ciz();
        if (o.dokundu) void cikar(); else void yonerge();
      });
    },
    basladi: () => durum !== 'ornek',
    /** Mikrofonun duyduğu ses kapağı aralar, kutuyu titretir (0–1). */
    seviye(oran: number) {
      if (durum !== 'ornek') return;
      kapakYap(ARALIK + oran * 22);
      if (oran > .2 && performance.now() - sallandi > 450) { sallandi = performance.now(); salla(); }
    },
    /** "Ceren'i dinle": bulunulan aşamanın sözü. Ceren konuşuyorsa kesilmez. */
    yinele() {
      if (durum === 'dokun' && !mesgul) void yonerge();
      else if (durum === 'koy' && !konusan) { bos.dur(); void adSoyle(kacak); }
    },
    durdur,
    /** Arka plandan dönünce kaldığı yerden sürer. */
    devam() {
      if (durum === 'ornek') tikirda();
      else if (durum === 'dogru') ayar.bitti();
      else if (durum === 'koy' || cikan === esyalar.length) {
        koyAsamasi(); bitirDene();
      } else void yonerge();
    },
    kapat() { kapandi = true; durdur(); bos.kapat(); davetiKapat(); gozcu.disconnect(); },
  };
}
