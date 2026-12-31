/** Canlanan kelebek: kendi renginde kanat çırpar, uçar, konar, göz kırpar. */
import { Paket } from './paket';
import { ara, ekranOlcegi, herKare, oynat, sahne, tazelenince, tuval, yumusak, type Nokta } from './sahne';
import { Hat } from './hat';
import { kalinlik, renklendir, type Rgb } from './kase';
import { efekt, efektDur } from './ses';

const CIRP = 20; // 0–19 kanat çırpma döngüsü, 20–35 göz kırpma
const paket = new Paket('kelebek', 36);
export const kelebekYukle = async () => { while (!paket.indi) await paket.yukle(); await Promise.all(Array.from({ length: paket.uzunluk }, (_, i) => paket.iste(i))); };
/** Kelebeğin kâğıt üstündeki yeri (canlı kelebek çizimiyle birebir). */
export const KELEBEK = { x: 67.6 + 616.2 / 2, y: 239.1 + 520.7 * (190 / 360), w: 616.2 };

export class Kelebek {
  readonly el: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  private i = 0; private kayip = false; private don = 0; private g = 0; private hiz = 0; private mola = 1500; private birak: () => void; readonly hat: Hat;
  x = 0; y = 0; w = 0; a = 0; ucuyor = false; /** Şaşırınca bir an büyür. */ kat = 1; private oda = false;
  /** `renk`: üst kanat, alt kanat, gövde. */
  constructor(private renk: readonly Rgb[], z = 12) {
    [this.el, this.ctx] = tuval(426, 360, true); this.el.className = 'sessiz'; this.el.style.zIndex = String(z);
    sahne.append(this.el); this.hat = new Hat(this.el, 426, 360); this.ciz(0);
    const d = herKare((_, dt) => this.adim(dt)), t = tazelenince(() => { this.kayip = true; }); this.birak = () => { d(); t(); };
  }
  private ciz(i: number) { const v = paket.al(i); if (!v) return; this.i = i; const o = this.el.width / 426; renklendir(this.ctx, v, this.renk, this.el.width, this.el.height, kalinlik(5.4, this.olcek) * o); this.hat.ciz(this.olcek || undefined); }
  /** Odaya kondu: tuvali ekrandaki boyuna iner, daha seyrek kıpırdar. */
  odada() {
    if (this.oda) return; this.oda = true; const o = Math.min(1, (this.w * ekranOlcegi() * 1.1) / 426); Object.assign(this.el.style, { width: '426px', height: '360px' });
    const kes = herKare(() => { if (!paket.al(this.i)) return; kes(); this.el.width = Math.round(426 * o); this.el.height = Math.round(360 * o); this.ctx.imageSmoothingQuality = 'high'; this.ciz(this.i); });
  }
  private adim(dt: number) {
    if (this.el.style.visibility === 'hidden') return; // kâğıt boyanırken gizlidir
    if (this.kayip && paket.al(this.i)) { this.kayip = false; this.ciz(this.i); }
    this.g += dt;
    if (this.hiz) { const s = 1000 / this.hiz; if (this.g >= s) { this.g %= s; this.ciz(this.i >= CIRP - 1 ? 0 : this.i + 1); } return; }
    // Konmuş: arada bir gözünü kırpar ya da kanadını bir kez açıp kapar
    if (this.mola > 0) { this.mola -= dt; return; }
    if (this.g < 1000 / 24) return; this.g = 0;
    if (this.i === CIRP - 1 || this.i === paket.uzunluk - 1) { this.ciz(0); this.mola = this.oda ? 4000 + Math.random() * 6000 : 1400 + Math.random() * 3200; return; }
    this.ciz(this.i === 0 && Math.random() < 0.5 ? CIRP : this.i + 1);
  }
  get olcek() { return this.w / 426; }
  boyan(r: readonly Rgb[]) { this.renk = r; this.ciz(this.i); }
  /** Kâğıda değen ıslak kanatları: yalnız renkleri, çizgisiz. */
  baski() { const v = paket.al(0); if (!v) return; const [c, g] = tuval(426, 360, true); renklendir(g, [v[0]], this.renk); return { c, mx: 213, my: 190 }; }
  goster(v: boolean) { this.el.style.visibility = v ? '' : 'hidden'; }
  /** Kâğıdın üstünde uyanır: kanadını bir kez açıp kapar. */
  kipir() { this.i = 1; this.g = 0; this.mola = 0; }
  cirp(hiz: number) { this.hiz = hiz; if (!hiz) { this.mola = 900; if (this.i >= CIRP) this.i = 0; } else if (this.i >= CIRP) this.i = 0; }
  koy(x: number, y: number, w = this.w, a = this.a) {
    this.x = x; this.y = y; this.w = w; this.a = a;
    this.el.style.transformOrigin = '0 0';
    const o = (w * this.kat) / 426, t = this.el.style.transform = `translate(${x}px,${y}px) rotate(${a + this.don}deg) scale(${o}) translate(-213px,-190px)`; this.hat.koy(t, o);
  }
  /** Noktalardan geçen yumuşak bir yol; giderken yana yatar, hafifçe iner kalkar. */
  async uc(yol: Nokta[], w: number, ms: number, hedef?: () => Nokta, takla = 0, egri = yumusak) {
    this.ucuyor = true; this.cirp(30); efekt('kanat', true);
    const n = [{ x: this.x, y: this.y }, ...yol], w0 = this.w; let ox = this.x;
    await oynat(ms, (p) => {
      const son = hedef?.(); if (son) n[n.length - 1] = son;
      const t = p * (n.length - 1), i = Math.min(n.length - 2, Math.floor(t)), u = t - i;
      const c = (k: 'x' | 'y') => {
        const a = n[Math.max(0, i - 1)][k], b = n[i][k], d = n[i + 1][k], e = n[Math.min(n.length - 1, i + 2)][k];
        return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u);
      };
      const x = c('x'), y = c('y') + Math.sin(p * Math.PI * 7) * 16 * Math.sin(p * Math.PI);
      this.don = takla * 360 * yumusak(Math.max(0, Math.min(1, (p - 0.22) / 0.5)));
      const e = Math.max(-16, Math.min(16, (x - ox) * 1.4)); ox = x;
      this.koy(x, y, ara(w0, w, Math.min(1, p * 1.3)), ara(this.a, e * Math.sin(p * Math.PI), 0.18));
    }, egri);
    this.don = 0; this.koy(this.x, this.y, w, 0); efektDur('kanat'); this.cirp(0); this.ucuyor = false;
  }
  /** Basılı parmağı kovalar; parmak kalkınca olduğu yere konar. */
  async izle(n: () => Nokta | undefined, w: number) {
    this.ucuyor = true; this.cirp(30); efekt('kanat', true); await new Promise<void>((f) => { const d = herKare((z) => { const h = n(); if (!h) { d(); return f(); } const dx = (h.x - this.x) * 0.16; this.koy(this.x + dx, this.y + (h.y + Math.sin(z / 130) * 10 - this.y) * 0.16, ara(this.w, w, 0.1), ara(this.a, Math.max(-24, Math.min(24, dx * 1.6)), 0.2)); }); });
    this.koy(this.x, this.y, this.w, 0); efektDur('kanat'); this.cirp(0); this.ucuyor = false;
  }
  one(z: number) { this.el.style.zIndex = String(z); this.hat.one(String(z)); }
  sil() { this.birak(); this.hat.sil(); this.el.remove(); }
}
