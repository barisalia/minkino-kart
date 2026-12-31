import { kitap, type Nokta } from './sahne';

/**
 * Kâğıt sayfa: sağ alt köşesinden tutulup sola çevrilir. Sayfa, köşe ile parmağın tam ortasından geçen çizgiden katlanır;
 * çizginin sağında kalan parça görünmez olur, onun aynadaki eşi kâğıdın arkası olarak sola yatar.
 */
const kes = (l: Nokta[], ic: (p: Nokta) => number): Nokta[] => {
  const o: Nokta[] = [];
  l.forEach((a, i) => {
    const b = l[(i + 1) % l.length], u = ic(a), v = ic(b);
    if (u >= 0) o.push(a);
    if (u * v < 0) { const t = u / (u - v); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  });
  return o;
};
const cok = (l: Nokta[]): string => (l.length > 2 ? `polygon(${l.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)');

export class Kat {
  private readonly arka = document.createElement('div');
  private readonly golge = document.createElement('div');
  private dur = 0;
  p: Nokta;
  /** `solgun`: art arda çevrilen boş yapraklarda gölgeler üst üste binip kâğıdı karartmasın. */
  constructor(readonly on: HTMLElement, solgun = false) {
    if (solgun) this.golge.style.opacity = '.22';
    this.p = [kitap.w, kitap.h]; this.golge.className = 'kat-golge'; this.arka.className = 'kat-arka'; on.before(this.golge); on.after(this.arka);
  }
  /** Köşe bu noktadayken sayfanın hâli. */
  goster(x: number, y: number): void {
    const W = kitap.w, H = kitap.h; this.p = [x, y];
    const dx = W - x, dy = H - y, u = Math.hypot(dx, dy); if (u < 1) { this.on.style.clipPath = ''; this.arka.style.visibility = this.golge.style.visibility = 'hidden'; return; }
    const nx = dx / u, ny = dy / u, mx = (W + x) / 2, my = (H + y) / 2, uz = ([a, b]: Nokta): number => (a - mx) * nx + (b - my) * ny, tam: Nokta[] = [[0, 0], [W, 0], [W, H], [0, H]];
    const kalan = kes(tam, (p) => -uz(p)), giden = kes(tam, uz), ters = giden.map((p): Nokta => { const d = 2 * uz(p); return [p[0] - d * nx, p[1] - d * ny]; });
    this.on.style.clipPath = cok(kalan); this.arka.style.clipPath = cok(ters); this.golge.style.clipPath = cok(giden); this.arka.style.visibility = this.golge.style.visibility = 'visible';
    // Işık katlanma çizgisine göre düşer: kıvrım koyu başlar, kâğıt açılır; altta kalan sayfaya da gölge vurur.
    const isik = (e: HTMLElement, ax: number, ay: number, renk: [number, number][]): void => {
      const L = Math.abs(W * ax) + Math.abs(H * ay), d0 = (mx - W / 2) * ax + (my - H / 2) * ay + L / 2;
      e.style.setProperty('--isik', `linear-gradient(${(Math.atan2(ax, -ay) * 180) / Math.PI}deg,${renk.map(([k, a]) => `rgba(70,45,20,${a}) ${(d0 + k * u).toFixed(1)}px`).join(',')})`);
    };
    isik(this.arka, -nx, -ny, [[0, .34], [.05, .14], [.13, 0], [.34, .02], [.5, .12]]); isik(this.golge, nx, ny, [[0, .5], [.06, .26], [.3, 0]]);
  }
  /** Köşe, havadan bir yay çizerek a'dan b'ye gider. */
  git(b: Nokta, ms: number, yay = 0, yumusak: (t: number) => number = (t) => (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)): Promise<void> {
    const a = this.p, no = ++this.dur, t0 = performance.now();
    return new Promise((bitti) => {
      const adim = (): void => {
        if (no !== this.dur) { bitti(); return; }
        const t = Math.min(1, (performance.now() - t0) / ms), e = yumusak(t); this.goster(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * yay);
        if (t < 1) requestAnimationFrame(adim); else bitti();
      };
      adim();
    });
  }
  durdur(): void { this.dur++; }
  kaldir(): void { this.dur++; this.arka.remove(); this.golge.remove(); this.on.style.clipPath = ''; }
}
