/** Bukalemun: boyayı uzun diliyle yalar, renk ağzından kuyruğuna yürür; kâğıtla aynı renge gelince yalnız gözleri kalır. */
import { Canli } from './canli';
import { BUKALEMUN } from './canli-kareleri';
import { css, kalinCiz, kalinlik, karma, type Rgb } from './kase';
import { boyali } from './damla';
import { bilgi } from './paket';
import { Parca, ara, bekle, cikis, gorsel, oynat, tuval, type Nokta } from './sahne';
import { efekt } from './ses';

const HAT: Rgb = [12, 10, 10], BEYAZ: Rgb = [255, 255, 255], SUT: Rgb = [205, 222, 242]; // SUT: beyaz gövdede yürüyen beyazın önü, yoksa hiçbir şey görünmez
/** Yürüyen boyanın önündeki saf boya kuşağı: arkasında karışmış renk durur. */
const KUSAK = 86, UZAK = 760;
/** Küçülünce çizgisi öbür dostlardan ince kalır: kıvrık kuyruğunun halkaları birbirine yapışmaz. */
const INCE = 3;
const yer = (bilgi as unknown as { bukalemunYer: { agiz: number[][]; goz: number[][] } }).bukalemunYer;

/** Dil iki parçadır: boyu uzayan gövde ve yapışkan uç. */
class Dil {
  private readonly govde = gorsel('bukalemun-dil', BUKALEMUN.dil.w, 15); private readonly uc = gorsel('bukalemun-dil-uc', BUKALEMUN.dil.uc, 15);
  /** Değdiği yerde yassılan uç. */
  private readonly yassi = gorsel('bukalemun-dil-yassi', BUKALEMUN.dil.uc, 15);
  constructor() { for (const i of [this.govde, this.uc, this.yassi]) { i.style.transformOrigin = '0 0'; i.style.visibility = 'hidden'; } }
  /** Ağızdan `m` uca `n`; kökü boğazın arkasına girer, orada canlının başı onu örter. `kalin`: canlının ölçeğine göre. Kısayken sıkışmaz, kesilir: sıkışan resmin çizgisi bulanıklaşır. */
  koy(m: Nokta, n: Nokta, kalin: number, degdi = false) {
    const { w, h, uc, ucH, kok, yassi } = BUKALEMUN.dil, kay = degdi ? yassi : 0, bag = BUKALEMUN.dil.bag - kay, dx = m.x - n.x, dy = m.y - n.y, boy = Math.max(1, Math.hypot(dx, dy) / kalin + kok - bag), a = Math.atan2(dy, dx), bas = `translate(${n.x}px,${n.y}px) rotate(${a}rad) `;
    this.govde.style.transform = bas + `translate(${bag * kalin}px,${(-h / 2) * kalin}px) scale(${kalin * Math.max(1, boy / w)},${kalin})`; this.govde.style.clipPath = `inset(0 ${Math.max(0, w - boy)}px 0 0)`;
    (degdi ? this.yassi : this.uc).style.transform = bas + `scale(${kalin}) translate(${-uc / 2 - kay}px,${-ucH / 2}px)`; this.goster(true, degdi);
  }
  goster(v: boolean, degdi = false) { this.govde.style.visibility = v ? '' : 'hidden'; this.uc.style.visibility = v && !degdi ? '' : 'hidden'; this.yassi.style.visibility = v && degdi ? '' : 'hidden'; }
  /** Görünmeden bir kez çizilir: ilk uzanışta ekran kartı resimleri o an hazırlayıp kareyi takmaz. */
  async isin(m: Nokta, n: Nokta, kalin: number) { const l = [this.govde, this.uc, this.yassi]; await Promise.all(l.map((i) => i.decode().catch(() => {}))); for (const i of l) i.style.opacity = '0.01'; for (const v of [false, true]) { this.koy(m, n, kalin, v); await bekle(40); } this.goster(false); for (const i of l) i.style.opacity = ''; }
  sil() { this.govde.remove(); this.uc.remove(); this.yassi.remove(); }
}

export class Bukalemun extends Canli {
  private readonly is = tuval(this.p.w, this.p.h); private readonly cs = tuval(this.p.w, this.p.h); private readonly dil = new Dil();
  /** Dilin üstüne gelen baş: üst dudak ile yanak. Alt çene ve ağzın içi dilin altında kalır. */
  private readonly ust = tuval(this.p.w, this.p.h);
  private govde: Rgb = BEYAZ; private gizli = 0;
  /** Ağızdan yayılan (`ters`: ağza çekilen) boya. */
  private dalga?: { r: number; renk: Rgb; taze?: Rgb };
  constructor(renk: Rgb = BEYAZ, z = 14) { super('bukalemun', [renk, renk, renk], z, false); /* boyası ekran kartında birleşir: işlemcideki tuvale geri okumak kareyi takıyordu */ this.govde = renk; const [e] = this.ust; e.className = 'sessiz'; e.style.zIndex = String(z + 2); e.style.transformOrigin = '0 0'; e.style.visibility = 'hidden'; this.el.after(e); this.yenile(); }
  protected override resmet(v: ImageBitmap[]) {
    if (!this.is) return; const { ctx, dalga, gizli } = this, { width: w, height: h } = this.el, { w: W, h: H } = this.p, [c, g] = this.is; ctx.clearRect(0, 0, w, h);
    if (gizli < 1) {
      g.globalCompositeOperation = 'copy'; g.drawImage(v[0], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = css(this.govde); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-atop';
      if (dalga) { const [x, y] = yer.agiz[this.i]; for (const [r, renk] of [[dalga.r, dalga.taze ?? dalga.renk], [dalga.r - KUSAK, dalga.renk]] as const) if (r > 0) { g.fillStyle = css(renk); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
      g.globalCompositeOperation = 'source-over'; let hat: CanvasImageSource = v[1];
      if (gizli) { const [k, m] = this.cs; m.globalCompositeOperation = 'copy'; m.drawImage(v[1], 0, 0); m.globalCompositeOperation = 'source-in'; m.fillStyle = css(karma(HAT, this.govde, gizli)); m.fillRect(0, 0, W, H); hat = k; }
      kalinCiz(g, hat, kalinlik(7.2, this.olcek, INCE), W, H); ctx.drawImage(c, 0, 0, w, h);
    }
    ctx.drawImage(v[2], 0, 0, w, h);
  }
  /** Odada: üstüne sıçrayan boya bütün gövdesini değiştirir. */
  override boyan(r: readonly Rgb[]) { [this.govde] = r; this.yenile(); }
  private noktada(x: number, y: number): Nokta { const [mx, my] = this.k.merkez, o = (this.w * this.kat) / this.p.w; return { x: this.x + (x - mx) * o * this.yon, y: this.y + (y - my) * o }; }
  get agiz() { const [x, y] = yer.agiz[this.i]; return this.noktada(x, y); }
  /** İki gözünün ortası. */
  get goz() { const [a, b, c, d] = yer.goz[this.i]; return this.noktada((a + c) / 2, (b + d) / 2); }
  /** Çizgisi de kâğıdın rengine döner (1: yalnız gözleri görünür). */
  gizle(p: number) { this.gizli = p; this.yenile(); }

  private dilde(v: boolean) {
    const [e, c] = this.ust; if (v) { const { w, h } = this.p, [x, y] = yer.agiz[this.i], sol = x - 11; c.clearRect(0, 0, w, h); c.save(); c.beginPath(); c.rect(0, 0, w, y); c.rect(sol, y, w - sol, h - y); c.clip(); c.drawImage(this.is[0], 0, 0); c.restore(); e.style.transform = this.el.style.transform; }
    e.style.visibility = v ? '' : 'hidden'; if (!v) this.dil.goster(false);
  }
  /** Dilin ucu ilk bu kadar önde görünür (0–1): kökü ağzın içinde kalır, uç yanağa taşmaz. */
  private ilk(h: Nokta) { const m = this.agiz; return Math.min(0.6, (BUKALEMUN.dil.cikis * this.w) / this.p.w / Math.hypot(h.x - m.x, h.y - m.y)); }
  /** Dili ve başı saklambaçtan önce hazırlanır. */
  async isin(h: Nokta) { const [e] = this.ust; e.style.opacity = '0.01'; this.dilde(true); await this.dil.isin(this.agiz, h, (this.w / this.p.w) * BUKALEMUN.dil.kalin); this.dilde(false); e.style.opacity = ''; }
  private async agzi(ac: boolean) { const [bas, acik] = BUKALEMUN.dilKare; await oynat(ac ? 230 : 260, (p) => this.kare(Math.round(ac ? ara(bas, acik, p) : ara(acik, bas, p))), (p) => p); }
  /** Dilini uzatır, değince ucu yassılır ve `degdi` çağrılır; `boya` varsa dilinin ucunda gelir. Ağzı kapanınca çözülür, yutkunması arkadan sürer. */
  async yala(yer_: () => Nokta, degdi: () => void, boya?: Rgb) {
    await this.agzi(true); const kalin = (this.w / this.p.w) * BUKALEMUN.dil.kalin, h = yer_(), ilk = this.ilk(h), uzan = async (ms: number, a: number, b: number, d?: Parca) => oynat(ms, (p) => { const m = this.agiz, h = yer_(), q = ara(a, b, p), n = { x: ara(m.x, h.x, q), y: ara(m.y, h.y, q) }; this.dil.koy(m, n, kalin, a === b); d?.koy({ ...n, a: 90 }); }, a < b ? cikis : (p) => p * p); // hedef kıpırdarsa (Kino'nun burnu) dil onu izler
    const d = boya && new Parca('bulut-damla', 74, 98, 16, 'Damla'); if (d) { d.acik(false); d.goster(false); boyali(d, boya); d.koy({ ...h, o: 0.72 }); }
    this.dilde(true); efekt('dil'); await uzan(190, ilk, 1); degdi(); d?.goster(true); await uzan(150, 1, 1, d); await uzan(210, 1, ilk, d); this.dilde(false); d?.el.remove();
    const [, acik, son] = BUKALEMUN.dilKare; void this.oynatKlip([acik + 1, son, 16]);
  }
  /** Sözsüz ipucu: dilini gereken kavanozun üstüne uzatır, titretir, değmeden geri çeker. */
  async ipucu(h: Nokta) {
    await this.agzi(true); this.dilde(true); const m = this.agiz, ilk = this.ilk(h), kalin = (this.w / this.p.w) * BUKALEMUN.dil.kalin; await oynat(1500, (p) => { const q = ara(ilk, 1, cikis(Math.min(1, p * 4, (1 - p) * 5))); this.dil.koy(m, { x: ara(m.x, h.x, q), y: ara(m.y, h.y, q) + (p > 0.25 && p < 0.8 ? 14 * Math.sin(p * 46) : 0) }, kalin); }, (p) => p);
    this.dilde(false); await this.agzi(false); this.dongu();
  }
  /** Boya ağzından bütün gövdeye yürür: önde yaladığı boya, arkasında karışımı. */
  async renklen(taze: Rgb, renk: Rgb, ms = 1250) { if (css(taze) === css(this.govde)) taze = SUT; this.dalga = { r: 0, renk, taze }; await oynat(ms, (p) => { this.dalga = { r: (UZAK + KUSAK) * p, renk, taze }; this.yenile(); }, (p) => p); this.dalga = undefined; this.govde = renk; this.yenile(); }
  /** Hapşırınca boya kuyruğundan ağzına çekilir, altından `renk` çıkar. */
  async bosal(renk: Rgb) { const eski = this.govde; this.govde = renk; await oynat(620, (p) => { this.dalga = { r: UZAK * (1 - p), renk: eski, taze: eski }; this.yenile(); }, (p) => p); this.dalga = undefined; this.yenile(); }
  override sil() { this.dil.sil(); this.ust[0].remove(); super.sil(); }
}
