/** Kâse: dökme ve karıştırma klipleri, seçilen boyaların rengiyle. Karıştırmada çizgiler sabit, boya klipten, kaşık ayrı parça. */
import { Paket, bilgi } from './paket';
import { ara, bekle, gorsel, herKare, resim, sahne, tazelenince, tuval, type Nokta } from './sahne';
import { efekt, efektDur } from './ses';

export type Rgb = readonly [number, number, number];
export const rgb = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as unknown as Rgb;
export const karma = (a: Rgb, b: Rgb, p: number) => a.map((v, i) => Math.round(v + (b[i] - v) * p)) as unknown as Rgb;
export const css = (r: Rgb) => `rgb(${r.join()})`;

/** Düz renk yerine geçen boya: canlının kendi tuvali ölçüsünde renkler, hangi kanalları doldurduğu, o kanalların ilk karedeki yeri. `sabit`: bu karede gövde yerindedir, yalnız göz kapanır; kapağın boyası gövdedeki boyayı kaydırmaz. */
export interface Doku { w: number; h: number; renk: Uint32Array; acik: boolean[]; yer?: Yer[]; sabit?: boolean }
/** Bir kanalın ortası ve yayılışı. */
type Yer = readonly [number, number, number, number];
/** Kanalların karedeki yeri, seyrek noktalardan. */
function yerleri(p: Uint32Array, w: number, h: number): Yer[] {
  const t = [0, 1, 2].map(() => [0, 0, 0, 0, 0]); for (let y = 1; y < h; y += 3) for (let x = 1; x < w; x += 3) { const v = p[y * w + x]; const k = v === 0xff0000ff ? 0 : v === 0xff00ff00 ? 1 : v === 0xffff0000 ? 2 : -1; if (k < 0) continue; const m = t[k], a = x / w, b = y / h; m[0]++; m[1] += a; m[2] += b; m[3] += a * a; m[4] += b * b; }
  return t.map(([n, a, b, c, d]) => (n ? [a / n, b / n, Math.sqrt(Math.max(1e-6, c / n - (a / n) ** 2)), Math.sqrt(Math.max(1e-6, d / n - (b / n) ** 2))] : [0.5, 0.5, 1, 1]));
}
/** Karedeki her sütun ve satırın dokudaki karşılığı: parça kayınca, büyüyüp küçülünce boyası da onunla gider. */
function eslem(d: Doku, p: Uint32Array, w: number, h: number) {
  const s = (d.sabit && d.yer) || yerleri(p, w, h); d.yer ??= s; return d.acik.map((v, k) => {
    if (!v) return; const [ax, ay, au, av] = s[k], [bx, by, bu, bv] = d.yer![k], sx = Math.max(0.5, Math.min(2, bu / au)), sy = Math.max(0.5, Math.min(2, bv / av)), en = (n: number, u: number) => Math.max(0, Math.min(u - 1, Math.round(n)));
    return { x: Int32Array.from({ length: w }, (_, i) => en((bx + (i / w - ax) * sx) * d.w, d.w)), y: Int32Array.from({ length: h }, (_, i) => en((by + (i / h - ay) * sy) * d.h, d.h) * d.w) };
  });
}
/** Ağırlık karesini (R·A + G·B + B·C) üç boyayla renklendirip üstüne varsa sabit çizgi katmanını koyar. */
export function renklendir(ctx: CanvasRenderingContext2D, v: ImageBitmap[], [A, B, C]: readonly Rgb[], w = v[0].width, h = v[0].height, kalin = 0, doku?: Doku) {
  ctx.clearRect(0, 0, w, h); ctx.drawImage(v[0], 0, 0, w, h);
  const g = ctx.getImageData(0, 0, w, h), d = g.data;
  if (doku?.acik.some(Boolean)) return dokulu(ctx, g, v, [A, B, C], doku, kalin);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i], y = d[i + 1], b = d[i + 2], t = r + y + b || 1;
    d[i] = (r * A[0] + y * B[0] + b * C[0]) / t;
    d[i + 1] = (r * A[1] + y * B[1] + b * C[1]) / t;
    d[i + 2] = (r * A[2] + y * B[2] + b * C[2]) / t;
  }
  ctx.putImageData(g, 0, 0); if (v[1]) kalinCiz(ctx, v[1], kalin, w, h);
}
/** Aynısı, açık kanalları çocuğun boyasıyla. */
function dokulu(ctx: CanvasRenderingContext2D, g: ImageData, v: ImageBitmap[], renk: readonly Rgb[], doku: Doku, kalin: number) {
  const { width: w, height: h, data: d } = g, p = new Uint32Array(d.buffer), e = eslem(doku, p, w, h), t = doku.renk, duz = renk.map((r) => (0xff000000 | (r[2] << 16) | (r[1] << 8) | r[0]) >>> 0);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const q = p[i]; if (!q) continue; const tek = q === 0xff0000ff ? 0 : q === 0xff00ff00 ? 1 : q === 0xffff0000 ? 2 : -1, al = (k: number) => { const m = e[k]; return m ? t[m.y[y] + m.x[x]] : duz[k]; };
    if (tek >= 0) { p[i] = al(tek); continue; } const a = q & 255, b = (q >> 8) & 255, c = (q >> 16) & 255, top = a + b + c || 1, A = al(0), B = al(1), C = al(2); let r = q & 0xff000000; for (const s of [0, 8, 16]) r |= Math.round((((A >> s) & 255) * a + ((B >> s) & 255) * b + ((C >> s) & 255) * c) / top) << s; p[i] = r >>> 0;
  }
  ctx.putImageData(g, 0, 0); if (v[1]) kalinCiz(ctx, v[1], kalin, w, h);
}
/** Çizgi katmanını her yandan `kalin` piksel kalınlaştırarak koyar: küçülen dostun konturu yanındakiler kadar kalın kalır. */
export function kalinCiz(g: CanvasRenderingContext2D, i: CanvasImageSource, kalin: number, w: number, h: number) {
  if (kalin > 0.15) for (const [x, y] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75], [0, -1], [0, 1], [-1, 0], [1, 0]]) g.drawImage(i, x * kalin, y * kalin, w, h);
  g.drawImage(i, 0, 0, w, h);
}
/** Ekrandaki `olcek` ölçeğinde `kontur` kalınlığındaki çizginin her yanına eklenecek pay, çizimin kendi pikselinde. */
export const kalinlik = (kontur: number, olcek: number, hedef = KONTUR) => (olcek > 0 ? Math.max(0, (hedef - kontur * olcek) / 2 / olcek) : 0);
const KONTUR = 4.6;

// Karıştırma klibinde kaşığın kâsedeki açısı (kare → derece): kaşık çocuğun parmağıyla aynı yerde döner.
const ACI: readonly (readonly [number, number])[] = [[5, 90], [23, 180], [37, 270], [47, 360], [58, 450], [68, 540], [75, 630], [83, 720], [91, 810], [99, 900], [104, 990], [110, 1080], [115, 1170], [120, 1260], [125, 1350], [133, 1440]];
export const ACI_BAS = 90, ACI_SON = 1440;
/** Açıya düşen klip karesi (ara değerli: kaşık kareler arasında da akar). */
export function aciKaresi(a: number) {
  let i = 1; while (i < ACI.length - 1 && a > ACI[i][1]) i++;
  const [k0, a0] = ACI[i - 1], [k1, a1] = ACI[i];
  return (k0 + (k1 - k0) * Math.max(0, Math.min(1, (a - a0) / (a1 - a0))) - 1) / 2;
}

const { yol: YOL, dalga: DALGA, w: KW, h: KH } = bilgi.kasik;
/** Kaşık çiziminin klibin `f` karesindeki duruşu ve suya girdiği yer (sahne). */
export function kasikDurusu(f: number) {
  const i = Math.max(0, Math.min(YOL.length - 1, Math.floor(f))), j = Math.min(YOL.length - 1, i + 1), p = Math.max(0, Math.min(1, f - i));
  const [x, y, a, sx, sy] = YOL[i].map((v, n) => ara(v, YOL[j][n], p));
  return { x, y, a, su: { x: sx, y: sy } as Nokta };
}
/** Kaşık bu kadar kalkınca boyadan ve ön kenardan tamamen çıkmıştır. */
export const KALKIK = 176;
export const KASIK_BOY = KH;

const X = 453, Y = 342, UST = 220, W = 859, H = 635;
/** Kliplerdeki kâse: tabanının ortası, ağzının yarı eni, boyu. */
export const KASE = { x: 959.5, y: 959, w: 636, h: 401 };
/** Bütün kâseler aynı klipleri kullanır; bir anda yalnız biri oynar. */
export const klipler = { dok1: new Paket('kase-dok1'), dok2: new Paket('kase-dok2'), kar: new Paket('kase-karistir', 14) };
export interface KaseYeri { x: number; y: number; o: number }
/** Yüklenememiş resim çizilmez: tarayıcı orada hata verir, oyun durur. */
const koyCiz = (g: CanvasRenderingContext2D, i: HTMLImageElement, x: number, y: number, w: number, h: number) => { if (i.naturalWidth) g.drawImage(i, x, y, w, h); };
const yukle = (ad: string) => { const i = new Image(); i.src = resim[ad]; return i; };
export class Kase {
  readonly el = document.createElement('div');
  private readonly golge = gorsel('golge', 467, 5);
  private readonly ctx: CanvasRenderingContext2D;
  private readonly is = tuval(W, H, true)[1];
  private readonly ks = tuval(W, H + UST);
  private readonly parca = { cizgi: yukle('kase-cizgi'), on: yukle('kase-on'), kasik: yukle('kasik-arka'), hat: yukle('hat-kasik-arka'), dalga: yukle('kasik-dalga'), su: yukle('kasik-su') };
  /** Karıştırılacak iki boya ve çıkacak renk. */
  siradaki?: readonly [Rgb, Rgb, Rgb];
  renk: Rgb[] = [[255, 255, 255], [255, 255, 255], [255, 255, 255]];
  /** Durduğu yer (tabanının ortası, ölçek) ve sallanırken kayması. */
  yer: KaseYeri = { x: KASE.x, y: KASE.y, o: 1 };
  kayma = { x: 0, y: 0, a: 0, b: 1 };
  /** Kâsedeki kaşık: ne kadar kalkık ve dokunma hattının görünürlüğü. */
  kasik = { var: false, kalkik: 0, hat: 0 };
  private son = '';
  private sonCizim?: () => boolean;
  constructor(yer: KaseYeri) {
    const [c, g] = tuval(W, H + UST), h = new Image(); this.ctx = g; h.src = resim['hat-kase']; h.alt = ''; h.className = 'hat';
    Object.assign(h.style, { left: 642 - X - 26 + 'px', top: 559 - Y + UST - 26 + 'px', width: KASE.w + 52 + 'px', height: KASE.h + 52 + 'px' });
    this.el.className = 'parca sessiz'; Object.assign(this.el.style, { width: W + 'px', height: H + UST + 'px', zIndex: '7', transformOrigin: `${KASE.x - X}px ${KASE.y - Y + UST}px` });
    this.el.append(h, c); sahne.append(this.el); this.yerles(yer);
    tazelenince(() => { this.son = ''; const kes = herKare(() => { if (!this.sonCizim || this.sonCizim()) kes(); }); }); // kare yeniden çözülünce çizilir
  }
  /** Duran boyanın rengi yerinde değişir. */
  renkle(r: Rgb[]) { this.renk = r; this.sonCizim?.(); }
  /** Kâseye hangi boyadan kaç damla döküldü: camın önünde sırayla durur, kâseyle birlikte sallanır. */
  private readonly tarif: HTMLElement[] = [];
  damlalar(l: readonly HTMLElement[], y: number) { this.tarif.splice(0).forEach((e) => e.remove()); this.tarif.push(...l); l.forEach((e, i) => { Object.assign(e.style, { left: KASE.x - X + (i - (l.length - 1) / 2) * 96 - 37 + 'px', top: y - Y + UST + 'px', width: '74px', height: '98px' }); this.el.append(e); }); }
  hazir() { return Promise.all(Object.values(this.parca).map(async (i) => { for (let k = 0; k < 4; k++) try { return await i.decode(); } catch { await bekle(400); const u = i.src; i.src = ''; i.src = u; } })); }
  yerles(yer: KaseYeri) { this.yer = { ...yer }; this.koy(0, 0); }
  /** Yerinden kayması: iner kalkar, sallanırken yana gider ve yatar, boya dökülürken büyür (`b`). Gölgesi masada kalır. */
  koy(x: number, y: number, a = 0, b = 1) {
    this.kayma = { x, y, a, b }; const { x: X0, y: Y0 } = this.yer, o = this.yer.o * b, g = o * Math.max(0, 1 - Math.abs(y) / 260);
    this.el.style.transform = `translate(${X0 + x - (KASE.x - X)}px,${Y0 + y - (KASE.y - Y + UST)}px) rotate(${a}deg) scale(${o})`;
    this.golge.style.transform = `translate(${X0 + x - 233.5}px,${Y0 - 52.5 * this.yer.o - 36.5}px) scale(${g})`;
  }
  /** Klipteki bir yer (kavanozun, kaşığın yolu) bu kâsenin durduğu yerde nereye düşer. */
  sahnede(n: Nokta, b = 1): Nokta { const { x, y } = this.yer, o = this.yer.o * b; return { x: x + (n.x - KASE.x) * o, y: y + (n.y - KASE.y) * o }; }
  /** Dokunulan nokta kâsede mi (biraz payla). */
  icinde(n: Nokta, pay = 24) { const { x, y, o } = this.yer; return Math.abs(n.x - x) < (KASE.w / 2) * o + pay && n.y > y - KASE.h * o - pay && n.y < y + pay; }
  /** `sira` verilirse kaşıkla sırayla parlar. */
  parla(v: boolean, sira = -1) { this.el.classList.toggle('parla', v); this.el.classList.toggle('sirali', v && sira >= 0); this.el.style.setProperty('--sira', String(Math.max(0, sira))); }
  private boya(p: Paket, i: number) {
    const imza = p.ad + i + this.renk.join('|'); if (imza === this.son) return true;
    const v = p.al(i); if (!v) return false;
    this.son = imza; renklendir(this.is, v, this.renk); return true;
  }
  /** Dökme klibinin karesi. `kavanozsuz`: durağan karede kâsenin üstündeki kavanoz çizilmez. */
  ciz(p: Paket, i: number, kavanozsuz = false) {
    this.sonCizim = () => this.ciz(p, i, kavanozsuz);
    if (!this.boya(p, i)) return false;
    this.ctx.clearRect(0, 0, W, H + UST); this.ctx.drawImage(this.is.canvas, 0, 0, p.w, p.h, p.x - X, p.y - Y + UST, p.w, p.h);
    if (kavanozsuz) { this.ctx.clearRect(0, 0, W, UST + 217); this.ctx.clearRect(0, 0, 230, UST + 226); }
    return true;
  }
  /** Karıştırma: `f` ara değerli kare. Kaşık ön kenarın arkasında, boyanın içinde durur. */
  karistir(f: number) {
    const p = klipler.kar, i = Math.max(0, Math.min(p.uzunluk - 1, Math.round(f))); this.sonCizim = () => this.karistir(f);
    if (!this.boya(p, i)) return false;
    const c = this.ctx, x = p.x - X, y = p.y - Y + UST; c.clearRect(0, 0, W, H + UST);
    c.drawImage(this.is.canvas, 0, 0, p.w, p.h, x, y, p.w, p.h); koyCiz(c, this.parca.cizgi, x, y, p.w, p.h);
    if (this.kasik.var) { this.kasikCiz(f); c.drawImage(this.ks[0], 0, 0); }
    koyCiz(c, this.parca.on, x, y, p.w, p.h);
    return true;
  }
  private kasikCiz(f: number) {
    const [, g] = this.ks, d = kasikDurusu(f), { kalkik, hat } = this.kasik, P = this.parca; g.clearRect(0, 0, W, H + UST);
    g.save(); g.translate(d.x - X, d.y - Y + UST - kalkik); g.rotate((d.a * Math.PI) / 180);
    if (hat > 0) { g.globalAlpha = hat; koyCiz(g, P.hat, -KW / 2 - 14, -KH / 2 - 14, KW + 28, KH + 28); g.globalAlpha = 1; }
    koyCiz(g, P.kasik, -KW / 2, -KH / 2, KW, KH); g.restore();
    // boyanın altında kalan kısım görünmez; girdiği yerde küçük dalga
    const dx = d.su.x - X + DALGA[0], dy = d.su.y - Y + UST + DALGA[1], o = Math.max(0, Math.min(1, 1.15 - kalkik / 62));
    g.globalCompositeOperation = 'destination-out'; koyCiz(g, P.su, dx, dy, DALGA[2], DALGA[3]); g.clearRect(0, dy + DALGA[3] - 1, W, H); g.globalCompositeOperation = 'source-over';
    if (o > 0) koyCiz(g, P.dalga, dx + (DALGA[2] / 2) * (1 - o), dy, DALGA[2] * o, DALGA[3]);
  }
  /** Duran kare: çözülene kadar yeniden dener. */
  private async dursun(i: number) { while (!this.ciz(klipler.dok1, i, true)) { await klipler.dok1.iste(i); await bekle(30); } }
  async bos() { this.kasik.var = false; await klipler.dok1.iste(0); await this.dursun(0); }
  /** Dolu ve tek renk, kaşıksız. */
  async dolu(r: Rgb) { const p = klipler.dok1, i = p.uzunluk - 1; await p.iste(i); this.kasik.var = false; this.renk = [r, r, r]; await this.dursun(i); }
  /** Kavanoz klibin içinde devrilip boyayı döker; `birak` karesinden sonra kavanoz klipte yoktur. */
  dok(p: Paket, renk: Rgb[], hazir: () => void, birak: { i: number; f: () => void }, hiz = 15) {
    this.renk = renk; const S = 1000 / hiz;
    return new Promise<void>((tamam) => {
      let i = 0, g = 0, basladi = false;
      const kes = herKare((_, dt) => {
        for (let k = 1; k < 8; k++) if (i + k < p.uzunluk) void p.iste(i + k);
        g += dt; if (basladi && g < S) return;
        if (!this.ciz(p, i)) { g = S; return; }
        if (!basladi) { basladi = true; hazir(); }
        g = Math.min(S * 0.6, Math.max(0, g - S));
        if (i === 10) efekt('dok');
        if (i === birak.i - 2) efektDur('dok');
        if (i === birak.i + 1) birak.f();
        if (++i >= p.uzunluk) { kes(); tamam(); }
      });
    });
  }
}
