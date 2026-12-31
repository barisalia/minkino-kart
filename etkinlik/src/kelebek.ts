import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kamera, Kisi, kitapNoktasi, kutu, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Kelebeğin Kanadı: çocuk üç kelebekten birini seçer, bir kanadını istediği gibi süsler, öbür kanadı üstüne kapatır; kanat açılınca
 * aynı benekler orada da çıkar. Kelebek Lokum'un burnuna konar, Lokum hapşırır, bir kanat bomboş kalır: çocuk kendi desenini ayna gibi
 * yeniden kurar. Kanatlar eşit değilse kelebek dönerek Lokum'un başına düşer. Simetri uçuşun çalışma kuralıdır.
 */
type Benek = 'daire' | 'damla' | 'yildiz' | 'kalp' | 'ay';
const BENEK: Benek[] = ['daire', 'damla', 'yildiz', 'kalp', 'ay'], ETIKET: Record<Benek, string> = { daire: 'Kırmızı daire', damla: 'Mavi damla', yildiz: 'Turuncu yıldız', kalp: 'Mor kalp', ay: 'Yeşil ay' };
type Yan = 'sol' | 'sag';
const RENK = ['sari', 'pembe', 'mor'];
/** Kelebeğin asıl çizimindeki ölçüler: orta çizgi, dönme merkezinin yüksekliği, sahnedeki oranı ve beneğin eni. */
const OX = 871.5, OY = 545, Q = .81, EN = 168;
/** Sol kanatta beneğin ortasının durabileceği yerler: yükseklik, en sol, en sağ. */
const ALAN: [number, number, number][] = [[140, 102, 276], [180, 110, 351], [220, 125, 413], [260, 144, 464], [300, 163, 509], [340, 179, 549], [380, 191, 585], [420, 197, 618], [460, 202, 648], [500, 209, 675], [540, 224, 690], [580, 265, 692], [620, 396, 691], [660, 430, 691], [700, 439, 692], [740, 432, 694], [780, 403, 696], [820, 349, 696], [860, 322, 690], [900, 319, 679], [940, 329, 660], [980, 348, 636], [1020, 380, 608], [1060, 434, 568]];
/** Arkadaş kelebeğin deseni (sol kanat ölçüsünde) ve her kanatta hazır duranlar. */
const DESEN: [Benek, number, number][] = [['daire', 190, 200], ['kalp', 560, 420], ['damla', 300, 440], ['ay', 480, 880]];
const HAZIR: Record<Yan, number[]> = { sol: [1, 3], sag: [0, 2] };
const X = 1580, Y = 700, LX = 570, LY = 1428, LO = 1.16;

interface B { b: Benek; x: number; y: number; yan: Yan; el: HTMLImageElement; sabit: boolean }
const yumusak = (t: number): number => t * t * (3 - 2 * t);

class Kelebek {
  readonly el = document.createElement('div'); readonly ic = document.createElement('div');
  readonly kanat: Record<Yan, HTMLDivElement>; private cirp: Record<Yan, HTMLDivElement>; private sers: HTMLImageElement;
  private hareket: Animation[] = []; x = 0; y = 0; olc = 1; benek: B[] = [];
  constructor(readonly s: Sayfa, readonly renk: string) {
    const div = (e: HTMLElement, sinif = ''): HTMLDivElement => { const d = document.createElement('div'); d.className = sinif; Object.assign(d.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0' }); e.append(d); return d; };
    Object.assign(this.el.style, { left: '0', top: '0', width: '0', height: '0', zIndex: '20' }); s.sahne.append(this.el); Object.assign(this.ic.style, { position: 'absolute', left: '0', top: '0' }); this.el.append(this.ic);
    this.kanat = { sol: div(this.ic), sag: div(this.ic) }; this.kanat.sag.style.transform = 'scaleX(-1)'; this.cirp = { sol: div(this.kanat.sol), sag: div(this.kanat.sag) };
    const koy = (r: HTMLImageElement, x: number, y: number, w: number): HTMLImageElement => { Object.assign(r.style, { position: 'absolute', maxWidth: 'none', left: (x - OX) * Q + 'px', top: (y - OY) * Q + 'px', width: w * Q + 'px' }); return r; };
    for (const y of ['sol', 'sag'] as Yan[]) koy(s.resim('kanat-' + renk, this.cirp[y]), 0, 0, 872);
    koy(s.resim('govde', this.ic), 666, 13, 411); this.sers = koy(s.resim('donen', this.ic), OX - 152, 350 - 144, 304); this.sers.style.opacity = '0';
    this.ic.animate([{ transform: 'translateY(-13px)' }, { transform: 'translateY(13px)' }], { duration: 1150, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); this.cirpis('dur');
  }
  /** Kanat çırpışı: gövde durur, iki kanat ortadan kapanıp açılır. */
  cirpis(n: 'dur' | 'uc' | 'konuk' | 'yok'): void {
    this.hareket.forEach((a) => a.cancel()); this.hareket = []; if (n === 'yok') return;
    const [a, ms] = { dur: [.9, 1500], uc: [.38, 250], konuk: [.62, 900] }[n]; for (const y of ['sol', 'sag'] as Yan[]) this.hareket.push(this.cirp[y].animate([{ transform: 'scaleX(1)' }, { transform: `scaleX(${a})` }, { transform: 'scaleX(1)' }], { duration: ms, iterations: Infinity, easing: 'ease-in-out' }));
  }
  koy(x: number, y: number, olc = this.olc, aci = 0): void { this.x = x; this.y = y; this.olc = olc; this.el.style.transform = `translate(${x}px,${y}px) rotate(${aci}deg) scale(${olc})`; }
  /** Verilen noktalardan yumuşak bir eğriyle uçar; gittiği yana eğilir. tur: yol boyunca attığı takla sayısı. */
  async uc(yol: [number, number, number][], ms: number, tur = 0, yavas = true): Promise<void> {
    const p = [[this.x, this.y, this.olc], ...yol], n = yol.length, kare: Keyframe[] = [], K = 14 * n, son = p[n], yer: number[][] = [];
    const al = (i: number): number[] => p[Math.max(0, Math.min(n, i))];
    for (let k = 0; k <= K; k++) { const u = (yavas ? yumusak(k / K) : k / K) * n, i = Math.min(n - 1, Math.floor(u)), t = u - i, [a, b, c, d] = [al(i - 1), al(i), al(i + 1), al(i + 2)]; yer.push([0, 1, 2].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    yer.forEach(([x, y, o], k) => { const e = k && k < K ? Math.max(-20, Math.min(20, (yer[k + 1][0] - yer[k - 1][0]) * .2)) : 0; kare.push({ transform: `translate(${x}px,${y}px) rotate(${e + tur * 360 * k / K}deg) scale(${o})` }); });
    this.koy(son[0], son[1], son[2]); await this.s.biter(this.el.animate(kare, { duration: ms }));
  }
  /** Sahne noktası → kanadın kendi ölçüsü (sol kanadınki; sağ kanatta ayna). */
  yerel(sx: number, sy: number): [number, number, Yan] { const u = (sx - this.x) / this.olc / Q; return [OX - Math.abs(u), (sy - this.y) / this.olc / Q + OY, u < 0 ? 'sol' : 'sag']; }
  sahnede(x: number, y: number, yan: Yan): Nokta { return [this.x + (yan === 'sol' ? x - OX : OX - x) * Q * this.olc, this.y + (y - OY) * Q * this.olc]; }
  tak(b: Benek, x: number, y: number, yan: Yan, sabit = false, ani = true): B {
    const el = this.s.resim(b, this.cirp[yan]), [w, h] = this.s.olcu(b), o = EN / Math.max(w, h); Object.assign(el.style, { position: 'absolute', maxWidth: 'none', left: (x - OX) * Q - w * o / 2 + 'px', top: (y - OY) * Q - h * o / 2 + 'px', width: w * o + 'px' });
    if (ani) belir(el, 260); const q = { b, x, y, yan, el, sabit }; this.benek.push(q); return q;
  }
  cikar(q: B): void { this.benek = this.benek.filter((k) => k !== q); q.el.remove(); }
  /** Benek kanattan kopup savrulur. */
  savur(q: B, dx: number, dy: number, gec = 0): void { this.benek = this.benek.filter((k) => k !== q); const t = q.yan === 'sag' ? -1 : 1; void this.s.biter(q.el.animate([{ transform: 'none' }, { transform: `translate(${dx * t * .45}px,${-190 - Math.abs(dy) * .1}px) rotate(${200 * t}deg)`, offset: .38, easing: 'ease-in' }, { transform: `translate(${dx * t}px,${dy}px) rotate(${560 * t}deg)` }], { duration: 950, delay: gec, fill: 'both', easing: 'ease-out' })).then(() => q.el.remove()); }
  sersem(v: boolean): void { this.sers.style.opacity = v ? '1' : '0'; }
  /** Sağ kanadın açıklığı: 1 açık, 0 yandan, -1 sol kanadın üstüne kapalı. */
  ac(t: number): void { this.kanat.sag.style.transform = `skewY(${(1 - Math.abs(t)) * 9}deg) scaleX(${-t})`; }
}

function kur(s: Sayfa): () => Promise<void> {
  const kart = Object.fromEntries(BENEK.map((b) => [b, s.kartEkle(b, ETIKET[b], b, false)])) as Record<Benek, HTMLButtonElement>;
  const kel = RENK.map((r) => new Kelebek(s, r)), lokum = new Kisi(s, 'kilim/lokum', ['kilim/lokum-bakar', 'kilim/lokum-alkis', 'kelebek/lokum-aaa', 'kelebek/lokum-hapsu'], LO); golgeKoy(s, LX, LY - 6, 560, 9); lokum.koy(LX, LY, 10); const yuz = (d: string): void => { if (lokum.simdi !== d) lokum.yere(d, false); }; lokum.poz('kilim/lokum-bakar');
  const boy = 560 * LO, BURUN: Nokta = [LX - 4, LY - boy * .612];
  let k = kel[0], asama: 'sec' | 'susle' | 'ayna' | 'son' = 'sec', mesgul = true, yanlis = 0, tur = 0, katlandi = false;
  /** Olması gereken benekler: süslenen kanadın aynası. */
  let hedef: { b: Benek; x: number; y: number }[] = [];
  const yerler: Nokta[] = [[1130, 640], [1720, 520], [2310, 640]]; kel.forEach((q, i) => { q.koy(yerler[i][0], yerler[i][1], .42); q.el.dataset.kelebek = q.renk; });
  const icinde = (x: number, y: number): [number, number] => { let en: [number, number] = [x, y], az = 1e9; for (const [q, a, b] of ALAN) { const nx = Math.max(a, Math.min(b, x)), ny = Math.abs(y - q) <= 20 ? y : q, u = Math.hypot(nx - x, ny - y); if (u < az) { az = u; en = [nx, ny]; } } return en; };
  const konan = (): B[] => k.benek.filter((q) => !q.sabit), acikYan = (): Yan[] => (asama === 'susle' ? ['sol'] : tur === 0 ? ['sag'] : ['sag', 'sol']);
  const eksik = (): number => acikYan().reduce((n, y) => n + hedef.filter((h) => !k.benek.some((q) => q.yan === y && q.x === h.x && q.y === h.y)).length, 0);
  const isaret = (): void => { const l = asama === 'susle' || asama === 'ayna' ? acikYan() : []; for (const q of kel) for (const y of ['sol', 'sag'] as Yan[]) q.kanat[y].classList.toggle('hedef', q === k && l.includes(y)); };
  const kanatIster = (): boolean => asama === 'susle' && k.benek.length > 1;

  const tutucu: Tutucu = new Tutucu(s, {
    bul: (h, x, y) => {
      if (mesgul || (asama !== 'susle' && asama !== 'ayna')) return null; const ad = h.closest<HTMLElement>('.kartlar button')?.dataset.ad; if (ad) return ad; if (tutucu.tutulan) return null;
      const [a, b, yan] = k.yerel(x, y), q = konan().find((c) => c.yan === yan && Math.hypot(c.x - a, c.y - b) < 125); if (!q) return null; k.cikar(q); return q.b;
    },
    cizim: (b) => ({ ad: b, en: Math.max(EN * s.oran * 1.12, 52), kaynak: kart[b as Benek].querySelector('.yuz') as HTMLElement, kalk: .75 }),
    tut: () => { s.sahne.classList.add('tutuyor'); k.kanat.sag.classList.remove('parlak'); }, ust: (b) => { if (!b) s.sahne.classList.remove('tutuyor'); },
    birak: (b, x, y, u) => {
      const [a, c, yan] = k.yerel(x, y); if (Math.abs(x - k.x) > 780 || Math.abs(y - k.y) > 580) { void u.don(); return; }
      if (asama === 'susle') { const [p, q] = icinde(a, c), uzak = Math.hypot(p - a, q - c); if (yan === 'sag' && uzak < 400) { efekt('hisir'); void u.don(); return; } void yapistir(b as Benek, p, q, 'sol', u); return; }
      const yanlar = acikYan(), y0 = yanlar.includes(yan) ? yan : null; if (!y0) { void u.don(); return; }
      const bos = hedef.filter((h) => !k.benek.some((q) => q.sabit && q.yan === y0 && q.x === h.x && q.y === h.y)).sort((p, q) => Math.hypot(p.x - a, p.y - c) - Math.hypot(q.x - a, q.y - c))[0]; if (!bos) { void u.don(); return; } void yapistir(b as Benek, bos.x, bos.y, y0, u);
    },
    bos: (_, x, y) => {
      if (mesgul) return; if (asama === 'sec') { const i = kel.findIndex((q) => Math.abs(x - q.x) < 300 && Math.abs(y - q.y) < 270); if (i >= 0) { void sec(i); return; } }
      if (Math.abs(x - LX) < 260 && y > LY - boy) { efekt('gul2'); yuz('kilim/lokum-alkis'); s.sonra(900, () => { if (!mesgul) yuz('kilim/lokum-bakar'); }); return; } efekt('al'); s.cagir();
    },
  });
  // Sağ kanat parmakla tutulup sol kanadın üstüne kapatılır; dokunmak da yeter.
  let tut = -1, bas = 0, acik = 1;
  s.el.addEventListener('pointerdown', (e) => {
    if (mesgul || !s.basladi || tut !== -1 || !kanatIster() || tutucu.tutulan || (e.target as HTMLElement).closest('.kartlar')) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), [, , yan] = k.yerel(x, y);
    if (yan !== 'sag' || x - k.x > 760 || x - k.x < 60 || Math.abs(y - k.y) > 520) return; e.stopImmediatePropagation(); if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); tut = e.pointerId; bas = x - k.x; acik = 1; k.cirpis('yok'); k.kanat.sag.classList.remove('parlak'); efekt('sayfa', 1.3);
  }, true);
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId !== tut) return; const [x] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); acik = Math.max(-1, Math.min(1, (x - k.x) / bas)); k.ac(acik); });
  const birakKanat = (e: PointerEvent): void => { if (e.pointerId !== tut) return; tut = -1; if (e.type === 'pointerup' && (acik < .45 || acik > .96)) void katla(); else void cevir(acik, 1, 260).then(() => { if (!mesgul) k.cirpis('dur'); }); };
  birakmayiDinle(s.el, birakKanat);
  const cevir = (a: number, b: number, ms: number, olunca?: (t: number) => void): Promise<void> => new Promise((r) => { const t0 = performance.now(), kare = (t: number): void => { if (!s.yasiyor) return; const u = Math.max(0, Math.min(1, (t - t0) / ms)), v = a + (b - a) * yumusak(u); k.ac(v); olunca?.(v); if (u < 1) requestAnimationFrame(kare); else r(); }; requestAnimationFrame(kare); });

  async function sec(i: number): Promise<void> {
    mesgul = true; k = kel[i]; efekt('yasasin', 1.15); yuz('kilim/lokum-alkis'); const obur = kel.filter((q) => q !== k); obur.forEach((q, n) => { q.cirpis('uc'); void q.uc([[q.x + 250, 330, .36], [3150, 260 + n * 200, .3]], 1000).then(() => q.cirpis('dur')); });
    k.cirpis('uc'); efekt('kanat'); await k.uc([[(k.x + X) / 2 - 160, 560, .7], [X, Y, 1]], 850); k.cirpis('dur'); asama = 'susle'; mesgul = false; isaret(); yuz('kilim/lokum-bakar'); s.cagir(); await s.anlat('kb-susle', true);
  }
  async function yapistir(b: Benek, x: number, y: number, yan: Yan, u: Ucan): Promise<void> {
    for (const q of k.benek.filter((c) => c.yan === yan && !c.sabit && Math.hypot(c.x - x, c.y - y) < (asama === 'susle' ? 205 : 5))) { k.cikar(q); efekt('hop'); }
    const q = k.tak(b, x, y, yan, false, false), son = asama === 'ayna' && !eksik(); q.el.style.visibility = 'hidden'; if (son) mesgul = true;
    await u.git(...k.sahnede(x, y, yan), EN * s.oran / u.el.offsetWidth, 110); u.kaldir(); kart[b].querySelector('.yuz')?.classList.remove('tutuldu'); q.el.style.visibility = 'visible'; belir(q.el, 260); efekt('lap', 1.5);
    if (son) { await s.bekle(280); await sina(); return; }
    if (asama !== 'susle' || mesgul) return; if (k.benek.length >= 2) { s.cagir(); if (k.benek.length === 2) await s.anlat('kb-katla', true); }
  }
  /** Boyalı kanadın üstüne kapanan kanat açılınca aynı benekler onda da vardır. */
  async function katla(): Promise<void> {
    if (mesgul) return; mesgul = true; asama = 'ayna'; isaret(); const l = k.benek.slice(); hedef = l.map(({ b, x, y }) => ({ b, x, y })); l.forEach((q) => { q.sabit = true; });
    await cevir(acik, -1, 320 * (acik + 1.1) / 2); efekt('lap', .8); efekt('in'); await s.biter(k.el.animate([{ scale: '1' }, { scale: '.94 1.05' }, { scale: '1.03 .97' }, { scale: '1' }], { duration: 380 }));
    let var_ = false; await cevir(-1, 1, 620, (t) => { if (t > 0 && !var_) { var_ = true; l.forEach((q) => k.tak(q.b, q.x, q.y, 'sag', false, false)); } }); k.ac(1); acik = 1; k.cirpis('dur'); efekt('zil', 1.6); k.benek.filter((q) => q.yan === 'sag').forEach((q, i) => belir(q.el, 380, i * 90)); yuz('kilim/lokum-alkis');
    await Promise.all([s.anlat('kb-ayna'), s.bekle(900)]); await hapsu();
  }
  /** Kelebek sevinçle dolanır. */
  const dolan = (ms = 1900): Promise<void> => { k.cirpis('uc'); efekt('kanat'); return k.uc([[1080, 560, .72], [1500, 330, .5], [2080, 480, .66], [1820, 820, .86]], ms); };
  const yakin = (ms: number, kat = 2): Promise<void> => kamera(s, LX + 120, LY - 330, kat, ms), uzak = (ms = 700): Promise<void> => kamera(s, 0, 0, 1, ms);
  async function hapsu(): Promise<void> {
    await dolan(1500); void yakin(950); await k.uc([[900, 430, .4], [BURUN[0], BURUN[1] - 34, .15]], 950); k.cirpis('konuk'); yuz('kilim/lokum-bakar'); efekt('hop', 1.4);
    const soz = s.anlat('kb-hapsu'); await s.bekle(1750); yuz('kelebek/lokum-aaa'); await s.bekle(780); void lokum.el.animate([{ rotate: '0deg' }, { rotate: '-5deg' }], { duration: 600, easing: 'ease-in' }); await s.bekle(660);
    yuz('kelebek/lokum-hapsu'); efekt('ruzgar', 1.3); efekt('pof'); k.cirpis('uc'); s.sonra(260, () => void uzak()); const git = k.uc([[900, 330, .7], [2150, 420, .95], [1860, 860, 1], [X, Y, 1]], 1500, 2);
    s.sonra(330, () => { k.benek.filter((q) => q.yan === 'sag').forEach((q, i) => k.savur(q, 260 + i * 170 % 700, 1300, i * 70)); efekt('tukur'); }); await Promise.all([git, soz]); k.cirpis('dur'); k.sersem(true); efekt('gul1'); yuz('kilim/lokum-bakar'); await s.bekle(500);
    k.benek.forEach((q) => { q.sabit = q.yan === 'sol'; }); mesgul = false; isaret(); s.cagir(); s.sonra(900, () => k.sersem(false)); await s.anlat('kb-uctu', true);
  }
  const yanlislar = (): B[] => konan().filter((q) => hedef.find((h) => h.x === q.x && h.y === q.y)?.b !== q.b);
  /** Kanatlar eşitse süzülür, değilse döne döne Lokum'un başına düşer. */
  async function sina(): Promise<void> {
    mesgul = true; isaret(); const kotu = yanlislar();
    if (!kotu.length) {
      yanlis = 0; const soz = s.anlat(tur ? 'kb-oldu3' : 'kb-oldu1'); efekt('yasasin'); yuz('kilim/lokum-alkis'); await dolan(2000); s.tikSahne(k.x + 250, k.y + 300, 200).animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' }); await soz;
      if (tur) { await bitir(); return; } tur = 1; const eski = k; void eski.uc([[1300, 420, .5], [690, 330, .3]], 900).then(() => eski.cirpis('konuk'));
      k = kel[(kel.indexOf(k) + 1) % 3]; hedef = DESEN.map(([b, x, y]) => ({ b, x, y })); for (const y of ['sol', 'sag'] as Yan[]) for (const i of HAZIR[y]) k.tak(...DESEN[i], y, true, false); k.koy(3100, 420, .5); k.cirpis('uc'); efekt('kanat', 1.15); await k.uc([[2300, 420, .7], [X, Y, 1]], 1000); k.cirpis('dur'); yuz('kilim/lokum-bakar'); mesgul = false; isaret(); s.cagir(); await s.anlat('kb-3', true); return;
    }
    yanlis++; k.cirpis('uc'); efekt('kanat'); const BAS: [number, number, number] = [LX - 4, LY - boy - 40, .34]; void yakin(1400, 1.45); s.sonra(500, () => efekt('kayma')); await k.uc([[X - 80, 460, .85], [1350, 620, .75], [1080, 380, .6], BAS], 1500, 2, false); k.sersem(true); k.cirpis('konuk'); efekt('gum'); yuz('kilim/lokum-bakar'); void lokum.el.animate([{ transform: 'none' }, { transform: 'scale(1.09,.88)' }, { transform: 'none' }], { duration: 300 }); s.sonra(250, () => efekt('gul1'));
    kotu.forEach((q, i) => k.savur(q, (i % 2 ? -1 : 1) * 420, 2600, 120 + i * 90)); await Promise.all([s.anlat('kb-yok' + (yanlis % 2 + 1)), s.bekle(1500)]); void uzak(800); k.cirpis('uc'); efekt('kanat', 1.1); yuz('kilim/lokum-bakar'); await k.uc([[1000, 420, .7], [X, Y, 1]], 800); k.cirpis('dur'); k.sersem(false); mesgul = false; isaret(); s.cagir(); if (yanlis < 2 || tutucu.tutulan) return;
    // Eksik yerin aynadaki eşi parlar; üçüncüde el götürür.
    const y = acikYan().find((v) => hedef.some((h) => !k.benek.some((q) => q.yan === v && q.x === h.x && q.y === h.y))), h = hedef.find((v) => !k.benek.some((q) => q.yan === y && q.x === v.x && q.y === v.y)); if (!y || !h) return; const es = k.benek.find((q) => q.yan !== y && q.x === h.x && q.y === h.y); es?.el.classList.add('ipucu'); s.sonra(2050, () => es?.el.classList.remove('ipucu'));
    if (yanlis >= 3) { const c = kutu(kart[h.b]); void s.elGoster([c.x + c.w / 2, c.y + c.h / 2], s.ekranda(...k.sahnede(h.x, h.y, y))); }
  }
  /** Üç kelebek birlikte uçar, Lokum'un başına ve kulaklarının yanına konar. */
  async function bitir(): Promise<void> {
    s.bitti = true; const son = kel[(kel.indexOf(k) + 1) % 3], ilk = kel.find((q) => q !== k && q !== son)!; DESEN.forEach(([, x, y], i) => { for (const v of ['sol', 'sag'] as Yan[]) son.tak(BENEK[(i + 2) % 5], x, y, v, true, false); }); son.koy(3000, 300, .5);
    const soz = s.anlat('kb-bitti'); kel.forEach((q) => q.cirpis('uc')); efekt('kanat'); s.sonra(900, () => efekt('kanat', 1.1));
    const ust = LY - boy; await Promise.all([k.uc([[1300, 420, .7], [1900, 360, .6], [1500, 880, .7], [900, 640, .45], [LX + 250, ust + 120, .26]], 3000), ilk.uc([[1100, 700, .6], [1750, 860, .6], [2150, 480, .55], [1000, 330, .42], [LX - 255, ust + 130, .26]], 3200), son.uc([[2200, 520, .6], [1600, 420, .6], [1050, 880, .55], [800, 480, .4], [LX - 4, ust - 70, .26]], 3400), s.bekle(1900).then(() => yakin(1500, 1.4))]);
    kel.forEach((q) => q.cirpis('konuk')); yuz('kilim/lokum-bakar'); efekt('hop', 1.3); await soz; const son2 = s.anlat('kb-gidik'); yuz('kilim/lokum-alkis'); efekt('gul2'); for (const q of kel) void q.uc([[q.x, q.y - 70, q.olc], [q.x, q.y, q.olc]], 600); await lokum.zipla(50); efekt('yasasin'); void lokum.zipla(60); s.tamamla(); await son2;
  }
  // Hat iç katmana konur: dış katman yeriyle birlikte büyürse kelebek kenara kayar.
  s.cagir = () => {
    if (mesgul || tutucu.tutulan) return; if (asama === 'sec') { s.sirayla(kel.map((q) => q.ic)); return; }
    if (kanatIster()) { k.kanat.sag.classList.add('parlak'); if (!katlandi) { katlandi = true; void s.elGoster(s.ekranda(X + 480, Y), s.ekranda(X - 420, Y)); } if (k.benek.length >= 4) return; } s.sirayla(BENEK.map((b) => kart[b]));
  };
  (window as unknown as { __kel: () => unknown }).__kel = () => ({ asama, mesgul, tur, n: k.benek.length, orta: [k.x, k.y], bos: kel.map((q) => [q.x, q.y]), eksik: asama === 'ayna' ? acikYan().flatMap((y) => hedef.filter((h) => !k.benek.some((q) => q.yan === y && q.x === h.x && q.y === h.y)).map((h) => ({ b: h.b, yer: k.sahnede(h.x, h.y, y) }))) : [] });
  return async () => { mesgul = false; s.cagir(); efekt('kanat'); await s.anlat('kb-sec', true); };
}
export const kelebek: Tanim = { ad: 'Kelebeğin Kanadı', klasor: 'kelebek', fon: 'fon', W: 2720, H: 1530, kart: 5, ust: .8, kur };
