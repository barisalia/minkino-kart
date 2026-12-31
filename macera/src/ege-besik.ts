/** Beşiğin yastığı, örtüsü ve bebeği tek gövde olarak kızağın üstünde döner.
 *  Tutarken eli izler. Bırakınca o anki yön ve hızla yavaşlayarak dinlenir.
 */
export class BesikHareketi {
  aci = 0;
  private hiz = 0;
  private hedef: number | null = null;
  private yon = -1;

  tut() {
    this.hedef = this.aci;
  }
  kaydir(dx: number, en: number) {
    if (this.hedef === null) return;
    this.hedef = Math.max(-6,Math.min(6,this.hedef + 25 * dx / Math.max(80,en)));
  }
  birak() {
    this.hedef = null;
  }
  vurus(guc = 1) {
    if (this.hedef !== null) return;
    this.hiz = this.yon * 24 * guc;
    this.yon = -this.yon;
  }
  adim(dt: number) {
    const elde = this.hedef !== null;
    const k = elde ? 610 : 39;
    const fren = elde ? 43 : 5.3;
    const n = Math.max(1, Math.ceil(dt * 120));
    const d = dt / n;
    for (let i=0;i<n;i++) {
      this.hiz += ((this.hedef ?? 0) - this.aci) * k * d - fren * this.hiz * d;
      this.aci = Math.min(6,Math.max(-6,this.aci + this.hiz*d));
    }
    if (!elde && Math.abs(this.aci)<.015 && Math.abs(this.hiz)<.08) {
      this.aci = 0;
      this.hiz = 0;
    }
    return this.aci;
  }
}
