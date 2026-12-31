import './limon.css';
import './tuval-kisi.css';
import yuzler from './limon-yuz.json';
import { efekt, konusuyor } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import { parmakYakala, birakmayiDinle, kareler, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Limon Yüzü (2 yaş, Başlangıç): Lokum masanın arkasında, yüzü ekranı doldurur. Çocuk yiyeceği ağzına götürür ya da yalnız dokunur; yiyecek yaklaştıkça ağzı açılır.
 * Tatlıda yanakları şişer, karpuzun çekirdeği Kino'nun yanağına yapışır, yoğurt Lokum'un burnunda kalır. Limonda yüzü büzülür, titrer, yine ağzını açar.
 * Yenen yiyecek yeniden dolar, sıra çocuğundur. Kino da limonu tadınca oyun biter; yanlış, sayı ve soru yoktur.
 */
type Kim = 'lokum' | 'kino';
type Ne = 'muz' | 'karpuz' | 'yogurt' | 'limon';
const MASA = 1165, SOFRA = 1385, X: Record<Kim, number> = { lokum: 1060, kino: 2010 };
/** Masadaki üç yer. Muz ile karpuz aynı yere sırayla gelir: aynı anda üçten çok parlayan şey olmaz. */
const YER = { meyve: 580, yogurt: 1070, limon: 1560 };
/** olc: çizimin sahnedeki boyu · hal: kaç görünüşü var · lokma: ağza değen nokta, altının ortasından (dik dururken, sahne birimi). */
const YIYECEK: Record<Ne, { yer: keyof typeof YER; olc: number; hal: number; lokma: Nokta }> = {
  muz: { yer: 'meyve', olc: .6, hal: 4, lokma: [110, -350] }, karpuz: { yer: 'meyve', olc: .62, hal: 3, lokma: [0, -330] },
  yogurt: { yer: 'yogurt', olc: .68, hal: 2, lokma: [0, -230] }, limon: { yer: 'limon', olc: .66, hal: 2, lokma: [60, -175] },
};
const NELER = Object.keys(YIYECEK) as Ne[];
const DURUS: Record<Kim, string[]> = {
  lokum: ['bekler', 'kirp', 'arala', 'yari', 'acik', 'hap', 'cig0', 'cig1', 'mmm', 'kahkaha', 'pit', 'dil0', 'dil1', 'durak', 'segir', 'buzul', 'buzuk', 'titre0', 'titre1', 'boo', 'ferah', 'sakla', 'bakar'],
  kino: ['bekler', 'kirp', 'guler', 'bende', 'acik', 'hap', 'cig', 'durak', 'buzuk', 'ferah'],
};
/** Kino'nun masadaki yanağı: karpuz çekirdeği buraya yapışır (ağzından). */
const YANAK: Nokta = [-108, -52];
const yumusak = (t: number): number => t * t * (3 - 2 * t);
const yuz = (kim: Kim, d: string): number[] => (yuzler as Record<string, number[]>)[`${kim}-${d}`] ?? (yuzler as Record<string, number[]>)[`${kim}-bekler`];

function kur(s: Sayfa): () => Promise<void> {
  const { de, ardindan, ustune } = sozSirasi(s);
  const yap = (kim: Kim, z: number): TuvalKisi => new TuvalKisi(s, Object.fromEntries(DURUS[kim].map((q) => [q, `${kim}-${q}`])), 'bekler').koy(X[kim], MASA, z), kisi: Record<Kim, TuvalKisi> = { lokum: yap('lokum', 610), kino: yap('kino', 600) };
  const [mw, mh] = s.olcu('masa'), masa = s.koy('masa', (2720 - mw) / 2, 1120, 1, 1200); masa.style.height = mh + 'px';
  for (const x of [YER.meyve, YER.limon]) { const [w, h] = s.olcu('tabak'); s.koy('tabak', x - w / 2, SOFRA + 18 - h, 1, 1250); }

  // ── yüz izleri: burundaki yoğurt, yanaktaki çekirdek; karakterin kutusunda durur, onunla birlikte oynar ──
  const iz = (kim: Kim, ad: string): HTMLImageElement => { const r = s.resim(ad, kisi[kim].el), [w, h] = s.olcu(ad); r.className = 'lim-iz'; Object.assign(r.style, { width: w + 'px', height: h + 'px', marginLeft: -w / 2 + 'px', marginTop: -h / 2 + 'px', opacity: '.0015', zIndex: '2' }); return r; };
  const leke = iz('lokum', 'leke'), benek = iz('kino', 'cekirdek'); let lekeli = false, benekli = false;
  function poz(kim: Kim, d: string): void { const k = kisi[kim]; if (k.simdi === d) return; k.poz(d); const [ax, ay, bx, by] = yuz(kim, d); if (kim === 'lokum') Object.assign(leke.style, { left: bx + 'px', top: by - 14 + 'px' }); else Object.assign(benek.style, { left: ax + YANAK[0] + 'px', top: ay + YANAK[1] + 'px' }); }
  const agiz = (kim: Kim, d = kisi[kim].simdi): Nokta => { const [x, y] = yuz(kim, d); return [X[kim] + x, MASA + y]; };
  const burun = (): Nokta => { const y = yuz('lokum', kisi.lokum.simdi); return [X.lokum + y[2], MASA + y[3]]; };
  /** Gövde yerinde kalır, baş ezilip uzar: e yatay, b dikey, a eğilme. */
  const bas = (kim: Kim, e = 0, b = 0, a = 0, y = 0): void => { kisi[kim].bas(e, b, a, y); };
  const duz = (kim: Kim): void => { kisi[kim].duz(); };
  /** Yeni duruşa çöküp yaylanarak geçer. */
  const yay = (kim: Kim, d: string, ms = 260, guc = .06): Promise<void> => { poz(kim, d); return kareler(s, ms, (t) => { const a = Math.exp(-t * 3.5) * Math.cos(t * 11) * (1 - t); bas(kim, guc * a, -guc * a); }).then(() => duz(kim)); };

  // ── yiyecekler ──
  interface Lokma { kap: HTMLElement; hal: HTMLImageElement[]; no: number; x: number; y: number; varMi: boolean }
  const yemek = Object.fromEntries(NELER.map((ne) => {
    const q = YIYECEK[ne], kap = document.createElement('div'); kap.className = 'lim-yiyecek'; s.sahne.append(kap);
    const hal = Array.from({ length: q.hal }, (_, i) => { const r = s.resim(`${ne}-${i}`, kap), [w, h] = s.olcu(`${ne}-${i}`); Object.assign(r.style, { width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h + 'px' }); return r; });
    return [ne, { kap, hal, no: 0, x: YER[q.yer], y: SOFRA, varMi: ne !== 'karpuz' }];
  })) as unknown as Record<Ne, Lokma>;
  const halYap = (ne: Ne, no: number): void => { const q = yemek[ne]; q.no = no; q.hal.forEach((r, i) => { r.style.opacity = i === no && q.varMi ? '1' : '.0015'; }); };
  const tasi = (ne: Ne, x: number, y: number, aci = 0, olc = 1): void => { const q = yemek[ne]; q.x = x; q.y = y; q.kap.style.transform = `translate(${x}px,${y}px) rotate(${aci}deg) scale(${olc})`; };
  const one = (ne: Ne, z = 1300): void => { yemek[ne].kap.style.zIndex = String(z); };
  const masada = (): Ne[] => NELER.filter((n) => yemek[n].varMi);
  async function kay(ne: Ne, x: number, y: number, ms: number, tepe = 0): Promise<void> { const q = yemek[ne], x0 = q.x, y0 = q.y; await kareler(s, ms, (t) => { const u = yumusak(t); tasi(ne, x0 + (x - x0) * u, y0 + (y - y0) * u - tepe * 4 * t * (1 - t)); }); }
  const yerine = async (ne: Ne, ms = 260): Promise<void> => { await kay(ne, YER[YIYECEK[ne].yer], SOFRA, ms, 40); one(ne); efekt('birak', 1.1, .7); };
  /** Biten yiyecek yerine döner, tazesi büyüyerek gelir. Muzun ardından karpuz, karpuzun ardından muz. */
  async function tazele(ne: Ne): Promise<void> {
    await yerine(ne, 300); await s.bekle(260); const son = ne === 'muz' ? 'karpuz' : ne === 'karpuz' ? 'muz' : ne;
    await kareler(s, 150, (t) => tasi(ne, YER[YIYECEK[ne].yer], SOFRA, 0, 1 - t)); if (son !== ne) { yemek[ne].varMi = false; halYap(ne, 0); } yemek[son].varMi = true; halYap(son, 0); one(son); efekt('hop', 1.4, .5);
    await kareler(s, 300, (t) => { const u = 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; tasi(son, YER[YIYECEK[son].yer], SOFRA, 0, u); }); tasi(son, YER[YIYECEK[son].yer], SOFRA); yaz(); if (!mesgul) s.cagir();
  }

  // ── durum ──
  let mesgul = true, toplam = 0, limonLokum = 0, limonKino = 0, davet = false, sirada: [Ne, Kim] | null = null, bosta = 0;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { limon: s.bitti ? 'bitti' : 'sec', mesgul: mesgul ? '1' : '0', toplam: String(toplam), eksi: `${limonLokum}+${limonKino}`, davet: davet ? '1' : '0', meyve: yemek.muz.varMi ? 'muz' : 'karpuz', leke: lekeli ? '1' : '0', poz: kisi.lokum.simdi }); };
  /** Yiyeceğin lokması bir ağza ne kadar yakın. */
  const uzak = (ne: Ne, k: Kim, x = yemek[ne].x, y = yemek[ne].y): number => { const [lx, ly] = YIYECEK[ne].lokma, [ax, ay] = agiz(k, 'acik'); return Math.hypot(x + lx - ax, y + ly - ay); };
  const yakin = (ne: Ne): [Kim, number] => { const a = uzak(ne, 'lokum'), b = uzak(ne, 'kino'); return a <= b ? ['lokum', a] : ['kino', b]; };

  /** Yüzü ile gövdesini saran yuvarlak. */
  const ustunde = (k: Kim, x: number, y: number): boolean => { const [cy, r] = k === 'lokum' ? [700, 540] : [840, 410]; return Math.hypot(x - X[k], y - cy) < r; };

  // ── yeme ──
  const cigne = async (kim: Kim, ms: number): Promise<void> => { const l = kim === 'lokum' ? ['cig0', 'cig1'] : ['cig', 'hap'], n = Math.round(ms / 150); efekt('cigne', 1, .8); for (let i = 0; i < n; i++) { poz(kim, l[i % 2]); await kareler(s, 150, (t) => { const a = Math.sin(t * Math.PI); bas(kim, .012 * a, -.022 * a); }); } duz(kim); };
  /** Bir ısırık: ağız açılır, yiyecek içeri girer, ağız kapanır, yiyecek kısalır. */
  async function isir(kim: Kim, ne: Ne, hal: number, ilk: boolean): Promise<void> {
    const [lx, ly] = YIYECEK[ne].lokma, [ax, ay] = agiz(kim, 'acik'), pay = ne === 'muz' ? [-24, 62] : ne === 'karpuz' ? [0, 125] : [0, 0], n = yemek[ne].no; poz(kim, 'acik');
    await kay(ne, ax - lx - pay[0] * n, ay - ly - pay[1] * n - 24, ilk ? 150 : 130); poz(kim, 'hap'); halYap(ne, hal); efekt('ham2', kim === 'kino' ? 1.15 : 1 + .06 * n, .9);
    // Kısalan yiyecek ağızdan kopmaz, ısırılan yeri dudağa çıkar.
    const x1 = ax - lx - pay[0] * hal, y1 = ay - ly - pay[1] * hal - 24, { x, y } = yemek[ne]; await kareler(s, 200, (t) => { const a = Math.sin(t * Math.PI), u = Math.min(1, t * 2.5); bas(kim, .035 * a, -.045 * a); tasi(ne, x + (x1 - x) * u, y + (y1 - y) * u); }); duz(kim);
  }
  async function meyve(kim: Kim, ne: 'muz' | 'karpuz'): Promise<void> {
    const son = YIYECEK[ne].hal - 1; for (let i = 1; i <= son; i++) { await isir(kim, ne, i, i === 1); if (i < son) await s.bekle(70); }
    void tazele(ne); await cigne(kim, 750); if (kim === 'kino') { void de('lim-guzel'); await yay('kino', 'guler'); await s.bekle(500); return; }
    if (ne === 'muz') { void de('lim-tatli'); await yay('lokum', 'mmm'); await kareler(s, 900, (t) => bas('lokum', 0, .012 * Math.abs(Math.sin(t * 9)), 1.6 * Math.sin(t * Math.PI * 2))); duz('lokum'); return; }
    // Karpuzun çekirdeği Kino'nun yanağına uçar.
    void de('lim-sulu'); await yay('lokum', 'mmm', 420); await s.bekle(260); poz('lokum', 'pit'); await kareler(s, 220, (t) => bas('lokum', .03 * t, .02 * t)); efekt('cekirdek', 1, 1); bas('lokum', -.02, -.02);
    const u = s.resim('cekirdek', s.sahne), [w, h] = s.olcu('cekirdek'), [x0, y0] = agiz('lokum'), [kx, ky] = agiz('kino', 'kirp'), x1 = kx + YANAK[0], y1 = ky + YANAK[1]; u.className = 'lim-iz'; Object.assign(u.style, { width: w + 'px', height: h + 'px', left: -w / 2 + 'px', top: -h / 2 + 'px', zIndex: '1400' });
    await kareler(s, 340, (t) => { u.style.transform = `translate(${x0 + (x1 - x0) * t}px,${y0 + (y1 - y0) * t - 260 * t * (1 - t)}px) rotate(${540 * t}deg)`; }); u.remove(); duz('lokum'); benekli = true; benek.style.opacity = '1'; efekt('yapis', 1.2); poz('lokum', 'bekler');
    await yay('kino', 'kirp', 240, .05); poz('kino', 'guler'); efekt('gul2', 1, .8); poz('lokum', 'kahkaha'); await s.bekle(620);
  }
  async function yogurt(kim: Kim): Promise<void> {
    // Kâse ağzına dayanır, yüzü içine girer; kalkınca burnunda topak vardır.
    const [lx, ly] = YIYECEK.yogurt.lokma, [ax, ay] = agiz(kim, 'acik'); poz(kim, 'acik'); await kay('yogurt', ax - lx, ay - ly - 10, 170); efekt('yala', .8, .9);
    await kareler(s, 760, (t) => { const a = Math.sin(t * Math.PI), z = Math.sin(t * Math.PI * 7) * a; bas(kim, 0, -.03 * a, 0, 26 * a); tasi('yogurt', ax - lx + 5 * z, ay - ly - 10 - 34 * a, 4 * z); }); halYap('yogurt', 1); duz(kim); poz(kim, 'hap'); void tazele('yogurt');
    if (kim === 'kino') { await cigne('kino', 450); void de('lim-guzel'); await yay('kino', 'guler'); await s.bekle(500); return; }
    lekeli = true; yaz(); leke.style.opacity = '1'; void kareler(s, 260, (t) => { leke.style.scale = String(1 + .35 * Math.exp(-t * 4) * Math.cos(t * 12)); }); efekt('yapis', .8); void de('lim-burun'); await yay('lokum', 'hap', 300); poz('kino', 'guler'); await s.bekle(260);
    for (let i = 0; i < 3; i++) { poz('lokum', 'dil0'); await s.bekle(130); poz('lokum', 'dil1'); efekt('yala', 1.2 + .1 * i, .5); await kareler(s, 260, (t) => bas('lokum', 0, .03 * Math.sin(t * Math.PI))); } duz('lokum'); void de('lim-yetismedi');
  }
  /** Limon: durur, tek gözü seğirir, yüzü içe büzülür, titrer, ferahlar. İkincisinden sonra kulaklarının arkasına da saklanır. */
  async function limon(kim: Kim): Promise<void> {
    const obur: Kim = kim === 'lokum' ? 'kino' : 'lokum', kez = kim === 'lokum' ? ++limonLokum : ++limonKino; await isir(kim, 'limon', 1, true); void tazele('limon'); poz(kim, 'durak'); poz(obur, 'bekler'); if (kim === 'lokum') void kareler(s, 170, (t) => bas('lokum', 0, .04 * (1 - t))).then(() => duz('lokum')); await s.bekle(kez === 1 ? 620 : 260);
    if (kim === 'lokum') { poz('lokum', 'segir'); await kareler(s, 280, (t) => bas('lokum', 0, 0, 1.2 * Math.sin(t * Math.PI * 6))); efekt('buzus', kez === 1 ? 1 : 1.15, 1); await yay('lokum', 'buzul', 210, -.04); } else efekt('buzus', .9, 1);
    const an = performance.now(); void ardindan(kim === 'kino' ? 'lim-kinoeksi' : kez === 1 ? 'lim-eksi' : 'lim-eksi2', () => performance.now() - an < 1800);
    await yay(kim, 'buzuk', 260, kim === 'lokum' ? .06 : -.03); /* yaylanma bir önceki duruşun boyundan başlar, baş sıçramaz */ efekt('titre', kim === 'kino' ? .9 : 1.1, .9); const t2 = kim === 'lokum' ? ['titre0', 'titre1'] : ['buzuk', 'buzuk'], sal = kim === 'lokum' ? 1.5 : 2.4; // Kino'nun iki titreme çizimi ayrı boyda: tek duruş sallanır
    for (let i = 0; i < (kez === 1 ? 12 : 8); i++) { poz(kim, t2[i % 2]); await kareler(s, 75, (t) => bas(kim, .02 * Math.sin(t * Math.PI), 0, i % 2 ? sal : -sal)); if (i === 4) { poz(obur, obur === 'kino' ? 'guler' : 'kahkaha'); efekt(obur === 'kino' ? 'gul2' : 'gul1', 1, .7); } }
    duz(kim); if (kim === 'kino') { await yay('kino', 'ferah', 320); await s.bekle(420); return; }
    if (kez % 2 === 0) { await yay('lokum', 'sakla', 240, .05); await s.bekle(620); poz('lokum', 'bakar'); efekt('tik', 1.3, .4); await kareler(s, 700, (t) => bas('lokum', 0, .012 * Math.sin(t * Math.PI * 3))); duz('lokum'); } else { poz('lokum', 'boo'); await kareler(s, 480, (t) => bas('lokum', 0, .02 * Math.sin(t * Math.PI * 5))); duz('lokum'); }
    await yay('lokum', 'ferah', 300, -.035); await s.bekle(260);
  }
  async function ye(ne: Ne, kim: Kim): Promise<void> {
    mesgul = true; s.sirayla([]); s.el.querySelector('.el')?.remove(); one(ne, 1500); toplam++; yaz(); if (kim === 'kino' && benekli) { benekli = false; benek.style.opacity = '.0015'; }
    if (ne === 'limon') await limon(kim); else if (ne === 'yogurt') await yogurt(kim); else await meyve(kim, ne);
    if (!s.yasiyor) return; await sonraki(ne, kim);
  }
  async function sonraki(ne: Ne, kim: Kim): Promise<void> {
    if (limonKino && limonLokum) { await bitir(); return; }
    // Limondan sonra ağzını yine kocaman açar.
    if (ne === 'limon' && kim === 'lokum') { void yay('lokum', 'acik', 260); void de('lim-birdaha'); } else { poz('lokum', 'bekler'); } poz('kino', 'bekler');
    const cagirir = limonLokum > 0 && toplam >= 4; mesgul = false; bosta = performance.now();
    if (cagirir && !davet) { davet = true; void yay('kino', 'bende', 320, .08); efekt('hop', 1.1, .6); void de('lim-bende'); void de('lim-kino'); s.soru = 'lim-kino'; } else if (cagirir) poz('kino', 'bende'); yaz(); s.cagir();
    if (sirada) { const [n, k] = sirada; sirada = null; if (yemek[n].varMi) { await uc(n, k); return; } }
    // Çocuk hep Lokum'u beslerse Kino bir süre sonra limonu kendi alır.
    if (cagirir && toplam >= 7) await uc('limon', 'kino');
  }
  /** Yalnız dokunulan yiyecek ağza kendi gider. */
  async function uc(ne: Ne, kim: Kim): Promise<void> {
    if (mesgul || !yemek[ne].varMi) return; mesgul = true; yaz(); s.sirayla([]); one(ne, 1500); const [lx, ly] = YIYECEK[ne].lokma, [ax, ay] = agiz(kim, 'acik'), x0 = yemek[ne].x, y0 = yemek[ne].y; efekt('kayma', 1.2, .5);
    await kareler(s, 520, (t) => { const u = yumusak(t), d = u < .3 ? 'bekler' : kim === 'kino' ? 'acik' : u < .55 ? 'arala' : u < .8 ? 'yari' : 'acik'; if (kisi[kim].simdi !== 'acik') poz(kim, d); tasi(ne, x0 + (ax - lx - x0) * u, y0 + (ay - ly - y0) * u); }); await ye(ne, kim);
  }

  // ── parmak ──
  let parmak = -1, tutulan: Ne | null = null, tx = 0, ty = 0, yol = 0, ev = 1, bx = 0, by = 0, dedi = false, agizda = 0, durX = 0, durY = 0; const sonSoz: Partial<Record<Ne, number>> = {};
  const bul = (x: number, y: number): Ne | null => masada().map((n): [Ne, number] => [n, Math.hypot(x - YER[YIYECEK[n].yer], (y - SOFRA + 150) * .8)]).filter(([, d]) => d < 250).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (e.target as HTMLElement).closest('button')) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); s.sonIs = bosta = performance.now();
    if (s.bitti) { if (!mesgul) void yine(x > (X.lokum + X.kino) / 2 ? 'kino' : 'lokum'); return; }
    const ne = bul(x, y); if (!ne) { if (!mesgul) yuzeDokun(x, y); return; }
    if (mesgul) { if (yemek[ne].no === 0 && Math.abs(yemek[ne].y - SOFRA) < 5) { sirada = [ne, davet && ne === 'limon' ? 'kino' : 'lokum']; efekt('al'); void kareler(s, 220, (t) => { if (yemek[ne].y === SOFRA) tasi(ne, yemek[ne].x, SOFRA, 6 * Math.sin(t * Math.PI * 2) * (1 - t)); }); } return; }
    if (!parmakYakala(e)) return; s.el.querySelector('.el')?.remove(); s.sirayla([]); parmak = e.pointerId; tutulan = ne; tx = x - yemek[ne].x; ty = y - yemek[ne].y; bx = x; by = y; yol = 0; dedi = false; ev = uzak(ne, 'lokum'); one(ne, 1500); efekt('al'); tasi(ne, yemek[ne].x, yemek[ne].y - 24, 0, 1.06);
    const an = performance.now(); if (an - (sonSoz[ne] ?? -9e9) > 6000) { sonSoz[ne] = an; void ardindan('lim-' + ne, () => tutulan === ne); }
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak || !tutulan) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), ne = tutulan; yol = Math.max(yol, Math.hypot(x - bx, y - by)); tasi(ne, x - tx, y - ty - 24, 0, 1.06);
    const [kim, d] = yakin(ne), obur: Kim = kim === 'lokum' ? 'kino' : 'lokum', p = kim === 'kino' ? (d < 420 ? 'acik' : d < 760 || davet ? 'bende' : 'bekler') : d > ev * .9 ? 'bekler' : d > ev * .68 ? 'arala' : d > ev * .42 ? 'yari' : 'acik'; poz(kim, p); poz(obur, obur === 'kino' && davet ? 'bende' : 'bekler');
    if (p === 'acik' && !dedi) { dedi = true; if (kim === 'lokum') ustune('lim-aaa'); } 
    // Ağzında durunca yenir; öbür arkadaşa ya da düğmeye giderken önünden geçen yiyecek elden kapılmaz.
    if (d >= 130) agizda = 0; else if (!agizda || Math.hypot(x - durX, y - durY) > 50) { durX = x; durY = y; const no = agizda = performance.now(); void s.bekle(320).then(() => { if (agizda !== no || tutulan !== ne) return; const [k, u] = yakin(ne); if (u >= 130) return; agizda = 0; parmak = -1; tutulan = null; void ye(ne, k); }); }
  });
  const kalk = (e: PointerEvent): void => {
    if (e.pointerId !== parmak || !tutulan) return; const ne = tutulan; parmak = -1; tutulan = null; agizda = 0; bosta = performance.now(); const [kim, d] = yakin(ne);
    if (yol < 40) { void uc(ne, davet && ne === 'limon' ? 'kino' : 'lokum'); return; }
    // Yalnız yüzünün ya da gövdesinin üstüne bırakılan yenir; köşedeki düğmenin üstü ve boşluk hep masaya döner.
    const [px, py] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)), [lx, ly] = YIYECEK[ne].lokma, dugme = document.elementsFromPoint(e.clientX, e.clientY).some((q) => q.closest('button, a, .dugme'));
    if (!dugme && (kim === 'kino' || d < ev * .92) && (ustunde(kim, px, py) || ustunde(kim, yemek[ne].x + lx, yemek[ne].y + ly))) { void uc(ne, kim); return; }
    // Masaya bırakıldı: ağzı boş kapanır.
    if (kisi[kim].simdi !== 'bekler') efekt('lap', 1.3, .5); poz('lokum', 'bekler'); poz('kino', davet ? 'bende' : 'bekler'); mesgul = true; void yerine(ne).then(() => { mesgul = false; yaz(); s.cagir(); });
  }; birakmayiDinle(s.el, kalk);
  /** Burnundaki yoğurda dokununca yalar; yüzüne dokununca gıdıklanır. */
  function yuzeDokun(x: number, y: number): void {
    const [bnx, bny] = burun(); if (lekeli && Math.hypot(x - bnx, y - bny) < 230) { lekeli = false; mesgul = true; void (async () => { poz('lokum', 'dil1'); efekt('yala', 1.1); await kareler(s, 260, (t) => { bas('lokum', 0, .04 * Math.sin(t * Math.PI)); leke.style.scale = String(1 - t); }); leke.style.opacity = '.0015'; leke.style.scale = '1'; await yay('lokum', 'mmm', 420); poz('lokum', 'bekler'); mesgul = false; yaz(); s.cagir(); })(); return; }
    const kim: Kim | null = Math.abs(x - X.lokum) < 480 && y < MASA ? 'lokum' : Math.abs(x - X.kino) < 340 && y < MASA && y > 430 ? 'kino' : null; if (!kim) return; mesgul = true; efekt(kim === 'lokum' ? 'gul1' : 'gul2', 1.1, .8); void yay(kim, kim === 'lokum' ? 'kahkaha' : 'guler', 520, .06).then(() => { poz(kim, kim === 'kino' && davet ? 'bende' : 'bekler'); mesgul = false; yaz(); s.cagir(); });
  }

  // ── son: ikisi yan yana ağzını açar, sonra kahkaha ──
  async function bitir(): Promise<void> {
    mesgul = true; s.soru = ''; yaz(); void yay('lokum', 'acik', 380); await yay('kino', 'acik', 380); await s.bekle(180); void de('lim-bitti'); efekt('yasasin', 1, .7);
    for (let i = 0; i < 3; i++) { void yay('lokum', i % 2 ? 'acik' : 'kahkaha', 420, .05); await yay('kino', i % 2 ? 'acik' : 'guler', 420, .05); await s.bekle(330); } poz('lokum', 'kahkaha'); poz('kino', 'guler'); s.tamamla(); mesgul = false; yaz();
  }
  /** Bitince dokunulan yine limon yüzü yapar. */
  async function yine(kim: Kim): Promise<void> { mesgul = true; yaz(); efekt('buzus', 1.1, .9); await yay(kim, 'buzuk', 240, kim === 'lokum' ? .06 : -.03); efekt('titre', 1.1, .7); for (let i = 0; i < 8; i++) { poz(kim, kim === 'lokum' ? (i % 2 ? 'titre1' : 'titre0') : 'buzuk'); await kareler(s, 75, (t) => bas(kim, .02 * Math.sin(t * Math.PI), 0, (kim === 'lokum' ? 1.5 : 2.4) * (i % 2 ? 1 : -1))); } duz(kim); await yay(kim, kim === 'lokum' ? 'kahkaha' : 'guler', 260); efekt('gul1', 1, .7); mesgul = false; yaz(); }

  s.cagir = () => { if (mesgul || s.bitti || tutulan) return; s.sirayla((davet ? ['limon'] as Ne[] : masada()).filter((n) => yemek[n].varMi).map((n) => yemek[n].hal[yemek[n].no])); };
  s.elYolu = () => { if (mesgul || s.bitti || tutulan) return null; const ne: Ne = davet ? 'limon' : masada()[0], [ax, ay] = agiz(davet ? 'kino' : 'lokum', 'acik'); return [[YER[YIYECEK[ne].yer], SOFRA - 120], [ax, ay]]; };
  for (const ne of NELER) { tasi(ne, YER[YIYECEK[ne].yer], SOFRA); halYap(ne, 0); one(ne); } poz('lokum', 'bekler'); poz('kino', 'bekler'); s.yerlesince = () => { kisi.lokum.ciz(); kisi.kino.ciz(); }; yaz();
  // Beklerken göz kırparlar, başlarını oynatırlar; davet uzarsa Kino limonu kendi alır.
  let n = 0; s.her(1700, () => {
    if (mesgul || s.bitti || tutulan) return; const kim: Kim = n++ % 2 ? 'kino' : 'lokum', once = kisi[kim].simdi; if (davet && !konusuyor() && performance.now() - bosta > 9000) { void uc('limon', 'kino'); return; }
    if (once === 'acik' && performance.now() - bosta > 2200) poz('lokum', 'bekler'); if (kisi[kim].simdi === 'bekler') { poz(kim, 'kirp'); s.sonra(120, () => { if (kisi[kim].simdi === 'kirp' && !mesgul) poz(kim, 'bekler'); }); }
    void kareler(s, 700, (t) => { if (!mesgul && !tutulan) bas(kim, 0, .012 * Math.sin(t * Math.PI), .9 * Math.sin(t * Math.PI * 2)); });
  });
  return async () => { mesgul = false; yaz(); await s.giris('lim-basla', 'lim-agzina'); bosta = performance.now(); };
}
export const limonYuzu: Tanim = { ad: 'Limon Yüzü', klasor: 'limon', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .6, yan: .5, enAz: [2200, 1376], bitisUst: true, kur };
