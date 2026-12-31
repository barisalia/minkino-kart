import './tuval-kisi.css';
import './kazak.css';
import { efekt, konusuyor } from './ses';
import { sozSirasi } from './soz-sirasi';
import { TuvalKisi } from './tuval-kisi';
import yerler from './kazak-olcu.json';
import { parmakYakala, birakmayiDinle, kareler, kitapNoktasi, type Nokta, type Sayfa, type Tanim } from './sahne';

/**
 * Kazak Söküldü! (3 yaş, Minik Ustalar): Kino'nun kazağının ipi kapı koluna takılmış, kazak sökülmüş, göbeği açıkta.
 * Çocuk ipi koldan kurtarır, yumağı ipin geldiği yoldan geri götürür: pufun arkasından, Pamuk'un üstünden, sandalyenin altından. Her geçişte kazak biraz daha örülür.
 * Yanlış yerden çekerse ip gerilir, eşya peşinden gelir. En son kimi sürüklediyse sonunda o da kazağın içine örülür.
 * İp, onaylı kareden kesilen ip parçasıdır; kod onu yol boyunca döşer. Eksik kareler (şaşırma, gülme, sonlar) gelince uc2_kur.py yeter, kod kendiliğinden kullanır.
 */
type Esya = 'puf' | 'pamuk' | 'sandalye';
const ESYALAR: Esya[] = ['puf', 'pamuk', 'sandalye'], SOZ = ['zk-arkasindan', 'zk-ustunden', 'zk-altindan'];
const yer = yerler as unknown as Record<string, Nokta>;
/** Anahtar karedeki yerlerinden kayma: aralarına yumak sığsın. */
const KAY = { puf: -60, pamuk: -30, sandalye: 50, kino: 60 };
/** Eşyaların sol ve sağ kenarı, yumağın her eşyadan önce durduğu yer ve boyu, bir sonrakine değene kadar kayabileceği yol. */
const ENGEL: { sol: number; sag: number; ev: Nokta; r: number; ara: number; cok: number }[] = [{ sol: 455, sag: 866, ev: [320, 1300], r: 66, ara: 160, cok: 215 }, { sol: 1026, sag: 1382, ev: [946, 1300], r: 74, ara: 172, cok: 225 }, { sol: 1556, sag: 1950, ev: [1468, 1306], r: 80, ara: 999, cok: 120 }];
/** İpin yolu: kapı kolu → pufun arkası → Pamuk'un arkasındaki zemin → sırtından öne → sandalyenin bacakları arası → Kino'nun eteği. */
const YOL: Nokta[] = [[428, 655], [480, 900], [545, 1130], [680, 1230], [850, 1212], [985, 1150], [1120, 1116], [1250, 1122], [1320, 1170], [1337, 1260], [1341, 1350], [1366, 1424], [1440, 1432], [1540, 1385], [1690, 1350], [1830, 1352], [1970, 1392], [2120, 1432], [2210, 1420], [2250, 1320], [2260, 1200], [2265, 1085]];
const ADIM = 7, KOL: Nokta = [400, 617], DUGUM: Nokta = [424, 640], ORGU = 160 / 3, KARE = 1000 / 12;
const yumusak = (t: number): number => t * t * (3 - 2 * t), sinirla = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
interface Ip { x: number; y: number }

/** Noktalardan geçen yumuşak çizgi, eşit aralıklı. */
function egri(p: Nokta[]): Ip[] {
  const l: Ip[] = [{ x: p[0][0], y: p[0][1] }]; let kalan = ADIM, ox = p[0][0], oy = p[0][1];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], uz = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(4, Math.ceil(uz / 4)); if (uz < 1) continue;
    // Aralığa göre ayarlı teğet: sık ve seyrek noktalar yan yana gelince çizgi düğüm yapmaz.
    const t1 = Math.sqrt(Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]))), t2 = Math.sqrt(uz), t3 = Math.sqrt(Math.max(1, Math.hypot(d[0] - c[0], d[1] - c[1])));
    const teg = (k: 0 | 1): [number, number] => [i ? ((b[k] - a[k]) / t1 - (c[k] - a[k]) / (t1 + t2) + (c[k] - b[k]) / t2) * t2 : c[k] - b[k], i < p.length - 2 ? ((c[k] - b[k]) / t2 - (d[k] - b[k]) / (t2 + t3) + (d[k] - c[k]) / t3) * t2 : c[k] - b[k]];
    const [mx, nx] = teg(0), [my, ny] = teg(1);
    for (let j = 1; j <= n; j++) {
      const t = j / n, h1 = 2 * t ** 3 - 3 * t * t + 1, h2 = t ** 3 - 2 * t * t + t, h3 = -2 * t ** 3 + 3 * t * t, h4 = t ** 3 - t * t, x = h1 * b[0] + h2 * mx + h3 * c[0] + h4 * nx, y = h1 * b[1] + h2 * my + h3 * c[1] + h4 * ny;
      let e = Math.hypot(x - ox, y - oy); while (e >= kalan && e > 0) { const u = kalan / e; ox += (x - ox) * u; oy += (y - oy) * u; l.push({ x: ox, y: oy }); e = Math.hypot(x - ox, y - oy); kalan = ADIM; } kalan -= e; ox = x; oy = y;
    }
  } return l;
}

/** İpin bir katı: önündeki eşyaların arkasında kalır. */
class IpKati {
  readonly el = document.createElement('canvas'); private c = this.el.getContext('2d')!; private dolu = false;
  constructor(private s: Sayfa, private r: HTMLImageElement, private x0: number, private y0: number, private w: number, private h: number, z: number) { this.el.className = 'kz-ip'; Object.assign(this.el.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px', zIndex: String(z) }); s.sahne.append(this.el); }
  ciz(parcalar: Ip[][]): void {
    const o = Math.min(1, Math.max(.4, this.s.oran * devicePixelRatio)), w = Math.round(this.w * o), h = Math.round(this.h * o), c = this.c; c.setTransform(1, 0, 0, 1, 0, 0);
    if (this.el.width !== w || this.el.height !== h) { this.el.width = w; this.el.height = h; } else if (this.dolu) c.clearRect(0, 0, w, h); this.dolu = false; if (!this.r.naturalWidth) return; c.imageSmoothingQuality = 'high';
    // Önce kenarıyla bütün parça, sonra yalnız kırmızı içi: kıvrımda parçaların kenarı içe taşmaz.
    for (const ic of [false, true]) for (const l of parcalar) for (let i = 0; i < l.length; i++) {
      const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, co = (b.x - a.x) / d * o, si = (b.y - a.y) / d * o; this.dolu = true;
      c.setTransform(co, si, -si, co, (l[i].x - this.x0) * o, (l[i].y - this.y0) * o); if (ic) c.drawImage(this.r, 10, 10, 14, 14, -7, -7, 14, 14); else c.drawImage(this.r, 10, 0, 11, 34, -5.5, -17, 11, 34);
    }
  }
}

function kur(s: Sayfa): () => Promise<void> {
  const { de, yeni } = sozSirasi(s), varMi = (ad: string): boolean => !!s.olcu(ad), dizi = (ad: string, n: number): Record<string, string> => varMi(ad + '0') ? Object.fromEntries(Array.from({ length: n }, (_, i) => [ad + i, ad + i])) : {};
  const koy = (ad: string, z: number, dx = 0): HTMLImageElement => s.koy(ad, yer[ad][0] + dx, yer[ad][1], 1, z);
  // ── oda ──
  koy('kapi', 100); const kol = koy('kol', 110), dugum = koy('dugum', 115); kol.style.transformOrigin = `${KOL[0] - yer.kol[0]}px ${KOL[1] - yer.kol[1]}px`;
  const puf = koy('puf', 200, KAY.puf), arka = koy('sandalye-arka', 170, KAY.sandalye), on = koy('sandalye-on', 300, KAY.sandalye); puf.style.transformOrigin = '50% 100%';
  const uykuSay = varMi('pamuk-uyur7') ? 8 : 1, [pw, ph] = s.olcu('pamuk-uyur0'), pamuk = new TuvalKisi(s, dizi('pamuk-uyur', uykuSay), 'pamuk-uyur0').koy(yer.pamuk[0] + pw / 2 + KAY.pamuk, yer.pamuk[1] + ph, 210); pamuk.poz('pamuk-uyur0');
  // ── Kino: gövde, uzayan kazak, sökük etek, baş ve kollar ──
  const govde = koy('govde', 340, KAY.kino), panel = document.createElement('div'), etek = koy('etek', 352, KAY.kino), [kw, kh] = s.olcu('kazak'); panel.className = 'kz-panel'; s.sahne.append(panel);
  Object.assign(panel.style, { left: yer.kazak[0] + KAY.kino + 'px', top: yer.kazak[1] + 'px', width: kw + 'px', zIndex: '350' }); const kumas = s.resim('kazak', panel); Object.assign(kumas.style, { width: kw + 'px', height: kh + 'px' });
  const bas = new TuvalKisi(s, { ...dizi('utanir', 10), ...dizi('sasar', 8), ...dizi('guler', 10) }, 'utanir0').koy(yer.utanir[0] + KAY.kino, yer.utanir[1], 360), kinoParca = [govde, panel, etek, bas.el];
  const karin: Partial<Record<Esya, HTMLImageElement>> = {}; for (const e of ['puf', 'sandalye'] as Esya[]) if (varMi('karin-' + e)) { karin[e] = koy('karin-' + e, 351, KAY.kino); karin[e]!.style.visibility = 'hidden'; }
  const ikili = varMi('son-pamuk0') ? new TuvalKisi(s, dizi('son-pamuk', 10), 'son-pamuk0').koy(yer['son-pamuk'][0] + KAY.kino, yer['son-pamuk'][1], 362) : null;
  // ── ip ve yumak ──
  const parca = s.resim('ip'), katA = new IpKati(s, parca, 380, 620, 1140, 860, 150), katB = new IpKati(s, parca, 780, 1000, 1560, 480, 250), katC = new IpKati(s, parca, 380, 660, 1980, 820, 400), katlar = [katA, katB, katC]; parca.addEventListener('load', () => { kirli = true; });
  const yumak = document.createElement('div'), top = s.resim('kilim/yumak-kirmizi', yumak); yumak.className = 'kz-yumak'; s.sahne.append(yumak); Object.assign(top.style, { width: '340px', height: '340px', left: '-170px', top: '-170px' }); yumak.style.visibility = 'hidden';
  const ana = egri(YOL), sira = (x: number, once = 0): number => { let i = once; while (i < ana.length - 1 && ana[i].x < x) i++; return i; }, SIRT = ana.findIndex((p) => p.x >= 1320), DIZ = ana.findIndex((p) => p.x >= 2235);

  // ── durum ──
  let mesgul = true, adim = -1 /* -1 kapı, 0–2 eşyalar, 3 bitti */, kirli = true, uzama = 0, cekis: Nokta = [0, 0], kolAci = 0, bag = 0, bx = 320, by = 1300, br = 0, donus = 0, hx = 0, hy = 0, gecis: '' | 'dogru' | 'yanlis' = '', sonCekilen: Esya | null = null, basAd = 'utanir', basBas = 0, basSay = 10, basTek = false;
  const kayma = [0, 0, 0], hiz = [0, 0, 0], yanlis = [0, 0, 0]; let cekildi = false, parmak = -1, tx = 0, ty = 0, sesAn = 0, bitis = false, kucakta = false, yumuk = false;
  const yaz = (): void => { Object.assign(s.sahne.dataset, { kazak: s.bitti ? 'bitti' : ['kapi', 'puf', 'pamuk', 'sandalye', 'son'][adim + 1], mesgul: mesgul ? '1' : '0', uzama: String(Math.round(uzama)), yanlis: yanlis.join('-'), cekilen: sonCekilen ?? '', gecis }); };
  const basOynat = (ad: string, n: number, tek = false): void => { if (!varMi(ad + '0')) return; basAd = ad; basSay = n; basTek = tek; basBas = performance.now(); };

  /** Etek ve kumaş aynı anda iner; ipin ucu eteğe bağlıdır. */
  function kazakCiz(): void { panel.style.height = Math.min(kh, 104 + uzama) + 'px'; etek.style.transform = `translateY(${uzama}px)`; kirli = true; }
  async function orul(): Promise<void> { // önce fazla iner, sonra geri yaylanır
    const a = uzama, b = a + ORGU; efekt('ip', 1.1, .9); await kareler(s, 330, (t) => { uzama = a + (ORGU + 35) * (1 - (1 - t) ** 2); kazakCiz(); }); await kareler(s, 420, (t) => { uzama = b + 35 * Math.cos(t * Math.PI * 2.5) * (1 - t) ** 1.6; kazakCiz(); }); uzama = b; kazakCiz();
  }
  const ipSon = (i: number): Ip => { const p = ana[i], u = i > DIZ ? (i - DIZ) / (ana.length - 1 - DIZ) : 0; return u ? { x: p.x, y: p.y + uzama * yumusak(u) } : p; };

  /** İpin o anki yolu, katlarına ayrılmış. */
  function ipCiz(): void {
    const A: Ip[][] = [], B: Ip[][] = [], C: Ip[][] = []; if (adim >= 3) { for (const k of katlar) k.ciz([]); return; }
    const devam = (i: number): void => { const l = ana.slice(i).map((_, j) => ipSon(i + j)), k = l.findIndex((p) => p.x > 2010); if (adim < 1) { const m = l.findIndex((p) => p.x > 860 + kayma[0]); A.push(l.slice(0, m + 1)); B.push(l.slice(m, k + 1)); } else B.push(l.slice(0, k + 1)); C.push(l.slice(Math.max(0, k))); };
    if (adim < 0) { const n = 60; const l = ana.map((_, i) => { const p = ipSon(i), u = Math.max(0, 1 - i / n) ** 2; return u ? { x: p.x + cekis[0] * u, y: p.y + cekis[1] * u } : p; }), m = l.findIndex((p) => p.x > 860), k = l.findIndex((p) => p.x > 2010); A.push(l.slice(0, m + 1)); B.push(l.slice(m, k + 1)); C.push(l.slice(k)); }
    else if (gecis === 'yanlis') { // gergin: eşyanın solundan dolanıp arkasından (sandalyede bacakların arasından) çıkar
      const d = kayma[adim], [on1, orta1]: Nokta[][] = adim === 0 ? [[[468 + d, 1290]], [[540 + d, 1240], [700 + d, 1232], [866 + d, 1214]]] : adim === 1 ? [[[1040 + d, 1392]], [[1052 + d, 1300], [1130 + d, 1205], [1230 + d, 1160], [1312 + d, 1168]]] : [[[1572 + d, 1310]], [[1640 + d, 1352], [1800 + d, 1352]]];
      const ust: Nokta[] = adim === 1 ? [[1339 + d, 1240], [1346 + d, 1340], [1378 + d * .9, 1418]] : [], once: Nokta[] = [[bx, by], ...on1, ...orta1, ...ust], i = sira(once[once.length - 1][0] + (adim === 1 ? 130 : 150)), bag2: Nokta[] = [0, 9, 18].map((k) => { const p = ipSon(Math.min(ana.length - 1, i + k)); return [p.x, p.y]; });
      // Tek parça yumuşak çizgi; yalnız önünde ve arkasında kalan bölümleri ayrı katlara gider.
      const l = egri([...once, ...bag2]), yakin = (p: Nokta, b: number): number => { let e = b, m = 1e9; for (let k = b; k < l.length; k++) { const u = Math.hypot(l[k].x - p[0], l[k].y - p[1]); if (u < m) { m = u; e = k; } } return e; }, a1 = yakin(on1[0], 0), a2 = yakin(orta1[orta1.length - 1], a1), a3 = yakin(bag2[0], a2);
      C.push(l.slice(0, a1 + 1)); if (adim === 2) B.push(l.slice(a1, a3 + 1)); else { A.push(l.slice(a1, a2 + 1)); B.push(l.slice(a2, a3 + 1)); } const v = ana.slice(i).map((_, j) => ipSon(i + j)), k = v.findIndex((p) => p.x > 2010); if (k > 0) B.push(v.slice(0, k + 1)); C.push(v.slice(Math.max(0, k)));
    } else {
      const i = Math.round(bag), j = ipSon(i), j2 = ipSon(Math.min(ana.length - 1, i + 10)), uz = Math.hypot(j.x - bx, j.y - by), bol = sinirla(1 - uz / 420, 0, 1), l = egri([[bx, by], [(bx + j.x) / 2, (by + j.y) / 2 + 60 * bol], [j.x, j.y], [j2.x, j2.y]]), y = l.findIndex((p) => Math.hypot(p.x - j.x, p.y - j.y) < ADIM), ilk = l.slice(0, y < 0 ? undefined : y + 1);
      if (adim === 0) { A.push(ilk); devam(i); } else if (adim === 1 && gecis !== 'dogru' && i < SIRT) { A.push(ilk, ana.slice(i, SIRT + 1)); devam(SIRT); } else { (bx > 2010 ? C : B).push(ilk); devam(i); }
    }
    katA.ciz(A); katB.ciz(B); katC.ciz(C);
  }
  const kat = (z: number): void => { yumak.style.zIndex = String(z); };
  /** Her karede: yumak parmağı izler, eşya ipe uyar, Kino'nun başı oynar. */
  let onceki = 0;
  function dongu(n: number): void {
    if (!s.yasiyor) return; const dt = Math.min(50, n - (onceki || n)); onceki = n;
    const i = Math.floor((n - basBas) / KARE); bas.poz(yumuk ? 'utanir3' : basAd + (basTek ? Math.min(basSay - 1, Math.max(0, i)) : Math.max(0, i) % basSay)); if (ikili && kucakta) ikili.poz('son-pamuk' + Math.max(0, i) % 10); if (uykuSay > 1) pamuk.poz('pamuk-uyur' + Math.floor(n / 150) % uykuSay);
    if (adim >= 0 && adim < 3) {
      const g = ENGEL[adim]; if (parmak >= 0 && !mesgul) git(tx, ty, 1 - Math.exp(-dt / 45)); else if (!mesgul) git(...g.ev, 1 - Math.exp(-dt / 110));
      const h = gecis === 'yanlis' ? sinirla((bx - g.sol - 10) * .62, 0, g.cok) : 0; if (gecis === 'yanlis' && !cekildi && h > 55) { cekildi = true; yanlis[adim]++; sonCekilen = ESYALAR[adim]; efekt(adim === 0 ? 'surt' : adim === 1 ? 'horul' : 'tangir', 1, .9); yaz(); }
      // Eşya ipi yaylı izler, sağındakine değerse onu da iter.
      hiz[adim] += (h - kayma[adim]) * dt * .0011 - hiz[adim] * dt * .017; kayma[adim] += hiz[adim] * dt * .09; if (Math.abs(h - kayma[adim]) < .4 && Math.abs(hiz[adim]) < .05) { kayma[adim] = h; hiz[adim] = 0; } else kirli = true;
      for (let j = adim + 1; j < 3; j++) { const it = Math.max(0, kayma[j - 1] - ENGEL[j - 1].ara + 24); if (Math.abs(kayma[j] - it) > .1) { kayma[j] = it; kirli = true; } } if (gecis === 'yanlis' && kayma[adim] > 20 && Math.abs(hiz[adim]) > .6 && n - sesAn > 420) { sesAn = n; efekt(adim === 0 ? 'pof-yastik' : adim === 1 ? 'kayma' : 'tik', .9 + Math.random() * .2, .5); }
    }
    const [d0, d1, d2] = kayma, tak = Math.abs(Math.sin(d2 / 15)); if (!bitis) { puf.style.transform = `translateX(${d0}px) rotate(${3.2 * Math.sin(d0 / 13) * sinirla(d0 / 30, 0, 1)}deg)`; pamuk.bas(.012 * Math.sin(n / 520), -.018 * Math.sin(n / 520), 0, 0, d1); arka.style.transform = on.style.transform = `translate(${d2}px,${-26 * tak * sinirla(d2 / 20, 0, 1)}px)`; }
    if (kirli) { kirli = false; yumak.style.transform = `translate(${bx}px,${by}px) rotate(${donus}rad) scale(${br / 170})`; ipCiz(); } requestAnimationFrame(dongu);
  }
  /** Yumağı (x, y)'ye doğru götürür. Eşyanın kenarına gelince yüksekliğine bakılır: ipin geldiği yer mi, değil mi. */
  function git(x: number, y: number, k: number): void {
    const g = ENGEL[adim], r = g.r, ox = bx, oy = by; let nx = bx + (x - bx) * k, ny = by + (y - by) * k; ny = sinirla(ny, 820, 1460 - r); nx = Math.max(150, nx);
    if (!gecis && nx + r * .4 > g.sol) { if (parmak < 0) nx = g.sol - r * .4; else { gecis = (adim === 0 ? ny < 1225 : adim === 1 ? ny < 1190 : ny > 1190) ? 'dogru' : 'yanlis'; cekildi = false; if (gecis === 'dogru') efekt('hisir', 1.1, .5); yaz(); } }
    else if (gecis && nx + r * .4 < g.sol) { gecis = ''; yaz(); }
    if (gecis === 'yanlis' && adim === 1) ny += (Math.max(ny, 1378) - ny) * sinirla((nx - g.sol + r * .4) / 60, 0, 1); // yumak Pamuk'un patilerinin önünden geçer, yüzünü kapatmaz
    if (gecis === 'yanlis') nx = Math.min(nx, g.sol + 340 + 60 * (1 - Math.exp(-Math.max(0, nx - g.sol - 340) / 200)));
    if (gecis === 'dogru') { // yol onu taşır: pufun arkasına saklanır, Pamuk'un üstünden aşar, sandalyenin altından geçer
      const u = sinirla((nx - g.sol + r * .4) / 90, 0, 1); if (adim === 0) ny += (sinirla(ny, 1040, 1200) - ny) * u; else if (adim === 1) { const v = Math.min(u, sinirla((g.sag + 60 - nx) / 90, 0, 1)); ny += (Math.min(ny, 1100 - r * .2) - ny) * v; } else ny += (sinirla(ny, 1186 + r, 1400 - r) - ny) * u; if (nx > g.sag + r * .5) { bx = nx; by = ny; gecti(); return; }
    }
    kat(gecis === 'dogru' ? [160, 460, 260][adim] : 460); if (Math.abs(nx - ox) + Math.abs(ny - oy) > .3) { bx = nx; by = ny; donus += (nx - ox) / r; kirli = true; }
    const hedef = Math.max(sira(ENGEL[adim].sol + 90), sira(bx + r + 90)); if (gecis !== 'yanlis' && Math.abs(hedef - bag) > .5) { bag += (hedef - bag) * Math.min(1, k * .8); kirli = true; }
  }

  // ── adımlar ──
  /** İp koldan kurtulur, ucu yerde yumak olur. */
  async function koldan(): Promise<void> {
    mesgul = true; s.sirayla([]); s.el.querySelector('.el')?.remove(); efekt('sok', 1, .9); const c0 = cekis, a0 = kolAci; adim = 0; bag = 0; bx = DUGUM[0] + c0[0]; by = DUGUM[1] + c0[1]; yumak.style.visibility = 'visible'; kat(460); yaz();
    void kareler(s, 620, (t) => { kol.style.transform = `rotate(${a0 * Math.cos(t * Math.PI * 5) * (1 - t)}deg)`; }); dugum.style.visibility = 'hidden'; const g = ENGEL[0], x0 = bx, y0 = by, b1 = sira(g.sol + 90); efekt('hop', 1, .6);
    await kareler(s, 620, (t) => { bx = x0 + (g.ev[0] - x0) * t; by = y0 + (g.ev[1] - y0) * t * t - 90 * Math.sin(t * Math.PI); br = 30 + (g.r - 30) * t; donus -= .25; bag = b1 * yumusak(t); kirli = true; }); efekt('pof', 1.2, .6); br = g.r; bag = b1;
    await kareler(s, 260, (t) => { by = g.ev[1] - 34 * Math.sin(t * Math.PI); kirli = true; }); hazirla();
  }
  function hazirla(): void { mesgul = false; s.soru = SOZ[adim]; void de(SOZ[adim]); yaz(); s.cagir(); }
  /** Eşya geçildi: kazak örülür, yumak büyüyüp sıradakinin önüne yuvarlanır. */
  function gecti(): void {
    mesgul = true; parmak = -1; gecis = ''; efekt('hop', 1.15, .8); s.sirayla([]); const once = adim, x0 = bx, y0 = by, r0 = br; void orul(); for (const e of kinoParca) e.animate([{ translate: '0 0' }, { translate: '0 -26px' }, { translate: '0 0' }], { duration: 380, delay: 200, easing: 'ease-in-out' });
    if (once === 2) { void son(); return; } adim++; kat(460); const g = ENGEL[adim], b0 = Math.max(bag, sira(g.sol - 60)), b1 = sira(g.sol + 90); yaz();
    void kareler(s, 480, (t) => { const u = 1 - (1 - t) ** 2; bx = x0 + (g.ev[0] - x0) * u; by = y0 + (g.ev[1] - y0) * u - 60 * Math.sin(t * Math.PI); br = r0 + (g.r - r0) * u; donus += .1; bag = b0 + (b1 - b0) * u; kirli = true; }).then(hazirla);
  }
  /** Yumak Kino'ya yuvarlanır, son ilmek kazağa girer; en son sürüklenen de peşinden kazağın içine örülür. */
  async function son(): Promise<void> {
    const x0 = bx, y0 = by, r0 = br, b0 = bag, b1 = ana.length - 12; s.soru = ''; kat(460); yaz(); await kareler(s, 560, (t) => { const u = yumusak(t); bx = x0 + (2190 - x0) * u; by = y0 + (1330 - y0) * u; donus += .16; bag = Math.max(bag, b0 + (b1 - b0) * u); kirli = true; });
    const x1 = bx, y1 = by; efekt('ip', 1.3, 1); await kareler(s, 460, (t) => { bx = x1 + (2262 - x1) * yumusak(t); by = y1 + (1215 - y1) * t - 120 * Math.sin(t * Math.PI); br = r0 * (1 - .92 * t * t); donus += .3; bag = b1 + (ana.length - 2 - b1) * t; kirli = true; }); adim = 3; yumak.style.visibility = 'hidden'; kirli = true; yaz(); efekt('yapis', 1.1, .7);
    await Promise.all([Promise.race([yeni('zk-kapandi'), s.bekle(1700)]), s.bekle(700)]); if (!s.yasiyor) return; await icine(sonCekilen ?? 'pamuk'); if (!s.yasiyor) return; efekt('yasasin', 1, .7); s.tamamla(); mesgul = false; yaz();
  }
  /** Kısa sevinç: Kino gözlerini yumup hoplar, sürüklenen eşya da ona katılır. */
  async function sevinc(e: Esya): Promise<void> {
    const esya = e === 'puf' ? [puf] : e === 'pamuk' ? [pamuk.el] : [arka, on], zipla = (q: HTMLElement[], y: number, ms: number): Promise<unknown> => Promise.all(q.map((v) => v.animate([{ translate: '0 0' }, { translate: `0 -${y}px` }, { translate: '0 0' }], { duration: ms, easing: 'ease-in-out' }).finished.catch(() => {})));
    yumuk = true; efekt('hop', 1.1, .8); efekt('gul1', 1, .8); await zipla(kinoParca, 64, 430); if (!s.yasiyor) return; efekt(e === 'puf' ? 'pof-yastik' : 'tik', 1, .8); await zipla(esya, 52, 380); if (!s.yasiyor) return;
    efekt('hop', 1.25, .8); efekt('gul2', 1.05, .6); await Promise.all([zipla(kinoParca, 46, 400), zipla(esya, 46, 400)]); yumuk = false; basBas = performance.now();
  }
  async function icine(e: Esya): Promise<void> {
    const tamam = e === 'pamuk' ? !!ikili : !!karin[e] && varMi('guler0'); if (!tamam) { await sevinc(e); return; } // o eşyanın sürpriz çizimi gelene kadar: Kino ile eşya birlikte hoplar
    const el = e === 'pamuk' ? [pamuk.el] : e === 'puf' ? [puf] : [arka, on], orta = e === 'pamuk' ? 1204 : e === 'puf' ? 660 : 1753, x1 = 2260 - orta; bitis = true; el.forEach((q) => { q.style.zIndex = String(+q.style.zIndex + 60); q.style.transformOrigin = '50% 100%'; }); efekt(e === 'pamuk' ? 'kayma' : 'surt', 1.1, .8);
    await kareler(s, 760, (t) => { const u = t * t, k = 1 - .55 * sinirla((t - .7) / .3, 0, 1); el.forEach((q) => { q.style.transform = `translate(${x1 * u}px,${-40 * Math.abs(Math.sin(t * Math.PI * 3)) * t}px) scale(${k})`; }); }); el.forEach((q) => { q.style.visibility = 'hidden'; }); efekt('blup', .8, 1);
    basOynat('sasar', 8, true); void kareler(s, 1000, (t) => { panel.style.transform = etek.style.transform = ''; const v = 1 + .09 * Math.sin(t * Math.PI * 6) * (1 - t * .3); panel.style.transform = `scaleX(${v})`; etek.style.transform = `translateY(${uzama}px) scaleX(${v})`; }); await Promise.all([Promise.race([yeni('zk-surpriz'), s.bekle(2300)]), s.bekle(1050)]); if (!s.yasiyor) return;
    efekt('pof', .9, 1); basBas = performance.now(); if (ikili && e === 'pamuk') { kucakta = true; kinoParca.forEach((q) => { q.style.visibility = 'hidden'; }); ikili.poz('son-pamuk0'); } else { karin[e]!.style.visibility = 'visible'; panel.style.visibility = etek.style.visibility = 'hidden'; basOynat('guler', 10); } efekt('gul1', 1, .8);
    const q = ikili && e === 'pamuk' ? [ikili.el] : [...kinoParca, karin[e]!]; await Promise.all(q.map((v) => v.animate([{ translate: '0 0' }, { translate: '0 -60px' }, { translate: '0 0' }, { translate: '0 -22px' }, { translate: '0 0' }], { duration: 720, easing: 'ease-in-out' }).finished.catch(() => {})));
  }

  // ── parmak ──
  const nokta = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); let k0: Nokta = [0, 0];
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || !s.basladi || (e.target as HTMLElement).closest('button')) return; const [x, y] = nokta(e);
    if (x > 1950 && y > 540 && y < 1420 && (mesgul || Math.hypot(x - bx, y - by) > 170)) { efekt('gul1', 1.05, .6); for (const q of ikili && kucakta ? [ikili.el] : kinoParca) q.animate([{ translate: '0 0' }, { translate: '0 -24px' }, { translate: '0 0' }], { duration: 360, easing: 'ease-in-out' }); return; }
    if (mesgul || s.bitti) return; const kapida = adim < 0; if (Math.hypot(x - (kapida ? 390 : bx), y - (kapida ? 640 : by)) > (kapida ? 210 : 170) || !parmakYakala(e)) return; parmak = e.pointerId; s.sirayla([]); s.el.querySelector('.el')?.remove(); efekt('al'); k0 = [x, y]; hx = kapida ? 0 : bx - x; hy = kapida ? 0 : by - y; tx = x + hx; ty = y + hy;
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== parmak || mesgul) return; const [x, y] = nokta(e); s.sonIs = performance.now(); tx = x + hx; ty = y + hy; if (adim >= 0) return;
    // Kol yalnız aşağı iner; başka yöne çekilince ip gerilir, kol az oynar.
    const dx = x - k0[0], dy = y - k0[1], as = Math.max(0, dy), yan = Math.hypot(dx, Math.min(0, dy)); kolAci = -Math.min(40, as * .27) - Math.min(7, yan * .03); cekis = [dx * .16, as * .36 + Math.min(0, dy) * .1]; kolCiz(); if (as > 135 && as > Math.abs(dx) * .6) { parmak = -1; void koldan(); }
  });
  function kolCiz(): void { kol.style.transform = `rotate(${kolAci}deg)`; dugum.style.transform = `translate(${cekis[0]}px,${cekis[1]}px)`; kirli = true; }
  const kalk = (e: PointerEvent): void => {
    if (e.pointerId !== parmak) return; parmak = -1; if (mesgul) return; if (adim < 0) { const a = kolAci, c = cekis; efekt('tik', .8, .7); void kareler(s, 420, (t) => { if (adim >= 0 || parmak >= 0) return; const v = Math.cos(t * Math.PI * 4) * (1 - t); kolAci = a * v; cekis = [c[0] * v, c[1] * v]; kolCiz(); }).then(() => s.cagir()); return; }
    if (gecis === 'dogru' && bx > (ENGEL[adim].sol + ENGEL[adim].sag) / 2) { mesgul = true; const x0 = bx, y0 = by, no = adim; void kareler(s, 300, (t) => { bx = x0 + (ENGEL[no].sag + ENGEL[no].r - x0) * t; by = y0; donus += .12; kirli = true; }).then(gecti); return; } // yarıyı geçtiyse kendisi tamamlar
    if (yanlis[adim] >= 2 && gecis === 'yanlis') s.sonra(700, parlat); else s.sonra(900, () => s.cagir()); if (gecis === 'yanlis') efekt('lastik', 1, .7);
  }; birakmayiDinle(s.el, kalk);

  function parlat(): void { if (mesgul || parmak >= 0) return; for (const k of katlar) { k.el.classList.remove('parla'); void k.el.offsetWidth; k.el.classList.add('parla'); } if (!konusuyor()) void de(SOZ[adim]); s.cagir(); }
  s.cagir = () => { if (!mesgul && !s.bitti && parmak < 0) s.sirayla(adim < 0 ? [dugum] : [top]); };
  s.elYolu = () => { if (mesgul || s.bitti || parmak >= 0) return null; return adim < 0 ? [DUGUM, [DUGUM[0], DUGUM[1] + 190]] : adim === 0 ? [[320, 1190], [960, 1140]] : adim === 1 ? [[946, 1070], [1470, 1070]] : [[1468, 1330], [2030, 1330]]; };
  s.yerlesince = () => { pamuk.ciz(); bas.ciz(); ikili?.ciz(); kirli = true; };
  kazakCiz(); basBas = performance.now(); requestAnimationFrame(dongu); yaz();
  return async () => { mesgul = false; yaz(); await s.giris('zk-basla', 'zk-topla'); };
}
export const kazakSokuldu: Tanim = { ad: 'Kazak Söküldü!', klasor: 'kazak', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, yan: .5, enAz: [2620, 1060], bitisUst: true, kur };
