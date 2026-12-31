/**
 * Bölüm 2: Şşş, Lokum Uyuyor! (23 Aralık'ta baştan kuruldu; öykünün omurgası ekip/senaryo/ege-duzeltme.md)
 * Tek hedef: "Anne dinlensin. Lokum ne istiyor, bulalım!" Kamera hep işin olduğu yerde; tur 90 saniye civarı.
 *   1 anne yorgun: battaniyeyi ört
 *   2 Lokum aç: ilk kaşığı üfle ve ver; ikincide ağzını kapatır, kaşık uçak olur; pırrt, Mino'nun yüzünü sil
 *   3 sıkılmış: sepetten kuklalar çıkar, civciv ince, ayı kalın konuşur; kahkaha anneyi uyandırır: "beş dakika daha"
 *   4 anne Lokum'u beşiğe taşır; emzik, battaniye, lamba, perde (perdeden tüy düşer)
 *   5 beşiği salla (ya da kısık sesle söyle): ninni çalar, yıldızlar yanar
 *   6 tüy Mino'nun burnuna konar: burnu tut (hıpşu) ya da HAPŞU
 *   7 iyi geceler öpücüğü; anne kanepede herkese sarılır
 * Her sesli işin parmakla karşılığı var, hiçbir yerde kilitlenmez. 2-3-4 yaş kolay, 5-6 yaş zor (egeAyar).
 */
import E from '../../content/macera-ege.json';
import { efekt, konus, MACERA_SESI } from '../../src/audio/ses';
import { sus } from '../../src/audio/konusma';
import { DosyaMuzik, fonDosyasi } from '../../src/audio/dosya-muzik';
import { sarkiSesiAyarla } from '../../src/audio/sarki-kayit';
import { muzikBaslat, muzikDurdur } from '../../src/audio/muzik';
import { ingilizce } from '../../src/dil';
import { durum } from '../../src/engine/ilerleme';
import { h, sure, TEST_MODU } from '../../src/ui/dom';
import '../../src/ui/ortak-dugme.css';
import { Perde, Ufleme } from './gorev';
import { kulak } from './kulak';
import { BesikHareketi } from './ege-besik';
import type { BolumArayuz } from './dogumgunu';
import { BURUN_TUT, buharSonme, egeAyar, IPUCU_SURE, ninni, Salinim, SERT_GUC, SERT_SURE } from './ege-mantik';
import * as S from './ege-ses';
import { SesSeviyesi } from './ege-seviye';
import { Ipucu, parmak, Surukle, tasi, type Hedef } from './ege-surukle';
import { adres, bolge, cizimleriHazirla, Cizim, esya, Kamera, ODA, type Alan, type Tuval } from './ege-sahne';
import SOZSUZ from '../../assets/muzik/ninni-sozsuz.mp3?url';
import NINNI_SESI from '../../assets/muzik/ninni-sozlu.mp3?url';
import KALP from '../../assets/doktor/boya/kalp-0.webp';
import './ege.css';

const BUHAR = Object.values(import.meta.glob<string>('../../assets/doktor/ates/buhar-*.webp', { eager: true, query: '?url', import: 'default' }));
const M = E.mino;
const A = E.anne;
const IPTAL = Symbol('iptal');
const kutu = (el: Element) => () => el.getBoundingClientRect();

const LOKUM = [1100, 1500] as const;
const BESIK = [1500, 1200] as const;
const KANEPE = [2200, 1600] as const;
// Sol kulak tepesi, 840 × 1560 kaynakta. Tüyün sapı her pozda aynı kulağa değer.
const KULAK = [
  [94, 72], [84, 145], [78, 116], [75, 230], [96, 284], [90, 359],
  [85, 72], [86, 347], [85, 364], [86, 306], [84, 290], [67, 80],
] as const;
const UYKU = KULAK.map((_, i) => `mino-uyku-${i}`);
const MINO: Tuval = {
  'mino-0': [420, 780], 'mino-1': [420, 780], 'mino-2': [420, 780], 'mino-4': [425, 804], 'mino-5': [529, 805],
  ...Object.fromEntries(UYKU.map(ad => [ad, [420, 780] as const])),
  'mino-ufle': [420, 780], 'mino-mamali': [420, 780], 'mino-tuy': [420, 780], 'mino-burun-tut': [421, 780], 'mino-hapsu': [556, 780], 'mino-atla': [700, 700],
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`mino-yuru-${i}`, [550, 780] as const])),
};
const ayni = <T extends string>(t: readonly [number, number], ...adlar: T[]) => Object.fromEntries(adlar.map((a) => [a, t])) as Record<T, readonly [number, number]>;

/** Mino'nun burnu (çizimin içinde) */
const BURUN = [0.46, 0.343] as const;

/** Kanepenin sağ kolçağında Mino'nun kıvrıldığı yer (orta x, alt çizgi) */
const KOLCAK = [3099, 986] as const;

/** Son sahnede kanepe beşiğin yanındadır: Lokum da herkesle aynı karede uyur */
const SON_YER = { kanepe: { x: 2610, alt: 1480, boy: 930 }, besik: { x: 3670, alt: 1450, boy: 760 } };

/** Oda birimiyle yerler */
const ZEMIN = 1410;
const YER = {
  kanepe: { x: 1195, alt: 1480, boy: 980 },
  lokum: { x: 2390, alt: 1445, boy: 850 },
  mila: { x: 1955, alt: 1430, boy: 874 },
  zipzip: { x: 2825, alt: 1430, boy: 813 },
  sepet: { x: 2390, y: 1290, w: 320 },
  besik: { x: 3600, alt: 1440, boy: 800 },
  lamba: { x: 4570, y: 640, w: 290 },
  pencere: { x: 2830, y: 400, w: 660 },
};
/** Geniş telefonda kukla sahnesi: Mino da yarım kesilmeden karede durur */
const KUKLA_TELEFON: Alan = { l: 1340, r: 3060, u: 585, a: 1270 };
/** Kameranın baktığı yerler: yatay ekran ve dik ekran */
const BAK: Record<'anne' | 'mama' | 'mino' | 'kukla' | 'kalk' | 'tasi' | 'besik' | 'kuklaYakin' | 'anneYakin' | 'lamba' | 'pencere' | 'ninni' | 'burun' | 'son', [Alan, Alan]> = {
  anne: [{ l: 540, r: 2710, u: 590, a: 1440 }, { l: 690, r: 1560, u: 560, a: 1465 }],
  anneYakin: [{ l: 540, r: 1560, u: 610, a: 1270 }, { l: 560, r: 1400, u: 590, a: 1330 }],
  mama: [{ l: 1740, r: 2820, u: 585, a: 1290 }, { l: 1840, r: 2840, u: 575, a: 1440 }],
  mino: [{ l: 1580, r: 2720, u: 585, a: 1330 }, { l: 1660, r: 2700, u: 575, a: 1440 }],
  kukla: [{ l: 1700, r: 3080, u: 585, a: 1475 }, { l: 1895, r: 2895, u: 560, a: 1475 }],
  kuklaYakin: [{ l: 1740, r: 3040, u: 585, a: 1270 }, { l: 1895, r: 2895, u: 560, a: 1475 }],
  // anne kalkıp Lokum'u taşırken başı da görünsün
  kalk: [{ l: 1700, r: 3080, u: 340, a: 1475 }, { l: 1930, r: 2850, u: 340, a: 1475 }],
  tasi: [{ l: 2850, r: 4250, u: 270, a: 1470 }, { l: 3000, r: 4050, u: 370, a: 1470 }],
  besik: [{ l: 2710, r: 4250, u: 580, a: 1470 }, { l: 3140, r: 4120, u: 580, a: 1470 }],
  lamba: [{ l: 3440, r: 4760, u: 400, a: 1400 }, { l: 3900, r: 4790, u: 400, a: 1400 }],
  pencere: [{ l: 2680, r: 4100, u: 250, a: 1350 }, { l: 2390, r: 3270, u: 30, a: 1250 }],
  ninni: [{ l: 2900, r: 4300, u: 330, a: 1470 }, { l: 3170, r: 4040, u: 330, a: 1470 }],
  burun: [{ l: 2495, r: 3795, u: 600, a: 1460 }, { l: 2540, r: 3400, u: 600, a: 1460 }],
  son: [{ l: 1982, r: 4138, u: 590, a: 1490 }, { l: 2110, r: 3110, u: 590, a: 1490 }],
};

export async function egeUyuyor(kok: HTMLElement, ui: BolumArayuz): Promise<void> {
  const ayar = egeAyar(durum.i.yas ?? 4);
  const buyuk = ayar.yavasUfle;
  const mik = () => kulak.acik && !TEST_MODU;

  // ================================================================ oda
  const dunya = h('div.eg-dunya');
  const on = h('div.eg-on');
  const sahne = h('div.eg-sahne', {}, dunya, on);
  const oda = (ad: string, sag: boolean, gece: boolean) => h(`img.eg-oda${gece ? '.eg-gece-kati' : ''}`, { src: adres(ad), alt: '', draggable: 'false', style: `left:${sag ? ODA.en / 2 - 2 : 0}px` });
  dunya.append(oda('oda-sol-gunduz', false, false), oda('oda-sag-gunduz', true, false), oda('oda-sol-gece', false, true), oda('oda-sag-gece', true, true),
    // dik ekranda duvar yukarı doğru aynı renklerle sürer
    ...[false, true].map((sag) => { const el = oda(sag ? 'oda-sag-gece-ust' : 'oda-sol-gece-ust', sag, true); el.classList.add('eg-oda-ust'); return el; }));
  const ekle = <T extends HTMLElement | Cizim>(x: T, z?: number): T => {
    const el: HTMLElement = x instanceof Cizim ? x.el : (x as HTMLElement);
    if (z !== undefined) el.style.zIndex = String(z);
    dunya.append(el);
    return x;
  };
  kok.append(sahne);

  const pencere = ekle(esya('pencere', adres('pencere-gunduz'), YER.pencere.x, YER.pencere.y, YER.pencere.w, 1));
  pencere.append(h('img.eg-resim.eg-gece-kati', { src: adres('pencere-gece'), alt: '', draggable: 'false' }));
  const perde = ekle(esya('perde', adres('perde-acik'), YER.pencere.x, YER.pencere.y, YER.pencere.w * 1.16, 2));
  const perdeKapali = h('img.eg-resim.eg-perde-kapali', { src: adres('perde-kapali'), alt: '', draggable: 'false' });
  perde.append(perdeKapali);
  const lamba = ekle(esya('lamba', adres('gece-lambasi'), YER.lamba.x, YER.lamba.y, YER.lamba.w, 3));
  lamba.append(h('img.eg-resim.eg-lamba-yanik', { src: adres('gece-lambasi-yanik'), alt: '', draggable: 'false' }));

  const kanepe = ekle(new Cizim('anne', "Kino'nun annesi", ayni(KANEPE, 'kanepe-anne-yorgun', 'kanepe-anne-uyku', 'kanepe-anne-ortulu', 'kanepe-anne-tekgoz', 'kanepe-bos', 'kanepe-sarilma-minosuz', 'kanepe-sarilma', 'kanepe-uyku'), YER.kanepe), 4);
  const lokum = ekle(new Cizim('bebek', 'Lokum', ayni(LOKUM, 'lokum-mama-agla', 'lokum-mama-bekle', 'lokum-mama-am', 'lokum-mama-cigne', 'lokum-mama-hayir', 'lokum-mama-puskurt', 'lokum-mama-gul', 'lokum-mama-esne', 'lokum-mama-bos'), YER.lokum), 5);
  const mino = ekle(new Cizim('mino', 'Mino', MINO, { x: 1960, alt: ZEMIN, boy: 690 }), 7);

  const kamera = new Kamera(sahne, dunya);
  const dik = () => (sahne.clientHeight || innerHeight) > (sahne.clientWidth || innerWidth);
  let bakis: keyof typeof BAK = 'anne';
  const telefon = () => (sahne.clientWidth || innerWidth) > (sahne.clientHeight || innerHeight) * 1.6;
  const bak = (ad: keyof typeof BAK, ms?: number) => {
    bakis = ad;
    return kamera.git(ad === 'kuklaYakin' && telefon() ? KUKLA_TELEFON : BAK[ad][dik() ? 1 : 0], ms);
  };
  // cihaz iş sırasında dönerse eşyalar da yeni ekranda görünen yerine geçer
  const yonler = new Set<() => void>();
  const yonle = (yerles: () => void) => {
    yerles();
    yonler.add(yerles);
    return () => void yonler.delete(yerles);
  };
  const koy = (el: HTMLElement, x: number, y: number, w?: number) => {
    el.style.setProperty('--x', String(x));
    el.style.setProperty('--y', String(y));
    if (w !== undefined) el.style.setProperty('--w', String(w));
  };
  let sonDik = false;
  const boyIzle = new ResizeObserver(() => {
    void bak(bakis, 0);
    if (dik() === sonDik) return;
    sonDik = dik();
    yonler.forEach((yerles) => yerles());
  });

  // ================================================================ akış
  const tikler = new Set<(dt: number) => void>();
  let iptaller: (() => void)[] = [];
  let kapandi = false;
  let onceki = performance.now();
  let raf = requestAnimationFrame(function d(t) {
    const dt = Math.min(0.1, Math.max(0, (t - onceki) / 1000));
    onceki = t;
    if (ui.kapandiMi() && !kapandi) {
      kapandi = true;
      iptaller.slice().forEach((f) => f());
    }
    tikler.forEach((f) => f(dt));
    raf = requestAnimationFrame(d);
  });
  const tik = (f: (dt: number) => void) => {
    tikler.add(f);
    return () => void tikler.delete(f);
  };
  /** Kurulan işi çözülene kadar bekler; bölüm kapanırsa IPTAL fırlatır, temizlik her durumda çalışır */
  function gorev<T>(kur: (coz: (v: T) => void) => void | (() => void)): Promise<T> {
    return new Promise<T>((cozP, redP) => {
      if (kapandi || ui.kapandiMi()) return redP(IPTAL);
      let temiz: void | (() => void);
      let bitti = false;
      const son = () => {
        if (bitti) return false;
        bitti = true;
        iptaller = iptaller.filter((f) => f !== iptal);
        if (typeof temiz === 'function') temiz();
        return true;
      };
      const iptal = () => void (son() && redP(IPTAL));
      iptaller.push(iptal);
      temiz = kur((v) => void (son() && cozP(v)));
      if (bitti && typeof temiz === 'function') temiz();
    });
  }
  const bekle = (ms: number) =>
    gorev<void>((coz) => {
      const t = setTimeout(() => coz(), sure(ms));
      return () => clearTimeout(t);
    });
  const canli = () => {
    if (kapandi || ui.kapandiMi()) throw IPTAL;
  };
  /** Testler ve parlayan hat için: şu anki iş ve sırayla parlayan hedefler */
  let parla = 0;
  const isYaz = (ad: string | null, ...hedefler: Element[]) => {
    clearInterval(parla);
    dunya.querySelectorAll('.eg-parla').forEach((e) => e.classList.remove('eg-parla'));
    if (!ad) {
      delete sahne.dataset.egGorev;
      ui.ipucu(null);
      return;
    }
    sahne.dataset.egGorev = ad;
    ui.ipucu(ad);
    if (!hedefler.length) return;
    let i = -1;
    const sira = () => {
      hedefler[i]?.classList.remove('eg-parla');
      i = (i + 1) % hedefler.length;
      hedefler[i].classList.add('eg-parla');
    };
    sira();
    if (hedefler.length > 1) parla = window.setInterval(sira, 1350);
  };

  // --- konuşma: cümleler sıraya girer, çocuk beklemeden oynayabilir
  let soz: Promise<void> = Promise.resolve();
  let agiz = 0;
  const minoPoz = (p: string, ms = 0) => {
    minoTemel = p;
    mino.goster(p, ms);
  };
  let minoTemel = 'mino-0';
  const soyle = (t: string, kim: 'mino' | 'anne' = 'mino', eskidi?: () => boolean): Promise<void> => {
    const benim = soz.then(async () => {
      if (kapandi || ui.kapandiMi() || eskidi?.()) return;
      ui.yazi(t);
      if (kim === 'mino' && !TEST_MODU) {
        let acik = false;
        agiz = window.setInterval(() => {
          if (minoTemel !== 'mino-0') return;
          acik = !acik;
          mino.goster(acik ? 'mino-2' : 'mino-0');
        }, 150);
      }
      try {
        await konus(t, MACERA_SESI[kim]);
      } finally {
        clearInterval(agiz);
        if (kim === 'mino') mino.goster(minoTemel);
      }
    });
    soz = benim.catch(() => undefined);
    return benim.then(canli);
  };
  /** Mino adım adım yürür; yolda başka poza geçerse adımlar durur */
  const minoYuru = async (x: number, ms: number) => {
    const yolda = () => minoTemel.startsWith('mino-yuru');
    let k = 0;
    mino.ic.style.scale = x < mino.yer.x ? '-1 1' : '';
    minoPoz('mino-yuru-0');
    adimSaati = window.setInterval(() => {
      if (yolda()) minoPoz(`mino-yuru-${(k = (k + 1) % 8)}`);
    }, sure(105));
    await mino.git(x, ms);
    clearInterval(adimSaati);
    mino.ic.style.scale = '';
    if (yolda()) minoPoz('mino-0');
  };
  let adimSaati = 0;
  // sakin dururken göz kırpar
  const kirp = window.setInterval(() => {
    if (minoTemel !== 'mino-0' || mino.poz !== 'mino-0') return;
    mino.goster('mino-1');
    setTimeout(() => mino.poz === 'mino-1' && mino.goster(minoTemel), 140);
  }, 3300);
  /** Cümle söylenirken iş başlar. Çocuk hızlıysa sırada bekleyen eski cümle atlanır, yalnız sonuncusu söylenir. */
  let sonArka = 0;
  const soyleArka = (t: string, kim?: 'mino' | 'anne') => {
    const no = ++sonArka;
    void soyle(t, kim, () => no !== sonArka).catch(() => undefined);
  };
  const cal = (f: () => void, ms = 700) => {
    kulak.sustur(ms);
    f();
  };

  const acik = new Set<{ kapat(): void }>();
  const surukle = (el: HTMLElement, hedefler: Hedef[], birak: (ad: string | null) => boolean | void, ek: { kaydir?: (x: number, y: number) => void; tut?: () => void } = {}) => {
    const s = new Surukle(el, { hedefler, birak, ...ek });
    acik.add(s);
    return s;
  };
  const ipucu = (kaynak: () => DOMRect, hedef?: () => DOMRect) => {
    const i = new Ipucu(() => parmak(on, kaynak, hedef), TEST_MODU ? 400 : IPUCU_SURE * 1000);
    acik.add(i);
    return i;
  };
  const birakHepsi = (...x: ({ kapat(): void } | null | undefined)[]) =>
    x.forEach((o) => {
      o?.kapat();
      if (o) acik.delete(o);
    });

  /** Ekran noktası → oda birimi */
  const odada = (x: number, y: number): [number, number] => {
    const r = dunya.getBoundingClientRect();
    const s = r.width / ODA.en;
    return [(x - r.left) / s, (y - r.top) / s];
  };
  /** Eşya bir noktaya yay çizerek atlar */
  const firlat = async (el: HTMLElement, x: number, y: number, ms: number, tepe = 260, don = 0, w?: number) => {
    const ic = el.firstElementChild as HTMLElement;
    ic.animate([{ transform: 'none' }, { transform: `translateY(-${tepe}px) rotate(${don / 2}deg)`, offset: 0.5, easing: 'ease-in' }, { transform: `rotate(${don}deg)` }], { duration: sure(ms), easing: 'ease-out' });
    await tasi(el, x, y, ms, w);
  };
  const sil = async (el: HTMLElement, ms = 260) => {
    await el.animate([{ opacity: 1, scale: '1' }, { opacity: 0, scale: '.7' }], { duration: sure(ms), fill: 'forwards', easing: 'ease-in' }).finished.catch(() => undefined);
    el.remove();
  };

  // --- müzik
  muzikDurdur();
  const fon = new DosyaMuzik(fonDosyasi('ege-fon'), 0.35);
  /** Mikrofonlu işte fon susar (kulak yalnız çocuğu duysun) */
  const sesliIs = async <T>(f: () => Promise<T>): Promise<T> => {
    if (mik()) fon.durdur();
    try {
      return await f();
    } finally {
      kulak.dinle(null);
      if (mik() && !kapandi) fon.baslat();
    }
  };

  // --- her an dokunulur: Mino gıdıklanır, uyuyan anne mırıldanır
  let minoBos = true;
  mino.el.addEventListener('pointerdown', () => {
    if (!minoBos || sahne.dataset.egGorev === 'burun') return;
    cal(() => S.kikir(0.3), 700);
    mino.oynat('zipla', 520);
  });

  // ================================================================ 1. Anne yorgun
  async function anneSahnesi() {
    sahne.dataset.egSahne = '1';
    minoBos = true;
    S.aglama(0.7);
    lokum.oynat('titre', 900);
    soyleArka(M.agliyor);
    await bekle(1900);
    kanepe.oynat('esne', 1300);
    await soyle(A.uzan, 'anne');
    S.pit();
    void kanepe.cokerek('kanepe-anne-uyku');
    // dik ekranda kanepenin önünde, görünen yerde durur
    const katliYer = (): [number, number, number] => (dik() ? [1370, 1330, 290] : [1640, 1240, 330]);
    const katli = ekle(esya('battaniye', adres('battaniye-anne'), ...katliYer(), 12, 'Battaniye'));
    const katliBirak = yonle(() => koy(katli, ...katliYer()));
    const govde = ekle(bolge('ort-yeri', 790, 800, 820, 480));
    soyleArka(M.battaniye);
    isYaz('battaniye', katli);
    let deneme = 0;
    await gorev<void>((coz) => {
      const ip = ipucu(kutu(katli), kutu(govde));
      const s = surukle(
        katli,
        [{ ad: 'anne', kutu: kutu(govde), pay: 0.12 }, { ad: 'mino', kutu: kutu(mino.el), pay: -0.15 }],
        (ad) => {
          // Mino'nun başına düşerse battaniye onun üstünde kalır, altından kıkırdar
          if (ad === 'mino' && ++deneme < 3) {
            ip.yanlis();
            katli.style.pointerEvents = 'none';
            void (async () => {
              await tasi(katli, ...mino.nokta(0.47, 0.17), 220, 380);
              cal(() => S.kikir(0.5), 900);
              soyleArka(M.ben_degil);
              await mino.oynat('gul', 900).finished.catch(() => undefined);
              {
                const [kx, ky, kw] = katliYer();
                await tasi(katli, kx, ky, 420, kw);
              }
              katli.style.pointerEvents = '';
            })();
            return true;
          }
          if (ad !== 'anne' && !(ad === null && !buyuk && ++deneme >= 2)) {
            ip.yanlis();
            return false;
          }
          coz();
          return true;
        },
      );
      return () => birakHepsi(s, ip);
    });
    isYaz(null);
    katliBirak();
    S.hisirti(true);
    await tasi(katli, 1215, 1020, 320, 620);
    void sil(katli, 300);
    govde.remove();
    kanepe.goster('kanepe-anne-ortulu', 340);
    kanepe.oynat('esne', 900);
    kanepe.el.classList.add('nefes');
    await bekle(700);
  }

  // ================================================================ 2. Lokum aç
  const agizYeri = () => lokum.nokta(0.507, 0.265);
  async function mamaSahnesi() {
    sahne.dataset.egSahne = '2';
    soyleArka(M.ne_istiyor);
    // Mino, Lokum'un soluna geçer
    const varis = bak('mama', 1200);
    mino.oynat('zipla', 420);
    void mino.git(dik() ? 2000 : 1925, 420);
    await varis;
    S.gurul();
    lokum.oynat('titre', 700);
    soyleArka(M.guruldu);
    await bekle(900);
    S.hisirti();
    lokum.goster('lokum-mama-bekle');
    lokum.oynat('zipla', 520);
    const [tx, ty] = lokum.nokta(0.8, 0.352);
    const kase = ekle(esya('kase', adres('kase'), tx, ty - 31, 240, 9));
    kase.animate([{ opacity: 0, translate: '0 -80px' }, { opacity: 1, translate: '0 0' }], { duration: sure(300), easing: 'cubic-bezier(.3,1.5,.6,1)' });
    S.klink();
    // kaşığın ucu kâsenin içinde durur
    const EV: [number, number] = [tx + 78, ty - 145];
    const kasik = ekle(esya('kasik', adres('kasik-dolu'), EV[0], EV[1], 230, 14, 'Kaşık'));
    const bos = h('img.eg-resim.eg-kasik-bos', { src: adres('kasik'), alt: '', draggable: 'false' });
    kasik.append(bos);
    const agiz = ekle(bolge('agiz', agizYeri()[0] - 130, agizYeri()[1] - 110, 260, 220));
    const doldur = (dolu: boolean) => kasik.classList.toggle('bos', !dolu);
    const yedir = async () => {
      lokum.goster('lokum-mama-am');
      const [ax, ay] = agizYeri();
      await tasi(kasik, ax + 84, ay - 48, 200, 260);
      S.am();
      doldur(false);
      lokum.goster('lokum-mama-cigne');
      lokum.oynat('gul', 700);
      await tasi(kasik, EV[0], EV[1], 380, 260);
    };

    // --- birinci kaşık: çok sıcak, üfle
    const buhar = h('div.eg-buhar', { 'aria-hidden': 'true' }, ...BUHAR.map((src, i) => h('img', { src, alt: '', style: `--i:${i}` })));
    kasik.append(buhar);
    minoPoz('mino-ufle');
    soyleArka(M.ufle);
    isYaz('ufle', kasik);
    let uctu = false;
    await sesliIs(() =>
      gorev<void>((coz) => {
        const u = new Ufleme(kulak.ayar, 0.5);
        let sicak = 1;
        let sert = 0;
        let mesgul = false;
        const ip = ipucu(kutu(kasik));
        const bas = (e: PointerEvent) => {
          if (!e.isPrimary || mesgul) return;
          e.preventDefault();
          u.bas();
        };
        const birak = () => u.birak();
        kasik.addEventListener('pointerdown', bas);
        addEventListener('pointerup', birak);
        addEventListener('pointercancel', birak);
        kulak.dinle((o) => u.kare(o));
        let fisSay = 0;
        const dur = tik((dt) => {
          u.tik(dt);
          const ufluyor = u.aktif && !mesgul;
          mino.el.classList.toggle('ufluyor', ufluyor);
          if (!ufluyor) return;
          ip.ilerle();
          fisSay -= dt;
          if (fisSay <= 0) {
            fisSay = 0.55;
            if (!mik()) S.fis();
          }
          sert = u.guc > SERT_GUC ? sert + dt : 0;
          // 5-6 yaş: çok sert üflenirse mama havalanır, geri kâseye düşer
          if (buyuk && !uctu && sert > SERT_SURE) {
            uctu = mesgul = true;
            void mamaUcsun().then(() => {
              mesgul = false;
              sert = 0;
            });
            return;
          }
          sicak = Math.max(0, sicak - dt * buharSonme(u.guc) * (TEST_MODU ? 3 : 1));
          buhar.style.setProperty('--sicak', sicak.toFixed(2));
          if (sicak <= 0) coz();
        });
        return () => {
          dur();
          birakHepsi(ip);
          kulak.dinle(null);
          kasik.removeEventListener('pointerdown', bas);
          removeEventListener('pointerup', birak);
          removeEventListener('pointercancel', birak);
          mino.el.classList.remove('ufluyor');
        };
      }),
    );
    async function mamaUcsun() {
      doldur(false);
      const [kx, ky] = [EV[0] - 84, EV[1] + 45];
      const top = ekle(esya('ucan-mama', adres('mama-leke-1'), kx, ky, 90, 16));
      S.cup();
      soyleArka(M.yavas);
      await firlat(top, tx, ty - 40, 900, 420, 360);
      S.pit();
      await sil(top, 120);
      doldur(true);
      buhar.style.setProperty('--sicak', '1');
    }
    buhar.remove();
    minoPoz('mino-0');
    soyleArka(M.ver);
    isYaz('ver', kasik);
    await gorev<void>((coz) => {
      const ip = ipucu(kutu(kasik), kutu(agiz));
      const s = surukle(
        kasik,
        [{ ad: 'agiz', kutu: kutu(agiz), pay: 0.35 }],
        (ad) => {
          if (ad) coz();
          else {
            lokum.goster('lokum-mama-bekle');
            ip.yanlis();
          }
          return !!ad;
        },
        { kaydir: (x, y) => lokum.goster(yakinMi(x, y, agizYeri(), 330) ? 'lokum-mama-am' : 'lokum-mama-bekle') },
      );
      return () => birakHepsi(s, ip);
    });
    isYaz(null);
    await yedir();
    // kaşık kâseye dalıp dolar
    await tasi(kasik, EV[0] - 10, EV[1] + 45, 200);
    S.pit();
    doldur(true);
    await tasi(kasik, EV[0], EV[1], 220);

    // --- ikinci kaşık: ağzını kapatır, kaşık uçak olur
    lokum.goster('lokum-mama-hayir');
    lokum.oynat('hayir', 700);
    S.vik();
    soyleArka(M.ucak);
    isYaz('ucak', kasik);
    await gorev<void>((coz) => {
      const GEREK = buyuk ? 2300 : 1300;
      let yol = 0;
      let acikSure = 0;
      let son: [number, number] | null = null;
      let sonBulut = 0;
      const tur = () => {
        // ipucu: kaşığın çevresinde daire
        const r = kasik.getBoundingClientRect();
        return new DOMRect(r.left - r.width * 0.5, r.top - r.height * 1.1, r.width, r.height);
      };
      const ip = ipucu(kutu(kasik), tur);
      const ic = kasik.firstElementChild as HTMLElement;
      const dur = tik((dt) => {
        if (acikSure <= 0) return;
        acikSure -= dt;
        if (acikSure <= 0) {
          // 5-6 yaş: ağız kısa süre açık kalır, geç kalınırsa yine kapanır
          yol = GEREK * 0.45;
          lokum.goster('lokum-mama-hayir');
          lokum.oynat('hayir', 500);
        }
      });
      const s = surukle(
        kasik,
        [{ ad: 'agiz', kutu: kutu(agiz), pay: 0.35 }],
        (ad) => {
          son = null;
          ic.style.rotate = '';
          if (ad && acikSure > 0) {
            coz();
            return true;
          }
          if (ad) {
            // kapalı ağza çarpar: vık
            S.vik();
            lokum.oynat('hayir', 500);
          }
          ip.yanlis();
          return false;
        },
        {
          kaydir: (x, y) => {
            const n = odada(x, y);
            if (son) {
              const dx = n[0] - son[0];
              const dy = n[1] - son[1];
              const m = Math.hypot(dx, dy);
              yol += m;
              if (m > 6) ic.style.rotate = `${Math.max(-26, Math.min(26, dy * 0.5)).toFixed(0)}deg`;
              if (yol - sonBulut > 260) {
                sonBulut = yol;
                efekt.ucus();
                ip.ilerle();
                const iz = ekle(esya('iz', BUHAR[2], n[0] + 60, n[1], 130, 13));
                void sil(iz, 600);
              }
            }
            son = n;
            if (yol >= GEREK && acikSure <= 0) {
              acikSure = buyuk ? 3.2 : 999;
              lokum.goster('lokum-mama-am');
              S.yildiz(3);
            }
          },
        },
      );
      return () => {
        dur();
        ic.style.rotate = '';
        birakHepsi(s, ip);
      };
    });
    isYaz(null);
    await yedir();
    void sil(kasik);
    void sil(kase);
    agiz.remove();
    await bekle(500);

    // --- pırrt! Mama Mino'nun yüzüne
    lokum.goster('lokum-mama-puskurt');
    cal(() => S.haha(1), 500);
    lokum.oynat('gul', 500);
    const [ax, ay] = agizYeri();
    const [mx, my] = mino.nokta(0.47, 0.29);
    await Promise.all(
      [1, 2, 3].map(async (i) => {
        const leke = ekle(esya('ucan-mama', adres(`mama-leke-${i}`), ax, ay, 80, 16));
        await firlat(leke, mx + (i - 2) * 70, my + (i % 2) * 40, 420 + i * 60, 90, 180);
        leke.remove();
      }),
    );
    S.cup();
    minoPoz('mino-mamali');
    mino.oynat('titre', 600);
    void bak('mino', 700);
    soyleArka(M.pirt);
    // kendi şakasına kendi güler
    setTimeout(() => {
      if (lokum.poz !== 'lokum-mama-puskurt') return;
      lokum.goster('lokum-mama-gul');
      lokum.oynat('gul', 900);
    }, sure(900));
    const [yx, yy] = mino.nokta(0.47, 0.29);
    const pecete = ekle(esya('pecete', adres('pecete'), yx + 330, yy + 260, 230, 15, 'Peçete'));
    const yuz = ekle(bolge('yuz', yx - 150, yy - 130, 300, 260));
    isYaz('sil', pecete);
    const temizYuz = h('img.eg-temiz', { src: adres('mino-0'), alt: '', draggable: 'false' });
    mino.ic.append(temizYuz);
    await gorev<void>((coz) => {
      let silinen = 0;
      let son: [number, number] | null = null;
      const ip = ipucu(kutu(pecete), kutu(yuz));
      const s = surukle(pecete, [], () => { son = null; }, {
        kaydir: (x, y) => {
          const n = odada(x, y);
          if (yakinMi(x, y, [yx, yy], 230) && son) {
            const once = Math.floor(silinen / 220);
            silinen += Math.hypot(n[0] - son[0], n[1] - son[1]);
            if (Math.floor(silinen / 220) > once) {
              S.sil();
              ip.ilerle();
            }
            temizYuz.style.opacity = Math.min(1, silinen / 950).toFixed(2);
            if (silinen > 950) coz();
          }
          son = n;
        },
      });
      return () => birakHepsi(s, ip);
    });
    isYaz(null);
    minoPoz('mino-5');
    temizYuz.remove();
    mino.oynat('zipla', 600);
    cal(() => S.pop(), 300);
    yuz.remove();
    void sil(pecete);
    await bekle(600);
    minoPoz('mino-0');
  }
  /** Ekran noktası, odadaki noktaya bu kadar yakın mı (oda birimi) */
  function yakinMi(x: number, y: number, [hx, hy]: [number, number], r: number) {
    const [a, b] = odada(x, y);
    return Math.hypot(a - hx, b - hy) < r;
  }

  // ================================================================ 3. Kuklalar
  let cocuklar: Cizim[] = [];
  /** Annenin adım saati */
  let yuru = 0;
  async function kuklaSahnesi() {
    sahne.dataset.egSahne = '3';
    lokum.goster('lokum-mama-bekle');
    // eller hep kuklalı: kuklalar sepetten fırlarken arkadaşlar da ekranın altından fırlar
    const cocuk = (ad: string, alt: string, tuval: Tuval, yer: { x: number; alt: number; boy: number }) => {
      const c = ekle(new Cizim(ad, alt, tuval, yer), 6);
      c.el.style.translate = '0 1200px';
      return c;
    };
    const mila = cocuk('mila', 'Mila', { 'mila-civciv-kapali': [900, 1560, 113], 'mila-civciv-acik': [900, 1560, 113] }, YER.mila);
    const zip = cocuk('zipzip', 'Zıpzıp', { 'zipzip-ayi-kapali': [900, 1560, 36], 'zipzip-ayi-acik': [900, 1560, 36] }, YER.zipzip);
    cocuklar = [mila, zip];
    yonle(() => {
      mila.koy(dik() ? { x: 2100, alt: 1485, boy: 725 } : YER.mila);
      zip.koy(dik() ? { x: 2690, alt: 1485, boy: 674 } : YER.zipzip);
    });
    // kanepenin önünde, Mila'nın soluna geçer (yatay telefonda tam görünür, tablette kadrajın dışında kalır)
    void minoYuru(1500, 900);
    // çocuk hızlıysa mama sahnesinden kalan cümle kesilir: yazı ve ses yeni işin olur
    sus();
    soyleArka(M.sikilmis);
    await bak('kukla', 1100);
    const { x: sx, y: sy, w: sw } = YER.sepet;
    const sepet = ekle(esya('sepet', adres('sepet'), sx, sy, sw, 11, 'Oyuncak sepeti'));
    sepet.animate([{ translate: '0 500px' }, { translate: '0 0' }], { duration: sure(420), easing: 'cubic-bezier(.3,1.4,.6,1)' });
    isYaz('sepet', sepet);
    await gorev<void>((coz) => {
      const ip = ipucu(kutu(sepet));
      sepet.addEventListener('pointerdown', () => coz(), { once: true });
      return () => birakHepsi(ip);
    });
    isYaz(null);
    // sepet zıplar: ördek vıklar, top seker, iki yandan arkadaşlar kuklalarıyla fırlar; Lokum'un ağzı açık kalır
    (sepet.firstElementChild as HTMLElement).animate([{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'translateY(-60px) scale(.95,1.08)' }, { transform: 'none' }], { duration: sure(520) });
    S.pop();
    const cikan = (ad: string, resim: string, w: number) => ekle(esya(ad, adres(resim), sx, sy - 150, w, 10));
    const ordek = cikan('ordek', 'ordek', 170);
    const top = cikan('top', 'top', 150);
    lokum.goster('lokum-mama-gul');
    lokum.oynat('zipla', 520);
    await Promise.all([
      firlat(ordek, sx - 250, 1370, 620, 260, -360).then(() => S.vik()),
      firlat(top, sx + 260, 1380, 700, 330, 360).then(() => S.pit()),
      mila.saklan(true, 460, 80).then(() => S.pop()),
      zip.saklan(true, 460, 260).then(() => S.pop()),
    ]);
    canli();
    lokum.goster('lokum-mama-bekle');

    void bak('kuklaYakin', 1200);
    void bekle(500).then(() => [sepet, ordek, top].forEach((e) => void sil(e)), () => undefined);

    // --- konuştur: her seferinde Lokum daha çok güler
    const KUKLA = {
      civciv: { c: mila, kapali: 'mila-civciv-kapali', acik: 'mila-civciv-acik', ses: S.cikcik },
      ayi: { c: zip, kapali: 'zipzip-ayi-kapali', acik: 'zipzip-ayi-acik', ses: S.ayiSesi },
    } as const;
    type Kukla = keyof typeof KUKLA;
    const konustur = async (k: Kukla, ses = KUKLA[k].ses) => {
      const { c, kapali, acik: ac } = KUKLA[k];
      cal(ses, 900);
      c.oynat('gul', 800);
      for (let i = 0; i < 4; i++) {
        c.goster(ac);
        await bekle(110);
        c.goster(kapali);
        await bekle(90);
      }
    };
    const sec = (istenen: Kukla) =>
      sesliIs(() =>
        gorev<Kukla>((coz) => {
          const p = new Perde(kulak.ayar, 280);
          let birikim = 0;
          let yanlis = 0;
          let mesgul = false;
          const hedef = KUKLA[istenen].c.el;
          const ip = ipucu(() => {
            const r = hedef.getBoundingClientRect();
            return new DOMRect(r.left + r.width * 0.3, r.top + r.height * 0.1, r.width * 0.4, r.height * 0.3);
          });
          const dene = (k: Kukla) => {
            if (mesgul) return;
            if (k !== istenen && ++yanlis < 3) {
              // yanlış kukla karışır: ayı cik cik der, civciv hırlar; Lokum şaşırır
              mesgul = true;
              ip.yanlis();
              soyleArka(k === 'ayi' ? M.ayi_cik : M.civciv_hirr);
              void konustur(k, k === 'ayi' ? S.cikcik : S.ayiSesi).then(() => (mesgul = false), () => undefined);
              return;
            }
            coz(k);
          };
          const mBas = () => dene('civciv');
          const zBas = () => dene('ayi');
          mila.el.addEventListener('pointerdown', mBas);
          zip.el.addEventListener('pointerdown', zBas);
          kulak.dinle((o) => {
            p.kare(o);
            const f = p.fark;
            if (!p.sesli || f === null) {
              birikim = Math.max(0, birikim - kulak.ayar.kare * 0.5);
              return;
            }
            birikim += kulak.ayar.kare;
            if (birikim < 0.45) return;
            birikim = 0;
            // 2-4 yaş: ses çıkarması yeter; 5-6 yaş: sesin incesi civciv, kalını ayı
            if (!buyuk) dene(istenen);
            else dene(f >= 0 ? 'civciv' : 'ayi');
          });
          return () => {
            birakHepsi(ip);
            mila.el.removeEventListener('pointerdown', mBas);
            zip.el.removeEventListener('pointerdown', zBas);
          };
        }),
      );
    for (const [i, istenen] of (['civciv', 'ayi'] as const).entries()) {
      soyleArka(M[istenen]);
      isYaz(istenen, KUKLA[istenen].c.el);
      const k = await sec(istenen);
      isYaz(null);
      await konustur(k);
      if (i) break;
      cal(() => S.kikir(0.5), 900);
      lokum.goster('lokum-mama-gul');
      lokum.oynat('gul', 800);
      await bekle(650);
      lokum.goster('lokum-mama-bekle');
    }
    // iki kukla burun buruna: Lokum katıla katıla güler, anne bir gözünü açar
    void konustur('civciv');
    void konustur('ayi');
    cal(() => S.haha(3), 1600);
    lokum.goster('lokum-mama-gul');
    lokum.oynat('gul', 1100);
    await bekle(1100);
    // eyvah, anne kıpırdadı: ikisi de aşağı saklanır
    S.hisirti(true);
    void Promise.all([mila.saklan(false, 380), zip.saklan(false, 380, 90)]).then(() => cocuklar.forEach((c) => c.el.remove()));
    lokum.goster('lokum-mama-bekle');
    await bekle(260);
    kanepe.goster('kanepe-anne-tekgoz', 200);
    void minoYuru(1380, 520);
    await bak('anneYakin', 800);
    await soyle(A.bes_dakika, 'anne');
    kanepe.goster('kanepe-anne-ortulu', 300);
    lokum.goster('lokum-mama-esne');
    lokum.oynat('esne', 1100);
    soyleArka(M.esnedi);
    await bak('kalk', 700);
    await bekle(350);
  }

  // ================================================================ 4. Yatak
  // beşik baştan beri halının üstündedir
  const besik = ekle(new Cizim('besik', 'Beşikte Lokum', { 'besik-bos': BESIK, 'besik-uyanik': BESIK, 'besik-emzik': BESIK, 'besik-ortulu': BESIK, 'besik-uyuyor': BESIK, 'besik-tekgoz': BESIK, 'besik-gulumse': BESIK }, YER.besik), 6);
  const EMZIK_YER: [number, number] = [3260, 1340];
  const ORTU_YER: [number, number] = [3960, 1330];
  async function yatakSahnesi() {
    sahne.dataset.egSahne = '4';
    // anne kanepeden kalkar, "şşt" yaparak Lokum'a yürür, eğilip kucağına alır
    kanepe.el.classList.remove('nefes');
    const anne = new Cizim('anne-yuruyor', "Kino'nun annesi", { 'anne-doner-0': [1100, 1900], 'anne-doner-1': [1100, 1900], 'anne-yatirir': [1100, 1900], 'anne-kucak-0': [1100, 1900], 'anne-kucak-1': [1100, 1900] }, { x: 1640, alt: 1440, boy: 1060 });
    await kanepe.cokerek('kanepe-bos');
    canli();
    ekle(anne, 8);
    let adim = 0;
    const adimla = (ad: string, ms: number) => {
      anne.ic.classList.add('yuruyor');
      yuru = window.setInterval(() => anne.goster(`${ad}-${(adim = 1 - adim)}`), sure(ms));
    };
    const dur = (poz: string) => {
      clearInterval(yuru);
      anne.ic.classList.remove('yuruyor');
      anne.goster(poz);
    };
    anne.ic.style.scale = '-1 1';
    anne.oynat('zipla', 320);
    adimla('anne-doner', 230);
    await anne.git(YER.lokum.x - 270, 1150);
    anne.ic.style.scale = '';
    dur('anne-yatirir');
    canli();
    await bekle(330);
    lokum.goster('lokum-mama-bos');
    anne.goster('anne-kucak-0');
    anne.oynat('zipla', 360);
    S.hisirti();
    soyleArka(A.yataga, 'anne');
    await bekle(420);
    adimla('anne-kucak', 300);
    void bak('tasi', 1700);
    minoBos = false;
    void minoYuru(2930, 2200);
    // beşiğin arkasına geçer
    anne.el.style.zIndex = '5';
    await anne.git(YER.besik.x - 110, 1700);
    dur('anne-yatirir');
    besik.goster('besik-uyanik');
    besik.oynat('zipla', 420);
    S.hisirti(true);
    await bekle(550);
    // Lokum'u uyandırmadan, parmak ucunda kanepesine döner
    adimla('anne-doner', 260);
    // beşiğin arkasından çıkınca mama sandalyesinin önünden geçer
    setTimeout(() => (anne.el.style.zIndex = '7'), sure(820));
    void anne.git(1700, 2600).then(() => {
      clearInterval(yuru);
      anne.el.remove();
      kanepe.goster('kanepe-anne-uyku');
    });
    // anne kadrajdan çıkarken başı kesilmesin
    void (async () => {
      await bekle(800);
      // çocuk o sırada bir şey taşıyorsa kamera bırakmasını bekler, eşya parmağın altından kaymaz
      while (sahne.querySelector('.tutuldu')) await bekle(80);
      await bak('besik', 1100);
    })().catch(() => undefined);
    canli();

    soyleArka(M.hazirla);
    // ilk karede yarım çizilmesin
    await cizimleriHazirla(['emzik', 'battaniye-ege']);
    canli();
    const emzik = ekle(esya('emzik', adres('emzik'), ...EMZIK_YER, 190, 14, 'Emzik'));
    const ortu = ekle(esya('battaniye-ege', adres('battaniye-ege'), ...ORTU_YER, 300, 13, 'Lokum’un battaniyesi'));
    const yuz = ekle(bolge('besik-yuz', besik.nokta(0.18, 0.2)[0], besik.nokta(0, 0.18)[1], 330, 300));
    const govde = ekle(bolge('besik-ici', besik.nokta(0.2, 0)[0], besik.nokta(0, 0.15)[1], 640, 420));
    isYaz('emzik', emzik);
    await gorev<void>((coz) => {
      let deneme = 0;
      const ip = ipucu(kutu(emzik), kutu(yuz));
      const s = surukle(emzik, [{ ad: 'besik', kutu: kutu(govde), pay: 0.1 }], (ad) => {
        if (ad || (!buyuk && ++deneme >= 2)) {
          coz();
          return true;
        }
        ip.yanlis();
        return false;
      });
      // battaniyeyi emzikten önce örterse Lokum tekmeyle atar
      const s2 = surukle(ortu, [{ ad: 'besik', kutu: kutu(govde), pay: 0 }], (ad) => {
        if (!ad) return false;
        s2.kapat();
        besik.oynat('titre', 500);
        S.vik();
        soyleArka(M.once_emzik);
        void firlat(ortu, ...ORTU_YER, 700, 260, 360).then(() => undefined);
        return true;
      });
      return () => birakHepsi(s, s2, ip);
    });
    const [ex, ey] = besik.nokta(0.35, 0.36);
    await tasi(emzik, ex, ey, 200, 90);
    emzik.remove();
    besik.goster('besik-emzik');
    besik.oynat('gul', 500);
    S.oyuncak('emzik');
    isYaz('ort', ortu);
    await gorev<void>((coz) => {
      let deneme = 0;
      const ip = ipucu(kutu(ortu), kutu(govde));
      const s = surukle(ortu, [{ ad: 'besik', kutu: kutu(govde), pay: 0.1 }], (ad) => {
        if (ad || (!buyuk && ++deneme >= 2)) {
          coz();
          return true;
        }
        ip.yanlis();
        return false;
      });
      return () => birakHepsi(s, ip);
    });
    S.hisirti(true);
    await tasi(ortu, ...besik.nokta(0.53, 0.33), 260, 460);
    void sil(ortu, 260);
    besik.goster('besik-ortulu', 300);
    yuz.remove();
    govde.remove();

    // --- lamba: oda gece olur, sıcak ışık yayılır
    soyleArka(M.lamba);
    await bak('lamba', 900);
    isYaz('lamba', lamba);
    await dokunBekle(lamba);
    isYaz(null);
    cal(() => S.lambaTik(), 200);
    sahne.classList.add('gece');
    await bekle(900);
    // --- perde: çekince tepesindeki tüy düşer
    soyleArka(M.perde);
    await bak('pencere', 900);
    isYaz('perde', perde);
    await gorev<void>((coz) => {
      const ip = ipucu(() => {
        const r = perde.getBoundingClientRect();
        return new DOMRect(r.left + r.width * 0.1, r.top + r.height * 0.45, 1, 1);
      }, () => {
        const r = perde.getBoundingClientRect();
        return new DOMRect(r.left + r.width * 0.5, r.top + r.height * 0.45, 1, 1);
      });
      let basX: number | null = null;
      const bas = (e: PointerEvent) => {
        basX = e.clientX;
        perde.setPointerCapture?.(e.pointerId);
      };
      const cek = (e: PointerEvent) => {
        if (basX !== null && Math.abs(e.clientX - basX) > perde.getBoundingClientRect().width * 0.14) coz();
      };
      // dokunup bırakmak da kapatır
      const birak = () => basX !== null && coz();
      perde.addEventListener('pointerdown', bas);
      perde.addEventListener('pointermove', cek);
      perde.addEventListener('pointerup', birak);
      return () => {
        birakHepsi(ip);
        perde.removeEventListener('pointerdown', bas);
        perde.removeEventListener('pointermove', cek);
        perde.removeEventListener('pointerup', birak);
      };
    });
    isYaz(null);
    cal(() => S.hisirti(true), 500);
    perde.classList.add('kapali');
    tuy = ekle(esya('tuy', adres('tuy'), YER.pencere.x + 120, 150, 110, 15));
    const [kx, ky] = mino.nokta(0.3, 0.05);
    void bak('burun', 1800);
    // süzülerek iner, Mino'nun kulağına konar; Mino fark etmez
    const n = 24;
    const kareler = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const sal = Math.sin(t * Math.PI * 3) * 130 * (1 - t);
      return { translate: `${((YER.pencere.x + 120 - kx) * (1 - t) + sal).toFixed(1)}px ${((150 - ky) * (1 - t)).toFixed(1)}px`, rotate: `${(sal * 0.25).toFixed(1)}deg` };
    });
    tuy.style.setProperty('--x', String(kx));
    tuy.style.setProperty('--y', String(ky));
    await tuy.animate(kareler, { duration: sure(1900), easing: 'linear' }).finished.catch(() => undefined);
    canli();
  }
  let tuy: HTMLElement | null = null;
  /** Hedefe dokunulmasını bekler */
  function dokunBekle(el: HTMLElement) {
    return gorev<void>((coz) => {
      const ip = ipucu(kutu(el));
      const f = () => coz();
      el.addEventListener('pointerdown', f);
      return () => {
        birakHepsi(ip);
        el.removeEventListener('pointerdown', f);
      };
    });
  }

  // ================================================================ 5. Ninni
  const kizak = new BesikHareketi();
  /** sayi: yanacak yıldız; beşik sallandıkça ninni çalar, durunca susar */
  async function ninniIsi(sayi: number) {
    // yay perdeye ve Mino'nun kulağına değmez
    const yildizlar = Array.from({ length: sayi }, (_, i) => {
      const t = sayi === 1 ? 0.5 : i / (sayi - 1);
      const a = Math.PI * (0.85 - 0.7 * t);
      const yeri = (): [number, number] => (dik() ? [YER.besik.x + Math.cos(a) * 370, 680 - Math.sin(a) * 330] : [YER.besik.x + 90 + Math.cos(a) * 440, 690 - Math.sin(a) * 270]);
      const el = ekle(esya('yildiz', adres('yildiz'), ...yeri(), 104, 3));
      yonle(() => koy(el, ...yeri()));
      el.animate([{ opacity: 0, scale: '0' }, { opacity: 1, scale: '1' }], { duration: sure(300), delay: sure(i * 50), fill: 'backwards' });
      return el;
    });
    const notalar = ninni();
    const ses = TEST_MODU ? null : new Audio(ingilizce() ? SOZSUZ : NINNI_SESI);
    if (ses) sarkiSesiAyarla(ses);
    let caliyor = 0;
    let yanan = 0;
    fon.durdur();
    kulak.dinle(null);
    isYaz('ninni', besik.el);
    try {
      await gorev<void>((coz) => {
        const yak = (sure2: number) => {
          if (yanan >= sayi) return;
          const el = yildizlar[yanan];
          el.classList.add('yandi');
          el.animate([{ scale: '1' }, { scale: '1.5' }, { scale: '1' }], { duration: sure(420), easing: 'ease-out' });
          if (!ses) cal(() => S.kutuNota(notalar[yanan % notalar.length].midi, 0.13, 1.1), 400);
          else if (sure2) {
            caliyor = sure2;
            if (ses.paused) void ses.play().catch(() => undefined);
          }
          yanan++;
          ip.ilerle();
          if (yanan >= sayi) coz();
        };
        const sal = new Salinim(18);
        const ip = ipucu(() => kenar(0.25), () => kenar(0.75));
        const kenar = (o: number) => {
          const r = besik.el.getBoundingClientRect();
          return new DOMRect(r.left + r.width * o, r.top + r.height * 0.72, 1, 1);
        };
        let aktif: number | null = null;
        let sonX = 0;
        const bas = (e: PointerEvent) => {
          if (aktif !== null || !e.isPrimary) return;
          aktif = e.pointerId;
          sonX = e.clientX;
          kizak.tut();
          besik.el.setPointerCapture?.(e.pointerId);
        };
        const hareket = (e: PointerEvent) => {
          if (e.pointerId !== aktif) return;
          kizak.kaydir(e.clientX - sonX, besik.el.getBoundingClientRect().width);
          if (sal.hareket(e.clientX - sonX)) yak(1.5);
          sonX = e.clientX;
        };
        const birak = (e: PointerEvent) => {
          if (e.pointerId !== aktif) return;
          aktif = null;
          kizak.birak();
        };
        besik.el.addEventListener('pointerdown', bas);
        besik.el.addEventListener('pointermove', hareket);
        besik.el.addEventListener('pointerup', birak);
        besik.el.addEventListener('pointercancel', birak);
        const dur = tik((dt) => {
          besik.ic.style.rotate = `${kizak.adim(dt).toFixed(2)}deg`;
          if (caliyor <= 0) return;
          caliyor -= dt;
          kulak.sustur(700);
          if (caliyor <= 0) ses?.pause();
        });
        // mikrofon: kısık sesle söylemek de yıldız yakar, bağırınca Lokum bir gözünü açar
        const sv = new SesSeviyesi(kulak.ayar);
        let soylenen = 0;
        let uyari = 0;
        if (mik())
          kulak.dinle((o) => {
            const d = sv.kare(o);
            if (d === 'yuksek' && sv.yuksekSure > 0.3 && performance.now() - uyari > 3500) {
              uyari = performance.now();
              besik.goster('besik-tekgoz');
              soyleArka(M.kisik);
              setTimeout(() => besik.poz === 'besik-tekgoz' && besik.goster('besik-ortulu'), 1500);
            } else if (d === 'kisik' || d === 'fisilti') {
              soylenen += kulak.ayar.kare;
              if (soylenen > 0.6) {
                soylenen = 0;
                kizak.vurus(0.7);
                yak(0);
              }
            }
          });
        return () => {
          dur();
          birakHepsi(ip);
          kulak.dinle(null);
          kizak.birak();
          besik.el.removeEventListener('pointerdown', bas);
          besik.el.removeEventListener('pointermove', hareket);
          besik.el.removeEventListener('pointerup', birak);
          besik.el.removeEventListener('pointercancel', birak);
        };
      });
      isYaz(null);
      // beşik kendi kendine durulur, ninni söner
      const dur = tik((dt) => {
        besik.ic.style.rotate = `${kizak.adim(dt).toFixed(2)}deg`;
        if (ses) ses.volume = Math.max(0, ses.volume - dt * 0.7);
      });
      besik.goster('besik-uyuyor');
      besik.el.classList.add('nefes');
      await bekle(1100);
      dur();
      besik.ic.style.rotate = '';
    } finally {
      ses?.pause();
      yildizlar.forEach((y) => void sil(y, 700));
    }
  }

  // ================================================================ 6. Tüy ve Mino'nun burnu
  async function burunSahnesi() {
    sahne.dataset.egSahne = '6';
    await Promise.all([soyle(M.uyudu), bak('burun', 1300), cizimleriHazirla(UYKU)]);
    // Baş öne düştüğünde tüy de onunla iner. Ayaklar aynı zemin çizgisinde kalır.
    const dal = async (sira: [number, number][]) => {
      for (const [kare, ms] of sira) {
        canli();
        minoPoz(UYKU[kare]);
        if (tuy) {
          const [x, y] = KULAK[kare];
          const [kx, ky] = mino.nokta((x + 152) / 840, (y + 70) / 1560);
          tuy.style.setProperty('--x', String(kx));
          tuy.style.setProperty('--y', String(ky));
        }
        await bekle(ms);
      }
    };
    const hareket = !matchMedia('(prefers-reduced-motion: reduce)').matches && UYKU.every(ad => mino.hazir(ad));
    if (hareket) {
      await dal([
        // Dalma, irkilip toparlanma ve ikinci düşüş.
        [0, 100], [1, 100], [3, 100], [4, 100], [5, 230], [3, 85], [6, 145],
        [0, 100], [11, 100], [2, 100], [3, 100], [4, 100], [5, 160],
        // Horlarken karnı genişler, sonra kolları yeniden gevşer.
        [7, 100], [8, 100], [9, 100], [10, 240], [9, 100], [8, 100], [7, 100], [5, 180],
        [4, 100], [3, 100], [2, 100], [11, 100],
      ]);
    }
    // tüy kulaktan burna kayar
    const [bx, by] = mino.nokta(...BURUN);
    await Promise.all([
      tuy && tasi(tuy, bx, by, 500, hareket ? 48 : 100),
      hareket && (async () => {
        await bekle(210);
        canli();
        minoPoz(UYKU[0]);
        await bekle(160);
        canli();
        minoPoz(UYKU[6]);
      })(),
    ]);
    tuy?.remove();
    minoPoz('mino-tuy');
    mino.oynat('titre', 700);
    S.zorlan();
    await soyle(M.burun);
    soyleArka(M.tut);
    const burun = ekle(bolge('burun', bx - 130, by - 120, 260, 240));
    isYaz('burun', mino.el);
    const tuttu = await gorev<boolean>((coz) => {
      let basili = 0;
      let sureBurun = buyuk ? 7 : 10;
      let elde = false;
      const ip = ipucu(kutu(burun));
      const bas = () => {
        elde = true;
        minoPoz('mino-burun-tut');
        S.vik();
      };
      const birak = () => {
        if (!elde) return;
        elde = false;
        basili = 0;
        minoPoz('mino-tuy');
      };
      mino.el.addEventListener('pointerdown', bas);
      burun.addEventListener('pointerdown', bas);
      addEventListener('pointerup', birak);
      addEventListener('pointercancel', birak);
      const dur = tik((dt) => {
        const k = TEST_MODU ? 3 : 1;
        if (elde) {
          basili += dt;
          if (basili > BURUN_TUT) coz(true);
        } else if ((sureBurun -= dt * k) <= 0) coz(false);
      });
      return () => {
        dur();
        birakHepsi(ip);
        mino.el.removeEventListener('pointerdown', bas);
        burun.removeEventListener('pointerdown', bas);
        removeEventListener('pointerup', birak);
        removeEventListener('pointercancel', birak);
      };
    });
    isYaz(null);
    burun.remove();
    const ucan = ekle(esya('tuy', adres('tuy'), bx, by, 100, 15));
    if (tuttu) {
      // minicik hıpşu, tüy usulca uzaklaşır
      cal(() => S.hipsu(), 700);
      mino.oynat('zipla', 420);
      void firlat(ucan, bx - 420, 1380, 1500, 120, 200).then(() => sil(ucan));
      await bekle(700);
      minoPoz('mino-5');
      await bekle(700);
    } else {
      minoPoz('mino-hapsu');
      cal(() => S.hapsu(), 1200);
      mino.oynat('zipla', 520);
      void firlat(ucan, bx + 700, 300, 700, 300, 720).then(() => sil(ucan));
      besik.oynat('titre', 800);
      sahne.classList.add('sarsil');
      setTimeout(() => sahne.classList.remove('sarsil'), 500);
      await bekle(500);
      besik.goster('besik-tekgoz');
      await bak('besik', 700);
      minoPoz('mino-4');
      await Promise.all([soyle(M.pardon), bak('ninni', 900)]);
      await ninniIsi(3);
    }
    minoPoz('mino-0');
  }

  // ================================================================ 7. İyi geceler
  async function sonSahne() {
    sahne.dataset.egSahne = '7';
    await bak('besik', 900);
    const [yx, yy] = besik.nokta(0.35, 0.28);
    const yuz = ekle(bolge('yanak', yx - 190, yy - 170, 380, 340));
    const kalpYeri = (): [number, number] => (dik() ? [yx + 430, yy - 150] : [yx + 715, yy + 40]);
    const kalp = ekle(esya('kalp', KALP, ...kalpYeri(), 180, 14, 'Öpücük'));
    const kalpBirak = yonle(() => koy(kalp, ...kalpYeri()));
    kalp.animate([{ scale: '0' }, { scale: '1.2' }, { scale: '1' }], { duration: sure(420) });
    soyleArka(mik() ? M.fisilti : M.opucuk);
    isYaz('fisilti', kalp);
    await sesliIs(() =>
      gorev<void>((coz) => {
        const ip = ipucu(kutu(kalp), kutu(yuz));
        let basX = 0;
        const bas = (e: PointerEvent) => (basX = e.clientX);
        // sürüklemek de, yalnız dokunmak da kalbi gönderir
        const dokun = (e: PointerEvent) => Math.abs(e.clientX - basX) < 12 && coz();
        kalp.addEventListener('pointerdown', bas);
        kalp.addEventListener('pointerup', dokun);
        const s = surukle(kalp, [{ ad: 'yanak', kutu: kutu(yuz), pay: 0.3 }], (ad) => {
          if (ad) coz();
          return !!ad;
        });
        const sv = new SesSeviyesi(kulak.ayar);
        let kez = 0;
        sv.onSoyleyis = (x) => {
          if (x.sonuc !== 'yuksek' || ++kez >= 2) coz();
          else {
            besik.goster('besik-tekgoz');
            soyleArka(M.kisik);
            setTimeout(() => besik.goster('besik-uyuyor'), 1400);
          }
        };
        if (mik()) kulak.dinle((o) => void sv.kare(o));
        return () => {
          birakHepsi(s, ip);
          kalp.removeEventListener('pointerdown', bas);
          kalp.removeEventListener('pointerup', dokun);
        };
      }),
    );
    isYaz(null);
    kalpBirak();
    await tasi(kalp, yx - 40, yy + 40, 380, 120);
    void sil(kalp, 420);
    yuz.remove();
    S.yildiz(4);
    besik.goster('besik-gulumse');
    besik.oynat('gul', 700);
    await bekle(1000);

    // film kesmesi: kanepe beşiğin yanında, ötekiler toplanmış, anne kollarını açmış; Mino da beşikten koşup sağdaki
    // kolçağa zıplar (annenin yüzüne uğramaz)
    const perdele = (kapali: boolean, ms: number) =>
      dunya.animate([{ opacity: kapali ? 1 : 0 }, { opacity: kapali ? 0 : 1 }], { duration: sure(ms), fill: 'forwards', easing: 'ease-in-out' }).finished.catch(() => undefined);
    await perdele(true, 260);
    canli();
    // eski cümle kalkar: Mino zıplarken başı yazı balonunun arkasında kalmasın
    ui.yazi('');
    lokum.el.remove();
    kanepe.goster('kanepe-sarilma-minosuz');
    kanepe.koy(SON_YER.kanepe);
    besik.koy(SON_YER.besik);
    mino.koy({ ...mino.yer, x: 3760 });
    void bak('son', 0);
    isYaz('saril');
    // beşik kendi kendine usul usul sallanır
    besik.ic.animate([{ rotate: '-1.3deg' }, { rotate: '1.3deg' }], { duration: 1900, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    void perdele(false, 320);
    await minoYuru(3390, 750);
    minoPoz('mino-atla');
    mino.el.style.transformOrigin = '50% 100%';
    S.hisirti();
    const [kx, ky] = [KOLCAK[0] - mino.yer.x, KOLCAK[1] - mino.yer.alt];
    await mino.el.animate(
      [
        { transform: 'none', easing: 'ease-out' },
        { transform: `translate(${kx * 0.55}px, ${ky * 1.25}px) scale(.82)`, offset: 0.58, easing: 'ease-in' },
        { transform: `translate(${kx}px, ${ky}px) scale(.59)` },
      ],
      { duration: sure(620) },
    ).finished.catch(() => undefined);
    mino.el.style.opacity = '0';
    kanepe.goster('kanepe-sarilma');
    S.pit();
    kanepe.oynat('gul', 900);
    await soyle(A.aferin, 'anne');
    kanepe.goster('kanepe-uyku', 700);
    kanepe.el.classList.add('nefes');
    // dik ekranda ikisi birden sığmaz: söz söylenirken kamera Lokum'a döner
    if (dik()) void bak('besik', 1300);
    await bekle(400);
    await soyle(M.son);
    await bekle(400);
  }

  boyIzle.observe(sahne);
  void bak('anne', 0);
  try {
    await cizimleriHazirla(['oda-sol-gunduz', 'oda-sag-gunduz', 'kanepe-anne-yorgun', 'kanepe-anne-uyku', 'lokum-mama-agla', 'mino-0', 'mino-2']);
    canli();
    sahne.classList.add('hazir');
    fon.baslat();
    void cizimleriHazirla(['kanepe-anne-ortulu', 'battaniye-anne', 'lokum-mama-bekle', 'lokum-mama-am', 'lokum-mama-cigne', 'lokum-mama-hayir', 'lokum-mama-puskurt', 'kasik-dolu', 'kasik', 'kase', 'mino-ufle', 'mino-mamali', 'mino-5']);
    await anneSahnesi();
    void cizimleriHazirla([...Array.from({ length: 8 }, (_, i) => `mino-yuru-${i}`), 'mila-civciv-kapali', 'mila-civciv-acik', 'zipzip-ayi-kapali', 'zipzip-ayi-acik', 'sepet', 'ordek', 'top', 'lokum-mama-gul', 'lokum-mama-esne', 'kanepe-anne-tekgoz']);
    await mamaSahnesi();
    void cizimleriHazirla(['kanepe-bos', 'lokum-mama-bos', 'anne-kucak-0', 'anne-kucak-1', 'anne-yatirir', 'anne-doner-0', 'anne-doner-1', 'besik-bos', 'besik-uyanik', 'besik-emzik', 'besik-ortulu', 'oda-sol-gece', 'oda-sag-gece', 'gece-lambasi-yanik', 'emzik', 'battaniye-ege']);
    await kuklaSahnesi();
    void cizimleriHazirla(['perde-kapali', 'pencere-gece', 'tuy', 'besik-uyuyor', 'mino-tuy', 'mino-burun-tut', 'mino-hapsu']);
    await yatakSahnesi();
    sahne.dataset.egSahne = '5';
    void cizimleriHazirla(['besik-tekgoz', 'besik-gulumse', 'kanepe-sarilma', 'kanepe-sarilma-minosuz', 'mino-atla', 'kanepe-uyku']);
    soyleArka(M.ninni);
    await bak('ninni', 1000);
    await ninniIsi(ayar.yildiz);
    await burunSahnesi();
    await sonSahne();
    isYaz('son');
  } catch (e) {
    if (e !== IPTAL) throw e;
  } finally {
    cancelAnimationFrame(raf);
    clearInterval(parla);
    clearInterval(agiz);
    clearInterval(kirp);
    clearInterval(yuru);
    clearInterval(adimSaati);
    boyIzle.disconnect();
    kamera.kapat();
    kulak.dinle(null);
    fon.durdur();
    acik.forEach((x) => x.kapat());
    muzikBaslat();
  }
}
