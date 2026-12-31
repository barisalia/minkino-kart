import './kime.css';
import { efekt, konusuyor } from './ses';
import { belir, firlat, golgeKoy, kareler, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kime Ne Versem? (3 yaş, Tatlı Adımlar): üç açık sepetten istediğini istediği arkadaşa verir; aynı hediye birini sevindirir, öbürünü üzer, kızdırır ya da korkutur.
 * Dokuz eşin dokuz ayrı sonucu vardır. Yanlış yoktur: üzülen, kızan, korkan arkadaş yeni bir hediyeyle neşelenir. Üçü de mutlu olunca biter.
 */
type Kim = 'kino' | 'lokum' | 'bulut'; type Ne = 'kurbaga' | 'davul' | 'demet'; type Yuz = 'bekler' | 'mutlu' | 'uzgun' | 'kizgin' | 'korkmus';
const KIMLER: Kim[] = ['kino', 'lokum', 'bulut'], NELER: Ne[] = ['kurbaga', 'davul', 'demet'], Y = 1120, SEPET_Y = 1462;
const X: Record<Kim, number> = { kino: 1070, lokum: 1545, bulut: 2085 }, SEPET: Record<Ne, number> = { kurbaga: 850, davul: 1310, demet: 1810 }, DIP: Record<Ne, number> = { kurbaga: 1400, davul: 1400, demet: 1408 };
const SEVER: Record<Kim, Ne[]> = { kino: ['davul'], lokum: ['demet', 'kurbaga'], bulut: ['demet', 'davul'] };
/** Ağacın dibi ve daldaki Kino'nun çizim içindeki ortası (ağacın dibine göre). */
const AGAC: Nokta = [560, 930], DAL: Nokta = [342, -250], KURB = .535, CIZ = 1.06;
const DURUS: Record<Kim, string> = { kino: 'kino-bekler', lokum: 'lokum-bekler', bulut: 'bulut-ot' };
/** Gölgenin eni ve kayması: duruş genişledikçe gölge de genişler. */
const GOLGE: Record<string, [number, number]> = { 'kino-davul0': [330, 0], 'kino-davul1': [330, 0], 'lokum-davul0': [500, 0], 'lokum-davul1': [500, 0], 'bulut-davul0': [640, 0], 'bulut-davul1': [640, 0] };

function kur(s: Sayfa): () => Promise<void> {
  const agac = s.koy('agac', AGAC[0] - 590, AGAC[1] - 726, 1, 900); golgeKoy(s, AGAC[0], AGAC[1] - 8, 300, 899, .2);
  const kisi: Record<Kim, Kisi> = {
    kino: new Kisi(s, '', ['kino-bekler', 'kino-davul0', 'kino-davul1', 'kino-koklar', 'kino-hapsu', 'kino-uzgun'], { 'kino-bekler': 1.2, 'kino-davul0': 1, 'kino-davul1': 1, 'kino-koklar': 1, 'kino-hapsu': 1, 'kino-uzgun': 1 }),
    lokum: new Kisi(s, '', ['lokum-bekler', 'lokum-zipla', 'hece/lokum-sevinir', 'lokum-davul0', 'lokum-davul1', 'lokum-cicek'], { 'lokum-bekler': 1.4, 'lokum-zipla': 1.4, 'hece/lokum-sevinir': 1.4, 'lokum-davul0': 1, 'lokum-davul1': 1, 'lokum-cicek': 1 }),
    bulut: new Kisi(s, '', ['bulut-ot', 'bulut-kizgin', 'bulut-yer', 'bulut-tok', 'bulut-davul0', 'bulut-davul1'], 1),
  };
  const dalda = new Kisi(s, '', ['kino-agac'], 1), yer = new Kisi(s, '', ['davul'], 1.72); yer.golgeli(500, 0, 4, .2);
  /** Her arkadaşın kendi kurbağası: sepetteki yerinde kalırken verilen kurbağa oynar. */
  const kurb = {} as Record<Kim, Kisi>; for (const k of KIMLER) { kurb[k] = new Kisi(s, '', ['kurbaga/kurbaga', 'kurbaga/kurbaga-zipla', 'kurbaga-dil', 'kurbaga-ot'], { 'kurbaga/kurbaga': KURB, 'kurbaga/kurbaga-zipla': .47, 'kurbaga-dil': 1, 'kurbaga-ot': 1 }); if (k !== 'lokum') kurb[k].golgeli(190, 0, 4, .2); }
  const esya = {} as Record<Ne, Kisi>;
  for (const a of NELER) { golgeKoy(s, SEPET[a], SEPET_Y - 8, 330, 1199, .2); s.koy('sepet', SEPET[a] - 170, SEPET_Y - 252, 1, 1200); const k = new Kisi(s, '', [a === 'kurbaga' ? 'kurbaga/kurbaga' : a], a === 'kurbaga' ? KURB : 1); k.el.classList.add('esya'); k.el.dataset.esya = a; k.koy(SEPET[a], DIP[a], 1210); k.poz(a === 'kurbaga' ? 'kurbaga/kurbaga' : a); esya[a] = k; s.koy('sepet-on', SEPET[a] - 170, SEPET_Y - 252, 1, 1220); }
  for (const i of [0, 1, 2, 3]) s.resim('cicek' + i);

  const yuz: Record<Kim, Yuz> = { kino: 'bekler', lokum: 'bekler', bulut: 'bekler' }, elde: Record<Kim, Ne | null> = { kino: null, lokum: null, bulut: null }, mesgul = new Set<Kim>(), dolu = new Set<Ne>(NELER);
  let verilen = 0, sonIs = performance.now(), davet = false, bitiyor = false, sira: Promise<void> = Promise.resolve();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { ...yuz, verilen: String(verilen), mesgul: String(mesgul.size) }); };
  const cizim = (k: Kisi): HTMLElement => k.poz(k.simdi);
  const goster = (k: Kim, d: string): HTMLElement => { const [en, dx] = GOLGE[d] ?? [k === 'kino' ? 330 : 270, 0]; kisi[k].golgeli(en, dx, 4, .2); return kisi[k].poz(d); };
  const bas = (e: HTMLElement, g = 1, ms = 420): Animation => e.animate([{ transform: 'none' }, { transform: `scale(${1 + .08 * g},${1 - .1 * g})` }, { transform: `scale(${1 - .04 * g},${1 + .07 * g})` }, { transform: 'none' }], { duration: ms });
  const golge = (k: Kisi, var_: boolean): void => { k.el.querySelector<HTMLElement>('.yer-golge')!.style.visibility = var_ ? '' : 'hidden'; };
  /** Cümleler sıraya girer; iki arkadaş aynı anda oynarken sözler birbirini kesmez. */
  const soz = (...l: string[]): Promise<void> => { for (const ad of l) sira = sira.then(() => s.anlat(ad)); return sira; };
  const konus = new Set<string>(), ilk = (ad: string): string[] => { if (konus.has(ad)) return []; konus.add(ad); return [ad]; };

  // ── daldaki Kino: gövdesinin ortasıyla uçar ──
  dalda.koy(AGAC[0], AGAC[1] + 4, 905); dalda.poz('kino-agac').style.transformOrigin = '79% 65.5%'; dalda.gizle();
  async function dal(cikar: boolean): Promise<void> {
    const r = cizim(dalda), a: Nokta = [X.kino - AGAC[0] - DAL[0], Y - 330 - AGAC[1] - DAL[1]]; dalda.koy(AGAC[0], AGAC[1] + 4, 1130);
    await kareler(s, cikar ? 560 : 480, (t) => { const u = cikar ? t : 1 - t, k = 1 - u; dalda.el.style.transform = `translate(${a[0] * k}px,${a[1] * k - 330 * 4 * u * k * .8}px)`; r.style.transform = `rotate(${(cikar ? -360 : 0) * u + (cikar ? 0 : 24 * k)}deg) scale(${1 + .4 * k})`; });
    dalda.el.style.transform = ''; r.style.transform = ''; dalda.sira(905);
  }

  // ── çiçek başları ──
  function cicekUcur([x, y]: Nokta, i: number, dx: number, dy: number, ms: number, yay: number, don: number, sonra: (r: HTMLElement) => void): void {
    const r = s.resim('cicek' + (i % 4), s.sahne), b = 92; Object.assign(r.style, { left: x - b / 2 + 'px', top: y - b / 2 + 'px', width: b + 'px', zIndex: '1300' }); void firlat(s, r, dx, dy, ms, yay, don).then(() => sonra(r));
  }
  const kapan = (r: HTMLElement): void => { void s.biter(r.animate([{ scale: '1' }, { scale: '0' }], { duration: 260, delay: 500, fill: 'forwards' })).then(() => r.remove()); };

  /** Kurbağa zıplayarak gider; havadayken bacakları açıktır. */
  async function zipla(k: Kisi, nereye: Nokta, ms: number, tepe: number, d = 'kurbaga/kurbaga'): Promise<void> { k.poz('kurbaga/kurbaga-zipla'); efekt('hop', 1.25, .8); await k.git(nereye, ms, tepe); k.yere(d, false); }
  /** Kurbağa sepetine döner. */
  async function eve(k: Kisi): Promise<void> { k.sira(1190); await zipla(k, [SEPET.kurbaga, DIP.kurbaga], 620, Math.min(k.y, DIP.kurbaga) - 260); k.gizle(); }
  const birak: Record<Kim, Nokta> = { kino: [X.kino, Y - 260], lokum: [X.lokum, Y - 260], bulut: [X.bulut, Y - 260] };

  // ── dokuz sonuç ──
  const OLAY: Record<Kim, Record<Ne, () => Promise<Yuz>>> = {
    kino: {
      kurbaga: async () => {
        const f = kurb.kino, bas0: Nokta = [X.kino - 6, Y - 592]; f.koy(...birak.kino, 1140); golge(f, false); await zipla(f, bas0, 380, bas0[1] - 130); bas(cizim(kisi.kino), 1); await s.bekle(260); efekt('kurbaga'); bas(cizim(f), 1.6); await s.bekle(560);
        efekt('firla', 1.1); kisi.kino.gizle(); dalda.poz('kino-agac'); const u = dal(true); await zipla(f, [X.kino + 10, Y], 420, bas0[1] - 60); golge(f, true); efekt('in'); await u; efekt('gicir', 1.3, .7); agac.animate([{ transform: 'none' }, { transform: 'rotate(1.4deg)' }, { transform: 'rotate(-.8deg)' }, { transform: 'none' }], { duration: 520 }); bas(cizim(dalda), .8);
        void titre(6); const k = soz('kn-k-korktu', ...ilk('kn-k-agac')); await s.bekle(420); efekt('kurbaga', 1.1); bas(cizim(f), 1.8); await f.zipla(120); await k; return 'korkmus';
      },
      davul: async () => {
        goster('kino', 'kino-davul0'); efekt('in'); bas(cizim(kisi.kino), 1.1); await s.bekle(330); const k = soz('kn-k-mutlu'); await davulCal([300, 300, 170, 170, 340, 300, 300, 170, 170, 380]); await k; return 'mutlu';
      },
      demet: async () => {
        goster('kino', 'kino-koklar'); efekt('hisir'); bas(cizim(kisi.kino), .8); await s.bekle(420); for (const g of [.5, .9]) { cizim(kisi.kino).animate([{ transform: 'none' }, { transform: `scale(${1 + .02 * g},${1 + .05 * g}) rotate(${2 * g}deg)` }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }); await s.bekle(430); }
        efekt('hapsu'); await s.bekle(260); goster('kino', 'kino-hapsu'); bas(cizim(kisi.kino), 1.3); const o: Nokta = [X.kino - 190, Y - 385]; for (let i = 0; i < 9; i++) cicekUcur([o[0] + (i % 3) * 34, o[1] - (i % 2) * 40], i, -170 - (i * 97) % 400, 250 + (i * 53) % 130, 760 + (i % 4) * 120, 150 + (i * 41) % 160, -300 - i * 40, kapan);
        await s.bekle(900); goster('kino', 'kino-uzgun'); bas(cizim(kisi.kino), .5); await soz('kn-k-uzuldu', ...ilk('kn-k-uctu')); return 'uzgun';
      },
    },
    lokum: {
      kurbaga: async () => {
        const f = kurb.lokum, el = kisi.lokum.el; f.koy(...birak.lokum, 1140); s.sahne.append(f.el); await zipla(f, [X.lokum, Y - 520], 380, Y - 700); el.append(f.el); f.koy(0, -520, 5); efekt('kurbaga'); bas(cizim(f), 1.3); goster('lokum', 'hece/lokum-sevinir'); f.koy(0, -496, 5); await s.bekle(420);
        const k = soz('kn-l-mutlu', ...ilk('kn-l-sapka')); for (let i = 0; i < 4; i++) { kisi.lokum.poz('lokum-zipla'); f.poz('kurbaga/kurbaga-zipla'); f.koy(6, -488, 5); efekt('hop', 1 + i * .07); await kisi.lokum.git([X.lokum, Y], 470, Y - 150 - i * 12); kisi.lokum.yere('hece/lokum-sevinir'); f.koy(0, -496, 5); f.poz('kurbaga/kurbaga'); await s.bekle(110); } await k; return 'mutlu';
      },
      davul: async () => {
        yer.koy(X.lokum, Y + 4, 1118); belir(yer.poz('davul'), 260); efekt('davul', .8); kisi.lokum.poz('lokum-zipla'); efekt('hop'); await kisi.lokum.git([X.lokum, Y - 330], 420, Y - 560); efekt('catla', .8, .8); efekt('gum'); yer.gizle(); kisi.lokum.koy(X.lokum, Y); goster('lokum', 'lokum-davul0'); bas(cizim(kisi.lokum), 1.7, 520); await s.bekle(620);
        const k = soz('kn-l-kizdi', ...ilk('kn-l-davul')); for (let i = 0; i < 6; i++) { kisi.lokum.poz('lokum-davul1'); efekt('davul', .72 + (i % 2) * .08); salla(cizim(kisi.lokum), 2.2, 200); await s.bekle(210); kisi.lokum.poz('lokum-davul0'); await s.bekle(i % 2 ? 330 : 170); } await k; return 'kizgin';
      },
      demet: async () => {
        const o: Nokta = [X.lokum, Y - 300]; efekt('hisir'); kisi.lokum.poz('hece/lokum-sevinir'); bas(cizim(kisi.lokum), .9); const l: HTMLElement[] = [];
        for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; s.sonra(i * 55, () => { efekt('tik', 1 + i * .06, .5); cicekUcur(o, i, Math.cos(a) * 250, Math.sin(a) * 210, 330, 60, 200, (r) => l.push(r)); }); }
        await s.bekle(980); const n = [...l]; n.forEach((r) => { void s.biter(r.animate([{ translate: '0 0' }, { translate: `${X.lokum - (parseFloat(r.style.left) + 46) - new DOMMatrix(getComputedStyle(r).transform).e}px ${Y - 260 - (parseFloat(r.style.top) + 46) - new DOMMatrix(getComputedStyle(r).transform).f}px` }], { duration: 230, easing: 'ease-in', fill: 'forwards' })).then(() => r.remove()); }); await s.bekle(220);
        efekt('pof'); goster('lokum', 'lokum-cicek'); bas(cizim(kisi.lokum), 1.6, 520); const k = soz('kn-l-mutlu', ...ilk('kn-l-cicek')); await s.bekle(420); for (let i = 0; i < 2; i++) { efekt('hop', 1.05 + i * .1); await kisi.lokum.zipla(110, 'lokum-cicek'); } await k; return 'mutlu';
      },
    },
    bulut: {
      kurbaga: async () => {
        const f = kurb.bulut, ag: Nokta = [X.bulut - 252, Y - 167]; f.koy(X.bulut - 330, Y + 30, 1160); f.poz('kurbaga/kurbaga'); belir(cizim(f), 220); efekt('kurbaga'); await s.bekle(520); f.poz('kurbaga/kurbaga-zipla'); efekt('hop', 1.2); await f.git(ag, 280, ag[1] - 20);
        const dil = f.poz('kurbaga-dil'); efekt('yapis'); await s.biter(dil.animate([{ clipPath: 'inset(0 31% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 130 })); await s.bekle(150); goster('bulut', 'bulut-kizgin'); bas(cizim(kisi.bulut), .5); f.poz('kurbaga-ot'); await f.git([X.bulut - 330, Y + 30], 300); f.yere('kurbaga-ot');
        const k = soz('kn-b-kizdi', ...ilk('kn-b-ot')); for (let i = 0; i < 4; i++) { efekt('ham', 1.2, .7); bas(cizim(f), 1.1, 330); if (i % 2 === 0) salla(cizim(kisi.bulut), 2.5, 380); await s.bekle(420); } await k; return 'kizgin';
      },
      davul: async () => {
        goster('bulut', 'bulut-davul0'); efekt('in'); bas(cizim(kisi.bulut), 1); await s.bekle(420); const k = soz('kn-b-mutlu'); await tosla(6); await k; return 'mutlu';
      },
      demet: async () => {
        goster('bulut', 'bulut-yer'); efekt('hisir'); await s.bekle(260); for (let i = 0; i < 5; i++) { efekt('ham', 1 + (i % 2) * .12); bas(cizim(kisi.bulut), .55, 300); if (i % 2 === 0) cicekUcur([X.bulut + 10, Y - 330], i, (i - 2) * 90, 250, 620, 170, 260, kapan); await s.bekle(330); }
        goster('bulut', 'bulut-tok'); efekt('gegir'); bas(cizim(kisi.bulut), 1.5, 520); await soz('kn-b-mutlu', ...ilk('kn-b-yedi')); return 'mutlu';
      },
    },
  };
  async function davulCal(l: number[]): Promise<void> { let n = 0; for (const ms of l) { kisi.kino.poz(n % 2 ? 'kino-davul0' : 'kino-davul1'); efekt('davul', n++ % 2 ? .95 : 1.15); bas(cizim(kisi.kino), .3, 150); await s.bekle(ms); } kisi.kino.poz('kino-davul0'); }
  async function tosla(n: number): Promise<void> { for (let i = 0; i < n; i++) { const r = kisi.bulut.poz('bulut-davul1'); efekt('davul', .85 + (i % 3) * .12); bas(r, .4, 160); await s.bekle(150); bas(kisi.bulut.poz('bulut-davul0'), .5, 240); await s.bekle(i % 2 ? 330 : 210); } }
  async function titre(n: number): Promise<void> { for (let i = 0; i < n && yuz.kino !== 'bekler'; i++) { cizim(dalda).animate([{ translate: '0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0' }], { duration: 110, iterations: 3 }); await s.bekle(420); } }

  /** Yeni hediye gelince arkadaş önce kendine gelir. */
  async function kendine(k: Kim): Promise<void> {
    if (yuz[k] === 'bekler') return; const f = kurb[k], once = elde[k]; yuz[k] = 'bekler'; yaz();
    if (once === 'kurbaga') { if (k === 'lokum') { s.sahne.append(f.el); f.koy(X.lokum, Y - 520, 1190); } void eve(f); }
    if (k === 'kino' && once === 'kurbaga') { efekt('hop'); await dal(false); dalda.gizle(); kisi.kino.koy(X.kino, Y); } else if (once === 'davul') efekt('pof');
    goster(k, DURUS[k]); kisi[k].yere(DURUS[k]); await s.bekle(260);
  }
  async function ver(k: Kim, a: Ne): Promise<void> {
    mesgul.add(k); verilen++; davet = false; yaz(); dolu.delete(a); esya[a].gizle(); s.sonra(900, () => { esya[a].koy(SEPET[a], DIP[a], 1210); belir(cizim(esya[a]), 320); efekt(a === 'davul' ? 'davul' : a === 'kurbaga' ? 'kurbaga' : 'hisir', 1.2, .5); s.sonra(330, () => { dolu.add(a); }); });
    await kendine(k); elde[k] = a; const y = await OLAY[k][a](); yuz[k] = y; mesgul.delete(k); sonIs = performance.now(); yaz();
    if (KIMLER.every((b) => yuz[b] === 'mutlu') && !mesgul.size) void son(); else s.cagir();
  }
  async function son(): Promise<void> {
    if (bitiyor) return; bitiyor = true; s.bitti = true; s.sirayla([]); await sira; efekt('yasasin'); const b = s.anlat('kn-bitti');
    const c = davulCal([300, 300, 170, 170, 340, 300, 300, 170, 170, 340]), l = (async () => { for (let i = 0; i < 4; i++) { await kisi.lokum.zipla(120); await s.bekle(150); } })(), d = elde.bulut === 'davul' ? tosla(5) : (async () => { for (let i = 0; i < 4; i++) { salla(cizim(kisi.bulut), 4, 560); await s.bekle(600); } })();
    await Promise.all([c, l, d]); s.tamamla(); await b;
  }

  // ── boşta: mutlular hafifçe sürdürür, bekleyen kendini belli eder ──
  let tur = 0; s.her(2300, () => {
    if (s.bitti || !s.basladi) return; const k = KIMLER[tur++ % 3]; if (mesgul.has(k)) return; const e = cizim(kisi[k]);
    if (yuz[k] === 'bekler') bas(e, .35, 520); else if (k === 'kino' && yuz.kino === 'mutlu') { kisi.kino.poz('kino-davul1'); efekt('davul', 1.1, .3); s.sonra(190, () => { if (!mesgul.has('kino')) kisi.kino.poz('kino-davul0'); }); } else if (k === 'kino' && yuz.kino === 'korkmus') void titre(1); else if (yuz[k] === 'mutlu') bas(e, .5, 520); else salla(e, 1.6, 420);
  });
  s.her(1000, () => {
    if (s.bitti || !s.basladi || mesgul.size || tt.tutulan || !verilen || konusuyor()) { if (mesgul.size || tt.tutulan) sonIs = performance.now(); return; } const bos = performance.now() - sonIs, uzgun = KIMLER.find((k) => yuz[k] !== 'mutlu');
    if (!davet && bos > 9000) { davet = true; void soz('kn-davet'); } else if (bos > 24000 && uzgun) {
      // Mutlu arkadaşlardan biri, elindekini sevecek olana uzatır.
      const v = KIMLER.find((k) => yuz[k] === 'mutlu' && elde[k] && SEVER[uzgun].includes(elde[k]!)); sonIs = performance.now(); if (!v) return; const a = elde[v]!, r = s.resim(a === 'kurbaga' ? 'kurbaga/kurbaga' : a, s.sahne), [w, h] = s.olcu(a === 'kurbaga' ? 'kurbaga/kurbaga' : a), o = a === 'kurbaga' ? KURB : 1; Object.assign(r.style, { left: X[v] - w * o / 2 + 'px', top: Y - 300 - h * o / 2 + 'px', width: w * o + 'px', zIndex: '1400' }); mesgul.add(uzgun); bas(cizim(kisi[v]), 1); efekt('firla', 1, .7); void firlat(s, r, X[uzgun] - X[v], 0, 760, 260).then(() => { r.remove(); void ver(uzgun, a); });
    }
  });

  s.cagir = () => { if (s.bitti || tt.tutulan) return; s.sirayla(NELER.filter((a) => dolu.has(a)).map((a) => cizim(esya[a]))); };
  /** Bırakılan yer hangi arkadaş: aralar yakına bölünür, minik el şaşsa da olur. */
  const kimde = (x: number, y: number): Kim | null => { if (y > 1090 || y < 230 || x < 620) return null; return x < (X.kino + X.lokum) / 2 ? 'kino' : x < (X.lokum + X.bulut) / 2 - 20 ? 'lokum' : 'bulut'; };
  const parlat = (k: Kim | null): void => { for (const b of KIMLER) { kisi[b].el.classList.toggle('kime-parlak', b === k); } dalda.el.classList.toggle('kime-parlak', k === 'kino'); };
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (tt.tutulan && kimde(x, y)) return null; const a = NELER.find((b) => Math.abs(x - SEPET[b]) < 200 && y > 1105); return a && dolu.has(a) ? a : null; },
    cizim: (ad) => { const a = ad as Ne, d = a === 'kurbaga' ? 'kurbaga/kurbaga' : a; return { ad: d, en: s.olcu(d)[0] * (a === 'kurbaga' ? KURB : 1) * CIZ * s.oran, kaynak: cizim(esya[a]) }; },
    tut: (ad) => { sonIs = performance.now(); s.sirayla([]); if (ad === 'kurbaga') efekt('kurbaga', 1.15, .7); },
    ust: (ad, x, y) => { const k = ad ? kimde(x, y) : null; parlat(k && !mesgul.has(k) ? k : null); },
    birak: (ad, x, y, u) => { const k = kimde(x, y); if (k && !mesgul.has(k)) { u.kaldir(); void ver(k, ad as Ne); } else void u.don().then(() => s.cagir()); },
    bos: (_, x, y) => { const k = kimde(x, y); if (!k || mesgul.has(k)) return; const e = k === 'kino' && yuz.kino === 'korkmus' ? cizim(dalda) : cizim(kisi[k]); if (yuz[k] === 'bekler' || yuz[k] === 'mutlu') { bas(e, 1); efekt(k === 'kino' ? 'kopek' : k === 'lokum' ? 'gul1' : 'gul2', 1.1, .7); } else { salla(e, 3); efekt('boing', 1.1, .5); } s.cagir(); },
  });

  for (const k of KIMLER) { kisi[k].koy(X[k], Y); goster(k, DURUS[k]); } for (const k of KIMLER) { kurb[k].poz('kurbaga/kurbaga'); kurb[k].gizle(); } yer.poz('davul'); yer.gizle(); yaz();
  s.elYolu = () => { const a = s.bitti ? undefined : (['demet', 'davul', 'kurbaga'] as Ne[]).find((n) => dolu.has(n)), k = KIMLER.find((q) => !elde[q] && !mesgul.has(q)); return a && k ? [[SEPET[a], 1240], [X[verilen ? k : 'lokum'], Y - 280]] : null; };
  return () => s.giris('kn-basla', 'kn-ver');
}
export const kimeVersem: Tanim = { ad: 'Kime Ne Versem?', klasor: 'kime', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
