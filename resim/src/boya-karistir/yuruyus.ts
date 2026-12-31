/** Boya Karıştır · Salyangozun yolu (saf mantık): masada, kâğıtta kalır; izi kavanozları örtmez, masanın ön çizgisine binmez. */
export interface Yer2 { x: number; y: number }
/** `rafSonu`: son kavanozun sağ kenarı, `rafOnu`: kavanozların bastığı çizgi, `on`: masanın ön kenarı. */
export interface MasaOlcusu { rafSonu: number; rafOnu: number; on: number }
/** İzin yarı eni (çizgisiyle) ve ayak noktasından ne kadar yukarıda aktığı. */
export const IZ_YARI = 33, IZ_YUKARI = 12;
const sinirla = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** `ust`, `alt`: kavanozların önünden geçen dar geçit. `gecer`: iz oraya sığar; sığmazsa salyangoz `sag`da, kavanozun yanında durur. */
export function gecit({ rafSonu, rafOnu, on }: MasaOlcusu) { const ust = rafOnu + 14 + IZ_YARI + IZ_YUKARI, alt = on - 3 - IZ_YARI + IZ_YUKARI, gecer = ust <= alt; return { ust, alt, gecer, sag: rafSonu + (gecer ? IZ_YARI + 20 : 110) }; }
const kagitta = (n: Yer2) => n.x > 960 && n.x < 1690 && n.y < 885;
/** Dokunulan yere giderken sıradaki nokta. Kâğıda alt kenarından çıkar, oradan iner; kavanozların önüne ancak geçidin boyuna inince girer. `ara`: uğranacak yer, orada durulmaz. */
export function siradaki(k: Yer2, n: Yer2, m: MasaOlcusu): Yer2 & { ara?: boolean } {
  const g = gecit(m), h = kagitta(n) ? { x: sinirla(n.x, 1070, 1580), y: sinirla(n.y + 20, 330, 1000) } : { x: sinirla(n.x, g.gecer ? 130 : g.sag, 1800), y: sinirla(n.y + 16, 945, g.alt) }; if (h.x < g.sag) h.y = Math.max(h.y, g.ust);
  const ustte = k.y < 890, disarda = (x: number) => x < 1060 || x > 1590;
  if (g.gecer && k.x < g.sag && h.y < g.ust) return { x: g.sag + 14, y: g.ust, ara: true };
  if (h.y < 890 !== ustte && (disarda(k.x) || disarda(h.x)) && (ustte || disarda(k.x))) return { x: sinirla(ustte ? k.x : h.x, 1080, 1570), y: ustte ? 940 : 935, ara: true };
  if (g.gecer && h.x < g.sag && k.x >= g.sag && k.y < g.ust - 1) return { x: g.sag + 14, y: g.ust, ara: true };
  return h;
}
/** Adımı masada tutar: hızla dönerken de kavanozların önündeki geçitten ve masadan çıkmaz. */
export function adimla(once: Yer2, x: number, y: number, m: MasaOlcusu): Yer2 {
  const g = gecit(m); y = Math.min(y, Math.max(g.alt, once.y)); if (x >= g.sag) return { x, y }; if (!g.gecer) return { x: Math.max(x, Math.min(g.sag, once.x)), y };
  return y >= g.ust - 1 ? { x, y } : once.x >= g.sag ? { x: g.sag, y } : { x, y: Math.max(y, Math.min(g.ust, once.y)) };
}
/** İz bu noktada masada ve kâğıtta kalır, kavanozları örtmez. */
export const izOlur = (n: Yer2, m: MasaOlcusu) => { const g = gecit(m); return n.y <= g.alt - IZ_YUKARI && (n.x >= g.sag - 20 || n.y >= g.ust - IZ_YUKARI - 1); };

interface IzNoktasi extends Yer2 { r: number; ux: number; uy: number }
interface UcEki { l: IzNoktasi[]; uc: IzNoktasi }
/** Eskisine paralel, bundan yakın geçen iz: `TUT`a kadar onun üstüne oturur, değilse yanına yaslanır. `UC`: duran iz bu kadar yakındaki eski ucu da örter. */
const YAKIN = 64, TUT = 38, UC = 45, ESNE = 8, KAY = 1.5, EGIM = Math.cos(Math.PI / 6);
/**
 * Boyanın aktığı çizgi. Salyangoz eski bir izin boyunca, az yanından yürürse iz onun tam üstüne oturur (bütün eni karışır) ya da tam yanına yaslanır:
 * kenarda ince renk şeritleri doğmaz. Kesip geçen iz olduğu gibi kalır. Kayma yavaştır, salyangozun gövdesinin altında olur.
 */
export class IzYolu {
  private readonly n: IzNoktasi[] = []; private kx = 0; private ky = 0; private tuttu = false; private yon?: Yer2; private son?: IzNoktasi;
  /** `yakin`: süren izin bu kadar son noktası kendisi sayılmaz. */
  constructor(private readonly yakin = 34) {}
  private readonly uclar: IzNoktasi[] = []; private sonDonus?: IzNoktasi;
  /** Yeni iz, öncekinin bittiği noktadan başlar. */
  basla() { this.yon = undefined; return this.son; }
  /** İzin durduğu ya da geri döndüğü `s`nin az ötesinde eski bir izin ucu varsa oraya dek eklenecek noktalar ve o uç: uçta ince bir ay kalmaz. */
  private ucaDek(s: IzNoktasi): UcEki | undefined {
    const uz = (u: IzNoktasi) => Math.hypot(u.x - s.x, u.y - s.y), uc = this.uclar.filter((u) => uz(u) < UC).sort((a, b) => uz(a) - uz(b))[0]; if (!uc) return; const d = uz(uc), kac = Math.max(1, Math.ceil(d / 4));
    return { uc, l: Array.from({ length: kac }, (_, i) => { const p = (i + 1) / kac; return { x: s.x + (uc.x - s.x) * p, y: s.y + (uc.y - s.y) * p, r: s.r + (uc.r - s.r) * p, ux: d > 1 ? (uc.x - s.x) / d : s.ux, uy: d > 1 ? (uc.y - s.y) / d : s.uy }; }) };
  }
  /** Son adımda geri dönüldüyse dönüş yerinin eki. */
  donus?: UcEki;
  /** İz durdu. */
  bitir(): UcEki | undefined { const s = this.son, e = s && this.ucaDek(s); if (!s) return; if (!e) { this.uclar.push(s); return; } this.kx += e.uc.x - s.x; this.ky += e.uc.y - s.y; this.n.push(...e.l); this.son = e.l[e.l.length - 1]; return e; }
  /** Salyangoz bir adım daha (dx, dy) giderek `p`ye geldi; `r`: izin yarı eni. Boyanın yerini ve yarı enini verir. */
  adim(p: Yer2, dx: number, dy: number, r: number, olur: (n: Yer2) => boolean): IzNoktasi {
    const y = this.yon ?? { x: dx, y: dy }, hx = y.x * 0.8 + dx * 0.2, hy = y.y * 0.8 + dy * 0.2, h = Math.hypot(hx, hy) || 1; this.yon = { x: hx, y: hy }; const ux = hx / h, uy = hy / h;
    let q: IzNoktasi | undefined, en = YAKIN ** 2; for (let i = this.n.length - this.yakin; i >= 0; i--) { const o = this.n[i], d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2; if (d < en && Math.abs(o.ux * ux + o.uy * uy) > EGIM) { en = d; q = o; } }
    let vx = 0, vy = 0; if (q) {
      const o = (p.x - q.x) * -q.uy + (p.y - q.y) * q.ux, yan = (o < 0 ? -1 : 1) * (q.r + r), hedef = (k: number) => ({ x: p.x - -q!.uy * (o - k), y: p.y - q!.ux * (o - k) });
      this.tuttu = Math.abs(o) < TUT + (this.tuttu ? ESNE : 0) || !olur(hedef(yan)); const t = hedef(this.tuttu ? 0 : yan); vx = t.x - p.x; vy = t.y - p.y;
    } else this.tuttu = false;
    const ax = vx - this.kx, ay = vy - this.ky, a = Math.hypot(ax, ay), k = Math.min(1, KAY / (a || 1)); this.kx += ax * k; this.ky += ay * k;
    const x = p.x + this.kx, yy = p.y + this.ky, u = q ? Math.max(0, 1 - Math.hypot(x - q.x, yy - q.y) / 14) : 0, s = this.son, bx = s ? x - s.x : ux, by = s ? yy - s.y : uy, b = Math.hypot(bx, by);
    const son = { x, y: yy, r: q ? r + (q.r - r) * Math.min(1, u * 1.6) : r, ux: b > 0.5 ? bx / b : ux, uy: b > 0.5 ? by / b : uy }; if (!this.n.length) this.uclar.push(son); this.n.push(son);
    const g = this.n[this.n.length - 13], tepe = this.n[this.n.length - 7]; this.donus = undefined; if (g && g.ux * son.ux + g.uy * son.uy < -0.4 && (!this.sonDonus || Math.hypot(this.sonDonus.x - x, this.sonDonus.y - yy) > 60)) { this.sonDonus = tepe; this.donus = this.ucaDek(tepe); if (!this.donus) this.uclar.push(tepe); } // geri döndüğü yer de uçtur
    return (this.son = son);
  }
}
