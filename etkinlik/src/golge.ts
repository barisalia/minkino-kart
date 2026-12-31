import { acilisHareketi } from './acilis-hareket';
import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, salla, type Sayfa, type Tanim } from './sahne';

/**
 * Gölge Devi: oyuncak lambaya yaklaştıkça gölgesi büyür, uzaklaştıkça küçülür. Çocuk oyuncağı sürükleyip gölgeyi
 * pembe çizgiye oturtur. Mino gölgeyi izler: küçüğüne güler, büyüğünden ürker. Son turda dev olacak oyuncağı çocuk seçer, Mino kaçar.
 */
const LX = 960, X0 = 1120, X1 = 1500, BOY = 165, EL = 235, SEN = 200, C = 900, YAK = 10, PAY = .075;
interface Oyuncak { ad: string; hedef: number; gx: number; y: number; ters?: boolean; bas: number }
/** hedef: gölgenin boyu (sahne ölçüsünde) */
const TUR: Oyuncak[][] = [
  [{ ad: 'dino', hedef: 480, gx: 1860, y: 1345, ters: true, bas: 1480 }],
  [{ ad: 'tavsan', hedef: 320, gx: 1680, y: 1222, bas: 1190 }, { ad: 'havuc', hedef: 720, gx: 2080, y: 1352, bas: 1470 }],
  [], // çocuğun seçtiği oyuncak
];
const SECENEK = ['tavsan', 'havuc', 'fare'], DEV = (ad: string): Oyuncak => ({ ad, hedef: 790, gx: 1830, y: 1345, bas: 1490 }), URKER = 620, GULER = 335;
const ZEMIN = 1085, boyu = (x: number): number => BOY * C / (x - LX + YAK), yeri = (h: number): number => BOY * C / h + LX - YAK;
interface Duran { q: Oyuncak; el: HTMLDivElement; golge: HTMLImageElement; cizgi: HTMLImageElement; x: number; tamam: boolean }

function kur(s: Sayfa): () => Promise<void> {
  const LO = .86, lamba = s.koy('lamba', 620, 1330 - s.olcu('lamba')[1] * LO, LO, 1300);
  const nokta = (x: number, y: number, z: number): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { left: x + 'px', top: y + 'px', width: '0', height: '0', zIndex: String(z) }); s.sahne.append(e); return e; };
  const tek = (ad: string, ana: HTMLElement, h: number, ters = false): HTMLImageElement => { const r = s.resim(ad, ana), [w, b] = s.olcu(ad), o = h / b; Object.assign(r.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h + 'px', left: -w * o / 2 + 'px', top: -h + 'px', transform: ters ? 'scaleX(-1)' : '' }); return r; };
  const kedi = nokta(2420, 1466, 1600), yuz: Record<string, HTMLImageElement> = {}; for (const [a, h] of [['kedi', 470], ['kedi-korkar', 450], ['kedi-guler', 470]] as [string, number][]) { yuz[a] = tek(a, kedi, h); yuz[a].style.opacity = a === 'kedi' ? '1' : '0'; }
  golgeKoy(s, 760, 1318, 300, 1290); const pg = golgeKoy(s, 2040, 1452, 290, 1500), kg = golgeKoy(s, 2432, 1459, 270, 1500);
  const poz = (a: string): void => { for (const k in yuz) yuz[k].style.opacity = k === a ? '1' : '0'; };
  const peynir = nokta(2040, 1466, 1590); tek('peynir', peynir, 190); const fareci = nokta(1500, 1464, 1620), fr = tek('fare-peynir', fareci, 330); fr.style.opacity = '0'; const fg = golgeKoy(s, 1830, 1458, 260, 1500); fg.style.visibility = 'hidden'; for (const a of ['dino', ...SECENEK]) s.resim(a);
  let n = 0, mesgul = true, yanlis = 0, duran: Duran[] = [], secenek: { ad: string; el: HTMLDivElement; x: number }[] = [], dev: Oyuncak[] = [], yuzu = 'kedi', tut: Duran | null = null, isaretci = -1, fark = 0, sonH = 0;
  const yer = (d: Duran): void => { d.el.style.left = d.x + 'px'; const h = boyu(d.x), [w, b] = s.olcu(d.q.ad), o = h / b; Object.assign(d.golge.style, { width: w * o + 'px', height: h + 'px', left: d.q.gx - w * o / 2 + 'px', top: ZEMIN - h + 'px' }); };
  const oyuncak = (ad: string, x: number, y: number, ters = false): HTMLDivElement => { const el = nokta(x, y, y); el.className = 'oyuncak'; el.dataset.ad = ad; const st = s.resim('stant', el), [sw, sh] = s.olcu('stant'), so = SEN / sw, sg = golgeKoy(s, 0, sh * so * .74, SEN * .95, 0); sg.style.position = 'absolute'; el.append(sg, st); Object.assign(st.style, { position: 'absolute', width: SEN + 'px', height: sh * so + 'px', left: -SEN / 2 + 'px', top: -sh * so * .2 + 'px' }); tek(ad, el, EL, ters); return el; };
  /** Mino gölgeyi izler: küçüğe güler, dev gibisinden ürker. */
  const yuzuNe = (h: number): string => (h > URKER ? 'kedi-korkar' : h < GULER ? 'kedi-guler' : 'kedi');
  function izle(h: number): void { const y = yuzuNe(h); if (y === yuzu) return; yuzu = y; poz(y); if (y === 'kedi') return; efekt(y === 'kedi-korkar' ? 'miyav' : 'gul2', 1.3); kedi.animate(y === 'kedi-korkar' ? [{ translate: '0 0' }, { translate: '26px -46px' }, { translate: '20px 0' }, { translate: '0 0' }] : [{ rotate: '0deg' }, { rotate: '-3deg' }, { rotate: '3deg' }, { rotate: '0deg' }], { duration: 420 }); }
  /** Son tur: dev gölgeyi hangi oyuncak yapsın? */
  async function sectir(): Promise<void> {
    duran.forEach((d) => { d.el.remove(); d.golge.remove(); d.cizgi.remove(); }); duran = []; secenek = SECENEK.map((ad, i) => { const x = 1170 + i * 265; return { ad, x, el: oyuncak(ad, x, 1400) }; });
    efekt('pof'); secenek.forEach((q, i) => belir(q.el, 280, i * 90)); mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('go-3', true);
  }
  async function sec(q: { ad: string; el: HTMLDivElement; x: number }): Promise<void> {
    mesgul = true; const l = secenek; secenek = []; efekt('hop'); dev = [DEV(q.ad)]; l.forEach((o) => { if (o !== q) void s.biter(o.el.animate([{ transform: 'none' }, { transform: 'translateY(40px) scale(.05)' }], { duration: 240 })).then(() => o.el.remove()); });
    await s.biter(q.el.animate([{ transform: 'none' }, { transform: `translate(${(1490 - q.x) / 2}px,-150px) rotate(8deg)` }, { transform: `translate(${1490 - q.x}px,-55px)` }], { duration: 460, easing: 'ease-in-out' })); q.el.remove(); kurTur(); duran.forEach((d) => belir(d.cizgi, 280)); mesgul = false; s.cagir(); await s.anlat('go-dev', true);
  }
  function kurTur(): void {
    duran.forEach((d) => { d.el.remove(); d.golge.remove(); d.cizgi.remove(); });
    duran = (n === TUR.length - 1 ? dev : TUR[n]).map((q): Duran => {
      const [w, b] = s.olcu(q.ad), o = q.hedef / b, cizgi = s.koy(q.ad, q.gx - w * o / 2, ZEMIN - q.hedef, o, 30), golge = s.koy(q.ad, 0, 0, 1, 40), t = q.ters ? 'scaleX(-1)' : '';
      cizgi.style.transform = golge.style.transform = t; golge.style.transformOrigin = '50% 100%'; cizgi.style.filter = 'brightness(0) invert(.9) drop-shadow(5px 0 0 #f2579b) drop-shadow(-5px 0 0 #f2579b) drop-shadow(0 5px 0 #f2579b) drop-shadow(0 -5px 0 #f2579b)'; golge.style.filter = 'brightness(0)'; golge.style.opacity = '.62';
      return { q, el: oyuncak(q.ad, q.bas, q.y, q.ters), golge, cizgi, x: q.bas, tamam: false };
    }); duran.forEach(yer);
  }
  const bul = (x: number, y: number): Duran | null => { let en: Duran | null = null, az = 200; for (const d of duran) { const u = Math.hypot(x - d.x, (y - d.q.y + EL / 2) * .9); if (!d.tamam && u < az) { az = u; en = d; } } return en; };
  async function bak(d: Duran): Promise<void> {
    const h = boyu(d.x), o = h / d.q.hedef;
    if (Math.abs(o - 1) <= PAY) {
      d.tamam = true; yanlis = 0; mesgul = true; const x0 = d.x; d.x = yeri(d.q.hedef); yer(d); d.golge.style.opacity = '.8';
      // Önce gölge çizgiye oturur ve pembe çizgi silinir, sonra tik çıkar, en son gölge sevinir.
      void s.biter(d.el.animate([{ translate: x0 - d.x + 'px 0' }, { translate: '0 0' }], { duration: 200, easing: 'ease-out' })); void s.biter(d.golge.animate([{ scale: String(o) }, { scale: '1' }], { duration: 200, easing: 'ease-out' }));
      await s.biter(d.cizgi.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 360 })); d.cizgi.style.visibility = 'hidden'; if (n === TUR.length - 1) s.tikSahne(1400, 420, 130); else s.tikSahne(d.q.gx, ZEMIN - d.q.hedef - 20, 130); await s.bekle(200);
      void s.biter(d.el.animate([{ translate: '0 0' }, { translate: '0 -44px' }, { translate: '0 0' }], { duration: 380, easing: 'ease-in-out' })); void s.biter(d.golge.animate([{ scale: '1' }, { scale: '1.06 .95' }, { scale: '.97 1.05' }, { scale: '1' }], { duration: 420 }));
      if (duran.some((q) => !q.tamam)) { mesgul = false; s.sonra(500, () => s.cagir()); await s.anlat('go-biri'); return; }
      const son = n === TUR.length - 1, soz = s.anlat('go-oldu' + (n + 1)); efekt(son ? 'fare' : 'yasasin', son ? .6 : 1); for (const q of duran) void s.biter(q.golge.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-5deg' }, { rotate: '0deg' }], { duration: 800 }));
      if (son) {
        s.bitti = true; await s.bekle(260); poz('kedi-korkar'); efekt('miyav', 1.35); await s.biter(kedi.animate([{ transform: 'none' }, { transform: 'translateY(-260px)' }, { transform: 'none' }], { duration: 460, easing: 'ease-out' })); efekt('kayma'); kg.remove(); yuz['kedi-korkar'].style.transform = 'scaleX(-1)'; void s.biter(kedi.animate([{ transform: 'none' }, { transform: 'translateX(1100px)' }], { duration: 520, easing: 'ease-in', fill: 'forwards' }));
        fr.style.opacity = '1'; efekt('kos', 1.4); await s.biter(fareci.animate([{ transform: 'translateX(-700px)' }, { transform: 'translateX(200px)', offset: .8 }, { transform: 'translateX(330px)' }], { duration: 800 })); fareci.style.left = '1830px'; fg.style.visibility = ''; peynir.style.visibility = pg.style.visibility = 'hidden'; efekt('ham'); await soz;
        const b = s.anlat('go-bitti'); efekt('yasasin', 1.1); await s.biter(fareci.animate([{ translate: '0 0' }, { translate: '0 -60px' }, { translate: '0 0' }], { duration: 400, iterations: 2 })); s.tamamla(); await b; return;
      }
      salla(kedi, 5); await Promise.all([soz, s.bekle(1300)]); n++; yuzu = 'kedi'; poz('kedi'); s.sahne.querySelectorAll('img[src$="/tik.webp"]').forEach((q) => q.remove()); if (n === TUR.length - 1) { await sectir(); return; } kurTur(); efekt('pof'); duran.forEach((q) => { belir(q.el, 280); belir(q.cizgi, 280); }); mesgul = false; s.cagir(); await s.anlat('go-' + (n + 1), true); return;
    }
    yanlis++; poz(h > URKER ? 'kedi-korkar' : 'kedi-guler'); efekt(yanlis % 2 ? 'gul1' : 'gul2'); salla(kedi, 3); s.sonra(1500, () => { if (!s.bitti && !tut && !d.tamam && duran.includes(d)) poz(yuzu = yuzuNe(h)); }); void s.biter(d.golge.animate([{ rotate: '0deg' }, { rotate: '4deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 420 })); await s.anlat(o < 1 ? 'go-kucuk' : 'go-buyuk'); s.soru = n === TUR.length - 1 ? 'go-dev' : 'go-' + (n + 1);
    if (yanlis >= 2 && !tut && !d.tamam && !mesgul) void s.elGoster(s.ekranda(d.x, d.q.y - 60), s.ekranda(yeri(d.q.hedef), d.q.y - 60));
  }
  const { el } = s, yerde = (e: PointerEvent): [number, number] => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || mesgul || s.bitti || !s.basladi || tut) return; const [x, y] = yerde(e); if (secenek.length) { const q = secenek.find((o) => Math.abs(x - o.x) < 132 && y > 1090 && y < 1470); if (q) void sec(q); else { efekt('al'); s.cagir(); } return; }
    const d = bul(x, y);
    if (!d) { if (x > 2200 && y > 1100) { efekt('miyav'); salla(kedi, 6); } else if (x < 1100 && y > 800) { efekt('cark'); salla(lamba, 3); } else { efekt('al'); s.cagir(); } return; }
    if (!parmakYakala(e)) return; tut = d; isaretci = e.pointerId; fark = d.x - x; sonH = boyu(d.x); el.querySelector('.el')?.remove(); efekt('al'); d.el.style.scale = '1.12'; d.el.classList.remove('sira');
  });
  el.addEventListener('pointermove', (e) => { if (!tut || e.pointerId !== isaretci) return; tut.x = Math.max(X0, Math.min(X1, yerde(e)[0] + fark)); yer(tut); const h = boyu(tut.x); izle(h); if (Math.abs(h - sonH) > 70) { efekt('ip', h > sonH ? .8 : 1.3); sonH = h; } });
  const birak = (e: PointerEvent): void => { if (!tut || e.pointerId !== isaretci) return; const d = tut; tut = null; isaretci = -1; d.el.style.scale = ''; efekt('birak'); s.sonIs = performance.now(); if (Math.abs(d.x - d.q.bas) < 12 && yanlis === 0) { s.cagir(); return; } void bak(d); };
  birakmayiDinle(el, birak);
  s.elIlk = () => { const d = duran.find((q) => !q.tamam); return mesgul || tut || !d ? null : [[d.x, d.q.y - 60], [d.x - 260, d.q.y - 60]]; };
  s.cagir = () => { if (!mesgul && !tut && secenek.length) s.sirayla(secenek.map((q) => q.el)); else if (!mesgul && !tut) s.sirayla(duran.filter((d) => !d.tamam).map((d) => d.el)); };
  kurTur();
  return async () => {
    duran.forEach((d) => belir(d.el, 280)); efekt('cark'); mesgul = false; s.cagir();
    // Dinozor kocaman kükreyecekmiş gibi şişer, ağzından "cik" çıkar; gölgesi de aynısını yapar, Mino güler.
    const [ilk] = duran, olc = (h: number): number => h / s.olcu('dino')[1], kare = 'scaleX(-1)', g = boyu(ilk.x);
    void acilisHareketi(s, { ad: 'kukrer', adet: 28, yerler: [{ duran: ilk.el.querySelector<HTMLElement>('img[src*="/dino."]')!, ana: ilk.el, x: 0, y: 4.7 * olc(EL), olc: olc(EL), ek: { transform: kare } }, { duran: ilk.golge, ana: s.sahne, x: ilk.q.gx, y: ZEMIN + 4.7 * olc(g), z: 40, olc: olc(g), ek: { transform: kare, filter: 'brightness(0)', opacity: '.62' } }],
      tut: { 0: 4, 4: 4, 12: 2, 13: 7, 14: 3, 21: 6, 20: 3, 27: 7 }, is: (k) => { if (k === 5) efekt('hoh', .8, .5); else if (k === 17) efekt('civciv', 1.3, .9); else if (k === 19) { poz(yuzu = 'kedi-guler'); efekt('gul2', 1.3, .5); } } });
    await s.anlat('go-basla'); if (n === 0 && !mesgul && !tut) await s.anlat('go-1', true); else if (n === 0) s.soru = 'go-1';
  };
}
export const golge: Tanim = { ad: 'Gölge Devi', klasor: 'golge', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .9, yan: .9, bitisUst: true, kur };
