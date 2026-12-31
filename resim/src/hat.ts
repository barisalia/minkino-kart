/** Canlının dokunma hattı: kendi biçiminden çıkar, beyaz, dışında pembe; kenarı nettir. Hemen arkasında durur, onunla birlikte taşınır. */
import { ekranOlcegi, sahne, tuval } from './sahne';

/** Hattın katları, içten dışa, sahne ölçüsünde kalınlık: Kino'nun kulağındaki kadar kalındır. Her kat bir öncekinden açılır; kelebeğin ince anteninde de kenar dişlenmez. */
const KAT: readonly (readonly [number, string])[] = [[11, '#fff'], [6, '#ff2985']], PAY = 20, YON = 22, ALTTA = 6;
const ara_ = tuval(1, 1), boya_ = tuval(1, 1); // bütün hatlar sırayla bu ikisinde kurulur

export class Hat {
  readonly el: HTMLCanvasElement; private readonly g: CanvasRenderingContext2D; private yanar = false; private basili = 0; private olcek = 0; private yer = '';
  /** `w`, `h`: canlının tuvalinin kendi ölçüsü. */
  constructor(private readonly ana: HTMLCanvasElement, private readonly w: number, private readonly h: number) { [this.el, this.g] = tuval(1, 1); this.el.className = 'canli-hat'; this.el.style.transformOrigin = '0 0'; ana.before(this.el); this.one(ana.style.zIndex); }
  get acik() { return this.yanar; }
  /** Canlının karesi, rengi ya da boyu değişince yeniden çıkarılır; sönükken iş yapmaz. */
  ciz(olcek = this.olcek) {
    this.olcek = olcek; if (!this.yanar || !olcek) return; const q = Math.min(1.5, olcek * ekranOlcegi()), pay = PAY / olcek, W = Math.ceil((this.w + 2 * pay) * q), H = Math.ceil((this.h + 2 * pay) * q), { el, g } = this;
    if (Math.abs(el.width - W) > 3 || Math.abs(el.height - H) > 3) { el.width = W; el.height = H; Object.assign(el.style, { width: W / q + 'px', height: H / q + 'px' }); } else g.clearRect(0, 0, el.width, el.height);
    const [a, ag] = ara_, [b, bg] = boya_; for (const c of [a, b]) if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
    ag.clearRect(0, 0, a.width, a.height); ag.drawImage(this.ana, pay * q, pay * q, this.w * q, this.h * q);
    g.globalCompositeOperation = 'destination-over'; for (const [k, [r, renk]] of KAT.entries()) {
      const [x, y, yg] = k ? [b, a, ag] : [a, b, bg], u = (r / olcek) * q; yg.globalCompositeOperation = 'source-over'; yg.clearRect(0, 0, y.width, y.height); if (!k) yg.drawImage(x, 0, 0); for (let i = 0; i < YON; i++) yg.drawImage(x, Math.cos((i / YON) * Math.PI * 2) * u, Math.sin((i / YON) * Math.PI * 2) * u);
      yg.globalCompositeOperation = 'source-in'; yg.fillStyle = renk; yg.fillRect(0, 0, y.width, y.height); yg.globalCompositeOperation = 'source-over'; g.drawImage(y, 0, 0);
    }
    g.globalCompositeOperation = 'source-over';
    this.koy(this.yer, olcek);
  }
  /** `yer`: canlının tuvaline verilen dönüşüm. */
  koy(yer: string, olcek: number) { this.yer = yer; if (!this.yanar) { this.olcek = olcek; return; } if (Math.abs(olcek / this.olcek - 1) > 0.09) return this.ciz(olcek); this.el.style.transform = `${yer} translate(${-PAY / this.olcek}px,${-PAY / this.olcek}px)`; }
  /** `sira` verilirse dostlar sırayla yanar, göz gezer. */
  yak(v: boolean, sira = -1) { const once = this.yanar; this.yanar = v || !!this.basili; if (v && !once) this.ciz(); this.el.classList.toggle('yan', v); this.el.classList.toggle('sirali', v && sira >= 0); this.el.style.setProperty('--sira', String(Math.max(0, sira))); }
  /** Dokunulunca hat bir an tam yanar. */
  bas() { const ben = ++this.basili; this.yanar = true; this.ciz(); this.el.classList.remove('yan', 'sirali'); this.el.classList.add('bas'); window.setTimeout(() => { if (ben !== this.basili) return; this.basili = 0; this.el.classList.remove('bas'); this.yanar = this.el.classList.contains('yan'); }, 260); }
  /** Sahnedeki canlının hattı kâğıdın üstünde ama taze boyanın (iz, leke) altında yanar: boyayı soldurmaz, çizgisini kesmez. */
  one(z: string) { this.el.style.zIndex = +z > ALTTA ? String(ALTTA) : z; }
  sil() { this.el.remove(); }
}
/** Kaç dost sırayla yanacak: tur uzunluğu buna göre. */
export const siraSayisi = (n: number) => sahne.style.setProperty('--kac', String(Math.max(4, n)));
