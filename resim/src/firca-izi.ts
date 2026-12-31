/**
 * Fırça izi: Astra'nın hazır fırça sürüşlerinden (firca-izi-1, -2) okunur. Sürüşün iki kenarı çizimin kendi dalgasıdır, ucu çizimin kıl ucudur;
 * tek dokunuş firca-izi-nokta çizimidir. Fırça parmağın az arkasından çekilir: iz parmağın yolunu izler, köşeleri yumuşar.
 */
import type { Akis, Kalip } from './boya-karistir';
import { resim, tuval, type Nokta } from './sahne';

/** İzin yarı eni ve parmağın arkasında kaldığı uzaklık, kâğıt ölçüsünde. */
export const YARI = 48; const GERI = 26, ADIM = 7;
/** Çizimlerin ölçüsü. `govde`: kenar dalgasının okunduğu yer, `uc`: kıl ucunun yeri [x, y, w, h], `boy`: ucun kâğıttaki boyu. */
const EN = 512, BOY = 192, CIZIMLER = [{ ad: 'firca-izi-1', govde: [60, 410], uc: [414, 50, 88, 96], boy: 88 }, { ad: 'firca-izi-2', govde: [70, 440], uc: [446, 62, 66, 98], boy: 72 }] as const;
/** Tek dokunuşun yeri [x, y, w, h] ve kâğıttaki eni boyu. */
const NOKTA = [138, 31, 231, 139] as const, NOKTA_EN = 156, NOKTA_BOY = 104, DAMLA = 45, DONUNCA = 74, KALKINCA = 16, W = 760, H = 870;
interface Iz { ust: Float32Array; alt: Float32Array; uc: Kalip; en: number; boy: number; olcek: number }
let izler: Iz[] = [], nokta: Kalip | undefined;
const oku = async (ad: string) => { const i = new Image(); i.src = resim[ad]; await i.decode(); const [, g] = tuval(EN, BOY, true); g.drawImage(i, 0, 0, EN, BOY); return g; };
const kes = (g: CanvasRenderingContext2D, [x, y, w, h]: readonly [number, number, number, number]): Kalip => { const v = g.getImageData(x, y, w, h).data; return { w, h, a: Uint8Array.from({ length: w * h }, (_, n) => v[n * 4 + 3]) }; };
/** Kenarın dalgası: düz eğiminden ne kadar saptığı (çizim eğik ya da genişleyen olsa da iz eşit enlidir). */
function dalga(k: Float32Array) { const n = k.length, o = (n - 1) / 2; let m = 0, xy = 0, xx = 0; for (let i = 0; i < n; i++) { m += k[i] / n; xy += (i - o) * k[i]; xx += (i - o) ** 2; } return k.map((v, i) => v - m - (xy / xx) * (i - o)); }
export async function fircaIziHazir() {
  if (nokta) return; const l = await Promise.all(CIZIMLER.map(async ({ ad, govde: [b, s], uc, boy }): Promise<Iz> => {
    const g = await oku(ad), d = g.getImageData(0, 0, EN, BOY).data, u = new Float32Array(s - b), a = new Float32Array(s - b), dolu = (x: number, y: number) => d[(y * EN + x) * 4 + 3];
    for (let x = b; x < s; x++) { let p = 0, q = BOY - 1; while (dolu(x, p) < 128) p++; while (dolu(x, q) < 128) q--; u[x - b] = p - dolu(x, p - 1) / 255; a[x - b] = q + 1 + dolu(x, q + 1) / 255; } // yumuşak kenar basamak yapmaz
    const en = a[s - b - 1] - u[s - b - 1], olcek = (2 * YARI) / en; return { ust: dalga(u).map((v) => YARI - v * olcek), alt: dalga(a).map((v) => YARI + v * olcek), uc: kes(g, uc), en: uc[3] * olcek, boy, olcek };
  })); const n = kes(await oku('firca-izi-nokta'), NOKTA); izler = l; nokta = n;
}
/** Bir parmağın süren izi. `q`: kâğıt ölçüsünden çizim pikseline. */
export class FircaIzi {
  /** Parmağın ve fırçanın son yeri, gittiği yön. */
  son: Nokta; private x: number; private y: number; private dx = 0; private dy = 0; private yol = 0; private surdu = false; private bas: number;
  private static kac = 0; private readonly no = FircaIzi.kac++;
  /** `kat`: fırçanın kalınlığı; serbest çizimde ince fırça. */
  constructor(private readonly akis: Akis, private readonly q: number, n: Nokta, private readonly kat = 1) { this.son = n; this.x = n.x; this.y = n.y; this.bas = (this.no * 97) % 300; akis.daire(n.x * q, n.y * q, DAMLA * kat * q); }
  private get iz(): Iz | undefined { return izler[this.no % izler.length]; }
  /** Çizim, fırçanın olduğu yerden `ileri` kadar gittiği yöne kaydırılıp basılır. */
  private bas_(k: Kalip, w: number, h: number, ileri: number, a: number) { this.akis.damga(k, (this.x + Math.cos(a) * ileri * this.kat) * this.q, (this.y + Math.sin(a) * ileri * this.kat) * this.q, w * this.kat * this.q, h * this.kat * this.q, a); }
  /** İzin enine kesiti: ortası ve dalgalı iki kenarı. */
  private kesit(ux: number, uy: number) {
    const { iz, q, kat } = this; if (!iz) return this.akis.daire(this.x * q, this.y * q, YARI * kat * q); /* çizim daha inmediyse iz yine sürülür */ const t = iz.ust.length - 1, m = (this.bas + this.yol / iz.olcek) % (2 * t), i = Math.round(m < t ? m : 2 * t - m), R = YARI * kat * 0.52; this.akis.daire(this.x * q, this.y * q, YARI * kat * 0.82 * q);
    for (const [k, yon] of [[iz.ust[i] * kat, -1], [iz.alt[i] * kat, 1]] as const) this.akis.daire((this.x - uy * (k - R) * yon) * q, (this.y + ux * (k - R) * yon) * q, R * q);
  }
  uzat(n: Nokta) {
    this.son = n; let d = Math.hypot(n.x - this.x, n.y - this.y);
    while (d > GERI + ADIM) {
      const ux = (n.x - this.x) / d, uy = (n.y - this.y) / d; if (ux * this.dx + uy * this.dy < -0.25) { if (this.yol > DONUNCA) this.uc(); this.dx = ux; this.dy = uy; this.yol = 0; this.bas = (this.bas + 90) % 300; }
      this.dx += (ux - this.dx) * 0.22; this.dy += (uy - this.dy) * 0.22; this.x += ux * ADIM; this.y += uy * ADIM; this.yol += ADIM; this.surdu = true; this.kesit(ux, uy); d = Math.hypot(n.x - this.x, n.y - this.y);
    }
  }
  /** Kılların ucu gittiği yöne açılır. */
  private uc() { const { iz } = this; if (iz) this.bas_(iz.uc, iz.boy, iz.en, iz.boy / 2 - 12, Math.atan2(this.dy, this.dx)); }
  kaldir() {
    if (this.yol > KALKINCA) return this.uc(); if (this.surdu || !nokta) return;
    this.bas_(nokta, NOKTA_EN, NOKTA_BOY, 22, Math.atan2(this.y > H / 2 ? -0.5 : 0.5, this.x > W / 2 ? -1 : 1) + ((this.no % 3) - 1) * 0.3); // kıllar kâğıdın içine bakar
  }
}
