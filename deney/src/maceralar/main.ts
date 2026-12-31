import { UCRETSIZ, type Deney } from '../lab/akis';
import { adres as odaAdresi, bitir, ileri as devamEt, odaya } from '../lab/gecis';
const tanitim = new URLSearchParams(location.search).get('ekran')==='acik';
import { deneyEli } from '../el';
import { kilitli } from '../../../src/engine/erisim';
import { anaMenuyeDon } from '../../../src/uygulama';
import { sayfaAdresi } from '../../../src/kabuk/sayfa';
import { arkaPlanDinle, geriDinle } from '../../../src/kabuk/yon';
import { sesMotorunuAc } from '../../../src/audio/motor';
import { DosyaMuzik } from '../../../src/audio/dosya-muzik';
import maceraMuzigi from '../../../music/Afternoon_Puzzle_Patterns.mp3?url';
import { efekt, konusuyor, soyle, sus, maceraSozleriniBirak } from '../ceren/ses';
import {
  bolumler,
  kayit,
  tamamla,
  cikartmaVer,
  cikartmasiVar,
  duragiHatirla,
  metin,
  type Macera,
} from './kayit';
import { cizimleriHazirla, cizimleriBirak, Sahne, type Ciz } from './sahne';
import { adres, resimKur as im } from './gorseller';
import { karsilastir, tahminAdi, tahminResmi, tahminSesi } from './tahmin';
import { prizma, kopru, cark, hortum } from './isik';
import { kavanoz, yagmur, ruzgar, dongu, uflemeDestekleniyor } from './hava';
import { sut, lahana, gaz, karisim } from './kimya';
import { roket, evre, dusus, parasut } from './uzay';
import { hediyeAc, finalZemini } from './final';
import { DUGME } from '../dugme';
import { canliDugmeSus } from '../../../src/ui/canli-dugme';
import { konusuyorMu } from '../../../src/audio/konusma';
import './stil.css';

const deneyler: Record<string, () => Ciz> = {
  prizma,
  kopru,
  cark,
  hortum,
  'buz-kapak': kavanoz,
  yagmur,
  ruzgar,
  dongu,
  sut,
  lahana,
  gaz,
  karisim,
  roket,
  evre,
  dusus,
  parasut,
};
const zeminler: Record<string, string> = {
  hortum: 'isik-bahcesi',
  'buz-kapak': 'bulut-masasi',
  sut: 'sut-masasi',
  roket: 'roket-deneme',
  evre: 'ay-gozlem-odasi',
  dongu: 'su-yolu',
};
const malzemeler: Record<string, string[]> = {
  prizma: ['ibre', 'isin', 'tayf-serit', 'isik-aynasi', 'perde', 'prizma-dugmesi', 'optik-kristal', 'optik-stand'],
  kopru: ['bardak', 'havlu', 'sivi-ak', 'yuzey-ak', 'damla-ak'],
  cark: ['cark-ayagi', 'cark-hizli'],
  hortum: ['damla-fis', 'hortum-makarasi', 'hortum-yesil', 'damla', 'gokkusagi-yay', 'hedef-halka'],
  'buz-kapak': [
    'damla-ak',
    'kizak-uzun',
    'kizak-kolu',
    'buz',
    'buz-kasesi',
    'kavanoz-acik',
    'kavanoz-kapak',
    'kavanoz-damla-bulutu',
  ],
  yagmur: ['bulutcuk', 'filiz', 'fidan-saksisi'],
  ruzgar: ['akinti-ak', 'cark-ayagi', 'yelpaze', 'nesne-mikrofon'],
  dongu: ['damla', 'dongu-buhar', 'dongu-yagis', 'dongu-dere', 'dere-yatagi'],
  sut: [
    'akinti-ak',
    'damla-ak',
    'sut-tabagi',
    'sut-tabagi-bos',
    'sut-damla',
    'sut-yayil-1',
    'sut-yayil-2',
    'sut-yayil-3',
    'sutluk',
    'boya-mavi',
    'boya-sari',
    'boya-damlasi',
  ],
  lahana: ['bardak', 'karbonat', 'sivi-ak', 'yuzey-ak', 'damla-ak', 'tane-ak'],
  gaz: [
    'sivi-ak',
    'yuzey-ak',
    'akinti-ak',
    'tane-ak',
    'sise',
    'sise-bos',
    'sirke-surahisi',
    'mandalina-balonu',
    'balon-yari-dik',
    'gaz-kopuk-ilk',
    'gaz-kopuk-orta',
    'gaz-kopuk-dolu',
  ],
  karisim: [
    'sivi-ak',
    'yuzey-ak',
    'akinti-ak',
    'tane-ak',
    'kum-yigini',
    'bardak',
    'tuz',
    'kum',
    'karisim-kasigi',
    'yag-agzi-acik',
    'yag-doker',
    'tuz-kase-yatik',
    'kum-kurek-yatik',
  ],
  roket: [
    'ip',
    'hortum-mavi',
    'uflik',
    'roket-ilk-iz',
    'roket-son-iz',
    'ip-diregi',
    'pompa-govde',
    'pompa-piston',
    'mandal',
    'roket-pipet',
    'roket-balon-sonuk',
    'roket-balon-az',
    'roket-balon-dolu',
  ],
  evre: ['ay', 'ay-karanlik', 'isik-demeti', 'yorunge', 'hedef-halka', 'fener', 'fener-ayagi', 'dunya', 'cark-ayagi', 'ay-gozlem-paneli'],
  dusus: ['ip', 'mandal', 'hedef-halka', 'hortum-mavi', 'ibre', 'hava-tupu', 'top', 'ucus-kancasi', 'pompa-govde', 'pompa-piston', 'basinc-kadrani'],
  parasut: ['ip', 'hedef-halka', 'kanopi', 'oyuncak-ayi', 'ucus-kancasi', 'mandal'],
};
const kok = document.querySelector<HTMLElement>('#sahne')!;
kok.className = 'ma-kok';
kok.setAttribute('aria-label', 'Deney maceraları');
document.body.dataset.ekran = 'maceralar';
const disFon = document.createElement('img');
disFon.alt = '';
disFon.className = 'ma-dis-fon';
disFon.hidden = true;
document.body.prepend(disFon);
const muzik = new DosyaMuzik(maceraMuzigi, 0.17);
muzik.baslat();
const gezinme = document.createElement('nav');
gezinme.className = 'ma-nav';
gezinme.setAttribute('aria-label', 'Deney kontrolleri');
document.body.append(gezinme);
let b: Macera = bolumler[0],
  i = 0,
  ekran = '',
  nesil = 0,
  sahne: Sahne | null = null,
  kilit = false;
let tekrar: string[] = [];
let seciliTahmin = '';
let deftereDonus: { bolum: string; deney: string } | undefined;
let klavyeIle = false;
window.addEventListener(
  'keydown',
  (e) => {
    if (['Tab', 'Enter', ' '].includes(e.key)) klavyeIle = true;
  },
  true
);
window.addEventListener(
  'pointerdown',
  () => {
    klavyeIle = false;
  },
  true
);
function ilkOdagiKur(secici = 'button') {
  if (!klavyeIle) return;
  const ben = nesil;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (ben === nesil && klavyeIle && !kilit) {
        kok.querySelector<HTMLButtonElement>(secici)?.focus({ preventScroll: true });
      }
    })
  );
}
const cssRenk = ['#f4d2e5', '#c5e7d0', '#ffe3a5', '#c7cdf6'];
function el<K extends keyof HTMLElementTagNameMap>(tip: K, sinif = '') {
  const e = document.createElement(tip);
  e.className = sinif;
  return e;
}
canliDugmeSus(() => konusuyor() || konusuyorMu());
function denetimResmi(ad: keyof typeof DUGME) {
  const g = el('img', 'ma-denetim-resmi');
  g.src = DUGME[ad];
  g.alt = '';
  g.draggable = false;
  return g;
}
function dugme(ad: string, etki: () => void, sinif = 'ma-dugme', simge = '') {
  const e = el('button', sinif);
  e.type = 'button';
  e.setAttribute('aria-label', ad);
  e.textContent = simge;
  e.onclick = () => {
    sesMotorunuAc();
    efekt('tik', 0.5);
    etki();
  };
  return e;
}
const deney = () => b.deneyler[i];
function konus(...sesler: string[]) {
  tekrar = sesler;
  gezinme.querySelector('.ma-ses')?.setAttribute('aria-description', sesler.map(metin).join(' '));
  const ben = nesil;
  void (async () => {
    for (const id of sesler) {
      if (ben !== nesil || !(await soyle(id))) return;
    }
  })();
}
function temizle(ad: string) {
  if (!(ekran === 'tahmin' && ad === 'dene')) cizimleriBirak();
  if (ad === 'harita') maceraSozleriniBirak();
  sus();
  nesil++;
  sahne?.kapat();
  sahne = null;
  kok.replaceChildren();
  gezinme.replaceChildren();
  ekran = ad;
  kok.dataset.asama = ad;
  kok.dataset.bolum = b.id;
  disFon.onload = null;
  disFon.hidden = true;
  kok.classList.remove('ma-disli');
  kok.style.setProperty('--vurgu', cssRenk[bolumler.indexOf(b)]);
  ilkOdagiKur();
}
function git(url: string) {
  const p = new URLSearchParams(location.search);
  if (p.has('test')) {
    url += '&test=1';
    if (p.has('uygulama')) url += '&uygulama=' + encodeURIComponent(p.get('uygulama')!);
  }
  location.assign(sayfaAdresi(url));
}
function geri() {
  if(tanitim){odaya();return true;}
  if (kilit) return false;
  if (deftereDonus) {
    git('./?ekran=defter&macera=' + deftereDonus.bolum + '&iz=' + deftereDonus.deney);
    return true;
  }
  if (ekran === 'harita') {
    if (new URLSearchParams(location.search).get('kaynak') === 'lab' && !kilitli('deney/lab'))
      git('./?ekran=lab');
    else anaMenuyeDon();
    return true;
  }
  if (ekran === 'bolum' || ekran === 'final') harita();
  else bolum();
  return true;
}
geriDinle(geri);
// Bekleyen çocuğa el: sıradaki kart, tahmin, sonraki deney. Deneyin içinde hareketi sahne bildirir.
deneyEli(() => {
  if (kilit) return null;
  const a = kok.dataset.asama;
  const bul = (...s: string[]) => s.map((x) => kok.querySelector(x)).find(Boolean);
  return a === 'harita' ? { nereden: bul('.ma-kart:not(:has(.ma-dolu))', '.ma-kart') }
    : a === 'bolum' ? { nereden: bul('.ma-siradaki', '.ma-final-dugme', '.ma-deney:not(.ma-kilit):not(.ma-tamam)', '.ma-deney') }
    : a === 'tahmin' ? { nereden: bul('.ma-tahmin-sec') }
    : a === 'sonuc' ? { nereden: document.querySelector<HTMLElement>('.dn-ileri') ?? bul('.ma-ileri') }
    : a === 'cikartma' ? { nereden: bul('.ma-odul') }
    : sahne?.elYeri();
});
arkaPlanDinle((arkada) => {
  if (arkada) sahne?.mikrofonuBirak?.();
});
function nav() {
  const geriDugmesi = dugme('Geri', geri, 'ma-yuvarlak'),
    ses = dugme('Ceren Öğretmen’i tekrar dinle', () => {
      sahne?.mikrofonuBirak?.();
      konus(...tekrar);
    }, 'ma-yuvarlak ma-ses');
  geriDugmesi.append(denetimResmi('geri'));
  ses.append(denetimResmi('dinle'));
  gezinme.replaceChildren(geriDugmesi, ses);
}
function harita() {
  temizle('harita');
  document.title = 'Deney maceraları · Minkino';
  // Kitabın çevresi masanın düz rengiyle sürer (stil.css); kadraj çizimi iki yanda kesik kenar bırakıyordu (14 Aralık).
  fon('harita-masasi', false);
  const h = el('h1');
  h.textContent = 'Deney maceraları';
  kok.append(h);
  const liste = el('div', 'ma-kartlar');
  const bitenler = kayit();
  bolumler.forEach((m, n) => {
    const kart = dugme(
      m.ad,
      () => {
        b = m;
        bolum();
      },
      'ma-kart'
    );
    kart.style.setProperty('--kart', cssRenk[n]);
    kart.append(im('sahne-' + m.id, true));
    const alt = el('span');
    alt.textContent = m.ad;
    const iz = el('small');
    const adet = bitenler[m.id]?.length ?? 0;
    iz.setAttribute('aria-label', adet + ' deney tamamlandı');
    for (let k = 0; k < m.deneyler.length; k++) {
      const boncuk = el('i');
      if (k < adet) boncuk.classList.add('ma-dolu');
      iz.append(boncuk);
    }
    alt.append(iz);
    kart.append(alt);
    liste.append(kart);
  });
  kok.append(liste);
  nav();
  // Tek geri düğmesi sol üstte (14 Aralık): "Laboratuvar" ve "Kaldığım deneye dön" aynı işi üç kez gösteriyordu.
  const kazanilan = bolumler.find(cikartmasiVar);
  if (kazanilan && !kilitli('deney/lab')) {
    const defter = dugme(
      'Çıkartma sayfalarımı aç',
      () => git('./?ekran=defter&macera=' + kazanilan.id),
      'ma-deftere-git'
    );
    defter.append(im('defter-macera'));
    kok.append(defter);
  }
  konus('ma-sec');
}
function fon(resim: string, disli = true) {
  const f = im(resim);
  f.className = 'ma-fon';
  kok.append(f);
  canliKatman(resim);
  if (disli) kadraj(resim);
}
/** Fondaki arkadaşlar canlı dursun: aynı odanın göz kırpan ve sevinen hâli (varsa) fonun üstünde belirir. */
let sevindir: (sure?: number) => void = () => {};
function canliKatman(resim: string) {
  const ben = nesil;
  const katman = (ek: string) => {
    if (!adres(resim + ek)) return;
    const r = im(resim + ek);
    r.className = 'ma-fon ma-canli';
    kok.append(r);
    return r;
  };
  const kirp = katman('-kirp'), sevinc = katman('-sevinc');
  // Lila odada Kino ile Mila kollarını yumuşakça kaldırır ve indirir.
  if (resim === 'lila-oda') sevinc?.classList.add('ma-yumusak');
  let seviniyor = false;
  const kirpDongusu = () => {
    if (ben !== nesil || !kirp) return;
    setTimeout(() => {
      if (ben !== nesil) return;
      if (!seviniyor && !document.hidden) {
        kirp.classList.add('acik');
        setTimeout(() => kirp.classList.remove('acik'), 130);
      }
      kirpDongusu();
    }, 2400 + Math.random() * 2600);
  };
  kirpDongusu();
  sevindir = (sure = 1800) => {
    if (ben !== nesil || !sevinc || seviniyor) return;
    seviniyor = true;
    kirp?.classList.remove('acik');
    sevinc.classList.add('acik');
    setTimeout(() => { seviniyor = false; sevinc.classList.remove('acik'); }, sure);
  };
}
let disFonUrl = '';
function kadraj(resim: string) {
  const url = adres(resim + '-kadraj');
  disFon.onload = null;
  disFon.hidden = true;
  kok.classList.remove('ma-disli');
  disFonUrl = url;
  if (!url) return;
  const aktif = nesil;
  const goster = () => {
    if (aktif === nesil && disFonUrl === url) {
      disFon.hidden = false;
      kok.classList.add('ma-disli');
    }
  };
  disFon.onload = goster;
  if (disFon.getAttribute('src') !== url) disFon.src = url;
  if (disFon.complete && disFon.naturalWidth) goster();
}
function bolum() {
  temizle('bolum');
  document.title = b.ad + ' · Minkino';
  fon('sahne-' + b.id);
  nav();
  const ray = el('div', 'ma-ray');
  const biten = kayit()[b.id] ?? [];
  const siradaki = b.deneyler.findIndex((d) => !biten.includes(d.id));
  b.deneyler.forEach((d, n) => {
    const kart = dugme(d.ad, () => void baslat(n), 'ma-deney');
    kart.append(im('kart-' + d.id));
    const et = el('span');
    et.textContent = d.ad;
    kart.append(et);
    kart.dataset.deney = d.id;
    if (kilitli('deney/' + d.id)) {
      kart.classList.add('ma-kilit');
      kart.setAttribute('aria-description', 'Premium deney. Premium sayfasını açar.');
    }
    if (biten.includes(d.id)) kart.classList.add('ma-tamam');
    else if (n === siradaki && biten.length && !kilitli('deney/' + d.id)) kart.classList.add('ma-siradaki');
    ray.append(kart);
  });
  if (biten.length === b.deneyler.length) {
    const hediye = dugme('Bölüm finalini aç', final, 'ma-deney ma-final-dugme');
    hediye.append(im(b.cikartma));
    const ad = el('span');
    ad.textContent = cikartmasiVar(b) ? 'Yeniden oyna' : 'Sürprizi aç';
    hediye.append(ad);
    ray.append(hediye);
  }
  kok.append(ray);
  konus('ma-' + b.id);
}
async function erisimVar(id: string) {
  if (kilit) return false;
  if (kilitli('deney/' + id)) {
    kilit = true;
    sus();
    const kap = el('div', 'mk-kok mk-kilit-katmani');
    document.body.append(kap);
    try {
      const [, e] = await Promise.all([
        import('../../../src/abonelik/kilit'),
        import('../../../src/abonelik/ekran'),
      ]);
      await e.kilitliIcerik(kap);
    } catch {
      // Mağaza bağlantısı yokken çocuk açabildiği deneylere geri dönebilir.
    } finally {
      kap.remove();
      kilit = false;
    }
    if (kilitli('deney/' + id)) {
      bolum();
      ilkOdagiKur('[data-deney="' + id + '"]');
      return false;
    }
  }
  return true;
}
async function baslat(no: number) {
  const d = b.deneyler[no];
  if (!d || !(await erisimVar(d.id))) return;
  i = no;
  duragiHatirla(d.id);
  tahmin();
}
function tahmin() {
  temizle('tahmin');
  const d = deney();
  document.title = d.ad + ' · ' + b.ad + ' · Minkino';
  const zemin = zeminler[d.id] ?? b.fon;
  fon(zemin);
  const c = el('canvas', 'ma-tuval');
  c.setAttribute('aria-hidden', 'true');
  kok.append(c);
  nav();
  const onizleme = new Sahne(c, el('div'), () => {}, true);
  sahne = onizleme;
  void cizimleriHazirla([zemin, zemin + '-kadraj', 'pati-ipucu', 'hedef-halka', d.arac, ...(malzemeler[d.id] ?? [])]).then(
    () => {
      if (!onizleme.yasam.signal.aborted) void onizleme.duranKare(deneyler[d.id]());
    }
  );
  const kart = el('div', 'ma-tahmin');
  kart.dataset.deney = deney().id;
  const konu = im('kart-' + d.id);
  konu.className = 'ma-konu';
  kart.append(konu);
  for (const ad of deney().tahmin) {
    const btn = dugme(
      tahminAdi(d.id, ad),
      () => {
        seciliTahmin = ad;
        oyna();
      },
      'ma-tahmin-sec'
    );
    btn.append(tahminResmi(d.id, ad));
    kart.append(btn);
  }
  kok.append(kart);
  konus('ma-' + deney().id + '-soru');
}
function oyna() {
  temizle('dene');
  const d = deney();
  kok.dataset.deney = d.id;
  fon(zeminler[d.id] ?? b.fon);
  const c = el('canvas', 'ma-tuval'),
    hedef = el('div', 'ma-hedefler');
  c.setAttribute('aria-label', d.ad);
  kok.append(c, hedef);
  nav();
  const ben = nesil;
  sahne = new Sahne(c, hedef, () => {
    if (ben !== nesil) return;
    const once = kayit()[b.id]?.length ?? 0;
    tamamla(b, i, seciliTahmin);
    kok.dataset.asama = 'sonuc';
    efekt('ting');
    sevindir();
    const tekrarSozu: Record<string, string> = {
      prizma: 'ma-prizma-geri',
      karisim: 'ma-karisim-tekrar',
      parasut: 'ma-parasut-mandal',
      cark: 'ma-cark-fren',
      'buz-kapak': 'ma-buz-karsilastir',
    };
    const yenidenDene = tekrarSozu[d.id] ? [tekrarSozu[d.id]] : [];
    konus('ma-' + d.id + '-bilim', ...yenidenDene);
    if(tanitim){
      // Üyede sıradaki deneye geçilir; üye olmayanda ücretsiz dört deney döner.
      if(!kilitli('deney/lab')){bitir(d.id as Deney);return;}
      const sira=Object.values(UCRETSIZ);
      devamEt(odaAdresi('acik',sira[(sira.findIndex(id=>id===d.id)+1)%sira.length]));
      return;
    }
    const tamamlanan = kayit()[b.id] ?? [];
    const finale =
      tamamlanan.length === b.deneyler.length && (once < tamamlanan.length || i === b.deneyler.length - 1);
    const tahminim = dugme(
      'Tahminim: ' + tahminAdi(d.id, seciliTahmin),
      () => konus(tahminSesi(d.id, seciliTahmin), 'ma-' + d.id + '-bilim'),
      'ma-tahminim'
    );
    karsilastir(tahminim, d.id, seciliTahmin, d.sonuc);
    const yeniden = dugme('Tekrar dene', tahmin, 'ma-yuvarlak');
    yeniden.append(denetimResmi('tekrar'));
    const ileri = dugme(
      finale ? 'Finale git' : 'Sonraki deney',
      () => {
        if (finale) final();
        else if (i < 3) void baslat(i + 1);
        else void baslat(b.deneyler.findIndex((e) => !tamamlanan.includes(e.id)));
      },
      'ma-ileri'
    );
    ileri.append(denetimResmi('ileri'));
    const sec = el('div', 'ma-sonuc');
    sec.append(tahminim, yeniden, ileri);
    kok.append(sec);
    ilkOdagiKur('.ma-tahminim');
  }, false, konus);
  sahne.oynat(deneyler[d.id]());
  const deste = [tahminSesi(d.id, seciliTahmin), 'ma-bak'];
  if (['buz-kapak', 'sut', 'gaz', 'lahana', 'roket'].includes(d.id)) deste.push('ma-buyuk');
  if (d.id === 'buz-kapak') deste.push('ma-sicak');
  konus(...deste, d.id === 'ruzgar' && !uflemeDestekleniyor() ? 'ma-ruzgar-dokun' : 'ma-' + d.id + '-dene');
}
async function final() {
  const biten = kayit()[b.id] ?? [];
  if (!b.deneyler.every((d) => biten.includes(d.id))) {
    bolum();
    return;
  }
  if (!(await erisimVar(b.deneyler[b.deneyler.length - 1].id))) return;
  temizle('final');
  fon(finalZemini[b.id]);
  const son = b.final;
  cizimleriHazirla([son, son + '-kadraj', b.cikartma, 'hedef-halka', 'damla-ak']);
  if (b.id === 'gokkusagi')
    cizimleriHazirla(['duvarda-renkler', ...Array.from({ length: 6 }, (_, i) => 'mila-alkis-' + i)]);
  if (b.id === 'bulut')
    cizimleriHazirla([
      'cicek-tomurcuk',
      'bulutcuk',
      'damla',
      ...Array.from({ length: 6 }, (_, n) => 'mino-cicek-' + n),
    ]);
  if (b.id === 'uzay')
    cizimleriHazirla([
      'ay-modulu',
      'kino-kask-yuz',
      'bayrak',
      ...Array.from({ length: 6 }, (_, i) => 'kino-ay-adim-' + i),
    ]);
  const c = el('canvas', 'ma-tuval'),
    hedefler = el('div', 'ma-hedefler');
  kok.append(c, hedefler);
  nav();
  const ben = nesil;
  sahne = new Sahne(c, hedefler, () => {
    if (ben !== nesil) return;
    cikartmaVer(b);
    const once = kok.querySelector<HTMLImageElement>('.ma-fon')!;
    once.src = adres(son);
    kadraj(son);
    kok.dataset.asama = 'cikartma';
    const hedef = dugme('Çıkartmayı defterde gör', () => git('./?ekran=defter&macera=' + b.id), 'ma-odul');
    hedef.append(im(b.cikartma));
    kok.append(hedef);
    ilkOdagiKur('.ma-odul');
    konus(...(b.id === 'mutfak' ? ['ma-limonata'] : []), 'ma-' + b.id + '-son', 'ma-defter-bak');
  });
  sahne.oynat(hediyeAc(b.id));
  konus(...(b.id === 'mutfak' ? ['ma-temiz'] : []), 'ma-' + b.id + '-final-yap');
}
window.addEventListener('pagehide', () => {
  muzik.durdur();
  nesil++;
  sahne?.kapat();
  sus();
  cizimleriBirak();
  maceraSozleriniBirak();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    muzik.baslat();
    if (ekran === 'harita') harita();
    else bolum();
  }
});
const acilis = new URLSearchParams(location.search);
const defterBolumu = bolumler.find((bolum) => bolum.id === acilis.get('macera'));
const defterDeneyi = defterBolumu?.deneyler.findIndex((d) => d.id === acilis.get('deney')) ?? -1;
if(tanitim) {
  b=bolumler.find(x=>x.deneyler.some(d=>d.id===acilis.get('deney')))!;
  void baslat(b.deneyler.findIndex(d=>d.id===acilis.get('deney')));
} else if (acilis.get('kaynak') === 'defter' && defterBolumu && defterDeneyi >= 0 && cikartmasiVar(defterBolumu)) {
  b = defterBolumu;
  deftereDonus = { bolum: b.id, deney: b.deneyler[defterDeneyi].id };
  void baslat(defterDeneyi);
} else if (defterBolumu && !acilis.has('kaynak')) {
  b = defterBolumu;
  bolum();
} else harita();
