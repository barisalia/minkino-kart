/** Çocuğun canlısının bıraktığı boya: salyangozun yolu, damlaların lekesi, ıslak canlının baskısı. Kâğıttaki kâğıtla gider, masadaki yeni resim gelirken silinir. Boyanın kendisi boya-karistir/akis.ts'te hesaplanır, burada ekrana konur. */
import { Akis, IzYolu, type Boya, type Kalip } from './boya-karistir';
import { css, type Rgb } from './kase';
import type { Kagit } from './kagit';
import { renkOf } from './masa';
import { oynat, resim, sahne, tazelenince, tuval, type Nokta } from './sahne';

/** Çizimlerin sahne ölçüsüne göre çözünürlüğü ve boyanın siyah çizgisi (masanınki kadar). */
const Q = 1.5, CIZGI = 6;
/** Yolun eni, salyangoz-iz çiziminin kendi dalgasından gelir: ucundaki yuvarlaktan sonra `ORTA` arasında gidip gelir, eki belli olmaz. */
const YOL = 0.5, BOY = 3000, EN = 120, ORTA = [160, 2840] as const, ADIM = 4;
/** Kesişmelerde bundan küçük kırıntı kalmaz. */
const KIRINTI = 1100 * Q * Q, LEKE_KIRINTI = 260 * Q * Q;
/** Baskının parçaları arasındaki siyah çizgi yerinin yarısı (iki kat büyütülmüş boyada). */
const ARA = 5, SOLGUN = 0.8;
/** Leke, damla çiziminin kendisinden toplanır: yuvarlak uçları dışarı bakan damlalar birleşir, üçü ayrı sıçrar. [açı°, boy, merkezden uzaklık] */
const LEKE = 420, KOLLAR = [[8, 0.5, 0], [58, 0.36, 0], [104, 0.46, 0], [160, 0.38, 0], [205, 0.52, 0], [258, 0.36, 0], [310, 0.44, 0], [32, 0.13, 158], [131, 0.17, 150], [284, 0.14, 152]] as const;
interface Yuzey { x: number; y: number; w: number; h: number; el: HTMLCanvasElement; g: CanvasRenderingContext2D; akis: Akis }
/** `yol`: yolun yarı eni, sahne ölçüsünde. */
let yol: number[] | undefined, leke: Kalip | undefined;
/** Yol ve leke çizimleri bir kez okunur: yolun dalgası, lekenin biçimi. */
export async function izHazir() {
  if (!yol) { const i = new Image(); i.src = resim['salyangoz-iz']; await i.decode(); const [, g] = tuval(BOY, EN, true); g.drawImage(i, 0, 0, BOY, EN); const d = g.getImageData(0, 0, BOY, EN).data, en = new Array<number>(BOY).fill(0); for (let n = 3; n < d.length; n += 4) if (d[n] > 127) en[(n >> 2) % BOY] += YOL / 2; yol = en; }
  if (!leke) {
    const i = new Image(); i.src = resim['bulut-damla']; await i.decode(); const w = i.naturalWidth, h = i.naturalHeight, [, g] = tuval(LEKE, LEKE, true);
    for (const [a, o, u] of KOLLAR) { g.save(); g.translate(LEKE / 2, LEKE / 2); g.rotate((a * Math.PI) / 180); g.translate(0, u); g.scale(o * (u ? 1 : 1.25), o); g.drawImage(i, -w / 2, u ? -h / 2 : 0); g.restore(); }
    const d = g.getImageData(0, 0, LEKE, LEKE).data, a = new Uint8Array(LEKE * LEKE); for (let n = 0; n < a.length; n++) a[n] = d[n * 4 + 3]; leke = { w: LEKE, h: LEKE, a };
  }
}

/** Tek renkli leke, `en` genişliğinde (sahne ölçüsünde): duvara sıçrayan boya. */
export function lekeCiz(r: Rgb, en: number, derece: number) {
  if (!leke) return; const w = Math.ceil(en * 1.42 + 2 * CIZGI), n = Math.round(w * Q), [c, g] = tuval(n, n), a = new Akis(n, n, CIZGI * Q, () => r); a.basla(['kirmizi']); a.damga(leke, n / 2, n / 2, en * Q, en * Q, (derece * Math.PI) / 180);
  const v = g.createImageData(n, n); a.goruntu({ x: 0, y: 0, w: n, h: n }, v.data); g.putImageData(v, 0, 0); Object.assign(c.style, { width: w + 'px', height: w + 'px' }); return c;
}

/** Canlının küçük boyası baskıda iki kat büyür: örtüsü küçük kaydırmalarla ortalanıp yeniden keskinleşir (basamaklı kenar düzelir), rengi kenardan az taşırılıp o örtüyle kesilir. */
function puruzsuz(c: HTMLCanvasElement) {
  const w = c.width * 2, h = c.height * 2, [o, g] = tuval(w, h, true), [b, k] = tuval(w, h), koy = (x: CanvasRenderingContext2D, i: number, kac: number, r: number) => { const u = r * Math.sqrt((i + 0.5) / kac), a = i * 2.4; x.drawImage(c, Math.cos(a) * u, Math.sin(a) * u, w, h); };
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / 17; for (let i = 0; i < 17; i++) koy(g, i, 17, 5.6);
  const v = g.getImageData(0, 0, w, h), d = v.data; for (let n = 3; n < d.length; n += 4) if (d[n] && d[n] < 255) d[n] = (d[n] - 127) * 6 + 127; g.putImageData(v, 0, 0);
  k.drawImage(c, 0, 0, w, h); k.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 8; i++) koy(k, i, 8, 5); k.globalCompositeOperation = 'destination-in'; k.drawImage(o, 0, 0); return [b, k] as const;
}

const kare = () => new Promise<void>((r) => { requestAnimationFrame(() => r()); });

let acik: Iz | undefined;
export class Iz {
  private readonly masa?: Yuzey; private readonly kagit?: Yuzey; private baski?: ReturnType<typeof tuval>; private basilan: { n: Nokta; ciz: (gorunur?: number) => void }[] = []; private gidilen = 0; private readonly cizgi = new IzYolu(); private kacinci = 0; private son?: Nokta; private birak?: () => void; private damlalar: Promise<void> = Promise.resolve(); private islak?: readonly [HTMLCanvasElement, HTMLCanvasElement];
  /** `ne`: `baski` yalnız ıslak kanat izi, `leke` kâğıda damlayan boya, `masali` masaya da damlar, `yol` masadan kâğıda kesintisiz uzanan iz. `karisir`: üst üste gelen iki boya yeni renk yapar; değilse üstteki örter. `olur`: yolun geçebileceği yer. */
  constructor(private readonly k: Kagit, ne: 'baski' | 'leke' | 'masali' | 'yol', private readonly karisir = true, private readonly olur: (n: Nokta) => boolean = () => true) {
    if (ne === 'leke' || ne === 'masali') { this.kagit = this.yuzey(0, 0, 760, 870); this.k.onune(this.kagit.el); }
    if (ne === 'masali') this.masa = this.masaya(-60, 820, 2040, 280, 2); // kâğıdın ve kavanozların arkasından geçer
    if (ne === 'yol') this.masa = this.masaya(70, 270, 1790, 860, 7); // kâğıdın önünde, kavanozların arkasında
    acik?.birak?.(); acik = this; this.birak = tazelenince(() => { for (const y of [this.masa, this.kagit]) if (y) this.ciz(y, { x: 0, y: 0, w: y.el.width, h: y.el.height }); this.baskilar(); });
  }
  private yuzey(x: number, y: number, w: number, h: number): Yuzey { const [el, g] = tuval(Math.round(w * Q), Math.round(h * Q)); return { x, y, w, h, el, g, akis: new Akis(el.width, el.height, CIZGI * Q, renkOf, this.karisir) }; }
  private masaya(x: number, y: number, w: number, h: number, z: number) { const s = this.yuzey(x, y, w, h); s.el.classList.add('sessiz'); Object.assign(s.el.style, { width: w + 'px', height: h + 'px', transform: `translate(${x}px,${y}px)`, zIndex: String(z) }); sahne.append(s.el); return s; }
  private ciz(y: Yuzey, p = y.akis.degisen()) { if (!p || p.w <= 0 || p.h <= 0) return; const v = y.g.createImageData(p.w, p.h); y.akis.goruntu(p, v.data); y.g.putImageData(v, p.x, p.y); }
  /** Bundan sonra bu boya akar. */
  basla(b: Boya) { this.toparla(); this.masa?.akis.basla(b); this.gidilen = 0; this.son = undefined; }
  /** Yol bu noktaya uzar. */
  uzat(n: Nokta) {
    const y = this.masa, s = this.son; if (!yol || !y) return; if (!s) { this.son = n; return; }
    const dx = n.x - s.x, dy = n.y - s.y, d = Math.hypot(dx, dy), kac = Math.floor(d / ADIM); if (!kac) return; if (!this.gidilen) { const q = this.cizgi.basla(); if (q) this.bas_(y, q); }
    for (let i = 1; i <= kac; i++) { const u = (i * ADIM) / d, t = ORTA[1] - ORTA[0], m = (this.gidilen / YOL) % (2 * t); this.gidilen += ADIM; this.bas_(y, this.cizgi.adim({ x: s.x + dx * u, y: s.y + dy * u }, dx / d, dy / d, yol[Math.round(ORTA[0] + (m < t ? m : 2 * t - m))], this.olur)); this.ekle(y, this.cizgi.donus); }
    this.son = { x: s.x + (dx * kac * ADIM) / d, y: s.y + (dy * kac * ADIM) / d }; this.ciz(y);
  }
  private bas_(y: Yuzey, q: { x: number; y: number; r: number }) { y.akis.daire((q.x - y.x) * Q, (q.y - y.y) * Q, q.r * Q); }
  private ekle(y: Yuzey, e: IzYolu['donus']) { if (e) for (const q of e.l) { this.bas_(y, q); y.akis.uyar((e.uc.x - y.x) * Q, (e.uc.y - y.y) * Q, (q.x - y.x) * Q, (q.y - y.y) * Q, q.r * Q); } }
  /** Yol durdu: altındaki boyayla birleşir. Kırıntılar bir sonraki karede toplanır (canlının hattı da bu karede yanar); yeni yol daha önce başlarsa hemen. */
  dur() { const y = this.masa; if (!y || !this.gidilen) return; this.ekle(y, this.cizgi.bitir()); this.ciz(y); this.toplanacak = true; void kare().then(kare).then(() => this.toparla()).catch((e) => console.error(e)); }
  private toplanacak = false;
  private toparla() { const y = this.masa; if (!y || !this.toplanacak) return; this.toplanacak = false; y.akis.topla(KIRINTI); this.ciz(y); }
  /** Damla buraya düştü, `en` genişliğinde yayılır. `yatik`: masada, yandan görünür. */
  damla(n: Nokta, b: Boya, en: number, yatik = false) {
    const y = yatik ? this.masa : this.kagit; if (!leke || !y) return; const m = yatik ? { x: n.x - y.x, y: n.y - y.y, o: 1 } : this.icte(n);
    const aci = yatik ? 0 : (this.kacinci++ * 77 * Math.PI) / 180, kalip = leke;
    this.damlalar = this.damlalar.then(async () => { // lekenin hesabı art arda karelere bölünür: düştüğü an oyun takılmaz
      y.akis.basla(b); y.akis.damga(kalip, m.x * Q, m.y * Q, (en / m.o) * Q, ((en * (yatik ? 0.42 : 1)) / m.o) * Q, aci); await kare(); y.akis.topla(LEKE_KIRINTI);
      const p = y.akis.degisen(); if (!p || p.w <= 0 || p.h <= 0) return; const v = y.g.createImageData(p.w, p.h), boy = Math.ceil(p.h / 3); for (let t = 0; t < p.h; t += boy) { const h = Math.min(boy, p.h - t); y.akis.goruntu({ x: p.x, y: p.y + t, w: p.w, h }, v.data.subarray(t * p.w * 4, (t + h) * p.w * 4)); await kare(); } y.g.putImageData(v, p.x, p.y);
    }).catch((e) => console.error(e));
  }
  /** Bütün kanat izlerini yeniden basar; `giden`ler `gorunur` kadar kalmıştır. */
  private baskilar(giden: typeof this.basilan = [], gorunur = 0) { if (!this.baski) return; this.baski[1].clearRect(0, 0, 760 * Q, 870 * Q); if (gorunur > 0) for (const q of giden) q.ciz(gorunur); for (const q of this.basilan) q.ciz(); }
  private icte(n: Nokta) { const { x, y, o } = this.k.durus; return { x: (n.x - x) / o, y: (n.y - y) / o, o }; }
  /** Islak canlı kâğıda değdi: rengi orada kalır, biraz silik ama düzdür; altındaki baskı içinden görünmez. Lekelerin hep altındadır. */
  bas(b: { c: HTMLCanvasElement; mx: number; my: number } | undefined, n: Nokta, w: number, a = 0) {
    if (!b) return; if (!this.baski) { this.baski = tuval(760 * Q, 870 * Q); this.k.ustune(this.baski[0]); }
    let l = this.islak; if (!l) { // canlının rengi sahne boyunca aynıdır: baskısı bir kez hazırlanır
      const [c, k] = puruzsuz(b.c), beyaz: Rgb = [255, 255, 255]; k.globalCompositeOperation = 'source-atop'; k.globalAlpha = 1 - SOLGUN; k.fillStyle = css(beyaz); k.fillRect(0, 0, c.width, c.height);
      const [a, z] = tuval(c.width, c.height); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = css(beyaz); z.fillRect(0, 0, a.width, a.height); this.islak = l = [c, a]; // ak hâli: parçaların arasından alttaki baskı sızmaz, orası tek baskıdaki gibi beyaz kalır
    }
    const [c, ak] = l;
    const m = this.icte(n), o = (w / c.width / m.o) * Q, ciz = (gorunur = 1) => { const g = this.baski![1]; g.save(); g.globalAlpha = gorunur; g.imageSmoothingQuality = 'high'; g.translate(m.x * Q, m.y * Q); g.rotate((a * Math.PI) / 180); g.scale(o, o); for (let i = 0; i < 8; i++) g.drawImage(ak, -b.mx * 2 + Math.cos((i * Math.PI) / 4) * ARA, -b.my * 2 + Math.sin((i * Math.PI) / 4) * ARA); g.drawImage(c, -b.mx * 2, -b.my * 2); g.restore(); }; const altta = this.basilan.filter((q) => Math.abs(q.n.x - m.x) < w * 0.8 / m.o && Math.abs(q.n.y - m.y) < w * 0.64 / m.o); this.basilan = this.basilan.filter((q) => !altta.includes(q)); this.basilan.push({ n: m, ciz });
    if (altta.length) void oynat(260, (p) => { this.baskilar(altta, 1 - p); }); else ciz(); // üstüne konduğu eski izin boyasını kanatlarına alır: izler üst üste binmez, hepsi okunur
  }
  /** Masadaki boya kâğıt kalkmadan silinir; kâğıttaki kâğıtla birlikte gider (yeni resim gelince kaldırılır). */
  async sil() {
    const y = this.masa; this.birak?.(); this.birak = undefined; if (!y) return;
    if (!this.kagit) { const { x, y: ky, o } = this.k.durus, [c, g] = tuval(760 * Q, 870 * Q); g.drawImage(y.el, ((y.x - x) / o) * Q, ((y.y - ky) / o) * Q, (y.w / o) * Q, (y.h / o) * Q); this.k.onune(c); } // yolun kâğıttaki yarısı kâğıda geçer, üstteki silinirken yerinde kalır
    await oynat(420, (p) => { y.el.style.opacity = String(1 - p); }); y.el.remove();
  }
}
