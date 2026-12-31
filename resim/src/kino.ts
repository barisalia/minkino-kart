/** Kino: bekler, konuşur, sevinir, burnuna bir şey konunca gıdıklanır. Klipler arası en benzer kareden geçilir. */
import { Paket, bilgi } from './paket';
import { ara, bekle, herKare, oynat, sahne, tuval, type Nokta } from './sahne';
import koklaUrl from './kino-kokla.webp';
import { css, type Rgb } from './kase';
import { konusuyor } from './ses';

type Klip = 'bekle' | 'konus' | 'sevinc' | 'burun' | 'hapsu';
const X0 = 77, Y0 = -32, W = 990, H = 805; // alt kenar masanın arka çizgisinin tam üstünde biter
const gecis = bilgi.gecis as Record<string, number[]>, uzak = bilgi.uzak as Record<string, number[]>;
const HIZ = 1000 / 12;
/** Hapşırık: burnundakine şaşı bakar (2, çocuk konuğu görsün diye durur), içini çeker (3–6), patlar (7), toparlanır. Karelerin süresi. */
const HAPSU = [80, 80, 80, 110, 110, 110, 220, 70, 90, 90, 90, 90], SASI = 2, PATLA = 7;
/** Burun klibi: konuk burundayken güldüğü kareler (gidip gelir) ve burnun yerinin ölçüldüğü aralık. */
const GUL_BAS = 16, GUL_SON = 30, YER_BAS = 8;
/** Başını savurduğu kareler: bu aralıkta gidip gelir, kulakları açıldığı anda boya uçar. */
const SAVUR_BAS = 39, SAVUR_SON = 43, SAVUR_AN = 42;
/** Sıçrama klibinde boyanın burundan koptuğu kare. */
const KOPAR = 31;
/** Kısa tepkiler, var olan kareler başka sırayla: ağzı açık kalıp şaşırır; kollarını iki yana açar, kulakları inik kalır. */
const DIZI = { sasir: ['hapsu', [1, 1, 2, 2, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11]], kollar: ['sevinc', [54, 51, 49, 48, 47, 46, 45, 44, 43, 42, 41, 40, 39, 38, 37, 36, 37, 38, 39, 40, 41, 40, 39, 38, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 50, 52, 54]] } as const;
/** Göz kırparken göz kapağının ince bir çizgi gibi durduğu kareler çok kısa görünür. */
const KIRP: Partial<Record<Klip, readonly number[]>> = { bekle: [14, 42, 44, 61, 63, 91], konus: [51, 53] }, KIRP_MS = 34;
/** Bu kadar yakın iki kare arasındaki geçiş, klibin kendi adımı kadar küçüktür. */
const YAKIN = 28, EN_COK_BEKLE = 7;
/** Sevinci yarıda kesilirse kolları havadan bu karelerle iner: 7–25 arasından kulakları en benzeyen kareye, oradan ellerin göğüste kavuştuğu 49'a. */
const INIS = [31, 31, 31, 30, 30, 30, 30, 29, 31, 31, 31, 30, 30, 29, 29, 30, 31, 31, 31], INIS_SON = 49, INIS_MS = 45;
/** İnişin sonraki karesi; eller zaten aşağıdaysa undefined. */
const inis = (i: number) => (i >= INIS_SON || i < 1 ? undefined : i < 7 ? i - 1 : i < 26 ? INIS[i - 7] : i >= 35 && i < 44 ? 44 : i + 1);
/** Kulağın kendi turuncusu ve boyanın kulağı kapladığı yarıçap. */
const TURUNCU: Rgb = [247, 131, 44], TAM = 430;
/** Dokunma hattı, öbür parçalardaki gibi: siyah çizginin dışında beyaz, onun dışında pembe. */
const HAT: readonly (readonly [number, string])[] = [[24, '#ff2985'], [18, '#fff']], PAY = 28, HAT_SURE = 1300;
/** Dokunma hattının o andaki görünürlüğü. Kulaklar sırayla yanar: önce sol, sonra sağ. */
const yanis = (c: Cagri, j: Kulak) => { const l = ([0, 1] as const).filter((x) => c.hangi[x]); return l[Math.floor(c.t / HAT_SURE) % l.length] === j ? 0.5 - 0.5 * Math.cos((c.t / HAT_SURE) * Math.PI * 2) : 0; };
export type Kulak = 0 | 1;
/** Kulaktaki boya: `r` değdiği yerden yayılan yarıçap, dışında henüz `eski` renk durur. */
interface Cagri { r?: Rgb; hangi: readonly boolean[]; t: number }
interface KulakBoya { renk: Rgb; eski: Rgb; x: number; y: number; r: number; hiz: number; sil?: boolean }

export class Kino {
  private readonly kokla = new Image();
  private kokluyor = false;
  readonly el: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly p: Record<Klip, Paket> = {
    bekle: new Paket('kino-bekle', 9), konus: new Paket('kino-konus', 9), sevinc: new Paket('kino-sevinc', 9), burun: new Paket('kino-burun', 14), hapsu: new Paket('kino-hapsu', 12),
  };
  private readonly sicrayan = new Paket('kino-sicra', 9);
  private readonly damla = tuval(480, 420);
  private klip: Klip = 'bekle';
  private i = 0;
  private yon = 1; private iner = false;
  private g = 0;
  private bekledi = 0;
  private tek?: { klip: 'sevinc' | 'burun' | 'hapsu'; dur?: () => boolean; bitti: () => void; bas?: boolean; sasi?: number; patla?: () => void; dizi?: readonly number[]; n?: number };
  private boya?: Rgb;
  private sicraBas = 0;
  private readonly kulak: [KulakBoya?, KulakBoya?] = [];
  private cagri?: Cagri;
  private maske?: ReturnType<typeof tuval>; private hatli?: ReturnType<typeof tuval>;
  /** Daha kaç kez gidip gelerek savuracak. */
  private savur = 0; private savurdu = false;
  /** Başını savurunca burnundaki boya oradan fırlar: nereye konacağını sahne bilir. */
  firlat?: (r: Rgb, n: Nokta) => void; private firladi = false;
  /** Burnundaki boyayla kaç kare daha gülecek. */
  private kal = 0;
  private is?: ReturnType<typeof tuval>;
  /** Kulakları her açıldığında çağrılır: kulağındaki boya o anda uçar. */
  silkinince?: () => void;
  private yuz: readonly number[] = bilgi.yuz.bekle[0];
  private egik = 0;
  /** Burnunun ve başının tepesinin o karedeki yeri: başıyla oynar, eğilince iner. */
  get burun(): Nokta { return { x: this.yuz[0], y: this.yuz[1] + this.egik }; }
  get tepe(): Nokta { return { x: this.yuz[2], y: this.yuz[3] + this.egik }; }
  constructor() {
    this.kokla.src = koklaUrl;
    [this.el, this.ctx] = tuval(W, H); this.el.className = 'sessiz';
    Object.assign(this.el.style, { zIndex: '4', transform: `translate(${X0}px,${Y0}px)` });
    const d = this.damla[0]; d.className = 'sessiz gizli'; d.style.zIndex = '15';
    sahne.append(this.el, d); herKare((_, dt) => this.adim(dt));
  }
  /** Masanın arkasına çömelir (0: doğrulur). Alt kenar masanın çizgisinde kesilir. */
  egil(h: number, ms: number) { const b = this.egik; return oynat(ms, (p) => { this.egik = ara(b, h, p); this.el.style.transform = `translate(${X0}px,${Y0 + this.egik}px)`; this.el.style.clipPath = this.egik ? `inset(-40px -40px ${this.egik}px -40px)` : ''; }); }
  ilk() { return this.p.bekle.iste(0).then(() => this.ciz('bekle', 0)); }
  yukle() { return Promise.all([this.p.konus, this.p.sevinc, this.p.burun, this.p.hapsu, this.sicrayan].map((p) => p.yukle())); }

  private ciz(k: Klip, i: number) {
    const v = this.p[k].al(i); if (!v) return false;
    if (k === 'burun' && this.boya && !this.damlaCiz(i)) return false;
    this.kareCiz(k, i, v[0]);
    this.yuz = bilgi.yuz[k][i]; return true;
  }
  private kareCiz(k: Klip, i: number, v: ImageBitmap) {
    const p = this.p[k], h = this.cagri; if (!this.kulak[0] && !this.kulak[1] && !h) { this.ctx.clearRect(0, 0, W, H); this.ctx.drawImage(v, p.x - X0, p.y - Y0); return; }
    const [c, g] = (this.is ??= tuval(W, H, true)); g.clearRect(0, 0, W, H); g.drawImage(v, p.x - X0, p.y - Y0); // görünen tuvalden okunmaz, tablette yavaşlar
    this.ctx.clearRect(0, 0, W, H);
    for (const j of [0, 1] as const) this.kulakBoya(g, bilgi.kulak[k][i], bilgi.kulakIc[k][i], j, h ? Math.min(1, yanis(h, j) * 1.7) : 0);
    this.ctx.drawImage(c, 0, 0);
  }
  /** Kulağın turuncusu çocuğun rengine döner; siyah çizgisi, beyaz başı olduğu gibi kalır. `hat`: arkasındaki dokunma hattının görünürlüğü. */
  private kulakBoya(g: CanvasRenderingContext2D, k: readonly number[], ic: readonly number[], j: Kulak, hat: number) {
    const c = this.cagri, b = this.kulak[j] ?? (c?.r && c.hangi[j] ? this.cagriBoyasi(k, j, c.r, yanis(c, j)) : undefined); if (!b) return;
    const x0 = Math.max(0, k[j * 4] - X0), y0 = Math.max(0, k[j * 4 + 1] - Y0), w = Math.min(W, k[j * 4 + 2] - X0) - x0, h = Math.min(H, k[j * 4 + 3] - Y0) - y0, d = g.getImageData(x0, y0, w, h), a = d.data, m = hat > 0.03 ? g.createImageData(w, h) : undefined;
    const [ir, ig, ib] = b.renk, [er, eg, eb] = b.eski, yayiliyor = b.r < TAM, bx = b.x - X0 - x0, by = b.y - Y0 - y0, { r } = b;
    for (let y = 0, u = 0; y < h; y++) {
      let sol = 0; if (j) { const s = y + y0 + Y0; if (s < ic[0]) sol = w; else { while (u < ic.length - 4 && s > ic[u + 2]) u += 2; sol = Math.max(0, Math.round(ara(ic[u + 1], ic[u + 3], Math.min(1, (s - ic[u]) / (ic[u + 2] - ic[u])))) - X0 - x0); } } // sağ kulak alnına bağlıdır, göz lekesi boyanmaz
      for (let x = sol, n = (y * w + sol) * 4; x < w; x++, n += 4) {
        const f = a[n] - a[n + 2]; if (f < 8 || !a[n + 3]) continue; const t = (a[n + 1] - a[n + 2]) / f; if (t < 0.28 || t > 0.62) continue;
        if (m) m.data[n + 3] = 255; const p = Math.min(1, f / 203); let q = 1; if (yayiliyor) q = Math.max(0, Math.min(1, (r - Math.sqrt((x - bx) ** 2 + (y - by) ** 2)) / 2));
        a[n] += p * (er + (ir - er) * q - TURUNCU[0]); a[n + 1] += p * (eg + (ig - eg) * q - TURUNCU[1]); a[n + 2] += p * (eb + (ib - eb) * q - TURUNCU[2]);
      }
    }
    g.putImageData(d, x0, y0); if (m) this.hatCiz(m, x0, y0, hat);
  }
  /** Kulağın kendi biçiminden çıkan dokunma hattı, başının arkasında durur. */
  private hatCiz(m: ImageData, x: number, y: number, gorunur: number) {
    const B = 520, [mc, mg] = (this.maske ??= tuval(B, B)), [hc, hg] = (this.hatli ??= tuval(B, B)); mg.clearRect(0, 0, B, B); mg.putImageData(m, PAY, PAY); this.ctx.globalAlpha = gorunur;
    for (const [r, renk] of HAT) {
      hg.globalCompositeOperation = 'copy'; hg.drawImage(mc, 0, 0); hg.globalCompositeOperation = 'source-over'; for (let i = 0; i < 18; i++) hg.drawImage(mc, Math.cos((i / 9) * Math.PI) * r, Math.sin((i / 9) * Math.PI) * r);
      hg.globalCompositeOperation = 'source-in'; hg.fillStyle = renk; hg.fillRect(0, 0, B, B); this.ctx.drawImage(hc, x - PAY, y - PAY);
    }
    this.ctx.globalAlpha = 1;
  }
  /** Çağıran kulağın ucunda boya bir açılır bir çekilir (renkler birbirine karışmaz). */
  private cagriBoyasi(k: readonly number[], j: Kulak, renk: Rgb, yanan: number): KulakBoya {
    return { renk, eski: TURUNCU, x: j ? k[6] - 40 : ara(k[0], k[2], 0.3), y: j ? ara(k[5], k[7], 0.72) : k[3] - 40, r: 140 * yanan, hiz: 0 };
  }
  private get kutu() { return bilgi.kulak[this.klip][this.i]; }
  /** Bu nokta hangi kulakta. Sağ kulağın kutusunda göz lekesi de vardır, o sayılmaz. */
  kulakta(n: Nokta): Kulak | undefined {
    const k = this.kutu, y = n.y - this.egik, ic = (x0: number, y0: number, x1: number, y1: number) => n.x > x0 - 14 && n.x < x1 + 14 && y > y0 - 14 && y < y1 + 14;
    return ic(k[0], k[1], k[2], k[3]) ? 0 : ic(k[6] - 190, k[5], k[6], k[7]) ? 1 : undefined;
  }
  /** Kino'nun neresine dokunulursa o yandaki kulak sayılır: gülerken kulağı oynar, parmak kaçırmasın. */
  yakinKulak(n: Nokta): Kulak | undefined { return this.kulakta(n) ?? (n.x > 240 && n.x < 930 && n.y > 60 && n.y < 600 ? (n.x < this.burun.x ? 0 : 1) : undefined); }
  /** Fırçanın sürüneceği yer: kulağın sarkan yarısı. */
  kulakIci(j: Kulak): Nokta { const k = this.kutu, y0 = k[j * 4 + 1], y1 = k[j * 4 + 3]; return { x: j ? k[6] - 66 : ara(k[0], k[2], 0.38), y: ara(y0, y1, 0.62) + this.egik }; }
  /** Boyanın uçtuğu yer: kulağın dış ucu. */
  kulakUcu(j: Kulak): Nokta { const k = this.kutu; return { x: j ? k[6] - 30 : k[0] + 30, y: (k[j * 4 + 1] + k[j * 4 + 3]) / 2 + this.egik }; }
  /** Boya değdiği yerden kulağa yayılır. */
  kulagaSur(j: Kulak, renk: Rgb, n: Nokta) { this.kulak[j] = { renk, eski: this.kulak[j]?.renk ?? TURUNCU, x: n.x, y: n.y - this.egik, r: 20, hiz: 1.15 }; }
  /** Boya uçar, kulak kökünden ucuna yine turuncu olur. */
  kulakSil(j: Kulak) { const b = this.kulak[j], k = this.kutu; if (b) this.kulak[j] = { renk: TURUNCU, eski: b.renk, x: j ? k[6] - 190 : k[2], y: k[j * 4 + 1], r: 0, hiz: 2.4, sil: true }; }
  kulaklarTemiz() { this.kulak[0] = this.kulak[1] = this.silkinince = undefined; this.savur = 0; this.cagir(); }
  /** "Benim kulağımı da boya": boyanmamış kulaklar fırçanın rengiyle yanıp söner. */
  cagir(r?: Rgb, hangi: readonly boolean[] = []) { if (r || this.cagri) { this.cagri = r && { r, hangi, t: 0 }; this.yenile(); } }
  /** "Bu kulağa dokun": boyalı kulaklar sırayla parlar. */
  isaretle(hangi?: readonly boolean[]) { this.cagri = hangi?.some(Boolean) ? { hangi, t: 0 } : undefined; this.yenile(); }
  private yenile() { const n = this.i, v = this.p[this.klip].al(n); if (v) this.kareCiz(this.klip, n, v[0]); }
  private yayil(dt: number) {
    if (this.cagri) this.cagri.t += dt; let var_ = false;
    for (const j of [0, 1] as const) { const b = this.kulak[j]; if (!b || b.r >= TAM) continue; b.r += dt * b.hiz; var_ = true; if (b.r >= TAM && b.sil) this.kulak[j] = undefined; }
    if (var_) this.yenile();
  }
  /** Sıçrayan boya: burna çarpar, orada durur; silkinince kopar, gerisini `firlat` uçurur. */
  private damlaCiz(i: number) {
    const s = this.sicrayan, n = i - bilgi.sicra.bas, j = Math.max(0, Math.min(KOPAR - 1, n)), v = s.al(j); if (!v) return false;
    const [c, g] = this.damla; g.globalCompositeOperation = 'copy'; g.drawImage(v[0], 0, 0);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = css(this.boya!); g.fillRect(0, 0, 480, 420); g.globalCompositeOperation = 'source-over'; g.drawImage(v[1], 0, 0);
    const [x, y] = bilgi.sicra.kutu[j], [ox, oy] = bilgi.sicra.orta[j], koptu = n >= KOPAR;
    c.style.transform = `translate(${s.x + x}px,${s.y + y + this.egik}px)`; c.classList.toggle('gizli', n < 0 || koptu); if (koptu && !this.firladi) { this.firladi = true; this.firlat?.(this.boya!, { x: s.x + ox, y: s.y + oy + this.egik }); }
    for (let k = 1; k < 6; k++) if (j + k < KOPAR) void s.iste(j + k);
    return true;
  }
  /** Şimdi mi geçilsin: yakın kare geldiyse, önümüzdeki karelerde daha iyisi yoksa ya da yeterince beklendiyse. */
  private gecilir(k: Klip, h: Klip | 'konuk', i: number, y: number) {
    const d = uzak[k + '>' + h]; if (!d || d[i] <= YAKIN || this.bekledi >= EN_COK_BEKLE) return true;
    for (let n = 1; n <= EN_COK_BEKLE - this.bekledi; n++) { const v = d[i + n * y]; if (v !== undefined && v < d[i] - 2) { this.bekledi++; return false; } }
    return true;
  }
  private adim(dt: number) {
    if (this.kokluyor) return;
    this.yayil(dt); this.g += dt; const t = this.tek, sure = this.iner ? INIS_MS : KIRP[this.klip]?.includes(this.i) ? KIRP_MS : this.klip !== 'hapsu' ? HIZ : HAPSU[this.i] + (this.i === SASI ? t?.sasi ?? 0 : 0); if (this.g < sure) return;
    let k = this.klip, i = this.i, y = this.yon;
    const son = this.p[k].uzunluk - 1; let cikti = false, iner = false, { savur } = this;
    const yuru = () => { i += y; if (i >= son) y = -1; else if (i <= 0) y = 1; };
    if (t) {
      const asagi = k === 'sevinc' && (t.klip !== k || (t.dizi && t.n === undefined)) ? inis(i) : undefined;
      if (asagi !== undefined) { iner = true; i = this.boya ? inis(asagi) ?? asagi : asagi; y = 1; } // kolları havada kesilen sevinç önce iner; burnuna boya geliyorsa daha çabuk
      else if (k !== t.klip || t.bas) {
        if (t.klip === 'burun' && this.boya) { i = this.sicraBas; k = 'burun'; y = 1; }
        else {
          const h = t.dur ? 'konuk' : t.klip; // konukta, boyanın yüzden geçtiği ilk kareler atlanır
          if (this.gecilir(k, h, i, y)) { i = t.dizi ? t.dizi[t.n = 0] : gecis[k + '>' + h][i]; k = t.klip; y = 1; } else yuru();
        }
      } else if (t.dizi) { // sırası verilmiş kısa tepki
        const n = (t.n = (t.n ?? -1) + 1); if (n < t.dizi.length) i = t.dizi[n]; else { this.tek = undefined; t.bitti(); }
      } else if (t.dur && i > GUL_SON) { // toparlanırken yine gıdıklandı: açılan gözü yumulur, gülmeye en yakın kareden girer
        if (i > 44) i--; else i = i > 42 ? 29 : 28; y = -1;
      } else if (t.dur) { // konuk burnundayken güler; gidince silkinip toparlanır
        if (t.dur() && i <= GUL_SON && i >= YER_BAS) { i = bilgi.cikis[i]; y = 1; cikti = true; }
        else { void this.p.burun.iste(bilgi.cikis[i]); i += y; if (i >= GUL_SON) y = -1; else if (y < 0 && i <= GUL_BAS) y = 1; }
      } else if (this.boya && this.kal > 0 && i >= GUL_BAS && i <= GUL_SON) { // burnundaki boya görülsün diye biraz daha güler
        this.kal--; i += y; if (i >= GUL_SON) y = -1; else if (y < 0 && i <= GUL_BAS) y = 1;
      } else if (this.savur > 0 && !this.boya && k === 'burun' && (y < 0 || i >= SAVUR_SON)) { // ıslak köpek gibi başını iki yana savurur
        i--; y = -1; if (i <= SAVUR_BAS) { y = 1; savur--; }
      } else { i++; y = 1; if (i >= son) { this.tek = undefined; t.bitti(); } }
    } else {
      const istek: Klip = konusuyor() ? 'konus' : 'bekle';
      if (k !== istek && this.gecilir(k, istek, i, y)) { i = gecis[k + '>' + istek][i]; k = istek; y = i > this.p[k].uzunluk - 8 ? -1 : 1; }
      else yuru();
    }
    i = Math.max(0, Math.min(this.p[k].uzunluk - 1, i));
    if (!this.ciz(k, i)) { this.g = sure; return; }
    if (cikti) t!.dur = undefined; // ancak çıkış karesi gerçekten çizilince
    if (this.tek === t) this.savur = savur;
    if (t) t.bas = undefined; if (k === 'hapsu' && i >= PATLA) this.patlat(t);
    if (k !== 'burun' || i < SAVUR_AN) this.savurdu = false; else if (!this.savurdu && i <= SAVUR_SON + 1) { this.savurdu = true; this.silkinince?.(); }
    this.g = Math.min(30, this.g - sure);
    if (k !== this.klip) { this.p[this.klip].birak(); this.bekledi = 0; } // öbür klibin çözülmüş kareleri bellekte kalmaz
    if (k !== 'burun' && this.klip === 'burun') { this.boya = undefined; this.sicrayan.birak(); this.damla[0].classList.add('gizli'); }
    this.klip = k; this.i = i; this.yon = y; this.iner = iner;
    if (iner) for (let n = 0, j = inis(i); n < 5 && j !== undefined; n++, j = inis(j)) void this.p[k].iste(j);
    else if (this.tek?.dizi && this.tek.n !== undefined) for (const j of this.tek.dizi.slice(this.tek.n + 1, this.tek.n + 6)) void this.p[k].iste(j); else for (let n = 1; n < 6; n++) void this.p[k].iste(i + n * y);
  }
  private patlat(t = this.tek) { const f = t?.patla; if (f) { t!.patla = undefined; f(); } }
  private basla(klip: 'sevinc' | 'burun' | 'hapsu', dur?: () => boolean) {
    this.patlat(); this.tek?.bitti(); this.bekledi = this.savur = 0;
    return new Promise<void>((bitti) => { this.tek = { klip, dur, bitti }; for (let n = 0; n < 4; n++) void this.p[klip].iste(n); });
  }
  /** Gülerek silkinir; `kac` kez daha gidip gelir. Kulakları her açıldığında `silkinince` çağrılır. */
  silkin(kac: number) { const p = this.gidiklan(() => true, true); this.savur = kac; return p; }
  /** Burnundaki konuğa şaşı bakar, `sasi` ms sonra hapşırır; patladığı karede `patla` çağrılır, konuk uçar. */
  hapsir(sasi: number, patla: () => void) { this.boya = undefined; this.damla[0].classList.add('gizli'); const p = this.basla('hapsu'); Object.assign(this.tek!, { sasi, patla }); return p; }
  sevin() { this.boya = undefined; this.damla[0].classList.add('gizli'); return this.basla('sevinc'); }
  /** Şaşırır ya da kollarını açar: `sevin` gibi bir kez oynar. */
  tepki(ad: keyof typeof DIZI) { this.boya = undefined; this.damla[0].classList.add('gizli'); const [klip, dizi] = DIZI[ad], p = this.basla(klip); this.tek!.dizi = dizi; for (const i of dizi.slice(0, 8)) void this.p[klip].iste(i); return p; }
  /** Boya burnuna sıçrar, silkinip atar. `bas`: damla burna yukarıdan geldiyse uçuşu atlanır. */
  sicra(r: Rgb, bas = 0) { this.boya = r; this.firladi = false; this.sicraBas = bas; for (let n = bas; n < bas + 4; n++) { void this.sicrayan.iste(n); void this.p.burun.iste(n); } const p = this.basla('burun'); this.kal = 0; if (this.klip === 'burun') { if (this.i > GUL_SON) this.tek!.bas = true; else this.kal = Math.max(0, this.i - GUL_BAS); } return p; }
  /** Burnunda konuk varken gıdıklanır; `dur` true olunca bırakır. */
  gidiklan(dur: () => boolean, acele = false) { this.boya = undefined; this.damla[0].classList.add('gizli'); const p = this.basla('burun', dur); if (acele) this.bekledi = EN_COK_BEKLE - 2; return p; }
  /** Resme bakar, koklar, geri doğrulurken kendi renginden bir damla burnuna sıçrar. */
  async resmiKokla(renk: Rgb) {
    try { await this.kokla.decode(); } catch { return this.sicra(renk, 6); }
    await this.tepki('sasir');
    // Her pozda belin ortası aynı noktada. Görünmeyen bacaklar masanın altında kalır.
    const kareler = [[0, 0, 627, 318], [627, 0, 627, 271], [0, 627, 640, 261], [640, 627, 614, 214]];
    this.kokluyor = true;
    try {
      for (const n of [0, 1, 2, 3, 2, 3, 2, 1, 0]) {
        const [x, y, w, bel] = kareler[n];
        this.ctx.clearRect(0, 0, W, H);
        this.ctx.drawImage(this.kokla, x, y, w, 627, 474 - [0, 8, 19, 32][n] - bel * 1.18, 116, w * 1.18, 627 * 1.18);
        this.el.dataset.kokla = String(n);
        await bekle(n === 3 ? 190 : 100);
      }
    } finally {
      this.kokluyor = false;
      delete this.el.dataset.kokla;
    }
    await this.sicra(renk, 6);
  }
  get mesgul() { return this.kokluyor || !!this.tek; }
  /** Yalnız gıdıklanıyor: bu sırada burnuna boya sıçrayabilir, klibi kesintisiz sürer. */
  get gulup() { return this.tek?.klip === 'burun' && !this.boya; }
}
