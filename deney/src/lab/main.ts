import { deneyEli } from '../el';
import { sesiAc } from '../../../src/audio/ses';
import { DUGME, dugmeCizimi } from '../dugme';
import { canliDugmeSus } from '../../../src/ui/canli-dugme';
import { ingilizce } from '../../../src/dil';
import { geriDinle } from '../../../src/kabuk/yon';
import { kilitli } from '../../../src/engine/erisim';
import { adres, odaYolu } from './gecis';
import { maceraMi, oku, siradaki, UCRETSIZ } from './akis';
import { anaMenuyeDon } from '../../../src/uygulama';
import { birkaciniYukle, efekt, konusuyor, ortamSesi, soyle } from '../parkur/ses';
import { coz, resimGoster } from '../coz';
import { LAB_KAYIT_ANAHTARI, ZAMAN, acildi, gunAnahtari, gunuIsle, kayitTemiz, type LabKaydi, type Oneri } from './ilk';
import { CEREN_KUTU, ISTASYONLAR, ISTASYON_ACIK, KINO_KUTU, labCizim, labOynanir, type Istasyon } from './hazir';
import './stil.css';
import { deneyMuzigi } from '../muzik';
// Ekranın müzik döngüsü (Barış'ın dosyası gelince; yoksa sessiz). Sayfa değişince kendiliğinden biter.
deneyMuzigi('dn-lab');
// Ortam: kısık laboratuvar tıkırtısı ve şişelerden kabarcık (müzik gelene kadar da ekran sessiz kalmaz). Sayfa değişince biter.
ortamSesi();
canliDugmeSus(konusuyor);

const FON = { w: 1672, h: 941 };
const AZ_HAREKET = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kok = document.querySelector<HTMLElement>('#sahne')!;
document.body.classList.add('lb-acilis');
kok.className = 'lb-sahne';
kok.replaceChildren();
document.body.dataset.ekran = 'lab';
document.title = 'Minkino · Deneyler';

/** Fon pikselindeki kutuyu yüzde olarak yerleştirir (sahne ölçeklenince birlikte). */
function yer(el: HTMLElement, k: { x: number; y: number; w: number; h: number }) {
  el.style.left = (k.x / FON.w) * 100 + '%';
  el.style.top = (k.y / FON.h) * 100 + '%';
  el.style.width = (k.w / FON.w) * 100 + '%';
  el.style.height = (k.h / FON.h) * 100 + '%';
  return el;
}
/** Tek çizim. */
function resim(ad: string, sinif: string) {
  const el = document.createElement('div');
  el.className = 'lb-oge ' + sinif;
  const url = labCizim(ad);
  if (url) el.innerHTML = '<img src="' + url + '" alt="" draggable="false">';
  else el.dataset.ad = ad;
  return el;
}

const sigdir = () => {
  const z = Math.min(innerWidth / FON.w, innerHeight / FON.h);
  kok.style.width = FON.w * z + 'px';
  kok.style.height = FON.h * z + 'px';
  kok.style.left = (innerWidth - FON.w * z) / 2 + 'px';
  kok.style.top = (innerHeight - FON.h * z) / 2 + 'px';
};
sigdir();
addEventListener('resize', sigdir);
const fon = labCizim('lab-fon');
// Ekran oranı 16:9 değilse (iPad 4:3, telefon 19,5:9) fonun dışında bant kalmasın: Astra'nın dört yana uzayan duvarı ve zemini
// (lab-fon-uzun, 2040 × 1254; lab-fon (184, 156)'da piksel piksel aynı). Dünya ve dokunma alanları yine 1672 × 941.
const fonUzun = labCizim('lab-fon-uzun');
if (fonUzun) {
  const u = document.createElement('div');
  u.className = 'lb-fon-uzun';
  u.style.cssText = 'position:absolute;pointer-events:none;z-index:-1;background:url("' + fonUzun + '") 0 0/100% 100% no-repeat;left:' + (-184 / FON.w) * 100 + '%;top:' + (-156 / FON.h) * 100 + '%;width:' + (2040 / FON.w) * 100 + '%;height:' + (1254 / FON.h) * 100 + '%';
  // 13:6'dan geniş telefonda uzun fon da yetmez: iki yanına kendi aynası gelir, kenarda şerit kalmaz.
  const a = u.cloneNode() as HTMLElement;
  a.className = 'lb-fon-ayna';
  a.style.left = ((-184 - 2040) / FON.w) * 100 + '%';
  a.style.width = ((3 * 2040) / FON.w) * 100 + '%';
  a.style.backgroundSize = 'calc(100% / 3) 100%';
  a.style.backgroundRepeat = 'repeat-x';
  a.style.transform = 'scaleX(-1)';
  kok.prepend(a, u);
  kok.style.isolation = 'isolate';
  kok.style.overflow = 'visible';
} else if (fon) kok.style.backgroundImage = 'url("' + fon + '")';

let odaAcildi: () => void = () => undefined;
const odaAcilisi = new Promise<void>((r) => { odaAcildi = r; });

// ----- Kino ve Ceren (ortada; boşta göz kırpar) -----
const kino = resim('lab-kino-bekle-0', 'lb-karakter lb-kino');
const ceren = resim('lab-ceren-bekle-0', 'lb-karakter lb-ceren');
kok.append(yer(kino, KINO_KUTU), yer(ceren, CEREN_KUTU));
function kare(el: HTMLElement, ad: string) {
  const img = el.querySelector('img');
  const url = labCizim(ad);
  if (img && url) resimGoster(img, url);
}
/** Kısa poz: karakter bir an bu kareye geçer, sonra bekleme karesine döner (kare yoksa yalnız CSS hareketi). */
const pozSonu = new WeakMap<HTMLElement,number>();
function poz(el: HTMLElement, onek: string, ad: string, ms: number) {
  if (!labOynanir(onek + '-' + ad)) return;
  kare(el, onek + '-' + ad);
  clearTimeout(pozSonu.get(el));
  pozSonu.set(el, window.setTimeout(() => {
    pozSonu.delete(el);
    kare(el, onek + '-bekle-0');
  }, ms));
}
/** Kare dizisi (ad-0 … ad-n-1) hepsi varsa adları, yoksa boş. */
const dizi = (ad: string, n: number) => { const a = Array.from({ length: n }, (_, i) => ad + '-' + i); return a.every((x) => labOynanir(x)) ? a : []; };
function oynat(el: HTMLElement, kareler: string[], ms: number, son: string) {
  kareler.forEach((k, i) => setTimeout(() => kare(el, k), i * ms));
  setTimeout(() => kare(el, son), kareler.length * ms);
}
function goz(el: HTMLElement, onek: string) {
  if (pozSonu.has(el) || (el === ceren && elSalliyor)) return;
  kare(el, onek + '-bekle-1');
  setTimeout(() => { if (!pozSonu.has(el)) kare(el, onek + '-bekle-0'); }, 180);
}
void odaAcilisi.then(() => setInterval(() => {
  if (document.hidden) return;
  // Karakter ve kendi kareleri birlikte seçilir (ayrı ayrı seçilince Kino'nun yerine Ceren'in göz kırpması geliyordu).
  if (Math.random() < 0.5) goz(kino, 'lab-kino'); else goz(ceren, 'lab-ceren');
}, 2600));
// Açılışta Ceren el sallar (kareler gelince); Kino istasyonları gösterir.
const selam = AZ_HAREKET ? [] : dizi('lab-ceren-el-salla', 10);
let elSalliyor = selam.length > 0;
void odaAcilisi.then(() => poz(kino, 'lab-kino', 'isaret', 1400));
void odaAcilisi.then(() => Promise.all(selam.map(ad => coz(labCizim(ad))))).then(() => {
  if (!selam.length || !ceren.isConnected) return;
  // Oda ilk açılırken ana iş parçacığı meşgulse ara pozları atlama.
  // İstasyona dokunulursa alkış pozunu yarım kalan selamla değiştirme.
  let i = 0, sonraki = 0;
  function elSalla(an: number) {
    if (!ceren.isConnected || gidiyor) { elSalliyor = false; return; }
    if (an >= sonraki) {
      if (i === selam.length) {
        kare(ceren, 'lab-ceren-bekle-0');
        elSalliyor = false;
        return;
      }
      kare(ceren, selam[i++]);
      sonraki = an + 100;
    }
    requestAnimationFrame(elSalla);
  }
  requestAnimationFrame(elSalla);
});

// ----- Günlük kayıt ve öneri (ilk.ts) -----
// Eski açılış ve gün kayıtları korunur.
const TEST_GUN = new URLSearchParams(location.search).get('gun');
const bugun = TEST_GUN && /^\d{4}-\d{2}-\d{2}$/.test(TEST_GUN) ? TEST_GUN : gunAnahtari();
let kayit: LabKaydi;
try { kayit = kayitTemiz(JSON.parse(localStorage.getItem(LAB_KAYIT_ANAHTARI) || 'null')); } catch { kayit = kayitTemiz(null); }
const kaydet = (k: LabKaydi) => { kayit = k; try { localStorage.setItem(LAB_KAYIT_ANAHTARI, JSON.stringify(k)); } catch { /* özel pencere */ } };
kaydet(gunuIsle(kayit, bugun));
const tanitim = kilitli('deney/lab');
const [istasyon, deney] = siradaki(oku());
const oneri = { istasyon, soz: (istasyon==='ceren'&&!maceraMi(deney)?'k-lab-ceren-'+deney:'k-lab-yeni-'+istasyon) as Oneri['soz'] };
if (istasyon==='ceren'||istasyon==='volkan') kino.style.scale='-1 1';
const kartlar = import.meta.glob<string>('../../../assets/deney/maceralar/kart-*.webp',{eager:true,query:'?url',import:'default'});
const istasyonEl: Partial<Record<Istasyon['id'], HTMLElement>> = {};

// ----- İstasyonlar -----
/** Hedef ekranların zemin rengi (geçiş perdesi; deney/index.html ve ekranların stil.css'leriyle aynı). */
const GECIS_RENGI: Record<Istasyon['id'], string> = { parkur: '#f1d6a8', volkan: '#cfe9e4', pano: '#f1d6a8', ceren: '#dcecf7' };
let gidiyor = false;
let gecisZamani: number | undefined;
window.addEventListener('pageshow', (e) => {
  if (!e.persisted || !gidiyor) return;
  clearTimeout(gecisZamani);
  gidiyor = false;
  document.querySelector('.lb-gecis')?.remove();
  for (const b of Object.values(istasyonEl)) b?.classList.remove('secildi', 'bas');
  kino.classList.remove('sevin');
});
const istasyonSesleri = ['efekt-tik','efekt-puf','efekt-konfeti'] as const;
function istasyonKur(ist: Istasyon, sira: number) {
  const acik = ISTASYON_ACIK[ist.id];
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'lb-istasyon' + (acik ? '' : ' ortulu');
  b.dataset.istasyon = ist.id;
  b.setAttribute('aria-label', ist.ad + (acik ? '' : ', henüz kapalı'));
  b.style.setProperty('--renk', ist.renk);
  b.style.setProperty('--sira', String(sira));
  const yerel = (k: { x: number; y: number; w: number; h: number }) => ({ x: ((k.x - ist.kutu.x) / ist.kutu.w) * 100, y: ((k.y - ist.kutu.y) / ist.kutu.h) * 100, w: (k.w / ist.kutu.w) * 100, h: (k.h / ist.kutu.h) * 100 });
  const kaide = resim('istasyon-' + ist.id + '-kaide', 'lb-kaide');
  const cihaz = resim('istasyon-' + ist.id + '-cihaz', 'lb-cihaz');
  // Boşta canlanma (top kıvrımlı rayda iner, volkan köpürür, çark döner, sıvılar kabarcıklanır): dört kare gelince sırayla.
  // Ceren'in masasının boşta kareleri farklı ölçekte çizilmiş (beherler büyüyüp küçülüyordu): yenileri gelene kadar tek kare.
  if (tanitim) {
    const kart = cihaz.querySelector('img');
    if (kart) kart.src = kartlar['../../../assets/deney/maceralar/kart-'+UCRETSIZ[ist.id]+'.webp'];
    b.setAttribute('aria-label', (ingilizce() ? {parkur:'Rocket',volkan:'Soapy Milk',pano:'Prism',ceren:'Ice'} : {parkur:'Roket',volkan:'Sabunlu Süt',pano:'Prizma',ceren:'Buz'})[ist.id]);
  }
  const bos = !tanitim && acik && ist.id !== 'ceren' ? dizi('istasyon-' + ist.id + '-bos', 4) : [];
  if (bos.length && !AZ_HAREKET) void odaAcilisi.then(() => setTimeout(() => setInterval(() => { if (!document.hidden && !gidiyor) oynat(cihaz, bos, 160, 'istasyon-' + ist.id + '-cihaz'); }, 4200), ist.rozet * 1050));
  b.append(kaide, cihaz);
  const d = document.createElement('div');
  d.className = 'lb-oge lb-dugme';
  d.innerHTML = dugmeCizimi('oynat');
  const db = 140 * (ist.olcek ?? 1);
  const dk = yerel({ x: ist.dugme.x - db / 2, y: ist.dugme.y - db / 2, w: db, h: db });
  Object.assign(d.style, { left: dk.x + '%', top: dk.y + '%', width: dk.w + '%', height: dk.h + '%' });
  if (acik) b.append(d);
  b.addEventListener('pointerdown', () => {
    sesiAc();
    // Bu sayfadan ayrılırken parkurun tüm konuşmalarını indirme.
    void birkaciniYukle(istasyonSesleri);
    // Volkanın ilk sahnesi geçiş dairesi büyürken yüklenir: yeni sayfa onu önbellekten tek parça açar.
    if (ist.id === 'volkan') void import('../volkan/cizimler').then((m) => { for (const ad of m.ILK_SAHNE) { const u = m.cizim(ad); if (u) new Image().src = u; } });
    b.classList.remove('bas'); void b.offsetWidth; b.classList.add('bas');
    efekt('tik', 0.7);
  });
  b.addEventListener('click', () => {
    if (gidiyor) return;
    if (!acik) {
      b.classList.remove('salla'); void b.offsetWidth; b.classList.add('salla');
      efekt('puf', 0.7);
      kino.classList.remove('omuz'); void kino.offsetWidth; kino.classList.add('omuz');
      poz(kino, 'lab-kino', 'omuz', 700);
      return;
    }
    gidiyor = true;
    kaydet(acildi(kayit, ist.id, bugun));
    efekt('konfeti', 0.6);
    b.classList.add('secildi');
    kino.classList.add('sevin');
    if (!tanitim && ist.id !== 'ceren' && labOynanir('istasyon-' + ist.id + '-sevinc')) kare(cihaz, 'istasyon-' + ist.id + '-sevinc');
    poz(kino, 'lab-kino', 'sevin', 900);
    poz(ceren, 'lab-ceren', 'alkis', 900);
    // Geçiş (bağımsız denetim 26 Kasım: tepkisiz bekleme ve beyaz ekran): düğmeden hedef ekranın duvar renginde bir daire büyür;
    // yeni sayfa ilk karesinde aynı renkle açılır (deney/index.html), çizimler arkadan gelir.
    const r = d.getBoundingClientRect();
    const perde = document.createElement('div');
    perde.className = 'lb-gecis';
    perde.style.background = GECIS_RENGI[ist.id];
    perde.style.setProperty('--x', r.left + r.width / 2 + 'px');
    perde.style.setProperty('--y', r.top + r.height / 2 + 'px');
    document.body.append(perde);
    gecisZamani = window.setTimeout(() => location.assign(tanitim ? adres('acik',UCRETSIZ[ist.id]) : odaYolu(ist.id)), AZ_HAREKET ? 0 : 380);
  });
  return yer(b, ist.kutu);
}
for (const [sira, ist] of ISTASYONLAR.entries()) { const el = istasyonKur(ist, sira); istasyonEl[ist.id] = el; kok.append(el); }

// ----- İlk dakikalar: yön (yönetici 26 Kasım; Doktor'un Klinik ölçütü) -----
// 0,4 sn: Kino yön veren sözü söyler ("Önce top parkurunu deneyelim."); 1,1 sn: Kino gösterir, elinden önerilen istasyonun düğmesine
// yıldız izi akar, düğme zıplar. Dokunulmazsa iz 2,6 sn'de bir yinelenir; 7,5 sn'de Ceren bir kez "Parlayan düğmeye dokun"
// der. Önerilen istasyonun düğmesi parlar, öbürleri susar. İlk dokunuşta hepsi durur. Yıldızlar Top Parkuru'nun çizimleri.
// Oynat düğmelerinin hepsi yeşil (24 Aralık): kayıtların sonundaki "Kırmızı / Turuncu / Mavi düğmeye dokun!" okunmaz, söz ondan
// önceki duraklamada biter (sn, kayıtlardan ölçüldü). İngilizce kayıt bölünemediği için yalnız "Parlayan düğmeye dokun" denir.
const SOZ_SONU: Record<Oneri['soz'], number> = {
  'k-lab-ilk': 3.1, 'k-lab-yeni-parkur': 2.2, 'k-lab-yeni-volkan': 1.95, 'k-lab-yeni-pano': 2.65, 'k-lab-yeni-ceren': 3.25,
  'k-lab-sirada-volkan': 1.9, 'k-lab-sirada-pano': 2.75, 'k-lab-sirada-ceren': 2.75,
  'k-lab-ceren-batar-yuzer': 4.7, 'k-lab-ceren-buz': 3.6, 'k-lab-ceren-golge': 3.7, 'k-lab-ceren-miknatis': 3.6,
  'k-lab-ceren-muzik': 4.1, 'k-lab-ceren-rampa': 3.65, 'k-lab-ceren-renkler': 4.05, 'k-lab-ceren-tohum': 3.4,
};
let dokunuldu = false;
const zamanlar: number[] = [];
if (oneri) {
  const hedefEl = istasyonEl[oneri.istasyon]!;
  hedefEl.classList.add('lb-oneri');
  kok.classList.add('lb-oneri-var');
  kok.dataset.oneri = oneri.istasyon;
  const t0 = performance.now();
  void birkaciniYukle(istasyonSesleri);
  void Promise.all([odaAcilisi, birkaciniYukle([oneri.soz, 'c-lab-ipucu', 'efekt-pit'])]).then(() => {
    zamanlar.push(window.setTimeout(() => { if (!dokunuldu) { if (tanitim || ingilizce()) soyle('c-lab-ipucu'); else soyle(oneri.soz, undefined, SOZ_SONU[oneri.soz]); } }, Math.max(0, ZAMAN.soz * 1000 - (performance.now() - t0))));
  });
  const iz = () => {
    if (dokunuldu) return;
    poz(kino, 'lab-kino', 'isaret', 1400);
    zamanlar.push(window.setTimeout(() => {
      if (dokunuldu) return;
      hedefEl.classList.remove('lb-zipla'); void hedefEl.offsetWidth; hedefEl.classList.add('lb-zipla');
      efekt('pit', 0.7);
    }, AZ_HAREKET ? 0 : 900 + 5 * 90));
  };
  void odaAcilisi.then(() => {
    zamanlar.push(window.setTimeout(function yinele() { iz(); if (!dokunuldu) zamanlar.push(window.setTimeout(yinele, ZAMAN.yinele * 1000)); }, ZAMAN.iz * 1000));
    zamanlar.push(window.setTimeout(() => { if (!dokunuldu) { soyle('c-lab-ipucu'); poz(ceren, 'lab-ceren', 'alkis', 900); } }, ZAMAN.ceren * 1000));
  });
  kok.addEventListener('pointerdown', () => { dokunuldu = true; for (const z of zamanlar) clearTimeout(z); kok.classList.remove('lb-oneri-var'); }, { capture: true, once: true });
}

// Bekleyen çocuğa el: önerilen istasyonun düğmesi; öneri yoksa (aynı gün ikinci geliş) en az oynanan istasyon.
const elIstasyonu = oneri.istasyon;
deneyEli(() => gidiyor || document.body.classList.contains('lb-acilis') ? null : { nereden: elIstasyonu && istasyonEl[elIstasyonu]?.querySelector('.lb-dugme') });

// ----- Ev düğmesi (ana menüye) -----
const ev = document.createElement('button');
ev.className = 'lb-ev';
ev.setAttribute('aria-label', 'Ana menü');
ev.innerHTML = '<img src="' + DUGME.ev + '" alt="" draggable="false">';
ev.onclick = () => { sesiAc(); anaMenuyeDon(); };
document.body.append(ev);
geriDinle(() => false);

// Yalnız ilk odanın çizimleri. İstasyonlar yüklenirken Ev, özellikle dikeyde,
// kendi resmi çözülür çözülmez çalışır. Kopan istekte de çıkış yolu kalır.
const evResmi = ev.querySelector('img')!;
ev.hidden = true;
const evGoster = () => {
  if (!evResmi.naturalWidth) ev.textContent = ev.getAttribute('aria-label');
  ev.hidden = false;
};
const ilkResimler = [...kok.querySelectorAll('img')];
const hazir = Promise.allSettled([
  evResmi.decode().then(evGoster, evGoster),
  coz(fonUzun ?? fon),
  ...ilkResimler.map(img => img.decode()),
]);
const emniyet = window.setTimeout(ac, 8000);
void hazir.then(ac);
function ac() {
  if (!document.body.classList.contains('lb-acilis')) return;
  clearTimeout(emniyet);
  if (ev.hidden) evGoster();
  for (const img of ilkResimler) {
    if (img.naturalWidth && img.complete) continue;
    img.style.visibility = 'hidden';
    img.addEventListener('load', () => img.style.removeProperty('visibility'), { once: true });
  }
  document.body.classList.remove('lb-acilis');
  odaAcildi();
}

// Girişte yalnız dört makine var (Barış, 27 Aralık 2026: "çok karman çorman"): Maceralar, Su Bahçesi, defter ve dolap düğmeleri kalktı.

declare global { interface Window { __lab?: unknown } }
if (new URLSearchParams(location.search).has('test')) window.__lab = { oneri, istasyonlar: ISTASYONLAR.map((i) => ({ id: i.id, acik: ISTASYON_ACIK[i.id] })) };
