// Matematik · Sayı Treni ana ekranı (1.2; yönetici 25 Kasım seçenek C). Tepenin çevresinde tren; dört köşede dört oyuncağın
// istasyonu; sayılar 1–10 karakter. Ödül: kazanılan sayı peronda bekler, ekrana gelişte zıplayarak trene biner (sayi-treni.ts).
// Çizimler Astra'dan (assets/matematik/tren/*.webp; stil anahtar karesinden sonra parçalar). Kapı: trenAcik() — çizimler
// gelmeden uygulamada bugünkü tezgâh açılır; test kipinde ?tren=1 çizimsiz denetim görünümü.
import { coz as pozCoz, resimGoster } from './coz';
import dikHarita from '../../assets/matematik/m67/harita-dik.webp?url';
import { KOSELER, TREN_ANAHTARI, TREN_MENUDE, binenSayisi, istasyonDurumu, siradakineKalan, turlar, yeniBinenler, yeniOyunVar, type Kose, type OyuncakDurumu } from './sayi-treni';
import { BILMECE_ANAHTARI, gunAnahtari, gununSayisi, kayitTemiz, trendeKutlanacak } from './gunluk-bilmece';
import type { TekrarYolu } from './akilli-tekrar';
import { ALBUM_ANAHTARI, KITAP_YERI, SUS_YERI, albumDurumu, albumGoruldu, albumKaydiTemiz, trendekiSusler, type Sus } from './album';
import { albumAc, albumCizim, albumHazir } from './album-ekran';

const resimler = import.meta.glob<string>('../../assets/matematik/tren/*.webp', { eager: true, query: '?url', import: 'default' });
/**
 * %100 denetimde kusurlu bulunan kareler (CLAUDE-ASTRA-MESAJLAR, 25 Kasım): dosya dursa da yokmuş gibi sayılır, ekran onlarsız
 * açılmaz (trenHazir). Düzeltilmiş hâli denetlenince listeden çıkar.
 */
export const TREN_DUZELTMEDE: ReadonlySet<string> = new Set<string>([
  // 25 Kasım 07:26: ölçek eşitliği düzeltildi, bütün istasyon hâlleri aynı kutuda; liste boş.
]);
const dosya = (ad: string) => (TREN_DUZELTMEDE.has(ad) ? undefined : (resimler['../../assets/matematik/tren/' + ad + '.webp'] as string | undefined));

// ----- Yeni sahne (14 Aralık; anahtar kare ekip/matematik/1-2/anahtar-ana-14.png, Astra) -----
// Üç küçük oyun gökte simge değil, çayırda dokunulacak gerçek yer olur; Kino ile Ceren önde ve iki kat boyda durur. Çizimler
// assets/matematik/tren/ana14-*.webp adıyla gelir. ZORUNLU olanların hepsi gelince sahne kendiliğinden açılır; gelmeyen her
// parça (lokomotif, vagonlar, pozlar, istasyonlar) bugünkü çizimiyle kalır: 'ana14-lokomotif' varsa 'tren-lokomotif' yerine
// geçer. Test kipinde ?tren=1&sahne14=1 yerleri yer tutucuyla gösterir.
export const OYUN_YERLERI = ['domino', 'su', 'paket'] as const;
export type OyunYeri = (typeof OYUN_YERLERI)[number];
export const SAHNE14_ZORUNLU: readonly string[] = ['ana14-fon-buyuk', ...OYUN_YERLERI.map((y) => 'ana14-yer-' + y), 'ana14-kino-bekle', 'ana14-ceren-bekle'];
const sahne14Test = () => { const s = new URLSearchParams(location.search); return s.has('test') && s.has('sahne14'); };
export const sahne14Hazir = (varMi: (ad: string) => boolean = (a) => !!dosya(a)) => SAHNE14_ZORUNLU.every(varMi);
let sahne14Acik: boolean | undefined;
export const sahne14 = () => (sahne14Acik ??= sahne14Hazir() || sahne14Test());
const yeniAd = (ad: string) => 'ana14-' + ad.replace(/^tren-/, '');
const cizim = (ad: string) => (sahne14() ? dosya(yeniAd(ad)) ?? dosya(ad) : dosya(ad));

/** Yerleşim (fon pikseli, 1672 × 941; onaylı stil karesinden ölçüldü, 25 Kasım 06:07 · ekip/matematik/tren/anahtar/tren-anahtar.png). */
export const TREN_YERI = {
  fon: { w: 1672, h: 941 },
  istasyon: {
    sayi: { x: 35, y: 15, w: 320, h: 240 },
    sekil: { x: 1300, y: 10, w: 350, h: 245 },
    olcu: { x: 10, y: 630, w: 295, h: 270 },
    fener: { x: 1310, y: 615, w: 345, h: 285 },
  } as Record<Kose, { x: number; y: number; w: number; h: number }>,
  /** Lokomotif gövdesi (bacadan raylara; buhar ayrı efekt). */
  lokomotif: { x: 125, y: 300, w: 315, h: 250 },
  /** Beş vagon (raylara kadar). */
  vagonlar: { x: 435, y: 380, w: 1120, h: 165 },
  /** Vagonlardaki on koltuk (oturan sayının gövde ortası); oturan sayı ~100 × 125. */
  koltuk: [490, 590, 718, 818, 940, 1040, 1160, 1260, 1385, 1485].map((x) => ({ x, y: 395 })),
  oturan: { w: 100, h: 125 },
  /** Peronun üst yüzü (ortası); bekleyen sayı ayakta ~150 × 150. */
  peron: { x: 395, y: 690 },
  ayakta: { w: 150, h: 150 },
  // Kino ve Ceren yan yana (her biri w/2 × h, çizim oranı 160:285). Ayaklar y 912'de, Ceren'in boynuzu rayların hemen altında.
  karakter: { x: 580, y: 557, w: 404, h: 360 },
  /** Üç küçük oyunun çayırdaki yeri: yalnız yeni sahnede. */
  oyunYeri: null as Record<OyunYeri, Kutu> | null,
  /** Büyük fonda (2560 × 1536) 16:9 sahnenin başladığı yer. */
  buyukFon: { x: 256, y: 384 },
};
type Kutu = { x: number; y: number; w: number; h: number };
/**
 * Yeni sahnenin yerleri. Anahtar kare gelince buradan ölçülüp yazılır; değerler şimdilik istenen düzene göre (kahramanlar
 * önde ve iki kat, üç yer çayırda). Anahtar karede telefonun gördüğü orta 1152 satır 192. satırdan başlar.
 */
const YER14: Partial<typeof TREN_YERI> = {
  karakter: { x: 560, y: 350, w: 640, h: 570 },
  oyunYeri: { domino: { x: 40, y: 610, w: 430, h: 300 }, su: { x: 1200, y: 640, w: 430, h: 280 }, paket: { x: 1210, y: 330, w: 400, h: 280 } },
  buyukFon: { x: 256, y: 192 },
};
if (sahne14()) Object.assign(TREN_YERI, YER14);
/**
 * Üç küçük oyundan birinin çayırdaki yeri: dokununca yer canlanır (ana14-yer-<oyun>-canli varsa), adı önündeki tabelada.
 * Yeni sahne kapalıyken null döner; main.ts o zaman bugünkü girişleri kurar.
 */
export function oyunYeriKur(kok: HTMLElement, oyun: OyunYeri, ad: string, ac: () => void): HTMLButtonElement | null {
  const dunya = kok.querySelector('.tr-dunya'), yer = TREN_YERI.oyunYeri?.[oyun];
  if (!dunya || !yer) return null;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'tr-yer';
  b.dataset.oyun = oyun;
  b.setAttribute('aria-label', ad);
  const r = resim('ana14-yer-' + oyun, 'tr-yer-resim', ad);
  const t = document.createElement('span');
  t.className = 'tr-yer-adi';
  t.textContent = ad;
  b.append(r, t);
  const canli = cizim('ana14-yer-' + oyun + '-canli');
  b.addEventListener('pointerdown', () => { const i = r.querySelector('img'); if (canli && i) i.src = canli; });
  b.addEventListener('click', ac);
  dunya.append(yuzde(b, yer));
  return b;
}
/** Ekranın açılması için zorunlu çizimler. */
export const TREN_CIZIMLERI: readonly string[] = [
  'tren-fon', 'tren-lokomotif', 'tren-vagonlar',
  ...Array.from({ length: 10 }, (_, i) => 'sayi-' + (i + 1) + '-otur'),
  ...Array.from({ length: 10 }, (_, i) => 'sayi-' + (i + 1) + '-bekle'),
  ...KOSELER.flatMap((k) => ['istasyon-' + k + '-kurulmamis', 'istasyon-' + k + '-kurulu', 'istasyon-' + k + '-tamam']),
  'tren-kino-ceren',
];
export const trenHazir = (varMi: (ad: string) => boolean = (a) => !!cizim(a)) => TREN_CIZIMLERI.every(varMi);
export { TREN_MENUDE };
export const trenAcik = () => (TREN_MENUDE && trenHazir()) || (new URLSearchParams(location.search).has('test') && new URLSearchParams(location.search).has('tren'));

const yuzde = (el: HTMLElement, k: { x: number; y: number; w: number; h: number }) => {
  const F = TREN_YERI.fon;
  Object.assign(el.style, { left: (k.x / F.w) * 100 + '%', top: (k.y / F.h) * 100 + '%', width: (k.w / F.w) * 100 + '%', height: (k.h / F.h) * 100 + '%' });
  return el;
};
function resim(ad: string, sinif: string, yedek = '') {
  const el = document.createElement('div');
  el.className = 'tr-oge ' + sinif;
  const u = cizim(ad);
  if (u) el.innerHTML = '<img src="' + u + '" alt="" draggable="false">';
  else { el.classList.add('tr-cizimsiz'); el.dataset.ad = ad; if (yedek) el.innerHTML = '<b>' + yedek + '</b>'; }
  return el;
}

export interface TrenAyari {
  durum: Record<Kose, { adim: number; hatira?: boolean }>;
  sonu: (k: Kose) => number;
  adlar: Record<Kose, string>;
  yol: string;
  ac: (k: Kose, el: HTMLElement) => void;
  istasyonEkle?: (el: HTMLElement, k: Kose) => void;
  /** Hatırası yeni gelen istasyon (tezgâhtaki "hatira-geldi"): o istasyon da parıldar. */
  yeniHatira?: Kose;
  /** Ceren'in sözü (albüm). */
  soyle?: (m: string) => void;
  /**
   * İlk dakikalar (yönetici 26 Kasım; Deneyler'deki yol): önerilen tek istasyon. Çatısında Astra'nın parıltı kareleri döner,
   * istasyon belli aralıkla zıplar; öbür istasyonların "yeni" ışıması susar. Sözü main.ts söyler.
   */
  oneri?: Kose;
}

const coz = (u: string | undefined) => { if (!u) return Promise.resolve(); const i = new Image(); i.src = u; return i.decode().catch(() => undefined); };
/** Ana ekranın büyük fonu: canlı gökyüzü takımı tamamsa boş gökyüzülü olan. */
const gokBosMu = () => !sahne14() && ['tren-fon-buyuk-gok', 'tren-bulut-0', 'tren-bulut-1', 'tren-bulut-2', 'tren-ucurtma-0', 'tren-ucurtma-1', 'tren-kus-0', 'tren-kus-1'].every((x) => !!cizim(x));
const dikHaritaAcik = () => innerWidth <= innerHeight && !TREN_YERI.oyunYeri;
const buyukFon = () => dikHaritaAcik() ? dikHarita : cizim(gokBosMu() ? 'tren-fon-buyuk-gok' : 'tren-fon-buyuk');
/** Yaş ekranında çocuk düşünürken trenin ağır çizimleri önbelleğe alınır: yaş seçilince sahne beklemeden açılır. */
export function trenOnYukle() {
  if (!trenAcik()) return;
  for (const u of [buyukFon() ?? cizim('tren-fon'), cizim('tren-lokomotif'), cizim('tren-vagonlar'), cizim('istasyon-sayi-kurulu'), ...KOSELER.map((k) => cizim('istasyon-' + k + '-kurulmamis'))]) if (u) void coz(u);
}
/**
 * Ana ekran tek parça açılır (14 Aralık: önce boş pedler ve boş isimlikler, sonra tren beliriyordu). Fon, dünya, oyun girişleri
 * ve düğmelerin bütün çizimleri çözülene kadar yalnız gök rengi görünür; sonra hepsi birlikte gelir. Oyundan dönüşte çizimler
 * hazır olduğu için yumuşatma yapılmaz. En çok 3 sn beklenir.
 */
function birlikteAc(kok: HTMLElement, dunya: HTMLElement): Promise<void> {
  const b = document.body.classList, t0 = performance.now();
  b.add('tr-acilis');
  // Sınama ve provalar hazır olmayı dünyanın bu sınıfından okur.
  dunya.classList.add('tr-hazirlaniyor');
  // main.ts oyun girişlerini ve düğmeleri aynı işte, trenAnaKur'dan sonra ekler: kare başında hepsi yerindedir.
  return new Promise((hazir) => requestAnimationFrame(() => {
    const isler = [...kok.querySelectorAll('img'), ...document.querySelectorAll<HTMLImageElement>('.tr-cevre img')].map((i) => i.decode().catch(() => undefined));
    isler.push(coz(buyukFon() ?? cizim('tren-fon')));
    void Promise.race([Promise.all(isler), new Promise((r) => setTimeout(r, 3000))]).then(() => {
      dunya.classList.remove('tr-hazirlaniyor');
      hazir();
      if (!dunya.isConnected) return;
      b.toggle('tr-acilis-yumusak', performance.now() - t0 > 250);
      b.remove('tr-acilis');
      setTimeout(() => b.remove('tr-acilis-yumusak'), 400);
    });
  }));
}

export function trenAnaKur(kok: HTMLElement, a: TrenAyari) {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dunya = document.createElement('div');
  dunya.className = 'tr-dunya' + (cizim('tren-fon') ? '' : ' tr-cizimsiz');
  if (cizim('tren-fon')) dunya.style.backgroundImage = 'url("' + cizim('tren-fon') + '")';
  kok.append(dunya);
  const acildi = birlikteAc(kok, dunya);
  trenCevresiKur(kok, dunya);
  const d = Object.fromEntries(KOSELER.map((k) => [k, { adim: a.durum[k].adim, sonu: a.sonu(k), hatira: !!a.durum[k].hatira }])) as Record<Kose, OyuncakDurumu>;
  const { biten, toplam } = turlar(d);
  const binen = binenSayisi(biten, toplam);
  let gorulen = 1;
  try { gorulen = Math.max(1, Number(JSON.parse(localStorage.getItem(TREN_ANAHTARI(a.yol)) || '{}').gorulen) || 1); } catch { /* ilk geliş */ }
  const yeni = yeniBinenler(gorulen, binen);
  dunya.dataset.binen = String(binen);
  dunya.dataset.yeni = yeni.join(',');

  // Kare yardımcıları: Astra'nın hareket kareleri geldikçe oynar, gelmeyen yerde bugünkü hâl kalır (kodla çizim yok).
  const kare = (el: HTMLElement, ad: string) => {
    const u = cizim(ad);
    const img = el.querySelector('img');
    if (!u || !img) return false;
    resimGoster(img, u);
    return true;
  };
  const dizi = (onek: string, n: number) => { const l = Array.from({ length: n }, (_, i) => onek + i); return l.every((x) => cizim(x)) ? l : null; };
  const bekle = (ms: number) => new Promise<void>((r) => setTimeout(r, az ? 0 : ms));
  /** Örtü katmanı: aynı tuvalde sırayla dönen kareler (tekerlek, biyel, bayrak). */
  function ortu(adlar: string[], sinif: string) {
    const el = document.createElement('div');
    el.className = 'tr-oge tr-ortu ' + sinif;
    el.innerHTML = adlar.map((x, i) => '<img src="' + cizim(x) + '" alt="" draggable="false"' + (i ? ' hidden' : '') + '>').join('');
    let i = 0;
    const ilerle = () => { const im = el.querySelectorAll('img'); im[i].hidden = true; i = (i + 1) % im.length; im[i].hidden = false; };
    return { el, ilerle };
  }

  // İstasyonlar: kurulmamış (iskele), kuruluyor (çalışıyor), tamam (bayrak ve ışık). Kayıt son görülen hâli tutar: iskeleden
  // kuruluya geçiş ilk gelişte kuruluş kareleriyle (örtü kalkar, iskele iner, ışık yanar) oynar; tamamdaki bayrak dalgalanır.
  let kayit: { gorulen?: number; istasyon?: Partial<Record<Kose, string>> } = {};
  try { kayit = JSON.parse(localStorage.getItem(TREN_ANAHTARI(a.yol)) || '{}') || {}; } catch { /* ilk geliş */ }
  const istasyonHali: Partial<Record<Kose, string>> = {};
  for (const k of KOSELER) {
    // Başlanacak istasyon (Sayı masası, ücretsiz; Ceren'in ilk dersi orada) baştan kuruluyor hâlinde açılır: yeni çocuğun ilk
    // ekranı dört gri iskele olmasın (bağımsız denetim 26 Kasım). 14 Aralık: öbür üçü de baştan renkli; gri bina kapalı sanılıyordu.
    const durum = istasyonDurumu(d[k]) === 'kurulmamis' ? 'kuruluyor' : istasyonDurumu(d[k]);
    const hal = durum === 'kurulmamis' ? 'kurulmamis' : durum === 'tamam' ? 'tamam' : 'kurulu';
    // Kuruluş kareleri henüz yoksa geçiş kaydedilmez: kareler gelince o an bir kez oynar (çocuk kuruluşu kaçırmaz).
    const kurulusVar = !!dizi('istasyon-' + k + '-kurulus-', 3);
    istasyonHali[k] = kayit.istasyon?.[k] === 'kurulmamis' && hal !== 'kurulmamis' && !kurulusVar ? 'kurulmamis' : hal;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tr-istasyon ' + durum;
    b.dataset.kose = k;
    b.setAttribute('aria-label', a.adlar[k]);
    const onceki = kayit.istasyon?.[k];
    const kurulus = onceki === 'kurulmamis' && hal !== 'kurulmamis' ? dizi('istasyon-' + k + '-kurulus-', 3) : null;
    const r = resim('istasyon-' + k + '-' + (kurulus ? 'kurulmamis' : hal), 'tr-istasyon-resim', a.adlar[k]);
    b.append(r);
    const bayrak = hal === 'tamam' ? dizi('istasyon-' + k + '-bayrak-', 2) : null;
    const bayrakAc = () => {
      if (!bayrak) return;
      const o = ortu(bayrak, 'tr-bayrak');
      b.append(o.el);
      // Ekrandan çıkınca zamanlayıcı da biter (önceden her menü dönüşünde bir yenisi eklenip eskisi kopuk DOM'la dönüyordu).
      if (!az) { const z = setInterval(() => { if (!o.el.isConnected) { clearInterval(z); return; } if (!document.hidden) o.ilerle(); }, 420); }
    };
    if (kurulus) {
      b.classList.add('kuruluyor-anim');
      void (async () => {
        await bekle(500);
        for (const x of kurulus) { kare(r, x); await bekle(320); }
        kare(r, 'istasyon-' + k + '-' + hal);
        b.classList.remove('kuruluyor-anim');
        bayrakAc();
      })();
    } else bayrakAc();
    // "Yeni": bitirilmiş oyuncağa yeni turlar eklendiyse ya da hatırası yeni geldiyse çatıda parıltı (Astra'nın kareleri,
    // gelmeden yumuşak ışıma).
    if (a.oneri === k || (!a.oneri && (yeniOyunVar(d[k]) || a.yeniHatira === k))) {
      if (a.oneri === k) { b.classList.add('tr-oneri'); dunya.dataset.oneri = k; }
      b.classList.add('tr-yeni');
      b.dataset.yeni = '1';
      const p = dizi('istasyon-parilti-', 3);
      if (p) {
        const o = ortu(p, 'tr-parilti');
        b.append(o.el);
          if (!az) { const z = setInterval(() => { if (!o.el.isConnected) { clearInterval(z); return; } if (!document.hidden) o.ilerle(); }, 260); }
      }
    }
    b.addEventListener('click', () => { tepki('goster'); a.ac(k, b); });
    dunya.append(yuzde(b, TREN_YERI.istasyon[k]));
    a.istasyonEkle?.(b, k);
  }
  // Tren: lokomotif, vagonlar, tekerlek ve biyel örtüleri (yürüyüş kareleri gelince), buhar.
  dunya.append(yuzde(resim('tren-lokomotif', 'tr-lokomotif'), TREN_YERI.lokomotif));
  const yuruyus: { ilerle: () => void }[] = [];
  const teker = dizi('tren-teker-', 3), biyel = dizi('tren-biyel-', 2), vTeker = dizi('tren-vagon-teker-', 3);
  if (teker) { const o = ortu(teker, 'tr-teker tr-lok-ortu'); dunya.append(yuzde(o.el, TREN_YERI.lokomotif)); yuruyus.push(o); }
  if (biyel) { const o = ortu(biyel, 'tr-biyel tr-lok-ortu'); dunya.append(yuzde(o.el, TREN_YERI.lokomotif)); yuruyus.push(o); }
  // Bacadan buhar: Astra'nın üç bulut karesi sırayla yükselir (gelmeden yok; kodla çizim yok).
  if (cizim('tren-buhar-0') && cizim('tren-buhar-1') && cizim('tren-buhar-2')) {
    const b = document.createElement('div');
    b.className = 'tr-oge tr-buhar';
    b.innerHTML = [0, 1, 2].map((i) => '<img src="' + cizim('tren-buhar-' + i) + '" alt="" draggable="false">').join('');
    dunya.append(yuzde(b, { x: 300, y: 170, w: 200, h: 160 }));
  }
  const vagonlar = TREN_YERI.koltuk;
  dunya.append(yuzde(resim('tren-vagonlar', 'tr-vagonlar'), TREN_YERI.vagonlar));
  if (vTeker) { const o = ortu(vTeker, 'tr-teker tr-vag-ortu'); dunya.append(yuzde(o.el, TREN_YERI.vagonlar)); yuruyus.push(o); }
  /** Tren kalkış hamlesi: tekerlekler döner, biyel gidip gelir, gövde öne yaslanır (kareler yoksa yalnız yaslanma). */
  async function trenYuru(sure: number) {
    dunya.classList.add('tr-yuruyor');
    if (!az) for (let t = 0; t < sure; t += 90) { yuruyus.forEach((o) => o.ilerle()); await bekle(90); }
    dunya.classList.remove('tr-yuruyor');
  }

  const { oturan, ayakta, peron } = TREN_YERI;
  const koltukKutusu = (n: number) => ({ x: vagonlar[n - 1].x - oturan.w / 2, y: vagonlar[n - 1].y - oturan.h * 0.55, w: oturan.w, h: oturan.h });
  /** Koltuğa inişte ayaktaki boyda kutu: ayaklar vagonun kenarında. */
  const inisKutusu = (n: number) => ({ x: vagonlar[n - 1].x - ayakta.w / 2, y: vagonlar[n - 1].y - oturan.h * 0.55 + oturan.h - ayakta.h + 10, w: ayakta.w, h: ayakta.h });
  // Sıradaki sayı peronun ortasında bekler; yeni binenler onun sağında belirip trene zıplar.
  const siraKutusu = { x: peron.x - ayakta.w / 2, y: peron.y - ayakta.h + 8, w: ayakta.w, h: ayakta.h };
  const peronKutusu = { ...siraKutusu, x: siraKutusu.x + 70 };
  const sayilar: HTMLElement[] = [];
  for (let n = 1; n <= binen; n++) {
    const bekliyor = yeni.includes(n);
    const s = resim('sayi-' + n + (bekliyor && cizim('sayi-' + n + '-bekle') ? '-bekle' : '-otur'), 'tr-sayi', String(n));
    s.dataset.sayi = String(n);
    if (bekliyor) {
      s.classList.add('peronda');
      if (n !== yeni[0]) s.hidden = true;
    }
    yuzde(s, bekliyor ? peronKutusu : koltukKutusu(n));
    dunya.append(s);
    sayilar[n] = s;
  }
  // Sıradaki sayı peronda bekler; kaç tur kaldığı yanında nokta nokta. Biniş varken peron binenlerin: sıradaki biniş bitince
  // perona çıkar (iki sayı üst üste binmesin).
  let siradaki: HTMLElement | null = null;
  if (binen < 10) {
    const kalan = siradakineKalan(biten, toplam);
    const s = resim('sayi-' + (binen + 1) + '-bekle', 'tr-sayi tr-siradaki', String(binen + 1));
    s.dataset.kalan = String(kalan);
    s.innerHTML += '<span class="tr-kalan" aria-hidden="true">' + '<i></i>'.repeat(Math.min(kalan, 8)) + '</span>';
    if (yeni.length) s.classList.add('tr-sonra');
    s.style.animation = 'none';
    dunya.append(yuzde(s, siraKutusu));
    siradaki = s;
  }

  // Kino ve Ceren: ayrı tepki pozları gelince ikisi ayrı (dokununca güler, gösterir; binişte alkış ve el sallama), yoksa birlikte.
  type Poz = 'alkis' | 'el-salla' | 'goster' | 'gul';
  const ayri = !!(cizim('tren-kino-bekle') && cizim('tren-ceren-bekle'));
  const karakterler: { el: HTMLElement; ad: 'kino' | 'ceren' }[] = [];
  // Sol istasyonda bekleme dahil tüm hareket sola bakar. Böylece Ceren'in
  // askıyı tutan eli geçişte düşmez ve karakter bir kareliğine yön değiştirmez.
  const soldaOneri = a.oneri === 'sayi' || a.oneri === 'olcu';
  const temelPoz = (ad: string) => 'tren-' + ad + '-bekle';
  // Ayrı çizimler 90 ms kalır. Yer değiştirme, ekranın yenileme hızında sürer.
  // Yeni bir dokunuş eski hareketin bitiş pozunu da iptal eder.
  const oynayan = new WeakMap<HTMLElement, number>();
  async function canlandir(el: HTMLElement, pozlar: string[], yol?: (t: number) => void) {
    const kim = (oynayan.get(el) ?? 0) + 1;
    oynayan.set(el, kim);
    const etkin = () => el.isConnected && oynayan.get(el) === kim;
    if (az) return;
    await Promise.all(pozlar.map(x => pozCoz(cizim(x))));
    if (!etkin()) return;
    await new Promise<void>(bitir => {
      let son = -1, once = 0, gecen = 0;
      const adim = (t: number) => {
        if (!etkin()) return bitir();
        if (once) gecen += Math.min(t - once, 80);
        once = t;
        const i = Math.min(pozlar.length - 1, Math.floor(gecen / 90));
        if (i !== son) { kare(el, pozlar[i]); son = i; }
        const u = Math.min(1, gecen / (pozlar.length * 90));
        yol?.(u);
        if (u === 1) bitir(); else requestAnimationFrame(adim);
      };
      requestAnimationFrame(adim);
    });
  }
  // Her dönüş kendi jestinin çizimleridir. Ceren gülerken işaret eden kolu
  // gövdeye indirmek ve yeniden kaldırmak için iki ek ara poz kullanır.
  const gecis: Record<'kino' | 'ceren', Record<Poz, number[]>> = {
    kino: {
      gul: [1, 2, 3, 4, 5, 6, 7],
      alkis: [0, 1, 2, 3, 4, 6, 7],
      'el-salla': [1, 2, 3, 4, 5, 6, 7],
      goster: [0, 1, 2, 3, 4, 5, 7],
    },
    ceren: {
      gul: [8, 9, 1, 2, 3, 4, 6, 10, 11],
      alkis: [0, 1, 2, 3, 4, 6, 7],
      'el-salla': [0, 1, 2, 4, 5, 6, 7],
      goster: [7, 1, 2, 3, 4, 5, 6],
    },
  };
  function poz(el: HTMLElement, ad: 'kino' | 'ceren', p: Poz) {
    if (az) return;
    const adlar = gecis[ad][p].map(i => 'tren-' + ad + '-' + p + '-' + i);
    void canlandir(el, [...adlar, temelPoz(ad)]);
  }
  /** İkisinin tepkisi: istasyona dokununca Kino gösterir, Ceren güler; binişte Kino el sallar, Ceren alkışlar. */
  function tepki(t: 'goster' | 'binis') {
    for (const c of karakterler) poz(c.el, c.ad, t === 'goster' ? (c.ad === 'kino' ? 'goster' : 'gul') : (c.ad === 'kino' ? 'el-salla' : 'alkis'));
  }
  if (ayri) {
    const { x, y, w, h } = TREN_YERI.karakter;
    const en = w / 2;
    // Karşılıklı işaret sırasında iki el de kutusundan taşabilir.
    // Ceren'in gölgesi ve dokunma alanı da karakterle birlikte yerleşir.
    const cerenX = x + en * (soldaOneri ? 1.28 : 1);
    for (const [ad, kx] of [['kino', x], ['ceren', cerenX]] as const) {
      const el = yuzde(resim(temelPoz(ad), 'tr-karakter tr-' + ad), { x: kx, y, w: en, h });
      // Geniş el hareketinin karakteri küçültmesine izin verme.
      // Saydam pay görselde, dokunma alanı ve taban aynı kalır.
      const goruntu = el.querySelector('img');
      if (goruntu) Object.assign(goruntu.style, { width: '140%', marginLeft: '-20%', pointerEvents: 'none' });
      if (goruntu && ad === 'ceren' && soldaOneri) goruntu.style.scale = '-1 1';
      el.dataset.poz = temelPoz(ad);
      el.style.pointerEvents = 'auto';
      let sira = 0;
      const sirali: Poz[] = ['gul', 'goster', 'el-salla', 'alkis'];
      el.addEventListener('click', () => poz(el, ad, sirali[sira++ % sirali.length]));
      dunya.append(el);
      karakterler.push({ el, ad });
    }
  } else dunya.append(yuzde(resim('tren-kino-ceren', 'tr-karakter'), TREN_YERI.karakter));

  async function perondaBekle(el: HTMLElement) {
    const kareler = ['ara-0','bin-0','ara-1','bin-1','ara-2','ara-3','bin-2','bin-3','bekle'];
    const pozlar = kareler.map(x => 'sayi-' + (binen + 1) + '-' + x);
    while (el.isConnected) {
      await bekle(1700);
      if (!el.isConnected || document.hidden) continue;
      await canlandir(el, pozlar, t => {
        const u = Math.min(1, Math.max(0, (9 * t - 2) / 4));
        el.style.translate = '0 ' + (-48 * u * (1 - u)) + '%';
      });
    }
  }
  // Günlük bilmecede aynı sıçrama, vagonun kendi üstünde oynar.
  const sicra = async (s: HTMLElement, n: number, bas: Kutu) => {
    if (az) return;
    const son = inisKutusu(n);
    s.classList.add('biniyor', 'karelerle');
    s.style.transition = 'none';
    s.style.animation = 'none';
    const pozlar = ['bin-3','ara-0','bin-0','ara-1','bin-1','ara-2','ara-3','bin-2','otur'];
    await canlandir(s, pozlar.map(p => 'sayi-' + n + '-' + p), t => {
      // Hazırlık ve inişte ayaklar sabit, yalnız havadaki dört poz yol alır.
      const u = Math.max(0, Math.min(1, (t * 9 - 2.8) / 4.2));
      const v = u * u * (3 - 2 * u);
      const b = Math.max(0, (t * 9 - 7.5) / 1.5);
      const otur = koltukKutusu(n);
      yuzde(s, {
        x: bas.x + (son.x - bas.x) * v + (otur.x - son.x) * b,
        y: bas.y + (son.y - bas.y) * v - 4 * u * (1 - u) * (bas.y === son.y ? 38 : 90) + (otur.y - son.y) * b,
        w: son.w + (otur.w - son.w) * b, h: son.h + (otur.h - son.h) * b,
      });
    });
    s.classList.remove('biniyor', 'karelerle');
    s.style.transition = s.style.animation = '';
  };
  const binis = async (n: number) => {
    const s = sayilar[n];
    if (!s?.isConnected) return;
    s.hidden = false;
    tepki('binis');
    await sicra(s, n, peronKutusu);
    kare(s, 'sayi-' + n + '-otur');
    yuzde(s, koltukKutusu(n));
    s.classList.remove('peronda', 'biniyor', 'karelerle');
  };
  void (async () => {
    await acildi;
    await bekle(yeni.length ? 360 : 600);
    // Ana ekran, oyuncak girişlerinin şeritlerini açılıştan 1,8 sn sonra çözüyor.
    // Bu işi iki biniş arasına al. Sonraki sayı öncekine yetişmesin.
    for (const [i, n] of yeni.entries()) {
      if (!dunya.isConnected) return;
      await binis(n);
      if (i + 1 < yeni.length) await bekle(i === 0 ? 900 : 65);
    }
    if (yeni.length) await bekle(140);
    if (siradaki) {
      siradaki.classList.remove('tr-sonra');
      if (!az) void perondaBekle(siradaki);
    }
    await trenYuru(yeni.length ? 1500 : 900);
    await bilmeceSevinci();
  })();
  /**
   * Ceren'in Günlük Bilmecesi bugün çözüldüyse (gunluk-bilmece.ts) günün sayısı trende bir kez sevinir: oturduğu yerde ayağa
   * kalkıp el sallar (biniş karelerinin sevinç karesi), Kino ve Ceren alkışlar. Sayı henüz trende değilse trendeki en büyük sayı.
   */
  async function bilmeceSevinci() {
    const gun = gunAnahtari(new Date()), anahtar = BILMECE_ANAHTARI(a.yol as TekrarYolu);
    let k;
    try { k = kayitTemiz(JSON.parse(localStorage.getItem(anahtar) || 'null')); } catch { return; }
    if (!trendeKutlanacak(k, gun)) return;
    const n = Math.min(gununSayisi(gun), binen), s = sayilar[n];
    if (!s?.isConnected) return;
    dunya.dataset.bilmeceSayisi = String(n);
    tepki('binis');
    s.classList.add('tr-bilmece');
    await sicra(s, n, inisKutusu(n));
    kare(s, 'sayi-' + n + '-otur');
    yuzde(s, koltukKutusu(n));
    s.classList.remove('tr-bilmece');
    try { localStorage.setItem(anahtar, JSON.stringify({ ...k, trende: gun })); } catch { /* bir dahakine yinelenir */ }
  }
  try { localStorage.setItem(TREN_ANAHTARI(a.yol), JSON.stringify({ gorulen: binen, istasyon: istasyonHali })); } catch { /* kayıt yoksa biniş bir dahakine yinelenir */ }

  // Ödül albümü (album.ts): peronda küçük kitap; dolan sayfaların süsleri trende (bayrak dizisi, balon, peron ışığı, vagon boyası).
  // Çizimler gelene kadar uygulamada görünmez; test kipinde (?tren=1) yer tutucularla.
  const albumTest = new URLSearchParams(location.search).has('test') && new URLSearchParams(location.search).has('tren');
  if (albumHazir() || albumTest) {
    let albumKaydi = albumKaydiTemiz(null);
    try { albumKaydi = albumKaydiTemiz(JSON.parse(localStorage.getItem(ALBUM_ANAHTARI(a.yol)) || 'null')); } catch { /* ilk açılış */ }
    const albumD = albumDurumu(d, albumKaydi);
    const susEl = new Map<Sus, HTMLElement>();
    const susKoy = (sus: Sus, yeni: boolean) => {
      if (susEl.has(sus)) return;
      const el = document.createElement('div');
      el.className = 'tr-oge tr-sus tr-sus-' + sus + (yeni ? ' tr-sus-geldi' : '');
      const u = albumCizim('sus-' + sus);
      if (u) el.innerHTML = '<img src="' + u + '" alt="" draggable="false">'; else { el.classList.add('tr-cizimsiz'); el.dataset.ad = 'sus-' + sus; }
      el.dataset.sus = sus;
      dunya.append(yuzde(el, SUS_YERI[sus]));
      susEl.set(sus, el);
    };
    // Görülmüş süsler trende hazır; yeni dolan sayfanın süsü albüm görülünce gelir (çocuk albümde neden geldiğini duyar).
    for (const sus of trendekiSusler(albumD)) if (KOSELER.some((k) => albumD.sayfalar[k].sus === sus && !albumD.sayfalar[k].susYeni)) susKoy(sus, false);
    const kitap = document.createElement('button');
    kitap.type = 'button';
    kitap.className = 'tr-kitap' + (albumD.yeniToplam || KOSELER.some((k) => albumD.sayfalar[k].susYeni) ? ' yeni' : '');
    kitap.setAttribute('aria-label', 'Çıkartma albümü, ' + albumD.toplam + ' çıkartma');
    kitap.dataset.cikartma = String(albumD.toplam);
    const ku = albumCizim('album-kapak');
    if (ku) kitap.innerHTML = '<img src="' + ku + '" alt="" draggable="false">'; else { kitap.classList.add('tr-cizimsiz'); kitap.dataset.ad = 'album-kapak'; }
    dunya.append(yuzde(kitap, KITAP_YERI));
    kitap.addEventListener('click', () => {
      tepki('goster');
      albumAc(kok, {
        durum: albumD, adlar: a.adlar, soyle: (m) => a.soyle?.(m), kitap,
        kapandi: () => {
          try { localStorage.setItem(ALBUM_ANAHTARI(a.yol), JSON.stringify(albumGoruldu(albumD))); } catch { /* bir dahakine yinelenir */ }
          kitap.classList.remove('yeni');
          for (const k of KOSELER) if (albumD.sayfalar[k].tam) susKoy(albumD.sayfalar[k].sus, albumD.sayfalar[k].susYeni);
        },
      });
    });
  }

}

/**
 * Büyük fon (yönetici 25 Kasım: "hiçbir cihazda düz bant kalmasın; düğmeler istasyon çatısına binmesin"). Astra'nın
 * tren-fon-buyuk'u 2560×1536: alt ortadaki 2048×1152 bugünkü fonun aynısı, üstte 384 satır gökyüzü, yanlarda 256'şar sütun
 * çimen. Tren ekranında sahne (16:9) alta yaslanır; üstte kalan bant gökyüzü, yanlarda kalan bant çimen olur. Düğmeler
 * bantlara çıkar: iPad'de gökyüzüne, telefonda yan şeritlere (yan şerit yoksa 64 px açılır). Ekrandan çıkınca her şey geri.
 */
export function trenCevresiKur(kok: HTMLElement, dunya: HTMLElement) {
  const test = new URLSearchParams(location.search);
  // Canlı gökyüzü (yönetici 25 Kasım): Astra'nın gökyüzü boş büyük fonu ve ayrı bulut, uçurtma, kuş kareleri gelince onlar.
  const gokBos = gokBosMu();
  const buyuk = buyukFon();
  if (!buyuk && !test.has('test')) return;
  const cevre = document.createElement('div');
  cevre.className = 'tr-cevre' + (buyuk ? '' : ' tr-cizimsiz');
  document.body.prepend(cevre);
  if (gokBos) gokyuzuKur(cevre);
  document.body.classList.add('tr-ana');
  dunya.style.removeProperty('background-image');
  dunya.classList.add('tr-saydam');
  const olc = () => {
    const W = innerWidth, H = innerHeight, oran = W / H;
    // Telefon (geniş): altta üç küçük oyun için tam genişlikte şerit; iPad ve kare ekranlar: üstte gökyüzü bandı.
    const telefon = oran > 1.6 && H <= 500;
    const yanEn = !telefon && oran > 1.6 ? 64 : 0, ustEn = oran > 1.6 ? 0 : 64;
    const sw = Math.min(W - 2 * yanEn, ((H - ustEn) * 16) / 9), sh = (sw * 9) / 16;
    // Dikey fonda rayın alt hattı y=1050/1536. Vagonlar eski 16:9 koordinatlarını korur.
    const dik = dikHaritaAcik();
    const sx = (W - sw) / 2;
    const sy = dik ? H * (1050 / 1536) - sh * (545 / 941)
      : telefon ? 0 : TREN_YERI.oyunYeri ? (H - sh) / 2 : H - sh;
    Object.assign(kok.style, { position: 'fixed', left: sx + 'px', top: sy + 'px', width: sw + 'px' });
    kok.style.setProperty('--tr-ust', sy + 'px');
    kok.style.setProperty('--tr-yan', sx + 'px');
    kok.style.setProperty('--tr-alt', Math.max(0, H - (sy + sh)) + 'px');
    document.body.dataset.trYer = dik ? 'dik' : sy >= 60 ? 'ust' : telefon ? 'alt' : 'yan';
    // Büyük fon ölçeği daima .tr-dunya (sw / 2048) ile birebir aynı kalır; istasyonlar ve 2 sayısı platformundan kaymaz.
    const k = sw / 2048;
    const fon = buyukFon();
    if (fon) cevre.style.backgroundImage = 'url("' + fon + '")';
    Object.assign(cevre.style, dik ? { left: '0', top: '0', width: '100vw', height: '100dvh' } : {
      left: (sx - TREN_YERI.buyukFon.x * k) + 'px',
      top: (sy - TREN_YERI.buyukFon.y * k) + 'px',
      width: 2560 * k + 'px',
      height: 1536 * k + 'px',
    });
  };
  olc();
  addEventListener('resize', olc);
  const kapat = () => {
    removeEventListener('resize', olc);
    cevre.remove();
    gozcu.disconnect();
    // Dersten dönünce yeni tren sahnesi eskisi kapanmadan kurulur; onun düzenini silme (Anne Baba, ses düğmesinin üstüne biniyordu).
    if (document.querySelector('.tr-cevre')) return;
    document.body.classList.remove('tr-ana', 'tr-acilis', 'tr-acilis-yumusak');
    delete document.body.dataset.trYer;
    for (const p of ['position', 'left', 'top', 'width', '--tr-ust', '--tr-yan']) kok.style.removeProperty(p);
  };
  // Menüden çıkınca (oyuncak açılınca kök boşalır) eski hâline döner.
  const gozcu = new MutationObserver(() => { if (!dunya.isConnected) kapat(); });
  gozcu.observe(kok, { childList: true });
}

/**
 * Canlı gökyüzü (tren-fon-buyuk-gok üstünde; yerler 2560 × 1536 büyük fon pikseli). Bulutlar çok yavaş sağa kayar (35 sn'de
 * ekranı geçer, sonra soldan yeniden), uçurtma iki kareyle sallanır, ara sıra iki kuş kanat çırparak geçer. Buluta dokununca
 * "pof" diye küçülüp yeniden büyür. Düğmeler gökyüzünün iki yanında; uçurtma ortada, görünen yerde.
 */
function gokyuzuKur(cevre: HTMLElement) {
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yer = (el: HTMLElement, x: number, y: number, w: number, h: number) => Object.assign(el.style, { left: (x / 2560) * 100 + '%', top: (y / 1536) * 100 + '%', width: (w / 2560) * 100 + '%', height: (h / 1536) * 100 + '%' });
  const katman = document.createElement('div');
  katman.className = 'tr-gok';
  cevre.append(katman);
  // Bulutlar: üç boy, farklı yükseklik ve gecikme; her biri ekranı 30–40 sn'de geçer.
  [{ y: 70, w: 300, sure: 38, gecikme: -6 }, { y: 190, w: 220, sure: 32, gecikme: -20 }, { y: 120, w: 260, sure: 36, gecikme: -30 }].forEach((b, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'tr-bulut';
    el.setAttribute('aria-label', 'Bulut');
    el.innerHTML = '<img src="' + cizim('tren-bulut-' + i) + '" alt="" draggable="false">';
    yer(el, 0, b.y, b.w, b.w * 0.55);
    el.style.setProperty('--sure', b.sure + 's');
    el.style.animationDelay = b.gecikme + 's';
    el.addEventListener('click', () => { el.classList.remove('pof'); void el.offsetWidth; el.classList.add('pof'); });
    katman.append(el);
  });
  // Uçurtma: gökyüzünün ortasında (düğmelerden uzak), iki kare sallanır.
  const ucurtma = document.createElement('div');
  ucurtma.className = 'tr-oge tr-ucurtma';
  ucurtma.innerHTML = [0, 1].map((i) => '<img src="' + cizim('tren-ucurtma-' + i) + '" alt="" draggable="false"' + (i ? ' hidden' : '') + '>').join('');
  yer(ucurtma, 1640, 40, 200, 300);
  katman.append(ucurtma);
  // İki kuş: ara sıra (12–20 sn'de bir) sağdan sola geçer, kanat kareleri değişir.
  const kuslar = document.createElement('div');
  kuslar.className = 'tr-oge tr-kuslar';
  kuslar.innerHTML = [0, 1].map((k) => '<span class="tr-kus" style="--k:' + k + '">' + [0, 1].map((i) => '<img src="' + cizim('tren-kus-' + i) + '" alt="" draggable="false"' + (i ? ' hidden' : '') + '>').join('') + '</span>').join('');
  yer(kuslar, 0, 150, 2560, 140);
  katman.append(kuslar);
  if (az) return;
  let t = 0;
  const kare = window.setInterval(() => {
    if (!cevre.isConnected) { clearInterval(kare); return; }
    if (document.hidden) return;
    t++;
    const u = ucurtma.querySelectorAll('img'); u[0].hidden = t % 2 === 1; u[1].hidden = t % 2 === 0;
    kuslar.querySelectorAll('.tr-kus').forEach((k) => { const im = k.querySelectorAll('img'); im[0].hidden = t % 2 === 0; im[1].hidden = t % 2 === 1; });
  }, 220);
  const kusGecir = () => {
    if (!cevre.isConnected) return;
    kuslar.classList.remove('geciyor'); void kuslar.offsetWidth; kuslar.classList.add('geciyor');
    window.setTimeout(kusGecir, 12000 + Math.random() * 8000);
  };
  window.setTimeout(kusGecir, 2500);
}
