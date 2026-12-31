import { deneyEli } from '../el';
import { resimGoster } from '../coz';
import { dugmeCizimi } from '../dugme';
import { canliDugmeSus } from '../../../src/ui/canli-dugme';
import { ingilizce } from '../../../src/dil';
import { durum as uygulama } from '../../../src/engine/ilerleme';
import { konus } from '../../../src/audio/konusma';
// Deneyler · Bağla ve Çalıştır (Mucit Panosu, Paket Deney-Y2; yönetici 22 Kasım akşamı, Barış: "birbirine bağlardık").
// İki kısa tur: su (boşluklara boru tak, vanayı aç: su kare kare akar, çark döner) ve ışık (kabloyu bağla, şalteri indir:
// ampul yanar, pervane döner). Eksik ya da ters parça ceza değil: su açık uçtan fışkırır, Kino ıslanır; ışık yanmaz.
// Kurallar devre.ts'te (DOM'suz). Çizimler (Astra, assets/deney/pano/) tamam değilse sayfa açılmaz; test kipinde çizimsiz görünüm.
import { sesiAc } from '../../../src/audio/ses';
import { efektCikisi, konusmaCikisi, sesMotorunuAc } from '../../../src/audio/motor';
import { menuYasiOku } from '../../../src/engine/menu-yas';
import { geriDinle } from '../../../src/kabuk/yon';
import { anaMenuyeDon } from '../../../src/uygulama';
import { labHazir } from '../lab/hazir';
import { odaya, bitir } from '../lab/gecis';
import { sec, oku } from '../lab/akis';
import { sesVar, soyle as yeniSoz } from '../ceren/ses';
import sozler from './sozler.json';
import {
  akis, anahtar, bosMu, duzen, komsu, panodakiler, sonrakiAci, tepsi, uclar,
  type AkisSonucu, type Duzen, type Kare, type Parca, type Tur, type Yas, type Yon,
} from './devre';
import {
  AMPUL, CARK, CEREN_KUTU, DEPO, FON, IZGARA, KINO_KUTU, PERVANE_GOVDE, PERVANE_KANAT, PIL, SALTER, TEPSI, VANA,
  hangiKare, kareKutusu, kareOrtasi, type Kutu,
} from './geometri';
import { DEVRELER, PANO_ANAHTARI, asamaDuzeni, devreBitti, gunuIsle, panoKaydiTemiz, type Asama, type Devre, type Nesneler, type PanoKaydi } from './devreler';
import '../parkur/stil.css';
import './stil.css';

const ARAMA = new URLSearchParams(location.search);
const TEST = ARAMA.has('test');
const resimler = import.meta.glob<string>('../../../assets/deney/pano/*.webp', { eager: true, query: '?url', import: 'default' });
const sesDosyalari = import.meta.glob<string>(['../../../assets/deney/pano/ses/*.mp3', '../../../assets/deney/parkur/ses/efekt-{tik,konfeti,puf,pit}.mp3'], { eager: true, query: '?url', import: 'default' });
export const CIZIMLER = [
  'pano-fon', 'yuva-kare', 'boru-duz', 'boru-duz-dolu', 'boru-dirsek', 'boru-dirsek-dolu', 'depo', 'vana', 'su-carki', 'su-fiskirma',
  'pil', 'salter-kapali', 'salter-acik', 'kablo-duz', 'kablo-dirsek', 'ampul-sonuk', 'ampul-yanik', 'pervane-govde', 'pervane-kanat',
  'kino-pano-bekle', 'kino-pano-islak', 'kino-pano-sevin', 'ceren-pano-bekle', 'ceren-pano-alkis',
] as const;
type Cizim = (typeof CIZIMLER)[number];
const cizim = (ad: Cizim) => resimler['../../../assets/deney/pano/' + ad + '.webp'] as string | undefined;
const HAZIR = CIZIMLER.every((ad) => !!cizim(ad));
if (!HAZIR && !TEST) anaMenuyeDon();

const yasOku = (): Yas => { const a = ARAMA.get('yas'); const y = a ? Number(a) : menuYasiOku() ?? 4; return y <= 3 ? 'minik' : y === 4 ? 'dort' : 'bes'; };
const YAS = yasOku();

// ----- Sahne ve kamera (Top Parkuru'yla aynı: dünya ekrandan büyük çizilir, fonun dışına taşmaz) -----
const kok = document.querySelector<HTMLElement>('#sahne')!;
kok.dataset.yas = YAS;
if (!HAZIR) kok.classList.add('pk-cizimsiz');
const fon = cizim('pano-fon');
// Geniş ekranda (telefon, 19,5:9) panonun üst kenarı ve tepsi kesilmesin diye Astra'nın iki yana 114 px uzayan duvarı
// (pano-fon-genis, 1900 × 941). Gelmediyse yalnız pano-fon: kamera fonun dışına taşmaz.
const fonGenis = resimler['../../../assets/deney/pano/pano-fon-genis.webp'] as string | undefined;
// iPad (4:3) için üste ve alta da uzayan duvar ve zemin (pano-fon-uzun, 1900 × 1425; ortası pano-fon-genis): bant kalmaz.
const fonUzun = resimler['../../../assets/deney/pano/pano-fon-uzun.webp'] as string | undefined;
const EK = fonGenis || fonUzun ? (1900 - FON.w) / 2 : 0;
const EK_UST = fonUzun ? (1425 - FON.h) / 2 : 0;
if (fonGenis || fonUzun) {
  const g = document.createElement('div');
  g.className = 'pn-fon-genis';
  g.style.cssText = 'position:absolute;pointer-events:none;z-index:-1;background:url("' + (fonUzun ?? fonGenis) + '") 0 0/100% 100% no-repeat;left:' + (-EK / FON.w) * 100 + '%;width:' + ((FON.w + 2 * EK) / FON.w) * 100 + '%;top:' + (-EK_UST / FON.h) * 100 + '%;height:' + ((FON.h + 2 * EK_UST) / FON.h) * 100 + '%';
  kok.append(g);
  kok.style.backgroundImage = 'none';
  // #sahne dünyanın dışını keser (parkur stili); geniş duvar dünyanın iki yanına taşar, burada görünsün.
  kok.style.overflow = 'visible';
} else kok.style.backgroundImage = fon ? 'url("' + fon + '")' : 'none';
const KADRAJ = { w: 1480, h: 869, x0: 96, y0: 72, y1: 941 };
const kamera = { x: 0, y: 0, z: 1 };
/**
 * Kino ve Ceren panonun ızgarasının üstüne binmesin (brief'teki yerleri son sütunla çakışıyordu: çark ve pervane Ceren'in
 * yüzünü örtüyordu). Geniş ekranda (telefon) geniş duvarda, ızgaranın iki yanında tam boy; dar ekranda (iPad 4:3) yanlarda yer
 * yok: kadraj uzaklaşır; uzun fon (pano-fon-uzun) üstü ve altı doldurur, karakterler %85 boyda ızgaranın yanında.
 */
const IZGARA_SOL = IZGARA.x - 5, IZGARA_SAG = IZGARA.x + 7 * IZGARA.kare + 5;
// Uzun fon varsa iPad'de kadraj üste ve alta açılır, karakterler neredeyse tam boy (%85); yoksa %62 ve bant.
const KUCUK = fonUzun ? 0.85 : 0.62;
const karakterYeri = { kino: KINO_KUTU, ceren: CEREN_KUTU };
let karakterleriKoy: () => void = () => {};
function kameraOlc() {
  const W = innerWidth, H = innerHeight;
  kamera.z = Math.max(Math.max(W / (FON.w + 2 * EK), H / FON.h), Math.min(W / KADRAJ.w, H / KADRAJ.h));
  let gw = W / kamera.z, gh = H / kamera.z;
  kamera.x = Math.max(-EK, Math.min(FON.w + EK - gw, KADRAJ.x0 + KADRAJ.w / 2 - gw / 2));
  kamera.y = Math.max(0, Math.min(FON.h - gh, (KADRAJ.y0 + KADRAJ.y1) / 2 - gh / 2));
  const sol = IZGARA_SOL - kamera.x, sag = kamera.x + gw - IZGARA_SAG;
  if (sol >= 380 && sag >= 380) {
    // Izgaranın dışında, ekranın içinde (bağımsız denetim 26 Kasım: telefonda kulaklar kenarda kesikti, ayaklar ev ve ses
    // düğmelerinin altındaydı). Yer dar kalırsa karakter küçülür; ayaklar kenardaki düğmelerden yukarıda durur.
    const pay = 14, o = Math.min(1, (Math.min(sol, sag) - 2 * pay) / KINO_KUTU.w);
    const w = KINO_KUTU.w * o, h = KINO_KUTU.h * o, y = FON.h - h - 70 * (1 - o) - 46;
    karakterYeri.kino = { x: kamera.x + pay, y, w, h };
    karakterYeri.ceren = { x: kamera.x + gw - pay - w, y, w, h };
  } else {
    const w = KINO_KUTU.w * KUCUK, h = KINO_KUTU.h * KUCUK;
    const x0 = IZGARA_SOL - w - 10, x1 = IZGARA_SAG + w + 10;
    kamera.z = Math.min(W / (x1 - x0), H / (KADRAJ.y1 - KADRAJ.y0));
    // Uzun fonun dışına çıkılmaz (bant yok): gerekirse biraz yaklaşılır.
    if (fonUzun) kamera.z = Math.max(kamera.z, H / (FON.h + 2 * EK_UST), W / (FON.w + 2 * EK));
    gw = W / kamera.z; gh = H / kamera.z;
    kamera.x = Math.max(-EK, Math.min(FON.w + EK - gw, (x0 + x1) / 2 - gw / 2));
    const ortaY = (KADRAJ.y0 + KADRAJ.y1) / 2 - gh / 2;
    kamera.y = fonUzun ? Math.max(-EK_UST, Math.min(FON.h + EK_UST - gh, ortaY))
      : gh >= FON.h ? (FON.h - gh) / 2 : Math.max(0, Math.min(FON.h - gh, ortaY));
    karakterYeri.kino = { x: IZGARA_SOL - w - 5, y: FON.h - h, w, h };
    karakterYeri.ceren = { x: IZGARA_SAG + 5, y: FON.h - h, w, h };
  }
  kok.style.width = FON.w * kamera.z + 'px';
  kok.style.height = FON.h * kamera.z + 'px';
  kok.style.translate = -kamera.x * kamera.z + 'px ' + -kamera.y * kamera.z + 'px';
  karakterleriKoy();
}
addEventListener('resize', kameraOlc);
kameraOlc();

const yuzde = (k: Kutu, el: HTMLElement) => {
  el.style.left = (k.x / FON.w) * 100 + '%';
  el.style.top = (k.y / FON.h) * 100 + '%';
  el.style.width = (k.w / FON.w) * 100 + '%';
  el.style.height = (k.h / FON.h) * 100 + '%';
};
function resim(ad: Cizim | null, sinif: string, kutu: Kutu, ust: HTMLElement = kok) {
  const el = document.createElement('div');
  el.className = 'pk-oge ' + sinif;
  if (ad) {
    const url = cizim(ad);
    if (url) el.innerHTML = '<img src="' + url + '" alt="" draggable="false">';
    else el.dataset.ad = ad;
  }
  yuzde(kutu, el);
  ust.append(el);
  return el;
}
function resmiDegistir(el: HTMLElement, ad: Cizim) {
  const url = cizim(ad);
  const img = el.querySelector('img');
  if (url && img) resimGoster(img, url);
  else el.dataset.ad = ad;
}

// Karakterler
type KinoPoz = 'kino-pano-bekle' | 'kino-pano-islak' | 'kino-pano-sevin';
type CerenPoz = 'ceren-pano-bekle' | 'ceren-pano-alkis';
// Oturtma: fondaki tepsinin yerdeki temas gölgesi (tepsinin alt kenarı y 922, x 356…1316).
resim(null, 'pn-golge', { x: 376, y: 914, w: 920, h: 34 });
const kino = resim('kino-pano-bekle', 'pk-kino pn-kino', KINO_KUTU);
const ceren = resim('ceren-pano-bekle', 'pk-ceren pn-ceren', CEREN_KUTU);
karakterleriKoy = () => { yuzde(karakterYeri.kino, kino); yuzde(karakterYeri.ceren, ceren); };
karakterleriKoy();
const kinoPoz = (p: KinoPoz) => { kino.dataset.poz = p; resmiDegistir(kino, p); };
const cerenPoz = (p: CerenPoz) => { ceren.dataset.poz = p; resmiDegistir(ceren, p); };
kinoPoz('kino-pano-bekle');
cerenPoz('ceren-pano-bekle');
/** Anında tepki: karakter masaya oturan küçük bir nabızla canlanır (../parkur/stil.css .tepki). */
function tepki(el: HTMLElement) { el.classList.remove('tepki'); void el.offsetWidth; el.classList.add('tepki'); }
function karakterDokun(el: HTMLElement, sevinc: () => void, bekle: () => void) {
  el.style.pointerEvents = 'auto';
  el.addEventListener('pointerdown', () => {
    if (durum === 'akiyor') return;
    sesiAc();
    void sesleriYukle();
    efekt('pit', 0.6);
    tepki(el);
    if (durum === 'basari') return;
    sevinc();
    setTimeout(() => { if (durum !== 'basari' && durum !== 'akiyor') bekle(); }, 700);
  });
}
karakterDokun(kino, () => kinoPoz('kino-pano-sevin'), () => { if (kino.dataset.poz === 'kino-pano-sevin') kinoPoz('kino-pano-bekle'); });
karakterDokun(ceren, () => cerenPoz('ceren-pano-alkis'), () => { if (ceren.dataset.poz === 'ceren-pano-alkis') cerenPoz('ceren-pano-bekle'); });

// Düğmeler (ekrana sabit, alt köşelerde)
const ev = document.createElement('button');
ev.className = 'pk-nav pk-ev';
ev.setAttribute('aria-label', 'Geri');
ev.innerHTML = dugmeCizimi('geri');
const dinle = document.createElement('button');
dinle.className = 'pk-nav pk-dinle';
dinle.setAttribute('aria-label', 'Tekrar dinle');
dinle.innerHTML = dugmeCizimi('dinle');
const tekrar = document.createElement('button');
tekrar.className = 'pk-nav pn-tekrar';
tekrar.setAttribute('aria-label', 'Bir daha oyna');
tekrar.innerHTML = dugmeCizimi('tekrar');
tekrar.hidden = true;
document.body.append(ev, dinle, tekrar);

// ----- Ses (Top Parkuru'yla aynı düzen: efektler ve sıralı konuşma) -----
const tamponlar = new Map<string, AudioBuffer>();
let yukleme: Promise<void> | null = null;
function sesleriYukle() {
  const ctx = sesMotorunuAc();
  if (!ctx || yukleme) return yukleme;
  yukleme = Promise.all(Object.entries(sesDosyalari).map(async ([yol, url]) => {
    const ad = yol.split('/').pop()!.replace('.mp3', '');
    try { tamponlar.set(ad, await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer())); } catch { /* sessiz sürer */ }
  })).then(() => undefined);
  return yukleme;
}
/**
 * Efektlerin düzeyi: pervane döngüsü (-11 LUFS) sözler kadar yüksekti, şalter (-27) ve vana (-23) duyulmuyordu. Olaylar
 * sözün 2–4 dB altında; döngüler sözün altında kalır (Ceren ve Kino konuşurken çark ve pervane döner). Çağıranın kazancıyla çarpılır.
 */
const DUZEY: Record<string, number> = { salter: 2.2, vana: 1.6, ampul: 0.8, bzz: 0.6, konfeti: 0.45, puf: 1.4, pervane: 0.36, su: 0.8 };
const sesKaydi: { ad: string; t: number; kazanc: number }[] = [];
function efekt(ad: string, kazanc = 1) {
  kazanc *= DUZEY[ad] ?? 1;
  const ctx = sesMotorunuAc(), cikis = efektCikisi(), b = tamponlar.get('efekt-' + ad);
  if (TEST) sesKaydi.push({ ad: 'efekt-' + ad, t: performance.now(), kazanc });
  if (!ctx || !cikis || !b) return;
  const k = ctx.createBufferSource(), g = ctx.createGain();
  k.buffer = b;
  g.gain.value = kazanc;
  k.connect(g).connect(cikis);
  k.start();
}
const donguler = new Map<string, { k: AudioBufferSourceNode; g: GainNode }>();
/** Döngü sesi (su, çark, pervane): açılır ya da kısılır. */
function dongu(ad: string, acik: boolean) {
  if (TEST) sesKaydi.push({ ad: (acik ? 'dongu-bas-' : 'dongu-bit-') + ad, t: performance.now(), kazanc: 1 });
  const ctx = sesMotorunuAc(), cikis = efektCikisi(), b = tamponlar.get('efekt-' + ad);
  if (!ctx || !cikis || !b) return;
  let d = donguler.get(ad);
  if (!d && acik) {
    const k = ctx.createBufferSource(), g = ctx.createGain();
    k.buffer = b; k.loop = true; g.gain.value = 0;
    k.connect(g).connect(cikis); k.start();
    d = { k, g };
    donguler.set(ad, d);
  }
  d?.g.gain.setTargetAtTime(acik ? 0.7 * (DUZEY[ad] ?? 1) : 0, ctx.currentTime, 0.08);
}
let konusan: AudioBufferSourceNode | null = null;
let okuma: Promise<void> | undefined;
let sonSoz = '';
let sozBitti: (() => void) | null = null;
const kuyruk: (() => void)[] = [];
function soyle(ad: keyof typeof sozler, sonra?: () => void) {
  if(okuma&&!ingilizce()){kuyruk.push(()=>soyle(ad,sonra));return}
  if (!uygulama.i.ayarlar.konusma) { if (sonra) queueMicrotask(sonra); return; }
  if (ad === sonSoz) { sonra?.(); return; }
  sonSoz = ad;
  const ctx = sesMotorunuAc(), cikis = konusmaCikisi(), b = tamponlar.get(ad);
  if (TEST) sesKaydi.push({ ad, t: performance.now(), kazanc: 1 });
  try { konusan?.stop(); } catch { /* bitmiş */ }
  sozBitti = null;
  kok.dataset.soz = ad;
  if (ingilizce()) {
    const bu = okuma = konus(sozler[ad]);
    void bu.then(() => {
      if (bu !== okuma) return;
      okuma = undefined;
      sonra?.();
      if (!okuma) kuyruk.shift()?.();
    });
    return;
  }
  if (!ctx || !cikis || !b) { if (sonra) setTimeout(sonra, 1200); return; }
  const k = ctx.createBufferSource();
  k.buffer = b;
  k.connect(cikis);
  konusan = k;
  sozBitti = sonra ?? null;
  k.onended = () => {
    if (konusan !== k) return;
    konusan = null;
    const f = sozBitti; sozBitti = null; f?.();
    if (!konusan && !okuma && kuyruk.length) kuyruk.shift()!();
  };
  k.start();
}
canliDugmeSus(() => !!konusan || !!okuma);
const sirayla = (ad: keyof typeof sozler, sonra?: () => void) => { if (konusan || okuma) kuyruk.push(() => soyle(ad, sonra)); else soyle(ad, sonra); };
/**
 * Aşamanın girişi (yönetici 26 Kasım: her devrenin kendi kısa cümlesi, "Su çarkı dönsün diye suyu oraya götürelim!"). Devrenin
 * ilk aşamasında Ceren devreye özgü cümleyi söyler; çocuk o türde (su ya da ışık) henüz devre bitirmediyse ardından nasıl
 * yapılacağını da (vana ya da şalter). Karışık devrenin ışık aşaması genel ışık girişiyle.
 */
function girisSozleri(): (keyof typeof sozler)[] {
  const a = asamalar[asamaNo];
  const genel = d.tur === 'su' ? 'c-su-giris' : 'c-isik-giris';
  const ozel = ('c-giris-' + a.devre.id) as keyof typeof sozler;
  if (a.devre.asamalar[0] !== a.asama || !(ozel in sozler)) return [genel];
  const turuBiliyor = panoKaydi.biten.some((id) => DEVRELER.find((x) => x.id === id)?.asamalar.some((y) => y.tur === d.tur));
  return turuBiliyor ? [ozel] : [ozel, genel];
}
function girisiSoyle(siraya = false) {
  if(asamaNo>0 && gorev==='m2' && !ingilizce() && sesVar('dn-m2')) {
    if(okuma)return;
    if(konusan){kuyruk.push(()=>girisiSoyle(true));return}
    kok.dataset.soz='dn-m2';
    const bu=okuma=yeniSoz('dn-m2').then(()=>{},()=>{});
    void bu.then(()=>{
      if(okuma!==bu)return;
      okuma=undefined;
      kuyruk.shift()?.();
    });
    return;
  }
  const [a, b] = girisSozleri();
  (siraya ? sirayla : soyle)(a, b ? () => sirayla(b) : undefined);
}

// ----- Tur -----
type Durum = 'kur' | 'akiyor' | 'kacti' | 'basari' | 'bitti';
let durum: Durum = 'kur';
let d: Duzen & { nesne?: Nesneler } = duzen('su', YAS);
// ----- Günün devreleri (devreler.ts): ilk gün bugünkü su ve ışık turları; her yeni oyun gününde iki devre daha açılır -----
const gunAnahtari = (t = new Date()) => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
const TEST_GUN = ARAMA.get('gun');
const bugun = TEST_GUN && /^\d{4}-\d{2}-\d{2}$/.test(TEST_GUN) ? TEST_GUN : gunAnahtari();
let panoKaydi: PanoKaydi;
try { panoKaydi = panoKaydiTemiz(JSON.parse(localStorage.getItem(PANO_ANAHTARI) || 'null')); } catch { panoKaydi = panoKaydiTemiz(null); }
const kaydiYaz = (k: PanoKaydi) => { panoKaydi = k; try { localStorage.setItem(PANO_ANAHTARI, JSON.stringify(k)); } catch { /* özel pencere */ } };
kaydiYaz(gunuIsle(panoKaydi, bugun));
// Test kipinde ?devre=N (1…12) yalnız o devre.
const istenenDevre = Number(ARAMA.get('devre'));
const gorev=sec('pano',ARAMA.get('deney'));
const hat=gorev==='m2'?'dinamo':['su-asagi','su-yukari','su-zikzak','su-uzun'][(oku().m1??0)%4];
const oturum: Devre[] = TEST && istenenDevre >= 1 && istenenDevre <= DEVRELER.length ? [DEVRELER[istenenDevre - 1]] : [DEVRELER.find(d=>d.id===hat)!];
/** Oturumun aşamaları sırayla (devre, aşama). */
const asamalar: { devre: Devre; asama: Asama; son: boolean }[] = oturum.flatMap((dv) => dv.asamalar.map((a, n) => ({ devre: dv, asama: a, son: n === dv.asamalar.length - 1 })));
let asamaNo = 0;
const yerlesen = new Map<string, Parca>();
const parcaEl = new Map<string, HTMLElement>();
let tepsiEl: { el: HTMLElement; p: Parca; yer: number; yerlesti: boolean }[] = [];
let turEl: HTMLElement[] = [];
let kacmaSayisi = 0;
let ayrildi = false;
let finalKonusuyor = false;
const durumYaz = (x: Durum) => {
  durum = x;
  kok.dataset.durum = x;
  // Başarı sözü ve ardından gelen kısa bekleme tek geçiştir.
  dinle.disabled = ayrildi || x === 'basari' || finalKonusuyor;
};
const parcaCizimi = (tur: Tur, p: Parca, dolu = false): Cizim =>
  tur === 'su' ? ((p.tur === 'duz' ? 'boru-duz' : 'boru-dirsek') + (dolu ? '-dolu' : '')) as Cizim : p.tur === 'duz' ? 'kablo-duz' : 'kablo-dirsek';

let vanaEl: HTMLElement | null = null, carkEl: HTMLElement | null = null, salterEl: HTMLElement | null = null, ampulEl: HTMLElement | null = null;
let kanatEl: HTMLElement | null = null, fiskirmaEl: HTMLElement | null = null;
let vanaTutamak: HTMLButtonElement | null = null, salterTutamak: HTMLButtonElement | null = null;

function parcaKoy(k: Kare, p: Parca, sabit: boolean) {
  const el = resim(parcaCizimi(d.tur, p), 'pn-parca' + (sabit ? ' sabit' : ' takili'), kareKutusu(k));
  el.style.rotate = p.aci + 'deg';
  el.dataset.kare = anahtar(k);
  parcaEl.set(anahtar(k), el);
  turEl.push(el);
  if (!sabit) {
    // Takılan dirseğe dokununca 90° döner (düz boruya dokunmak da çevirir: yatay ↔ dikey). Görünen açı hep artar.
    let gorunen: number = p.aci;
    el.addEventListener('pointerdown', (e) => {
      if (durum !== 'kur' && durum !== 'kacti') return;
      e.preventDefault();
      const yeni = { tur: p.tur, aci: sonrakiAci(yerlesen.get(anahtar(k))!.aci) };
      yerlesen.set(anahtar(k), yeni);
      gorunen += 90;
      el.style.rotate = gorunen + 'deg';
      efekt('tik', 0.8);
    });
  }
  return el;
}

function asamayiKur(no: number) {
  asamaNo = Math.max(0, no);
  const { asama, devre } = asamalar[asamaNo];
  const tur: Tur = asama.tur;
  kok.dataset.devre = devre.id;
  for (const el of turEl) el.remove();
  turEl = [];
  parcaEl.clear();
  yerlesen.clear();
  tepsiEl = [];
  kacmaSayisi = 0;
  d = asamaDuzeni(asama, YAS==='minik'?'dort':YAS);
  kok.dataset.tur = tur;
  // Nesnelerin yeri devreden (devreler.ts); kutular ızgaradan.
  const n = d.nesne ?? {};
  const DEPO_K = n.depo ? kareKutusu(n.depo, 2, 2) : DEPO, CARK_K = n.cark ? kareKutusu(n.cark, 2, 2) : CARK;
  const VANA_K = n.depo ? { x: IZGARA.x + (n.depo.i + 2) * IZGARA.kare - 95, y: IZGARA.y + (n.depo.j + 1.5) * IZGARA.kare - 115, w: 120, h: 120 } : VANA;
  const PIL_K = n.pil ? kareKutusu(n.pil, 2, 1) : PIL, AMPUL_K = n.ampul ? kareKutusu(n.ampul, 1, 2) : AMPUL;
  const GOVDE_K = n.pervane ? kareKutusu(n.pervane) : n.ampul ? null : PERVANE_GOVDE;
  const KANAT_K = n.pervane ? { x: IZGARA.x + (n.pervane.i + 0.5) * IZGARA.kare - 80, y: IZGARA.y + n.pervane.j * IZGARA.kare + 30 - 80, w: 160, h: 160 } : PERVANE_KANAT;
  const SALTER_K = d.salter ? kareKutusu(d.salter) : SALTER;
  if (tur === 'su') {
    turEl.push(resim('depo', 'pn-depo', DEPO_K));
    vanaEl = resim('vana', 'pn-vana', VANA_K);
    carkEl = resim('su-carki', 'pn-cark', CARK_K);
    fiskirmaEl = resim('su-fiskirma', 'pn-fiskirma', { x: 0, y: 0, w: 160, h: 160 });
    turEl.push(vanaEl, carkEl, fiskirmaEl);
    vanaTutamak = document.createElement('button');
    vanaTutamak.className = 'pn-tutamak';
    vanaTutamak.setAttribute('aria-label', 'Kırmızı vanayı aç');
    yuzde({ x: VANA_K.x - 20, y: VANA_K.y - 20, w: VANA_K.w + 40, h: VANA_K.h + 40 }, vanaTutamak);
    vanaTutamak.addEventListener('click', vanaAc);
    kok.append(vanaTutamak);
    turEl.push(vanaTutamak);
  } else {
    // Karışık devre: pil yok, kaynak dönmeye devam eden su çarkının dinamosu.
    if (n.dinamo) {
      const c = resim('su-carki', 'pn-cark doner', CARK_K); turEl.push(c); dongu('cark', true);
      // Su aşamasının deposu, açık vanası ve dolu boruları panoda kalır, su akmaya devam eder: çocuk çarkın neden döndüğünü görür.
      const su = asamalar[asamaNo - 1]?.devre === devre ? asamalar[asamaNo - 1].asama : devre.asamalar.find((x) => x.tur === 'su');
      if (su?.nesne.depo) {
        const dp = su.nesne.depo;
        turEl.push(resim('depo', 'pn-depo', kareKutusu(dp, 2, 2)));
        const v = resim('vana', 'pn-vana acik', { x: IZGARA.x + (dp.i + 2) * IZGARA.kare - 95, y: IZGARA.y + (dp.j + 1.5) * IZGARA.kare - 115, w: 120, h: 120 });
        turEl.push(v);
        for (const b of su.yol) { const el = resim(parcaCizimi('su', b, true), 'pn-parca sabit akti pn-onceki', kareKutusu(b)); el.style.rotate = b.aci + 'deg'; turEl.push(el); }
        dongu('su', true);
      }
    }
    else turEl.push(resim('pil', 'pn-pil', PIL_K));
    salterEl = resim('salter-kapali', 'pn-salter', SALTER_K);
    ampulEl = resim('ampul-sonuk', 'pn-ampul', AMPUL_K);
    turEl.push(salterEl, ampulEl);
    if (GOVDE_K) { turEl.push(resim('pervane-govde', 'pn-pervane-govde', GOVDE_K)); kanatEl = resim('pervane-kanat', 'pn-kanat', KANAT_K); turEl.push(kanatEl); } else kanatEl = null;
    salterTutamak = document.createElement('button');
    salterTutamak.className = 'pn-tutamak';
    salterTutamak.setAttribute('aria-label', 'Yeşil şalteri indir');
    yuzde({ x: SALTER_K.x - 10, y: SALTER_K.y - 30, w: SALTER_K.w + 20, h: SALTER_K.h + 40 }, salterTutamak);
    salterTutamak.addEventListener('click', salterIndir);
    kok.append(salterTutamak);
    turEl.push(salterTutamak);
  }
  for (const s of d.sabit) if (!(d.salter && s.i === d.salter.i && s.j === d.salter.j)) parcaKoy(s, s, true);
  for (const b of d.bosluk) {
    const y = resim('yuva-kare', 'pk-yuva nabiz pn-yuva', kareKutusu(b));
    y.dataset.kare = anahtar(b);
    turEl.push(y);
  }
  const rafta=tepsi(d);
  if(YAS==='bes' && gorev==='m1' && rafta.length===3)
    rafta.splice(1,0,{tur:rafta[0].tur==='duz'?'dirsek':'duz',aci:0});
  rafta.forEach((p, n) => {
    const el = resim(parcaCizimi(tur, p), 'pn-parca pn-tepside', tepsiKutusu(n, p.tur));
    turEl.push(el);
    const t = { el, p, yer: n, yerlesti: false };
    tepsiEl.push(t);
    surukleBagla(t);
  });
  durumYaz('kur');
  kinoPoz('kino-pano-bekle');
  cerenPoz('ceren-pano-bekle');
}
function tepsiKutusu(n: number, tur: Parca['tur']): Kutu {
  // Tepsideki parça panodaki yerine oturacağı boyda (yönetici 26 Kasım: çocuk hangi parçanın hangi boşluğa uyduğunu boyundan anlasın).
  const b = YAS==='bes' && gorev==='m1' && d.bosluk.length===3 ? {x:500+224*n,y:845} : TEPSI.bolmeler[n], k = IZGARA.kare;
  // Gözün içinde ortalanan, çizimin görünen kısmı (tuval değil). Tepside parça hep 0°'de: düzün görüneni tuvalin ortasında
  // (y 0,35–0,65), dirseğinki sol altta (x 0–0,67, y 0,34–1). Bölmenin görünen ortası tepsi çiziminde 12 px yukarıda.
  const gx = tur === 'dirsek' ? 0.335 : 0.5, gy = tur === 'dirsek' ? 0.67 : 0.5;
  return { x: b.x - k * gx, y: b.y - 12 - k * gy, w: k, h: k };
}

/** Tepsideki parça: sürüklenip bir boşluğa bırakılır ya da dokununca ilk boşluğa uçar. */
/** Düz parça düz boşluğa, dirsek dirsek boşluğuna girer: yanlış parça yerleşip panoyu çözülmez bırakmaz (14 Aralık). */
const uyar = (p: Parca, k: Kare) => d.bosluk.some((b) => b.i === k.i && b.j === k.j && b.tur === p.tur) && bosMu(d, k, yerlesen);
function surukleBagla(t: { el: HTMLElement; p: Parca; yer: number; yerlesti: boolean }) {
  const el = t.el;
  el.style.pointerEvents = 'auto';
  el.addEventListener('pointerdown', (e) => {
    if (t.yerlesti || durum === 'akiyor' || durum === 'basari' || durum === 'bitti') return;
    e.preventDefault();
    sesiAc();
    void sesleriYukle();
    el.setPointerCapture(e.pointerId);
    const bas = { x: e.clientX, y: e.clientY };
    el.classList.add('pk-tutulan');
    const tasi = (ev: PointerEvent) => {
      const r = kok.getBoundingClientRect();
      const x = ((ev.clientX - r.left) / r.width) * FON.w, y = ((ev.clientY - r.top) / r.height) * FON.h;
      yuzde({ x: x - IZGARA.kare / 2, y: y - IZGARA.kare / 2, w: IZGARA.kare, h: IZGARA.kare }, el);
      return { x, y };
    };
    const birak = (ev: PointerEvent) => {
      el.removeEventListener('pointermove', tasi);
      el.removeEventListener('pointerup', birak);
      el.removeEventListener('pointercancel', birak);
      el.classList.remove('pk-tutulan');
      let hedef: Kare | null = null;
      if (Math.hypot(ev.clientX - bas.x, ev.clientY - bas.y) < 14) hedef = d.bosluk.find((b) => b.tur === t.p.tur && bosMu(d, b, yerlesen)) ?? null;
      else { const { x, y } = tasi(ev); const k = hangiKare(x, y); if (k && uyar(t.p, k)) hedef = k; }
      if (!hedef) {
        el.classList.add('pn-geri');
        yuzde(tepsiKutusu(t.yer, t.p.tur), el);
        setTimeout(() => el.classList.remove('pn-geri'), 360);
        // Panonun üstüne bırakıldıysa (boşluk değil): komik "püf".
        if (Math.hypot(ev.clientX - bas.x, ev.clientY - bas.y) >= 14) { efekt('puf'); tepki(kino); }
        return;
      }
      yerlestir(t, hedef);
    };
    el.addEventListener('pointermove', tasi);
    el.addEventListener('pointerup', birak);
    el.addEventListener('pointercancel', birak);
  });
}
function yerlestir(t: { el: HTMLElement; p: Parca; yer: number; yerlesti: boolean }, k: Kare) {
  t.yerlesti = true;
  t.el.remove();
  yerlesen.set(anahtar(k), { ...t.p });
  parcaKoy(k, t.p, false).classList.add('pk-oturdu');
  kok.querySelector<HTMLElement>('.pn-yuva[data-kare="' + anahtar(k) + '"]')?.classList.add('dolu');
  efekt('tik');
}

// ----- Çalıştır -----
const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** Akışı kare kare gösterir (su turunda borular dolar). */
async function akisiGoster(s: AkisSonucu) {
  for (const k of s.yol) {
    const el = parcaEl.get(anahtar(k));
    const p = yerlesen.get(anahtar(k)) ?? d.sabit.find((x) => x.i === k.i && x.j === k.j);
    if (el && p && d.tur === 'su') resmiDegistir(el, parcaCizimi('su', p, true));
    el?.classList.add('akti');
    await bekle(170);
  }
}
function borulariBosalt() {
  for (const [a, el] of parcaEl) {
    const p = yerlesen.get(a) ?? d.sabit.find((x) => anahtar(x) === a);
    if (p && d.tur === 'su') resmiDegistir(el, parcaCizimi('su', p));
    el.classList.remove('akti');
  }
}
async function vanaAc() {
  if (durum !== 'kur' && durum !== 'kacti') return;
  sesiAc();
  durumYaz('akiyor');
  vanaEl?.classList.add('acik');
  await sesleriYukle();
  efekt('vana');
  dongu('su', true);
  const s = akis(d, panodakiler(d, yerlesen));
  await akisiGoster(s);
  if (s.ulasti) {
    durumYaz('basari');
    carkEl?.classList.add('doner');
    dongu('cark', true);
    efekt('konfeti', 0.7);
    kinoPoz('kino-pano-sevin');
    cerenPoz('ceren-pano-alkis');
    asamaBitti();
    const sonraki = asamalar[asamaNo + 1];
    if (!sonraki) { finale('k-cark'); return; }
    // Karışık devrede çark dönmeye devam eder (dinamo ışık aşamasının kaynağı).
    const dinamo = !!sonraki.asama.nesne.dinamo;
    sirayla('k-cark', () => { setTimeout(() => { dongu('su', false); if (!dinamo) dongu('cark', false); sonrakiAsamaya(); }, 400); });
    return;
  }
  await kacis(s);
  dongu('su', false);
  vanaEl?.classList.remove('acik');
  borulariBosalt();
  durumYaz('kacti');
}
/** Açık uçtan fışkırma (su) ya da yanmayan ampul (ışık): komik, cezasız; ipucu sözü. */
async function kacis(s: AkisSonucu) {
  kacmaSayisi++;
  const sonraki = s.sizinti ? komsu(s.sizinti, s.sizinti.yon) : null;
  const dirsekTers = !!sonraki && yerlesen.get(anahtar(sonraki))?.tur === 'dirsek';
  if (d.tur === 'su' && s.sizinti && fiskirmaEl) {
    const o = kareOrtasi(s.sizinti), yon: Yon = s.sizinti.yon;
    const dx = yon === 'D' ? 75 : yon === 'B' ? -75 : 0, dy = yon === 'G' ? 75 : yon === 'K' ? -75 : 0;
    yuzde({ x: o.x + dx, y: o.y + dy - 80, w: 160, h: 160 }, fiskirmaEl);
    fiskirmaEl.style.rotate = ({ D: 0, G: 90, B: 180, K: 270 } as const)[yon] + 'deg';
    fiskirmaEl.classList.add('acik');
    efekt('fiskir');
    kinoPoz('kino-pano-islak');
    soyle('k-islak', () => { if (kacmaSayisi === 1 || dirsekTers) soyle(dirsekTers ? 'c-cevir' : 'c-su-kacti'); });
    await bekle(1700);
    fiskirmaEl.classList.remove('acik');
    kinoPoz('kino-pano-bekle');
  } else {
    efekt('bzz');
    soyle(dirsekTers ? 'c-cevir' : 'c-isik-yok');
    await bekle(1100);
  }
}
/** Devrenin son aşamasıysa devre kayda yazılır (Deney Defteri, İngilizce oturumunun defteri, PANO_ANAHTARI'ndan okur). */
function asamaBitti() {
  const a = asamalar[asamaNo];
  if (a?.son) kaydiYaz(devreBitti(panoKaydi, a.devre.id));
}
/** Sıradaki aşama: aynı devrenin ışık aşaması ya da günün sıradaki devresi. */
function sonrakiAsamaya() {
  if (ayrildi || durum !== 'basari' || !asamalar[asamaNo + 1]) return;
  carkEl?.classList.remove('doner');
  vanaTutamak?.remove();
  salterTutamak?.remove();
  kanatEl?.classList.remove('doner');
  ampulEl?.classList.remove('yanik');
  for (const ad of ['su', 'pervane']) dongu(ad, false);
  if (!asamalar[asamaNo + 1]?.asama.nesne.dinamo) dongu('cark', false);
  asamayiKur(asamaNo + 1);
  girisiSoyle(true);
  davet();
}
function donguleriSustur() {
  for (const ad of ['su', 'cark', 'pervane']) dongu(ad, false);
}
function finalSozu() {
  if (ayrildi || !finalKonusuyor) return;
  soyle('c-final', () => {
    finalKonusuyor = false;
    if (ayrildi) return;
    if (durum === 'bitti') dinle.disabled = false;
    setTimeout(() => { if (durum === 'bitti') donguleriSustur(); }, 1500);
  });
}
/** İleri iki saniyede açılır. Dinle ilk iki söz bitmeden onları kesmemeli. */
function finale(ilk: 'k-cark' | 'k-yandi') {
  finalKonusuyor = true;
  soyle(ilk, finalSozu);
  setTimeout(() => {
    if (ayrildi || durum !== 'basari') return;
    durumYaz('bitti');
    if (!finalKonusuyor) donguleriSustur();
    bitir(gorev);
    kinoPoz('kino-pano-bekle');
    cerenPoz('ceren-pano-bekle');
  }, 2000);
}
async function salterIndir() {
  if (durum !== 'kur' && durum !== 'kacti') return;
  sesiAc();
  durumYaz('akiyor');
  if (salterEl) resmiDegistir(salterEl, 'salter-acik');
  await sesleriYukle();
  efekt('salter');
  const s = akis(d, panodakiler(d, yerlesen), true);
  await akisiGoster(s);
  if (s.ulasti) {
    durumYaz('basari');
    if (ampulEl) resmiDegistir(ampulEl, 'ampul-yanik');
    ampulEl?.classList.add('yanik');
    kanatEl?.classList.add('doner');
    efekt('ampul');
    dongu('pervane', true);
    kinoPoz('kino-pano-sevin');
    cerenPoz('ceren-pano-alkis');
    asamaBitti();
    if (!asamalar[asamaNo + 1]) { finale('k-yandi'); return; }
    soyle('k-yandi', () => setTimeout(sonrakiAsamaya, 600));
    return;
  }
  await kacis(s);
  if (salterEl) resmiDegistir(salterEl, 'salter-kapali');
  borulariBosalt();
  durumYaz('kacti');
}

/** Açılış işareti (KALITE-KURALLARI 6: çocuk 1 sn içinde ne yapacağını görür). */
function davet() {
  const ilk = d.bosluk.find((b) => bosMu(d, b, yerlesen));
  if (!ilk) return;
  const y = kok.querySelector<HTMLElement>('.pn-yuva[data-kare="' + anahtar(ilk) + '"]');
  y?.classList.add('vurgu');
  setTimeout(() => y?.classList.remove('vurgu'), 1800);
  const p = tepsiEl.find((x) => !x.yerlesti);
  p?.el.classList.add('zipla');
  setTimeout(() => p?.el.classList.remove('zipla'), 1300);
  tepki(kino);
}
/** Pano baştan: su turu, parçalar tepside. */
function yenidenBasla() {
  tekrar.hidden = true;
  finalKonusuyor = false;
  donguleriSustur();
  kanatEl?.classList.remove('doner');
  ampulEl?.classList.remove('yanik');
  salterTutamak?.remove();
  asamayiKur(0);
  sonSoz = '';
  davet();
  girisiSoyle();
}
// ----- Başlangıç -----
asamayiKur(0);
let basladi = false;
async function basla() {
  if (basladi) return;
  basladi = true;
  sesiAc();
  davet();
  await sesleriYukle();
  girisiSoyle();
}
// Bekleyen çocuğa el: önce boşluğa uyan parça, sonra çevrilecek parça, hepsi doğruysa vana ya da şalter.
deneyEli(() => {
  if (durum === 'bitti') return { nereden: tekrar };
  if (durum !== 'kur' && durum !== 'kacti') return null;
  const bos = d.bosluk.find((b) => bosMu(d, b, yerlesen));
  if (bos) return { nereden: tepsiEl.find((x) => !x.yerlesti && x.p.tur === bos.tur)?.el, nereye: kok.querySelector('.pn-yuva[data-kare="' + anahtar(bos) + '"]') };
  const ters = d.bosluk.find((b) => { const p = yerlesen.get(anahtar(b)); return !!p && (b.tur === 'duz' ? p.aci % 180 !== b.aci % 180 : p.aci !== b.aci); });
  return { nereden: ters ? parcaEl.get(anahtar(ters)) : d.tur === 'su' ? vanaTutamak : salterTutamak };
});
tekrar.onclick = () => { sesiAc(); efekt('tik'); yenidenBasla(); };
kok.addEventListener('pointerdown', () => { void basla(); }, { once: true, capture: true });
if (HAZIR) { const ctx = sesMotorunuAc(); if (ctx && ctx.state === 'running') void basla(); }
// Ev ve geri: laboratuvardan gelindiyse (çizimleri tam) laboratuvara, yoksa ana menüye.
function labaDon() {
  if (ayrildi) return;
  ayrildi = true;
  dinle.disabled = true;
  donguleriSustur();
  odaya();
}
ev.onclick = () => { sesiAc(); labaDon(); };
dinle.onclick = () => {
  if (dinle.disabled) return;
  sesiAc();
  const asama = asamaNo;
  void sesleriYukle()?.then(() => {
    if (dinle.disabled || asama !== asamaNo) return;
    sonSoz = '';
    if (durum === 'bitti') {
      finalKonusuyor = true;
      dinle.disabled = true;
      finalSozu();
    }
    else girisiSoyle();
  });
};
geriDinle(() => { if (!labHazir()) return false; labaDon(); return true; });

// Çizimsiz denetim görünümü (yalnız test kipi): ızgara, boşluklar, akış.
if (!HAZIR) {
  const c = document.createElement('canvas');
  c.className = 'pk-denetim';
  c.width = FON.w;
  c.height = FON.h;
  kok.append(c);
  const g = c.getContext('2d')!;
  const ciz = () => {
    g.clearRect(0, 0, FON.w, FON.h);
    g.strokeStyle = 'rgb(120 90 60 / .35)';
    for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(IZGARA.x + i * 150, IZGARA.y); g.lineTo(IZGARA.x + i * 150, IZGARA.y + 600); g.stroke(); }
    for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(IZGARA.x, IZGARA.y + j * 150); g.lineTo(IZGARA.x + 1050, IZGARA.y + j * 150); g.stroke(); }
    g.lineWidth = 16;
    for (const [a, el] of parcaEl) {
      const [i, j] = a.split(',').map(Number);
      const p = yerlesen.get(a) ?? d.sabit.find((x) => x.i === i && x.j === j)!;
      const o = kareOrtasi({ i, j });
      g.strokeStyle = el.classList.contains('akti') ? (d.tur === 'su' ? '#3a8ee8' : '#f2c230') : '#8a6a4a';
      for (const y of uclar(p)) {
        g.beginPath(); g.moveTo(o.x, o.y);
        g.lineTo(o.x + (y === 'D' ? 75 : y === 'B' ? -75 : 0), o.y + (y === 'G' ? 75 : y === 'K' ? -75 : 0)); g.stroke();
      }
    }
    g.lineWidth = 2;
    requestAnimationFrame(ciz);
  };
  requestAnimationFrame(ciz);
}

declare global { interface Window { __pano?: unknown } }
if (TEST) {
  window.__pano = {
    durum: () => durum, tur: () => d.tur, devre: () => asamalar[asamaNo].devre.id, oturum: () => oturum.map((x) => x.id), sesKaydi, basla, vanaAc, salterIndir, yenidenBasla,
    bosluklar: () => d.bosluk.map((b) => ({ ...b })),
    /** Tepsideki n. parçayı karesine koyar (test). */
    yerlestir: (n: number, i: number, j: number) => { const t = tepsiEl[n]; if (t && !t.yerlesti) yerlestir(t, { i, j }); },
    cevir: (i: number, j: number) => parcaEl.get(i + ',' + j)?.dispatchEvent(new PointerEvent('pointerdown')),
    aci: (i: number, j: number) => yerlesen.get(i + ',' + j)?.aci,
  };
}
