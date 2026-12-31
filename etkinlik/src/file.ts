import './file.css';
import { efekt, konusuyor } from './ses';
import { belir, firlat, kareler, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Pazar Filesi (3 yaş, Tatlı Adımlar): çocuk tezgâhtan istediğini istediği sırayla fileye koyar, Kino'yu yürütür.
 * Karpuz ağırdır, altında kalan ezilir: domates fırlayıp Mino'nun başına konar, yumurtadan civciv çıkar, ekmek akordeon olur, balon patlar, kaktüs karpuzu deler.
 * Altında kimse yoksa da bir olay olur (balon uçurur, diken batar, yumurta tıklar). Doğru sıra, sayı ve yanlış yoktur.
 */
type Esya = 'karpuz' | 'domates' | 'yumurta' | 'ekmek' | 'balon' | 'kaktus';
interface Bilgi { duruslar: string[]; ev: Nokta; /** Filede kapladığı boy: sağlam ve ezik. */ boy: [number, number]; alt?: number }
const ESYA: Record<Esya, Bilgi> = {
  ekmek: { duruslar: ['ekmek', 'ekmek-ezik'], ev: [880, 872], boy: [76, 60] }, balon: { duruslar: ['ufle/balon', 'balon-patlak'], ev: [662, 872], boy: [128, 26], alt: 44 }, kaktus: { duruslar: ['kaktus'], ev: [1122, 872], boy: [120, 112] },
  karpuz: { duruslar: ['karpuz', 'karpuz-delik'], ev: [488, 1078], boy: [178, 178] }, domates: { duruslar: ['domates', 'domates-ezik'], ev: [800, 1078], boy: [110, 46] }, yumurta: { duruslar: ['yumurta', 'yumurta-catlak'], ev: [1070, 1078], boy: [100, 52] },
};
const ADLAR = Object.keys(ESYA) as Esya[], SIGAR = 3;
const KINO: Nokta = [1880, 1400], MINO: Nokta = [1420, 1420], EL: Nokta = [KINO[0] + 295, KINO[1] - 561], DIP = 500;
/** Filenin küçültmesi: dibi yürüyen ayağın üstünde kalsın. File bütün karelerde Kino'nun önündedir. */
const F = .88;

function kur(s: Sayfa): () => Promise<void> {
  // ── pazar: fon ile aynadaki eşi yan yana durur, yürürken kayar ──
  const dunya = document.createElement('div'), grup = document.createElement('div'); dunya.className = 'pazar-yolu'; grup.className = 'pazar-grup'; s.sahne.append(dunya, grup);
  for (let i = 0; i < 2; i++) { const r = s.resim('fon', dunya); Object.assign(r.style, { left: i * 2720 - i + 'px', top: '0', width: '2720px', height: '1530px' }); if (i) r.style.transform = 'scaleX(-1)'; }
  const tasi = (k: Kisi, ust: HTMLElement): void => { ust.append(k.el); };
  const kino = new Kisi(s, 'kino', ['dur', 'y0', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'y7', 'sasar', 'havada'], 1).golgeli(300, 0, 6, .2), mino = new Kisi(s, 'mino', ['dur', 'y0', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'y7', 'islak', 'icer', 'ceker'], 1).golgeli(260, 0, 6, .2); kino.koy(...KINO, 1200); mino.koy(...MINO, 1220); kino.poz('dur'); mino.poz('dur');
  const civciv = [0, 1, 2].map(() => { const k = new Kisi(s, 'civciv', ['dur', 'kosar'], 1).golgeli(90, 0, 3, .2); k.gizle(); return k; }); let cik = 0;
  for (const k of [mino, kino, ...civciv]) tasi(k, grup);
  const file = document.createElement('div'), ic = document.createElement('div'); file.className = 'pazar-filesi'; ic.className = 'icindekiler'; Object.assign(file.style, { left: EL[0] + 'px', top: EL[1] + 'px' });
  const [fw, fh] = s.olcu('file-arka'), ag = (ad: string): void => { const r = s.resim(ad, file); Object.assign(r.style, { left: -fw / 2 + 'px', top: '-14px', width: fw + 'px', height: fh + 'px' }); }; ag('file-arka'); file.append(ic); ag('file-on'); grup.append(file);
  const esya = {} as Record<Esya, Kisi>, ezik = new Set<Esya>(); for (const a of ADLAR) { const k = new Kisi(s, '', ESYA[a].duruslar, a === 'balon' ? { 'ufle/balon': .4, 'balon-patlak': 1 } : 1); k.el.classList.add('esya'); k.el.dataset.esya = a; esya[a] = k; }
  s.resim('damla');

  let liste: Esya[] = [], hal: 'koyar' | 'yurur' | 'doner' = 'koyar', yuruyus = 0, karpuzsuz = 0, ustte = false, dipte = false, yururMu = false, faz = 0, tempo = 2, kayma = 0, aci = 0, hiz = 0, ucus = 0, zip = 0, olay = ''; const soylendi = new Set<string>();
  let adimda: (() => void) | null = null, minoYeri: Nokta = [...MINO] as Nokta, minoKalk = 0;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { file: liste.join('+'), hal, yuruyus: String(yuruyus), olay, civciv: String(cik) }); };
  const yuz = (k: Kisi): HTMLElement => k.poz(k.simdi);
  const tepki = (e: HTMLElement, g = 1): Animation => e.animate([{ transform: 'none' }, { transform: `scale(${1 + .08 * g},${1 - .1 * g})` }, { transform: `scale(${1 - .04 * g},${1 + .07 * g})` }, { transform: 'none' }], { duration: 420 });
  const birKez = (ad: string): Promise<void> => { if (soylendi.has(ad)) return Promise.resolve(); soylendi.add(ad); return s.anlat(ad); };
  const sozBitsin = async (enCok = 3500): Promise<void> => { for (let t = 0; t < enCok && konusuyor(); t += 50) await s.bekle(50); };

  // ── file ──
  /** Filedekiler alttan yukarı dizilir; ezilen kısalır, üstündekiler iner. */
  function diz(): void {
    let y = DIP; for (const [i, a] of liste.entries()) { const k = esya[a], b = ESYA[a]; k.koy(i === 1 ? 12 : i === 2 ? -8 : 0, y + (ezik.has(a) ? 0 : (b.alt ?? 0)), 10 + i); y -= b.boy[ezik.has(a) && a !== 'karpuz' ? 1 : 0]; } yaz();
  }
  function evine(a: Esya): void { const k = esya[a]; ezik.delete(a); k.el.style.visibility = ''; tasi(k, dunya); k.el.classList.remove('filede'); k.koy(...ESYA[a].ev, 40); k.poz(ESYA[a].duruslar[0]); }
  function fileye(a: Esya): void { const k = esya[a]; liste.push(a); tasi(k, ic); k.el.classList.add('filede'); diz(); tepki(yuz(k), a === 'karpuz' ? 1.3 : .8); efekt(a === 'karpuz' ? 'gum-tahta' : 'in', a === 'karpuz' ? 1.3 : 1.1, .8); hiz += a === 'karpuz' ? 1.6 : .7; if (a === 'karpuz') tepki(yuz(kino), .7); }
  const yeri = (a: Esya): Nokta => { const k = esya[a], b = ESYA[a].boy[0]; return liste.includes(a) ? [EL[0] + k.x * F, EL[1] + (k.y - (ESYA[a].alt ?? 0) - b / 2) * F] : [k.x, k.y - b * .62]; };

  // ── yürüyüş ──
  function damla(ad: string, [x, y]: Nokta, [x1, y1]: Nokta, n: number, yay: number, dagit: number, ms = 430, z = 1400): void {
    const [w, h] = s.olcu(ad); for (let i = 0; i < n; i++) s.sonra(i * 45, () => { const r = s.resim(ad, grup), o = .6 + .5 * ((i * 7) % 5) / 5; Object.assign(r.style, { left: x - w * o / 2 + 'px', top: y - h * o / 2 + 'px', width: w * o + 'px', zIndex: String(z) }); void firlat(s, r, x1 - x + (((i * 5) % 7) / 6 - .5) * dagit, y1 - y + (((i * 3) % 7) / 6 - .5) * dagit, ms + (i % 3) * 50, yay, 200).then(() => r.remove()); });
  }
  /** Kişi yükselince gölgesi yerde kalır, küçülür ve açılır. */
  const yerde = (k: Kisi, h: number): void => { const g = k.el.querySelector<HTMLElement>('.yer-golge')!; g.style.transform = `translateY(${h}px) scale(${1 / (1 + h / 420)})`; g.style.opacity = String(.2 / (1 + h / 420)); };
  const icten = (a: Esya): Nokta => { const [x, y] = yeri(a); return [x, y + ucus]; };
  /** Karpuz ağırlığını verir: altındaki basılır, karpuz iner. */
  function bas(a: Esya): void { ezik.add(a); const d = ESYA[a].duruslar; if (d[1]) esya[a].poz(d[1]); tepki(yuz(esya[a]), 2.4); tepki(yuz(esya.karpuz), 1.2); diz(); hiz += 1.2; }
  /** Durup bakma: yol kaymaz, ayaklar da yürümez. */
  const dur = (p = 'dur'): void => { yururMu = false; kino.poz(p); if (mino.simdi[0] === 'y') mino.poz('dur'); }, devam = (): void => { kino.poz('dur'); yururMu = true; };
  /** Domates tek parça uçar; x, y ortasıdır. */
  async function domatesUcar([x, y]: Nokta, [x1, y1]: Nokta, ms: number, yay: number, don: number): Promise<void> { const [w, h] = s.olcu('domates'), r = s.resim('domates', grup); Object.assign(r.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', zIndex: '1400' }); await firlat(s, r, x1 - x, y1 - y, ms, yay, don); r.remove(); }
  let islak = 0;
  const ALTTA: Record<Exclude<Esya, 'karpuz'>, () => Promise<void>> = {
    domates: async () => { 
      const p = icten('domates'), bas0: Nokta = [MINO[0] - 20, MINO[1] - 560]; esya.domates.el.style.visibility = 'hidden'; liste = liste.filter((b) => b !== 'domates'); diz(); hiz += 1.6; tepki(yuz(esya.karpuz), 1.4); efekt('fiskir'); damla('damla', p, [p[0] - 160, p[1] + 150], 5, 90, 200); dur('sasar'); efekt('firla', 1.2, .8);
      await domatesUcar(p, bas0, 620, 330, -360); mino.poz('islak'); tepki(yuz(mino), 1.6); efekt('lap', 1.2); await s.anlat(islak++ ? 'pf-m-yine' : 'pf-m-islak'); await birKez('pf-domates');
      // Başını sallar, domates arkaya uçar.
      salla(yuz(mino), 9); efekt('boing', 1.1); await s.bekle(240); mino.poz('dur'); void domatesUcar(bas0, [bas0[0] - 1700, MINO[1] - 100], 900, 380, -720); await s.bekle(420); devam();
    },
    yumurta: async () => {
      bas('yumurta'); efekt('catla'); await s.bekle(420); const k = civciv[cik % 3], i = cik++ % 3, [x, y] = icten('yumurta'); k.koy(x, y, 1500); k.poz('dur'); efekt('civciv'); belir(yuz(k), 260); await s.bekle(330); efekt('hop', 1.4); const son = civYeri(i); ucan.add(k); await k.git(son, 620, y - 260); ucan.delete(k); k.yere('kosar'); efekt('civciv', 1.15); await birKez('pf-yumurta');
    },
    ekmek: async () => { bas('ekmek'); efekt('akordeon'); const g = adimda; let n = 0; adimda = () => { g?.(); if (n++ % 2 === 0) { efekt('akordeon', n % 4 ? 1 : 1.18, .7); yuz(esya.ekmek).animate([{ transform: 'none' }, { transform: 'scaleX(1.45)' }, { transform: 'scaleX(.92)' }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' }); } }; await birKez('pf-ekmek'); await s.bekle(900); },
    balon: async () => {
      for (const h of [60, 95, 130]) { efekt('boing', 1 + h / 400, .8); tepki(yuz(esya.balon), 1.6); await s.biter(yuz(esya.karpuz).animate([{ transform: 'none', easing: 'ease-out' }, { transform: `translateY(${-h}px) rotate(${h / 12}deg)`, easing: 'ease-in' }, { transform: 'none' }], { duration: 380 + h })); hiz += .9; }
      bas('balon'); await patla(); await birKez('pf-balon');
    },
    kaktus: async () => {
      esya.karpuz.poz('karpuz-delik'); tepki(yuz(esya.karpuz), 1.2); efekt('catla', .8); ezik.add('kaktus'); dur(); minoYeri = [MINO[0] + 60, MINO[1]]; mino.poz('icer'); efekt('fiskir', .9); const [x, y] = icten('karpuz'), saat = s.her(120, () => damla('damla', [x - 40, y], [MINO[0] + 130, MINO[1] - 425], 1, 560, 22, 800, 1190)); const ses = s.her(700, () => efekt('lap', 1.3, .5));
      await birKez('pf-kaktus'); await s.bekle(500); await sozBitsin(); clearInterval(saat); clearInterval(ses); await s.bekle(420); mino.poz('dur'); minoYeri = [...MINO] as Nokta; await s.anlat('pf-m-ic'); devam();
    },
  };
  async function patla(): Promise<void> { esya.balon.poz('balon-patlak'); efekt('patlak'); dur('sasar'); zip = 120; await s.bekle(760); devam(); }
  const YOKSA = {
    dipte: async () => { tempo = 1.5; const g = adimda; adimda = () => { g?.(); for (const a of liste.slice(1)) yuz(esya[a]).animate([{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], { duration: 300 }); }; await s.anlat('pf-k-agir'); await birKez('pf-dipte'); await s.bekle(700); },
    pat: async () => { ezik.add('balon'); diz(); await patla(); await birKez('pf-pat'); },
    /** Balon Kino'yu kaldırır; Mino ayağından çeker, önce o da kalkar, sonra ikisi iner. */
    ucar: async () => {
      await s.bekle(500); yururMu = false; kino.poz('havada'); efekt('firla', 1.1, .8); esya.balon.el.style.translate = '0 -40px'; const ilk = birKez('pf-ucar'); await kareler(s, 1000, (t) => { ucus = -265 * (1 - (1 - t) ** 2); }); await ilk; const saat = s.her(30, () => { ucus = -265 + Math.sin(performance.now() / 260) * 16; }); await s.anlat('pf-k-tut');
      efekt('kos', 1.1, .7); minoYeri = [KINO[0] - 270, MINO[1]]; await mino.git(minoYeri, 420); mino.poz('ceker'); efekt('hop'); const soz = s.anlat('pf-m-tuttum'); clearInterval(saat); await kareler(s, 620, (t) => { ucus = -265 - 45 * Math.sin(t * Math.PI / 2); minoKalk = -70 * Math.sin(t * Math.PI / 2); }); await s.bekle(260);
      await kareler(s, 720, (t) => { const e = t * t; ucus = -310 * (1 - e); minoKalk = -70 * (1 - Math.min(1, e * 2)); }); esya.balon.el.style.translate = ''; efekt('in', .8); kino.poz('dur'); tepki(yuz(kino), 1.4); hiz += 1.5; await soz; mino.poz('dur'); minoYeri = [...MINO] as Nokta; await mino.git(minoYeri, 380); yururMu = true; await s.bekle(500);
    },
    batar: async () => { let n = 0; const g = adimda; adimda = () => { g?.(); zip = 95; efekt('hop', 1.1 + .08 * (n++ % 3), .8); hiz += .8; }; await s.anlat('pf-k-batti'); await s.bekle(1300); },
    /** Yumurta sallandıkça tıklar; Kino ile Mino o ritimle dans ederek yürür. */
    dans: async () => { tempo = 3.2; let n = 0; const g = adimda; adimda = () => { g?.(); n++; efekt('tik', n % 4 === 0 ? 1.5 : 1.15); zip = 34; for (const k of [kino, mino]) k.el.animate([{ rotate: '0deg' }, { rotate: `${n % 2 ? 7 : -7}deg` }, { rotate: '0deg' }], { duration: 290 }); tepki(yuz(esya.yumurta), .9); }; await s.bekle(900); await birKez('pf-dans'); await s.bekle(1800); },
  };
  const ucan = new Set<Kisi>(), civYeri = (i: number): Nokta => [1130 - i * 105, 1448 + (i % 2) * 22];
  /** Yürüyüş kareleri: iki adım bir turdur (ikisi de sekiz kare, ters ayakla). Özel duruştaki kişi kendi duruşunda kalır. */
  function kareSec(): void { for (const [k, kay] of [[kino, 0], [mino, 4]] as [Kisi, number][]) if (k.simdi === 'dur' || k.simdi[0] === 'y') { const p = 'y' + (Math.floor(faz * 4) + kay) % 8; if (k.simdi !== p) k.poz(p); } }
  function adim(): void { const n = Math.floor(faz); efekt('adim-terlik', n % 2 ? 1 : 1.12, .6); hiz += n % 2 ? .55 : -.55; adimda?.(); }

  /** Filedeki sıraya göre olacakları sırayla oynatır. */
  async function olaylar(): Promise<void> {
    const no = liste.indexOf('karpuz'), i = liste.indexOf('balon'), j = liste.indexOf('kaktus'), oyna = async (ad: string, is: () => Promise<void>): Promise<void> => { olay = ad; yaz(); await is(); };
    if (i >= 0 && j >= 0 && Math.abs(i - j) === 1) await oyna('pat', YOKSA.pat);
    const altta = no > 0 ? liste.slice(0, no).reverse().filter((a) => !ezik.has(a)) as Exclude<Esya, 'karpuz'>[] : []; altta.sort((a, b) => +(a === 'domates') - +(b === 'domates'));  // domates Mino'nun başına konar, karpuz suyundan sonra gelsin
    for (const a of altta) { await oyna(a, ALTTA[a]); await s.bekle(200); }
    if (no === 0) await oyna('dipte', YOKSA.dipte); else if (no < 0 && i >= 0 && !ezik.has('balon')) await oyna('ucar', YOKSA.ucar); else if (no < 0 && i < 0 && j >= 0) await oyna('batar', YOKSA.batar); else if (no < 0 && i < 0) await oyna('dans', YOKSA.dans);
    if (no > 0) ustte = true; if (no === 0) dipte = true; karpuzsuz = no < 0 ? karpuzsuz + 1 : 0;
  }
  async function yuru(): Promise<void> {
    hal = 'yurur'; yaz(); s.sirayla([]); s.soru = ''; tepki(yuz(kino), .8); efekt('hop'); for (const k of civciv.slice(0, cik)) k.poz('kosar'); faz = 0; tempo = 2; adimda = null; yururMu = true; const t0 = performance.now(); await s.bekle(650); await olaylar(); while (performance.now() - t0 < 2300) await s.bekle(60); yuruyus++; olay = ''; yaz();
    // Sağdan çıkar, soldan boş fileyle döner.
    if (tempo < 2) tempo = 2; const git = (x0: number, x1: number, ms: number): Promise<void> => kareler(s, ms, (t) => { grup.style.transform = `translateX(${x0 + (x1 - x0) * t}px)`; }); efekt('kos', 1, .6); await git(0, 1750, 720);
    hal = 'doner'; yururMu = false; adimda = null; for (const a of ADLAR) evine(a); liste = []; diz(); kino.poz('dur'); mino.poz('dur'); await s.bekle(80); const k0 = kayma; await kareler(s, 420, (t) => { kayma = k0 * (1 - t * t * (3 - 2 * t)); });
    const biter = yuruyus >= 5 || (yuruyus >= 3 && ustte && dipte); ADLAR.forEach((a, i) => belir(yuz(esya[a]), 300, i * 50)); yururMu = true; tempo = 2.6; donus = true; const yol = git(-2350, 0, 1000);
    if (!biter) { hal = 'koyar'; s.soru = 'pf-koy'; yaz(); s.cagir(); } await yol; donus = false; yururMu = false; kino.poz('dur'); mino.poz('dur'); for (const k of civciv.slice(0, cik)) k.poz('dur'); efekt('in');
    if (biter) { void son(); return; } const bosta = (): boolean => hal === 'koyar' && !liste.length && !tt.tutulan; if (yuruyus < 3) { await sozBitsin(); if (bosta()) await s.anlat('pf-tekrar'); }
  }
  let donus = false;
  function kare(dt: number): void {
    if (yururMu) { const once = Math.floor(faz); faz += dt * tempo; if (!donus) kayma = Math.min(2700, kayma + dt * 250); if (Math.floor(faz) !== once) adim(); kareSec(); }
    zip = Math.max(0, zip - dt * 260); const h = yururMu ? Math.abs(Math.sin(faz * Math.PI)) : 0, ky = -h * 12 - (yururMu ? h : zip > 0 ? Math.sin(Math.min(1, zip / 120) * Math.PI) : 0) * zip + ucus;
    kino.koy(KINO[0], KINO[1] + ky, 1200); yerde(kino, -ky); yerde(mino, -minoKalk); if (!mino.el.getAnimations().length) mino.koy(minoYeri[0], minoYeri[1] + minoKalk - (yururMu ? Math.abs(Math.cos(faz * Math.PI)) * 12 : 0), 1220);
    civciv.slice(0, cik).forEach((k, i) => { if (!ucan.has(k)) { const [x, y] = civYeri(i); k.koy(x, y - (yururMu ? Math.abs(Math.sin(faz * Math.PI * 2 + i)) * 26 : 0), 1500); } });
    const agir = liste.includes('karpuz') ? 1 : 0; hiz += (-aci * 42 - hiz * 3.2) * dt; aci += hiz * dt; file.style.transform = `translateY(${ky}px) rotate(${aci * (agir ? 4 : 7)}deg) scale(${F},${F * (1 + agir * .04)})`; dunya.style.transform = `translateX(${-kayma}px)`;
  }

  async function son(): Promise<void> { hal = 'doner'; s.bitti = true; yaz(); s.sirayla([]); await sozBitsin(); efekt('yasasin'); const b = s.anlat('pf-bitti'); for (const k of [kino, mino]) { tepki(yuz(k), 1.2); await s.bekle(160); } zip = 110; if (cik) efekt('civciv', 1.1); await s.bekle(900); s.tamamla(); await b; }
  // Çocuk karpuzu iki yürüyüştür almadıysa karpuz kendini belli eder; söz söylenmez.
  s.her(1900, () => { if (hal === 'koyar' && karpuzsuz >= 2 && !tt.tutulan && !liste.includes('karpuz')) { efekt('gicir', 1.3, .4); yuz(esya.karpuz).animate([{ transform: 'none' }, { transform: 'translateX(-22px) rotate(-14deg)' }, { transform: 'translateX(26px) rotate(16deg)' }, { transform: 'translateX(-10px) rotate(-6deg)' }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' }); } });

  s.cagir = () => { if (s.bitti || hal !== 'koyar' || tt.tutulan) return; s.sirayla(liste.length === SIGAR ? [yuz(kino)] : ADLAR.filter((a) => !liste.includes(a)).map((a) => yuz(esya[a]))); };
  const filede = (x: number, y: number): boolean => x > 1700 && y > 420;
  const kinoda = (x: number, y: number): boolean => Math.abs(x - KINO[0]) < 230 && y > KINO[1] - 860 && y < KINO[1] + 60;
  const altinda = (x: number, y: number): Esya | null => { let en: Esya | null = null, d = 1; for (const a of ADLAR) { const [ax, ay] = yeri(a), r = Math.hypot((x - ax) / (liste.includes(a) ? 130 : 145), (y - ay) / (liste.includes(a) ? 78 : 125)); if (r < d) { d = r; en = a; } } return en; };
  let fileSirasi = -1;
  const tt: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (hal !== 'koyar' || (tt.tutulan && filede(x, y))) return null; const a = altinda(x, y); if (a && !liste.includes(a) && liste.length + (tt.tutulan && fileSirasi >= 0 ? 1 : 0) >= SIGAR) return null; return a; },
    cizim: (ad) => { const a = ad as Esya, d = ESYA[a].duruslar[0]; return { ad: d, en: s.olcu(d)[0] * (a === 'balon' ? .4 : 1) * 1.12 * s.oran, kaynak: yuz(esya[a]) }; },
    tut: (ad) => { const a = ad as Esya; fileSirasi = liste.indexOf(a); if (fileSirasi >= 0) { liste.splice(fileSirasi, 1); diz(); } s.sirayla([]); },
    iptal: (ad, u) => {
      u.kaldir();
      if (fileSirasi >= 0) { liste.splice(fileSirasi, 0, ad as Esya); diz(); }
      s.cagir();
    },
    ust: (ad, x, y) => file.classList.toggle('parlak', !!ad && filede(x, y)),
    birak: (ad, x, y, u) => {
      const a = ad as Esya; if (filede(x, y)) { u.kaldir(); fileye(a); if (liste.length === SIGAR) { s.soru = 'pf-yuru'; if (soylendi.has('pf-yuru')) s.cagir(); else { soylendi.add('pf-yuru'); s.cagir(); void s.anlat('pf-yuru', true); } } else s.cagir(); }
      else if (esya[a].el.parentElement === ic) { evine(a); const [ex, ey] = yeri(a); void u.git(ex, ey, 1 / 1.12, 260).then(() => { u.kaldir(); efekt('birak'); s.cagir(); }); } else void u.don().then(() => s.cagir());
    },
    bos: (_, x, y) => {
      if (hal === 'yurur') { // Yürürken dokunulan karşılık verir.
        const b = altinda(x, y); if (b && liste.includes(b)) { tepki(yuz(esya[b]), 1.6); hiz += 1.6; efekt(b === 'karpuz' ? 'gum-tahta' : 'boing', 1.2, .8); } else if (kinoda(x, y) || filede(x, y)) { zip = 100; hiz += 1.2; efekt('hop', 1.1); } else if (Math.hypot(x - minoYeri[0], y - minoYeri[1] + 330) < 320) { efekt('miyav'); tepki(yuz(mino), 1); } else if (cik) efekt('civciv', 1.1); return;
      }
      if (hal !== 'koyar' || donus) return; const a = altinda(x, y); if (a && !liste.includes(a)) { salla(yuz(esya[a]), 6); efekt('tik'); s.cagir(); return; }
      if (kinoda(x, y) || filede(x, y)) { if (liste.length === SIGAR) void yuru(); else { salla(yuz(kino), 4); efekt('gul1', 1.1, .7); hiz += 1.4; s.cagir(); } } else if (Math.hypot(x - MINO[0], y - MINO[1] + 330) < 320) { efekt('miyav'); tepki(yuz(mino), .8); } else for (const [i, k] of civciv.slice(0, cik).entries()) if (Math.hypot(x - civYeri(i)[0], y - civYeri(i)[1] + 60) < 100) { efekt('civciv', 1.1); void yuz(k).animate([{ transform: 'none' }, { transform: 'translateY(-60px)' }, { transform: 'none' }], { duration: 360 }); }
    },
  });

  for (const a of ADLAR) evine(a); yaz();
  let once = 0; const don = (n: number): void => { if (!s.yasiyor) return; if (once) kare(Math.min(.04, (n - once) / 1000)); once = n; requestAnimationFrame(don); }; requestAnimationFrame(don);
  s.elYolu = () => { if (hal !== 'koyar' || donus || s.bitti) return null; if (liste.length === SIGAR) return [[KINO[0], KINO[1] - 430]]; const a = (['domates', 'yumurta', 'karpuz', ...ADLAR] as Esya[]).find((b) => !liste.includes(b))!; return [[ESYA[a].ev[0], ESYA[a].ev[1] - 70], [EL[0], EL[1] + 330]]; };
  return () => s.giris('pf-basla', 'pf-koy');
}
export const pazarFilesi: Tanim = { ad: 'Pazar Filesi', klasor: 'file', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, bitisUst: true, kur };
