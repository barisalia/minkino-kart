/**
 * Dersler: canlanan ada haritası (1.2 planı madde 2; 26 Kasım 2026). Üniteler denizde dalgalı kesik bir yolun üstünde adalar
 * olarak sırayla durur; harita yana kayar. Kino'nun teknesi şimdiki (sıradaki dersin) adasına yanaşmıştır; çocuk yeni adaya
 * geçince tekne yol boyunca oraya yüzer. Polly sol üstte dürbünle bakar; dokununca sıradaki dersi söyler.
 * Her ada üç aşamada canlanır (veri: ../harita-veri.ts): 1. ders bitince sakinleri gelir (ada/<unite>-… parçaları),
 * 2. ders bitince bir şey kurulur, 3. ders (şenlik) bitince bayram olur; cümle ve konuşma dersleri küçük süsler ekler.
 * Yeni aşama ilk görüldüğünde ada kutlanır. Astra'nın harita çizimleri (Paket İngilizce-Harita) gelince adlarıyla bağlanır:
 * `harita/<unite>-yapi`, `harita/<unite>-bayram`, `harita/sus-<ad>`, `harita/tekne-0…3`, `harita/deniz`; gelene dek ada
 * parçaları, kelime çizimleri ve CSS (tabela, bayrak dizisi, nota).
 * Adaya dokununca ünitenin üç seviyesi açılır: 1 Kelimeler, 2 Cümleler, 3 Konuşma; her seviyede üç ders. Bir seviye, altındaki
 * bitince açılır. Çizimi ve sesi tamamlanmamış ünitenin adası boş durur ve açılmaz (yarım ünite hiç görünmez).
 */
import { erisimVarMi, kilitGoster } from '../../../src/abonelik/kilit';
import { h } from '../../../src/ui/dom';
import { UNITELER, dersKimligi, kelimeBul, seviyeDersleri, yeniKelimeler, type DersNo, type Kelime, type Seviye, type Unite } from '../icerik';
import { SEVIYE_ADI, dersAdi, dersIfadeleri, ilerisi } from '../icerik2';
import { gorselCiz } from '../gorsel';
import { dersBittiMi, oku, siradakiDers, toplamYildiz, type Kayit } from '../ilerleme';
import { SUS, cizim, dugme, hareket, kelimeResmi, kisi, kutla, simgeDugme, yildizlar } from '../kit';
import { konus, sesAcikMi, tik } from '../ses';
import { TEST_MODU } from '../../../src/ui/dom';
import { HARITA, KAYA, SUSLER, TEK_SIRA, adaKonumu, asama, asamaSozu, haritaEni, haritaOku, haritaYaz, kayaYerleri, pollySozu, susSayisi, tekneAdasi, yeniAsamalar, samandiralar, yuzusYolu, type Asama } from '../harita-veri';
import { acikKelimeler, adaParcalari, adaResmi, dersHazir, gorselEksikleri, kelimeAcik, kelimeResmiAdresi, resim, uniteHazir } from '../varlik';
import type { Gezinme } from './ders';
import './harita.css';

const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const erisimKimligi = (u: Unite) => `ingilizce/unite-${String(u.no).padStart(2, '0')}`;

/** Çizimin dolu bölgesinin merkezi ve tabanı (dönme, zıplama bu noktadan olsun diye) */
function eksenBul(img: HTMLImageElement) {
  const olc = () => {
    try {
      const c = document.createElement('canvas'), n = 64;
      c.width = c.height = n;
      const g = c.getContext('2d', { willReadFrequently: true });
      if (!g) return;
      g.drawImage(img, 0, 0, n, n);
      const d = g.getImageData(0, 0, n, n).data;
      let x0 = n, x1 = 0, y0 = n, y1 = 0;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      if (x1 < x0) return;
      img.style.setProperty('--ex', `${(((x0 + x1 + 1) / 2 / n) * 100).toFixed(1)}%`);
      img.style.setProperty('--ey', `${(((y0 + y1 + 1) / 2 / n) * 100).toFixed(1)}%`);
      img.style.setProperty('--et', `${(((y1 + 1) / n) * 100).toFixed(1)}%`);
    } catch { /* ölçülemezse tuval ortası kalır */ }
  };
  if (img.complete && img.naturalWidth) olc(); else img.addEventListener('load', olc, { once: true });
}

/**
 * Adanın canlı sahnesi. `biten` (0–3): bitmiş ders sayısı; sakinler ders bittikçe gelir (0'da yalnız dekor).
 * İki kareli sakinler (ad-0 / ad-1) arada bir kare değiştirir; tek parçalar adlarına göre kodla hareket eder.
 */
export function adaSahnesi(uniteId: string, biten: number): HTMLElement | null {
  const parcalar = adaParcalari(uniteId);
  const set = parcalar.find((p) => p.ad === 'set');
  if (!set) return adaKelimeleri(uniteId, biten);
  const kap = h('span.ing-ada-sahne', { 'aria-hidden': 'true' }, h('img.ing-ada-set', { src: set.adres, alt: '', draggable: 'false' }));
  const gruplar = new Map<string, string[]>();
  for (const p of parcalar) {
    if (p.ad === 'set') continue;
    const m = /^(.*)-(\d)$/.exec(p.ad);
    const ad = m ? m[1] : p.ad;
    gruplar.set(ad, [...(gruplar.get(ad) ?? []), p.adres]);
  }
  // önce karakterler (iki kareli sakinler), sonra küçük parçalar gelir: fırça damlası Kino'dan önce görünmesin
  const sakinler = [...gruplar.entries()].sort((a, b) => Number(b[1].length > 1) - Number(a[1].length > 1));
  const gorunen = Math.ceil((sakinler.length * Math.min(3, biten)) / 3);
  sakinler.slice(0, gorunen).forEach(([ad, kareler], sira) => {
    const img = h('img', { src: kareler[0], alt: '', draggable: 'false' });
    img.className = `ing-ada-sakin ing-p-${ad}${kareler.length > 1 ? ' ing-ada-iki-kare' : ''}`;
    img.style.setProperty('--sira', String(sira));
    eksenBul(img);
    kap.append(img);
    if (kareler.length > 1 && !azHareket()) {
      kareler.forEach((src) => { new Image().src = src; });
      let i = 0;
      const don = () => {
        if (!img.isConnected) return;
        i = (i + 1) % kareler.length;
        img.src = kareler[i];
        // ikinci karede kısa, ilk karede uzun durur: canlı ama telaşsız
        window.setTimeout(don, i ? 380 + Math.random() * 240 : 1100 + Math.random() * 1300);
      };
      window.setTimeout(don, 500 + Math.random() * 1500);
    }
  });
  return kap;
}

/**
 * Sahnesi henüz çizilmemiş adada ünitenin kelime resimleri durur: başta bir tane, her biten dersle biri daha gelir
 * (en çok üç). Çizimler Astra'nın kelime resimleridir; burada yalnız adanın üstüne dizilir.
 */
function adaKelimeleri(uniteId: string, biten: number): HTMLElement | null {
  const unite = UNITELER.find((u) => u.id === uniteId);
  if (!unite) return null;
  const secilen = [unite.kelimeler[0], unite.kelimeler[3], unite.kelimeler[1]].slice(0, Math.max(1, Math.min(3, biten)));
  const kap = h('span.ing-ada-kelimeler', { 'aria-hidden': 'true', 'data-adet': secilen.length });
  secilen.forEach((w, i) => { const r = kelimeResmi(w); r.style.setProperty('--sira', String(i)); kap.append(r); });
  return kap;
}

const SEVIYELER: readonly Seviye[] = [1, 2, 3];
const seviyedeBiten = (k: Kayit, u: Unite, s: Seviye) => seviyeDersleri(s).filter((no) => dersBittiMi(k, dersKimligi(u, no))).length;
/** Seviye 1'de bitmiş ders sayısı (adanın sakinleri kelime dersleri bittikçe gelir) */
const bitenDersSayisi = (k: Kayit, u: Unite) => seviyedeBiten(k, u, 1);
const seviyeBitti = (k: Kayit, u: Unite, s: Seviye) => seviyedeBiten(k, u, s) === 3;
const seviyeHazir = (u: Unite, s: Seviye) => seviyeDersleri(s).some((no) => dersHazir(u, no));
/** Çocuğun bu adada üzerinde olduğu seviye: bitmemiş, açılmış ve hazır ilk seviye (hepsi bittiyse sonuncu hazır seviye) */
function etkinSeviye(k: Kayit, u: Unite): Seviye {
  for (const s of SEVIYELER) {
    if (!seviyeHazir(u, s)) break;
    if (!seviyeBitti(k, u, s)) return s;
  }
  return [...SEVIYELER].reverse().find((s) => seviyeHazir(u, s) && (s === 1 || seviyeBitti(k, u, (s - 1) as Seviye))) ?? 1;
}

export function adalarEkrani(kok: HTMLElement, git: Gezinme, acikUnite?: string): () => void {
  const kayit = oku();
  const ust = h('header.ing-ust', {},
    simgeDugme('geri', 'Ana ekrana dön', () => git.ana(), 'ing-geri'),
    h('div.ing-ust-orta', {}, h('h1.ing-baslik', {}, 'Dersler')),
    h('div.ing-ust-sag', {}, h('div.ing-sayac', { 'aria-label': `${toplamYildiz(kayit)} yıldız` }, cizim('ui/yildiz'), h('strong', {}, String(toplamYildiz(kayit))))),
  );
  const harita = h('section.ing-adalar.ing-hr');
  const kaydir = h('div.ing-hr-kaydir');
  const deniz = h('div.ing-hr-deniz');
  // deniz: Astra'nın kaydırmalı harita fonu gelince haritayla kayar
  const haritaFonu = resim('harita/deniz');
  if (haritaFonu) deniz.style.backgroundImage = `url("${haritaFonu}")`;
  // eski deniz resmi (benekli, lekeli doku, ufuk çizgisi) kullanılmaz: gelene dek düz deniz rengi (26 Kasım, sade çizgi)
  kaydir.append(deniz);
  const panelYeri = h('div.ing-panel-yeri');
  harita.append(kaydir, panelYeri);
  kok.append(ust, harita);

  const siradaki = siradakiDers(kayit, (d) => dersHazir(d.unite, d.no));
  const siradakiUnite = siradaki?.unite;

  // yarım üniteler haritayı doldurmasın: hazır adalar ve sıradaki tek "yakında" adası görünür
  const ilkBekleyen = UNITELER.find((u) => !uniteHazir(u));
  const gorunen = UNITELER.filter((u) => uniteHazir(u) || u === ilkBekleyen);
  // düzen: tablette iki sıra dalgalı yol; basık ekranda (yatay telefon) tek sıra, iri adalar
  const D = kok.clientWidth / Math.max(1, kok.clientHeight) >= 1.7 ? TEK_SIRA : HARITA;
  harita.dataset.duzen = D === TEK_SIRA ? 'tek' : 'iki';
  const W = haritaEni(gorunen.length, D);
  deniz.style.aspectRatio = `${W} / ${D.boy}`;
  const yuzdeX = (x: number) => `${(x / W) * 100}%`, yuzdeY = (y: number) => `${(y / D.boy) * 100}%`;

  // adadan adaya şamandıra sırası (çizim)
  const samandira = resim('harita/samandira');
  if (samandira) samandiralar(gorunen.length, D).forEach((p, i) => {
    const img = h('img.ing-hr-samandira', { src: samandira, alt: '', draggable: 'false' });
    img.style.left = yuzdeX(p.x); img.style.top = yuzdeY(p.y); img.style.setProperty('--s', String(i));
    deniz.append(img);
  });

  // kayalar ayrı çizim: hiçbir adanın ya da etiketin altına girmez
  for (const k of kayaYerleri(gorunen.length, D)) {
    const adres = resim(`harita/kaya-${k.no}`);
    if (!adres) continue;
    const img = h('img.ing-hr-kaya', { src: adres, alt: '', draggable: 'false' });
    img.style.left = yuzdeX(k.x - KAYA.en / 2); img.style.top = yuzdeY(k.y - KAYA.boy / 2); img.style.width = yuzdeX(KAYA.en);
    deniz.append(img);
  }

  // aşamalar: kayıttan (eski ilerleme kaybolmaz); yeni aşamaya ilk kez gelen ada kutlanır
  const hk = haritaOku();
  const asamalar: Record<string, Asama> = Object.fromEntries(gorunen.filter(uniteHazir).map((u) => [u.id, asama(kayit, u)]));
  const kutlanacak = new Set(yeniAsamalar(hk, asamalar));

  const adaEl = new Map<string, HTMLElement>();
  gorunen.forEach((u, i) => {
    const hazir = uniteHazir(u);
    const a: Asama = hazir ? asamalar[u.id] : 0;
    const zemin = adaResmi('kasaba-ada');
    const d = dugme('ing-ada ing-hr-ada', `${u.tr}${hazir ? '' : ', yakında'}`, () => adayaDokun(u, d));
    d.dataset.unite = u.id;
    d.dataset.asama = String(a);
    const k = adaKonumu(i, D);
    // ada kutusu (en 300, oran 1.16) sol üst köşesinden yerleşir: kendi yüzme hareketi translate kullanır
    d.style.left = yuzdeX(k.x - D.ada / 2); d.style.top = yuzdeY(k.y - D.ada / 1.16 / 2);
    d.style.width = yuzdeX(D.ada);
    d.style.setProperty('--i', String(i));
    d.style.setProperty('--renk', u.renk);
    if (zemin) d.append(h('img.ing-ada-zemin', { src: zemin, alt: '', draggable: 'false' }));
    // 1. aşama: sakinler gelir (ada parçalarının hepsi); 0. aşamada yalnız adanın dekoru
    const sahne = hazir ? adaSahnesi(u.id, a >= 1 ? 3 : 0) : null;
    if (sahne) d.append(sahne);
    if (hazir) d.append(...asamaKatmanlari(u, a, susSayisi(kayit, u)));
    // etiketteki yıldızlar çocuğun o adadaki seviyesinin derslerini sayar; ikinci ve üçüncü seviyede rozet görünür
    const seviye = hazir ? etkinSeviye(kayit, u) : 1;
    const rozet = seviye > 1 ? h('b.ing-ada-seviye', { 'aria-label': `${seviye}. seviye` }, String(seviye)) : null;
    d.append(h('span.ing-ada-etiket', {}, rozet, h('strong', { lang: 'en-US' }, u.en), h('small', {}, hazir ? u.tr : 'Yakında'), hazir ? yildizlar(seviyedeBiten(kayit, u, seviye), 3, 'ing-ada-yildiz') : null));
    if (!hazir) d.classList.add('ing-bekliyor');
    if (u === siradakiUnite) d.classList.add('ing-sirada');
    if (u.en.length > 11) d.classList.add('ing-cok-uzun-ad'); else if (u.en.length > 8) d.classList.add('ing-uzun-ad'); else if (u.en.length > 6) d.classList.add('ing-orta-ad');
    if (hazir) kilitGoster(d, erisimKimligi(u));
    if (kutlanacak.has(u.id)) d.classList.add('ing-hr-yeni');
    adaEl.set(u.id, d);
    deniz.append(d);
  });

  /** Aşama katmanları: kurulan şey (2), bayram (3), süsler (Seviye 2–3 dersleri). */
  function asamaKatmanlari(u: Unite, a: Asama, sus: number): HTMLElement[] {
    const l: HTMLElement[] = [];
    if (a >= 2) {
      const yapi = resim(`harita/${u.id}-yapi`);
      if (yapi) l.push(h('img.ing-hr-yapi', { src: yapi, alt: '', draggable: 'false' }));
      else {
        // adaya dikilen tahta tabela, üstünde ünitenin ilk kelimesinin resmi
        const w = acikKelimeler(u)[0];
        l.push(h('span.ing-hr-tabela', { 'aria-hidden': 'true' }, h('img', { src: resim('harita/tabela')!, alt: '', draggable: 'false' }), w ? kelimeResmi(w) : null));
      }
    }
    if (a >= 3) {
      const bayram = resim(`harita/${u.id}-bayram`);
      if (bayram) l.push(h('img.ing-hr-bayram-resim', { src: bayram, alt: '', draggable: 'false' }));
      else l.push(h('img.ing-hr-bayrak', { src: resim('harita/bayraklar')!, alt: '', draggable: 'false' }));
      l.push(h('span.ing-hr-nota', { 'aria-hidden': 'true' }, ...[0, 1, 2].map((i) => h('img', { src: resim(`harita/nota-${i}`)!, alt: '', draggable: 'false' }))));
    }
    if (sus) {
      const s = h('span.ing-hr-susler', { 'aria-hidden': 'true', 'data-adet': String(sus) });
      SUSLER.slice(0, sus).forEach((ad, i) => {
        const adres = resim(`harita/sus-${ad}`) ?? resim(`kelime/${ad}`);
        if (adres) { const img = h('img', { src: adres, alt: '', draggable: 'false' }); img.style.setProperty('--s', String(i)); s.append(img); }
      });
      l.push(s);
    }
    return l;
  }

  // ---------------------------------------------------------------- Kino'nun teknesi
  const hedefAda = tekneAdasi(gorunen, siradakiUnite);
  const tekneKareleri = [0, 1, 2, 3].map((i) => resim(`harita/tekne-${i}`)).filter((x): x is string => !!x);
  const tekneResmi = tekneKareleri[0] ?? resim('kelime/boat');
  const tekne = h('div.ing-hr-tekne', { 'aria-hidden': 'true' },
    tekneKareleri.length ? null : h('span.ing-hr-tekne-kino', {}, kisi('kino')),
    tekneResmi ? h('img.ing-hr-tekne-resim', { src: tekneResmi, alt: '', draggable: 'false' }) : null,
    h('img.ing-hr-tekne-su', { src: resim('oyun/vapur/iz')!, alt: '', draggable: 'false' }));
  deniz.append(tekne);
  const tekneYeri = (id: string | undefined) => {
    const i = gorunen.findIndex((u) => u.id === id);
    const k = adaKonumu(Math.max(0, i), D);
    // adanın sağ kıyısına, etiketin üstünde suya yanaşır
    return { x: k.x + D.ada * 0.72, y: k.y + D.ada * 0.08 };
  };
  // tekne kutusu 170 × 140 birim; sol üst köşesinden (yüzüşte translate canlandırılır)
  const tb = 170 * (D.ada / HARITA.ada);
  tekne.style.width = yuzdeX(tb);
  const tekneyiKoy = (id: string | undefined) => { const p = tekneYeri(id); tekne.style.left = yuzdeX(p.x - tb / 2); tekne.style.top = yuzdeY(p.y - tb * 0.41); tekne.dataset.ada = id ?? ''; };
  if (tekneKareleri.length > 1 && !azHareket()) {
    const img = tekne.querySelector<HTMLImageElement>('.ing-hr-tekne-resim')!;
    let n = 0;
    const don = () => { if (!img.isConnected) return; n = (n + 1) % tekneKareleri.length; img.src = tekneKareleri[n]; window.setTimeout(don, 260); };
    window.setTimeout(don, 260);
  }

  /** Harita kaydırması: verilen adayı ortalar */
  const ortala = (id: string | undefined, yumusak = false) => {
    const el = id ? adaEl.get(id) : undefined;
    if (!el) return;
    const hedef = el.offsetLeft - kaydir.clientWidth / 2;
    kaydir.scrollTo({ left: Math.max(0, hedef), behavior: yumusak && !azHareket() ? 'smooth' : 'auto' });
  };

  async function yuz(yolAdalar: string[]) {
    if (yolAdalar.length < 2 || azHareket() || TEST_MODU) { tekneyiKoy(yolAdalar[yolAdalar.length - 1]); return; }
    tekne.classList.add('ing-hr-yuzuyor');
    for (let i = 1; i < yolAdalar.length; i++) {
      const a = tekneYeri(yolAdalar[i - 1]), b = tekneYeri(yolAdalar[i]);
      tekneyiKoy(yolAdalar[i - 1]);
      ortala(yolAdalar[i], true);
      const dx = ((b.x - a.x) / W) * deniz.clientWidth, dy = ((b.y - a.y) / D.boy) * deniz.clientHeight;
      tekne.classList.toggle('ing-hr-geri', dx < 0);
      await tekne.animate([{ translate: '0 0' }, { translate: `${dx / 2}px ${dy / 2 + 14}px` }, { translate: `${dx}px ${dy}px` }], { duration: 900, easing: 'ease-in-out' }).finished.catch(() => undefined);
      if (!tekne.isConnected) return;
      tekneyiKoy(yolAdalar[i]);
    }
    tekne.classList.remove('ing-hr-yuzuyor', 'ing-hr-geri');
    tik.yapis();
    if (sesAcikMi()) void konus('en/hr-vardik');
  }

  // ---------------------------------------------------------------- Polly ve dürbün
  const pollyBalon = h('p.ing-hr-polly-soz', { lang: 'en-US', 'aria-live': 'polite' });
  const polly = dugme('ing-hr-polly', 'Polly: sıradaki ders', () => {
    tik.dokun();
    const sozler = pollySozu(siradaki);
    pollyBalon.textContent = siradaki ? `Next island: ${siradaki.unite.en}! Lesson ${siradaki.no + 1}!` : 'Hooray! Every island is happy!';
    pollyBalon.classList.remove('ing-hr-soz-gel'); void pollyBalon.offsetWidth; pollyBalon.classList.add('ing-hr-soz-gel');
    harita.dataset.soz = sozler[sozler.length - 1];
    void hareket('polly', 'durbun');
    if (siradakiUnite) {
      const el = adaEl.get(siradakiUnite.id);
      ortala(siradakiUnite.id, true);
      el?.classList.add('ing-hr-isaret');
      window.setTimeout(() => el?.classList.remove('ing-hr-isaret'), 2600);
    }
    void konus(...sozler);
  }, kisi('polly'), pollyBalon);
  harita.append(polly);
  // Polly ara ara dürbünle denize bakar (boşta canlı)
  let canli = true;
  const durbunDongu = () => {
    if (!canli) return;
    if (!document.documentElement.dataset.konusan) void hareket('polly', 'durbun');
    window.setTimeout(durbunDongu, 7000 + Math.random() * 4000);
  };
  window.setTimeout(durbunDongu, 3500);

  // ---------------------------------------------------------------- açılış
  const onceki = hk.tekne;
  tekneyiKoy(onceki && gorunen.some((u) => u.id === onceki) ? onceki : hedefAda?.id);
  requestAnimationFrame(() => {
    ortala(acikUnite ?? onceki ?? hedefAda?.id);
    if (hedefAda && onceki && onceki !== hedefAda.id) void yuz(yuzusYolu(gorunen, onceki, hedefAda.id));
    else tekneyiKoy(hedefAda?.id);
    // yeni aşamaya geçen ada: ışıldar, Polly sevinir
    const ilkYeni = [...kutlanacak][0];
    if (ilkYeni) window.setTimeout(() => {
      const el = adaEl.get(ilkYeni);
      if (!el?.isConnected) return;
      kutla(el);
      const soz = asamaSozu(asamalar[ilkYeni]);
      if (soz && sesAcikMi()) void konus(soz);
    }, TEST_MODU ? 0 : 900);
  });
  haritaYaz({ surum: 1, tekne: hedefAda?.id, gorulen: { ...hk.gorulen, ...asamalar } });

  function adayaDokun(u: Unite, d: HTMLElement) {
    if (!uniteHazir(u)) { d.classList.remove('ing-salla'); void d.offsetWidth; d.classList.add('ing-salla'); tik.dokun(); return; }
    tik.sec();
    if (!erisimVarMi(erisimKimligi(u), document.body)) return;
    paneliAc(u);
  }

  function paneliAc(u: Unite, secili?: Seviye) {
    const k = oku();
    const biten = bitenDersSayisi(k, u);
    const kapat = () => { panelYeri.replaceChildren(); panelYeri.classList.remove('ing-acik'); };
    const seviyeAcik = (s: Seviye) => s === 1 || seviyeBitti(k, u, (s - 1) as Seviye);
    const seviye = secili ?? etkinSeviye(k, u);

    // seviye sekmeleri: 1 Kelimeler · 2 Cümleler · 3 Konuşma
    const sekmeler = h('div.ing-seviyeler', { role: 'tablist', 'aria-label': 'Seviyeler' });
    for (const s of SEVIYELER) {
      const hazir = seviyeHazir(u, s), acik = seviyeAcik(s);
      const durum = !hazir ? 'Yakında' : seviyeBitti(k, u, s) ? 'Tamam' : SEVIYE_ADI[s];
      const b = dugme('ing-seviye', `${s}. seviye, ${SEVIYE_ADI[s]}`, () => { tik.dokun(); paneliAc(u, s); },
        h('b', {}, String(s)), h('span', {}, h('strong', {}, SEVIYE_ADI[s]), h('small', {}, durum === SEVIYE_ADI[s] ? `${seviyedeBiten(k, u, s)} / 3 ders` : durum)));
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(s === seviye));
      b.dataset.seviye = String(s);
      if (!hazir || !acik) { b.disabled = true; if (hazir) b.append(h('span.ing-ders-kilit', { 'aria-hidden': 'true', html: SUS.kilit })); }
      if (seviyeBitti(k, u, s)) b.classList.add('ing-tam');
      sekmeler.append(b);
    }

    const dersler = h('div.ing-ders-secimi');
    seviyeDersleri(seviye).forEach((no, i) => {
      const id = dersKimligi(u, no);
      const acik = dersHazir(u, no) && seviyeAcik(seviye) && (i === 0 || dersBittiMi(k, dersKimligi(u, (no - 1) as DersNo)));
      const yildiz = k.dersler[id] ?? 0;
      const resimler = h('span.ing-ders-resimler');
      if (no < 3) {
        // Çiftlik'in hayvan derslerinde dersin kendi hayvanlarından dördü (12 · 30 · 99 hayvan)
        const hayvanResmi = u.id === 'ciftlik' ? [['cow', 'duck', 'rabbit', 'goat'], ['lion', 'tiger', 'zebra', 'panda'], ['dolphin', 'owl', 'ladybug', 'fox']][no] : undefined;
        const gosterilecek = hayvanResmi ? hayvanResmi.map((x) => kelimeBul(x)).filter((w): w is Kelime => !!w && !!kelimeResmiAdresi(w))
          : no === 2 ? acikKelimeler(u).filter((_, n) => n % 2 === 0) : yeniKelimeler(u, no).filter(kelimeAcik);
        gosterilecek.forEach((w) => resimler.append(kelimeResmi(w)));
      } else {
        // üst seviye dersinde dersin cümlelerinden iki resim (çizimi gelmemişse ünitenin kelimeleri)
        const cizilebilen = dersIfadeleri(u, no).filter((f) => !f.g.ozel?.startsWith('ui/') && gorselEksikleri(f.g).length === 0);
        if (cizilebilen.length >= 2) [cizilebilen[0], cizilebilen[cizilebilen.length - 1]].forEach((f) => resimler.append(gorselCiz(f.g)));
        else acikKelimeler(u).slice(0, 3).forEach((w) => resimler.append(kelimeResmi(w)));
        resimler.classList.add('ing-ders-cumle-resimleri');
      }
      // 2. seviyenin iki kalıp dersi kendi kalıbının adıyla görünür ("Big · Small", "And")
      const kalipAdi = no === 3 ? ilerisi(u)?.a.ad : no === 4 ? ilerisi(u)?.b.ad : undefined;
      const etiket = kalipAdi ? h('small', { lang: 'en-US' }, kalipAdi) : h('small', {}, dersAdi(u.id, no));
      if ((kalipAdi ?? '').length > 14) etiket.classList.add('ing-uzun');
      const b = dugme('ing-ders-dugme', `${no + 1}. ders, ${dersAdi(u.id, no)}`, () => { tik.sec(); git.ders({ tur: 'ders', uniteId: u.id, no }); },
        h('b.ing-ders-no', {}, String(i + 1)), resimler, h('span.ing-ders-bilgi', {}, etiket, yildizlar(yildiz, 3, 'ing-ders-yildiz')));
      b.dataset.ders = String(no + 1);
      if (!acik) { b.disabled = true; b.append(h('span.ing-ders-kilit', { 'aria-hidden': 'true', html: SUS.kilit })); }
      if (acik && !yildiz) b.classList.add('ing-sirada');
      dersler.append(b);
    });
    const sahne = adaSahnesi(u.id, biten);
    const zemin = adaResmi('kasaba-ada');
    const adaKutusu = h('div.ing-panel-ada', {}, zemin ? h('img.ing-ada-zemin', { src: zemin, alt: '' }) : null, sahne);
    const panel = h('div.ing-unite-paneli', { role: 'dialog', 'aria-label': u.tr },
      simgeDugme('kapat', 'Kapat', kapat, 'ing-panel-kapat'),
      adaKutusu,
      h('div.ing-panel-sag', {}, h('h2', {}, h('span', { lang: 'en-US' }, u.en), h('small', {}, u.tr)), sekmeler, dersler),
    );
    panel.style.setProperty('--renk', u.renk);
    panelYeri.replaceChildren(panel);
    panelYeri.classList.add('ing-acik');
    panelYeri.onclick = (e) => { if (e.target === panelYeri) kapat(); };
    // ünite girişi panel ilk açıldığında söylenir; seviye sekmesi değişince yinelenmez
    if (secili === undefined) void konus(`tr/u-${u.id}`);
  }

  return () => { canli = false; };
}
