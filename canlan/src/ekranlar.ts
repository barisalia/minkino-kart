import { resimleriBekle } from '../../src/ui/gecis';
import { cevir } from '../../src/dil';
import canlan from '../../content/canlan.json';
import kalemResmi from '../../assets/alfabe/kelime/kalem.webp';
import fircaResmi from '../../assets/alfabe/kelime/firca.webp';
import kalemKutusu from '../../assets/alfabe/oda/kalem-kutusu.webp';
import yildizKapak from '../../assets/canlan/yildiz-rotasi/kapak.webp';
import { efekt, konus } from '../../src/audio/ses';
import { durum } from '../../src/engine/ilerleme';
import { menuYasiOku } from '../../src/engine/menu-yas';
import { bekle, h, sure, svg, TEST_MODU } from '../../src/ui/dom';
import { CIZIM, ISARET } from '../../src/ui/ortak-dugme';
import { konfetiPatlat } from '../../src/ui/konfeti';
import { baslikBalon, sesDugmesi, yuvarlakDugme } from '../../src/ui/ortak';
import type { Ekran, Uygulama } from '../../src/uygulama';
import { Tuval, type Cizgi } from '../../src/ui/tuval';
import { altinaUzat, boyaBolgesi, boyaKenari, boyaResmi, BOYUT, GOZ_PARCASI, gozAltiniDoldur, sihirliBoya, type Boya } from './boya';
import { canliCizim, sablonD, sablonSvg, yolD } from './canlandir';
import { daireResmi, noktaOyunu, parmakIpucu, type NoktaOyunu } from './nokta';
import { kesikYol } from './kesik-yol';
import bosResim from '../../assets/ortak/dugme/ilerleme-bos.webp';
import halkaResim from '../../assets/sef/isaret/bas.webp';
import { enIyi, kaydet, kayit, yildizKaydet } from './ilerleme';
import { AYAR, canlanirMi, ornekle, parcalaraBol, puanla, toparla } from './puan';
import { MODLAR, RESIMLER, resim, yasModu, type Mod, type Nokta, type Resim } from './resimler';
import { kartKayitIpucu, kartPaylas, kartYap, tekrarOynat, veriAdresi } from './kart';
import { basiliTutDugmesi } from '../../src/ui/basili-tut';
import { uygulamaPlatformu } from '../../src/kabuk/ortam';
import { katmanAc } from '../../src/kabuk/yon';
import { elCizimi } from './yol-eli';
import { YolIzi } from './yol-izi';
import { oykuler } from './oyku';
import { oykuEkrani } from './oyku-ekrani';
import { resimSesi, resimSesiHazirla } from './ses';
import { SUS } from './susler';
import { SAHNE_RESIM, sahne } from './sahne';
import { muzeSayisi, muzeyeAs } from './muze';
import { YILDIZ } from './yildiz';
import { yoldasYuvasi } from '../../src/mino/cizim-yoldas-yuva';
import { azHareket } from '../../src/ui/hareket';
import { fircaParilti } from '../../src/ui/parilti';
import { dokunDaveti } from '../../hazirlik/src/parlat';

const S = canlan as unknown as {
  hosgeldin: string; sec: string; mod: Record<Mod, string>; mod_ad: Record<Mod, string>; simdi: string; sayac: string[];
  yildiz: Record<string, string>; canlaniyor: string; eksik: string; tekrar: string; bos: string; boya: string; benim: Record<string, string>;
};
/** Tam animasyon (test modunda ve az harekette sade) */
const tamHareket = () => !TEST_MODU && !azHareket();
const NS = 'http://www.w3.org/2000/svg';
const sv = <K extends keyof SVGElementTagNameMap>(ad: K, a: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, ad);
  for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
  return e;
};
const SIRALI = [...RESIMLER].sort((a, b) => a.zorluk - b.zorluk);
const yas = () => {
  const m = menuYasiOku();
  return (m === 2 ? 3 : m) ?? durum.i.yas ?? 4;
};
const aktifMod = (): Mod => (TEST_MODU ? kayit.mod[String(yas())] : undefined) ?? yasModu(yas());
/** Mod düğmelerinin işaretleri */
const MOD_RESIM = import.meta.glob<string>('../../assets/canlan/mod/*.webp', { eager: true, query: '?url', import: 'default' });
const modIkon = (m: Mod) => `<img class="od-isaret" src="${MOD_RESIM[`../../assets/canlan/mod/${m}.webp`]}" alt="" draggable="false" />`;
const KALINLIK: Record<number, number> = { 3: 0.03, 4: 0.026, 5: 0.022, 6: 0.022 };
const aracResmi = (src: string) => h('img.cc-alet', { src, alt: '', draggable: false });

const RENKLER = ['#F0413F', '#FF8A2B', '#FFB000', '#3FA535', '#3E9DF2', '#9B5CE0'];
let secilenRenk: string | null = null;

function logo(): HTMLElement {
  const renk = ['#F0413F', '#FF8A2B', '#FFC72C', '#5DBE3F', '#3E9DF2', '#9B5CE0', '#FF7EB6'];
  const kelime = (k: string, bas: number) => {
    const s = h('span.cc-logo-kelime');
    [...k].forEach((c, i) => s.append(h('span', { style: `color:${renk[(i + bas) % renk.length]};--i:${i + bas}` }, c)));
    return s;
  };
  const ilk = cevir('Çiz', 'Draw It');
  return h('div.cc-logo', { role: 'img', 'aria-label': 'Çiz Canlansın' }, kelime(ilk, 0), kelime(cevir('Canlansın', 'to Life'), ilk.length));
}

/** Sihirli hâl: her resmin kitap illüstrasyonu (Recraft) */
const GERCEK_RESIM = import.meta.glob<string>('../../assets/canlan/*.webp', { eager: true, query: '?url', import: 'default' });
/** Müzem kartının resmi: Mino altın çerçeveli tabloya bakar */
const MUZE_RESMI = GERCEK_RESIM['../../assets/canlan/muze-karti.webp'];
/** Düğmelerde resmin kitap çizimi */
const resimCizimi = (r: Resim) => aracResmi(GERCEK_RESIM[`../../assets/canlan/${r.id}.webp`]);
/** İllüstrasyonu sola bakan resimler (sahnede aynalanır) */
const AYNALI = new Set(['ucak']);

/** Renklerin ton farkı (derece). Gri/beyaz renklerde 0. */
function tonFarki(hedef: string, kaynak: string): number {
  const ton = (h: string) => {
    const v = parseInt(h.replace('#', ''), 16);
    const [r, g, b] = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((x) => x / 255);
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const d = mx - mn;
    if (d < 0.15) return null;
    const t = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (t * 60 + 360) % 360;
  };
  const a = ton(hedef);
  const b = ton(kaynak);
  if (a === null || b === null) return 0;
  let f = a - b;
  if (f > 180) f -= 360;
  if (f < -180) f += 360;
  return Math.abs(f) < 12 ? 0 : f;
}

/** Çizimin titrek el ile yapılmış hâli (açılıştaki vitrin için). */
function titrekKopya(r: Resim): Nokta[][] {
  let t = 0;
  return r.cizgiler.map((c) => ornekle(c.n, 0.01).map(([x, y]): Nokta => {
    t += 0.13;
    return [x + Math.sin(t) * 0.006, y + Math.cos(t * 1.3) * 0.006];
  }));
}

type EkranNoktasi = { x: number; y: number };
/**
 * Düşük puanda gösterilecek eksik çizgiler: hayalet katmanının yolları (en çok 3, çizim sırasıyla), ekran noktaları
 * olarak (parmak bunların üstünden geçer) ve ilkinin ortası (Mino o yana döner). Hayalet yoksa null.
 */
function eksikYolu(kok: Element): { yollar: EkranNoktasi[][]; orta: EkranNoktasi } | null {
  const yollar: EkranNoktasi[][] = [];
  for (const p of kok.querySelectorAll<SVGPathElement>('.cc-hayalet path')) {
    const m = p.getScreenCTM();
    if (!m || typeof p.getTotalLength !== 'function') continue;
    const L = p.getTotalLength();
    const u = L * Math.hypot(m.a, m.b);
    if (u <= 4) continue;
    const n = Math.max(12, Math.min(90, Math.round(u / 6)));
    const yol: EkranNoktasi[] = [];
    for (let i = 0; i <= n; i++) {
      const q = p.getPointAtLength((L * i) / n);
      yol.push({ x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f });
    }
    yollar.push(yol);
    if (yollar.length >= 3) break;
  }
  if (!yollar.length) return null;
  return { yollar, orta: yollar[0][Math.floor(yollar[0].length / 2)] };
}

/**
 * Beyaz parmak eksik çizgilerin üstünden basarak geçer (her eksik parça bir tur; tek parçaysa iki tur), sonra söner.
 * Mino o yana sekerken başlar. Dokunuşu engellemez; ekran kapanınca durur.
 */
function eksikGoster(sh: HTMLElement, yollar: EkranNoktasi[][]): { kapat(): void } {
  // sahnenin dışına (oyun kökünde, sabit konumda): el simgesi kâğıdın alt kenarındaki çizgide de kesilmez
  const el = h('div.cc-el.cc-eksik-el', {}, elCizimi());
  el.style.opacity = '0';
  (sh.closest<HTMLElement>('.cc-kok') ?? document.body).append(el);
  const r = sh.getBoundingClientRect();
  // sahne sonradan kayarsa (ekran dönünce) yol sahneyle birlikte kalsın: sahneye göre oran, her karede ekrana çevrilir
  const oranlar = yollar.map((yol) => yol.map((p) => [(p.x - r.left) / Math.max(1, r.width), (p.y - r.top) / Math.max(1, r.height)] as const));
  const turSayisi = Math.max(2, oranlar.length);
  let raf = 0;
  const GEC = TEST_MODU ? 0 : 650;
  const TUR = TEST_MODU ? 200 : 1500;
  const ARA = TEST_MODU ? 50 : 350;
  const t0 = performance.now();
  const kare = (t: number) => {
    const g = t - t0 - GEC;
    if (g < 0) {
      raf = requestAnimationFrame(kare);
      return;
    }
    const tur = Math.floor(g / (TUR + ARA));
    if (tur >= turSayisi) {
      el.style.transition = 'opacity 0.3s';
      el.style.opacity = '0';
      window.setTimeout(() => el.remove(), 350);
      return;
    }
    const k = Math.min(1, (g - tur * (TUR + ARA)) / TUR);
    const u = k * k * (3 - 2 * k);
    const oran = oranlar[tur % oranlar.length];
    const [ox, oy] = oran[Math.min(oran.length - 1, Math.round(u * (oran.length - 1)))];
    const s = sh.getBoundingClientRect();
    el.style.left = `${(s.left + ox * s.width).toFixed(1)}px`;
    el.style.top = `${(s.top + oy * s.height).toFixed(1)}px`;
    el.style.opacity = '1';
    el.classList.toggle('basiyor', k < 1);
    raf = requestAnimationFrame(kare);
  };
  raf = requestAnimationFrame(kare);
  return {
    kapat() {
      cancelAnimationFrame(raf);
      el.remove();
    },
  };
}

// ---------------------------------------------------------------- Açılış
export function acilisEkrani(app: Uygulama): Ekran {
  const r = resim('balik')!;
  const p = puanla(r, titrekKopya(r), 'iz', 5);
  const vitrin = sahne(r);
  vitrin.classList.add('cc-vitrin', 'canli');
  const c = canliCizim(r, p.parcalar, p.donusum, { kalinlik: 0.03, renk: r.renk });
  vitrin.append(c.el);
  const vitrinGozu = p.parcalar.filter((x) => GOZ_PARCASI.test(x.parca)).map((x) => ({ n: x.n, kalinlik: 0.03 }));
  const boyalar = sihirliBoya(r, titrekKopya(r).map((n) => ({ n, kalinlik: 0.03 })), p.donusum)
    .map((b) => (GOZ_PARCASI.test(b.parca) ? b : { ...b, maske: gozAltiniDoldur(b.maske, vitrinGozu) }));
  // boya, vitrin ekrana yerleşince ekrandaki gerçek boyuyla (× DPR) çizilir: önceden ölçülürse sahne henüz DOM'da
  // değildi, tahmini boy küçük kalıp boya telefonda büyütülüp bulanıklaşıyordu
  let boyaKare = 0;
  const boyaCiz = (deneme = 0) => {
    if (!c.el.isConnected && deneme < 20) {
      boyaKare = requestAnimationFrame(() => boyaCiz(deneme + 1));
      return;
    }
    const R = c.boyaPikseli();
    new Set(boyalar.map((b) => b.parca)).forEach((parca) => c.boyaKoy(parca, boyaResmi(boyalar.filter((b) => b.parca === parca), BOYUT, R).toDataURL()));
  };
  boyaKare = requestAnimationFrame(() => boyaCiz());
  c.susGoster();
  c.baslat();
  // Mino vitrinin köşesinde: balığa bakar, dokununca sevinir (kendisine dokunulunca da tepki verir)
  const yuva = yoldasYuvasi('cc-acilis-mino');
  void yuva.hazir.then((y) => {
    y?.dokunulur(true);
    y?.mino.bak(0.6);
  });
  let sonDokunus = 0;
  vitrin.addEventListener('pointerdown', () => {
    const simdi = performance.now();
    if (simdi - sonDokunus < 350) return;
    sonDokunus = simdi;
    c.dokun();
    void resimSesi(r.id);
    yuva.yap((y) => y.sevin());
  });

  let karsilamaBitti = false;
  const oyna = h('button.dugme.cc-oyna.od-rozet', { type: 'button', 'aria-label': 'Oyna' }, aracResmi(kalemKutusu), aracResmi(kalemResmi), svg(CIZIM.oynat));
  oyna.addEventListener('click', () => {
    efekt.secim();
    app.git((menuYasiOku() ?? durum.i.yas) ? 'liste' : 'yas', { sonra: 'liste' });
  });
  const el = h(
    'div.cc-acilis',
    {},
    // tek başına açıldığında (ör. ana menüden) sol üstte ana menüye dönüş
    h('div.ust-cubuk', {}, app.secenekler.cikis ? yuvarlakDugme(CIZIM.ev, 'Minkino’ya dön', () => { karsilamaBitti = true; app.secenekler.cikis?.(); }) : h('div'), sesDugmesi()),
    logo(),
    h('div.cc-acilis-sahne', {}, vitrin, yuva.el),
    h('div.cc-acilis-alt', {}, oyna),
  );
  // Mino ayrı yüklenir. Geç kalan bir görsel ya da ses çıkışı bekletmesin.
  const perde = document.getElementById('cc-acilis');
  const ac = () => {
    if (karsilamaBitti) return;
    karsilamaBitti = true;
    if (perde) {
      perde.style.opacity = '0';
      setTimeout(() => perde.remove(), 320);
    }
    // Ses motorunun kendi ilk dokunuş telafisi var.
    void konus(S.hosgeldin);
  };
  const sinir = window.setTimeout(ac, 1600);
  if (perde && !TEST_MODU) {
    void yuva.hazir.then(() => resimleriBekle(el, true)).then(() => {
      clearTimeout(sinir);
      ac();
    });
  } else {
    clearTimeout(sinir);
    queueMicrotask(ac);
  }
  return {
    el,
    kapat: () => {
      karsilamaBitti = true;
      clearTimeout(sinir);
      perde?.remove();
      cancelAnimationFrame(boyaKare);
      c.durdur();
      yuva.kapat();
    },
  };
}

// ---------------------------------------------------------------- Resim seçimi
export function listeEkrani(app: Uygulama): Ekran {
  let mod = aktifMod();
  const izgara = h('div.cc-izgara');
  const modlar = h('div.cc-modlar', { role: 'radiogroup', 'aria-label': 'Nasıl çizelim?' });

  let gidiyor = false;
  let secimZamani = 0;
  /** Seçilen kart öne çıkar, diğerleri geri çekilir; sonra çizime geçilir. */
  function sec(b: HTMLElement, git: () => void) {
    if (gidiyor) return;
    gidiyor = true;
    efekt.secim();
    b.classList.add('secildi');
    izgara.classList.add('secim-var');
    secimZamani = window.setTimeout(git, tamHareket() ? 280 : 0);
  }
  /** Dokunma hissi: basınca ezilir, bırakınca yaylanır (yalnız transform) */
  function dokunmaHissi(b: HTMLElement) {
    b.addEventListener('pointerdown', () => b.classList.add('basili'));
    for (const o of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(o, () => b.classList.remove('basili'));
  }
  function kartlar() {
    izgara.replaceChildren();
    // Müzem: canlandırılan resimlerin asıldığı duvar
    const sayi = muzeSayisi();
    const muze = h(
      'button.cc-muze-karti',
      { type: 'button', 'aria-label': 'Müzem', style: '--i:0' },
      h('img.cc-muze-gorsel', { src: MUZE_RESMI, alt: '', decoding: 'async' }),
      h('span.cc-resim-ad', {}, 'Müzem'),
      sayi ? h('span.cc-muze-sayi', {}, String(sayi)) : null,
    );
    dokunmaHissi(muze);
    muze.addEventListener('click', () => sec(muze, () => app.git('muze')));
    const ad = cevir('Yıldız Rotası', 'Star Trail');
    const rota = h('button.yr-kart', { type: 'button', 'aria-label': ad },
      h('img', { src: yildizKapak, alt: '', decoding: 'async' }), h('span.cc-resim-ad', {}, ad));
    dokunmaHissi(rota);
    rota.addEventListener('click', () => sec(rota, () => app.git('yildiz-rotasi')));
    // boş müze çocuğu boş duvara götürüyordu: ilk resim canlanınca çıkar
    if (sayi || TEST_MODU) izgara.append(muze);
    if (TEST_MODU) izgara.append(rota);
    for (const o of oykuler) {
      const kart = h('button.yr-kart.oy-kart', { type: 'button', 'aria-label': o.ad, 'data-oyku': o.id },
        h('img', { src: o.kareler[0], alt: '', decoding: 'async' }), h('span.cc-resim-ad', {}, o.ad));
      dokunmaHissi(kart);
      kart.addEventListener('click', () => sec(kart, () => app.git('ciz', { id: o.id, mod })));
      izgara.append(kart);
    }
    SIRALI.forEach((r, i) => {
      const y = enIyi(mod, r.id);
      const yildizlar = h('div.cc-kart-yildiz', { 'aria-label': `${y} yıldız` });
      for (let k = 0; k < 3; k++) yildizlar.append(h(`i.cift-yildiz${k < y ? '.dolu' : ''}`, { html: YILDIZ }));
      const b = h('button.cc-resim', { type: 'button', 'aria-label': r.ad, 'data-resim': r.id, style: `--i:${i + 1};--r:${r.renk};--egim:${((i * 5) % 7) - 3}deg` }, h('img.cc-resim-gorsel', { src: GERCEK_RESIM[`../../assets/canlan/${r.id}.webp`], alt: '', decoding: 'async' }), h('span.cc-resim-ad', {}, r.ad), yildizlar);
      dokunmaHissi(b);
      b.addEventListener('click', () => sec(b, () => app.git('ciz', { id: r.id, mod })));
      izgara.append(b);
    });
    // "Ne çizelim?" sorusunda önce çizilecek resimler gelir
    if (!TEST_MODU) izgara.append(rota);
  }
  function modlariCiz() {
    modlar.replaceChildren();
    for (const m of MODLAR) {
      const b = h(`button.od-genis.cc-mod${m === mod ? '.secili' : '.od-pembe'}`, { type: 'button', role: 'radio', 'aria-checked': String(m === mod), 'aria-label': S.mod_ad[m], 'data-mod': m }, svg(modIkon(m)), h('span', {}, S.mod_ad[m]));
      b.addEventListener('click', () => {
        if (m === mod) return;
        efekt.dokunma();
        mod = m;
        kayit.mod[String(yas())] = m;
        kaydet();
        modlariCiz();
        kartlar();
        void konus(S.mod[m]);
      });
      modlar.append(b);
    }
  }
  modlariCiz();
  kartlar();
  const yasDugme = h('button.od-genis.cc-yas', { type: 'button', 'aria-label': cevir('Yaşı değiştir', 'Change age') }, cevir(`${yas()} yaş`, `Age ${yas()}`));
  yasDugme.addEventListener('click', () => {
    efekt.dokunma();
    app.git('yas', { sonra: 'liste' });
  });
  const el = h(
    'div.cc-liste',
    {},
    h('div.ust-cubuk', {}, yuvarlakDugme(CIZIM.geri, 'Ana ekran', () => app.git('acilis')), baslikBalon('Ne çizelim?', S.sec), yasDugme),
    // çizme biçimini yaş belirler (3 yol, 4 nokta, 5 bakarak, 6 hafızadan); sekmeler "Ne çizelim?" sorusunu bölüyordu
    ...(TEST_MODU ? [modlar] : []),
    h('div.kaydir', {}, izgara),
  );
  void konus(S.sec);
  return {
    el,
    // listeden çıkıldıysa (ör. Ana ekran) seçim gecikmesi çizime atmasın
    kapat: () => clearTimeout(secimZamani),
  };
}

// ---------------------------------------------------------------- Çizim
export function cizEkrani(app: Uygulama, p: { id: string; mod: Mod; devam?: Cizgi[]; hata?: number }): Ekran {
  const oyku = oykuler.find(o => o.id === p.id);
  if (oyku) return oykuEkrani(app, oyku, yas());
  const r = resim(p.id) ?? RESIMLER[0];
  const mod = p.mod;
  const tuval = new Tuval();
  tuval.renk = secilenRenk ?? r.renk;
  tuval.kalinlik = KALINLIK[yas()] ?? 0.024;
  const alt = sv('svg', { viewBox: '0 0 1 1', class: 'cc-alt-katman', 'aria-hidden': 'true' });
  const ust = sv('svg', { viewBox: '0 0 1 1', class: 'cc-ust-katman', 'aria-hidden': 'true' });
  const kagit = h('div.cc-kagit', { 'data-mod': mod }, alt, tuval.el, ust);
  // Mino kâğıdın yanında durur, fırçayı gözüyle izler (açılışta da kâğıda bakar)
  const yuva = yoldasYuvasi('cc-ciz-mino');
  void yuva.hazir.then((y) => {
    if (!y || kapandi) return;
    requestAnimationFrame(() => {
      if (kapandi) return;
      const kr = kagit.getBoundingClientRect();
      const mr = yuva.el.getBoundingClientRect();
      if (!kr.width || !mr.width) return;
      const yon = kr.left + kr.width / 2 >= mr.left + mr.width / 2 ? 0.72 : -0.72;
      y.mino.bak(yon);
    });
  });
  const alan = h('div.cc-alan.mino-var', {}, kagit, yuva.el);
  let kapandi = false;
  let bitiyor = false;
  const kapanis: (() => void)[] = [];
  const parilti = fircaParilti(kagit, tuval.el, { renk: () => tuval.renk, izle: (x) => yuva.yap((y) => y.izle(x)) });
  kapanis.push(() => {
    parilti.kapat();
    yuva.kapat();
  });
  let cizgiSayisi = 0;
  const tol = AYAR.tolerans[mod] * (AYAR.yas_carpani[String(yas())] ?? 1);

  // --- Renkler
  const palet = h('div.cc-palet', { role: 'radiogroup', 'aria-label': 'Renkler' });
  for (const renk of RENKLER) {
    const b = h(`button.cc-boya${renk === tuval.renk ? '.secili' : ''}`, { type: 'button', style: `--r:${renk}`, 'aria-label': 'Renk', 'data-renk': renk });
    b.addEventListener('click', () => {
      tuval.renk = renk;
      secilenRenk = renk;
      palet.querySelectorAll('.secili').forEach((x) => x.classList.remove('secili'));
      b.classList.add('secili');
      efekt.dokunma();
    });
    palet.append(b);
  }

  const bitti = h('button.dugme.cc-bitti.od-rozet', { type: 'button', 'aria-label': 'Bitti', disabled: true }, aracResmi(fircaResmi), svg(CIZIM.onay));
  bitti.addEventListener('click', () => bitir(nokta?.hata));

  // --- Canlı geri bildirim (yol boyanır / noktalar yanar)
  let geriBildirim: (p: Nokta) => void = () => undefined;
  /** Yol modunda: yol bittiyse yalnız yolun üstündeki çizgiler sayılır (karalama cezası çocuğu durdurmasın) */
  let yoldakiler: ((c: Cizgi[]) => Cizgi[]) | null = null;
  let tamamMi = () => false;
  let yolYenile: () => void = () => undefined;

  if (mod === 'iz') {
    const yollar = sv('g', { class: 'cc-yol' });
    for (const c of r.cizgiler) yollar.append(sv('path', { d: sablonD(c.n), class: 'cc-yol-zemin' }));
    for (const c of r.cizgiler) {
      const [x, y] = c.n[0];
      // ufak yuvarlakta (göz) başlangıç noktası yolu örtmesin
      const en = Math.max(...c.n.map(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y))));
      const cap = Math.min(0.046, Math.max(0.022, en * 0.46));
      yollar.append(...kesikYol(c.n, undefined, undefined, cap + 0.02));
      yollar.append(daireResmi(bosResim, cap * 0.76, 'cc-basla-ic', x, y), daireResmi(halkaResim, cap, 'cc-basla', x, y));
    }
    alt.append(yollar);
    const boyali = sv('g', { class: 'cc-boya-izi', fill: r.renk });
    const noktalar = r.cizgiler.flatMap((c) => ornekle(c.n, 0.02));
    const daireler = noktalar.map(([x, y]) => {
      const d = sv('circle', { cx: x, cy: y, r: 0.014 });
      boyali.append(d);
      return d;
    });
    const iz = new YolIzi(noktalar, tol);
    const dolu = iz.dolu;
    ust.append(boyali);
    geriBildirim = (n) => {
      for (const i of iz.isle(n)) daireler[i].classList.add('dolu');
    };
    // Geri al / Temizle / Tamamla: boya tuvalde kalan çizgilerden baştan (silinen çizginin boyası da gider)
    yolYenile = () => {
      iz.yenidenHesapla(tuval.cizgiler);
      daireler.forEach((d, i) => d.classList.toggle('dolu', !!dolu[i]));
    };
    tamamMi = () => iz.oran() >= 0.93;
    yoldakiler = (c) => {
      if (iz.oran() < 0.8) return c;
      const ustte = c.filter((x) => x.noktalar.filter(([a, b]) => noktalar.some(([u, v]) => Math.hypot(u - a, v - b) < tol)).length >= x.noktalar.length * 0.6);
      return ustte.length ? ustte : c;
    };
    // Bir süre çizilmezse parmak, boyanmamış ilk yolu gösterir
    const sinirlar: [number, number][] = [];
    let k = 0;
    for (const c of r.cizgiler) {
      const n = ornekle(c.n, 0.02).length;
      sinirlar.push([k, k + n]);
      k += n;
    }
    const ipucu = parmakIpucu(kagit);
    let bosta: number | undefined;
    const bostaKur = () => {
      clearTimeout(bosta);
      ipucu.gizle();
      bosta = window.setTimeout(() => {
        if (kapandi) return;
        const i = sinirlar.findIndex(([a, b]) => dolu.slice(a, b).reduce((t, v) => t + v, 0) / (b - a) < 0.8);
        // her yol boyandı ama ufak aralar kaldı: bekleyen çocuğu tutma, resim biter
        if (i < 0) {
          if (!TEST_MODU && !bitiyor && !tuval.bosMu()) {
            bitiyor = true;
            bitir();
          }
          return;
        }
        const [a, b] = sinirlar[i];
        let bas = a;
        while (bas < b && dolu[bas]) bas++;
        ipucu.goster(noktalar.slice(Math.max(a, bas - 1), Math.min(b, bas + 18)));
      }, 3000);
    };
    // parmak kâğıttayken ipucu çıkmaz, resim bitmez
    kagit.addEventListener('pointerdown', () => {
      clearTimeout(bosta);
      ipucu.gizle();
    });
    kagit.addEventListener('pointerup', bostaKur);
    kagit.addEventListener('pointercancel', bostaKur);
    bostaKur();
    kapanis.push(() => {
      clearTimeout(bosta);
      ipucu.gizle();
    });
  }

  let nokta: NoktaOyunu | null = null;
  if (mod === 'nokta') nokta = noktaOyunu({ r, kagit, ust, tuval, bitti: (hata) => bitir(hata), devam: p.devam, hata: p.hata });

  let model: HTMLElement | null = null;
  if (mod === 'kopya') {
    model = h('div.cc-model', {}, sablonSvg(r, { kalinlik: 0.04, tur: 'acik' }));
  }

  // Bakarak ve hafızadan çizerken bekleyen çocuğa parmak, sıradaki çizgiyi boş kâğıdın üstünde gösterir
  let serbestKur: (ms?: number) => void = () => undefined;
  if (mod === 'kopya' || mod === 'hafiza') {
    const ipucu = parmakIpucu(kagit);
    let bosta: number | undefined;
    serbestKur = (ms = 3400) => {
      clearTimeout(bosta);
      ipucu.gizle();
      bosta = window.setTimeout(() => {
        if (kapandi) return;
        if (kagit.classList.contains('bakiyor')) return serbestKur(ms);
        const c = r.cizgiler[tuval.cizgiler.filter((x) => !x.silgi).length];
        if (c) ipucu.goster(ornekle(c.n, 0.02));
      }, ms);
    };
    const tut = () => {
      clearTimeout(bosta);
      ipucu.gizle();
    };
    const birak = () => serbestKur();
    kagit.addEventListener('pointerdown', tut);
    kagit.addEventListener('pointerup', birak);
    kagit.addEventListener('pointercancel', birak);
    serbestKur();
    kapanis.push(tut);
  }

  // canlı izleme: çizim sırasında son noktalar
  let takip = false;
  const hareket = () => {
    const son = tuval.cizgiler[tuval.cizgiler.length - 1];
    if (!son || son.silgi) return;
    for (const n of son.noktalar.slice(-6)) geriBildirim(n);
  };
  tuval.el.addEventListener('pointerdown', () => {
    takip = true;
    hareket();
  });
  tuval.el.addEventListener('pointermove', () => takip && hareket());
  tuval.onDegisim = (neden) => {
    takip = false;
    if (neden !== 'cizgi') yolYenile();
    const bos = tuval.bosMu();
    bitti.disabled = bos;
    bitti.classList.toggle('hazir', !bos);
    // her parçası çizilince sıradaki iş "Bitti": el onu gösterir
    el.toggleAttribute('data-yeter', (mod === 'kopya' || mod === 'hafiza') && tuval.cizgiler.filter((x) => !x.silgi).length >= r.cizgiler.length);
    // her üç çizgide bir Mino başını sallar ("güzel gidiyor")
    if (!bos && ++cizgiSayisi % 3 === 0) yuva.yap((y) => y.onayla());
    // kendiliğinden bitiş yalnız yeni bir çizgiyle (Tamamla'da yüklenen çizgiler hemen sonuca atmasın)
    if (neden === 'cizgi' && !bos && tamamMi() && !bitiyor) {
      yuva.yap((y) => y.sevin());
      bitiyor = true;
      setTimeout(() => {
        if (kapandi) return;
        // arada Geri al / Temizle'ye basıldıysa bitmez
        if (tamamMi() && !tuval.bosMu()) bitir();
        else bitiyor = false;
      }, sure(650));
    }
  };

  function bitir(hata?: number) {
    if (kapandi) return;
    if (tuval.bosMu()) {
      bitiyor = false;
      void konus(S.bos);
      return;
    }
    efekt.secim();
    yuva.yap((y) => y.sevin());
    const hepsi = tuval.cizgiler.filter((c) => !c.silgi);
    const temiz = !TEST_MODU && yoldakiler ? yoldakiler(hepsi) : hepsi;
    app.git('sonuc', { id: r.id, mod, cizgiler: temiz, hata: hata ?? nokta?.hata, tam: !TEST_MODU && mod === 'iz' && tamamMi() });
  }

  // --- Hafızadan: 3 saniye göster, sonra sakla
  let gozDugme: HTMLButtonElement | null = null;
  if (mod === 'hafiza') {
    const goster = sablonSvg(r, { kalinlik: 0.04, sinif: 'cc-hafiza-model', tur: 'acik' });
    const sayac = h('div.cc-sayac', { 'aria-live': 'polite' });
    kagit.append(goster, sayac);
    kagit.classList.add('bakiyor');
    let bakti = false;
    gozDugme = yuvarlakDugme(CIZIM.goz, 'Bir daha bak', async () => {
      if (bakti) return;
      bakti = true;
      gozDugme!.disabled = true;
      goster.classList.remove('gizli');
      await bekle(sure(1500));
      goster.classList.add('gizli');
    }, 'kucuk cc-goz');
    gozDugme.disabled = true;
    void (async () => {
      await konus(S.mod.hafiza);
      for (let i = 0; i < 3 && !kapandi; i++) {
        sayac.textContent = String(3 - i);
        sayac.classList.remove('vur');
        void sayac.offsetWidth;
        sayac.classList.add('vur');
        efekt.dokunma();
        await Promise.all([konus(S.sayac[i]), bekle(sure(1000))]);
      }
      if (kapandi) return;
      sayac.remove();
      goster.classList.add('gizli');
      kagit.classList.remove('bakiyor');
      gozDugme!.disabled = false;
      void konus(S.simdi);
    })();
  } else {
    void konus([`${r.ad}!`, S.mod[mod]]);
  }

  const balonSesi = mod === 'hafiza' ? S.mod.hafiza : [`${r.ad}!`, S.mod[mod]];
  const balon = baslikBalon(r.ad, balonSesi);
  balon.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('.yuvarlak')) return;
    void konus(balonSesi);
  });

  const el = h(
    `div.cc-ciz.mod-${mod}`,
    {},
    h(
      'div.ust-cubuk',
      {},
      h('div.ust-grup', {}, yuvarlakDugme(CIZIM.geri, 'Resimler', () => app.git('liste')), yuvarlakDugme(CIZIM.geriAl, 'Geri al', () => (nokta ? nokta.geriAl() : tuval.geriAl()), 'kucuk')),
      balon,
      h('div.ust-grup', {}, ...(gozDugme ? [gozDugme] : []), yuvarlakDugme(CIZIM.silgi, 'Temizle', () => (nokta ? nokta.temizle() : tuval.temizle()), 'kucuk')),
    ),
    h('div.cc-calisma', {}, ...(model ? [model] : []), alan),
    h('div.cc-alt', {}, palet, bitti),
  );
  // ekran kurulduktan sonra: yükleme onDegisim'i çağırır, o da `el`i kullanır
  if (p.devam?.length) tuval.yukle(p.devam);
  if (TEST_MODU) (window as unknown as { __tuval: Tuval }).__tuval = tuval;
  return {
    el,
    kapat() {
      kapandi = true;
      nokta?.kapat();
      kapanis.forEach((f) => f());
      tuval.kapat();
    },
  };
}

/** Paylaşım yoksa kartı gösterir (basılı tutup kaydetmek için; Android uygulamasında ekran görüntüsüyle). */
function kartPenceresi(b: Blob): HTMLElement {
  const url = URL.createObjectURL(b);
  const kapat = h('button.od-genis', { type: 'button' }, cevir('Tamam', 'OK'));
  const resim = h('img', { src: url, alt: 'Resim kartım' });
  // kökteki sağ tık / basılı tutma engeli bu resme uygulanmaz: tarayıcının "Resmi kaydet" menüsü açılabilsin
  resim.addEventListener('contextmenu', (e) => e.stopPropagation());
  const ipucu = h('p', {}, kartKayitIpucu(uygulamaPlatformu()));
  const perde = h('div.perde', { role: 'dialog', 'aria-label': 'Kartım' }, h('div.pencere.cc-kart-pencere', {}, resim, ipucu, kapat));
  const kapandi = () => {
    birak();
    perde.remove();
    URL.revokeObjectURL(url);
  };
  // Android geri tuşu önce kartı kapatır (oyundan çıkmaz)
  const birak = katmanAc(perde, kapandi);
  kapat.addEventListener('click', () => {
    efekt.dokunma();
    kapandi();
  });
  return perde;
}

// ---------------------------------------------------------------- Sonuç: yıldız → boya → canlan
const BOYALAR = ['#F0413F', '#FF8A2B', '#FFC72C', '#5DBE3F', '#2FB5A5', '#6CC8FF', '#3E9DF2', '#9B5CE0', '#FF7EB6', '#A0522D', '#FFFFFF', '#3b3b3b'];

export function sonucEkrani(app: Uygulama, p: { id: string; mod: Mod; cizgiler: Cizgi[]; hata?: number; tam?: boolean }): Ekran {
  const r = resim(p.id) ?? RESIMLER[0];
  const sonuc = puanla(r, p.cizgiler.map((c) => c.noktalar), p.mod, yas());
  // Nokta birleştirmede çizgi zaten düzgün çıkar; yıldızı yanlış başlangıç sayısı belirler
  if (p.mod === 'nokta' && p.hata !== undefined) sonuc.yildiz = Math.min(sonuc.yildiz, p.hata <= 2 ? 3 : p.hata <= 6 ? 2 : 1) as typeof sonuc.yildiz;
  // 3 yaş: yolun tamamını boyadıysa resim her durumda canlanır
  if (p.tam && !canlanirMi(sonuc.yildiz)) sonuc.yildiz = 2;
  yildizKaydet(p.mod, r.id, sonuc.yildiz);
  // en uzun çizginin rengi
  const ana = [...p.cizgiler].sort((a, b) => b.noktalar.length - a.noktalar.length)[0];
  // Çocuğun çizgisi toparlanır: onun çizgisi ama kitaptaki gibi temiz
  const guzel = toparla(r, p.cizgiler.map((c) => c.noktalar), sonuc.donusum);
  const parcalar = parcalaraBol(r, guzel, sonuc.donusum);
  const cizimAyar = { kalinlik: ana?.kalinlik ?? 0.025, renk: ana?.renk ?? r.renk };
  const canli = canliCizim(r, parcalar, sonuc.donusum, cizimAyar);
  const sh = sahne(r);
  sh.append(canli.el);
  // Mino sahnenin köşesinde: yıldızlara sevinir, canlanan resme şaşırıp dans eder
  const yuva = yoldasYuvasi('cc-sonuc-mino');
  const kutu = h('div.cc-sonuc-kutu', {}, sh, yuva.el);
  const cizgiler = guzel.map((n, i) => ({ n, kalinlik: p.cizgiler[i].kalinlik }));
  const konturlar = guzel.map((n) => ({ n, kalinlik: canli.kontur }));

  const yildizlar = h('div.cc-yildizlar', { 'aria-label': `${sonuc.yildiz} yıldız`, 'data-yildiz': sonuc.yildiz });
  for (let i = 0; i < 3; i++) yildizlar.append(h('i.cift-yildiz', { html: YILDIZ }));

  const sonraki = SIRALI[(SIRALI.findIndex((x) => x.id === r.id) + 1) % SIRALI.length];
  const tekrar = h('button.dugme.cc-tekrar.od-rozet', { type: 'button', 'aria-label': 'Tekrar çiz', style: '--r:#FF8A2B' }, sablonSvg(r, { tur: 'acik' }), aracResmi(kalemResmi), svg(CIZIM.yeniden));
  tekrar.addEventListener('click', () => {
    efekt.secim();
    app.git('ciz', { id: r.id, mod: p.mod });
  });
  const ileri = h('button.dugme.cc-sonraki.od-rozet', { type: 'button', 'aria-label': 'Sonraki resim' }, resimCizimi(sonraki), svg(CIZIM.ileri));
  ileri.addEventListener('click', () => {
    efekt.secim();
    app.git('ciz', { id: sonraki.id, mod: p.mod });
  });
  const tamamla = h('button.od-genis.cc-tamamla', { type: 'button', 'aria-label': 'Tamamla', hidden: true }, h('span', {}, cevir('Tamamla', 'Finish')));
  tamamla.addEventListener('click', () => {
    efekt.secim();
    app.git('ciz', { id: r.id, mod: p.mod, devam: p.cizgiler, hata: p.hata });
  });
  // Nasıl çizdim? (çizimi sırayla yeniden çizer) ve paylaşılabilir kart
  let oynatim: AbortController | null = null;
  const nasil = yuvarlakDugme(CIZIM.oynat, 'Nasıl çizdim?', async () => {
    if (oynatim) { oynatim.abort(); return; }
    oynatim = new AbortController();
    nasil.setAttribute('aria-pressed', 'true');
    nasil.querySelector('.ikon')!.innerHTML = CIZIM.duraklat;
    await tekrarOynat(sh, p.cizgiler, oynatim.signal);
    nasil.setAttribute('aria-pressed', 'false');
    nasil.querySelector('.ikon')!.innerHTML = CIZIM.oynat;
    oynatim = null;
  }, 'kucuk cc-nasil od-rozet');
  const defter = sv('svg', { viewBox: '0 0 1 1', class: 'cc-defter', 'aria-hidden': 'true' });
  for (const c of p.cizgiler) {
    defter.append(sv('path', { d: yolD(c.noktalar), stroke: c.renk, 'stroke-width': Math.max(.032, c.kalinlik), fill: 'none', 'stroke-linecap': 'round' }));
  }
  nasil.prepend(defter, aracResmi(kalemResmi));
  // Paylaşım (Mesajlar, e-posta…) uygulamadan dışarı çıkar: iki saniye basılı tutulur, parmak kalkınca açılır
  const kart = basiliTutDugmesi({ etiket: 'Kartımı paylaş, basılı tut', simge: ISARET.paylas, sinif: 'cc-kart', birakinca: true }, async () => {
    kart.disabled = true;
    try {
      const b = await kartYap({ svg: canli.el, sahneUrl: SAHNE_RESIM[`../../assets/sahne/${r.sahne}.webp`], baslik: S.benim[r.id] ?? r.ad, yildiz: sonuc.yildiz });
      const d = await kartPaylas(b, `${r.id}-kartim.png`);
      if (d === 'goster') app.kok.append(kartPenceresi(b));
    } finally {
      kart.disabled = false;
    }
  });
  kart.hidden = true;
  // Canlanan resim müzeye asılır; düğme o an belirir
  const muzeD = yuvarlakDugme(CIZIM.album, 'Müzem', () => app.git('muze'), 'kucuk cc-muze-dugme od-rozet');
  muzeD.prepend(aracResmi(MUZE_RESMI));
  muzeD.hidden = true;
  // Sihirli hâl: çizim, çocuğun boyasıyla renklenen kitap illüstrasyonuna dönüşür (tekrar dokununca geri döner)
  const gercekUrl = GERCEK_RESIM[`../../assets/canlan/${r.id}.webp`];
  let gercekte = false;
  let gercekVeri: string | null = null;
  let sihirNo = 0;
  const sihirDugme = yuvarlakDugme(CIZIM.yildiz, 'Sihirli hâli', async () => {
    if (!gercekUrl) return;
    oynatim?.abort();
    gercekte = !gercekte;
    const no = ++sihirNo;
    sihirDugme.classList.toggle('acik', gercekte);
    if (!gercekte) {
      canli.gercek(null);
      efekt.dokunma();
      return;
    }
    gercekVeri ??= await veriAdresi(gercekUrl).catch(() => gercekUrl);
    // beklerken yeniden dokunulduysa (kapatıldı / yeniden açıldı) son dokunuş geçerli
    if (no !== sihirNo) return;
    const anaParca = Object.keys(SUS[r.id]?.boya ?? {})[0];
    // Array.at iOS 15.4'ten önce yok
    const anaBoyalar = boyalar.filter((b) => b.parca === anaParca);
    const cocukRengi = anaBoyalar[anaBoyalar.length - 1]?.renk;
    const oneri = SUS[r.id]?.boya[anaParca];
    canli.gercek(gercekVeri, { renkKaydir: cocukRengi && oneri ? tonFarki(cocukRengi, oneri) : 0, ayna: AYNALI.has(r.id) });
    efekt.kilitAcildi();
    const k = kutu.getBoundingClientRect();
    konfetiPatlat(app.kok, k.left + k.width / 2, k.top + k.height / 2, 40, 0.5);
  }, 'kucuk cc-sihir-dugme od-rozet');
  if (gercekUrl) sihirDugme.prepend(aracResmi(gercekUrl));
  sihirDugme.hidden = true;
  // Altı düğme yan yana ne yapacağını gizliyordu (14 Aralık): oyunda müze, tekrar ve sıradaki resim kalır
  const dugmeler = h('div.cc-sonuc-dugmeler', {}, h('div.ust-grup', {}, ...(TEST_MODU ? [nasil, sihirDugme, kart, muzeD] : [muzeD])), tamamla, tekrar, ileri);

  // --- Boyama
  const boyalar: Boya[] = [];
  const parcaSirasi = [...new Set(r.cizgiler.map((c) => c.parca))];
  // parçanın kendi çizgileri ve öndekilerle birlikte hâli (aynı dizi: maskesi bir kez hesaplanır)
  const kendiCizgi = parcaSirasi.map((p) => parcalar.filter((c) => c.parca === p).map((c) => ({ n: c.n, kalinlik: canli.kontur })));
  const onCizgi = parcaSirasi.map((_, no) => kendiCizgi.slice(no).flat());
  const gozCizgisi = parcaSirasi.flatMap((p, i) => (GOZ_PARCASI.test(p) ? kendiCizgi[i] : []));
  const parcaNo = (b: Boya) => parcaSirasi.indexOf(b.parca);
  /** Gösterilen boya konturu örtmez, köşede boşluk bırakmaz. Boyama bitince sonuç saklanır: canlanma ve müze aynısını kullanır */
  const sonHal = new WeakMap<Boya, Boya>();
  const kenarli = (b: Boya): Boya => {
    const hazir = boyuyor ? undefined : sonHal.get(b);
    if (hazir) return hazir;
    let maske = boyaKenari(b.maske, konturlar, BOYUT, onCizgi[parcaNo(b)]);
    // boyama bitince: aynı parçanın en alttaki boyası öndeki parçaların altına uzanır
    if (boyuyor) return { ...b, maske };
    if (!GOZ_PARCASI.test(b.parca)) maske = gozAltiniDoldur(maske, gozCizgisi);
    const enAlt = boyalar.find((x) => x.parca === b.parca) === b;
    const son = { ...b, maske: enAlt ? altinaUzat(maske, kendiCizgi[parcaNo(b)], boyalar.filter((x) => parcaNo(x) > parcaNo(b)).map((x) => x.maske)) : maske };
    sonHal.set(b, son);
    return son;
  };
  let boyaRengi = SUS[r.id]?.boya[Object.keys(SUS[r.id]?.boya ?? {})[0]] ?? '#FFC72C';
  let boyuyor = false;
  const parcaCiz = (parca: string) => {
    const liste = boyalar.filter((b) => b.parca === parca);
    geriAl.classList.toggle('bos', !TEST_MODU && !boyalar.length);
    canli.boyaKoy(parca, liste.length ? boyaResmi(liste.map(kenarli), BOYUT, canli.boyaPikseli()).toDataURL() : null);
    // Önizlemede hazır elmanın rengi yerine çocuğun kendi kâğıdı görünür.
    if (boyuyor) {
      const kucuk = defter.cloneNode(true) as SVGSVGElement;
      kucuk.setAttribute('class', 'cc-sablon');
      for (const resim of Array.from(canli.el.querySelectorAll('.cc-boya-resim')).reverse()) {
        const kat = resim.cloneNode(true) as SVGImageElement;
        kat.removeAttribute('class');
        kucuk.prepend(kat);
      }
      canlandir.replaceChildren(kucuk, svg(CIZIM.yildiz));
    }
  };
  function boyaBirak(x: number, y: number, renk: string) {
    if (!boyuyor) return;
    const rect = sh.getBoundingClientRect();
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return;
    const b = boyaBolgesi(r, cizgiler, sonuc.donusum, canli.noktaAl(x, y), BOYUT, parcalar);
    if (!b) { efekt.dokunma(); return; }
    boyalar.push({ ...b, renk });
    parcaCiz(b.parca);
    if (hedef !== canlandir) {
      el.classList.add('boya-suruldu');
      parlat(canlandir);
    }
    efekt.yapis();
  }
  const firca = h('div.cc-tasinan-boya', { hidden: true, 'aria-hidden': 'true' }, aracResmi(fircaResmi));
  let tasima: { id: number; x: number; y: number } | null = null;
  const palet = h('div.cc-palet.cc-boya-palet', { role: 'radiogroup', 'aria-label': 'Boyalar' });
  for (const renk of BOYALAR) {
    const b = h(`button.cc-boya${renk === boyaRengi ? '.secili' : ''}`, { type: 'button', style: `--r:${renk}`, 'aria-label': 'Boya rengi', 'data-renk': renk });
    b.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || !boyuyor || e.button !== 0) return;
      b.setPointerCapture(e.pointerId);
      tasima = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    b.addEventListener('pointermove', (e) => {
      if (tasima?.id !== e.pointerId) return;
      if (firca.hidden && Math.hypot(e.clientX - tasima.x, e.clientY - tasima.y) < 7) return;
      firca.hidden = false;
      firca.style.setProperty('--r', renk);
      const alan = el.getBoundingClientRect();
      firca.style.transform = `translate(${e.clientX - alan.left}px,${e.clientY - alan.top}px)`;
    });
    const renkSec = () => {
      boyaRengi = renk;
      palet.querySelectorAll('.secili').forEach((x) => x.classList.remove('secili'));
      b.classList.add('secili');
    };
    const birak = (e: PointerEvent) => {
      if (tasima?.id !== e.pointerId) return;
      tasima = null;
      const suruklendi = !firca.hidden;
      firca.hidden = true;
      if (suruklendi && e.type === 'pointerup') {
        renkSec();
        boyaBirak(e.clientX, e.clientY, renk);
      }
    };
    b.addEventListener('pointerup', birak);
    b.addEventListener('pointercancel', birak);
    b.addEventListener('lostpointercapture', birak);
    b.addEventListener('click', () => {
      renkSec();
      efekt.dokunma();
    });
    palet.append(b);
  }
  const geriAl = yuvarlakDugme(CIZIM.geriAl, 'Boyayı geri al', () => {
    if (!boyalar.length) return;
    new Set(boyalar.splice(-1).map((b) => b.parca)).forEach(parcaCiz);
  }, 'kucuk');
  function eksikBoyalariBul() {
    const yeni = sihirliBoya(r, cizgiler, sonuc.donusum, BOYUT, parcalar);
    for (const boya of yeni) {
      const tam = boya.maske.reduce((a, v) => a + v, 0);
      for (const eski of boyalar) {
        // çocuğun boyadığı yer hangi parçadan sayılırsa sayılsın onun renginde kalır
        for (let i = 0; i < boya.maske.length; i++) if (eski.maske[i]) boya.maske[i] = 0;
      }
      // çocuk parçanın çoğunu boyadıysa kalan kırıntı da onun rengi olur
      const onun = boyalar.filter((b) => b.parca === boya.parca).pop();
      if (onun && boya.maske.reduce((a, v) => a + v, 0) < tam * 0.25) boya.renk = onun.renk;
    }
    return yeni.filter((b) => b.maske.includes(1));
  }
  // silinecek boya yokken düğme görünmez
  geriAl.classList.toggle('bos', !TEST_MODU);
  const canlandir = h('button.dugme.cc-canlandir.od-rozet', { type: 'button', 'aria-label': 'Canlandır' }, resimCizimi(r), svg(CIZIM.yildiz));
  const boyaCubugu = h('div.cc-boya-cubugu', { hidden: true }, palet, h('div.cc-boya-arac', {}, geriAl, canlandir));
  dugmeler.hidden = true;

  let canlandi = false;
  let sonDokunus = 0;
  sh.addEventListener('pointerdown', (e) => {
    // canlandıktan sonra: dokununca hafif tepki + resmin sesi
    if (canlandi) {
      const simdi = performance.now();
      if (simdi - sonDokunus < 350) return;
      sonDokunus = simdi;
      canli.dokun();
      void resimSesi(r.id);
      if (Math.random() < 0.5) yuva.yap((y) => y.sevin());
      return;
    }
    boyaBirak(e.clientX, e.clientY, boyaRengi);
  });

  let kapandi = false;
  let bitirBoya: () => void = () => undefined;
  let eksikParmak: { kapat(): void } | null = null;
  // Tek hedef: ilk boyadan sonra "Canlandır", canlanınca sıradaki resim; kendi kenarından parlar, boş yere dokununca yeniden (parlat.ts)
  let hedef: HTMLElement | null = null;
  let davetiKapat: () => void = () => undefined;
  const parlat = (e: HTMLElement | null, ilk = 600) => {
    davetiKapat();
    hedef = e;
    if (e) davetiKapat = dokunDaveti(el, () => (hedef ? [hedef] : []), { ilk, ara: 1900 });
  };
  void (async () => {
    await bekle(sure(350));
    // Yıldız ödülü: her yıldız resmin ortasından tek tek uçup yerine konar, Mino sevinir
    const kutular = [...yildizlar.children] as HTMLElement[];
    for (let i = 0; i < sonuc.yildiz && !kapandi; i++) {
      await yildizUcur(app.kok, sh, kutular[i], i);
      if (kapandi) return;
      yuva.yap((y) => (i === 2 ? y.dans() : y.sevin()));
      await bekle(sure(tamHareket() ? 120 : 380));
    }
    if (kapandi) return;
    const canlanir = canlanirMi(sonuc.yildiz);
    if (!canlanir) {
      dugmeler.hidden = false;
      canli.hayalet(sonuc.eksik.length ? sonuc.eksik : 'hepsi');
      tekrar.classList.add('vurgu');
      // Mino eksik parçayı nazikçe gösterir: o yana seker, yüzüyle bakar; beyaz parmak hayalet çizginin üstünden bir kez
      // geçer (söz yok; anlatıcının "bir daha deneyelim"i). Yol bulunamazsa eski teselli.
      const yol = eksikYolu(canli.el);
      if (yol) {
        yuva.yap((y) => y.goster(yol.orta.x, sure(1400 + Math.max(2, yol.yollar.length) * 1850)));
        eksikParmak = eksikGoster(sh, yol.yollar);
      } else yuva.yap((y) => y.nazik());
      await konus([sonuc.yildiz ? S.yildiz[String(sonuc.yildiz)] : '', S.tekrar]);
      return;
    }
    // Boyama: çocuk resmin içini boyar, sonra "Canlandır"
    boyuyor = true;
    boyaCubugu.hidden = false;
    // el, ilk boya sürülene kadar resmin ortasını, sonra "Canlandır"ı gösterir
    const boyaYeri = h('i.cc-boya-yeri', { 'data-el-noktasi': '' });
    sh.append(boyaYeri);
    sh.addEventListener('pointerup', () => boyalar.length && boyaYeri.remove());
    palet.addEventListener('pointerup', () => boyalar.length && boyaYeri.remove());
    sh.classList.add('boyaniyor');
    void konus([S.yildiz[String(sonuc.yildiz)], S.boya]);
    await new Promise<void>((coz) => {
      bitirBoya = coz;
      canlandir.addEventListener('click', () => coz(), { once: true });
    });
    if (kapandi) return;
    parlat(null);
    boyaYeri.remove();
    boyuyor = false;
    tasima = null;
    firca.hidden = true;
    boyaCubugu.hidden = true;
    dugmeler.hidden = false;
    sh.classList.remove('boyaniyor');
    // boyanmamış yerler sihirle renklenir (çocuk bir renk seçtiyse ana parça o renk olur)
    const oneri = SUS[r.id]?.boya ?? {};
    const anaParca = Object.keys(oneri)[0];
    const kendiRengi = !boyalar.length && ana?.renk && ana.renk !== r.renk ? ana.renk : null;
    const oto = eksikBoyalariBul()
      .map((b) => (kendiRengi && b.parca === anaParca ? { ...b, renk: kendiRengi } : b));
    if (oto.length) {
      boyalar.push(...oto);
    }
    new Set(boyalar.map((b) => b.parca)).forEach(parcaCiz);
    // Sinematik canlanma: Mino şaşırır, kâğıt iki yana açılır, ortadan ışık hüzmesi, kamera sahneye yaklaşır
    yuva.yap((y) => y.sasir());
    sinematikAcilis(sh, canli.el);
    sh.classList.add('canli');
    canli.susGoster();
    canli.baslat();
    canlandi = true;
    kart.hidden = false;
    sihirDugme.hidden = !gercekUrl;
    resimSesiHazirla(r.id);
    efekt.kilitAcildi();
    const k = kutu.getBoundingClientRect();
    konfetiPatlat(app.kok, k.left + k.width / 2, k.top + k.height / 2, sonuc.yildiz === 3 ? 110 : 45, sonuc.yildiz === 3 ? 1 : 0.6);
    window.setTimeout(() => !kapandi && yuva.yap((y) => y.dans()), sure(1200));
    // müzeye as (yalnız bu cihazda)
    muzeyeAs({ resim: r.id, mod: p.mod, yildiz: sonuc.yildiz, donusum: sonuc.donusum, kalinlik: cizimAyar.kalinlik, renk: cizimAyar.renk, parcalar, boyalar: boyalar.map(kenarli) });
    muzeD.hidden = false;
    muzeD.classList.add('yeni');
    if (r.id === 'roket') {
      kutu.append(h('button.yr-git.od-rozet', { type: 'button', 'aria-label': cevir('Roketimle Yıldız Rotası’na git', 'Fly my rocket on the Star Trail'),
        onclick: () => app.git('yildiz-rotasi') }, h('img', { src: yildizKapak, alt: '' }), svg(CIZIM.oynat)));
    }
    await konus(S.canlaniyor);
    if (kapandi) return;
    if (sonuc.eksik.length) {
      canli.hayalet(sonuc.eksik);
      tamamla.hidden = false;
      tamamla.classList.add('vurgu');
      await konus(S.eksik);
    } else ileri.classList.add('vurgu');
    parlat(sonuc.eksik.length ? tamamla : ileri, 300);
  })();

  const el = h(
    'div.cc-sonuc',
    { 'data-yildiz': sonuc.yildiz, 'data-puan': sonuc.puan.toFixed(2), 'data-eksik': sonuc.eksik.join(',') },
    h('div.ust-cubuk', {}, yuvarlakDugme(CIZIM.geri, 'Ana ekran', () => app.git('acilis')), yildizlar, yuvarlakDugme(CIZIM.album, 'Resimler', () => app.git('liste'))),
    kutu,
    boyaCubugu,
    firca,
    dugmeler,
  );
  return {
    el,
    kapat() {
      kapandi = true;
      parlat(null);
      oynatim?.abort();
      bitirBoya();
      eksikParmak?.kapat();
      canli.durdur();
      yuva.kapat();
    },
  };
}

/** Bir yıldız sahnenin ortasından kavis çizerek üst çubuktaki yerine uçar; varınca dolar ve halka yayar. */
async function yildizUcur(kok: HTMLElement, kaynak: HTMLElement, hedef: HTMLElement, sira: number) {
  if (!tamHareket()) {
    hedef.classList.add('dolu');
    efekt.yildiz(sira);
    return;
  }
  const a = kaynak.getBoundingClientRect();
  const b = hedef.getBoundingClientRect();
  const boy = b.width;
  const ucan = h('div.cc-ucan-yildiz', { html: ISARET.yildizDolu, 'aria-hidden': 'true', style: `width:${boy}px;height:${boy}px` });
  kok.append(ucan);
  const x0 = a.left + a.width / 2 - boy / 2;
  const y0 = a.top + a.height * 0.45 - boy / 2;
  const x1 = b.left;
  const y1 = b.top;
  const tepe = Math.min(y0, y1) - 70;
  efekt.dagit();
  const anim = ucan.animate(
    [
      { transform: `translate(${x0}px, ${y0}px) scale(0.2) rotate(-90deg)`, opacity: 0 },
      { transform: `translate(${x0}px, ${y0 - 30}px) scale(1.7) rotate(0deg)`, opacity: 1, offset: 0.25 },
      { transform: `translate(${(x0 + x1) / 2 + (sira - 1) * 40}px, ${tepe}px) scale(1.35) rotate(200deg)`, opacity: 1, offset: 0.62 },
      { transform: `translate(${x1}px, ${y1}px) scale(1) rotate(360deg)`, opacity: 1 },
    ],
    { duration: 720, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'forwards' },
  );
  await anim.finished.catch(() => undefined);
  ucan.remove();
  hedef.classList.add('dolu', 'patla');
  efekt.yildiz(sira);
}

/** Canlanma anı: kâğıt açılırken ışık hüzmesi, arka plan ve çizim farklı hızda yaklaşır (derinlik). */
function sinematikAcilis(sh: HTMLElement, cizim: SVGSVGElement) {
  if (!tamHareket()) return;
  sh.classList.add('isik-patla');
  const arka = sh.querySelector<HTMLElement>('.cc-sahne-arka');
  arka?.animate([{ transform: 'scale(1.22)' }, { transform: 'scale(1.06)', offset: 0.55 }, { transform: 'scale(1)' }], { duration: 2200, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
  cizim.animate(
    [
      { transform: 'scale(0.82) translateY(3%)' },
      { transform: 'scale(1.07) translateY(-1%)', offset: 0.55 },
      { transform: 'none' },
    ],
    { duration: 1500, easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)' },
  );
  sh.animate([{ transform: 'scale(0.97)' }, { transform: 'scale(1.025)', offset: 0.45 }, { transform: 'none' }], { duration: 1100, easing: 'ease-out' });
}
