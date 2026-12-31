// Deneyler · Parça Dolabı ekranı (?ekran=dolap; 1.2 planı madde 4). Üç rafta Top Parkuru'nun parçaları: bitirilen bölümün
// parçaları renkli ve adıyla, kalanlar gölgede. Dokununca parça kısa canlanır (kareleri varsa kareleriyle) ve Kino adını
// söyler; gölgedeki parçaya dokununca titrer, Kino "Bunu parkurda bulacaksın!" der. Hepsi dolunca Ceren kutlar.
// Gövde çizilmiştir (assets/deney/dolap/dolap-fon.webp); defter/stil.css onu dokuz parçaya bölüp ekrana uydurur.
import { sesiAc } from '../../../src/audio/ses';
import { efekt, sesleriYukle } from '../parkur/ses';
import { coz, resimGoster } from '../coz';
import { AZ_HAREKET, TEST, bekle, cizim, eveDon, img, sahneKur, yer } from '../defter/ortak';
import { soyle, sozleriHazirla } from '../defter/ses';
import { DUNYALAR, PARCALAR, acikParcalar, bitenBolumler, dunyaParcalari, type DolapParcasi } from './parcalar';
import '../defter/stil.css';
import { tabanaOturt } from '../defter/oturt';

const oku = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const acik = new Set(acikParcalar(bitenBolumler(oku('minkino-parkur-v1'))).map((x) => x.id));

const kok = sahneKur('dl-sahne', 'Parça Dolabı');
document.body.dataset.ekran = 'dolap';
eveDon();

const dolap = yer(document.createElement('div'), { x: 40, y: 20, w: 1320, h: 900 });
dolap.className = 'dl-dolap';
const ust = document.createElement('div');
ust.className = 'dl-ust';
const baslik = document.createElement('h2');
baslik.textContent = 'Parça Dolabı';
const sayac = document.createElement('span');
sayac.className = 'dl-sayac';
sayac.textContent = `${acik.size} / ${PARCALAR.length}`;
ust.append(baslik, sayac);
// dünya sekmeleri (Oyun Odası, Mutfak, Bahçe): her sekmede o dünyanın parçaları
const sekmeler = document.createElement('div');
sekmeler.className = 'dl-sekmeler';
sekmeler.setAttribute('role', 'tablist');
const raflarEl = document.createElement('div');
raflarEl.className = 'dl-raflar';
// sekmeler başlıkla aynı satırda (telefonda raflara yer kalsın, kartlar 64 px'in altına inmesin)
ust.append(sekmeler);
dolap.append(ust, raflarEl);
kok.append(dolap);

// Kino dolabın sağında: parçaları gösterir
const kino = yer(img('kino-isaret', 'dl-kino'), { x: 1362, y: 490, w: 310, h: 450 });
// sevinç zıplaması bitince sınıf kalkar: Kino yeniden nefes alır (boşta 1 sn kuralı; 26 Kasım)
kino.addEventListener('animationend', (e) => { if (e.animationName === 'dl-zipla') kino.classList.remove('sevin'); });
kok.append(kino);
const kinoPoz = (ad: string, ms = 0) => { const u = cizim(ad); if (u) resimGoster(kino, u); if (ms) window.setTimeout(() => { const b = cizim('kino-bekle-0'); if (b) resimGoster(kino, b); }, ms); };

/** Raflar: seçili dünyanın parçaları, bölüm sırasıyla yedişer; her sekmede üç raf yeri (kartlar aynı boyda) */
const RAF_BOYU = 7;
function dunyaGoster(id: string) {
  dolap.dataset.dunya = id;
  sekmeler.querySelectorAll<HTMLElement>('.dl-sekme').forEach((s) => { s.setAttribute('aria-selected', String(s.dataset.dunya === id)); s.classList.toggle('od-pembe', s.dataset.dunya !== id); });
  const l = dunyaParcalari(id);
  raflarEl.replaceChildren();
  for (let r = 0; r < 3; r++) {
    const raf = document.createElement('div');
    raf.className = 'dl-raf';
    raf.append(...l.slice(r * RAF_BOYU, (r + 1) * RAF_BOYU).map((x, i) => parcaKarti(x, r * RAF_BOYU + i)));
    raflarEl.append(raf);
  }
}
const DUNYA_IKONU: Record<string, readonly string[]> = {
  oda: ['parca-trambolin'],
  mutfak: ['m-suzgec', 'm-tahterevalli'],
  bahce: ['b-el-arabasi', 'b-sulama-hunisi'],
  cati: ['c-sarkac-saat', 'ampul-yanik'],
};
for (const w of DUNYALAR.filter((x) => dunyaParcalari(x.id).length > 0)) {
  const s = document.createElement('button');
  s.type = 'button';
  s.className = 'dl-sekme od-genis';
  s.dataset.dunya = w.id;
  s.setAttribute('role', 'tab');
  const toplam = dunyaParcalari(w.id).length;
  const acikSayi = dunyaParcalari(w.id).filter((x) => acik.has(x.id)).length;
  s.setAttribute('aria-label', `${w.ad} ${acikSayi}/${toplam}`);
  s.title = w.ad;
  const ikonAd = (DUNYA_IKONU[w.id] ?? []).find((ad) => Boolean(cizim(ad)));
  if (ikonAd) {
    const ik = img(ikonAd, 'dl-sekme-ikon');
    ik.setAttribute('aria-hidden', 'true');
    const sayi = document.createElement('span');
    sayi.className = 'dl-sekme-sayi';
    sayi.textContent = `${acikSayi}/${toplam}`;
    s.append(ik, sayi);
  } else {
    s.textContent = `${w.ad} ${acikSayi}/${toplam}`;
  }
  s.addEventListener('click', () => { sesiAc(); efekt('tik', 0.6); dunyaGoster(w.id); });
  sekmeler.append(s);
}
// açılışta en son açılan parçanın dünyası
const sonAcik = [...PARCALAR].reverse().find((x) => acik.has(x.id));
dunyaGoster(DUNYALAR.find((w) => sonAcik && sonAcik.bolum >= w.ilk && sonAcik.bolum <= w.son)?.id ?? 'oda');

function parcaKarti(x: DolapParcasi, n: number): HTMLButtonElement {
  const var_ = acik.has(x.id);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `dl-parca h-${x.hareket}` + (var_ ? '' : ' kapali') + (x.ad.length > 9 ? ' uzun' : '');
  b.dataset.parca = x.id;
  b.style.setProperty('--n', String(n));
  b.setAttribute('aria-label', var_ ? x.ad : 'Henüz bulunmadı');
  const resim = document.createElement('span');
  resim.className = 'dl-resim';
  const g = img(x.cizim);
  // çizimi henüz gelmemiş parça (Mutfak) yalnız soru işaretiyle durur
  if (!cizim(x.cizim)) g.hidden = true;
  // dokununca arkada bir an parlayan hale (Astra'nın raf-isik çizimi gelince)
  if (cizim('raf-isik')) resim.append(img('raf-isik', 'dl-isik'));
  resim.append(g);
  // görünen kısmı yuvaya eşit boyda, tabanı rafın tahtasında (26 Kasım oturtma işi)
  if (cizim(x.cizim)) tabanaOturt(g, resim, { doluluk: 0.86 });
  const ad = document.createElement('b');
  ad.textContent = x.ad;
  b.append(resim, ad);
  b.addEventListener('click', () => { sesiAc(); void sesleriYukle(); void dokun(x, b, g); });
  return b;
}

let oynayan = 0;
async function dokun(x: DolapParcasi, b: HTMLElement, g: HTMLImageElement) {
  const ben = ++oynayan;
  if (!acik.has(x.id)) {
    b.classList.remove('itiraz'); void b.offsetWidth; b.classList.add('itiraz');
    efekt('puf', 0.6);
    kinoPoz('kino-dusun', 1400);
    await soyle('df-k-golge');
    return;
  }
  b.classList.remove('oyna'); void b.offsetWidth; b.classList.add('oyna');
  efekt('tik', 0.7);
  kino.classList.remove('sevin'); void kino.offsetWidth; kino.classList.add('sevin');
  kinoPoz('kino-sevin', 1500);
  const sozBitti = soyle(x.ses);
  // kareleri varsa sırayla oynar, sonra çizime döner (aynı tuval: parça yerinden oynamaz)
  if (x.kareler.length && !AZ_HAREKET) {
    await Promise.all(x.kareler.map((k) => coz(cizim(k))));
    for (const k of [...x.kareler, ...x.kareler.slice().reverse()]) {
      const u = cizim(k);
      if (u) resimGoster(g, u);
      await bekle(95);
      if (ben !== oynayan) break;
    }
    const son = cizim(x.cizim);
    if (son) resimGoster(g, son);
  }
  await sozBitti;
}

sozleriHazirla(['df-c-dolap-giris', 'df-c-dolap-tamam', 'df-k-golge', ...PARCALAR.map((x) => x.ses)]);
let basladi = false;
async function basla() {
  if (basladi) return;
  basladi = true;
  sesiAc();
  void sesleriYukle();
  await soyle(acik.size === PARCALAR.length ? 'df-c-dolap-tamam' : 'df-c-dolap-giris');
}
kok.addEventListener('pointerdown', () => void basla(), { once: true });
if (TEST) void basla();

declare global { interface Window { __dolap?: unknown } }
if (TEST) window.__dolap = { acik: [...acik], toplam: PARCALAR.length };
