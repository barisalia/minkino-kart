import type { Nokta, Sayfa } from './sahne';
/**
 * Duruşları tek tuvale çizilen karakter ya da eşya. Çok sayıda büyük resim ayrı ayrı ekranda dururken telefonda parçalar bir an kayboluyordu;
 * burada ekranda yalnız bir tuval vardır, öbür duruşlar bellekte bekler. (x, y) çizimin alt ortasıdır.
 */
export class TuvalKisi {
  readonly el = document.createElement('div'); private tuval = document.createElement('canvas'); private c = this.tuval.getContext('2d')!; private durus: Record<string, [HTMLImageElement, number, number]> = {}; private w = 0; private h = 0; x = 0; y = 0; simdi = '';
  /** duruslar: durumun adı → çizimin adı. ilk: sayfa çevrilirken hazır olması gereken duruş. */
  constructor(private s: Sayfa, duruslar: Record<string, string>, ilk: string, olc = 1) {
    this.el.className = 'tuval-kisi'; s.sahne.append(this.el); this.el.append(this.tuval);
    for (const [d, ad] of Object.entries(duruslar)) { const r = s.resim(ad), [w, h] = s.olcu(ad).map((v) => v * olc); if (d !== ilk) r.style.visibility = 'hidden'; this.w = Math.max(this.w, w); this.h = Math.max(this.h, h); this.durus[d] = [r, w, h]; r.addEventListener('load', () => { if (d === this.simdi) this.ciz(); }); }
    Object.assign(this.tuval.style, { width: this.w + 'px', height: this.h + 'px', left: -this.w / 2 + 'px', top: -this.h + 'px' });
  }
  /** '' : hiçbir şey görünmez. */
  poz(d: string): void { if (d === this.simdi) return; this.simdi = d; this.ciz(); }
  koy(x: number, y: number, z?: number): this { this.x = x; this.y = y; Object.assign(this.el.style, { left: x + 'px', top: y + 'px' }); if (z !== undefined) this.el.style.zIndex = String(z); return this; }
  get yer(): Nokta { return [this.x, this.y]; }
  /** Alt ortasından ezilip uzar: e yatay, b dikey, a eğilme (derece), y yukarı-aşağı. */
  bas(e = 0, b = 0, a = 0, y = 0, x = 0): void { this.el.style.transform = `translate(${x}px,${y}px) skewX(${a}deg) scale(${1 + e},${1 + b})`; }
  duz(): void { this.el.style.transform = ''; }
  /** Tuvalin çözünürlüğü ekrandaki boyuna uyar; ekran dönünce `ciz` yeniden çağrılır. */
  ciz(): void {
    const o = Math.min(1, Math.max(.4, this.s.oran * devicePixelRatio)), tw = Math.round(this.w * o), th = Math.round(this.h * o); /* boş tuval 300×150 gelir: eni rastlantıyla tutsa da boyuna ayrıca bakılır */ if (Math.abs(this.tuval.width - tw) > 2 || Math.abs(this.tuval.height - th) > 2) { this.tuval.width = tw; this.tuval.height = th; } else this.c.clearRect(0, 0, this.tuval.width, this.tuval.height);
    const q = this.durus[this.simdi]; if (!q?.[0].naturalWidth) return; const [r, w, h] = q, k = this.tuval.width / this.w; this.c.imageSmoothingQuality = 'high'; this.c.drawImage(r, (this.w - w) / 2 * k, (this.h - h) * k, w * k, h * k);
  }
}
