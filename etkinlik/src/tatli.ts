import { birakmayiDinle, kareler, kitapNoktasi, parmakYakala, type Nokta, type Sayfa } from './sahne';

/** 2 yaş, Tatlı Adımlar'ın ortak parçaları: tek parmak ve sahnede gezen eşya. Bütün noktalar sahne birimidir. */
export const sinirla = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const yumusak = (t: number): number => t * t * (3 - 2 * t);
/** Sönen yaylanma: 1'den başlar, 0'da biter. */
export const yay = (t: number, kac = 2.2, sert = 4): number => Math.exp(-t * sert) * Math.cos(t * Math.PI * 2 * kac) * (1 - t);

export interface ParmakIsi {
  /** true: parmak alındı, sürükleme başlar. */
  bas(x: number, y: number): boolean;
  sur?(x: number, y: number, dx: number, dy: number): void;
  /** dokunus: parmak neredeyse hiç kaymadı. */
  kalk?(x: number, y: number, dx: number, dy: number, dokunus: boolean): void;
}
/** Aynı anda tek parmak dinlenir. Dönen işlev, parmağın o an ekranda olup olmadığını söyler. */
export function parmak(s: Sayfa, is: ParmakIsi): () => boolean {
  let no = -1, x0 = 0, y0 = 0, sx = 0, sy = 0, en = 0;
  const yer = (e: PointerEvent): Nokta => s.sahnede(...kitapNoktasi(e.clientX, e.clientY));
  s.el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || no >= 0 || !s.basladi || (e.target as HTMLElement).closest('button')) return; const [x, y] = yer(e);
    if (!is.bas(x, y)) return; if (!parmakYakala(e)) { is.kalk?.(x, y, 0, 0, true); return; }
    no = e.pointerId; x0 = sx = x; y0 = sy = y; en = 0; s.el.querySelector('.el')?.remove(); s.sirayla([]);
  });
  s.el.addEventListener('pointermove', (e) => { if (e.pointerId !== no) return; [sx, sy] = yer(e); en = Math.max(en, Math.hypot(sx - x0, sy - y0)); is.sur?.(sx, sy, sx - x0, sy - y0); });
  birakmayiDinle(s.el, (e) => { if (e.pointerId !== no) return; no = -1; s.sonIs = performance.now(); is.kalk?.(sx, sy, sx - x0, sy - y0, en < 34); });
  return () => no >= 0;
}

/** Sahnede gezen tek resim. (x, y), resmin `mil` noktasıdır; ona göre döner, ezilir. */
export class Esya {
  readonly el: HTMLImageElement; readonly w: number; readonly h: number; x = 0; y = 0; aci = 0; ex = 1; ey = 1; private no = 0;
  constructor(readonly s: Sayfa, ad: string, olc = 1, z = 1000, readonly mil: Nokta = [.5, .5], kap: HTMLElement = s.sahne) {
    this.el = s.resim(ad, kap); [this.w, this.h] = s.olcu(ad).map((v) => v * olc) as Nokta;
    Object.assign(this.el.style, { position: 'absolute', left: '0', top: '0', width: this.w + 'px', height: this.h + 'px', zIndex: String(z), transformOrigin: `${mil[0] * 100}% ${mil[1] * 100}%` });
  }
  ciz(): this { this.el.style.transform = `translate(${this.x - this.w * this.mil[0]}px,${this.y - this.h * this.mil[1]}px) rotate(${this.aci}deg) scale(${this.ex},${this.ey})`; return this; }
  koy(x: number, y: number, aci = this.aci): this { this.no++; this.x = x; this.y = y; this.aci = aci; return this.ciz(); }
  bas(ex = 1, ey = 1): this { this.ex = ex; this.ey = ey; return this.ciz(); }
  z(n: number): this { this.el.style.zIndex = String(n); return this; }
  goster(v = true): this { this.el.style.opacity = v ? '1' : '.0015'; return this; }
  get gorunur(): boolean { return this.el.style.opacity !== '.0015' && this.el.style.opacity !== '0.0015'; }
  /** Yay çizerek gider; bu sırada başka yere konursa (parmak alırsa) bırakır. */
  async git(x: number, y: number, ms: number, tepe = 0, aci = 0): Promise<void> {
    const n = ++this.no, x0 = this.x, y0 = this.y, a0 = this.aci;
    await kareler(this.s, ms, (t) => { if (n !== this.no) return; const u = tepe ? t : yumusak(t); this.x = x0 + (x - x0) * u; this.y = y0 + (y - y0) * u - tepe * 4 * t * (1 - t); this.aci = a0 + (aci - a0) * u; this.ciz(); });
  }
  /** Yere değince ezilir, yaylanır. */
  async ez(guc = .2, ms = 420): Promise<void> { await kareler(this.s, ms, (t) => { const a = yay(t, 1.6) * guc; this.bas(1 + a * .7, 1 - a); }); this.bas(); }
  ustunde(x: number, y: number, pay = 50): boolean { const l = this.x - this.w * this.mil[0], u = this.y - this.h * this.mil[1]; return this.gorunur && x > l - pay && x < l + this.w + pay && y > u - pay && y < u + this.h + pay; }
  orta(): Nokta { return [this.x + this.w * (.5 - this.mil[0]), this.y + this.h * (.5 - this.mil[1])]; }
}
