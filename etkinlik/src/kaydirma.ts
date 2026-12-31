/** Parmakla kayan şerit: bırakınca hızına göre akıp en yakın durağa oturur, baş ve sonda yumuşakça geri çeker. */
/** Uçtan taşan parmağın şeridi ne kadar götürdüğü: çektikçe ağırlaşır. */
export const lastik = (tasma: number, V: number): number => (tasma * .5) / (1 + Math.abs(tasma) / (V * .45));
/** Parmak kalktıktan sonra akılan en uzun yol (sahne noktası). */
export const AKIS = 900;
/** Bırakılan şeridin oturacağı durak (hiz: ms'de kaç sahne noktası). */
export function durakBul(x: number, hiz: number, durak: number[]): number {
  // Çok sert itişte de bir ekranın yarısı kadar akar: çocuk dükkânları atlayıp sokağın sonuna savrulmaz.
  const varis = x + Math.max(-AKIS, Math.min(AKIS, hiz * 280)), yakin = durak.reduce((a, b) => (Math.abs(b - varis) < Math.abs(a - varis) ? b : a));
  // Kısa ama hızlı bir itiş de bir kitap ilerletir.
  if (Math.abs(hiz) > .6) { const o = hiz > 0 ? durak.find((d) => d > x + 1) : [...durak].reverse().find((d) => d < x - 1); if (o !== undefined && (hiz > 0 ? yakin < o : yakin > o)) return o; }
  return yakin;
}

export class Kaydirma {
  x = 0; hiz = 0; durak: number[] = [0]; son = 0; V = 1;
  private kare = 0; private iz: [number, number][] = [];
  constructor(private readonly ciz: (x: number) => void, private readonly durdu: () => void) {}
  get akiyor(): boolean { return this.kare !== 0; }
  koy(x: number): void { this.dur(); this.x = x; this.ciz(x); }
  dur(): void { cancelAnimationFrame(this.kare); this.kare = 0; this.hiz = 0; }
  /** Sönümlü yay: başlangıç hızını taşır, durağı aşmadan oturur. */
  git(hedef: number, hiz = this.hiz, w = .0085): void {
    this.dur(); const A = this.x - hedef, B = hiz + w * A, t0 = performance.now();
    const adim = (): void => {
      const t = performance.now() - t0, e = Math.exp(-w * t); this.x = hedef + (A + B * t) * e; this.hiz = (B - w * (A + B * t)) * e;
      if (t > 60 && Math.abs(this.x - hedef) < .7 && Math.abs(this.hiz) < .02) { this.kare = 0; this.hiz = 0; this.x = hedef; this.ciz(hedef); this.durdu(); return; }
      this.ciz(this.x); this.kare = requestAnimationFrame(adim);
    };
    this.kare = requestAnimationFrame(adim);
  }
  /** Parmak şeridi `x` noktasına çekti. t: parmağın değdiği an (olayın saati); yavaş cihazda geç işlenen itiş de hızını korur. */
  cek(x: number, t = performance.now()): void { this.dur(); const s = x < 0 ? lastik(x, this.V) : x > this.son ? this.son + lastik(x - this.son, this.V) : x; this.iz.push([t, s]); while (this.iz.length > 2 && t - this.iz[0][0] > 90) this.iz.shift(); this.x = s; this.ciz(s); }
  birak(simdi = performance.now()): void {
    const l = this.iz, a = l[0], b = l[l.length - 1]; this.iz = []; const v = a && b && b[0] > a[0] && simdi - b[0] < 80 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
    const ic = Math.min(this.son, Math.max(0, this.x)); this.git(durakBul(ic, v, this.durak), v);
  }
}
