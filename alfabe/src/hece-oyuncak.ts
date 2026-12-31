// Hece Evleri, "Yutan Evler" (oyuncak treni). Obur evler trenin parçalarını yutmuş; çocuk harf küpünü eve yedirir,
// ev harfi kendi sesiyle birleştirip söyler ve o hecenin parçasını çıkarır. Aynı K küpü A evinde kalenin, E evinde kedinin
// önünü çıkarır. Yanlış yok: her evden bir şey çıkar, saçma trenle de gezilir.
// Tasarım: ekip/uygulama/siparis-3112/turkce-oyun/2-TASARIM.md. Kurallar: hece-oyuncak-secim.ts. Sahne 1672 × 941.
import { dokunDaveti } from '../../hazirlik/src/parlat';
import { efektCikisi, sesMotorunuAc } from '../../src/audio/motor';
import { bosBekleyici, hopla as yerindeHopla } from './bos-bekle';
import { An, azHareket, isikSac } from './canlanma';
import { sahneEfekti } from './canli-sahne';
import { dersKaydiniOku, dersKaydiniYaz } from './ders-kaydi';
import * as K from './hece-oyuncak-secim';
import { elGoster, elSakla, nokta } from './ipucu-eli';
import { dersSesSeviyesi, medyaSeviyesiniUygula, oyunSesi } from './oyun-sesi';
import { resimliSozcukler } from './sozcuk-kaynagi';
import { surukleBirak } from './surukle-birak';
import { kalemYollari } from './yollar';
import './hece-oyuncak.css';

type Oku = (id: string, sonra?: () => void) => void;
export type HeceOyuncakSecenegi = {
  /** 5-6 yaş mı (tamDers). */ zor: boolean;
  /** Doğrudan bu bölümle başlar: sıra numarası, oyuncak adı ya da 'sokak'. Yoksa kayıttan sürer. */ bolum?: number | string;
  /** Kilit sorgusu; kimlik 'alfabe/hece-evleri-k' gibidir (erisim.ts → kilitli). */ kilitli?: (kimlik: string) => boolean;
  /** Kilitli trene ya da küpe basılınca (kilit.ts → erisimVarMi). */ kilideBasildi?: (kimlik: string) => void;
  /** Eski kaydın biten listesi; verilmezse kayıttan okunur. */ biten?: readonly string[];
};

const cizimler = import.meta.glob<string>([
  '../../assets/alfabe/hece-oyuncak/*.webp', '../../assets/alfabe/hece-evleri/{ev,kapi}-*.webp', '../../assets/alfabe/obur/goz-bebegi.webp',
  '../../assets/matematik/dolmus/{ip,teker,fon-2}.webp', 
  '../../assets/meyveler/{kiraz,limon}.webp', '../../assets/alfabe/obur-kartlar/lale.webp', '../../assets/alfabe/kelime/{lolipop,gitar,masa,robot,nota}.webp',
  '../../assets/alfabe/oda/{davul,vazo,fener}.webp', '../../assets/alfabe/{21,29}.webp', '../../assets/alfabe/surpriz/boya-paleti.webp',
  '../../assets/alfabe/resimde-bul-3/ortak/golge.webp', '../../assets/deney/pano/su-fiskirma.webp', '../../assets/ortak/dugme/{yeniden-dinle,kilit}.webp',
], { eager: true, query: '?url', import: 'default' });
const R = (yol: string) => cizimler['../../assets/' + yol + '.webp'];
const sesler = import.meta.glob<string>([
  '../../assets/doktor/zipzip-diz/ses/z1-kikir.mp3', '../../assets/doktor/vaka/ses/e-hihi.mp3', '../../assets/doktor/klinik/ses/kl-hik.mp3',
  '../../assets/ingilizce/ses/efekt/{cat,sheep,boat,camel,mouse,whale}.mp3',
], { eager: true, query: '?url', import: 'default' });

const gerekli = () => [...K.YENI_CIZIMLER, ...K.HAZIR_CIZIMLER, ...K.sahneCizimleri(K.UNLULER),
  ...Object.values(K.NESNELER).map(n => n[1]), 'deney/pano/su-fiskirma'];
export const heceOyuncakHazir = (): boolean => gerekli().every(y => !!R(y));

const G = 1672, TABAN = 552, RAY = 914;
const u = (n: number) => (n / G * 100).toFixed(3) + 'cqi';
/** Oyuncağın sahnedeki boyu (tuval yüksekliği), çizim boyu ve gövde tabanının tuvaldeki payı. Yarımlar ortak ölçekte kesildi. */
const BOY: Record<K.OyuncakId, { boy: number; asil: number; taban: number; en: Partial<Record<K.Vagon, number>> }> = {
  kale: { boy: 300, asil: 760, taban: 1, en: { on: 558, arka: 557 } }, kedi: { boy: 300, asil: 640, taban: 1, en: { on: 579, arka: 570 } },
  kuzu: { boy: 292, asil: 640, taban: 1, en: { on: 561, arka: 561 } }, gemi: { boy: 262, asil: 560, taban: 1, en: { on: 620, arka: 613 } },
  deve: { boy: 270, asil: 700, taban: .985, en: { on: 752, arka: 578 } }, fare: { boy: 306, asil: 640, taban: .861, en: { on: 611, arka: 602 } },
  balina: { boy: 326, asil: 600, taban: .894, en: { on: 450, orta: 444, arka: 507 } },
};
const VG = 300, ARALIK = 287, KUP = 150;
/** Zıpzıp'ın iki pozu aynı ölçekte çizildi. x, y: çizimdeki oturma noktası; iki poz da bu noktadan vagonun üstüne oturur, bacaklar yandan sarkar. */
const ZIP = { dur: { ad: 'alfabe/hece-oyuncak/zipzip-biner', en: 554, x: 250, y: 652 }, gul: { ad: 'alfabe/hece-oyuncak/zipzip-biner-guler', en: 707, x: 342, y: 690 } };
const ZIP_OLCEK = .43;
/** Balinanın kuyruğu kesik yerinde gövdeden alçak çizilmiş: büyütülür, sırt çizgisi kesintisiz sürer. */
const EK_OLCEK: Readonly<Record<string, readonly [olcek: number, taban: number]>> = { 'balina-arka': [1.24, .882] };
const ekOlcek = (p: K.Parca) => EK_OLCEK[p.oyuncak + '-' + p.vagon];
/** Oyuncağın kesik kenarındaki siyah hattın kalınlığı (çizim pikseli): birleşince iki yarıda da kırpılır, arada çizgi kalmaz. */
const KESIK: Record<K.OyuncakId, number> = { kale: 23, kedi: 20, kuzu: 24, gemi: 25, deve: 21, fare: 23, balina: 23 };

/** Kalem yolunun soldan sağa kapladığı yer (dar harflerde): hecede harfler eşit aralıkla dursun. */
const DAR: Record<string, readonly [number, number]> = { l: [43, 57], i: [43, 57], t: [24, 70], r: [31, 72], f: [22, 71], j: [31, 62] };
/** Harflerin kalınlığıyla birlikte üst ve alt sınırı. */
const harfUst = (h: string) => 'bdfhklt'.includes(h) ? 10 : 'ijöü'.includes(h) ? 24 : 40, harfAlt = (h: string) => 'gjpyşç'.includes(h) ? 138 : 110;
/** Dikey pencere [üst, alt]: yazı tam bu aralığı doldurur; levhada ve vagonda taşmaz. */
type Pencere = readonly [number, number];
function harfSvg(yazi: string, sinif: string, p: Pencere = [0, 128]) {
  let x = 0; const yer = [...yazi].map(h => { const [a, b] = yazi.length < 2 ? [0, 100] : DAR[h] ?? [20, 80], k = x - a; x += b - a + 34; return k; }), en = yazi.length < 2 ? 100 : x - 34;
  return '<svg class="ho-harf ' + sinif + '" viewBox="0 ' + p[0] + ' ' + en + ' ' + (p[1] - p[0]) + '" aria-hidden="true">' + ['ho-kenar', 'ho-murekkep'].map(k =>
    [...yazi].map((h, i) => '<g transform="translate(' + yer[i] + ' 0)">' + (kalemYollari(h) ?? []).map(d => '<path class="' + k + '" d="' + d + '"/>').join('') + '</g>').join('')).join('') + '</svg>';
}
const resim = (src: string, sinif: string) => '<img class="' + sinif + '" src="' + src + '" alt="" draggable="false">';

/** Yumuşak "tok": kapıya vurma (hece-evleri.ts'teki ses). */
function tokTok() {
  const ctx = sesMotorunuAc(), cikis = efektCikisi();
  if (!ctx || !cikis) return;
  for (const [f, son, sure, siddet, tip] of [[230, 92, .1, .34, 'triangle'], [1250, 700, .018, .05, 'square']] as const) {
    const ton = ctx.createOscillator(), g = ctx.createGain(), b = ctx.currentTime;
    ton.type = tip; ton.frequency.setValueAtTime(f, b); ton.frequency.exponentialRampToValueAtTime(son, b + sure);
    g.gain.setValueAtTime(.0001, b); g.gain.exponentialRampToValueAtTime(siddet, b + .004); g.gain.exponentialRampToValueAtTime(.0001, b + sure);
    ton.connect(g).connect(cikis); ton.onended = () => { ton.disconnect(); g.disconnect(); }; ton.start(b); ton.stop(b + sure + .01);
  }
}

/** Resmin dolu bölgesi (0–1): nesneler boşluklarıyla değil ayaklarıyla vagona otursun. */
type Dolu = { l: number; t: number; r: number; b: number; oran: number };
const dolular = new Map<string, Promise<Dolu>>();
function doluBolge(src: string): Promise<Dolu> {
  let is = dolular.get(src);
  if (!is) {
    is = (async () => {
      const r = new Image(); r.src = src;
      await r.decode().catch(() => {});
      const oran = r.naturalWidth / r.naturalHeight || 1, tam: Dolu = { l: 0, t: 0, r: 1, b: 1, oran };
      try {
        const n = 100, c = document.createElement('canvas'); c.width = c.height = n;
        const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(r, 0, 0, n, n);
        const d = x.getImageData(0, 0, n, n).data; let l = n, t = n, s = -1, a = -1;
        for (let i = 0; i < n * n; i++) if (d[i * 4 + 3] > 60) { const px = i % n, py = i / n | 0; l = Math.min(l, px); s = Math.max(s, px); t = Math.min(t, py); a = Math.max(a, py); }
        return s < 0 ? tam : { l: l / n, t: t / n, r: (s + 1) / n, b: (a + 1) / n, oran };
      } catch { return tam; }
    })();
    dolular.set(src, is);
  }
  return is;
}

type YerAdi = K.Vagon | 'zip' | 'konuk';
type Kup = { harf: string; bilgi?: K.Kup; konuk?: boolean; el: HTMLButtonElement; vagon: YerAdi | null; ev: { x: number; y: number } | null };
/** Vagondaki yük: çıkan şey, onu çıkaran küp ve sahnedeki resmi. */
type Yuk = { cikan: K.Cikan; kup?: Kup; el: HTMLElement; en: number; parca?: K.Parca };
type Vagon = { ad: YerAdi; el: HTMLElement; yukEl: HTMLElement; yazi: HTMLElement; tekerler: HTMLElement[]; x: number; ev: number; yuk?: Yuk };
type Ev = { unlu: string; el: HTMLButtonElement; cerceve: HTMLElement; kapi: HTMLImageElement; agiz: HTMLElement; x: number; en: number; kapiHali: string; kapiHedef: string; kapiNo: number };
type Is = { tur: K.CikarmaIsi['is']; ev: Ev; dokunus: number; yol: number; gorunen?: Ev; bitir: () => void; uzat: () => void; dokun: (e: Ev) => void };

const ESKI_KAYIT = 'minkino-hece-evleri-v1';
type EskiKayit = { biten: string[]; son: string; tanitildi: boolean };
function eskiKaydiOku(): EskiKayit {
  let h: Partial<Record<keyof EskiKayit, unknown>> | null = null;
  try { h = JSON.parse(dersKaydiniOku(ESKI_KAYIT) || 'null'); } catch { /* okunamayan kayıtta baştan */ }
  const b = h && Array.isArray(h.biten) ? h.biten as unknown[] : [];
  return { biten: K.UNSUZLER.filter(x => b.includes(x)), son: typeof h?.son === 'string' && K.UNSUZLER.includes(h.son) ? h.son : K.UNSUZLER[0], tanitildi: h?.tanitildi === true };
}

export function heceOyuncakKur(alan: HTMLElement, oku: Oku, secenek: HeceOyuncakSecenegi): () => void {
  const an = new An(), seviye: K.Seviye = secenek.zor ? 'zor' : 'kolay', az = azHareket();
  const eski = eskiKaydiOku();
  if (secenek.biten) eski.biten = K.UNSUZLER.filter(x => eski.biten.includes(x) || secenek.biten!.includes(x));
  let kayit = K.kaydiCoz(dersKaydiniOku(K.KAYIT_ANAHTARI));
  const acik: K.HarfAcikMi = h => K.harfAcikMi(secenek.kilitli ?? (() => false), eski)(h);
  function sakla() {
    dersKaydiniYaz(K.KAYIT_ANAHTARI, JSON.stringify(kayit));
    eski.biten = K.bitenHarfler(eski.biten, kayit); dersKaydiniYaz(ESKI_KAYIT, JSON.stringify(eski));
  }
  const sozcukler = resimliSozcukler(secenek.zor ? '5+' : '4');

  const kok = document.createElement('section');
  kok.className = 'ho-oyun'; kok.setAttribute('aria-label', 'Hece Evleri');
  const fon = R('matematik/dolmus/fon-2');
  kok.innerHTML = '<div class="ho-sahne" data-evre="kur">' + resim(fon, 'ho-fon ho-zemin') + resim(fon, 'ho-fon') +
    '<button type="button" class="ho-dinle at-ses" aria-label="Yeniden dinle">' + resim(R('ortak/dugme/yeniden-dinle'), '') + '</button><p class="ho-durum" role="status"></p></div>';
  alan.replaceChildren(kok);
  const sahne = kok.querySelector<HTMLElement>('.ho-sahne')!, dinle = kok.querySelector<HTMLButtonElement>('.ho-dinle')!, durum = kok.querySelector<HTMLElement>('.ho-durum')!;

  // ---- Zaman: ekran kapanınca ya da sahne değişince eski akışlar olduğu yerde kalır.
  let kapali = false, akis = 0;
  const evre = (e: string) => {
    // Davet hattı eski adımdan kalmasın: birleşen oyuncağın yarısı okunurken parlamaz.
    if (sahne.dataset.evre !== e) sahne.querySelectorAll('.hat-parla').forEach(x => x.classList.remove('hat-parla'));
    sahne.dataset.evre = e; bosta.sifirla(); if (e !== 'yiyor' && e !== 'kur' && e !== 'gidiyor') bosta.kur(); };
  const evrede = (...e: string[]) => !kapali && e.includes(sahne.dataset.evre!);
  const serbest = () => evrede('sec', 'tak');
  const bekle = (ms: number) => new Promise<void>(c => { const n = akis; an.sonra(ms, () => { if (!kapali && n === akis) c(); }); });
  const yumusak = (t: number) => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, disari = (t: number) => 1 - (1 - t) ** 3;
  function surede(ms: number, is: (t: number) => void, egri = yumusak): Promise<void> {
    const n = akis;
    return new Promise(c => {
      if (az || ms <= 0) { is(1); an.sonra(20, () => { if (!kapali && n === akis) c(); }); return; }
      const t0 = performance.now();
      const adim = () => { if (kapali || n !== akis) return; const t = Math.min(1, (performance.now() - t0) / ms); is(egri(t)); if (t < 1) requestAnimationFrame(adim); else c(); };
      adim();
      // Arka plandaki sekmede kare gelmez: süre dolunca yine biter.
      an.sonra(ms + 400, () => { if (!kapali && n === akis) { is(1); c(); } });
    });
  }
  const oynat = (e: Element, k: Keyframe[], ms: number, ek: KeyframeAnimationOptions = {}) => az ? undefined : an.hareket(e, k, { duration: ms, easing: 'ease-in-out', ...ek });

  // ---- Sesler: aynı anda bir söz ya da bir uzun kayıt. Yenisi gelince eskisi susar.
  let sozSirasi = 0, sozBirak = () => {}, calan: HTMLAudioElement | undefined, sonSoz: string[] = [];
  function soyle(ids: readonly string[], hatirla = true): Promise<void> {
    const n = ++sozSirasi; calan?.pause(); calan = undefined; sozBirak(); // kesilen sözü bekleyen akış takılmaz
    if (hatirla && ids.length) sonSoz = [...ids];
    return new Promise(c => {
      sozBirak = c;
      const sirada = (i: number) => {
        if (kapali) return;
        if (n !== sozSirasi || i >= ids.length) { c(); return; }
        let gecti = false; const sonra = () => { if (!gecti) { gecti = true; sirada(i + 1); } };
        oku(ids[i], sonra); an.sonra(9000, sonra);
      };
      sirada(0);
    });
  }
  function calDosya(yol: string, enCok = 2600): Promise<void> {
    const adres = sesler['../../assets/' + yol + '.mp3'], duzey = dersSesSeviyesi('efekt');
    calan?.pause(); calan = undefined;
    if (!adres || !duzey) return Promise.resolve();
    const a = new Audio(adres); calan = a; medyaSeviyesiniUygula(a, duzey * .8);
    return new Promise(c => { a.onended = a.onerror = () => c(); void a.play().catch(() => c()); an.sonra(enCok, () => { if (calan === a) { a.pause(); calan = undefined; } c(); }); });
  }
  const efekt = (yol: string, kisik = 1) => { if (yol === 'tokTok') tokTok(); else sahneEfekti(yol.split('/').pop()!, kisik); };
  const E = K.EFEKT;

  // ---- Sahne durumu
  let bolum: K.Bolum | undefined, sokak = false, olcek = 1, evler: Ev[] = [], vagonlar: Vagon[] = [], kupler: Kup[] = [], secili: Kup | undefined;
  let asama = 0, yanlis = 0, hoparlorBasis = 0, tur = 0, bitenSayisi = 0, sonKonuk: string | undefined, sonOynanan: string | undefined, istek: readonly [K.Parca, K.Parca] | undefined;
  let cikti = new Set<K.Vagon>(), is: Is | undefined, trenler: HTMLButtonElement[] = [], zip: HTMLButtonElement | undefined;
  const vagon = (ad: YerAdi) => vagonlar.find(v => v.ad === ad)!;
  const oyuncakVagonlari = () => vagonlar.filter(v => v.ad !== 'zip' && v.ad !== 'konuk');
  const evBul = (unlu: string) => evler.find(e => e.unlu === unlu)!;
  const P = () => ARALIK * olcek;

  const golge = (en: number, sinif = '') => '<img class="ho-golge ' + sinif + '" style="width:' + u(en) + ';height:' + u(en * .11) + '" src="' + R('alfabe/resimde-bul-3/ortak/golge') + '" alt="" draggable="false">';

  // ---- Evler
  function evKur(unlu: string, x: number, en: number): Ev {
    const n = K.evNo(unlu), b = document.createElement('button');
    b.type = 'button'; b.className = 'ho-ev'; b.dataset.unlu = unlu; b.setAttribute('aria-label', unlu.toLocaleUpperCase('tr') + ' evi');
    b.innerHTML = golge(en * .95) + '<span class="ho-nefes"><span class="ho-cerceve">' + resim(R('alfabe/hece-evleri/ev-' + n), 'ho-govde') + '<span class="ho-agiz"></span>' +
      resim(R('alfabe/hece-evleri/kapi-' + n), 'ho-kapi') + harfSvg(unlu, 'ho-levha', [harfUst(unlu) - 2, harfAlt(unlu)]) +
      ['22.6%', '77%'].map(l => '<span class="ho-goz" style="left:' + l + '">' + resim(R('alfabe/obur/goz-bebegi'), '') + '</span>').join('') + '</span></span>';
    b.style.width = u(en); b.style.left = u(x); b.style.top = u(TABAN);
    const e: Ev = { unlu, el: b, cerceve: b.querySelector('.ho-cerceve')!, kapi: b.querySelector('.ho-kapi')!, agiz: b.querySelector('.ho-agiz')!, x, en, kapiHali: '', kapiHedef: '', kapiNo: 0 };
    b.querySelector<HTMLElement>('.ho-nefes')!.style.animationDelay = -Math.random() * 3 + 's';
    b.onclick = () => evDokun(e); isDinle(e); sahne.append(b); return e;
  }
  function kapiyi(e: Ev, hal: '' | 'yari' | 'acik', ara = false) {
    if (!ara) { e.kapiNo++; e.kapiHedef = hal === 'yari' ? 'acik' : hal; }
    if (e.kapiHali === hal) return; e.kapiHali = hal; e.kapi.src = R('alfabe/hece-evleri/kapi-' + K.evNo(e.unlu) + (hal && '-' + hal));
  }
  /** Yarı açık kareden geçer; hızlı aç-kapada son istek geçerlidir, kapı açık kalmaz. */
  function kapiCevir(e: Ev, hal: '' | 'acik') {
    if (e.kapiHedef === hal) return; e.kapiHedef = hal; const n = ++e.kapiNo; kapiyi(e, 'yari', true); an.sonra(70, () => { if (n === e.kapiNo) kapiyi(e, hal, true); });
  }
  const kapiAc = (e: Ev) => kapiCevir(e, 'acik'), kapiKapat = (e: Ev) => kapiCevir(e, '');
  const agizY = (e: Ev) => TABAN - e.en * 1.25 * .2;
  const sis = (e: Ev, var_: boolean) => e.el.classList.toggle('ho-sis', var_);
  const govdeOynat = (e: Ev, k: string[], ms: number, ek?: KeyframeAnimationOptions) => oynat(e.cerceve, k.map(t => ({ transform: t })), ms, ek);
  /** Ağızda duran parça: `cik` 0 içeride, 1 tamamen dışarıda. */
  function agzaKoy(e: Ev, src: string, cik: number) {
    let r = e.agiz.querySelector('img');
    if (!r) { r = document.createElement('img'); r.alt = ''; r.draggable = false; e.agiz.append(r); }
    if (r.getAttribute('src') !== src) r.src = src;
    r.style.setProperty('--cik', String(cik)); return r;
  }
  const agziBosalt = (e: Ev) => e.agiz.replaceChildren();
  function goz(bak: (e: Ev) => { x: number; y: number }) {
    for (const e of evler) {
      const h = bak(e), dx = h.x - e.x, dy = h.y - (TABAN - e.en * .4), b = Math.hypot(dx, dy) || 1, s = Math.min(1, b / 160);
      e.el.style.setProperty('--gx', (dx / b * s).toFixed(2)); e.el.style.setProperty('--gy', (dy / b * s).toFixed(2));
    }
  }
  const sahneyeGore = (x: number, y: number) => { const r = sahne.getBoundingClientRect(); return { x: (x - r.left) / r.width * G, y: (y - r.top) / r.width * G }; };
  const ortasi = (e: Element) => { const r = e.getBoundingClientRect(); return sahneyeGore(r.left + r.width / 2, r.top + r.height / 2); };
  const kirp = (e: Ev) => e.el.querySelectorAll('.ho-goz').forEach(g => oynat(g, [{ transform: 'translate(-50%,-50%) scaleY(1)' }, { transform: 'translate(-50%,-50%) scaleY(.08)', offset: .5 }, { transform: 'translate(-50%,-50%) scaleY(1)' }], 190));
  function gozDonsun(e: Ev) {
    e.el.querySelectorAll('.ho-goz img').forEach(g => oynat(g, Array.from({ length: 13 }, (_, i) => ({ translate: Math.sin(i * Math.PI / 3) * 27 + '% ' + -Math.cos(i * Math.PI / 3) * 27 + '%' })), 1000, { easing: 'linear' }));
  }
  function evDokun(e: Ev) {
    if (is || !evrede('sec', 'tak', 'sur')) return;
    if (serbest() && secili) { const k = secili; void yedir(k, e); return; }
    kirp(e); govdeOynat(e, ['none', 'scale(1.05,.94)', 'scale(.97,1.05)', 'none'], 340);
    void soyle([K.EV_SESI[e.unlu]], false); if (serbest()) kupler.filter(k => k.vagon || k.ev).slice(0, 1).forEach(k => yerindeHopla(k.el));
    bosta.kur();
  }

  // ---- Vagonlar
  function vagonKur(ad: YerAdi, x: number, kap: HTMLElement = sahne): Vagon {
    const d = document.createElement('div'), en = VG * olcek;
    d.className = 'ho-vagon'; d.dataset.vagon = ad; d.style.width = u(en); d.style.top = u(RAY);
    d.innerHTML = golge(en * .92, 'ho-vagon-golge') + (ad === 'on' && kap === sahne ? '<button type="button" class="ho-ip" aria-label="İpi çek" disabled>' + resim(R('matematik/dolmus/ip'), '') + '</button>' : '') +
      resim(R('alfabe/hece-oyuncak/vagon'), 'ho-kasa') + ['26.8%', '73.1%'].map(l => '<span class="ho-teker" style="left:' + l + '">' + resim(R('matematik/dolmus/teker'), '') + '</span>').join('') +
      '<span class="ho-yuk"></span><span class="ho-yazi"></span>';
    kap.append(d);
    const v: Vagon = { ad, el: d, yukEl: d.querySelector('.ho-yuk')!, yazi: d.querySelector('.ho-yazi')!, tekerler: [...d.querySelectorAll<HTMLElement>('.ho-teker img')], x, ev: x };
    yurut(v, x); return v;
  }
  function yurut(v: Vagon, x: number) {
    v.x = x; v.el.style.left = u(x);
    const aci = x / (VG * olcek * .062) * 180 / Math.PI; v.tekerler.forEach(t => { t.style.transform = 'rotate(' + aci.toFixed(1) + 'deg)'; });
  }
  const treniKay = (liste: Vagon[], hedef: (v: Vagon) => number, ms: number, egri = yumusak) => {
    const bas = liste.map(v => v.x), son = liste.map(hedef); return surede(ms, t => liste.forEach((v, i) => yurut(v, bas[i] + (son[i] - bas[i]) * t)), egri);
  };
  const yaylan = (v: Vagon) => oynat(v.yukEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.1,.86)', offset: .25 }, { transform: 'scale(.95,1.07)', offset: .55 }, { transform: 'scale(1)' }], 420);
  const zemindeKi = () => RAY - VG * olcek * 220 / 909;

  type Olcu = { src: string; en: number; boy: number; alt: number; sol: number };
  /** Yükün sahnedeki ölçüsü. `alt`: vagonun üstünden aşağı taşan pay (farenin kuyruğu, resmin alt boşluğu); `sol`: orta düzeltmesi. */
  async function olcu(c: K.Cikan, gorsel?: string): Promise<Olcu> {
    if (c.tur === 'parca') {
      const b = BOY[c.parca.oyuncak], ek = ekOlcek(c.parca), boy = b.boy * olcek * (ek?.[0] ?? 1);
      return { src: R(c.parca.cizim), en: boy * b.en[c.parca.vagon]! / b.asil, boy, alt: boy * (1 - (ek?.[1] ?? b.taban)), sol: 0 };
    }
    const src = gorsel ?? (c.tur === 'nesne' ? R(c.cizim) : ''), d = await doluBolge(src);
    const enOrani = (d.r - d.l) * d.oran, boyOrani = d.b - d.t, boy = Math.min(215 / boyOrani, 225 / enOrani) * olcek;
    return { src, boy, en: boy * d.oran, alt: boy * (1 - d.b), sol: boy * d.oran * (.5 - (d.l + d.r) / 2) };
  }
  function yukKoy(v: Vagon, c: K.Cikan, o: Olcu, kup?: Kup) {
    const parca = c.tur === 'parca' ? c.parca : undefined, yerinde = !sokak && !!parca && parca.oyuncak === bolum?.id && parca.vagon === v.ad;
    const el = document.createElement(yerinde || !kup ? 'span' : 'button');
    el.className = 'ho-yuk-resim'; el.innerHTML = resim(o.src, '');
    Object.assign(el.style, { width: u(o.en), height: u(o.boy), bottom: u(-o.alt - 3 * olcek), marginLeft: u(-o.en / 2 + o.sol) });
    v.yuk = { cikan: c, kup, el, en: o.en, parca }; v.yukEl.append(el);
    heceleriYaz();
    if (el instanceof HTMLButtonElement) {
      el.type = 'button'; el.setAttribute('aria-label', 'Eve geri ver');
      surukleBirak(el, () => serbest() ? evler.map(e => e.el) : [], () => { void geriVer(v); });
      el.onclick = () => { if (serbest()) void geriVer(v); };
    }
    // Ayrı okunan çiftte nesnenin hecesi yazılmaz.
    const d = oyuncakVagonlari(); d.forEach((x, i) => { const s = d[i - 1]; x.yazi.classList.toggle('ho-yok', !!s?.yuk && !!x.yuk && K.AYRI_OKUNAN.has(s.yuk.cikan.hece + x.yuk.cikan.hece)); });
  }
  function yukKaldir(v: Vagon) { v.yuk?.el.remove(); v.yuk = undefined; v.yazi.innerHTML = ''; v.yazi.classList.remove('ho-yok'); heceleriYaz(); }
  /** Vagon gövdesindeki heceler: bütün tren aynı boyda ve aynı satırda; kuyruklu harf (g) varsa hepsi birlikte küçülür. */
  function heceleriYaz() {
    const l = oyuncakVagonlari().filter(v => v.yuk), h = l.map(v => v.yuk!.cikan.hece).join(''), p: Pencere = [Math.min(...[...h].map(harfUst)), Math.max(...[...h].map(harfAlt))];
    l.forEach(v => { v.yazi.innerHTML = harfSvg(v.yuk!.cikan.hece, 'ho-hece', p); });
  }
  /** Kesik yüzler yan yanaysa iki yarı kancanın ortasında birleşir. */
  function yarilariBirlestir(liste: Vagon[], var_: boolean) {
    liste.forEach((v, i) => {
      const p = v.yuk?.parca; if (!p) return;
      const sagV = liste[i + 1]?.yuk, solV = liste[i - 1]?.yuk, sag = sagV?.parca, sol = solV?.parca;
      const sagBir = var_ && !!sag && p.vagon !== 'arka' && sag.vagon !== 'on', solBir = var_ && !!sol && p.vagon !== 'on' && sol.vagon !== 'arka';
      const hat = (q: K.Parca) => KESIK[q.oyuncak] * BOY[q.oyuncak].boy / BOY[q.oyuncak].asil * olcek * (ekOlcek(q)?.[0] ?? 1), h = hat(p), en = v.yuk!.en;
      // Aynı oyuncakta kesik hattı iki yarıdan da kırpılır; melezde boylar tutmadığı için hat kalır, iki hat tek hat gibi üst üste biner.
      const ayniSag = sagBir && sag!.oyuncak === p.oyuncak, ayniSol = solBir && sol!.oyuncak === p.oyuncak;
      const ic = (komsu: Yuk, ayni: boolean) => (komsu.parca!.vagon === 'orta' ? P() - komsu.en / 2 + (ayni ? hat(komsu.parca!) : 0) : P() / 2) - en / 2 + (ayni ? h + 1.6 : h * .45);
      const kay = p.vagon === 'orta' ? 0 : sagBir ? ic(sagV!, ayniSag) : solBir ? -ic(solV!, ayniSol) : 0;
      const st = v.yuk!.el.style; st.setProperty('--kay', u(kay)); st.setProperty('--kr', u(ayniSag ? h : -60)); st.setProperty('--kl', u(ayniSol ? h : -60));
    });
  }

  /** Sahnenin üstünde uçan resim; x, y orta noktadır. */
  async function ucur(src: string, en: number, boy: number, a: { x: number; y: number; s: number }, b: { x: number; y: number; s: number }, ms: number, tepe: number, donus: number, harf = '') {
    const r = an.ekle(sahne, document.createElement('span')); r.className = 'ho-ucan'; r.innerHTML = resim(src, '') + harf;
    Object.assign(r.style, { width: u(en), height: u(boy) });
    await surede(ms, t => {
      const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * tepe, s = a.s + (b.s - a.s) * t;
      r.style.left = u(x); r.style.top = u(y); r.style.transform = 'translate(-50%,-50%) rotate(' + donus * t + 'deg) scale(' + s + ')';
    }, t => t);
    return () => an.kaldir(r);
  }
  const vagonUstu = (v: Vagon, o: Olcu) => ({ x: v.x + o.sol, y: zemindeKi() + o.alt - o.boy / 2, s: 1 });
  const agizdaki = (e: Ev, en: number) => ({ x: e.x, y: agizY(e), s: e.en * .24 / en });

  // ---- Zıpzıp
  const zipOlcek = () => olcek < 1 ? .92 : 1;
  function zipKur(kap: HTMLElement) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ho-zip'; b.setAttribute('aria-label', 'Zıpzıp'); b.innerHTML = '<span class="ho-nefes">' + resim(R(ZIP.dur.ad), '') + '</span>';
b.style.height = u(ZIP.dur.y * ZIP_OLCEK * zipOlcek()); b.style.width = u(330 * ZIP_OLCEK * zipOlcek()); kap.append(b); zip = b; zipPoz('dur');
    b.onclick = () => { if (evrede('kur', 'gidiyor')) return; zipla(); efekt(E.hop, .5); };
  }
  let zipSaat = 0;
  function zipPoz(ad: 'dur' | 'gul') {
    const r = zip?.querySelector('img'), z = ZIP[ad], o = ZIP_OLCEK * zipOlcek(); if (!r) return;
    r.src = R(z.ad); Object.assign(r.style, { width: u(z.en * o), left: '50%', top: '100%', marginLeft: u(-z.x * o), marginTop: u(-z.y * o), transformOrigin: z.x / z.en * 100 + '% ' + (ad === 'dur' ? z.y / 800 : z.y / 850) * 100 + '%' });
  }
  function zipGulsun(ms: number) { if (!zip) return; zipPoz('gul'); const n = ++zipSaat; an.sonra(ms, () => { if (n === zipSaat) zipPoz('dur'); }); }
  const zipla = () => { if (zip) oynat(zip.firstElementChild!.firstElementChild!, [{ transform: 'none' }, { transform: 'scale(1.06,.92)', offset: .18 }, { transform: 'translateY(-13%) scale(.97,1.04)', offset: .48 }, { transform: 'scale(1.05,.94)', offset: .78 }, { transform: 'none' }], 520); };

  // ---- Küpler
  function kupKur(harf: string, ek: Partial<Kup>, kilitliMi = false): Kup {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ho-kup'; b.style.width = u(KUP * (olcek < 1 ? .93 : 1));
    const k: Kup = { harf, el: b, vagon: null, ev: null, ...ek };
    kupYaz(k); if (kilitliMi) { b.classList.add('ho-kilitli'); b.insertAdjacentHTML('beforeend', resim(R('ortak/dugme/kilit'), 'ho-kilit')); }
    if (kilitliMi) { b.setAttribute('aria-label', harf + ' küpü, kilitli'); b.onclick = () => { if (serbest()) { oynat(b, [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '5deg' }, { rotate: '0deg' }], 320); secenek.kilideBasildi?.(K.harfKilidi(harf)); kilitleriYenile(); } }; return k; }
    b.onclick = () => kupDokun(k);
    surukleBirak(b, () => serbest() ? [...evler.map(e => e.el), ...konabilir(k).map(v => v.el)] : [], () => {
      const o = ortasi(b), v = konabilir(k).find(w => Math.abs(w.x - o.x) < P() / 2 && o.y > TABAN + 40);
      if (v) { vagonaKoy(k, v); return; }
      const e = [...evler].sort((x, y) => Math.abs(x.x - o.x) - Math.abs(y.x - o.x))[0]; void yedir(k, e);
    });
    b.addEventListener('pointermove', () => {
      if (!serbest() || !b.classList.contains('suruklenen')) return;
      bosta.dur(); const o = ortasi(b); goz(() => o);
      const e = o.y < TABAN + 90 ? evler.find(x => Math.abs(x.x - o.x) < x.en * .55) : undefined;
      for (const x of evler) if (x !== e && x.el.classList.contains('ho-aday')) { x.el.classList.remove('ho-aday'); if (!x.agiz.firstChild) kapiKapat(x); }
      if (e && !e.el.classList.contains('ho-aday')) { e.el.classList.add('ho-aday'); kapiAc(e); void soyle([K.EV_SESI[e.unlu]], false); }
    });
    for (const o of ['pointerup', 'pointercancel']) b.addEventListener(o, () => { an.sonra(30, () => { if (serbest()) { adaylariBirak(); bosta.kur(); } }); });
    return k;
  }
  const adaylariBirak = () => evler.forEach(e => { if (e.el.classList.contains('ho-aday')) { e.el.classList.remove('ho-aday'); if (!e.agiz.firstChild) kapiKapat(e); } });
  function kupYaz(k: Kup) { k.el.dataset.harf = k.harf; k.el.setAttribute('aria-label', k.harf + ' küpü'); k.el.innerHTML = resim(R('alfabe/hece-oyuncak/kup'), '') + harfSvg(k.harf, 'ho-kup-harf'); }
  /** Yerdeki küpün konabileceği vagonlar: yerine oturmuş doğru parça dışındakiler. */
  const konabilir = (k: Kup) => k.vagon || !k.bilgi || k.bilgi.yer ? [] : k.bilgi.konur.map(vagon).filter(v => !v.yuk || v.yuk.el instanceof HTMLButtonElement);
  function kupuYerlestir(k: Kup, duserek = false) {
    k.el.classList.remove('ho-yerde'); k.el.style.left = k.el.style.top = '';
    if (k.vagon) vagon(k.vagon).yukEl.append(k.el);
    else if (k.ev) { k.el.classList.add('ho-yerde'); if (!k.el.querySelector('.ho-golge')) k.el.insertAdjacentHTML('beforeend', golge(KUP * 1.12)); k.el.style.left = u(k.ev.x); k.el.style.top = u(k.ev.y); sahne.append(k.el); }
    if (duserek) { oynat(k.el, [{ translate: '0 -230%', opacity: 0 }, { translate: '0 0', opacity: 1, offset: .55, easing: 'ease-out' }, { translate: '0 -16%', offset: .75 }, { translate: '0 0' }], 560, { easing: 'ease-in' }); an.sonra(az ? 0 : 300, () => efekt(E.tik, .5)); }
  }
  function kupDokun(k: Kup) {
    if (!serbest()) return;
    if (sokak && !k.konuk && k.vagon) {
      const l = K.sokakKupleri(acik)[k.vagon as 'on' | 'arka'];
      if (l.length > 1) { k.harf = K.siradakiHarf(l, k.harf); oynat(k.el, [{ transform: 'scale(1)' }, { transform: 'scaleX(.05)', offset: .4 }, { transform: 'scale(1.08)', offset: .8 }, { transform: 'none' }], 300); an.sonra(az ? 0 : 120, () => kupYaz(k)); }
    }
    kupler.forEach(x => x.el.classList.toggle('ho-secili', x === k)); secili = k; efekt(E.tik, .6); yerindeHopla(k.el); goz(() => ortasi(k.el));
    if (bolum && seviye === 'kolay') { const p = aranan(k.harf); if (p) void soyle([K.parcaSesi(p)]); }
    bosta.kur();
  }
  function vagonaKoy(k: Kup, v: Vagon) {
    const eskiKup = kupler.find(x => x.vagon === v.ad);
    if (eskiKup) { eskiKup.vagon = null; kupuYerlestir(eskiKup, true); }
    if (v.yuk) { const y = v.yuk; yukKaldir(v); if (y.kup) { y.kup.vagon = null; kupuYerlestir(y.kup, true); } if (y.parca) cikti.delete(y.parca.vagon); }
    k.vagon = v.ad; kupuYerlestir(k); efekt(E.tik); yaylan(v); if (evrede('tak')) evre('sec');
  }

  // ---- Aranan parça ve yardım
  const eksik = () => bolum ? K.OYUNCAKLAR[bolum.id].parcalar.map(p => p.vagon).filter(v => bolum!.asamalar[asama].includes(v) && !cikti.has(v)) : [];
  const aranan = (harf?: string) => bolum && K.arananParca(bolum, eksik(), harf);
  function yardimiKaldir() { evler.forEach(e => e.el.classList.remove('ho-salla')); }
  function ucuGoster(p: K.Parca) { const e = evBul(p.unlu); kapiyi(e, 'acik'); agzaKoy(e, R(p.cizim), .3).classList.add('ho-sarkan'); }

  // ---- Yedirme
  async function yedir(k: Kup, e: Ev) {
    if (!serbest()) return;
    const vagonda = k.vagon ? vagon(k.vagon) : undefined, bas = ortasi(k.el);
    // Yerden doğruca eve giden küp: parçası ilk uygun vagona konar.
    const hedefler = k.bilgi && !vagonda ? konabilir(k) : [], hedef = vagonda ?? hedefler.find(v => !v.yuk && !kupler.some(x => x.vagon === v.ad)) ?? hedefler.find(v => !v.yuk) ?? hedefler[0];
    evre('yiyor'); elSakla(); secili = undefined; kupler.forEach(x => x.el.classList.remove('ho-secili')); durum.textContent = e.unlu.toLocaleUpperCase('tr') + ' evi yiyor…';
    adaylariBirak(); const uc = e.agiz.querySelector('img')?.getAttribute('src'); kapiyi(e, 'acik'); goz(() => ({ x: e.x, y: agizY(e) + 60 }));
    k.el.remove(); const kupEn = KUP * (olcek < 1 ? .93 : 1);
    const kalk = await ucur(R('alfabe/hece-oyuncak/kup'), kupEn, kupEn, { ...bas, s: 1 }, agizdaki(e, kupEn), 300, Math.max(20, 130 - Math.abs(bas.y - agizY(e)) * .4), -40, harfSvg(k.harf, 'ho-kup-harf'));
    kalk(); efekt(E.lap); agziBosalt(e); kapiyi(e, '');
    const cigne = (async () => { for (let i = 0; i < 4; i++) { kapiyi(e, i % 2 ? '' : 'yari'); govdeOynat(e, i % 2 ? ['scale(1.07,.95) rotate(1.5deg)', 'scale(.96,1.05) rotate(-1.5deg)'] : ['scale(.96,1.05) rotate(-1.5deg)', 'scale(1.09,.93) rotate(1.5deg)'], 190); await bekle(190); if (i === 1) efekt(E.lap, .6); } kapiyi(e, ''); sis(e, true); })();
    const konuk = k.konuk ? K.konukCikar(k.harf, e.unlu, sozcukler) : undefined;
    const c: K.Cikan = konuk ? (konuk.nesne ? { tur: 'nesne', hece: konuk.hece, heceSesi: konuk.sesler[0], ad: konuk.nesne.ad, cizim: '', adSesi: konuk.sesler[1] } : { tur: 'bos', hece: konuk.hece, heceSesi: konuk.sesler[0] })
      : K.neCikar(k.harf, e.unlu, bolum ? bolum.id : 'sokak');
    await Promise.all([cigne, bekle(430).then(() => { goz(() => ({ x: G / 2, y: 800 })); return soyle([c.heceSesi]); })]);
    durum.textContent = c.tur === 'bos' ? c.hece : c.tur === 'nesne' ? c.hece + ', ' + c.ad : c.hece;
    if (konuk) { kayit = K.konukOkundu(kayit, konuk.hece); sakla(); }
    const aranir = bolum ? aranan(k.harf) : undefined, dogru = !!aranir && c.tur === 'parca' && c.parca === K.OYUNCAKLAR[bolum!.id].parcalar.find(p => p.vagon === c.parca.vagon) && eksik().includes(c.parca.vagon);
    if (c.tur === 'bos' || !hedef) { await gegir(e, k, uc && aranir?.unlu === e.unlu ? uc : undefined); }
    else {
      const eskiKup = kupler.find(x => x !== k && x.vagon === hedef.ad); if (eskiKup) { eskiKup.vagon = null; kupuYerlestir(eskiKup, true); }
      if (hedef.yuk) vagonaBosalt(hedef);
      const o = await olcu(c, konuk?.nesne?.gorsel);
      k.vagon = null;
      if (dogru && K.isleCikar(bolum!, toplamCikan())) await isYaptir(e, o); else await tukur(e, o);
      if (dogru) { cikti.add((c as { parca: K.Parca }).parca.vagon); yanlis = 0; yardimiKaldir(); }
      const kaldir = await ucur(o.src, o.en, o.boy, { ...agizdaki(e, o.en), y: agizY(e) + 40 }, vagonUstu(hedef, o), 640, 150, -360);
      kaldir(); yukKoy(hedef, c, o, k); efekt(E.boing); yaylan(hedef); vagonZipla(hedef);
      if (dogru) { const y = vagonUstu(hedef, o), r = sahne.getBoundingClientRect().width / G; isikSac(an, sahne, y.x * r, y.y * r, { uzaklik: 120 * r }); zipla(); }
      if (c.tur === 'nesne') { await bekle(120); await soyle([c.adSesi], false); }
    }
    const kalanVar = bolum && K.OYUNCAKLAR[bolum.id].parcalar.some(p => p.unlu === e.unlu && eksik().includes(p.vagon)); sis(e, !!kalanVar);
    if (bolum && !dogru) {
      yanlis++; const p = aranan(k.harf) ?? aranan();
      if (p) { const y = K.yardim(yanlis, p); evBul(p.unlu).el.classList.toggle('ho-salla', y.evSallanir); if (y.ucGorunur) ucuGoster(p); void soyle(y.sesler); }
    }
    void sirayiKur();
  }
  /** Şimdiye kadar çıkan doğru parçalar; kolay kalede önceki aşamanınkiler de sayılır. */
  const toplamCikan = () => cikti.size + (bolum ? bolum.asamalar.slice(0, asama).flat().length : 0);
  const vagonZipla = (v: Vagon) => oynat(v.el, [{ transform: 'translate(-50%,-100%)' }, { transform: 'translate(-50%,-100%) scale(1.03,.9)', offset: .3 }, { transform: 'translate(-50%,-103%) scale(.99,1.03)', offset: .65 }, { transform: 'translate(-50%,-100%)' }], 380);
  function vagonaBosalt(v: Vagon) { const y = v.yuk!; yukKaldir(v); if (y.parca) cikti.delete(y.parca.vagon); if (y.kup) { y.kup.vagon = y.kup.bilgi?.yer ?? null; kupuYerlestir(y.kup, true); } }
  async function sirayiKur() {
    if (kapali) return;
    await evlerYurusun();
    const dolu = oyuncakVagonlari().every(v => v.yuk);
    evre(dolu ? 'tak' : 'sec'); durum.textContent = dolu ? 'Vagonları birleştir.' : 'Küpü bir eve yedir.'; bakis();
  }
  const bakis = () => { const h = siradaki()[0]; if (h) goz(() => ortasi(h)); };
  async function tukur(e: Ev, o: Olcu) {
    agzaKoy(e, o.src, -.2); govdeOynat(e, ['none', 'scale(1.14,.84)', 'scale(.88,1.16)', 'scale(1.05,.96)', 'none'], 520); await bekle(az ? 0 : 150);
    kapiyi(e, 'acik'); efekt(E.tukur); const r = agzaKoy(e, o.src, 0); await surede(130, t => r.style.setProperty('--cik', String(t * .5))); agziBosalt(e); sis(e, false); an.sonra(260, () => kapiKapat(e));
  }
  /** Boş hece: ev şişer, geğirir, gözleri döner; küp geri fırlar. */
  async function gegir(e: Ev, k: Kup, uc?: string) {
    govdeOynat(e, ['none', 'scale(1.18,.92)', 'scale(1.22,.95)', 'scale(.9,1.14)', 'scale(1.04,.97)', 'none'], 900); await bekle(az ? 0 : 420);
    kapiyi(e, 'acik'); efekt(E.gegir); gozDonsun(e); await bekle(az ? 0 : 160);
    const son = k.vagon ? { x: vagon(k.vagon).x, y: zemindeKi() - KUP / 2 } : k.ev ? { x: k.ev.x, y: k.ev.y - KUP / 2 } : { x: G / 2, y: 700 }, en = KUP * (olcek < 1 ? .93 : 1);
    const kaldir = await ucur(R('alfabe/hece-oyuncak/kup'), en, en, agizdaki(e, en), { ...son, s: 1 }, 620, 170, 720, harfSvg(k.harf, 'ho-kup-harf'));
    kaldir(); kupuYerlestir(k); efekt(E.boing, .8); if (k.vagon) { yaylan(vagon(k.vagon)); vagonZipla(vagon(k.vagon)); }
    zipGulsun(900); if (uc) agzaKoy(e, uc, .3).classList.add('ho-sarkan'); else kapiKapat(e); await bekle(260);
  }
  /** Çıkan şeyi eve geri yedirme: küpü yeniden gelir. */
  async function geriVer(v: Vagon) {
    if (!serbest() || !v.yuk) return;
    const y = v.yuk, hece = y.cikan.hece, e = evBul(hece[1]) ?? evler[0], r = y.el.getBoundingClientRect(), o = sahne.getBoundingClientRect().width / G, orta = ortasi(y.el);
    evre('yiyor'); const src = y.el.querySelector('img')!.src; yukKaldir(v); kapiAc(e); efekt(E.al);
    const kaldir = await ucur(src, r.width / o, r.height / o, { ...orta, s: 1 }, agizdaki(e, r.width / o), 460, 90, 200);
    kaldir(); efekt(E.lap); kapiyi(e, ''); govdeOynat(e, ['none', 'scale(1.12,.9)', 'scale(.96,1.05)', 'none'], 380);
    if (y.parca && !sokak) cikti.delete(y.parca.vagon);
    if (y.kup) { y.kup.vagon = y.kup.konuk ? 'konuk' : y.kup.bilgi ? y.kup.bilgi.yer : v.ad; kupuYerlestir(y.kup, true); }
    if (bolum) K.OYUNCAKLAR[bolum.id].parcalar.filter(p => eksik().includes(p.vagon)).forEach(p => sis(evBul(p.unlu), true));
    await bekle(300); void sirayiKur();
  }

  // ---- Son parça: her bölümde başka bir işle çıkar. Üç dokunuş her işte yeter; sekiz saniye durulursa ev kendisi bırakır.
  async function isYaptir(e: Ev, o: Olcu) {
    const tur = bolum!.cikarma.is, ses = bolum!.cikarma.ses, su = { el: undefined as HTMLImageElement | undefined };
    let dur = false; sis(e, true);
    await new Promise<void>(coz => {
      let saat = 0; const n = akis;
      const bitir = () => { if (dur || kapali || n !== akis) return; dur = true; clearTimeout(saat); is = undefined; e.el.classList.remove('ho-iste', 'ho-uyur', 'ho-titrer'); e.cerceve.style.transform = ''; evler.forEach(x => { if (x !== e) { agziBosalt(x); kapiKapat(x); } }); coz(); };
      const uzat = () => { clearTimeout(saat); saat = window.setTimeout(bitir, K.KENDI_BIRAKIR_MS); };
      const say = () => { is!.dokunus++; uzat(); if (is!.dokunus >= K.DOKUNUS_YETER) bitir(); };
      is = { tur, ev: e, dokunus: 0, yol: 0, bitir, uzat, dokun: () => say() };
      e.el.classList.add('ho-iste'); sahne.dataset.is = tur; evre('is'); uzat();
      if (tur === 'cek') {
        durum.textContent = 'Sıkıştı! Çek.'; kapiyi(e, 'acik'); efekt(E.lap, .5); agzaKoy(e, o.src, .38).classList.add('ho-sarkan');
        is.dokun = () => { govdeOynat(e, ['none', 'scale(.95,1.09)', 'scale(1.05,.95)', 'none'], 340); efekt(E.boing, .5); const r = e.agiz.querySelector('img'); if (r) r.style.setProperty('--cik', String(.38 + .08 * (is!.dokunus + 1))); say(); };
      } else if (tur === 'gidikla') {
        durum.textContent = 'Ağzını kapattı! Gıdıkla.'; e.el.classList.add('ho-titrer');
        is.dokun = () => { titret(e); say(); };
      } else if (tur === 'cal') {
        durum.textContent = 'Uyudu! Kapıyı çal.'; e.el.classList.add('ho-uyur');
        is.dokun = () => { tokTok(); govdeOynat(e, ['none', 'translateY(-3%) scale(.97,1.05)', 'scale(1.06,.94)', 'none'], 300); if (is!.dokunus === 1) e.el.classList.remove('ho-uyur'); say(); };
      } else if (tur === 'yakala') {
        durum.textContent = 'Hıçkırıyor! Ucu çıkınca yakala.'; kapiyi(e, 'acik');
        const hik = async () => {
          while (!dur && !kapali && n === akis) {
            const r = agzaKoy(e, o.src, -.15); is!.gorunen = e; void calDosya(ses, 900); govdeOynat(e, ['none', 'translateY(-4%) scale(.94,1.1)', 'scale(1.07,.93)', 'none'], 420);
            await surede(170, t => r.style.setProperty('--cik', String(-.15 + t * .6)), disari); await bekle(720); if (dur) return;
            is!.gorunen = undefined; await surede(200, t => { if (!dur) r.style.setProperty('--cik', String(.45 - t * .6)); }); if (dur) return; await bekle(420);
          }
        }; void hik();
        is.dokun = () => { if (is!.gorunen) bitir(); else { govdeOynat(e, ['none', 'scale(1.05,.95)', 'none'], 240); say(); } };
      } else if (tur === 'salla') {
        durum.textContent = 'Büyük geldi! Evi salla.'; e.el.classList.add('ho-tika');
        is.dokun = () => { govdeOynat(e, ['none', 'rotate(-9deg)', 'rotate(8deg)', 'rotate(-4deg)', 'none'], 420); efekt(E.boing, .6); say(); };
      } else if (tur === 'kos') {
        durum.textContent = 'Kaçıyor! Çıktığı kapıda yakala.';
        const kos = async () => {
          let i = evler.indexOf(e);
          while (!dur && !kapali && n === akis) {
            i = (i + 1 + (evler.length > 2 && Math.random() < .4 ? 1 : 0)) % evler.length; const x = evler[i]; kapiyi(x, 'acik'); efekt(ses, .6); is!.gorunen = x;
            const r = agzaKoy(x, o.src, -.7); await surede(200, t => r.style.setProperty('--cik', String(-.7 + t * .95)), disari); await bekle(1150); if (dur) return;
            is!.gorunen = undefined; await surede(170, t => { if (!dur) r.style.setProperty('--cik', String(.25 - t * .95)); }); if (dur) return; agziBosalt(x); kapiKapat(x); await bekle(160);
          }
        }; void kos();
        is.dokun = x => { if (is!.gorunen === x) { is!.ev = x; bitir(); } else { kirp(x); govdeOynat(x, ['none', 'scale(1.05,.95)', 'none'], 240); say(); } };
      } else {
        durum.textContent = 'Çatıdan su fışkırıyor! Bas, dursun.'; efekt(ses);
        su.el = document.createElement('img'); su.el.className = 'ho-su'; su.el.alt = ''; su.el.src = R('deney/pano/su-fiskirma'); e.cerceve.append(su.el);
        is.dokun = () => { govdeOynat(e, ['none', 'scale(1.09,.86)', 'scale(.97,1.05)', 'none'], 360); efekt(ses, .7); su.el!.style.setProperty('--su', String(1 - .33 * (is!.dokunus + 1))); say(); };
      }
      // El işi hemen gösterir: çocuk sekiz saniyeyi beklemeyle geçirmesin.
      an.sonra(1100, () => { if (is?.bitir === bitir && !is.dokunus && !is.yol) elGoster(isEli()!); });
    });
    delete sahne.dataset.is; evre('yiyor'); elSakla(); e.el.classList.remove('ho-tika'); const cikan = tur === 'kos' ? evler.find(x => x.agiz.firstChild) ?? e : e;
    if (tur === 'gidikla') { void calDosya(ses, 1500); titret(e); await bekle(az ? 0 : 420); }
    su.el?.remove(); if (tur !== 'cek' && tur !== 'yakala' && tur !== 'kos') agzaKoy(cikan, o.src, 0);
    efekt(tur === 'cek' ? E.pof : E.tukur); kapiyi(cikan, 'acik'); govdeOynat(cikan, ['none', 'scale(1.16,.82)', 'scale(.86,1.18)', 'scale(1.05,.96)', 'none'], 560);
    const r = agzaKoy(cikan, o.src, .4); await surede(120, t => r.style.setProperty('--cik', String(.4 + t * .4))); agziBosalt(cikan); sis(e, false); an.sonra(300, () => kapiKapat(cikan));
    if (cikan !== e) kapiKapat(e);
  }
  const titret = (e: Ev) => govdeOynat(e, ['none', 'rotate(-3deg) scale(1.03,.98)', 'rotate(3deg) scale(.98,1.03)', 'rotate(-3deg)', 'rotate(2deg)', 'none'], 360);
  function isEli() {
    if (!is) return;
    const e = is.gorunen ?? is.ev, k = sahne.getBoundingClientRect(), n = (x: number, y: number) => nokta(k.left + x / G * k.width, k.top + y / G * k.width), y = agizY(e);
    switch (is.tur) {
      case 'cek': return { nereden: n(e.x, y + 30), nereye: n(e.x, y + 220) };
      case 'gidikla': case 'salla': return { nereden: n(e.x - e.en * .3, y), nereye: n(e.x + e.en * .3, y) };
      case 'bastir': return { nereden: n(e.x, TABAN - e.en * 1.02) };
      default: return { nereden: n(e.x, y + 20) };
    }
  }
  /** İş sırasında evin üstündeki parmak: çekme, ovma, sallama; kısa dokunuş da sayılır. */
  function isDinle(e: Ev) {
    let parmak: number | null = null, x0 = 0, y0 = 0, sx = 0, sy = 0, gitti = false;
    const benim = () => !!is && evrede('is') && (is.ev === e || is.tur === 'kos');
    e.el.addEventListener('pointerdown', o => {
      if (!benim()) return; parmak = o.pointerId; x0 = sx = o.clientX; y0 = sy = o.clientY; gitti = false; e.el.setPointerCapture(parmak); is!.uzat(); bosta.dur();
      if (!['cek', 'gidikla', 'salla'].includes(is!.tur)) { is!.dokun(e); parmak = null; }
    });
    e.el.addEventListener('pointermove', o => {
      if (o.pointerId !== parmak || !benim()) return;
      const b = sahne.getBoundingClientRect().width / G, dx = (o.clientX - x0) / b, dy = (o.clientY - y0) / b, adim = Math.hypot(o.clientX - sx, o.clientY - sy) / b; sx = o.clientX; sy = o.clientY;
      if (Math.hypot(dx, dy) > 14) gitti = true; if (!gitti) return; is!.yol += adim; is!.uzat();
      if (is!.tur === 'cek') { const t = Math.max(0, Math.min(1, dy / 120)); e.agiz.querySelector('img')?.style.setProperty('--cik', String(.38 + t * .35)); e.cerceve.style.transform = 'scale(' + (1 - t * .07) + ',' + (1 + t * .13) + ')'; if (t >= 1) is!.bitir(); }
      else if (is!.tur === 'gidikla') { e.cerceve.style.transform = 'rotate(' + Math.sin(is!.yol / 26) * 3.4 + 'deg) scale(' + (1 + Math.sin(is!.yol / 19) * .03) + ',1)'; if (is!.yol > 620) is!.bitir(); }
      else { e.cerceve.style.transform = 'rotate(' + Math.max(-12, Math.min(12, dx / 14)) + 'deg)'; if (is!.yol > 700) is!.bitir(); }
    });
    for (const ad of ['pointerup', 'pointercancel'] as const) e.el.addEventListener(ad, o => {
      if (o.pointerId !== parmak) return; parmak = null; e.cerceve.style.transform = ''; if (!benim()) return;
      if (!gitti) is!.dokun(e); else if (is!.tur === 'cek') e.agiz.querySelector('img')?.style.setProperty('--cik', '.38'); bosta.kur();
    });
  }

  // ---- Vagonları takma: son vagon itilir, önündekileri de iter; 40 birimde kanca kendisi çeker.
  function takDinle(v: Vagon) {
    let parmak: number | null = null, x0 = 0, bas = 0, gitti = false;
    v.el.addEventListener('pointerdown', o => { if (!evrede('tak') || (o.target as Element).closest('button')) return; parmak = o.pointerId; x0 = o.clientX; bas = v.x; gitti = false; v.el.setPointerCapture(parmak); bosta.dur(); });
    v.el.addEventListener('pointermove', o => {
      if (o.pointerId !== parmak || !evrede('tak')) return;
      const dx = (o.clientX - x0) / sahne.getBoundingClientRect().width * G; if (Math.abs(dx) > 12) gitti = true;
      const l = oyuncakVagonlari(); if (v !== l[l.length - 1]) return;
      const enSol = l[0].x + P() * (l.length - 1), x = Math.min(v.ev, Math.max(enSol, bas + dx)); yurut(v, x);
      for (let i = l.length - 2; i > 0; i--) yurut(l[i], Math.min(l[i].ev, l[i + 1].x - P()));
      if (x - enSol < 40) { parmak = null; void tak(); }
    });
    for (const ad of ['pointerup', 'pointercancel'] as const) v.el.addEventListener(ad, o => {
      if (o.pointerId !== parmak) return; parmak = null; if (!evrede('tak')) return;
      if (!gitti || oyuncakVagonlari().indexOf(v) < oyuncakVagonlari().length - 1) void tak(); else { void treniKay(oyuncakVagonlari(), w => w.ev, 260); bosta.kur(); }
    });
  }
  const oku_ = () => K.treniOku(oyuncakVagonlari().map(v => v.yuk!.cikan));
  async function tak() {
    if (!evrede('tak')) return;
    evre('yiyor'); const l = oyuncakVagonlari();
    await treniKay(l, v => l[0].x + P() * l.indexOf(v), 240); yarilariBirlestir(l, true); efekt(E.tik); l.forEach(vagonZipla); heceleriYaz();
    const arka = vagonlar.filter(v => !l.includes(v)); void treniKay(arka, v => l[0].x + P() * (l.length + arka.indexOf(v)), 520).then(() => { efekt(E.tik, .8); zipla(); });
    await bekle(az ? 0 : 260);
    const o = oku_(), heceler = o.sesler.slice(0, l.length);
    if (o.sonuc === 'ters') { sozcukOlsun(l); await soyle(o.sesler); }
    else {
      for (let i = 0; i < l.length; i++) { heceKalk(l[i]); await soyle([heceler[i]], false); }
      const kalan = o.sesler.slice(l.length); if (kalan.length) { sozcukOlsun(l); await soyle(kalan, false); await bekle(350); }
      sonSoz = o.sesler;
    }
    heceInsin();
    const ip = sahne.querySelector<HTMLButtonElement>('.ho-ip')!; ip.disabled = false; evre('sur'); durum.textContent = 'Halkayı çek, tren gitsin.';
  }
  /** Okunan hece vagondan yükselip oyuncağın üstünde büyür; sözcük okunurken heceler yan yana gelir. */
  function heceKalk(v: Vagon) {
    v.yazi.classList.add('ho-okunur');
    // Birleşmiş oyuncağın yarımları tek parça gibi oynar, arası açılmaz.
    oyuncakVagonlari().forEach(w => oynat(w.yukEl, [{ translate: '0 0' }, { translate: '0 ' + u(-20) }, { translate: '0 ' + u(3) }, { translate: '0 0' }], 420));
  }
  const sozcukOlsun = (l: Vagon[]) => l.forEach((v, i) => { v.yazi.style.setProperty('--yak', u(((l.length - 1) / 2 - i) * 96 * olcek)); heceKalk(v); });
  const heceInsin = () => vagonlar.forEach(v => { v.yazi.classList.remove('ho-okunur'); v.yazi.style.removeProperty('--yak'); });
  // ---- Treni yürütme
  function ipDinle() {
    const ip = sahne.querySelector<HTMLButtonElement>('.ho-ip')!; let parmak: number | null = null, x0 = 0, bas: number[] = [], gitti = false;
    ip.addEventListener('pointerdown', o => { o.stopPropagation(); if (!evrede('sur')) return; parmak = o.pointerId; x0 = o.clientX; bas = vagonlar.map(v => v.x); gitti = false; ip.setPointerCapture(parmak); bosta.dur(); });
    ip.addEventListener('pointermove', o => {
      if (o.pointerId !== parmak || !evrede('sur')) return;
      const d = Math.min(0, (o.clientX - x0) / sahne.getBoundingClientRect().width * G); if (d < -12) gitti = true;
      vagonlar.forEach((v, i) => yurut(v, bas[i] + d)); if (vagonlar[0].x - vagonlar[0].ev < -170) { parmak = null; void gez(); }
    });
    for (const ad of ['pointerup', 'pointercancel'] as const) ip.addEventListener(ad, o => { if (o.pointerId !== parmak) return; parmak = null; if (evrede('sur')) bosta.kur(); });
    ip.onclick = () => { if (evrede('sur') && !gitti) void gez(); };
  }
  const sarsil = (ms: number) => vagonlar.forEach(v => oynat(v.yukEl, [{ translate: '0 0' }, { translate: '0 ' + u(-9) }, { translate: '0 0' }, { translate: '0 ' + u(-5) }, { translate: '0 0' }], 420, { iterations: Math.ceil(ms / 420), delay: v.ad === 'zip' ? 90 : 0 }));
  async function gez() {
    if (!evrede('sur')) return;
    const o = oku_(), l = oyuncakVagonlari(); evre('gidiyor'); sahne.querySelector<HTMLButtonElement>('.ho-ip')!.disabled = true;
    goz(() => ({ x: 300, y: 800 })); zipGulsun(2600);
    if (sokak) { await sokakBitti(o); return; }
    if (o.sonuc === 'dogru') {
      if (asama < bolum!.asamalar.length - 1) { await kap(); return; }
      await bolumBitti(o); return;
    }
    // Ters dizilen tren geri geri gider; saçma tren sarsıla sarsıla gezer. İkisinde de parçalar evlerine döner.
    const yon = o.sonuc === 'ters' ? 1 : -1; sarsil(1300); const gulus = calDosya(E.kikir, 1900);
    await treniKay(vagonlar, v => v.x + yon * (o.sonuc === 'ters' ? 330 : 260), 1200); efekt(E.boing); vagonlar.forEach(vagonZipla);
    yarilariBirlestir(l, false);
    const dusen = l.filter(v => v.yuk?.kup && (o.sonuc === 'ters' || v.yuk.el instanceof HTMLButtonElement));
    await Promise.all(dusen.map(async (v, i) => {
      const y = v.yuk!, r = y.el.getBoundingClientRect(), k = sahne.getBoundingClientRect().width / G, orta = ortasi(y.el), e = evBul(y.cikan.hece[1]), src = y.el.querySelector('img')!.src;
      await bekle(i * 160); yukKaldir(v); kapiAc(e); if (y.parca) cikti.delete(y.parca.vagon);
      const kaldir = await ucur(src, r.width / k, r.height / k, { ...orta, s: 1 }, agizdaki(e, r.width / k), 700, 120, yon * 540); kaldir(); efekt(E.lap); kapiyi(e, ''); govdeOynat(e, ['none', 'scale(1.12,.9)', 'none'], 360);
      if (y.kup) { y.kup.vagon = y.kup.bilgi?.yer ?? null; }
    }));
    await Promise.all([gulus, treniKay(vagonlar, v => v.ev, 900)]);
    kupler.filter(k => !k.el.isConnected && !vagonlar.some(v => v.yuk?.kup === k)).forEach(k => kupuYerlestir(k, true));
    K.OYUNCAKLAR[bolum!.id].parcalar.filter(p => eksik().includes(p.vagon)).forEach(p => sis(evBul(p.unlu), true));
    await bekle(420); const p = aranan(); if (p) void soyle(K.hoparlorSesleri(bolum!, eksik(), 1)); void sirayiKur();
  }
  /** Kolay kale ve kedi: tren yola çıkar, bir ev öbür yarıyı kapar. */
  async function kap() {
    await treniKay(vagonlar, v => v.x - 170, 800); efekt(E.boing, .8); vagonlar.forEach(vagonZipla);
    asama++; cikti = new Set(); yanlis = 0; yarilariBirlestir(oyuncakVagonlari(), false);
    const yeni = K.OYUNCAKLAR[bolum!.id].parcalar.filter(p => bolum!.asamalar[asama].includes(p.vagon));
    for (const p of yeni) await yut(p);
    zipGulsun(1700); zipla(); const g = calDosya(E.kikir, 1800);
    await treniKay(vagonlar, v => v.ev, 850); yeni.forEach(p => kupGetir(p.vagon)); await g; await soyle(K.hoparlorSesleri(bolum!, eksik(), 1)); void sirayiKur();
  }
  /** Ev eğilir, parçayı içine çeker, yanağı şişer. */
  async function yut(p: K.Parca) {
    const v = vagon(p.vagon), e = evBul(p.unlu), y = v.yuk!, yon = Math.sign(v.x - e.x) || 1;
    kapiAc(e); govdeOynat(e, ['none', 'rotate(' + yon * -3 + 'deg) scale(.95,1.05)', 'rotate(' + yon * 7 + 'deg) scale(1.08,1.02)', 'rotate(' + yon * 7 + 'deg) scale(1.08,1.02)', 'none'], 1000); await bekle(az ? 0 : 260);
    efekt(E.al); oynat(y.el, [{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], 260); await bekle(az ? 0 : 240);
    const o = await olcu(y.cikan), orta = ortasi(y.el); yukKaldir(v);
    const kaldir = await ucur(o.src, o.en, o.boy, { ...orta, s: 1 }, agizdaki(e, o.en), 520, 60, yon * -25); kaldir();
    efekt(E.lap); kapiyi(e, ''); sis(e, true); govdeOynat(e, ['scale(1)', 'scale(1.2,.86)', 'scale(.95,1.07)', 'scale(1.06,.97)', 'scale(1)'], 560); await bekle(az ? 0 : 420);
  }
  function kupGetir(v: K.Vagon) {
    const b = bolum!.kupler.find(k => k.yer === v); if (!b) return;
    kupler = kupler.filter(k => k.bilgi !== b || k.el.isConnected); const k = kupKur(b.harf, { bilgi: b, vagon: v }); kupler.push(k); kupuYerlestir(k, true);
  }
  async function trenGitsin() {
    const son = vagonlar[vagonlar.length - 1].x + VG; sarsil(2200);
    await treniKay(vagonlar, v => v.x - son - 60, 2300, t => t * t * (2.2 - 1.2 * t));
  }
  function evlerSevinsin() {
    evler.forEach((e, i) => { for (let n = 0; n < 3; n++) an.sonra(i * 90 + n * 360, () => { govdeOynat(e, ['none', 'scale(1.06,.9)', 'translateY(-9%) scale(.96,1.06)', 'scale(1.05,.95)', 'none'], 340); kapiyi(e, n % 2 ? '' : 'acik'); an.sonra(170, () => kapiyi(e, n % 2 ? 'yari' : '')); }); an.sonra(i * 90 + 1200, () => kapiyi(e, '')); });
  }
  async function bolumBitti(o: K.Okunus) {
    kayit = K.bolumBitir(kayit, bolum!.id); sonOynanan = bolum!.id; sakla(); durum.textContent = K.OYUNCAKLAR[bolum!.id].id + '!';
    evlerSevinsin(); const s = K.OYUNCAKLAR[o.oyuncak!].ses; if (s === 'korna') { oyunSesi('korna'); an.sonra(420, () => oyunSesi('korna')); }
    await Promise.all([trenGitsin(), s === 'korna' ? undefined : calDosya(s, 2200)]);
    await soyle([K.ovgu(bitenSayisi++)], false); secimKur();
  }
  async function sokakBitti(o: K.Okunus) {
    const [a, b] = oyuncakVagonlari().map(v => v.yuk!.cikan); kayit = { ...kayit, sonMelez: K.melezAdi(a.hece, b.hece) }; kayit = K.kaydiCoz(JSON.stringify(kayit)); sakla();
    const istendi = !!istek && a.hece === K.parcaHecesi(istek[0]) && b.hece === K.parcaHecesi(istek[1]); tur++; evlerSevinsin();
    const s = o.sonuc === 'dogru' ? K.OYUNCAKLAR[o.oyuncak!].ses : E.kikir; if (s === 'korna') oyunSesi('korna');
    await Promise.all([trenGitsin(), s === 'korna' ? undefined : calDosya(s, 2200)]);
    if (istendi || o.sonuc === 'dogru') await soyle([K.ovgu(bitenSayisi++)], false);
    secimKur();
  }

  // ---- Sahneleri kurma
  function temizle() {
    akis++; is = undefined; secili = undefined; delete sahne.dataset.is; elSakla(); evler.forEach(e => e.el.remove()); vagonlar.forEach(v => v.el.remove()); kupler.forEach(k => k.el.remove()); trenler.forEach(t => t.remove());
    sahne.querySelectorAll('.ho-zip,.ho-kup,.ho-ucan').forEach(x => x.remove()); evler = []; vagonlar = []; kupler = []; trenler = []; zip = undefined;
  }
  const evleriDiz = (l: readonly string[]) => { const en = l.length > 3 ? 360 : 426; return l.map((v, i) => evKur(v, l.length > 3 ? 214 + i * 397 : 330 + i * 500, en)); };
  const coz = (l: readonly string[]) => Promise.race([Promise.all(l.map(s => { const r = new Image(); r.src = s; return r.decode().catch(() => {}); })), new Promise(c => an.sonra(4000, () => c(0)))]);
  function vagonlariDiz(adlar: YerAdi[]) {
    olcek = adlar.length > 3 ? .85 : 1; const ara = adlar.length > 3 ? 66 : 74, sag = G - 26 - VG * olcek / 2, bas = sag - (adlar.length - 1) * (P() + ara);
    // Konuk vagonu Zıpzıp'ınkine takılıdır: trenin heceleriyle yan yana gelmez.
    vagonlar = adlar.map((a, i) => vagonKur(a, bas + i * (P() + ara) - (a === 'konuk' ? ara : 0)));
    zipKur(vagon('zip').yukEl); oyuncakVagonlari().forEach(takDinle); ipDinle();
  }
  async function bolumKur(b: K.Bolum) {
    temizle(); const n = akis; sokak = false; bolum = b; asama = 0; yanlis = 0; hoparlorBasis = 0; cikti = new Set(); evre('kur'); sahne.dataset.bolum = b.id;
    sonSoz = []; durum.textContent = '';
    const o = K.OYUNCAKLAR[b.id]; evler = evleriDiz(b.evler); vagonlariDiz([...o.parcalar.map(p => p.vagon), 'zip']);
    const l = oyuncakVagonlari(); vagonlar.forEach((v, i) => yurut(v, l[0].ev + P() * i + 1500));
    await coz(K.bolumCizimleri(b).map(R).filter(Boolean)); if (kapali || n !== akis) return;
    for (const v of l) { const c = K.neCikar(o.parcalar[l.indexOf(v)].harf, o.parcalar[l.indexOf(v)].unlu, b.id); yukKoy(v, c, await olcu(c)); v.yazi.innerHTML = ''; }
    yarilariBirlestir(l, true); goz(() => ({ x: 1200, y: 780 }));
    await treniKay(vagonlar, v => l[0].ev + P() * vagonlar.indexOf(v), 900, disari); await bekle(350);
    yarilariBirlestir(l, false);
    void treniKay(vagonlar, v => v.ev, 500);
    const yutulan = o.parcalar.filter(p => b.asamalar[0].includes(p.vagon)); for (const p of [...yutulan].reverse()) await yut(p);
    if (b.ucSarkar) ucuGoster(yutulan[0]);
    const yerdekiler = b.kupler.filter(k => !k.yer), yerler = [118, 296, 474]; // trenin solundaki boş alanda, yere basarak yan yana
    b.kupler.forEach(k => { if (k.yer) { if (b.asamalar[0].includes(k.yer)) kupGetir(k.yer); } else { const kup = kupKur(k.harf, { bilgi: k, ev: { x: yerler[yerdekiler.indexOf(k)], y: 786 } }); kupler.push(kup); kupuYerlestir(kup, true); } });
    if (b.evlerGezer) evleriGezdir = 0;
    void sirayiKur();
    const ilk = !eski.tanitildi; if (ilk) { eski.tanitildi = true; sakla(); const sira = sozSirasi + 1; await soyle([K.TANITIM_SESI], false); if (sira !== sozSirasi || !evrede('sec') || secili || cikti.size) return; }
    void soyle(K.hoparlorSesleri(b, eksik(), 1)); hoparlorBasis = b.seviye === 'zor' ? 1 : 0;
  }
  // Kolay fare: her parçadan sonra evler yer değiştirir; çocuk levhaya bakmalı.
  let evleriGezdir = 0;
  async function evlerYurusun() {
    if (!bolum?.evlerGezer || evleriGezdir === cikti.size || !eksik().length) return;
    evleriGezdir = cikti.size; const d = K.evDizilisi(bolum, cikti.size), yer = d.map((_, i) => 330 + i * 500), bas = evler.map(e => e.x);
    efekt(E.hop); await surede(900, t => evler.forEach((e, i) => { e.x = bas[i] + (yer[d.indexOf(e.unlu)] - bas[i]) * t; e.el.style.left = u(e.x); e.cerceve.style.transform = 'translateY(' + -Math.abs(Math.sin(t * Math.PI * 4)) * 5 + '%) rotate(' + Math.sin(t * Math.PI * 8) * 3 + 'deg)'; }));
    evler.forEach(e => { e.cerceve.style.transform = ''; });
  }
  function kilitleriYenile() { if (sokak && evrede('sec', 'tak')) { const k = sahne.querySelector<HTMLElement>('.ho-kilitli'); if (k && acik(k.dataset.harf!)) { k.remove(); } } else if (evrede('secim')) secimKur(); }

  async function sokakKur() {
    temizle(); const n = akis; sokak = true; bolum = undefined; cikti = new Set(); yanlis = 0; evre('kur'); sahne.dataset.bolum = 'sokak'; sonSoz = [];
    const kup = K.sokakKupleri(acik), konuk = K.siradakiKonuk(kayit.heceler, acik, sonKonuk); sonKonuk = konuk;
    evler = evleriDiz(K.SOKAK_EVLERI); vagonlariDiz(konuk ? ['on', 'arka', 'zip', 'konuk'] : ['on', 'arka', 'zip']); vagonlar.forEach((v, i) => yurut(v, vagonlar[0].ev + P() * i + 1500));
    await coz(K.sokakCizimleri(acik).map(R).filter(Boolean)); if (kapali || n !== akis) return;
    await treniKay(vagonlar, v => v.ev, 900, disari); efekt(E.tik);
    const koy = (harf: string, v: YerAdi, ek: Partial<Kup> = {}) => { const k = kupKur(harf, { vagon: v, ...ek }); kupler.push(k); kupuYerlestir(k, true); };
    const rast = (l: string[]) => l[tur % l.length]; koy(rast(kup.on), 'on'); koy(rast(kup.arka), 'arka'); if (konuk) koy(konuk, 'konuk', { konuk: true });
    const kapaliHarf = [...K.SOKAK_ON, ...K.SOKAK_ARKA].find(h => !acik(h)); if (kapaliHarf) kupuYerlestir(kupKur(kapaliHarf, { ev: { x: 112, y: RAY - 4 } }, true));
    await bekle(500); void sirayiKur(); durum.textContent = 'İstediğin treni kur.';
    istek = K.melezIstegi(tur, seviye, acik, kayit.sonMelez); if (istek) { zipla(); void soyle(istek.map(K.parcaSesi)); }
  }

  /** Tur başı: sokakta duran trenler. Dokunulan başlar. */
  async function secimKur() {
    temizle(); const n = akis, t = K.turTrenleri(seviye, kayit, acik, sonOynanan);
    if (!t.sokak && !t.kapali) { void bolumKur(t.bolum); return; }
    sokak = false; bolum = undefined; olcek = .85; evre('kur'); sahne.dataset.bolum = 'secim'; sonSoz = []; durum.textContent = 'Bir tren seç.'; evler = evleriDiz(t.bolum.evler);
    const o = K.OYUNCAKLAR[t.bolum.id]; await coz([...K.bolumCizimleri(t.bolum), 'ortak/dugme/kilit'].map(R).filter(Boolean)); if (kapali || n !== akis) return;
    const tren = async (sinif: string, ad: string, orta: number, yukler: (K.Cikan | string)[], git: () => void, kilit?: string) => {
      const b = document.createElement('button'), en = P() * yukler.length; b.type = 'button'; b.className = 'ho-tren ' + sinif; b.setAttribute('aria-label', ad); b.style.left = u(orta); b.style.top = u(RAY); b.style.width = u(en); b.style.height = u(330);
      sahne.append(b); trenler.push(b); const l: Vagon[] = [];
      for (const [i, y] of yukler.entries()) { const v = vagonKur((['on', 'orta', 'arka'] as const)[i], P() * (i + .5), b); v.el.style.top = '100%'; l.push(v); if (typeof y === 'string') { v.yukEl.innerHTML = '<span class="ho-kup" style="width:' + u(KUP * .93) + '">' + resim(R('alfabe/hece-oyuncak/kup'), '') + harfSvg(y, 'ho-kup-harf') + '</span>'; } else { yukKoy(v, y, await olcu(y)); v.yazi.innerHTML = ''; } }
      yarilariBirlestir(l, true); if (kilit) { b.insertAdjacentHTML('beforeend', resim(R('ortak/dugme/kilit'), 'ho-kilit')); b.dataset.kilitli = kilit; b.setAttribute('aria-label', ad + ', kilitli'); }
      b.onclick = async () => {
        if (!evrede('secim')) return;
        if (kilit) { oynat(b, [{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '2deg' }, { rotate: '0deg' }], 340); secenek.kilideBasildi?.(K.harfKilidi(kilit)); if (acik(kilit)) void secimKur(); return; }
        evre('gidiyor'); efekt(E.tik); zipla(); const bas = trenler.map(x => x.offsetLeft / sahne.clientWidth * G);
        await surede(750, t2 => { yurut(zv, zipX - 1900 * t2 * t2); trenler.forEach((x, i) => { x.style.left = u(bas[i] - 1900 * t2 * t2); }); l.forEach((v, ) => v.tekerler.forEach(w => { w.style.transform = 'rotate(' + -t2 * t2 * 6800 + 'deg)'; })); }, x => x); git();
      };
      const bas = orta + 1300; void surede(850, t2 => { if (b.isConnected) b.style.left = u(bas + (orta - bas) * t2); }, disari);
    };
    const uc = o.parcalar.length > 2, sm = K.melezCoz(kayit.sonMelez), kup = K.sokakKupleri(acik);
    const zipX = t.sokak ? (uc ? 960 : 836) : 1250;
    const zv = vagonKur('zip', zipX + 1300); vagonlar = [zv]; zipKur(zv.yukEl); void treniKay([zv], () => zipX, 850, disari);
    await tren('ho-tren-oyuncak', o.id, uc ? 440 : 400, o.parcalar.map(p => K.neCikar(p.harf, p.unlu, t.bolum.id)), () => { void bolumKur(t.bolum); }, t.kapali);
    if (t.sokak) await tren('ho-tren-sokak', 'Karışık Sokak', uc ? 1350 : 1272, sm ? [...sm] : [kup.on[0], kup.arka[0]], () => { void sokakKur(); });
    await bekle(az ? 60 : 700); evre('secim');
  }

  // ---- Hoparlör, davet, el ve sessizlik
  dinle.onclick = () => {
    if (evrede('kur', 'yiyor', 'gidiyor')) return;
    if (bolum && serbest() && eksik().length) { void soyle(K.hoparlorSesleri(bolum, eksik(), ++hoparlorBasis, secili?.harf)); return; }
    if (istek && sokak && serbest()) { void soyle(istek.map(K.parcaSesi)); return; }
    if (sonSoz.length) void soyle(sonSoz); else siradaki().forEach(yerindeHopla);
  };
  const siradaki = (): HTMLElement[] => {
    switch (sahne.dataset.evre) {
      case 'secim': return trenler;
      case 'sec': return secili ? evler.map(e => e.el) : kupler.filter(k => k.el.isConnected && !(k.konuk && kupler.some(x => !x.konuk && x.el.isConnected))).map(k => k.el);
      case 'is': return is ? [(is.gorunen ?? is.ev).el] : [];
      case 'tak': { const l = oyuncakVagonlari(); return [l[l.length - 1].el]; }
      case 'sur': return [sahne.querySelector<HTMLElement>('.ho-ip')!];
      default: return [];
    }
  };
  const davetKes = dokunDaveti(sahne, siradaki, { ilk: 700, ara: 1700, dursun: () => !!sahne.querySelector('.suruklenen') });
  let elSirasi = 1;
  const bosta = bosBekleyici(() => { if (bolum && evrede('sec')) { const p = aranan(secili?.harf); if (p) void soyle(K.tekrarSesleri(p), false); } }, [K.TEKRAR_OKU_MS, 16000], () => {
    const h = siradaki()[0]; if (!h) return;
    const kutu = sahne.getBoundingClientRect(), n = (x: number, y: number) => nokta(kutu.left + x / G * kutu.width, kutu.top + y / G * kutu.width);
    if (evrede('is')) return isEli();
    if (evrede('tak')) { const l = oyuncakVagonlari(), son = l[l.length - 1]; return { nereden: n(son.x, RAY - 50), nereye: n(l[0].x + P() * (l.length - 1), RAY - 50) }; }
    if (evrede('sur')) return { nereden: h, nereye: n(vagonlar[0].x - 520, RAY - 50) };
    if (evrede('sec') && !secili) {
      yerindeHopla(h); const k = kupler.find(x => x.el === h), p = bolum ? aranan(k?.harf) : undefined;
      // Yolu gösterir ama cevabı söylemez: uç görünmüyorsa el küpü her seferinde başka bir eve taşır.
      const e = p && evBul(p.unlu).agiz.firstChild ? evBul(p.unlu) : evler[elSirasi++ % evler.length]; return { nereden: h, nereye: n(e.x, agizY(e)) };
    }
    return { nereden: h };
  });
  const kirpma = window.setInterval(() => { if (!evler.length || document.hidden) return; const e = evler[Math.random() * evler.length | 0]; if (!e.el.classList.contains('ho-uyur')) kirp(e); }, 1700);

  // ---- Açılış
  const b = secenek.bolum;
  if (b === 'sokak') void sokakKur();
  else { const x = typeof b === 'number' ? K.BOLUMLER[seviye][b % K.BOLUMLER[seviye].length] : b ? K.bolumBul(seviye, b) : undefined; if (x) void bolumKur(x); else void secimKur(); }

  return () => {
    if (kapali) return; kapali = true; akis++; an.durdur(); davetKes(); bosta.kapat(); clearInterval(kirpma); calan?.pause(); calan = undefined; elSakla(); kok.remove();
  };
}
