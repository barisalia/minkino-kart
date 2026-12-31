import elResmi from '../../assets/ortak/dugme/el.webp';
import { efekt } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { Esya, parmak, sinirla, yay, yumusak } from './tatli';
import { golgeKoy, kareler, kitap, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Civcivler Kaçtı (3 yaş, Minik Ustalar): civcivler bahçeye dağılmış, anne tavuk telaşta. Çocuk çevrelerine parmağıyla ip çeker; uçlar kendiliğinden birleşir.
 * İçeride kalan yuvaya koşar, dışarıda kalan bekler. Kurbağa da ipe girerse yuvadakileri kaçırır. En son civciv kılığına girmiş Zıpzıp gelir.
 */
const YUVA: Nokta = [800, 1465], IP = 'rgb(236,150,60)';
/** Yuvadaki yerler, doluş sırasıyla; öndeki arkadakinin önünde durur. */
const YER: Nokta[] = [[700, 1345], [900, 1345], [800, 1354], [655, 1300], [945, 1300], [750, 1278], [850, 1278], [800, 1240]];
const yerZ = (i: number): number => 421 + Math.round((YER[i][1] - 1235) / 10);
type Durum = 'saklı' | 'bahçe' | 'yolda' | 'yuva';
class Civciv {
  readonly poz: Record<'dur' | 'kosar' | 'sevin', Esya>; readonly golge: HTMLElement; durum: Durum = 'saklı'; x = 0; y = 0; ev: Nokta = [0, 0]; faz = Math.random() * 6; yuva = -1; private simdi = '';
  constructor(readonly s: Sayfa) { this.golge = golgeKoy(s, 0, 0, 180, 90, .2); this.poz = { dur: new Esya(s, 'file/civciv-dur', 1.7, 500, [.5, 1]), kosar: new Esya(s, 'file/civciv-kosar', 1.7, 500, [.5, 1]), sevin: new Esya(s, 'yumurta/civciv-dur', .49, 500, [.5, 1]) }; this.goster(''); }
  goster(p: '' | 'dur' | 'kosar' | 'sevin'): this { if (p !== this.simdi || !p) for (const k of ['dur', 'kosar', 'sevin'] as const) this.poz[k].goster(k === p); this.simdi = p; this.golge.style.opacity = p && this.durum !== 'yuva' ? '' : '.0015'; return this; }
  koy(x: number, y: number, yuksek = 0, sol = false, ex = 1, ey = 1, z?: number): void { this.x = x; this.y = y; for (const k of ['dur', 'kosar', 'sevin'] as const) { const e = this.poz[k]; e.bas((sol ? -1 : 1) * ex, ey).koy(x, y - yuksek).z(z ?? Math.round(300 + y / 10)); } Object.assign(this.golge.style, { left: x - 90 + 'px', top: y - 20 + 'px' }); }
}

function kur(s: Sayfa): () => Promise<void> {
  const { yeni, ardindan } = sozSirasi(s), ip = document.createElement('canvas'), c = ip.getContext('2d')!; ip.width = 1360; ip.height = 765; c.scale(.5, .5); c.lineCap = c.lineJoin = 'round'; Object.assign(ip.style, { position: 'absolute', left: '0', top: '0', width: '2720px', height: '1530px', zIndex: '1500', pointerEvents: 'none' }); s.sahne.append(ip);
  const yuvaArka = new Esya(s, 'yuva', .98, 420, [.5, 1]).koy(...YUVA), yuvaOn = new Esya(s, 'yuva', .98, 480, [.5, 1]).koy(...YUVA); yuvaOn.el.style.clipPath = 'polygon(0 29%,16.5% 29%,14.4% 35%,16% 41%,20% 44%,24.5% 45%,23% 39.5%,24.5% 38%,28% 40.5%,32% 45.5%,35% 49%,42% 51.5%,50% 52%,57% 51%,61% 46.5%,65% 41.5%,66.4% 43%,65.4% 47%,70% 42.5%,74.5% 41%,75.4% 43%,74.4% 46%,80% 43.5%,84% 39%,85.8% 35%,84% 29%,100% 29%,100% 100%,0 100%)'; golgeKoy(s, YUVA[0], YUVA[1] - 12, 700, 100, .16);
  const tavuk = new TuvalKisi(s, { telas: 'tavuk-telas', sevinc: 'tavuk-sevinc', sasar: 'tavuk-sasar' }, 'telas', 1.12), civ = Array.from({ length: 8 }, () => new Civciv(s)), kur = new Esya(s, 'kurbaga', 1, 500, [.5, 1]).goster(false), kurGolge = golgeKoy(s, 0, 0, 220, 90, .2), zip = new TuvalKisi(s, { sinsi: 'zipzip-sinsi', yuvada: 'zipzip-yuvada', guler: 'zipzip-guler' }, 'sinsi', 1.2), zipGolge = golgeKoy(s, 0, 0, 260, 90, .2);
  // Bahçenin çiçekleri: hazır çizimler. Uzun saplıların dibi gölgesine ve papatyanın yere değen yapraklarına oturur.
  for (const [ad, olc, x, y] of [['bulut/cicek2-acik', .95, 1225, 935], ['su/papatya', 1, 1800, 835], ['bulut/cicek3-acik', .95, 2480, 1490], ['su/papatya', 1.05, 1215, 1512]] as [string, number, number, number][]) { golgeKoy(s, x, y - 4, 130, 60, .2); new Esya(s, ad, olc, Math.round(300 + y / 10), [.5, 1]).koy(x, y); if (ad.startsWith('bulut')) new Esya(s, 'su/papatya', 1.05, Math.round(301 + y / 10), [.5, 1]).koy(x, y + 6).el.style.clipPath = 'inset(68% 0 0 0)'; }
  golgeKoy(s, 330, 1390, 330, 90, .2); tavuk.koy(330, 1395, 520); kurGolge.style.opacity = zipGolge.style.opacity = '.0015';
  let tur = 0, mesgul = true, basili = false, yol: Nokta[] = [], uz = 0, once = 0, sonSes = 0, sonYaz = 0, kurbaga: 'yok' | 'bahçe' | 'yuvada' = 'yok', kurEv: Nokta = [0, 0], zipDurum: 'yok' | 'bahçe' | 'yuvada' = 'yok', zipEv: Nokta = [2150, 1300], kurKez = 0, elNo = 0, bosta = 0, telasli = true;
  const bahcede = (): Civciv[] => civ.filter((q) => q.durum === 'bahçe');
  const yaz = (): void => { Object.assign(s.sahne.dataset, { oyun: s.bitti ? 'bitti' : 'ip', tur: String(tur), mesgul: mesgul ? '1' : '0', civ: bahcede().map((q) => `${q.x.toFixed(0)},${q.y.toFixed(0)}`).join(';'), kurbaga: kurbaga === 'bahçe' ? kurEv.join(',') : '', zip: zipDurum === 'bahçe' ? `${zip.x.toFixed(0)},${zip.y.toFixed(0)}` : '', yuva: String(civ.filter((q) => q.durum === 'yuva').length) }); };
  const kurKoy = (x: number, y: number, yuksek = 0, z?: number): void => { kur.koy(x, y - yuksek).z(z ?? Math.round(300 + y / 10)); Object.assign(kurGolge.style, { left: x - 110 + 'px', top: y - 24 + 'px', opacity: kurbaga === 'yuvada' || yuksek > 200 ? '.0015' : '' }); };
  const zipKoy = (x: number, y: number, yuksek = 0, z?: number): void => { zip.koy(x, y - yuksek, z ?? Math.round(300 + y / 10)); Object.assign(zipGolge.style, { left: x - 130 + 'px', top: y - 26 + 'px', opacity: zipDurum === 'yuvada' ? '.0015' : '' }); };
  /** Parmağın köşeli yolunu yumuşatır: eşit aralıklı noktalar, komşularının ortalaması. Açık ipin iki ucu yerinde kalır. */
  function yumusat(l: Nokta[], kapali: boolean): Nokta[] {
    const q: Nokta[] = [l[0]], k = 5; let art = 0; const son = kapali ? [...l, l[0]] : l; for (let i = 1; i < son.length; i++) { const [a, b] = son[i - 1], [d, e] = son[i], u = Math.hypot(d - a, e - b); let v = 26 - art; for (; v <= u; v += 26) q.push([a + (d - a) * v / u, b + (e - b) * v / u]); art = u - (v - 26); } if (!kapali) q.push(l[l.length - 1]); const n = q.length; if (n < 5) return l;
    let p = q; for (let tur = 0; tur < 2; tur++) { const o = p; p = o.map((_, i) => { const w = kapali ? Math.min(k, n >> 2) : Math.min(k, i, n - 1 - i); let x = 0, y = 0; for (let j = -w; j <= w; j++) { const [a, b] = o[(i + j + n) % n]; x += a; y += b; } return [x / (2 * w + 1), y / (2 * w + 1)]; }); } return p;
  }
  /** İpi çizer: siyah hat, içinde tek renk; noktaların arası yumuşak geçer. */
  function cizIp(l: Nokta[], kapali = false, k = 1): void {
    c.clearRect(0, 0, 2720, 1530); if (l.length < 2) return; const p = yumusat(l, kapali), n = p.length, ara = (i: number): Nokta => [(p[i % n][0] + p[(i + 1) % n][0]) / 2, (p[i % n][1] + p[(i + 1) % n][1]) / 2]; const yolCiz = (): void => { c.beginPath(); if (kapali) { c.moveTo(...ara(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(...p[i % n], ...ara(i)); c.closePath(); } else { c.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...p[i], ...ara(i)); c.lineTo(...p[n - 1]); } c.stroke(); };
    c.strokeStyle = 'rgb(0,0,0)'; c.lineWidth = 34 * k; yolCiz(); c.strokeStyle = IP; c.lineWidth = 20 * k; yolCiz();
  }
  const icinde = (l: Nokta[], x: number, y: number): boolean => { let v = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [d, e] = l[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) v = !v; } return v; };
  const uzak = (l: Nokta[], x: number, y: number): number => l.reduce((en, [a, b]) => Math.min(en, Math.hypot(a - x, b - y)), 9999);

  async function zipla(q: Civciv, x: number, y: number, ms: number, tepe: number, z?: number): Promise<void> { const x0 = q.x, y0 = q.y, sol = x < x0; await kareler(s, ms, (t) => { const X = x0 + (x - x0) * t, Y = y0 + (y - y0) * t; q.koy(X, Y, tepe * 4 * t * (1 - t), sol, 1, 1 + .06 * Math.sin(t * Math.PI), z); }); }
  /** Civciv yuvaya koşar, kenarından içeri atlar. */
  async function yuvaya(q: Civciv, bekle: number): Promise<void> {
    q.durum = 'yolda'; q.yuva = YER.findIndex((_, i) => !civ.some((v) => v !== q && v.yuva === i)); await s.bekle(bekle); q.goster('kosar'); const hx = YUVA[0] + (q.x < YUVA[0] ? -330 : 430), hy = sinirla(q.y, 1280, 1440), u = Math.hypot(hx - q.x, hy - q.y), n = Math.max(1, Math.round(u / 190)), x0 = q.x, y0 = q.y;
    for (let i = 1; i <= n; i++) { efekt('hop', 1.5 + Math.random() * .3, .35); await zipla(q, x0 + (hx - x0) * i / n, y0 + (hy - y0) * i / n, 135, 46); }
    efekt('hop', 1.4, .7); const [x, y] = YER[q.yuva]; q.golge.style.opacity = '.0015'; await zipla(q, x, y, 330, 240, yerZ(q.yuva)); q.durum = 'yuva'; q.goster('sevin'); efekt('civciv', .95 + Math.random() * .3, .8); q.koy(x, y, 0, false, 1, 1, yerZ(q.yuva)); void yuvaSalla(.05); await kareler(s, 260, (t) => q.koy(x, y, 0, false, 1 + .12 * yay(t), 1 - .16 * yay(t), yerZ(q.yuva))); q.koy(x, y, 0, false, 1, 1, yerZ(q.yuva));
  }
  async function yuvaSalla(g: number): Promise<void> { await kareler(s, 320, (t) => { const u = g * yay(t); yuvaArka.bas(1 + u, 1 - u); yuvaOn.bas(1 + u, 1 - u); }); yuvaArka.bas(); yuvaOn.bas(); }
  async function gel(q: Civciv, x0: number, y0: number, x: number, y: number): Promise<void> { q.durum = 'bahçe'; q.ev = [x, y]; q.goster('kosar'); q.koy(x0, y0); const n = Math.max(2, Math.round(Math.hypot(x - x0, y - y0) / 230)); for (let i = 1; i <= n; i++) { efekt('hop', 1.6, .3); await zipla(q, x0 + (x - x0) * i / n, y0 + (y - y0) * i / n, 170, 60); } q.goster('dur'); q.koy(x, y); efekt('civciv', .9 + Math.random() * .4, .6); }

  /** Parmak kalktı: uçlar birleşir, içeride kim varsa ip onları kucaklar. */
  async function bagla(): Promise<void> {
    if (uz < 260) { const [x, y] = yol[0]; cizIp([]); dokun(x, y); s.cagir(); return; }
    mesgul = true; yaz(); const l = yol, [a, b] = l[l.length - 1], [d, e] = l[0]; await kareler(s, 170, (t) => cizIp([...l, [a + (d - a) * t, b + (e - b) * t]])); efekt('tik', 1.1); const halka: Nokta[] = []; for (let i = 0; i < 12; i++) halka.push([a + (d - a) * i / 12, b + (e - b) * i / 12]); const hep = [...l, ...halka];
    const ic = bahcede().filter((q) => icinde(hep, q.x, q.y - 100) || uzak(hep, q.x, q.y - 100) < 62), kIc = kurbaga === 'bahçe' && icinde(hep, kurEv[0], kurEv[1] - 80) && uzak(hep, kurEv[0], kurEv[1] - 80) > 30, zIc = zipDurum === 'bahçe' && (icinde(hep, zip.x, zip.y - 260) || uzak(hep, zip.x, zip.y - 260) < 110);
    const nokta: [number, number, number, number][] = [...ic.map((q): [number, number, number, number] => [q.x, q.y - 105, 125, 140]), ...(kIc ? [[kurEv[0], kurEv[1] - 100, 130, 130] as [number, number, number, number]] : []), ...(zIc ? [[zip.x, zip.y - 260, 210, 310] as [number, number, number, number]] : [])];
    if (!nokta.length) { // Boş halka büzülüp fırlar.
      const mx = hep.reduce((q, p) => q + p[0], 0) / hep.length, my = hep.reduce((q, p) => q + p[1], 0) / hep.length; efekt('lastik', 1.3); await kareler(s, 420, (t) => { const k = 1 - .85 * t * t; cizIp(hep.map(([x, y]) => [mx + (x - mx) * k, my + (y - my) * k - 260 * t * t]), true, 1 - .4 * t); }); cizIp([]); efekt('boing', 1.3, .7); for (const q of bahcede()) void sicrat(q); efekt('civciv', 1.2, .7); mesgul = false; bosta = 5; yaz(); s.cagir(); return; }
    // Halka içeridekileri kucaklayacak kadar toplanır.
    const x0 = Math.min(...nokta.map((q) => q[0] - q[2])), x1 = Math.max(...nokta.map((q) => q[0] + q[2])), y0 = Math.min(...nokta.map((q) => q[1] - q[3])), y1 = Math.max(...nokta.map((q) => q[1] + q[3])), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, rx = (x1 - x0) / 2 * 1.1, ry = (y1 - y0) / 2 * 1.1;
    const aci = ([x, y]: Nokta): number => Math.atan2((y - my) / ry, (x - mx) / rx), sirali = yumusat(hep, true), saat = sirali.reduce((q, p, i) => { const [a, b] = sirali[(i + 1) % sirali.length]; return q + p[0] * b - a * p[1]; }, 0) > 0 ? 1 : -1, a0 = aci(sirali[0]), son = sirali.map((_, i): Nokta => { const u = a0 + saat * i / sirali.length * Math.PI * 2; return [mx + Math.cos(u) * rx, my + Math.sin(u) * ry]; });
    efekt('lastik', 1); void yeni(ic.length || zIc ? 'ka-tuttum' : 'kurbaga'); await kareler(s, 330, (t) => cizIp(sirali.map(([x, y], i) => [x + (son[i][0] - x) * yumusak(t), y + (son[i][1] - y) * yumusak(t)]), true)); for (const q of ic) void sicrat(q); await kareler(s, 260, (t) => { const k = 1 + .06 * yay(t); cizIp(son.map(([x, y]) => [mx + (x - mx) * k, my + (y - my) * k]), true); }); void kareler(s, 240, (t) => { ip.style.opacity = String(1 - t); }).then(() => { cizIp([]); ip.style.opacity = '1'; });
    const git = Promise.all(ic.map((q, i) => yuvaya(q, i * 130))); if (kIc) await Promise.all([git, kurbagaGirer(ic)]); else await git;
    if (zIc) { await zipGirer(); return; }
    if (!bahcede().length && tur < 2) await turBitti(); else { mesgul = false; bosta = 0; yaz(); s.cagir(); if (ic.length && !kIc) void yeni('yk-birdaha'); }
  }
  async function sicrat(q: Civciv): Promise<void> { const { x, y } = q; await kareler(s, 300, (t) => { if (q.durum === 'bahçe') q.koy(x, y, 70 * Math.sin(t * Math.PI)); }); }
  /** Kurbağa yuvaya girer, vraklar; onunla gelen civcivler ödü kopup yerlerine kaçar, kurbağa da peşlerinden zıplar. */
  async function kurbagaGirer(ic: Civciv[]): Promise<void> {
    await s.bekle(250); const [x0, y0] = kurEv, n = 3; for (let i = 1; i <= n; i++) { const a = x0 + (YUVA[0] - x0) * (i - 1) / n, b = x0 + (YUVA[0] - x0) * i / n, d = y0 + (1395 - y0) * (i - 1) / n, e = y0 + (1395 - y0) * i / n; if (i === n) kurbaga = 'yuvada'; efekt('hop', .9 + i * .1, .7); await kareler(s, 330, (t) => kurKoy(a + (b - a) * t, d + (e - d) * t, 220 * 4 * t * (1 - t), i === n ? 445 : undefined)); }
    while (ic.some((q) => q.durum !== 'yuva')) await s.bekle(60); void yuvaSalla(.08); efekt('kurbaga'); void yeni('kurbaga'); tavuk.poz('sasar'); tavuk.bas(-2); await kareler(s, 520, (t) => kur.bas(1 + .12 * Math.sin(t * Math.PI * 4), 1 - .1 * Math.sin(t * Math.PI * 4))); kur.bas(); kurKez++; efekt('civciv', 1.3); efekt('civciv', 1.1, .8);
    const kacar = kurKez > 2 ? [] : ic; await Promise.all(kacar.map(async (q, i) => { await s.bekle(i * 70); const [x, y] = q.ev; q.yuva = -1; q.durum = 'yolda'; q.goster('kosar'); await zipla(q, x, y, 620, 420, 700); q.durum = 'bahçe'; q.goster('dur'); q.koy(x, y); efekt('hop', 1.5, .5); })); efekt('gul2', 1.2, .7);
    kurbaga = 'bahçe'; if (kurKez > 2) kurEv = [2270, 1470]; const [X, Y] = kurEv, a = YUVA[0]; for (let i = 1; i <= 2; i++) { efekt('hop', 1, .7); const p = a + (X - a) * (i - 1) / 2, q = a + (X - a) * i / 2, d = 1395 + (Y - 1395) * (i - 1) / 2, e = 1395 + (Y - 1395) * i / 2; await kareler(s, 380, (t) => kurKoy(p + (q - p) * t, d + (e - d) * t, 300 * 4 * t * (1 - t))); } kurKoy(X, Y); void kur.ez(.16); tavuk.duz(); tavuk.poz('telas');
  }
  async function turBitti(): Promise<void> {
    telasli = false; tavuk.poz('sevinc'); efekt('tavuk', 1.1); void ardindan('bt-oldu'); for (const q of civ) if (q.durum === 'yuva') q.faz = 0; await kareler(s, 900, (t) => { const u = Math.abs(Math.sin(t * Math.PI * 3)); tavuk.bas(0, .03 * u, 0, -50 * u); for (const q of civ) if (q.durum === 'yuva') { const [x, y] = YER[q.yuva]; q.koy(x, y, 40 * Math.abs(Math.sin(t * Math.PI * 3 + q.yuva)), false, 1, 1, yerZ(q.yuva)); } }); tavuk.duz(); tur++; await turKur();
  }
  async function turKur(): Promise<void> {
    telasli = true; tavuk.poz('telas'); bosta = 0; const bos = civ.filter((q) => q.durum === 'saklı');
    if (tur === 1) { // Üç civciv daha, tam ortalarında bir kurbağa.
      void yeni('kyd-geldi'); kurbaga = 'bahçe'; kurEv = [1890, 1185]; kur.goster(); const g = Promise.all([[1520, 1060], [2290, 1040], [2060, 1425]].map(async ([x, y], i) => { await s.bekle(i * 160); await gel(bos[i], 2860, y - 40, x, y); })); await s.bekle(500); for (let i = 1; i <= 3; i++) { const a = 2860 + (kurEv[0] - 2860) * (i - 1) / 3, b = 2860 + (kurEv[0] - 2860) * i / 3; efekt('hop', .9, .7); await kareler(s, 330, (t) => kurKoy(a + (b - a) * t, kurEv[1], 200 * 4 * t * (1 - t))); } efekt('kurbaga', 1, .8); void kur.ez(.18); await g;
    } else { // Kurbağa gider; iki civcivle birlikte biraz tuhaf, kocaman bir civciv gelir.
      const [x, y] = kurEv; void (async () => { for (let i = 1; i <= 3; i++) { const a = x + (2950 - x) * (i - 1) / 3, b = x + (2950 - x) * i / 3; efekt('hop', 1, .5); await kareler(s, 330, (t) => kurKoy(a + (b - a) * t, y, 220 * 4 * t * (1 - t))); } kurbaga = 'yok'; kur.goster(false); kurGolge.style.opacity = '.0015'; })();
      const g = Promise.all([[1430, 1080], [1720, 1420]].map(async ([X, Y], i) => { await s.bekle(400 + i * 200); await gel(bos[i], 2860, Y, X, Y); })); await s.bekle(900); void yeni('kyd-geldi'); zipDurum = 'bahçe'; zip.poz('sinsi'); for (let i = 1; i <= 4; i++) { const a = 2950 + (zipEv[0] - 2950) * (i - 1) / 4, b = 2950 + (zipEv[0] - 2950) * i / 4; efekt('adim-palet', 1.2, .7); await kareler(s, 330, (t) => { zipKoy(a + (b - a) * yumusak(t), zipEv[1], 34 * Math.sin(t * Math.PI)); zip.bas(-2, 0, 4 * Math.sin(t * Math.PI)); }); } zip.duz(); await g;
    }
    mesgul = false; yaz(); s.cagir();
  }
  const zz = ([, y, z]: [number, number, number]): number => z || Math.round(300 + y / 10);
  /** Zıpzıp yuvaya oturur: yuva çöker, civcivler havaya fırlar, gagası düşer. Bahçede kalan civcivler de gülmeye koşar. */
  async function zipGirer(): Promise<void> {
    const kalan = bahcede(), [x0, y0] = [zip.x, zip.y], n = 3, hx = 1270; for (let i = 1; i <= n; i++) { const a = x0 + (hx - x0) * (i - 1) / n, b = x0 + (hx - x0) * i / n, d = y0 + (1420 - y0) * (i - 1) / n, e = y0 + (1420 - y0) * i / n; efekt('adim-palet', 1.1, .7); await kareler(s, 300, (t) => { zipKoy(a + (b - a) * t, d + (e - d) * t, 60 * Math.sin(t * Math.PI)); zip.bas(-2, 0, 0); }); }
    efekt('hop', .8); zipDurum = 'yuvada'; await kareler(s, 460, (t) => { zipKoy(hx + (YUVA[0] - hx) * t, 1420 - 20 * t, 420 * 4 * t * (1 - t), 460); zip.bas(-2, 0, 0); }); zip.duz(); zip.poz('yuvada'); zipKoy(YUVA[0], 1400, 0, 436); efekt('gum'); efekt('boing', .7); s.sars([[0, 13], [0, -7]], 240); void yuvaSalla(.16); tavuk.poz('sasar'); tavuk.bas(-2);
    // Civcivler fırlar; ikisi Zıpzıp'ın başına, biri yuvanın kenarına, öbürleri çimene konar.
    const l = civ.filter((q) => q.durum === 'yuva'), yer: [number, number, number][] = [[740, 905, 470], [865, 905, 470], [1370, 1455, 0], [1110, 1185, 500], [1500, 1330, 0], [1730, 1450, 0], [1330, 1180, 0], [1880, 1300, 0]]; efekt('civciv', 1.3); await Promise.all(l.map(async (q, i) => { q.goster('kosar'); await s.bekle(i * 40); await zipla(q, yer[i][0], yer[i][1], 640, 330, 800); q.goster('sevin'); q.koy(yer[i][0], yer[i][1], 0, false, 1, 1, zz(yer[i])); q.durum = i > 1 && yer[i][2] !== 500 ? 'bahçe' : 'yuva'; q.golge.style.opacity = q.durum === 'yuva' ? '.0015' : ''; efekt('hop', 1.3 + i * .06, .4); }));
    await kareler(s, 420, (t) => zip.bas(.03 * Math.sin(t * Math.PI * 4), 0, 3 * Math.sin(t * Math.PI * 4)));
    // Gagası çenesinin altına düşer, kim olduğu anlaşılır.
    efekt('lastik', 1.3); efekt('tik', .8); zip.poz('guler'); await kareler(s, 380, (t) => { zip.bas(-.05 * yay(t), .08 * yay(t)); l.slice(0, 2).forEach((q, i) => q.koy(yer[i][0] + (i ? 20 : -20), yer[i][1] - 65, 60 * Math.sin(t * Math.PI), false, 1, 1, 470)); }); zip.duz(); void yeni('cek-aa'); efekt('gul2');
    await Promise.all(kalan.map(async (q, i) => { await s.bekle(i * 120); const p = yer[l.length + i]; q.durum = 'yolda'; q.goster('kosar'); const n = Math.max(1, Math.round(Math.hypot(p[0] - q.x, p[1] - q.y) / 220)), a = q.x, b = q.y; for (let k = 1; k <= n; k++) { efekt('hop', 1.6, .35); await zipla(q, a + (p[0] - a) * k / n, b + (p[1] - b) * k / n, 170, 60); } q.goster('sevin'); q.koy(p[0], p[1], 0, false, 1, 1, zz(p)); })); tavuk.duz(); tavuk.poz('sevinc'); efekt('tavuk', 1.1); void ardindan('ce-bitti'); efekt('gul1', 1.2, .8); telasli = false;
    const hepsi = [...l, ...kalan]; await kareler(s, 1800, (t) => { const f = Math.min(1, (1 - t) * 6), u = Math.abs(Math.sin(t * Math.PI * 4)) * f; zip.bas(0, 0, 4 * Math.sin(t * Math.PI * 4) * f, -26 * u); tavuk.bas(0, .03 * u, 0, -60 * Math.abs(Math.cos(t * Math.PI * 4)) * f); hepsi.forEach((q, i) => { const [x, y, z] = yer[i], bas = i < 2; q.koy(x + (bas ? (i ? 20 : -20) : 0), y - (bas ? 65 : 0), (bas ? 26 * u : 0) + 46 * Math.abs(Math.sin(t * Math.PI * 4 + i)) * f, false, 1, 1, zz([x, y, z])); }); }); zip.duz(); tavuk.duz(); efekt('yasasin'); s.tamamla(); mesgul = false; yaz();
  }
  /** Kısa dokunuş: civciv zıplar, kurbağa vraklar, kocaman civciv gagasını tutar. */
  function dokun(x: number, y: number): void { const q = bahcede().find((v) => Math.hypot(v.x - x, v.y - 90 - y) < 150); if (q) { efekt('civciv', 1 + Math.random() * .3); void sicrat(q); } else if (kurbaga === 'bahçe' && Math.hypot(kurEv[0] - x, kurEv[1] - 100 - y) < 170) { efekt('kurbaga'); void kur.ez(.2); } else if (zipDurum === 'bahçe' && Math.hypot(zip.x - x, zip.y - 280 - y) < 300) { efekt('civciv', .5); void kareler(s, 420, (t) => zip.bas(0, 0, 5 * Math.sin(t * Math.PI * 4))).then(() => zip.duz()); } }
  /** El, civcivlerin çevresinde bir halka çizerek ne yapılacağını gösterir. */
  async function goster(): Promise<void> {
    const l = bahcede(); if (mesgul || basili || s.bitti || (!l.length && zipDurum !== 'bahçe')) return; const no = ++elNo; bosta = 0; s.sonIs = performance.now();
    const g: Nokta[] = tur === 0 ? l.map((q) => [q.x, q.y - 100]) : l.length ? [[l[0].x, l[0].y - 80]] : [[zip.x, zip.y - 270]], z = !l.length ? 300 : 0, x0 = Math.min(...g.map((p) => p[0])) - 170 - z * .1, x1 = Math.max(...g.map((p) => p[0])) + 170 + z * .1, y0 = Math.min(...g.map((p) => p[1])) - 160 - z * .6, y1 = Math.max(...g.map((p) => p[1])) + 150 + z * .5, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    s.el.querySelector('.el')?.remove(); const el = new Image(); el.className = 'el'; el.src = elResmi; const b = Math.max(64, kitap.h * .17); el.style.width = b + 'px'; s.el.append(el); const nokta: Nokta[] = [];
    await kareler(s, 1900, (t) => { if (no !== elNo) return; const a = -2 + yumusak(t) * 5.9, p: Nokta = [mx + Math.cos(a) * (x1 - x0) / 2, my + Math.sin(a) * (y1 - y0) / 2]; nokta.push(p); cizIp(nokta, false, .8); const [u, v] = s.ekranda(...p); el.style.transform = `translate(${u - b * .3}px,${v - b * .1}px)`; }); if (no === elNo) { await kareler(s, 260, (t) => { if (no === elNo) ip.style.opacity = String(1 - t); }); if (no === elNo) { cizIp([]); ip.style.opacity = '1'; } } el.remove();
  }
  function adim(an: number): void {
    if (!s.yasiyor) return; requestAnimationFrame(adim); const dt = Math.min(.05, (an - once) / 1000); once = an; if (!s.basladi || s.bitti) return; if (an - sonYaz > 200) { sonYaz = an; yaz(); }
    if (telasli) { const u = Math.sin(an / 90) * Math.max(0, Math.sin(an / 700)); if (tavuk.simdi === 'telas') tavuk.bas(0, .012 * u, 2.4 * u, -10 * Math.abs(u)); }
    if (mesgul) return; if (!basili) { bosta += dt; if (bosta > 6.5) void goster(); }
    if (tur === 2) { // Son turda civcivler evlerinin çevresinde gezer; ip çekilirken yavaşlar.
      for (const q of bahcede()) { q.faz += dt * (basili ? .35 : 1); const x = q.ev[0] + 150 * Math.sin(q.faz), y = q.ev[1] + 34 * Math.sin(q.faz * 2), sol = Math.cos(q.faz) < 0; q.goster('kosar'); q.koy(x, y, (basili ? 12 : 26) * Math.abs(Math.sin(q.faz * 7)), sol); }
      if (zipDurum === 'bahçe') zip.bas(0, .015 * Math.sin(an / 260), 2.5 * Math.sin(an / 420));
    }
  }
  parmak(s, {
    bas(x, y) { if (mesgul || s.bitti) return false; elNo++; ip.style.opacity = '1'; basili = true; bosta = 0; yol = [[x, y]]; uz = 0; cizIp([]); efekt('al', 1.2, .5); return true; },
    sur(x, y) { const [a, b] = yol[yol.length - 1], u = Math.hypot(x - a, y - b); if (u < 14) return; uz += u; const n = Math.ceil(u / 60); for (let i = 1; i <= n; i++) yol.push([a + (x - a) * i / n, b + (y - b) * i / n]); cizIp(yol); const an = performance.now(); if (an - sonSes > 260) { sonSes = an; efekt('surt', 1.4, .35); } },
    kalk() { basili = false; bosta = 0; void bagla(); },
  });
  s.cagir = () => { if (mesgul || s.bitti || basili) return; s.sirayla(tur === 2 ? (bahcede().length ? [] : [zip.el]) : bahcede().map((q) => q.poz.dur.el)); };
  s.elAcilis = false; s.elNesne = () => [];
  s.her(1500, () => { if (mesgul || s.bitti || basili) return; const l = bahcede(); if (l.length) { const q = l[Math.floor(Math.random() * l.length)]; efekt('civciv', .95 + Math.random() * .35, .55); if (tur < 2) void sicrat(q); } if (kurbaga === 'bahçe' && Math.random() < .5) { efekt('kurbaga', 1, .5); void kur.ez(.14); } });
  tavuk.poz('telas'); kurKoy(2900, 1185); kur.goster(false); kurGolge.style.opacity = '.0015'; zip.poz('sinsi'); zipKoy(3000, 1300); [[1480, 1060], [1880, 1190], [1500, 1400]].forEach(([x, y], i) => { const q = civ[i]; q.durum = 'bahçe'; q.ev = [x, y]; q.goster('dur'); q.koy(x, y, 0, i === 1); }); for (const q of civ.slice(3)) q.koy(2900, 1200); yaz(); requestAnimationFrame((t) => { once = t; adim(t); });
  /* Dert: yuva boş, civcivler bahçede, tavuk kanatlarıyla yanaklarını tutar. El ilk halkayı çizer. */
  return async () => { await s.bekle(200); efekt('tavuk', 1.2); void yeni('pt-bak'); await Promise.all(civ.slice(0, 3).map(async (q, i) => { await s.bekle(i * 150); efekt('civciv', 1 + i * .12, .8); await sicrat(q); })); mesgul = false; yaz(); s.cagir(); await s.bekle(350); if (!s.dokundu) void goster(); };
}
export const civcivler: Tanim = { ad: 'Civcivler Kaçtı', klasor: 'civciv', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .9, yan: .35, enAz: [2560, 640], bitisUst: true, kur };
