/**
 * Serbest boyama: kâğıt boş gelir, çocuk dilediği renkle dilediği yeri boyar; boyalar değdiği yerde karışır.
 * Yeterince boyanınca boyanın içinden bir canlının çizgisi belirir; canlı, altındaki boyanın kendisiyle uyanır, boş kalan yeri en yakın boyayla dolar. Boyanan resim bantlanıp duvarda kalır.
 */
import { Akis, canliRenkleri, sonuc, type Boya } from './boya-karistir';
import { FircaIzi, YARI, fircaIziHazir } from './firca-izi';
import { karma, type Rgb } from './kase';
import type { Kagit } from './kagit';
import { renkOf } from './masa';
import { ara, bekle, ekran, herKare, oynat, resim, sagKenar, sahne, tazelenince, tuval, ustBosluk, yumusak, type Nokta } from './sahne';
import { efekt } from './ses';

const W = 760, H = 870, Q = 1.5, CIZGI = 7, KIRINTI = 420 * Q * Q;
/** Canlının bu kadarı en az iki renkle boyanınca (tek renkle biraz daha beklenir) ya da bu kadar süre boyayınca çizgisi belirir; sonra çocuk durunca uyanır. */
const YETER = 0.5, SURE = 38000, DURDU = 14000, AZ = 0.12, UYAN = 4500, EN_AZ = 7000, TEK_RENK = 18000, EN_COK = 26000;
/** Kâğıdın içi (çizgisinden biraz içeride): iz buranın dışına taşmaz, kenarda kesilmez. Parmak bundan `TASMA` kadar dışarı çıkınca sürüş biter. */
const IC = { x0: 51, y0: 138, x1: 704, y1: 829 }, TASMA = 34, PAY = YARI * 1.2, sinirla = (n: Nokta): Nokta => ({ x: Math.max(IC.x0 + PAY, Math.min(IC.x1 - PAY, n.x)), y: Math.max(IC.y0 + PAY, Math.min(IC.y1 - PAY, n.y)) });
/** Boyanın boş kâğıda bakan kenarı kendi renginin koyusudur: beyaz boya da görünür. */
const koyusu = (r: Rgb) => karma(r, [40, 24, 60], 0.2);
const kagitBant = new Image(); kagitBant.src = resim['kagit-bantli'];
let duvardaki: HTMLElement | undefined;

export class SerbestBoya {
  private readonly el: HTMLCanvasElement; private readonly g: CanvasRenderingContext2D; private readonly akis: Akis; private readonly birak: (() => void)[] = [];
  private son?: Boya; private uc?: Nokta; private readonly izler: FircaIzi[] = []; private kirli = false; private readonly gorulen = new Set<string>(); private readonly surulen = new Set<string>();
  /** Boyamanın başından ve son hareketten beri geçen süre, canlının boyanan payı. */
  private gecen = 0; bos = 0; private say = 0; oran = 0; basladi = false; belirdi = false; private belireli = 0; private bitti_ = false; private bit = () => {};
  readonly bitti = new Promise<void>((f) => { this.bit = f; });
  /** `karisti`: kâğıtta iki boya karıştı, bu renk çıktı. `mesgul`: fırça kapta, çalkalanıyor. */
  constructor(private readonly k: Kagit, private readonly boya: () => Boya | undefined, private readonly olay: { bosaldi: () => void; ilk: () => void; karisti: (b: Boya, n: Nokta) => void; surdu: () => void; belirdi: () => void; mesgul: () => boolean }) {
    [this.el, this.g] = tuval(W * Q, H * Q); this.akis = new Akis(W * Q, H * Q, CIZGI * Q, renkOf, true, koyusu); void fircaIziHazir(); void this.isin(); k.altina(this.el); k.serbestFirca = (o, n) => this.sur(o, n);
    this.birak.push(herKare((_, dt) => this.adim(dt)), tazelenince(() => this.ciz({ x: 0, y: 0, w: W * Q, h: H * Q })));
  }
  /** Çocuk boya seçerken: kâğıdın hattı kurulur, boya hesabı küçük bir yüzeyde ısınır; ilk sürüşte ikisi de hazırdır. */
  private async isin() {
    await bekle(300); await this.k.hatHazirla(); if (this.basladi) return; const a = new Akis(360, 240, CIZGI * Q, renkOf, true, koyusu), kalip = { w: 24, h: 24, a: new Uint8Array(576).fill(255) };
    for (const [n, b] of ([['sari'], ['mavi'], ['kirmizi']] as Boya[]).entries()) { a.basla(b); for (let i = 0; i < 30; i++) a.daire(40 + i * 9, 50 + n * 50, 48); a.damga(kalip, 320, 60 + n * 50, 60, 70, 0.4); await bekle(0); a.topla(KIRINTI); await bekle(0); const p = a.degisen(); if (p) a.goruntu(p); await bekle(0); if (this.basladi) return; }
  }
  private ciz(p = this.akis.degisen()) { if (!p || p.w <= 0 || p.h <= 0) return; const v = this.g.createImageData(p.w, p.h); this.akis.goruntu(p, v.data); this.g.putImageData(v, p.x, p.y); }
  /** Çocuk boya aldı ya da fırçasını yıkadı: canlı daha uyanmaz. */
  oyalandi() { this.bos = 0; }
  /** Fırça kâğıtta: `once` yoksa parmak şimdi indi. */
  private sur(once: Nokta | undefined, n: Nokta) {
    if (this.bitti_) return; const b = this.boya(); if (!b) { if (!once) this.olay.bosaldi(); return; }
    const disi = n.x < IC.x0 - TASMA || n.x > IC.x1 + TASMA || n.y < IC.y0 - TASMA || n.y > IC.y1 + TASMA, h = sinirla(n), i = once ? this.izler.findIndex((z) => { const o = sinirla(once); return Math.hypot(z.son.x - o.x, z.son.y - o.y) < 1; }) : -1; // her parmağın kendi izi
    if (disi) { if (i >= 0) { this.izler.splice(i, 1)[0].kaldir(); this.kirli = true; } return; }
    if (i < 0 || this.son !== b) { this.toparla(); this.akis.basla(b); this.son = b; this.surulen.add(sonuc(b).id); } if (!this.basladi) { this.basladi = true; this.olay.ilk(); }
    if (i < 0) this.izler.push(new FircaIzi(this.akis, Q, h)); else this.izler[i].uzat(h);
    this.kirli = true; this.bos = 0; this.uc = h; this.olay.surdu();
  }
  /** Fırçanın ucunda çıkan yeni karışım bir kez haber verilir. */
  private karisimBak() {
    const n = this.uc, s = this.son; if (!n || !s) return; for (const [x, y] of [[0, 0], [24, 0], [-24, 0], [0, 24], [0, -24]]) { const a = n.x + x, b = n.y + y; if (a < 0 || b < 0 || a >= W || b >= H) continue; const g = this.akis.boyasi(a * Q, b * Q); if (!g) continue; const { id } = sonuc(g); if (id === sonuc(s).id || this.gorulen.has(id) || g.length < 2) continue; this.gorulen.add(id); return this.olay.karisti(g, this.k.sahnede(n)); }
  }
  kaydet() {
    this.toparla();
    return { akis: this.akis.kaydet(), surulen: [...this.surulen], gorulen: [...this.gorulen], oran: this.oran };
  }

  yukle(kayit: ReturnType<SerbestBoya['kaydet']>) {
    if (!this.akis.yukle(kayit.akis)) return;
    for (const renk of kayit.surulen) this.surulen.add(renk);
    for (const renk of kayit.gorulen) this.gorulen.add(renk);
    this.oran = kayit.oran;
    this.basladi = true;
    this.ciz({ x: 0, y: 0, w: W * Q, h: H * Q });
  }
  /** Bu renk fırçada zaten söylendi. */
  duyuldu(b: Boya) { this.gorulen.add(sonuc(b).id); }
  /** Kalkan parmağın izi, basıldığı kareden bir sonraki karede altındakiyle birleşir; yeni iz daha önce gelirse hemen. */
  private toplanacak = false;
  private toparla() { if (!this.toplanacak) return; this.toplanacak = false; this.akis.topla(KIRINTI); this.kirli = true; }
  private adim(dt: number) {
    if (this.toplanacak) this.toparla();
    if (this.kirli) { this.kirli = false; this.ciz(); this.karisimBak(); }
    const tutuyor = this.k.tutuluyor; if (!tutuyor && this.uc) { this.uc = undefined; for (const z of this.izler.splice(0)) z.kaldir(); this.ciz(); this.toplanacak = true; }
    if (!this.basladi || this.bitti_) return; this.gecen += dt; if (tutuyor || this.olay.mesgul()) this.bos = 0; else this.bos += dt;
    if ((this.say += dt) > 400) { this.say = 0; const l = this.k.yerler; let d = 0; for (const { x, y } of l) if (this.akis.boyasi(x * Q, y * Q)) d++; this.oran = l.length ? d / l.length : 0; }
    if (!this.belirdi) { if ((this.oran > YETER && (this.surulen.size > 1 || this.gecen > TEK_RENK)) || (this.gecen > SURE && this.oran > AZ) || (this.bos > DURDU && this.oran > AZ)) { this.belirdi = true; this.bos = 0; void this.belir(); this.olay.belirdi(); } return; }
    this.belireli += dt; if (!tutuyor && !this.olay.mesgul() && ((this.bos > UYAN && this.belireli > EN_AZ) || this.belireli > EN_COK || (this.oran > 0.95 && this.bos > 1600 && this.belireli > 2600))) { this.bitti_ = true; this.bit(); }
  }
  /** Canlının çizgisi gözünün akıyla birlikte boyanın üstünde belirir. */
  private async belir() { const c = this.cizgi; if (c) { this.k.altina(c); c.style.opacity = '0'; void oynat(900, (p) => { c.style.opacity = String(p); }); } await this.k.hatBelirsin(); }
  /** Çizimin göz akları (canli.ts, `cizgiKati`); yüklenince verilir. */
  cizgi?: HTMLCanvasElement;
  /** Çocuğun boyasının kendisi, boş yerleri en yakın boyayla dolmuş; iş karelere bölünür. */
  async doku() {
    this.toparla(); let t = performance.now(); const nefes = () => (performance.now() - t > 5 ? bekle(0).then(() => { t = performance.now(); }) : undefined);
    const [c, g] = tuval(W, H), l = this.k.yerler, x0 = Math.max(0, Math.min(...l.map((n) => n.x)) - 30), x1 = Math.min(W, Math.max(...l.map((n) => n.x)) + 30), y0 = Math.max(0, Math.min(...l.map((n) => n.y)) - 30), y1 = Math.min(H, Math.max(...l.map((n) => n.y)) + 30), v = g.createImageData(x1 - x0, y1 - y0), yaz = await this.akis.doluSatirBol(Q, nefes); await bekle(0); t = performance.now();
    for (let y = y0; y < y1; y++) { yaz(x0, y, v.width, v.data, (y - y0) * v.width * 4); if (performance.now() - t > 6) { await bekle(0); t = performance.now(); } } g.putImageData(v, x0, y0); return c;
  }
  /** Canlının her parçasının rengi: orada en çok hangi boya varsa. */
  renkler(): Boya[] {
    const { kanal } = this.k.duzen, sayim = [0, 1, 2].map(() => new Map<string, { boya: Boya; kac: number }>());
    for (const { x, y, p } of this.k.yerler) { const b = this.akis.boyasi(x * Q, y * Q); if (!b) continue; const m = sayim[kanal[p]], { id } = sonuc(b), t = m.get(id); if (t) t.kac++; else m.set(id, { boya: b, kac: 1 }); }
    const r = canliRenkleri(sayim.map((m) => [...m.values()])); return kanal.map((c) => r[c]);
  }
  /** Boyanan resim kâğıttan kalkar, altında bantlı kâğıdı belirir, duvara konar; resim yerindeyken `altta` canlıyı onun altına koyar, boş kalan yerler dolar. */
  async duvara(altta: () => HTMLElement | undefined) {
    const B = 760, T = B / 480, [c, g] = tuval(B, B), [f, fg] = tuval(B, B), kutu = document.createElement('div'), { x, y, o } = this.k.durus; await kagitBant.decode().catch(() => {}); fg.drawImage(kagitBant, 0, 0, B, B);
    const [a, b, u, v] = [33, 36, 447, 444].map((n) => n * T), s = [0, 85, W, (W * (v - b)) / (u - a)] as const, d = [a, b, u - a, v - b] as const;
    g.imageSmoothingQuality = 'high'; g.drawImage(this.el, s[0] * Q, s[1] * Q, s[2] * Q, s[3] * Q, ...d); if (this.cizgi) { const z = this.cizgi.width / W; g.drawImage(this.cizgi, s[0] * z, s[1] * z, s[2] * z, s[3] * z, ...d); } this.k.hatCiz(g, s, d); await bekle(0);
    const eski = duvardaki, o0 = (W * o) / (u - a), x0 = x - a * o0, y0 = y + 85 * o - b * o0; duvardaki = kutu; kutu.className = 'sessiz'; for (const k of [f, c]) { k.style.cssText = 'position:absolute;left:0;top:0'; kutu.append(k); } f.style.opacity = '0'; Object.assign(kutu.style, { width: B + 'px', height: B + 'px', transformOrigin: '0 0', zIndex: '14', transform: `translate(${x0}px,${y0}px) scale(${o0})` }); sahne.append(kutu); // resmi kâğıttakinin tam üstündedir
    const k = altta(); this.sil(); if (k) { k.style.opacity = '0'; await oynat(420, (p) => { k.style.opacity = p < 1 ? String(p) : ''; }); } efekt('kagit');
    await oynat(860, (p) => { const h = duvarYeri(), z = ara(o0, h.w / B, p); f.style.opacity = String(Math.min(1, p * 2.4)); kutu.style.transform = `translate(${ara(x0, h.x, p)}px,${ara(y0, h.y, p) - Math.sin(p * Math.PI) * 90}px) rotate(${ara(0, h.a, p)}deg) scale(${z})`; }, yumusak);
    fg.drawImage(c, 0, 0); c.remove(); kutu.style.zIndex = '1'; eski?.remove();
  }
  sil() { for (const f of this.birak.splice(0)) f(); this.k.serbestFirca = undefined; this.el.remove(); this.cizgi?.remove(); }
}
/** Bitmiş resmin duvardaki yeri: Kino'nun solunda; telefonda kâğıdın sağında. */
function duvarYeri() { const { telefon, sol } = ekran(); if (telefon && sagKenar() > 2080) return { x: 1926, y: 236, w: 168, a: 4 }; return telefon ? { x: 22 - Math.min(0, sol), y: 196, w: 180, a: -4 } : { x: 34, y: 176 - Math.min(20, ustBosluk() * 0.3), w: 206, a: -4 }; }
/** Ekran dönünce duvardaki resim yeni yerine geçer. */
export function duvarYerles() { if (!duvardaki || duvardaki.style.zIndex !== '1') return; const h = duvarYeri(); duvardaki.style.transform = `translate(${h.x}px,${h.y}px) rotate(${h.a}deg) scale(${h.w / 760})`; }
