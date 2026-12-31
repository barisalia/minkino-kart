/** Kâğıt kitap gibi katlanır: sağ yarı parmağı izler, sol yarının üstüne kapanır, bastırılır, açılır. Sürpriz kanada dokununca iki yarı da kıvrılıp geri döner. */
import { ara, cikis, oynat, resim, tuval, yumusak, type Nokta } from './sahne';

/** Katlama çizgisi (resmin ortası) ve kâğıdın ölçüsü. */
export const KAT = 376; const W = 760, H = 870, UZAK = 2600, /** Arka yüzün eni: krem, dört kenarı çizgili. */ ARKA = 380;
/** Dik duruşa bu kadar yakın açılar atlanır: kâğıt incecik kalınca kenarları sivri uç gibi taşar. Kalkan yarı, altındakinin üstüne bu kadar biner: arada ek çizgisi görünmez. */
const DIK = 8, BINDIR = 3;
export const KATLI_ORTA = { x: 205, y: 470 };

export class Katlama {
  private readonly kapak = document.createElement('div');
  private readonly on = tuval(W - KAT, H);
  private readonly arka = new Image();
  private readonly sirt = new Image();
  /** Kâğıda değen her parmak; yalnız gerçekten çeken biri (etkin) kâğıdı oynatır, duran avuç oynatmaz. */
  private readonly parmaklar = new Map<number, { g: number; x: number; yol: number }>(); private etkin?: number;
  /** Çocuk kâğıdı oynattı (yardım eli bunu sıfırlar). */
  oynadi = false;
  private tamam?: (katlandi: boolean) => void;
  private no = 0;
  aci = 0;
  /** Kalkan yarı; kıvrılma sürerken numarası. */
  private yan: 'sol' | 'sag' = 'sag'; private kivrim = 0; private kivriliyor = false;
  /** `govde`: kâğıdın düz hâli (katlanırken yalnız sol yarısı görünür), `golge`: duvardaki gölgesi. */
  constructor(el: HTMLElement, private readonly govde: HTMLElement, private readonly golge: HTMLElement, private readonly fotograf: (g: CanvasRenderingContext2D) => void) {
    this.arka.src = resim['kagit-arka']; this.sirt.src = resim['kagit-sirt'];
    this.kapak.style.cssText = `position:absolute;top:0;height:${H}px;overflow:hidden;pointer-events:none;visibility:hidden;will-change:transform`;
    this.on[0].style.cssText = 'position:absolute;left:0;top:0'; this.arka.style.cssText = `position:absolute;top:0;width:${ARKA}px;height:${H}px;visibility:hidden`; this.yanKur('sag');
    this.sirt.style.cssText = `position:absolute;left:${KAT - 8}px;top:0;width:16px;height:${H}px;pointer-events:none;visibility:hidden`;
    this.kapak.append(this.arka, this.on[0]); el.append(this.kapak, this.sirt);
  }
  private yanKur(y: 'sol' | 'sag') { this.yan = y; const sag = y === 'sag'; Object.assign(this.kapak.style, { left: (sag ? KAT : 0) + 'px', width: (sag ? W - KAT : KAT) + 'px', transformOrigin: sag ? '0 50%' : '100% 50%' }); Object.assign(this.arka.style, { left: (sag ? KAT - ARKA : 0) + 'px', transform: sag ? 'scaleX(-1)' : '' }); }
  /** Kalkacak yarının o anki yüzü. */
  cek() { const g = this.on[1]; g.clearRect(0, 0, W, H); g.save(); if (this.yan === 'sag') g.translate(-KAT, 0); this.fotograf(g); g.restore(); }
  koy(a: number) {
    this.aci = a = Math.max(0, Math.min(180, a)); if (Math.abs(a - 90) < DIK) a = a < 90 ? 90 - DIK : 90 + DIK; const acik = a < 0.3, pay = a < 60 ? BINDIR : 0, s = Math.sin((a * Math.PI) / 180), sag = this.yan === 'sag', kes = (en: number) => (sag ? `inset(-60px ${en - pay}px -60px -60px)` : `inset(-60px -60px -60px ${en - pay}px)`), en = sag ? W - KAT : KAT;
    this.kapak.style.visibility = acik ? 'hidden' : 'visible'; this.sirt.style.visibility = a > 60 ? 'visible' : 'hidden';
    this.govde.style.clipPath = acik ? '' : kes(en);
    this.golge.style.clipPath = acik ? '' : kes(en * (1 - Math.max(0, Math.cos((a * Math.PI) / 180))));
    this.kapak.style.transform = `perspective(${UZAK}px) rotateY(${sag ? -a : a}deg)`; this.kapak.style.filter = s > 0.02 ? `brightness(${1 - 0.1 * s})` : '';
    this.on[0].style.visibility = a < 90 ? 'inherit' : 'hidden'; this.arka.style.visibility = a < 90 ? 'hidden' : 'inherit';
  }
  git(h: number, ms: number, egri = yumusak) { const b = this.aci, n = ++this.no; return oynat(ms, (p) => { if (n === this.no) this.koy(ara(b, h, p)); }, egri); }
  /** "Burası katlanınca boyanacak": fırçadan kaçan yarı öbürünün üstüne doğru kıvrılır, göz kırpar gibi bir daha kalkıp yerine iner. */
  async kivril(yan: 'sol' | 'sag') {
    if (this.kivriliyor || this.tamam || this.aci > 0) return; const ben = ++this.kivrim; this.kivriliyor = true; this.yanKur(yan); this.cek();
    for (const [h, ms, e] of [[66, 300, cikis], [44, 170, yumusak], [62, 170, yumusak], [0, 340, yumusak]] as const) { await this.git(h, ms, e); if (ben !== this.kivrim) return; }
    this.kivriliyor = false; this.yanKur('sag');
  }
  /** Kâğıdın kenarı kendiliğinden kalkıp iner: "beni katla". */
  async kipirda() { const bos = () => this.etkin === undefined && !!this.tamam; if (!bos() || this.aci > 1) return; await this.git(26, 420); if (bos()) await this.git(0, 420); }
  /** Katlı kâğıt aralanıp kapanır: "üstüne bastır". */
  private aralik = 0;
  async arala() { const n = ++this.aralik; await this.git(126, 430); if (n === this.aralik) await this.git(180, 330); }
  /** Bastırıldı: aralık kalmaz. */
  kapan() { this.aralik++; return this.git(180, 90); }
  /** Süren kıvrılmayı bırakıp kâğıdı baştan sona katlar. */
  katla(ms: number) { this.kivrim++; this.kivriliyor = false; this.yanKur('sag'); this.cek(); return this.git(180, ms); }
  /** Çocuk kapatana kadar bekler; katlamaktan vazgeçilirse false. */
  kapansin() { this.kivrim++; this.kivriliyor = false; this.no++; this.koy(0); this.yanKur('sag'); this.cek(); this.parmaklar.clear(); this.etkin = undefined; return new Promise<boolean>((t) => { this.tamam = t; }); }
  /** Çocuk katlamak yerine başka boya seçti: kâğıt düzleşir. */
  vazgec() { const f = this.tamam; if (!f) return; this.tamam = this.etkin = undefined; this.parmaklar.clear(); void this.git(0, 160); f(false); }
  get bekliyor() { return !!this.tamam; }

  /** `n`: kâğıt tuvalinde parmağın yeri. */
  tut(id: number, n: Nokta) { if (this.tamam) this.parmaklar.set(id, { g: Math.max(110, Math.min(W - KAT - 20, Math.abs(n.x - KAT))), x: n.x, yol: 0 }); }
  surukle(id: number, n: Nokta) {
    const t = this.parmaklar.get(id); if (!t) return; t.yol = Math.abs(n.x - t.x); const e = this.etkin === undefined ? undefined : this.parmaklar.get(this.etkin);
    if (this.etkin !== id && t.yol > (e ? e.yol + 40 : 14)) { this.etkin = id; this.no++; } if (this.etkin !== id) return; // hafif kayan avuç, çeken parmağa yer verir
    this.oynadi = true; const x = n.x - KAT; if (x >= t.g) return this.koy(0);
    // parmağın altındaki kâğıt noktası parmakta kalır
    let a = 6, b = 180; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, r = (m * Math.PI) / 180; if ((t.g * Math.cos(r) * UZAK) / (UZAK - t.g * Math.sin(r)) > x) a = m; else b = m; }
    this.koy(a);
  }
  async birak(id: number, n?: Nokta) {
    const t = this.parmaklar.get(id); if (!t) return; this.parmaklar.delete(id); if (this.etkin === id) this.etkin = undefined; else if (this.etkin !== undefined || !n || !this.tamam) return; // başka parmak çekerken kalkan avuç bir şey yapmaz
    if (this.aci < 58 && !(n && Math.abs(n.x - t.x) < 14)) return void this.git(0, 260); // yarı yolda bırakılan geri yaylanır; yalnız dokunulan kendi katlanır
    const bitti = this.tamam; this.tamam = undefined; await this.git(180, 200 + (180 - this.aci) * 2.6); bitti?.(true);
  }
}
