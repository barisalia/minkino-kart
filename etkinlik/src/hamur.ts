import './tuval-kisi.css';
import './hamur.css';
import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { parmakYakala, birakmayiDinle, kareler, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Uzun Hamur (3 yaş, Minik Ustalar): Lokum ile Bulut aynı hamuru iki ucundan çekişir, Mino ortada "eyvah" der. Çocuk hamuru istediği yerden parmağıyla keser.
 * İkisi de kendi parçasıyla geriye oturur. Parçalar alt alta, sol uçları aynı hizada durur: "Uzun!", "Kısa!". Sonra herkes kendininkini giyer: kısası bıyık, uzunu sargı, eşitse iki taç.
 * Yanlış kesim yok; kimin kısa kalacağını çocuk seçer. Yeniden yuvarlanan hamur yine çekiştirilir.
 */
type Dost = 'lokum' | 'bulut';
type Kim = Dost | 'mino';
type Sonuc = 'biyik' | 'tac' | 'mumya';
type Uc = 'uc' | 'kes';
const MASA = 930, X0 = 380, W0 = 1960, Y = 1180, SIRA = { uzun: 1065, kisa: 1300 }, KISI_X: Record<Kim, number> = { lokum: 560, mino: 1360, bulut: 2160 };
/** Arkadaşın elinde toplanan hamurun boyu; oyundaki kesim sayısı. */
const ENAZ = 300, KEZ = 3;
/** Çekişilen hamur: çizimlerdeki kesik kenarlar, hamurun ortası, iki elin dışındaki uçlar, kesilebilecek yer. */
const GER = { sol: 1000, sag: 1720, y: 803.5, bas: 566, son: 2154, enAz: 1114, enCok: 1606 }, GBOY = 166, GYARI = 114, GKES = 102, TASMA = 100, PAY = 40, GORAN = W0 / (GER.son - GER.bas);
/** Geriye oturma karelerinde kesik kenarın yeri. */
const KENAR: Record<Dost, Nokta[]> = {
  lokum: [[1000, 803.5], [966, 676.5], [909, 635.5], [899, 697.5], [875, 851.5], [949, 824.5], [891, 836.5], [895, 856.5]],
  bulut: [[1720, 803.5], [1742, 703.5], [1774, 636.5], [1776, 704.5], [1819, 856.5], [1811, 801.5], [1813, 826.5], [1812, 857.5]],
};
/** Hamur çizimlerinin ölçüsü (kenarlarında 4 piksel pay var): yuvarlak uçların eni ve kesilme parçalarında kesiğin yarı eni. */
const BOY = 218, EN = 1968, UC = 164, KES = 134, YARI = 150;
const yumusak = (t: number): number => t * t * (3 - 2 * t), geriden = (t: number): number => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const pozlar = (ad: string, l: string): Record<string, string> => Object.fromEntries(l.split(' ').map((d) => [d, `${ad}-${d}`]));
const obur = (k: Dost): Dost => (k === 'lokum' ? 'bulut' : 'lokum');
const diz = (ad: string, n: number): string => Array.from({ length: n }, (_, i) => ad + i).join(' ');

/** Bir hamur şeridi. Uçları çizimdir; kod yalnız düz ortasını istenen boya getirir. (x, y): sol ucu, kalınlığının ortası. */
class Serit {
  readonly el = document.createElement('div'); private t = document.createElement('canvas'); private c = this.t.getContext('2d')!; x = 0; y = 0; boy = 0; private son: [number, Uc, Uc, string, number] = [0, 'uc', 'uc', '', 0];
  constructor(private s: Sayfa, private r: Record<'butun' | 'cukur' | 'boyun' | 'kopuk', HTMLImageElement>, z: number) {
    this.el.className = 'hm-parca'; this.el.style.zIndex = String(z); this.el.style.visibility = 'hidden'; this.el.append(this.t); s.sahne.append(this.el); Object.assign(this.t.style, { width: EN + 'px', height: BOY + 'px', left: '-4px', top: -BOY / 2 + 'px' });
  }
  /** iz: parmağın altındaki çukur ya da kopmadan önceki ince boyun; izX soldan uzaklığı. */
  ciz(boy = this.son[0], sol = this.son[1], sag = this.son[2], iz = '', izX = 0): void {
    this.son = [boy, sol, sag, iz, izX]; this.boy = boy; const k = Math.min(1, Math.max(.4, this.s.oran * devicePixelRatio)), p = (v: number): number => Math.round(v * k), h = p(BOY), { butun, kopuk } = this.r;
    if (this.t.width !== p(EN) || this.t.height !== h) { this.t.width = p(EN); this.t.height = h; } else this.c.clearRect(0, 0, this.t.width, h); if (!butun.naturalWidth || !kopuk.naturalWidth || !boy) return;
    const c = this.c, son = boy + 8, a = sol === 'uc' ? UC : KES, b = sag === 'uc' ? UC : KES; c.imageSmoothingQuality = 'high';
    c.drawImage(butun, 900, 0, 40, BOY, p(a) - 1, 0, p(son - b) - p(a) + 2, h);
    if (sol === 'uc') c.drawImage(butun, 0, 0, UC, BOY, 0, 0, p(UC), h); else c.drawImage(kopuk, 326, 0, KES, BOY, 0, 0, p(KES), h);
    if (sag === 'uc') c.drawImage(butun, EN - UC, 0, UC, BOY, p(son - UC), 0, p(son) - p(son - UC), h); else c.drawImage(kopuk, 160, 0, KES, BOY, p(son - KES), 0, p(son) - p(son - KES), h);
    if (iz) { const x = p(izX + 4 - YARI), w = p(izX + 4 + YARI) - x; c.clearRect(x, 0, w, h); c.drawImage(this.r[iz as 'cukur' | 'boyun'], 310 - YARI, 0, 2 * YARI, BOY, x, 0, w, h); }
  }
  koy(x: number, y: number): this { this.x = x; this.y = y; Object.assign(this.el.style, { left: x + 'px', top: y + 'px', visibility: 'visible' }); return this; }
  /** Ortasından büyür, ezilir, döner. */
  bic(ex = 1, ey = 1, aci = 0): void { this.el.style.transformOrigin = `${this.boy / 2}px 0`; this.el.style.transform = ex === 1 && ey === 1 && !aci ? '' : `rotate(${aci}deg) scale(${ex},${ey})`; }
  gizle(): void { this.el.style.visibility = 'hidden'; this.bic(); }
}

/** İki arkadaşın arasında gerilen hamurun ortası. Uçları karakterlerin çizimindedir; burada yalnız iki kesik kenarın arası durur. */
class Gergin {
  readonly el = document.createElement('div'); private t = document.createElement('canvas'); private c = this.t.getContext('2d')!; private son: [number, string, number] = [0, '', 0];
  constructor(private s: Sayfa, private r: Record<'orta' | 'cukur' | 'boyun' | 'kopuk', HTMLImageElement>, private en: number, z: number) {
    this.el.className = 'hm-parca'; this.el.style.zIndex = String(z); this.el.style.visibility = 'hidden'; this.el.append(this.t); s.sahne.append(this.el); Object.assign(this.t.style, { width: en + 'px', height: GBOY + 'px', left: '0', top: -GBOY / 2 + 'px' });
  }
  /** Parlama ayrı katmanda, hamurun arkasındadır: aynı hamurun kopyası iki yana TASMA kadar uzar, hattı kopyanın kenarı çizer, uçları maskeyle erir. */
  isikli(): void {
    const k = document.createElement('div'), t = document.createElement('canvas'), c = t.getContext('2d')!, en = this.en + 2 * TASMA, ciz = (): void => { t.width = 64; t.height = GBOY; c.drawImage(this.r.orta, 4, 0, 32, GBOY, 0, 0, 64, GBOY); };
    k.className = 'hm-isik'; Object.assign(k.style, { left: -TASMA + 'px', top: -GBOY / 2 - PAY + 'px', width: en + 'px', height: GBOY + 2 * PAY + 'px' }); Object.assign(t.style, { left: '0', top: PAY + 'px', width: en + 'px', height: GBOY + 'px' });
    k.append(t); this.el.prepend(k); if (this.r.orta.complete && this.r.orta.naturalWidth) ciz(); else this.r.orta.addEventListener('load', ciz, { once: true });
  }
  /** iz: 'cukur' | 'boyun' izX'te; 'sag' | 'sol': o ucu kesilmiş parça. */
  ciz(boy = this.son[0], iz = this.son[1], izX = this.son[2]): void {
    this.son = [boy, iz, izX]; const k = Math.min(1, Math.max(.4, this.s.oran * devicePixelRatio)), p = (v: number): number => Math.round(v * k), h = p(GBOY), { orta, kopuk } = this.r;
    if (this.t.width !== p(this.en) || this.t.height !== h) { this.t.width = p(this.en); this.t.height = h; } else this.c.clearRect(0, 0, this.t.width, h); if (!orta.naturalWidth || !kopuk.naturalWidth || boy <= 0) return;
    const c = this.c, a = iz === 'sol' ? GKES : 0, b = iz === 'sag' ? GKES : 0; c.imageSmoothingQuality = 'high'; if (boy > a + b) c.drawImage(orta, 4, 0, 32, GBOY, p(a) - (a ? 1 : 0), 0, p(boy - b) - p(a) + (a ? 1 : 0) + (b ? 1 : 0), h);
    if (a) c.drawImage(kopuk, 248, 0, GKES, GBOY, 0, 0, p(GKES), h); if (b) c.drawImage(kopuk, 122, 0, GKES, GBOY, p(boy - GKES), 0, p(boy) - p(boy - GKES), h);
    if (iz === 'cukur' || iz === 'boyun') { const x = p(izX - GYARI), w = p(izX + GYARI) - x; c.clearRect(x, 0, w, h); c.drawImage(this.r[iz], 236 - GYARI, 0, 2 * GYARI, GBOY, x, 0, w, h); }
  }
  koy(x: number, y: number): void { Object.assign(this.el.style, { left: x + 'px', top: y + 'px', visibility: 'visible' }); }
  gizle(): void { this.el.style.visibility = 'hidden'; }
}

function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni } = sozSirasi(s), masa = s.koy('masa', 0, MASA, 1, 100); masa.style.pointerEvents = 'none';
  const DOST = 'bekler kapar guler biyik-takar sar0 sar1 sar2 sar3 sar4 sar5 sar6 sar7 sar8 mumya mumya-guler biyik tac-takar tac';
  const kisi: Record<Kim, TuvalKisi> = { lokum: new TuvalKisi(s, pozlar('lokum', DOST), 'bekler'), bulut: new TuvalKisi(s, pozlar('bulut', DOST), 'bekler'), mino: new TuvalKisi(s, pozlar('mino', 'bekler uzun kisa yuv0 yuv1 yuv2 yuv3 yuv4 yuv5 yuv6 yuv7 yuv8 yuv9 ayni guler'), 'bekler') };
  /** Çekişme çizimleri sahnedeki yerleriyle kesilmiştir; hamurun ek yeri kaymasın diye kod bunları oynatmaz. */
  const cek: Record<Kim, TuvalKisi> = { lokum: new TuvalKisi(s, pozlar('lokum', diz('ceker', 10) + ' ' + diz('oturur', 8)), 'ceker0'), bulut: new TuvalKisi(s, pozlar('bulut', diz('ceker', 10) + ' ' + diz('oturur', 8)), 'ceker5'), mino: new TuvalKisi(s, pozlar('mino', diz('eyvah', 10)), 'eyvah7') };
  cek.lokum.koy(500, 940, 70); cek.bulut.koy(2220, 940, 70); cek.mino.koy(1360, 940, 30);
  /** Duruşların üstüne binen hareket: b boy uzaması, a eğilme, y masanın arkasına inme. */
  const hal: Record<Kim, { b: number; a: number; y: number; faz: number }> = { lokum: { b: 0, a: 0, y: 0, faz: 0 }, mino: { b: 0, a: 0, y: 0, faz: 1.3 }, bulut: { b: 0, a: 0, y: 0, faz: 2.6 } };
  /** Mino'nun masaya uzandığı pozlar masanın önünde, kalan her şey arkasında durur. */
  const poz = (k: Kim, d: string): void => { cek[k].poz(''); kisi[k].poz(d); if (k === 'mino') kisi.mino.el.style.zIndex = d.startsWith('yuv') ? '130' : '30'; };
  kisi.lokum.koy(KISI_X.lokum, MASA + 6, 20); kisi.bulut.koy(KISI_X.bulut, MASA + 6, 20); kisi.mino.koy(KISI_X.mino, MASA + 300, 30);
  const resim = { butun: s.resim('butun'), cukur: s.resim('cukur'), boyun: s.resim('boyun'), kopuk: s.resim('kopuk') }, butun = new Serit(s, resim, 110), sol = new Serit(s, resim, 140), sag = new Serit(s, resim, 141);
  const ince = { orta: s.resim('ince-orta'), cukur: s.resim('ince-cukur'), boyun: s.resim('ince-boyun'), kopuk: s.resim('ince-kopuk') }, ger = new Gergin(s, ince, GER.sag - GER.sol + 8, 60), gSol = new Gergin(s, ince, 700, 60), gSag = new Gergin(s, ince, 700, 60);
  for (const r of [...Object.values(resim), ...Object.values(ince)]) r.addEventListener('load', () => { for (const p of [butun, ger]) p.ciz(); });
  ger.el.classList.add('hm-ger'); ger.isikli();
  // ── çekişme ──
  let cekiliyor = true, faz = 0, sonKare = -1, hiz = 1, onceki = 0; const hamurCiz = (iz = '', x = 0): void => ger.ciz(GER.sag - GER.sol + 8, iz, x ? x - GER.sol + 4 : 0);
  /** Lokum asılırken Bulut öne kayar; Mino hep asılana bakar. */
  const cekKare = (i: number): void => { if (i === sonKare) return; sonKare = i; cek.lokum.poz('ceker' + i); cek.bulut.poz('ceker' + (i + 5) % 10); cek.mino.poz('eyvah' + (i + 7) % 10); };
  function cekis(): void { for (const k of Object.keys(kisi) as Kim[]) { kisi[k].poz(''); hal[k].b = hal[k].a = hal[k].y = 0; } butun.gizle(); hamurCiz(); ger.koy(GER.sol - 4, GER.y); cekiliyor = true; sonKare = -1; cekKare(Math.floor(faz) % 10); }

  const duvar = document.createElement('div'); duvar.className = 'hm-duvar'; s.sahne.append(duvar);
  /** Kamera: arkadaşlar süslenirken masa boş kalmasın diye biraz yukarı bakar. */
  let bakis = 0; const kamera = (yukari: boolean): Promise<void> => { const a = bakis, b = yukari ? Math.max(0, s.gor.y1 - .24 * (s.gor.y1 - s.gor.y0) - MASA) : 0; return kareler(s, 620, (t) => { bakis = a + (b - a) * yumusak(t); s.sahne.style.translate = `0 ${bakis * s.oran}px`; }); };

  // ── durum ──
  let mesgul = true, kez = 0, oldu = '', kesik = 0; const giyen: Partial<Record<Dost, Sonuc>> = {}, dedi = new Set<string>();
  const yaz = (): void => { Object.assign(s.sahne.dataset, { hamur: s.bitti ? 'bitti' : mesgul ? 'is' : 'sec', mesgul: mesgul ? '1' : '0', kez: String(kez), oldu, kesik: String(Math.round(kesik)) }); };
  /** Söz biterken iş sürsün: en az `az`, en çok `cok` beklenir. */
  const soz = async (ad: string, az: number, cok: number, kes = false): Promise<void> => { await Promise.all([s.bekle(az), Promise.race([kes ? yeni(ad) : de(ad), s.bekle(cok)])]); };
  function dongu(n: number): void {
    if (!s.yasiyor) return; if (cekiliyor) { faz += Math.min(100, n - onceki) / (1000 / 12) * hiz; cekKare(Math.floor(faz) % 10); } onceki = n;
    for (const k of Object.keys(kisi) as Kim[]) {
      const h = hal[k], f = n / 1000 + h.faz, on = k === 'mino' && kisi.mino.el.style.zIndex === '130', a = on ? 0 : h.a + .7 * Math.sin(f * 1.5), b = h.b + (on ? 0 : .008 * Math.sin(f * 2.6)); // eğilince gövdenin altı masanın arkasında kalsın diye biraz iner
      if (k === 'mino') kisi.mino.el.style.transformOrigin = on ? '0 0' : '0 -300px'; // gövdesi masa çizgisinden büyür
      kisi[k].el.style.transform = `translateY(${h.y + Math.abs(a) * 5}px) rotate(${a}deg) scale(${1 - b * .5},${1 + b})`;
    } requestAnimationFrame(dongu);
  }
  /** Olduğu yerde uzayıp kısalarak sevinir. */
  const hopla = (k: Kim, ms = 420, guc = .07): Promise<void> => kareler(s, ms, (t) => { hal[k].b = guc * Math.sin(t * Math.PI * 3) * (1 - t); });
  const salla = (k: Kim, ms: number, aci = 4): Promise<void> => kareler(s, ms, (t) => { hal[k].a = aci * Math.sin(t * Math.PI * ms / 210) * Math.sin(t * Math.PI); });
  const nabiz = (p: Serit, ms = 520): Promise<void> => kareler(s, ms, (t) => { const u = Math.sin(t * Math.PI * 2) * (1 - t); p.bic(1 + .03 * u, 1 + .13 * u); });

  /** Masanın arkasından doğrulur: oturmuş duruştan ayaktaki duruşa geçer. */
  const dogrul = (k: Dost, d: string): Promise<void> => { hal[k].y = 210; poz(k, d); return kareler(s, 380, (t) => { hal[k].y = 210 * (1 - geriden(t)); }); };

  // ── giyinme ──
  /** Parça arkadaşın eline uçar, kısalarak toplanır. */
  async function ucur(p: Serit, k: Dost): Promise<void> {
    const { x, y, boy } = p, hx = KISI_X[k], x1 = hx - ENAZ / 2; p.el.style.zIndex = '145'; efekt('hop', k === 'lokum' ? 1.1 : .95, .7);
    await kareler(s, 400, (t) => { const u = yumusak(t), b = boy + (ENAZ - boy) * u; p.ciz(b); p.koy(x + (x1 - x) * u, y + (800 - y) * u - 130 * Math.sin(t * Math.PI)); p.bic(1 - .3 * u, 1 - .3 * u, 14 * Math.sin(t * Math.PI * 2)); }); p.gizle();
  }
  async function giy(k: Dost, p: Serit, n: Sonuc): Promise<void> {
    const h = hal[k]; giyen[k] = n; poz(k, 'kapar'); void hopla(k, 300, .06); await ucur(p, k);
    if (n === 'mumya') { // kendi çevresinde döner, hamur her dönüşte bir tur daha sarar
      efekt('hamur-sar', 1, .9); let i = -1; await kareler(s, 833, (t) => { const j = Math.min(9, Math.floor(t * 10)); if (j !== i) { i = j; poz(k, j === 9 ? 'mumya' : 'sar' + j); } h.a = 1.5 * Math.sin(t * Math.PI * 2); }); h.a = 0; /* dönüş çizimdedir, kod yalnız hafif sallar */ efekt('pof', 1.1, .7); await hopla(k, 460, .08);
    } else { poz(k, n + '-takar'); await hopla(k, 430, .045); poz(k, n); efekt(n === 'tac' ? 'tik' : 'hop', 1.2, .6); await hopla(k, 360, .08); }
  }
  /** Ne giydiğini kendi söyler; aynı söz ikinci kez söylenmez, güler. */
  async function soyler(k: Dost): Promise<void> {
    const n = giyen[k]; if (!n) return; const ad = `hm-${k[0]}-${n}`; if (n === 'mumya') poz(k, 'mumya-guler'); const h = n === 'mumya' ? salla(k, 1250, 5) : hopla(k, 900, .05);
    if (dedi.has(ad)) { efekt(k === 'lokum' ? 'gul2' : 'gul1', 1.1, .8); await h; } else { dedi.add(ad); await soz(ad, 700, 2300); } if (n === 'mumya') poz(k, 'mumya');
  }

  // ── kesme ──
  /** Hamur kopunca ikisi de asıldığı güçle geriye oturur; herkes elindekini bırakmaz. */
  async function otur(c: number): Promise<void> {
    cekiliyor = false; ger.gizle(); const lb = c - GER.sol - 11, rb = GER.sag - c - 11; gSol.ciz(lb + 3, 'sag'); gSag.ciz(rb + 3, 'sol'); cek.mino.poz('eyvah9'); let i = -1;
    await kareler(s, 8000 / 12, (t) => { const j = Math.min(7, Math.floor(t * 8)); if (j === i) return; i = j; for (const k of ['lokum', 'bulut'] as Dost[]) cek[k].poz('oturur' + j); const [ax, ay] = KENAR.lokum[j], [bx, by] = KENAR.bulut[j]; gSol.koy(ax - 3, ay); gSag.koy(bx - rb, by); if (j === 1) efekt('hop', .8, .7); if (j === 4) { efekt('pof', .8, 1); s.sars([[0, 10], [0, -5]], 240); } });
  }
  async function kes(x: number): Promise<void> {
    mesgul = true; s.sirayla([]); s.el.querySelector('.el')?.remove(); s.soru = ''; kez++; oldu = ''; const esit = Math.abs(x - 1360) < 75, c = esit ? 1360 : Math.min(GER.enCok, Math.max(GER.enAz, x)); kesik = c; yaz();
    efekt('hamur-kes', .95 + .1 * (kez % 2), 1); hamurCiz('cukur', c); await s.bekle(70); hamurCiz('boyun', c); await s.bekle(110); await otur(c); await s.bekle(420); if (!s.yasiyor) return;
    // Ellerinden masaya iner: alt alta, sol uçları aynı hizada. Hangisinin uzun olduğu burada görülür.
    const lb = (c - GER.bas) * GORAN, rb = (GER.son - c) * GORAN, uzun = lb >= rb ? sol : sag, kisa = uzun === sol ? sag : sol, alan: Dost = uzun === sol ? 'lokum' : 'bulut', e = KENAR.lokum[7], f = KENAR.bulut[7];
    for (const p of [sol, sag]) { p.bic(); p.el.style.zIndex = '140'; } sol.ciz(lb, 'uc', 'kes'); sag.ciz(rb, 'kes', 'uc'); gSol.gizle(); gSag.gizle(); void dogrul('lokum', 'bekler'); void dogrul('bulut', 'bekler'); efekt('hop', 1, .5);
    const yer = (p: Serit, b: number, cx: number, cy: number, t: number): void => { const u = 1 - (1 - t) ** 3, y1 = p === uzun ? SIRA.uzun : SIRA.kisa; p.koy(cx - b / 2 + (X0 - cx + b / 2) * u, cy + (y1 - cy) * u); p.bic(1 / GORAN + (1 - 1 / GORAN) * u, .75 + .25 * u); };
    await kareler(s, 460, (t) => { yer(sol, lb, e[0] + (c - GER.sol) - (c - GER.bas) / 2, e[1], t); yer(sag, rb, f[0] - (GER.sag - c) + (GER.son - c) / 2, f[1], t); }); sol.bic(); sag.bic(); await s.bekle(120);
    if (esit) { poz('mino', 'ayni'); void nabiz(uzun, 700); void nabiz(kisa, 700); await soz('hm-ayni', 1100, 1900, true); }
    else { poz('mino', 'uzun'); efekt('hamur-uzar', 1, .35); void nabiz(uzun, 700); await soz('hm-uzun', 950, 1500, true); poz('mino', 'kisa'); void nabiz(kisa, 600); await soz('hm-kisa', 850, 1500); }
    if (!s.yasiyor) return; poz('mino', 'bekler'); void kamera(true); const a = giy(alan, uzun, esit ? 'tac' : 'mumya'); await s.bekle(330); await Promise.all([a, giy(obur(alan), kisa, esit ? 'tac' : 'biyik')]); if (!s.yasiyor) return; poz('mino', 'guler');
    if (esit) void kareler(s, 800, (t) => { const u = 8 * Math.sin(t * Math.PI); hal.lokum.a = u; hal.bulut.a = -u; }); // taçlılar birbirine selam verir
    await soyler(alan); await soyler(obur(alan)); if (!s.yasiyor) return; oldu = (['lokum', 'bulut'] as Dost[]).map((k) => `${k}:${giyen[k]}`).join(' ');
    if (kez >= KEZ) await son(); else await geri();
  }
  /** Parçalar Mino'ya geri döner, yuvarlanır; baştaki uzun hamur yeniden olur. */
  async function geri(): Promise<void> {
    const l = (['lokum', 'bulut'] as Dost[]).filter((k) => giyen[k]), parca = [sol, sag]; yaz(); void kamera(false); void de(kez === 1 ? 'hm-yuvarla' : 'hm-birdaha');
    await Promise.all(l.map(async (k, i) => { const p = parca[i]; poz(k, 'kapar'); void hopla(k, 280, .06); p.ciz(ENAZ, 'uc', 'uc'); const x = KISI_X[k] - ENAZ / 2, x1 = 1360 - ENAZ / 2; efekt('hop', 1.2, .5); await kareler(s, 430, (t) => { p.koy(x + (x1 - x) * yumusak(t), 800 + 240 * t - 260 * Math.sin(t * Math.PI)); p.bic(.7, .7, 300 * t * (k === 'lokum' ? 1 : -1)); }); p.gizle(); poz(k, 'bekler'); }));
    delete giyen.lokum; delete giyen.bulut; poz('lokum', 'bekler'); poz('bulut', 'bekler'); efekt('pof', .9, .8); s.sonra(520, () => efekt('hamur-uzar', 1, .9)); let y = -1;
    await kareler(s, 1250, (t) => { const i = Math.min(14, Math.floor(t * 15)); if (i !== y) { y = i; poz('mino', 'yuv' + (i + 1) % 10); } }); // saniyede 12 çizim: bir tam yuvarlayış, sonra hamur yayılır ve öyle kalır
    // Mino'nun elindeki kalın parça iki yana uzar.
    poz('mino', 'bekler'); await kareler(s, 460, (t) => { const u = geriden(t), b = Math.min(W0, 468 + (W0 - 468) * u); butun.ciz(b, 'uc', 'uc'); butun.koy(1360 - b / 2, 1004 + (Y - 1004) * Math.min(1, u)); butun.bic(1, .72 + .28 * u); }); butun.ciz(W0, 'uc', 'uc'); butun.koy(X0, Y); await nabiz(butun, 300); butun.bic(); if (!s.yasiyor) return;
    // İkisi birden atılır, hamuru masadan kapıp yine çekişmeye başlar.
    poz('lokum', 'kapar'); poz('bulut', 'kapar'); void hopla('lokum', 300, .08); void hopla('bulut', 300, .08); efekt('hop', 1.1, .7); await kareler(s, 340, (t) => { const u = yumusak(t); butun.koy(X0, Y + (GER.y - Y) * u - 60 * Math.sin(t * Math.PI)); butun.bic(1 + (1 / GORAN - 1) * u, 1 - .25 * u); });
    faz = 0; cekis(); efekt('hamur-uzar', 1.1, .5); mesgul = false; s.soru = 'hm-kes'; yaz(); s.cagir();
  }
  async function son(): Promise<void> {
    poz('mino', 'guler'); for (const k of ['lokum', 'bulut'] as Dost[]) if (giyen[k] === 'mumya') poz(k, 'mumya-guler'); efekt('yasasin', 1, .7); void de('hm-bitti'); void hopla('lokum', 900, .05); void hopla('mino', 900, .05); await hopla('bulut', 1000, .05); s.tamamla(); mesgul = false; yaz();
  }

  // ── parmak ──
  let parmak = -1, icinde = false, px = 0; const nokta = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  const ustunde = ([x, y]: Nokta): boolean => Math.abs(y - GER.y) < 130 && x > GER.bas + 20 && x < GER.son - 20, sinirla = (x: number): number => Math.min(GER.enCok, Math.max(GER.enAz, x));
  const bastir = (x: number): void => { px = x; hamurCiz('cukur', sinirla(x)); };
  /** Çekişirken dokunulan arkadaş bir iki kez daha hızlı asılır. */
  const kizis = (k: Kim): void => { if (k === 'mino') { void kareler(s, 500, (t) => cek.mino.bas(0, .06 * Math.sin(t * Math.PI * 3) * (1 - t))).then(() => cek.mino.duz()); efekt('gul1', 1.2, .5); return; } hiz = 2; s.sonra(830, () => { hiz = 1; }); efekt('hamur-uzar', k === 'lokum' ? 1.25 : 1.05, .8); };
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (e.target as HTMLElement).closest('button')) return; s.sonIs = performance.now(); const p = nokta(e); p[1] -= bakis; s.el.querySelector('.el')?.remove();
    if (p[1] < MASA - 20 && !(cekiliyor && ustunde(p))) { const k = (Object.keys(kisi) as Kim[]).find((q) => Math.abs(p[0] - KISI_X[q]) < 280); if (k && cekiliyor && !mesgul) kizis(k); else if (k && (!mesgul || s.bitti)) { efekt(k === 'lokum' ? 'gul2' : 'gul1', 1.1, .7); void hopla(k, 600, .06); if (k !== 'mino' && !giyen[k]) { poz(k, 'guler'); s.sonra(800, () => { if (kisi[k].simdi === 'guler' && !mesgul) poz(k, 'bekler'); }); } } }
    if (mesgul || s.bitti) return; if (!parmakYakala(e)) return; parmak = e.pointerId; icinde = ustunde(p); if (icinde) { s.sirayla([]); efekt('tik', .8, .3); bastir(p[0]); }
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak || mesgul) return; s.sonIs = performance.now(); const p = nokta(e), i = ustunde(p); if (i) { if (!icinde) { icinde = true; s.sirayla([]); } bastir(p[0]); } else if (icinde) { parmak = -1; icinde = false; void kes(px); }
  });
  const kalk = (e: PointerEvent): void => { if (e.pointerId !== parmak) return; parmak = -1; if (icinde && !mesgul) { icinde = false; void kes(px); } }; birakmayiDinle(s.el, kalk, (e) => { if (e.pointerId !== parmak) return; parmak = -1; icinde = false; if (!mesgul) hamurCiz(); });

  s.cagir = () => { if (!mesgul && !s.bitti && parmak < 0) s.sirayla([ger.el]); };
  let elNo = 0, elX = 0; s.elYolu = () => { if (mesgul || s.bitti || parmak >= 0) return null; const x = elX = [1210, 1530][elNo++ % 2]; return [[x, GER.y - 190], [x, GER.y + 170]]; };
  /** El gösterirken geçtiği yerde hamur çöker, el gidince düzelir. */
  function coker(): void { let basik = false; const duz = (): void => { if (basik) { basik = false; hamurCiz(); } }; void kareler(s, 3000, (t) => { if (s.dokundu || mesgul || parmak >= 0) { basik = false; return; } const u = (t * 2) % 1; if (u > .4 && u < .66) { basik = true; bastir(elX); } else duz(); }); }
  /** Telefonda sahne enine dardır: bütün boyu görünsün diye uzaktan bakılır, başlar düğmelerin altında kalmaz. İki yana duvarın ve masanın düz rengi sürer; fon gerilmez. */
  s.yerlesince = () => { const { x0, x1 } = s.gor, sol0 = Math.min(0, x0 - 4), en = Math.max(2720, x1 + 4) - sol0; duvar.style.top = Math.min(0, s.gor.y0) - 500 + 'px'; if (en > 2720) { Object.assign((s.sahne.firstElementChild as HTMLElement).style, { left: '0', width: '2720px' }); Object.assign(duvar.style, { height: '2030px', zIndex: '-1' }); } else Object.assign(duvar.style, { height: '', zIndex: '' }); for (const e of [duvar, masa]) Object.assign(e.style, { left: sol0 + 'px', width: en + 'px' }); for (const k of [...Object.values(kisi), ...Object.values(cek)]) k.ciz(); for (const p of [butun, sol, sag]) p.ciz(); for (const p of [ger, gSol, gSag]) p.ciz(); };
  butun.ciz(W0, 'uc', 'uc'); cekis(); requestAnimationFrame(dongu); yaz();
  return async () => { mesgul = false; yaz(); void s.elOnce(900, coker); efekt('hamur-uzar', 1.1, .5); await s.giris('hm-basla', 'hm-kes', false); };
}
export const uzunHamur: Tanim = { ad: 'Uzun Hamur', klasor: 'hamur', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, yan: .5, boyTam: true, enAz: [2680, 1376], bitisUst: true, kur };
