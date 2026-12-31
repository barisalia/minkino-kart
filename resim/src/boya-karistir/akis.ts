/**
 * Boya Karıştır · Akan boya (saf mantık, sıfır DOM): salyangozun izi ve damlaların lekesi.
 * Her nokta tek bir boyadır, saydam kat yoktur: iki iz kesişince orası karışımın kendisi olur. Siyah çizgi boyadan ayrı hesaplanır, en üsttedir;
 * yalnız iki ayrı rengin sınırından geçer, bu yüzden aynı renk kendi üstünden geçince ne ton ne çizgi doğar.
 */
import { degdi, sonuc, type Boya } from './tezgah';

export interface Pencere { x: number; y: number; w: number; h: number }
/** Bir biçimin örtüsü (0–255). */
export interface Kalip { w: number; h: number; a: ArrayLike<number> }
type Rgb = readonly [number, number, number];
const SIYAH: Rgb = [12, 10, 10];
/** Süren iz: bittiğinde altındakiyle birleşir. */
const SUREN = 128;
/** Çizim noktası başına ince ızgara, kenar yumuşaklığının ağırlıkları. */
export const INCE = 2; const AGIR = [1, 3, 3, 1];
/** İki yanı aynı renk olan, bundan dar aralık (ince ızgarada) çizgi sayılmaz, kapanır. */
const KIL = 8;

/** Sürülen boya alttakiyle karışır; çamur çıkacaksa kendi rengi kalır (kulakta ve damlada olduğu gibi). */
export function ustune(alt: Boya | undefined, b: Boya, karisir = true): Boya { const c = karisir && alt?.length ? degdi(alt, b)! : b; return sonuc(c).id === 'camur' ? b : c; }

/** İki ucu aynı renk olan kısa aralığı o renge boyar: önce satırlarda, sonra sütunlarda. Düz yerler dörder dörder geçilir. */
function kapat(e: Uint8Array, e4: Uint32Array, ew: number, eh: number) {
  for (let y = 0; y < eh; y++) {
    const o = y * ew, son = o + ew - 1; for (let n = o + 1; n <= son; n++) {
      const c = e[n - 1]; if (!(n & 3)) while (n + 3 <= son && e4[n >> 2] === c * 0x01010101) n += 4; if (n > son || e[n] === c) continue;
      for (let m = n + 1, enUzak = Math.min(son, n + KIL); m <= enUzak; m++) if (e[m] === c) { for (; n < m; n++) e[n] = c; break; }
    }
  }
  const w = ew >> 2, son = (eh - 1) * ew;
  for (let y = 1; y < eh; y++) for (let q = y * w, bit = q + w; q < bit; q++) if (e4[q] !== e4[q - w]) for (let n = q * 4; n < q * 4 + 4; n++) {
    const c = e[n - ew]; if (e[n] === c) continue; for (let m = n + ew, enUzak = Math.min(son + (n % ew), n + KIL * ew); m <= enUzak; m += ew) if (e[m] === c) { for (let j = n; j < m; j += ew) e[j] = c; break; }
  }
}

export class Akis {
  /** İnce ızgaranın ölçüsü. */
  readonly W: number; readonly H: number;
  private readonly g: Uint8Array; private readonly g4: Uint32Array;
  /** Yüzeydeki boyalar; 0 boş yerdir. */
  readonly boyalar: (Boya | undefined)[] = [undefined];
  /** Noktanın ekranda görünen boyası: süren izin altında kalan yer karışıma döner. */
  private readonly gorunen = new Uint8Array(256);
  private iz?: Pencere; private yeni?: Pencere;
  private e = new Uint8Array(0); private e4 = new Uint32Array(0); private k = new Uint8Array(0);
  /** `w`, `h`: çizimin piksel ölçüsü. `cizgi`: siyah çizginin kalınlığı, çizim pikselinde. `kenar`: verilirse siyah çizgi yerine boyanın boş kâğıda bakan kenarı, içeriden, kendi renginin bu tonunu alır; iki boya çizgisiz yan yana durur. */
  constructor(readonly w: number, readonly h: number, private readonly cizgi: number, private readonly renkOf: (b: Boya) => Rgb, private readonly karisir = true, private readonly kenar?: (r: Rgb) => Rgb) { this.W = Math.ceil((w * INCE) / 4) * 4; this.H = h * INCE; this.g = new Uint8Array(this.W * this.H); this.g4 = new Uint32Array(this.g.buffer); }
  /** Boş alanları ve düz renkleri tekrar sayısıyla sakla. Görüntüden değil, boya numaralarından devam edilir. */
  kaydet() {
    this.bitir();
    const dizi: number[] = [];
    for (let i = 0; i < this.g.length;) {
      const bas = i, renk = this.g[i++];
      while (i < this.g.length && this.g[i] === renk) i++;
      dizi.push((i - bas) * SUREN + renk);
    }
    return { boyalar: this.boyalar.slice(1) as Boya[], dizi };
  }

  yukle({ boyalar, dizi }: ReturnType<Akis['kaydet']>) {
    if (!Array.isArray(boyalar) || !Array.isArray(dizi) || !boyalar.length || boyalar.length >= SUREN ||
        !boyalar.every(b => Array.isArray(b) && b.length > 0 && b.length <= 3 && sonuc(b))) return false;
    let toplam = 0;
    for (const n of dizi) {
      if (!Number.isSafeInteger(n) || n < SUREN || n % SUREN > boyalar.length) return false;
      toplam += Math.floor(n / SUREN);
    }
    if (toplam !== this.g.length) return false;
    for (const b of boyalar) this.no(b);
    let i = 0;
    for (const n of dizi) {
      const son = i + Math.floor(n / SUREN);
      this.g.fill(n % SUREN, i, son);
      i = son;
    }
    return true;
  }
  /** Yüzey bomboş olur; boya numaraları kalır, `yukle` ile geri konabilir. */
  sil() { this.iz = undefined; this.g.fill(0); this.yeni = { x: 0, y: 0, w: this.W, h: this.H }; }
  /** Başka ölçüdeki kaydı (`w`×`h` çizim pikseli) bu yüzeye oranını bozmadan yerleştirir: sol üst köşesi (x, y), `kat` ölçeği. */
  gom({ boyalar, dizi }: ReturnType<Akis['kaydet']>, w: number, h: number, x: number, y: number, kat: number) {
    const EW = Math.ceil((w * INCE) / 4) * 4, e = new Uint8Array(EW * h * INCE); if (dizi.reduce((t, n) => t + Math.floor(n / SUREN), 0) !== e.length || !boyalar.every(b => sonuc(b))) return false;
    const no = [0, ...boyalar.map(b => this.no(b))]; let i = 0; for (const n of dizi) { const son = i + Math.floor(n / SUREN); e.fill(no[n % SUREN] ?? 0, i, son); i = son; }
    const { g, W, H } = this, a = x * INCE, b = y * INCE;
    for (let v = Math.max(0, Math.ceil(b)); v < Math.min(H, b + h * INCE * kat - 1); v++) for (let u = Math.max(0, Math.ceil(a)); u < Math.min(W, a + w * INCE * kat - 1); u++) { const c = e[Math.floor((v - b) / kat) * EW + Math.floor((u - a) / kat)]; if (c) g[v * W + u] = c; }
    return true;
  }
  private no(b: Boya) { const { id } = sonuc(b); let n = this.boyalar.findIndex((x) => x && sonuc(x).id === id); if (n < 0) { n = this.boyalar.push(b) - 1; this.gorunen[n] = n; } return n; }
  /** Yeni iz: önceki iz yerine oturur, bundan sonra bu boya akar. */
  basla(b: Boya, camur = false) {
    this.bitir(); this.no(b);
    const kac = this.boyalar.length;
    for (let n = 0; n < kac; n++) {
      const alt = this.boyalar[n];
      // Serbest resimde üçüncü renk çamur yapar. Temiz boya çamuru örter.
      const yeni = camur && this.karisir && alt && !sonuc(alt).camurMu
        ? degdi(alt, b)! : ustune(alt, b, this.karisir);
      this.gorunen[n | SUREN] = this.no(yeni);
    }
  }
  /** Süren iz altındakiyle birleşir; görüntü değişmez. */
  bitir() {
    const p = this.iz; if (!p) return; this.iz = undefined; const { g, g4, W, gorunen } = this, a = p.x >> 2, b = (p.x + p.w + 3) >> 2;
    for (let y = p.y; y < p.y + p.h; y++) for (let m = (y * W) / 4 + a, son = (y * W) / 4 + b; m < son; m++) if (g4[m] & 0x80808080) for (let n = m * 4; n < m * 4 + 4; n++) if (g[n] & SUREN) g[n] = gorunen[g[n]]; // boş yer dörder dörder geçilir
  }
  private kat(x0: number, y0: number, x1: number, y1: number) {
    const x = Math.max(0, x0), y = Math.max(0, y0), X = Math.min(this.W, x1), Y = Math.min(this.H, y1); if (X <= x || Y <= y) return; const ek = (p?: Pencere): Pencere => { if (!p) return { x, y, w: X - x, h: Y - y }; const a = Math.min(p.x, x), b = Math.min(p.y, y); return { x: a, y: b, w: Math.max(p.x + p.w, X) - a, h: Math.max(p.y + p.h, Y) - b }; };
    this.iz = ek(this.iz); this.yeni = ek(this.yeni); return { x, y, X, Y };
  }
  /** İzin bir adımı: çizim pikselinde merkez ve yarıçap. Art arda gelen daireler uçları yuvarlak tek bir yol olur. */
  daire(cx: number, cy: number, r: number) {
    const { g, W, H } = this, a = cx * INCE, b = cy * INCE, R = r * INCE; let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let y = Math.max(0, Math.floor(b - R)); y < Math.min(H, Math.ceil(b + R) + 1); y++) {
      const d = R * R - (y + 0.5 - b) ** 2; if (d <= 0) continue; const u = Math.sqrt(d); let n = y * W + Math.max(0, Math.round(a - u)), son = y * W + Math.min(W, Math.round(a + u)); while (n < son && g[n] & SUREN) n++; if (n >= son) continue; while (g[son - 1] & SUREN) son--;
      x0 = Math.min(x0, n - y * W); x1 = Math.max(x1, son - y * W); y0 = Math.min(y0, y); y1 = y + 1; for (; n < son; n++) g[n] |= SUREN;
    }
    if (x1 > x0) this.kat(x0, y0, x1, y1); // yalnız yeni boyanan yer çizilir
  }
  /** Eski izin (ex, ey) ucundan az ötede biten iz: dairenin boş yere taşan yeri eski izin devamı sayılır, uçta ince bir ay kalmaz. */
  uyar(ex: number, ey: number, cx: number, cy: number, r: number) {
    const { g, W, H } = this, al = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : g[y * W + x]), no = al(Math.floor(ex * INCE), Math.floor(ey * INCE)) & 127, a = cx * INCE, b = cy * INCE, R = r * INCE + 2; if (!no) return;
    for (let y = Math.max(0, Math.floor(b - R)); y < Math.min(H, b + R); y++) for (let x = Math.max(0, Math.floor(a - R)); x < Math.min(W, a + R); x++) if (g[y * W + x] === SUREN && (x - a) ** 2 + (y - b) ** 2 < R * R) g[y * W + x] = no | SUREN; this.kat(Math.floor(a - R), Math.floor(b - R), Math.ceil(a + R), Math.ceil(b + R));
  }
  /** İz durdu, altındakiyle birleşti: kesişmelerde kalan, `alan`dan (çizim pikseli²) küçük kırıntılar en çok değdikleri komşularının rengini alır. */
  topla(alan: number) {
    const p = this.iz; this.bitir(); if (!p) return;
    const { g, W, H } = this, A = 6, w = Math.ceil(p.w / A) + 2, h = Math.ceil(p.h / A) + 2, k = new Uint8Array(w * h).fill(255), yigin = new Int32Array(w * h), enCok = alan * INCE * INCE; // seyrek ızgara; 255: dışarısı ya da gezilmiş yer
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) k[y * w + x] = g[(p.y + (y - 1) * A) * W + p.x + (x - 1) * A];
    for (let s = w; s < w * h; s++) { const c = k[s]; if (c === 255) continue; let u = 1, kac = 0; yigin[0] = s; k[s] = 255; while (u) { const n = yigin[--u]; kac++; if (k[n - 1] === c) { k[n - 1] = 255; yigin[u++] = n - 1; } if (k[n + 1] === c) { k[n + 1] = 255; yigin[u++] = n + 1; } if (k[n - w] === c) { k[n - w] = 255; yigin[u++] = n - w; } if (k[n + w] === c) { k[n + w] = 255; yigin[u++] = n + w; } } if (kac * A * A < enCok) this.kirinti(p.x + ((s % w) - 1) * A, p.y + (((s / w) | 0) - 1) * A, enCok, W, H); }
  }
  private kirinti(x: number, y: number, enCok: number, W: number, H: number) {
    const { g } = this, c = g[y * W + x], l = [y * W + x], komsu = new Array<number>(256).fill(0); let a = x, b = y, X = x, Y = y; g[l[0]] = 255; const bak = (m: number) => { const v = g[m]; if (v === c) { g[m] = 255; l.push(m); } else komsu[v]++; };
    for (let i = 0; i < l.length && l.length < enCok * 1.5; i++) { const n = l[i], u = n % W, v = (n / W) | 0; a = Math.min(a, u); X = Math.max(X, u); b = Math.min(b, v); Y = Math.max(Y, v); if (u) bak(n - 1); if (u < W - 1) bak(n + 1); if (v) bak(n - W); if (v < H - 1) bak(n + W); }
    let en = 0; for (let n = 1; n < SUREN; n++) if (komsu[n] > (en ? komsu[en] : 0)) en = n; const olur = en && l.length < enCok * 1.5; for (const n of l) g[n] = olur ? en : c; if (olur) { const { iz } = this; this.kat(a - 1, b - 1, X + 2, Y + 2); this.iz = iz; }
  }
  /** Biçimi `w`×`h` boyunda, `aci` (radyan) kadar dönük basar; ortası (cx, cy). */
  damga({ w: kw, h: kh, a }: Kalip, cx: number, cy: number, w: number, h: number, aci = 0) {
    const c = Math.cos(aci), s = Math.sin(aci), X = cx * INCE, Y = cy * INCE, ex = ((Math.abs(c) * w + Math.abs(s) * h) / 2) * INCE + 1, ey = ((Math.abs(s) * w + Math.abs(c) * h) / 2) * INCE + 1, p = this.kat(Math.floor(X - ex), Math.floor(Y - ey), Math.ceil(X + ex), Math.ceil(Y + ey)); if (!p) return;
    const ox = kw / (w * INCE), oy = kh / (h * INCE);
    const { g, W } = this, du = c * ox, dv = -s * oy;
    for (let y = p.y; y < p.Y; y++) for (let x = p.x, n = y * W + x, dx = x + 0.5 - X, dy = y + 0.5 - Y, u = (dx * c + dy * s) * ox + kw / 2 - 0.5, v = (dy * c - dx * s) * oy + kh / 2 - 0.5; x < p.X; x++, n++, u += du, v += dv) {
      if (u < 0 || v < 0 || u >= kw - 1 || v >= kh - 1) continue;
      const i = u | 0, j = v | 0, m = j * kw + i, q = u - i, z = v - j, A = a[m]; if (A === a[m + 1] && A === a[m + kw] && A === a[m + kw + 1]) { if (A > 127) g[n] |= SUREN; continue; } if ((a[m] * (1 - q) + a[m + 1] * q) * (1 - z) + (a[m + kw] * (1 - q) + a[m + kw + 1] * q) * z > 127) g[n] |= SUREN;
    }
  }
  /** Çizim pikselindeki yerde görünen boya. */
  boyasi(x: number, y: number) { return this.boyalar[this.gorunen[this.g[Math.floor(y * INCE) * this.W + Math.floor(x * INCE)]]]; }
  /** Boş yerleri en yakın boyayla dolu gösterir (yüzey değişmez): dönen işlev, `b` çizim pikseli aralıklı `w` noktanın `y`'inci satırını (x0'dan başlayarak) RGBA olarak yazar. */
  doluSatir(b: number) { const g = this.dolu(b); for (;;) { const r = g.next(); if (r.done) return r.value; } }
  /** Aynısı, hazırlığı bölünür: `nefes` araya girip kareyi bırakır. */
  async doluSatirBol(b: number, nefes: () => Promise<void> | undefined) { const g = this.dolu(b); for (;;) { const r = g.next(); if (r.done) return r.value; await nefes(); } }
  private *dolu(b: number): Generator<undefined, (x0: number, y: number, kac: number, veri: Uint8ClampedArray, m: number) => void> {
    const A = 12, { W, H, g, gorunen } = this, w = Math.ceil(W / A), h = Math.ceil(H / A), src = new Int32Array(w * h).fill(-1), renk = this.boyalar.map((x) => (x ? this.renkOf(x) : undefined)), al = (x: number, y: number) => gorunen[g[Math.min(H - 1, y) * W + Math.min(W - 1, x)]], ort = (n: number) => al((n % w) * A + 6, ((n / w) | 0) * A + 6);
    for (let n = 0; n < src.length; n++) { if (n % 4096 === 4095) yield; if (ort(n)) src[n] = n; }
    const uz = (n: number, m: number) => ((n % w) - (m % w)) ** 2 + (((n / w) | 0) - ((m / w) | 0)) ** 2, bak = (n: number, x: number, y: number) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const s = src[y * w + x]; if (s >= 0 && (src[n] < 0 || uz(n, s) < uz(n, src[n]))) src[n] = s; };
    for (let t = 0; t < 2; t++) { for (let y = 0; y < h; y++) { if (y % 24 === 23) yield; for (let x = 0; x < w; x++) for (const [a, c] of [[-1, 0], [0, -1], [-1, -1], [1, -1]]) bak(y * w + x, x + a, y + c); for (let x = w - 1; x >= 0; x--) bak(y * w + x, x + 1, y); } for (let y = h - 1; y >= 0; y--) { if (y % 24 === 23) yield; for (let x = w - 1; x >= 0; x--) for (const [a, c] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) bak(y * w + x, x + a, y + c); for (let x = 0; x < w; x++) bak(y * w + x, x - 1, y); } }
    const boya = (x: number, y: number) => { // boş noktanın boyası: çevresindeki dokuz gözün en yakın boyalı yerlerinden en yakını
      const c = al(x, y); if (c) return c; const X0 = x; x += 26 * Math.sin(y / 88) + 13 * Math.sin(y / 37 + 1); y += 26 * Math.sin(X0 / 97 + 2) + 13 * Math.sin(X0 / 41); /* iki rengin buluştuğu yer düz kesilmez, dalgalanır */ const X = Math.max(0, Math.min(w - 1, (x / A) | 0)), Y = Math.max(0, Math.min(h - 1, (y / A) | 0)); let en = 1e12, r = 0;
      for (let v = Math.max(0, Y - 1); v <= Math.min(h - 1, Y + 1); v++) for (let u = Math.max(0, X - 1); u <= Math.min(w - 1, X + 1); u++) { const s = src[v * w + u]; if (s < 0) continue; const d = ((s % w) * A + 6 - x) ** 2 + (((s / w) | 0) * A + 6 - y) ** 2; if (d < en) { en = d; r = ort(s); } } return r;
    };
    const q = b * INCE, k = [q * 0.25, q * 0.75]; return (x0: number, y: number, kac: number, veri: Uint8ClampedArray, m: number) => {
      for (let i = 0; i < kac; i++, m += 4) { let r = 0, s = 0, t = 0; for (const v of k) for (const u of k) { const c = renk[boya(((x0 + i) * q + u) | 0, (y * q + v) | 0)]; r += c ? c[0] : 255; s += c ? c[1] : 255; t += c ? c[2] : 255; } veri[m] = r / 4; veri[m + 1] = s / 4; veri[m + 2] = t / 4; veri[m + 3] = 255; }
    };
  }
  /** Son çizimden beri değişen yer, çizgi payıyla; çizim pikselinde. */
  degisen(): Pencere | undefined { const p = this.yeni; this.yeni = undefined; if (!p) return; const pay = Math.ceil(this.cizgi / 2) + 2 + KIL / INCE, x = Math.max(0, Math.floor(p.x / INCE) - pay), y = Math.max(0, Math.floor(p.y / INCE) - pay); return { x, y, w: Math.min(this.w, Math.ceil((p.x + p.w) / INCE) + pay) - x, h: Math.min(this.h, Math.ceil((p.y + p.h) / INCE) + pay) - y }; }
  /** Pencerenin görüntüsü (RGBA): boya düz, üstünde siyah çizgi. Yalnız bu pencere hesaplanır. */
  goruntu({ x: px, y: py, w: pw, h: ph }: Pencere, veri = new Uint8ClampedArray(pw * ph * 4)) {
    const R = (this.cizgi / 2) * INCE, pay = Math.ceil(R) + 4 + 2 * KIL, ew = (pw * INCE + 2 * pay + 3) & ~3, eh = ph * INCE + 2 * pay, n = ew * eh, { W, H, g, gorunen } = this; if (this.e.length < n) { this.e = new Uint8Array(n); this.e4 = new Uint32Array(this.e.buffer); this.k = new Uint8Array(n); }
    const { e, e4, k } = this, x0 = px * INCE - pay, y0 = py * INCE - pay, sol = Math.max(0, -x0), sag = Math.min(ew, W - x0), w4 = ew >> 2; k.fill(0, 0, n);
    for (let y = 0; y < eh; y++) { const G = Math.max(0, Math.min(H - 1, y + y0)) * W + x0, o = y * ew; for (let x = sol; x < sag; x++) e[o + x] = gorunen[g[G + x]]; if (sol) e.fill(e[o + sol], o, o + sol); if (sag < ew) e.fill(e[o + sag - 1], o + sag, o + ew); }
    kapat(e, e4, ew, eh); const yari: number[] = [], D = Math.ceil(R); for (let d = -D; d <= D; d++) yari.push(Math.round(Math.sqrt(Math.max(0, R * R - d * d))));
    for (let y = 0; y < eh - 1; y++) for (let x = 0, o = y * ew; x < ew - 1; x++) {
      const i = o + x, c = e[i]; if (!(i & 3) && x + 4 < ew && e4[i >> 2] === c * 0x01010101 && e4[(i >> 2) + w4] === e4[i >> 2] && e[i + 4] === c) { x += 3; continue; } if (c === e[i + 1] && c === e[i + ew]) continue; if (this.kenar && c && e[i + 1] && e[i + ew]) continue;
      for (let d = -D; d <= D; d++) { const Y = y + d; if (Y < 0 || Y >= eh) continue; const u = yari[d + D]; k.fill(1, Y * ew + Math.max(0, x - u), Y * ew + Math.min(ew, x + u + 1)); }
    }
    const renk = this.boyalar.map((b) => (b ? this.renkOf(b) : undefined)), { kenar } = this, cizgi = renk.map((r) => (!kenar ? SIYAH : r && kenar(r)));
    const son = 3 * ew;
    for (let y = 0, m = 0; y < ph; y++) for (let x = 0; x < pw; x++, m += 4) {
      const i = (y * INCE + pay - 1) * ew + x * INCE + pay - 1, z = k[i]; let r = 0, s = 0, b = 0, a = 0;
      if (z === k[i + 3] && z === k[i + son] && z === k[i + son + 3] && (!kenar || (e[i] === e[i + 3] && e[i] === e[i + son] && e[i] === e[i + son + 3]))) { const c = z ? cizgi[e[i]] : renk[e[i]]; if (c) { veri[m] = c[0]; veri[m + 1] = c[1]; veri[m + 2] = c[2]; veri[m + 3] = 255; } else veri[m] = veri[m + 1] = veri[m + 2] = veri[m + 3] = 0; continue; } // çizgi dört noktadan kalındır: köşeleri aynıysa içi de aynıdır
      for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { const j = i + v * ew + u, q = AGIR[u] * AGIR[v], c = k[j] ? cizgi[e[j]] : renk[e[j]]; if (c) { a += q; r += c[0] * q; s += c[1] * q; b += c[2] * q; } }
      veri[m + 3] = (a * 255) / 64; if (a) { veri[m] = r / a; veri[m + 1] = s / a; veri[m + 2] = b / a; } else veri[m] = veri[m + 1] = veri[m + 2] = 0;
    }
    return veri;
  }
}
