import { efekt } from './ses';
import { parmakYakala, birakmayiDinle, belir, golgeKoy, kitapNoktasi, Kisi, salla, Tutucu, type Nokta, type Sayfa, type Tanim, type Ucan } from './sahne';

/**
 * Sss Yılanı: yılan yalnız "sss" diye başlayanları yutar; yuttuğu şey karnında yumru olup kuyruğa gider. Başka şey gelince
 * hıçkırır, Zıpzıp'ın başına fırlatır. Doyunca kıvrılıp S olur. Sonra çocuk yılanı başından tutup S'nin yolunda yürütür.
 */
type Yem = 'sut' | 'sabun' | 'saat' | 'sogan' | 'sandalye' | 'top' | 'balik' | 'muz' | 'kek';
type Yuz = 'kapali' | 'acik' | 'hik' | 'mutlu';
const S_ILE: Yem[] = ['sut', 'sabun', 'saat', 'sogan', 'sandalye'];
const TUR: { ad: Yem; x: number; y: number }[][] = [
  [{ ad: 'top', x: 1615, y: 1180 }, { ad: 'sut', x: 1870, y: 1190 }, { ad: 'sabun', x: 1575, y: 1410 }, { ad: 'muz', x: 1875, y: 1410 }],
  [{ ad: 'saat', x: 1635, y: 1180 }, { ad: 'balik', x: 1860, y: 1180 }, { ad: 'kek', x: 1535, y: 1410 }, { ad: 'sandalye', x: 1752, y: 1420 }, { ad: 'sogan', x: 1968, y: 1405 }],
];
const YB: Record<Yem, number> = { sut: 235, sabun: 150, saat: 210, sogan: 200, sandalye: 250, top: 180, balik: 165, muz: 165, kek: 200 };
/** Gövde: N halka; 0 baş, N kuyruk ucu. */
const N = 92, R = 78, KONTUR = 9, BASX = 1235, BASY = 700, ZX = 2215, ZY = 1420, KAFA = 330;
/** S'nin yolu: üstte sağdan başlar, sola döner, ortadan geçip altta solda biter (yazılış yönü). */
const SX = 1130, SY = 930, SR = 226, SE = 1.16, S_BAS = 38, S_SON = 212;
function sYolu(): Nokta[] {
  const l: Nokta[] = []; for (let a = S_BAS; a <= 270; a += 2) l.push([SX + Math.cos(a * Math.PI / 180) * SR * SE, SY - SR - Math.sin(a * Math.PI / 180) * SR]);
  for (let a = 88; a >= S_SON - 360; a -= 2) l.push([SX + Math.cos(a * Math.PI / 180) * SR * SE, SY + SR - Math.sin(a * Math.PI / 180) * SR]); return l;
}
/** Kırık çizgiyi eşit aralıklı noktalara böler. */
function bol(l: Nokta[], n: number): Nokta[] {
  const u = [0]; for (let i = 1; i < l.length; i++) u.push(u[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const o: Nokta[] = []; let j = 0;
  for (let i = 0; i <= n; i++) { const d = u[u.length - 1] * i / n; while (j < l.length - 2 && u[j + 1] < d) j++; const t = (d - u[j]) / (u[j + 1] - u[j] || 1); o.push([l[j][0] + (l[j + 1][0] - l[j][0]) * t, l[j][1] + (l[j + 1][1] - l[j][1]) * t]); } return o;
}
/** Yumuşak eğri (Catmull-Rom). */
function egri(k: Nokta[], n: number): Nokta[] {
  const l: Nokta[] = []; for (let i = 0; i < k.length - 1; i++) { const a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)]; for (let j = 0; j < 14; j++) { const t = j / 14, f = (q: 0 | 1): number => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); l.push([f(0), f(1)]); } } l.push(k[k.length - 1]); return bol(l, n);
}
/** Çizilen halkaların yeri (0–1): kuyrukta sıklaşır, ince uç boncuk boncuk görünmez. */
const YER = [...Array.from({ length: 72 }, (_, i) => .8 * i / 72), ...Array.from({ length: 41 }, (_, i) => .8 + .2 * (1 - (1 - i / 40) ** 1.35))];
const DURUS = egri([[BASX, BASY], [1130, 850], [1050, 1060], [1150, 1235], [1010, 1350], [820, 1270], [690, 1120], [520, 1160], [440, 1330], [310, 1375]], N);
const S_YOL = sYolu();

function kur(s: Sayfa): () => Promise<void> {
  const div = (z: number, ata: HTMLElement = s.sahne): HTMLDivElement => { const e = document.createElement('div'); Object.assign(e.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', zIndex: String(z) }); ata.append(e); return e; };
  const [ow, oh] = s.olcu('ortu'), OE = 830; s.koy('ortu', 1790 - OE / 2, 1450 - OE * oh / ow, OE / ow, 5).classList.add('ortu');
  // Çevre: bulutlar, çalının önünde papatyalılar, örtünün ardında piknik sepeti.
  const cevre = (ad: string, x: number, alt: number, w: number, z: number, ayna = false): HTMLImageElement => { const [gw, gh] = s.olcu(ad), e = s.koy(ad, x - w / 2, alt - gh * w / gw, w / gw, z); if (ayna) e.style.transform = 'scaleX(-1)'; return e; };
  cevre('bulut', 1660, 320, 330, 1); cevre('bulut', 900, 262, 230, 1, true); golgeKoy(s, 2235, 648, 440, 2); cevre('cali', 2235, 660, 440, 3); golgeKoy(s, 500, 688, 380, 2); cevre('cali', 500, 700, 380, 3, true);
  [golgeKoy(s, 1690, 1000, 270, 3), cevre('sepet', 1690, 1016, 270, 4)].forEach((e) => e.classList.add('ortu'));
  // Gövde: çizilmiş halkalar tek tuvale basılır; önce hepsinin siyahı, üstüne yeşili, sonra benekler. Araları görünmez, kontur tek parça olur.
  const govde = div(320), tuval = document.createElement('canvas'), oc = Math.min(1, s.oran * Math.min(2, devicePixelRatio || 1)); tuval.width = Math.round(2720 * oc); tuval.height = Math.round(1530 * oc); Object.assign(tuval.style, { position: 'absolute', left: '0', top: '0', width: '2720px', height: '1530px', maxWidth: 'none', pointerEvents: 'none' }); 
  // Yerdeki gölgesi: aynı halkaların siyahı, biraz aşağıda, soluk.
  const alt = tuval.cloneNode() as HTMLCanvasElement, golgeKalem = alt.getContext('2d')!; alt.style.opacity = '.17'; govde.append(alt, tuval);
  const kalem = tuval.getContext('2d')!, sakli = div(0, govde); sakli.style.visibility = 'hidden'; const [kontur, dolgu, benek] = ['kontur', 'dolgu', 'benek'].map((ad) => s.resim(ad, sakli)), [bw, bh] = s.olcu('benek'), BE = 88, BB = BE * bh / bw, BEN = [9, 17, 25, 33, 41, 49, 57, 65, 73, 80];
  const kafa = div(4, govde), yuzler = {} as Record<Yuz, HTMLImageElement>; for (const y of ['kapali', 'acik', 'hik', 'mutlu'] as const) { const [w, h] = s.olcu('kafa-' + y), o = KAFA / s.olcu('kafa-kapali')[0], e = yuzler[y] = s.resim('kafa-' + y, kafa); Object.assign(e.style, { position: 'absolute', maxWidth: 'none', width: w * o + 'px', height: h * o + 'px', left: -KAFA / 2 + 'px', top: -s.olcu('kafa-kapali')[1] * o / 2 + 'px', transformOrigin: `${KAFA / 2}px ${KAFA * .5}px`, opacity: y === 'kapali' ? '1' : '0' }); }
  let simdi: Yuz = 'kapali'; const yuz = (y: Yuz): void => { if (y === simdi) return; yuzler[simdi].style.opacity = '0'; yuzler[y].style.opacity = '1'; simdi = y; yuzler[y].animate([{ transform: 'scale(1.1,.9)' }, { transform: 'scale(.96,1.05)', offset: .5 }, { transform: 'none' }], { duration: 240 }); };

  /** Karnındaki yumrular: yer 0–1 (baştan kuyruğa), güç yarıçapa oran. */
  const yumru: { yer: number; guc: number; en: number }[] = []; let yol: Nokta[] = DURUS.map((p) => [...p] as Nokta), yon = 1, dalga = 1, boyut = 1; const fark: Nokta = [22, -34];
  const kalin = (t: number): number => { const uc = Math.min(1, ((1 - t) * 3.4) ** .75 + .1), b = Math.min(1, .8 + t * 3); let k = 1; for (const y of yumru) k += y.guc * Math.exp(-(((t - y.yer) / y.en) ** 2)); return Math.max(.12, uc * b) * k * boyut; };
  function ciz(z: number): void {
    /** Gövdenin t noktası (0 baş, 1 kuyruk), yürüyüş dalgası eklenmiş. */
    const yer = (t: number): Nokta => { const q = Math.min(N - .001, t * N), i = Math.floor(q), a = yol[Math.max(0, i - 1)], b = yol[Math.min(N, i + 2)], dx = b[0] - a[0], dy = b[1] - a[1], u = Math.hypot(dx, dy) || 1, k = dalga * 9 * Math.sin(z / 420 - q * .21) * Math.min(1, q / 14), o = q - i; return [yol[i][0] + (yol[i + 1][0] - yol[i][0]) * o - dy / u * k, yol[i][1] + (yol[i + 1][1] - yol[i][1]) * o + dx / u * k]; };
    if (!kontur.naturalWidth || !dolgu.naturalWidth || !benek.naturalWidth) return;
    const p = YER.map((t) => [...yer(t), kalin(t) * R]); kalem.setTransform(oc, 0, 0, oc, 0, 0); kalem.clearRect(0, 0, 2720, 1530); golgeKalem.setTransform(oc, 0, 0, oc, 0, 0); golgeKalem.clearRect(0, 0, 2720, 1530); for (const [x, y, r] of p) golgeKalem.drawImage(kontur, x - r + 14, y - r * .8 + 34, 2 * r, 2 * r * .92);
    for (const [x, y, r] of p) { const q = r + KONTUR; kalem.drawImage(kontur, x - q, y - q, 2 * q, 2 * q); } for (const [x, y, r] of p) kalem.drawImage(dolgu, x - r, y - r, 2 * r, 2 * r);
    for (const i of BEN) { const a = yer((i - 1) / N), b = yer((i + 1) / N), [x, y] = yer(i / N), o = oc * Math.min(1.35, kalin(i / N)), c = Math.atan2(b[1] - a[1], b[0] - a[0]); kalem.setTransform(o * Math.cos(c), o * Math.sin(c), -o * Math.sin(c), o * Math.cos(c), x * oc, y * oc); kalem.drawImage(benek, -BE / 2, -BB / 2, BE, BB); }
    const p0 = yer(0); kafa.style.transform = `translate(${(p0[0] + fark[0] * yon).toFixed(1)}px,${(p0[1] + fark[1] + dalga * 5 * Math.sin(z / 520)).toFixed(1)}px) scaleX(${yon})`;
  }
  let son = 0; const don = (z: number): void => { if (!s.yasiyor) return; if (z - son > 30) { son = z; ciz(z); } requestAnimationFrame(don); };
  /** Her karede iş yapar, süre bitince çözülür. */
  const sur = (ms: number, is: (t: number) => void): Promise<void> => new Promise((bitti) => { const t0 = performance.now(), k = (): void => { if (!s.yasiyor) return; const t = Math.min(1, (performance.now() - t0) / ms); is(t); if (t < 1) requestAnimationFrame(k); else bitti(); }; k(); });
  const yumusak = (t: number): number => t * t * (3 - 2 * t);
  async function gec(hedef: Nokta[], ms: number): Promise<void> { const a = yol.map((p) => [...p] as Nokta); await sur(ms, (t) => { const k = yumusak(t); yol = a.map((p, i) => [p[0] + (hedef[i][0] - p[0]) * k, p[1] + (hedef[i][1] - p[1]) * k]); }); }

  const zip = new Kisi(s, 'zipzip', ['sunar', 'sasar', 'guler', 'sevinir'], 1); zip.poz('sunar'); zip.koy(ZX, ZY, 350); zip.golgeli(330);
  let n = 0, mesgul = true, yanlis = 0, yenen = 0, yemler: { ad: Yem; x: number; y: number; h: number; w: number; el: HTMLImageElement; alt: HTMLImageElement; kul: boolean }[] = [];
  function sofra(): void {
    yemler.forEach((q) => { q.el.remove(); q.alt.remove(); }); yemler = TUR[n].map((q, i) => { const h = YB[q.ad], o = h / s.olcu(q.ad)[1], w = s.olcu(q.ad)[0] * o, el = s.koy(q.ad, q.x - w / 2, q.y - h, o, 330 + Math.round(q.y / 100)); el.classList.add('yem', 'masada'); const alt = golgeKoy(s, q.x, q.y - 8, w * .92, 325); belir(alt, 280, i * 90); el.dataset.ad = q.ad; belir(el, 280, i * 90); s.sonra(i * 90, () => efekt('birak', 1.1 + i * .1)); return { ...q, y: q.y - h / 2, h, w, el, alt, kul: false }; }); s.sahne.dataset.tur = String(n + 1);
  }
  const agiz = (): Nokta => [BASX + 95, BASY - 10];
  async function yut(i: number, u: Ucan): Promise<void> {
    mesgul = true; const q = yemler[i]; q.kul = true; yanlis = 0; yuz('acik'); await u.git(...agiz(), .3, 170); u.kaldir(); q.el.style.visibility = q.alt.style.visibility = 'hidden'; efekt('ham'); yuz('kapali');
    const y = { yer: .02, guc: .95, en: .045 }; yumru.push(y); yenen++; const son = .2 + yenen * .125; s.sonra(200, () => efekt('kayma', .7)); void s.anlat('yi-ye-' + q.ad); zip.yere('guler', false);
    await sur(1250, (t) => { y.yer = .02 + (son - .02) * yumusak(t); y.guc = .95 + .18 * Math.sin(t * 22) * (1 - t); }); efekt('boing', .8); void sur(420, (t) => { y.guc = .95 - .5 * t + .2 * Math.sin(t * 14) * (1 - t); y.en = .045 + .012 * t; }); zip.poz('sunar');
    if (yemler.some((e) => !e.kul && S_ILE.includes(e.ad))) { mesgul = false; s.cagir(); return; }
    await s.bekle(350); if (n + 1 < TUR.length) { n++; yuz('mutlu'); efekt('gegir', 1.3); yemler.forEach((e) => e.alt.remove()); yemler.forEach((e) => void e.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })); await Promise.all([Promise.race([s.anlat('yi-daha'), s.bekle(2200)]), s.bekle(700)]); yuz('kapali'); sofra(); mesgul = false; s.cagir(); return; }
    await doydu();
  }
  async function hik(i: number, u: Ucan): Promise<void> {
    mesgul = true; yanlis++; const q = yemler[i]; yuz('acik'); await u.git(...agiz(), .55, 150); u.kaldir(); q.el.style.visibility = q.alt.style.visibility = 'hidden'; yuz('hik'); const y = { yer: .03, guc: .5, en: .04 }; yumru.push(y);
    for (let k = 0; k < 2; k++) { efekt('tukur', 1.3 + k * .15); await sur(260, (t) => { y.guc = .35 + .7 * Math.sin(t * Math.PI); }); } yumru.splice(yumru.indexOf(y), 1); yuz('acik'); efekt('gegir', 1.6); // hık! diye fırlatır
    const e = s.resim(q.ad, s.sahne), [bx, by] = agiz(), kafaY = ZY - 640; Object.assign(e.style, { left: -q.w / 2 + 'px', top: -q.h / 2 + 'px', width: q.w + 'px', height: q.h + 'px', maxWidth: 'none', zIndex: '900' });
    const ucus = async (a: Nokta, b: Nokta, yuk: number, ms: number, o: number, aci: number): Promise<void> => { const k: Keyframe[] = []; for (let j = 0; j <= 16; j++) { const t = j / 16; k.push({ transform: `translate(${a[0] + (b[0] - a[0]) * t}px,${a[1] + (b[1] - a[1]) * t - yuk * 4 * t * (1 - t)}px) rotate(${aci * t}deg) scale(${o + (1 - o) * Math.min(1, t * 2)})` }); } await s.biter(e.animate(k, { duration: ms, fill: 'forwards' })); };
    await ucus([bx, by], [ZX, kafaY], 190, 560, .5, 400); zip.yere('sasar', false); efekt('gum', 1.7); yuz('kapali'); s.sonra(240, () => efekt('gul2')); await ucus([ZX, kafaY], [q.x, q.y], 170, 460, 1, -360); e.remove(); q.el.style.visibility = q.alt.style.visibility = 'visible'; void salla(q.el, 8, 320); efekt('birak');
    await Promise.all([Promise.race([s.anlat('yi-hik'), s.bekle(2200)]), s.bekle(600)]); zip.poz('sunar'); mesgul = false; s.cagir();
    if (yanlis >= 2) { const d = yemler.find((k) => !k.kul && S_ILE.includes(k.ad))!; d.el.classList.add('ipucu'); s.sonra(2050, () => d.el.classList.remove('ipucu')); void s.anlat('yi-ad-' + d.ad); if (yanlis >= 3) void s.elGoster(s.ekranda(d.x, d.y), s.ekranda(...agiz())); }
  }
  const S_GOVDE = bol(S_YOL, N).reverse();
  async function doydu(): Promise<void> {
    mesgul = true; s.sahne.dataset.tur = 's'; yuz('mutlu'); efekt('gegir', .8); yemler.forEach((e) => { e.alt.remove(); void s.biter(e.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' })).then(() => e.el.remove()); }); yemler = []; await s.bekle(420);
    efekt('kayma', .8); const soz = s.anlat('yi-doydu'); s.sahne.querySelectorAll('.ortu').forEach((e) => void s.biter(e.animate([{ opacity: 0 }], { duration: 400, fill: 'forwards' }))); zip.yere('sevinir', false); s.sonra(450, () => { yon = -1; }); await gec(S_GOVDE, 1100); efekt('boing', .9); await dalgalan(); await soz; await cizAc();
  }
  /** Baştan kuyruğa bir şişlik geçer. */
  async function dalgalan(): Promise<void> { const y = { yer: 0, guc: .3, en: .07 }; yumru.push(y); await sur(800, (t) => { y.yer = t; }); yumru.splice(yumru.indexOf(y), 1); }

  // ── S'yi çiz: baş parmağı izler, gövde arkasından gelir ──
  // Yılan soldan çıkar, sağdan S'nin başına gelir.
  const [bx, by] = S_YOL[0], GIRIS = egri([[bx + 1960, by + 150], [bx + 1300, by + 190], [bx + 700, by + 230], [bx + 260, by + 210], [bx + 96, by + 108], [bx, by]], 120), [cx, cy] = S_YOL[S_YOL.length - 1], CIKIS = egri([[cx, cy], [cx - 120, cy - 60], [cx - 330, cy + 20], [cx - 600, cy - 60], [cx - 1500, cy - 40]], 80), TAM = [...GIRIS.slice(0, -1), ...S_YOL, ...CIKIS.slice(1)];
  const uz = [0]; for (let i = 1; i < TAM.length; i++) uz.push(uz[i - 1] + Math.hypot(TAM[i][0] - TAM[i - 1][0], TAM[i][1] - TAM[i - 1][1])); const G0 = uz[GIRIS.length - 1], S_BOY = uz[GIRIS.length + S_YOL.length - 2] - G0;
  const nokta = (d: number): Nokta => { const q = Math.max(0, Math.min(uz[uz.length - 1], d)); let a = 0, b = uz.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (uz[m] <= q) a = m; else b = m; } const t = (q - uz[a]) / (uz[b] - uz[a] || 1); return [TAM[a][0] + (TAM[b][0] - TAM[a][0]) * t, TAM[a][1] + (TAM[b][1] - TAM[a][1]) * t]; };
  let pay = 0, hedef = 0, ceken = -1, ciziyor = false, taslar: { d: number; el: HTMLImageElement; var: boolean }[] = [];
  const uzat = (): void => { const bas = G0 + pay * S_BOY; yol = Array.from({ length: N + 1 }, (_, i) => nokta(bas - S_BOY * i / N)); const a = nokta(bas - 12), b = nokta(bas + 12); if (Math.abs(b[0] - a[0]) > 5) yon = b[0] > a[0] ? 1 : -1; };
  async function cizAc(): Promise<void> {
    efekt('kayma', .7); await sur(1500, (t) => { pay = 1 + 1.75 * t ** 1.6; uzat(); }); for (const y of yumru) y.guc = .28; yuz('kapali');
    const [tw, th] = s.olcu('cakil'), TE = 74, say = 19; taslar = Array.from({ length: say }, (_, i) => { const d = (i + .6) / say, [x, y] = nokta(G0 + d * S_BOY), el = s.resim('cakil', s.sahne); Object.assign(el.style, { left: x - TE / 2 + 'px', top: y - TE * th / tw / 2 + 'px', width: TE + 'px', maxWidth: 'none', zIndex: '100' }); belir(el, 240, i * 45); s.sonra(i * 45, () => { if (i % 2 === 0) efekt('birak', 1.2 + i * .03); }); return { d, el, var: true }; });
    zip.yere('sunar'); await s.bekle(700); efekt('kayma', .8); const uzak = G0 / S_BOY; await sur(1000, (t) => { pay = -uzak * (1 - t) ** 1.7; uzat(); }); pay = 0; ciziyor = true; hedef = 0; requestAnimationFrame(ilerle); mesgul = false; s.sahne.dataset.tur = 'ciz'; s.cagir(); const l = [.0, .22].map((d) => s.ekranda(...nokta(G0 + d * S_BOY))); void s.elGoster(l[0], l[1]); await s.anlat('yi-ciz', true);
  }
  function ilerle(): void {
    if (!ciziyor || !s.yasiyor) return; if (Math.abs(hedef - pay) > .0008) { pay += (hedef - pay) * .35; uzat(); taslar.forEach((q, i) => { if (q.var && q.d < pay + .015) { q.var = false; efekt('tik', 1 + i * .045); void s.biter(q.el.animate([{ scale: '1' }, { scale: '1.4', opacity: 1 }, { scale: '0', opacity: 0 }], { duration: 220, fill: 'forwards' })).then(() => q.el.remove()); } }); if (pay > .985) { void sOldu(); return; } } requestAnimationFrame(ilerle);
  }
  async function sOldu(): Promise<void> {
    ciziyor = false; ceken = -1; s.bitti = true; s.sahne.dataset.tur = 'son'; const p0 = pay; await sur(160, (t) => { pay = p0 + (1 - p0) * t; uzat(); }); taslar.forEach((q) => { if (q.var) q.el.remove(); }); yuz('mutlu'); efekt('yasasin'); const soz = s.anlat('yi-bitti'); zip.poz('sevinir'); void zip.git([1705, 1232], 620, 1050).then(() => zip.zipla(90, 'sevinir')); // S'nin yanına zıplar, bitiş düğmelerinin önünden çekilir
    s.sonra(300, () => efekt('gul1', 1.2)); await dalgalan(); await sur(420, (t) => { boyut = 1 + .1 * Math.sin(t * Math.PI); }); boyut = 1; s.tamamla(); await soz;
  }
  const kafada = (x: number, y: number): boolean => Math.hypot(x - yol[0][0] - fark[0] * yon, y - yol[0][1] - fark[1]) < 235;
  s.el.addEventListener('pointerdown', (e) => {
    if (!ciziyor || mesgul || ceken !== -1 || !e.isPrimary || s.bitti || (e.target as HTMLElement).closest('button')) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
    if (kafada(x, y)) { if (!parmakYakala(e)) return; ceken = e.pointerId; s.el.querySelector('.el')?.remove(); efekt('al'); yuz('mutlu'); } else { efekt('al', .8); s.cagir(); }
  });
  s.el.addEventListener('pointermove', (e) => {
    if (e.pointerId !== ceken) return; const [x, y] = s.sahnede(...kitapNoktasi(e.clientX, e.clientY)); let en = 1e9, d = hedef; // parmağa en yakın nokta, yalnız biraz ileriye kadar aranır
    for (let q = hedef; q <= Math.min(1, hedef + .16); q += .006) { const [a, b] = nokta(G0 + q * S_BOY), u = Math.hypot(a - x, b - y); if (u < en) { en = u; d = q; } } if (en < 230) { hedef = d > .97 ? 1 : d; if (simdi === 'hik') yuz('mutlu'); } else if (en > 330) yuz('hik');
  });
  const birak = (e: PointerEvent): void => { if (e.pointerId !== ceken) return; ceken = -1; s.sonIs = performance.now(); if (!s.bitti) yuz('kapali'); }; birakmayiDinle(s.el, birak);

  const tutucu: Tutucu = new Tutucu(s, {
    bul: (_, x, y) => { if (mesgul || ciziyor) return null; const l = yemler.map((q, i): [number, number] => [q.kul ? 1e9 : Math.hypot(Math.max(0, Math.abs(x - q.x) - q.w / 2), Math.max(0, Math.abs(y - q.y) - q.h / 2)), i]).sort((a, b) => a[0] - b[0])[0]; return l && l[0] < 40 ? String(l[1]) : null; },
    cizim: (i) => ({ ad: yemler[+i].ad, en: yemler[+i].w * s.oran * 1.08, kaynak: yemler[+i].el }),
    tut: (i) => { void s.anlat('yi-ad-' + yemler[+i].ad); },
    ust: (i, x, y) => { if (!mesgul && i) yuz(Math.hypot(x - BASX, y - BASY) < 480 ? 'acik' : 'kapali'); else if (!mesgul && simdi === 'acik') yuz('kapali'); },
    birak: (i, x, y, u) => { if (mesgul || Math.hypot(x - BASX, y - BASY) > 400) { void u.don(); return; } if (S_ILE.includes(yemler[+i].ad)) void yut(+i, u); else void hik(+i, u); },
    bos: (_, x, y) => { if (mesgul || ciziyor) return; if (kafada(x, y)) { yuz('mutlu'); void s.anlat('yi-sss'); s.sonra(900, () => { if (simdi === 'mutlu' && !mesgul) yuz('kapali'); }); } else if (Math.abs(x - ZX) < 180 && y > ZY - 660) { efekt('gul1'); void zip.zipla(60); } else { efekt('al'); s.cagir(); } },
  });
  s.cagir = () => { if (mesgul || tutucu.tutulan) return; if (ciziyor) { if (ceken === -1) s.sirayla([kafa]); } else s.sirayla(yemler.filter((q) => !q.kul).map((q) => q.el)); };
  sofra(); ciz(0); void Promise.all([kontur, dolgu, benek].map((r) => r.decode().catch(() => {}))).then(() => ciz(0));
  return async () => { requestAnimationFrame(don); yuz('mutlu'); const soz = s.anlat('yi-basla'); s.sonra(900, () => { if (!yenen && simdi === 'mutlu') yuz('kapali'); }); mesgul = false; s.sonra(700, () => s.cagir()); await soz; if (!yenen && !mesgul && !tutucu.tutulan) await s.anlat('yi-1', true); else s.soru = 'yi-1'; };
}
export const yilan: Tanim = { ad: 'Sss Yılanı', klasor: 'yilan', fon: 'fon', W: 2720, H: 1530, kart: 0, ust: .8, kur };
