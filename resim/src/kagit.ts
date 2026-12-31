/** İpteki kâğıt: resmin her parçası ayrı renge boyanır, üst üste sürülen boya karışır, kâğıt katlanıp açılır. */
import { ara, bekle, cikis, herKare, nokta, oynat, resim, sahne, tazelenince, tuval, yumusak, type Nokta } from './sahne';
import { css, kalinCiz, kalinlik, karma, type Rgb } from './kase';
import { dokunusBoyu, surusYeri } from './boya-karistir';
import { delikler } from './delikler';
import { duzen, HAZIR, type Duzen, type ResimAdi } from './duzen';
import { KAT, Katlama } from './katlama';
import { efekt } from './ses';

export type { ResimAdi } from './duzen';
const W = 760, H = 870, FIRCA = 50, GENIS = 92, IZGARA = 14, SUTUN = Math.ceil(W / IZGARA), YETER = 0.62, GENIS_YETER = 0.45;
/** Sürüş öbür parçada bu kadar ilerleyince oraya geçer; kenardan taşan ya da ince gövdeyi kesip geçen sürüş iz bırakmaz. */
const GEC = 60;
/** Dörtte biri boyanmış parçadan ayrılmak daha uzun yol ister: salyangozun kabuğunu boyarken ortasından geçen fırça boyasını orada bitirip kabuğu yarım bırakmaz. */
const GEC_UZUN = 240, GEC_PAY = 0.25;
const BEYAZ: Rgb = [255, 255, 255];
/** Altta kalan eski boyanın yeni renge dönme süresi: kâseden gelen renkte hemen, karışacak boyada görülecek kadar. */
const DONUS = 90, KARISIRKEN = 300;
/** Bu kadarı boyanmış yarım yer taşma değil emektir, silinmez. */
const EMEK = 0.35;
const MANDAL = [['mandal-sol', 107], ['mandal-sag', 593]] as const, MANDAL_Y = 11;
export const ONDE = { x: 944, y: 40, o: 1 }, YUKARI = { x: 944, y: -1010, o: 1 };
/** `delik`: parçanın içinde kalan boyasız noktalar (göz, ağız, burun). */
interface Harita { no: Int16Array; maske: Map<number, HTMLCanvasElement>; delik: Map<number, Int32Array>; duzen: Duzen; hat: HTMLImageElement }
/** Fırçanın bir parçada bırakacağı renk; `taze`: önce fırçanın kendi rengi görünür, sonra bütün sürüş birlikte alttakiyle karışır. */
export interface Surus { renk: Rgb; taze?: Rgb }
interface Oge { x: number; y: number; p: number; s?: boolean }
/** Yarım parçanın ıslak boyası: sürülen her yer aynı düz renktir, renk değişirken hepsi birlikte döner. `sil`: altındakiyle aynı oldu, sürüş biter. */
interface Islak { r: Rgb; bas: Rgb; son: Rgb; t: number; dur: number; sure: number; sil?: boolean }

/** Her parçanın kalıbı: boya yalnız kendi parçasında görünür. */
function maskele(no: Int16Array, maske: Map<number, HTMLCanvasElement>) { for (const [p, k] of maske) { const m = k.getContext('2d')!, v = m.createImageData(W, H), a = new Uint32Array(v.data.buffer); for (let n = 0; n < no.length; n++) if (no[n] === p) a[n] = 0xff000000; m.putImageData(v, 0, 0); } }
/** Yarım gelen resimde parçanın hazır yarısı, hazır yarının boyanacak yarısı. */
const obur = (p: number) => (p < HAZIR ? p + HAZIR : p - HAZIR);
export class Kagit {
  readonly el = document.createElement('div');
  /** Kâğıdın tam üstünde, onunla sallanan ve onunla giden kat: taze boya burada durur, canlının dokunma hattı kâğıtla bunun arasından geçer. Mandallar boyanın önünde kalır. */
  private readonly ust = document.createElement('div');
  private readonly govde = document.createElement('div');
  private readonly golge = new Image();
  private readonly tuval = tuval(W, H);
  private readonly serbest = tuval(W, H);
  private readonly gecici = tuval(W, H);
  private readonly kalip = tuval(W, H);
  private readonly davetli = tuval(W, H);
  private hat = new Image();
  private readonly bos = new Image();
  readonly katlama: Katlama;
  private readonly haritalar = new Map<string, Promise<Harita>>();
  private no: Int16Array = new Int16Array(0);
  private maske = new Map<number, HTMLCanvasElement>(); private delik = new Map<number, Int32Array>();
  private noktalar: Oge[] = [];
  private readonly islak = new Map<number, Islak>();
  /** Yarım yere başka boya geldi: altta kalan eski sürüşler (`onceki`) yeni renge döner, yeni sürüş hemen fırçanın rengindedir. */
  private solan?: { p: number; r: Rgb; bas: Rgb; son: Rgb; t: number; sure: number }; private readonly onceki = tuval(W, H);
  /** Boyanan yer değiştikçe artar: çağrı ve el, yeni boş yere göre yeniden hesaplanır. */
  private surum = 0; private readonly ortalar = new Map<number, { surum: number; n?: Nokta }>();
  private dolu = new Map<number, Rgb>();
  /** Serbest boyamadan sonra: çocuğun boyasının kendisi (boş yerleri dolmuş). Bu parçalar düz renkle değil onunla dolar; üstüne yeni renk sürülen parça listeden çıkar. */
  doku?: HTMLCanvasElement; readonly dokulu = new Set<number>();
  private yayilan = new Map<number, { x: number; y: number; r: number; renk: Rgb }>();
  /** Kâğıttaki her parmağın son noktası: avuç ya da ikinci parmak değince boyama kesilmez. */
  private readonly parmaklar = new Map<number, Nokta | undefined>();
  /** Parmağın indiği yer, boyadığı parça ve gezdiği yol: gezmeden kalkan parmak dokunmuştur. */
  private readonly inen = new Map<number, { n: Nokta; p: number; yol: number }>();
  /** Fırçanın şu an boyadığı parça ve sürüşün öbür parçada gezdiği yol. */
  private kilit?: number; /** Çocuğun bilerek boyadığı yarım parçalar: parmak orada başlayıp orada kalktı. Öbürlerine sürüş yandan taşmıştır. */ private readonly baslanan = new Set<number>(); private gecen: { p?: number; l: Nokta[]; yol: number } = { l: [], yol: 0 };
  /** Fırça şimdi boyanmayacak yerde ne kadar sürtündü. */
  private kapali = 0;
  private kirli = false;
  /** Biten parçaların ortak tuvali: parmak gezerken baştan boyanmazlar. */
  private readonly biten = tuval(W, H); private bitenEski = true;
  private aci = 0;
  private salinti = 0;
  private davetImza = ''; private davetSon: [readonly number[], Rgb] = [[], [255, 255, 255]]; private readonly cerceve = tuval(W, H); private cerceveImza = '';
  durus = { ...ONDE };
  duzen: Duzen = duzen('kelebek', false);
  boyaAcik = false;
  /** Dar parça (gövde) kaldığında yakınına değen parmak da onu boyar. */
  oncelik?: number;
  /** Serbest boyama (serbest.ts): kâğıtta parça aranmaz, fırça gittiği yolu boyar. `once` yoksa parmak şimdi indi. */
  serbestFirca?: (once: Nokta | undefined, n: Nokta) => void;
  fircaDolu?: () => boolean;
  /** Fırça bu parçaya ne renk sürer; sürülemeyen yerde undefined. */
  renkAl?: (parca: number) => Surus | undefined;
  /** Parçanın yeterince yeri boyandı: gerisi kendi yayılır. */
  bitince?: (parca: number) => void;
  /** Fırça bu parçaya boya bıraktı; parça daha bitmemiş olabilir. */
  suruldu?: (parca: number) => void;
  /** Yandaki parçayı boyarken buraya taşan boya silindi. */
  tasti?: (parca: number) => void;
  /** Boş fırçayla, parmakla ya da şimdi boyanmayacak yere dokunuldu (dolu fırça orada sürtünüyorsa da). */
  bosDokunus?: (parca: number | undefined) => void;
  fircada?: (n: Nokta) => void;
  /** Kâğıda en son inen parmak: duran avuç değil, yeni gelen iş ister. */
  sonTutan = -1;
  /** Kâğıdın kendi biçiminden çıkan dokunma hattı: tamı ve katlı hâli. */
  private readonly hatlar: Partial<Record<'tam' | 'yarim', HTMLCanvasElement>> = {};

  constructor() {
    this.el.className = 'sessiz'; this.el.dataset.kagit = ''; Object.assign(this.el.style, { width: W + 'px', height: H + 'px', transformOrigin: '0 0', zIndex: '3' });
    const kap = (i: HTMLElement, ek = '') => { i.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;${ek}`; return i; };
    this.golge.src = this.bos.src = resim['kagit-bos']; kap(this.golge, 'translate:20px 20px;filter:brightness(0);opacity:.1'); // duvara düşen gölgesi, kâğıdın kendi biçimi
    kap(this.govde).append(kap(this.bos), kap(this.tuval[0]), kap(this.davetli[0]), kap(this.hat)); this.el.append(this.golge, this.govde);
    this.katlama = new Katlama(this.el, this.govde, this.golge, (g) => { this.ciz(); if (this.bos.naturalWidth) g.drawImage(this.bos, 0, 0, W, H); g.drawImage(this.tuval[0], 0, 0); g.drawImage(this.hat, 0, 0, W, H); });
    for (const [ad, x] of MANDAL) { const m = new Image(); m.src = resim[ad]; m.style.cssText = `position:absolute;left:${x}px;top:${MANDAL_Y}px;width:73px;height:149px;pointer-events:none`; this.el.append(m); }
    this.ust.className = 'sessiz'; Object.assign(this.ust.style, { width: W + 'px', height: H + 'px', transformOrigin: '0 0', zIndex: '7' }); sahne.append(this.el, this.ust); this.koy(ONDE);
    this.el.addEventListener('pointerdown', (e) => { if (this.katlama.bekliyor) { this.el.setPointerCapture(e.pointerId); this.katlama.tut(e.pointerId, this.icte(nokta(e))); } else if (this.boyaAcik) this.tut(e); });
    this.el.addEventListener('pointermove', (e) => {
      if (this.katlama.bekliyor) return this.katlama.surukle(e.pointerId, this.icte(nokta(e)));
      if (this.boyaAcik && this.parmaklar.has(e.pointerId)) for (const o of e.getCoalescedEvents?.() ?? [e]) this.surt(o);
    });
    for (const o of ['pointerup', 'pointercancel'] as const) window.addEventListener(o, (e) => { this.parmaklar.delete(e.pointerId); const d = this.inen.get(e.pointerId); this.inen.delete(e.pointerId); if (d && this.kilit === d.p && this.islak.has(d.p)) this.baslanan.add(d.p); if (d && d.yol < 24) void this.dokunus(d.p, d.n); if (this.katlama.bekliyor) void this.katlama.birak(e.pointerId, o === 'pointerup' ? this.icte(nokta(e)) : undefined); });
    this.el.addEventListener('lostpointercapture', (e) => { this.parmaklar.delete(e.pointerId); });
    herKare((_, dt) => this.adim(dt));
    tazelenince(() => { for (const a of ['tam', 'yarim'] as const) { const c = this.hatlar[a]; if (!c) continue; const v = c.classList.contains('parla'); c.remove(); delete this.hatlar[a]; if (v) this.parla(a); } // silinen hat yeniden çizilir
      for (const h of this.haritalar.values()) void h.then(({ no, maske }) => { maskele(no, maske); this.kirli = this.bitenEski = true; const [l, r] = this.davetSon; this.davetImza = this.cerceveImza = '?'; this.davet(l, r); if (this.katlama.bekliyor || this.katlama.aci > 0) this.katlama.cek(); }); });
  }
  private icte(s: Nokta): Nokta { return { x: (s.x - this.durus.x) / this.durus.o, y: (s.y - this.durus.y) / this.durus.o }; }
  /** Fırça tutulduysa hareketi kâğıt izler (parmak fırçadan kâğıda kayar). */
  tut(e: PointerEvent) { this.sonTutan = e.pointerId; this.parmaklar.set(e.pointerId, undefined); this.el.setPointerCapture(e.pointerId); this.surt(e); }
  /** Hat 48 kez üst üste basılarak kurulur; `hatHazirla` bunu çocuk boya seçerken karelere böler, `parla` hazır değilse bir seferde bitirir. */
  private *hatKur(ne: 'tam' | 'yarim') {
    const P = 26, [k, m] = tuval(W, H), [c, g] = tuval(W + 2 * P, H + 2 * P), ciz = (o: CanvasRenderingContext2D) => o.drawImage(this.bos, 0, 0, W, H);
    if (ne === 'tam') ciz(m); else for (const ters of [false, true]) { m.save(); if (ters) m.setTransform(-1, 0, 0, 1, 2 * KAT, 0); m.beginPath(); m.rect(ters ? KAT : 0, 0, ters ? W - KAT : KAT, H); m.clip(); ciz(m); m.restore(); }
    m.globalCompositeOperation = 'source-in';
    for (const [r, renk] of [[23, '#ff2985'], [16, '#fff']] as const) { m.fillStyle = renk; m.fillRect(0, 0, W, H); for (let i = 0; i < 24; i++) { g.drawImage(k, P + Math.cos((i / 12) * Math.PI) * r, P + Math.sin((i / 12) * Math.PI) * r); if (i % 6 === 5) yield; } }
    if (this.hatlar[ne]) return; c.className = 'hat'; c.style.cssText = `position:absolute;left:${-P}px;top:${-P}px;pointer-events:none`; this.golge.after(c); this.hatlar[ne] = c;
  }
  /** Hattı oyun sürerken önden kurar. */
  async hatHazirla(ne: 'tam' | 'yarim' = 'tam') { if (this.hatlar[ne] || !this.bos.naturalWidth) return; for (const adim of this.hatKur(ne)) { void adim; await bekle(0); } }
  /** "Buraya bas": kâğıdın çevresi beyaz ve pembe hatla parlar. */
  parla(ne?: 'tam' | 'yarim') {
    if (ne && !this.hatlar[ne] && this.bos.naturalWidth) for (const adim of this.hatKur(ne)) void adim;
    for (const a of ['tam', 'yarim'] as const) this.hatlar[a]?.classList.toggle('parla', a === ne);
  }
  /** Fırça çocuğun elinde mi. */
  get tutuluyor() { return this.parmaklar.size > 0; }
  /** Bu parmak hâlâ basılı mı (kâğıda dayanan avuç sayılmaz). */
  basili(id: number) { return this.parmaklar.has(id); }
  /** `yavas`: oyun sürerken önden yüklenir, iş karelere bölünür. */
  yukle(ad: ResimAdi, yarim: boolean, yavas = false) {
    const im = ad + yarim; let h = this.haritalar.get(im); if (h) return h;
    h = (async () => {
      const i = new Image(), c = new Image(); let t = 0; /* iş 5 ms'de bir kareye bırakılır */ const nefes = async () => { if (yavas && performance.now() - t > 5) { await bekle(0); t = performance.now(); } }; i.src = resim[ad === 'kelebek' ? 'bolge' : ad + '-bolge']; c.src = resim[ad + '-hat']; await Promise.all([i.decode(), c.decode()]);
      await nefes(); const [, g] = tuval(W, H, true); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, W, H).data; if (yavas) { await bekle(0); t = performance.now(); } const dz = duzen(ad, yarim), no = new Int16Array(W * H), hepsi = new Set<number>();
      for (let y = 0, n = 0; y < H; y++) { await nefes(); for (let x = 0; x < W; x++, n++) { const b = Math.round(d[n * 4] / 40), p = b ? dz.parca(b, x, y) : -1; no[n] = p; if (p >= 0) hepsi.add(p); } }
      if (dz.genis) for (let y = 0; y < H; y++) { let a = y * W, b = a + W - 1; while (a < b && no[a] < 0) a++; while (b > a && no[b] < 0) b--; for (; a < b; a++) if (no[a] < 0) no[a] = HAZIR; } // canlı kaybolunca gözünün ve çizgisinin yeri beyaz kalmaz
      if (yavas) await bekle(0); const maske = new Map([...hepsi].map((p) => [p, tuval(W, H)[0]])); for (const m of maske) { maskele(no, new Map([m])); if (yavas) await bekle(0); }
      const delik = new Map<number, Int32Array>(); if (!dz.genis) for (const p of hepsi) if (p < HAZIR) { const d = delikler(no, W, H, p, obur(p)); delik.set(p, d).set(obur(p), d); if (yavas) await bekle(0); } return { no, maske, delik, duzen: dz, hat: c };
    })();
    this.haritalar.set(im, h); const y = h; y.catch(() => { if (this.haritalar.get(im) === y) this.haritalar.delete(im); }); return h; // yüklenemeyen harita saklanmaz
  }
  koy(d: { x: number; y: number; o: number }) { this.durus = { ...d }; this.el.style.transform = this.ust.style.transform = `translate(${d.x}px,${d.y}px) scale(${d.o})${this.aci ? ` translate(380px,40px) rotate(${this.aci}deg) translate(-380px,-40px)` : ''}`; }
  sahnede(n: Nokta): Nokta { return { x: this.durus.x + n.x * this.durus.o, y: this.durus.y + n.y * this.durus.o }; }
  async git(h: { x: number; y: number; o: number }, ms = 620) {
    this.salinmayiKes(); const b = { ...this.durus }; efekt('kagit');
    await oynat(ms, (p) => this.koy({ x: ara(b.x, h.x, p), y: ara(b.y, h.y, p), o: ara(b.o, h.o, p) }), yumusak);
  }
  /** "Buraya bak": kâğıt mandallarından tatlı tatlı sallanır. */
  async salla(ms = 1700, buyukluk = 2.6) {
    const n = ++this.salinti;
    await oynat(ms, (p) => { if (n !== this.salinti) return; this.aci = Math.sin((p * Math.PI * ms) / 330) * buyukluk * (1 - p) * Math.min(1, p * 8); this.koy(this.durus); }, (p) => p);
    if (n === this.salinti) { this.aci = 0; this.koy(this.durus); }
  }
  salinmayiKes() { this.salinti++; if (this.aci) { this.aci = 0; this.koy(this.durus); } }

  /** Yeni resim; `hazir`: 5–6 yaşta hazır gelen yarının üç rengi. */
  async yeni(ad: ResimAdi, hazir?: readonly Rgb[]) {
    const im = ad + !!hazir; let hat = this.hat; for (;;) try { ({ no: this.no, maske: this.maske, delik: this.delik, duzen: this.duzen, hat } = await this.yukle(ad, !!hazir)); break; } catch { await bekle(1000); }
    await hat.decode().catch(() => {}); if (hat !== this.hat) { hat.style.cssText = this.hat.style.cssText; this.hat.replaceWith(hat); this.hat = hat; } // haritayla inen çizgi: yeniden istenmez
    for (const a of this.haritalar.keys()) if (a !== im) this.haritalar.delete(a); // maskeler bellekte bir kez durur
    this.dolu.clear(); this.dokulu.clear(); this.doku = undefined; this.yayilan.clear(); this.islak.clear(); this.baslanan.clear(); this.ortalar.clear(); this.parmaklar.clear(); this.inen.clear(); this.solan = undefined; this.cerceveImza = ''; this.serbest[1].clearRect(0, 0, W, H); this.kilit = undefined; this.oncelik = undefined; for (const c of this.izler.splice(0)) c.remove(); this.goster(true); this.davet([]);
    this.noktalar = []; for (let y = 0; y < H; y += IZGARA) for (let x = 0; x < W; x += IZGARA) { const p = this.no[y * W + x]; if (p >= 0 && p < HAZIR) this.noktalar.push({ x, y, p }); } this.surum++;
    hazir?.forEach((r, k) => { if (this.maske.has(HAZIR + k)) this.dolu.set(HAZIR + k, r); }); this.kirli = this.bitenEski = true;
  }
  private get firca() { return this.duzen.genis ? GENIS : FIRCA; }
  private izler: HTMLElement[] = [];
  /** Kâğıda sürülen iz: onunla sallanır, onunla gider; kâğıdın dışına taşan kısmı görünmez. */
  ustune(c: HTMLElement) { this.izle(c, `url(${resim['kagit-bos']}) 0 0/100% 100%`, ''); this.govde.append(c); }
  /** Taze boya: canlının dokunma hattının da üstünde durur. */
  onune(c: HTMLElement) {
    const m = ([ad, x]: readonly [string, number]) => `url(${resim[ad]}) ${x}px ${MANDAL_Y}px/73px 149px no-repeat`; this.izle(c, `url(${resim['kagit-bos']}) 0 0/100% 100% no-repeat,${MANDAL.map(m).join()}`, '-webkit-mask-composite:source-out,source-over;mask-composite:subtract,add'); this.ust.append(c);
  }
  /** Serbest boyanın katı: çizginin altında, kâğıdın üstünde. */
  altina(c: HTMLElement) { this.izle(c, `url(${resim['kagit-bos']}) 0 0/100% 100%`, ''); this.hat.before(c); }
  /** Çocuğun boyası parçalara oturur. */
  dokula(c: HTMLCanvasElement) { this.doku = c; for (const p of this.dolu.keys()) this.dokulu.add(p); this.kirli = this.bitenEski = true; }
  /** Gizli duran çizgi yavaşça belirir. */
  hatBelirsin(ms = 900) { const h = this.hat; h.style.opacity = '0'; h.style.visibility = ''; return oynat(ms, (p) => { h.style.opacity = p < 1 ? String(p) : ''; }); }
  /** Çizginin bir bölümü başka tuvale çizilir. */
  hatCiz(g: CanvasRenderingContext2D, s: readonly [number, number, number, number], d: readonly [number, number, number, number]) { const h = this.hat; if (!h.naturalWidth) return; const o = h.naturalWidth / W; for (const [x, y] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) g.drawImage(h, s[0] * o, s[1] * o, s[2] * o, s[3] * o, d[0] + x, d[1] + y, d[2], d[3]); }
  /** Boyanacak yerlerin seyrek noktaları. */
  get yerler(): readonly { x: number; y: number; p: number }[] { return this.noktalar; }
  private izle(c: HTMLElement, kalip: string, ek: string) { if (!this.izler.includes(c)) this.izler.push(c); c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;-webkit-mask:${kalip};mask:${kalip};${ek}`; }
  /** Yalnız çizgisi gizlenir, boyası kalır (bukalemun boyalı kâğıdın önünde uyanır). */
  hatGoster(v: boolean) { this.hat.style.visibility = v ? '' : 'hidden'; }
  /** Canlı kâğıdın üstünde kıpırdarken çizimi görünmez. */
  goster(v: boolean) { this.hat.style.visibility = this.tuval[0].style.visibility = v ? '' : 'hidden'; }
  ac(v: boolean) { this.boyaAcik = v; this.el.classList.toggle('sessiz', !v); if (!v) { this.parmaklar.clear(); this.inen.clear(); } }

  // --- parçalar
  boyaliMi(p: number) { return this.dolu.has(p) || this.yayilan.has(p); }
  /** Yarım kalmış, bitmeyi bekleyen yer var mı. */
  get yarimVar() { return this.islak.size > 0; }
  /** Bitmiş yerlerin üstünde kalan yarım sürüşler kalkar, altındaki renk düz kalır. */
  toparla() { for (const p of [...this.islak.keys()]) if (this.dolu.has(p) && !this.yayilan.has(p)) this.temizle(p); }
  /** Sürpriz yere dokunuldu: kâğıdın o yarısı öbürünün üstüne doğru kıvrılıp geri döner. */
  kivril(p: number) { const l = this.noktalar.filter((n) => n.p === p); return this.katlama.kivril(l.reduce((t, n) => t + n.x, 0) / l.length < KAT ? 'sol' : 'sag'); }
  /** "Burayı boya": boyanmamış yer, parçanın dış kenarından içeri pembe hatla ve fırçanın rengiyle yanıp söner. Yarım parçada yalnız kalan yer yanar. */
  davet(l: readonly number[], r: Rgb = [255, 255, 255]) {
    const im = l.length ? l.join() + '|' + r.join() + '|' + this.surum : ''; if (im === this.davetImza) return; this.davetImza = im; this.davetSon = [l, r]; const [c, g] = this.davetli; c.classList.toggle('davet', !!l.length); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); if (!l.length) return;
    if (this.cerceveImza !== l.join()) { this.cerceveImza = l.join(); this.cerceve[1].clearRect(0, 0, W, H); for (const p of l) this.kenar(p); }
    for (const p of l) { const m = this.maske.get(p); if (m) g.drawImage(m, 0, 0); } g.globalCompositeOperation = 'source-in'; g.globalAlpha = 0.5; g.fillStyle = css(r); g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.drawImage(this.cerceve[0], 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(this.serbest[0], 0, 0); g.globalCompositeOperation = 'source-over';
  }
  /** Parça hattın iki yanı birbirine değecek kadar dar mı (salyangozun kabuk halkaları). */
  private dar(p: number) { const es = obur(p), l = this.noktalar.filter((q) => q.p === p), ic = l.filter(({ x, y }) => [[36, 0], [-36, 0], [0, 36], [0, -36], [25, 25], [-25, 25], [25, -25], [-25, -25]].every(([a, b]) => { const u = x + a, v = y + b, n = u >= 0 && v >= 0 && u < W && v < H ? this.no[v * W + u] : -1; return n === p || n === es; })); return ic.length < l.length * 0.25; }
  /** Parçanın çerçevesi, kenardan içeri beyaz, pembe, beyaz; dar parçada yalnız ince beyaz ve pembe. Gözün, ağzın çevresi ve hazır yarıyla arasındaki kesim kenar değildir. */
  private kenar(p: number) {
    const [b, m] = this.kalip, [t, k] = this.gecici, maske = this.maske.get(p), d = this.delik.get(p); if (!maske) return;
    m.globalCompositeOperation = 'copy'; m.drawImage(maske, 0, 0); m.globalCompositeOperation = 'source-over'; const es = this.maske.get(obur(p)); if (es) m.drawImage(es, 0, 0);
    if (d?.length) { const v = m.getImageData(0, 0, W, H); for (const n of d) v.data[n * 4 + 3] = 255; m.putImageData(v, 0, 0); }
    const icte = (pay: number, renk: string) => { k.globalCompositeOperation = 'copy'; k.drawImage(b, 0, 0); k.globalCompositeOperation = 'destination-in'; for (let i = 0; i < 48; i++) k.drawImage(b, Math.cos((i / 24) * Math.PI) * pay, Math.sin((i / 24) * Math.PI) * pay); k.globalCompositeOperation = 'source-in'; k.fillStyle = renk; k.fillRect(0, 0, W, H); };
    const [c, g] = tuval(W, H); g.drawImage(maske, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-atop'; const [u1, u2, u3] = this.dar(p) ? [5, 13, 13] : [6, 14, 19]; icte(u1, '#ff2985'); g.drawImage(t, 0, 0); icte(u2, '#fff'); g.drawImage(t, 0, 0); icte(u3, '#000'); g.globalCompositeOperation = 'destination-out'; g.drawImage(t, 0, 0);
    k.globalCompositeOperation = 'source-over'; this.cerceve[1].drawImage(c, 0, 0);
  }
  /** Resmin küçüğü `g`ye, verilen renklerde. Küçülen çizgi masadakiler kadar kalın kalır. */
  kucuk(g: CanvasRenderingContext2D, renkler: readonly Rgb[], w: number, h: number) {
    const [t, k] = this.gecici; kalinCiz(g, this.bos, (kalinlik(5, w / W) * w) / W, w, h);
    for (const [p, r] of renkler.entries()) { const m = this.maske.get(p); if (!m) continue; k.globalCompositeOperation = 'copy'; k.drawImage(m, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = css(r); k.fillRect(0, 0, W, H); g.drawImage(t, 0, 0, w, h); }
    k.globalCompositeOperation = 'source-over'; kalinCiz(g, this.hat, (kalinlik(9, w / W) * w) / W, w, h);
  }
  /** Resmin hazır yarısında `p` rengindeki yerin en geniş noktası: çıkan renk istenenin üstünde görülür. */
  hazirYeri(p: number): Nokta {
    const ayni = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && this.no[y * W + x] === HAZIR + p, YON = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const; let en = 0, n = { x: W / 4, y: H / 2 };
    for (let y = 0; y < H; y += 12) for (let x = 0; x < W; x += 12) { if (!ayni(x, y)) continue; let r = 8; while (YON.every(([a, b]) => ayni(Math.round(x + a * r), Math.round(y + b * r)))) r += 8; if (r > en) { en = r; n = { x, y }; } }
    return this.sahnede(n);
  }
  /** 5–6 yaş: resmin hazır gelen yarısı bir kez yanıp söner. */
  async hazirYansin() { this.davet([0, 1, 2].map((k) => HAZIR + k).filter((p) => this.maske.has(p))); const im = this.davetImza; await bekle(1500); if (im === this.davetImza) this.davet([]); }
  /** Parçanın rengini hemen değiştirir. */
  boya(p: number, r: Rgb | undefined) { this.dokulu.delete(p); if (r) this.dolu.set(p, r); else this.dolu.delete(p); this.temizle(p); this.kirli = this.bitenEski = true; }
  /** Parçalar yeni renge eriyerek geçer (rengi olmayan parça hemen boyanır). */
  eri(l: readonly { p: number; r: Rgb }[], ms = 900) { const b = l.map(({ p, r }) => this.dolu.get(p) ?? r); l.forEach(({ p }) => this.temizle(p)); return oynat(ms, (q) => l.forEach(({ p, r }, i) => { if (q >= 1) return this.boya(p, r); this.dolu.set(p, karma(b[i], r, q)); this.kirli = this.bitenEski = true; }), (q) => q); }
  /** 5–6 yaş, yanlış renk: boya parçadan akar gider. */
  async akit(p: number) { const r = this.dolu.get(p); if (!r) return; await oynat(620, (q) => { this.dolu.set(p, karma(r, [255, 255, 255], q)); this.kirli = this.bitenEski = true; }); this.boya(p, undefined); }
  /** Parçanın boyanmamış yerinin ortası: el oraya götürür. Dört yanı da boş olan nokta seçilir; hepsi boyalıysa parçanın ortası. */
  ortasi(p: number): Nokta | undefined {
    let o = this.ortalar.get(p); if (o?.surum !== this.surum) {
      const hepsi = this.noktalar.filter((n) => n.p === p), bos = hepsi.filter((n) => !n.s), l = bos.length ? bos : hepsi, var_ = new Set(l.map((n) => (n.y / IZGARA) * SUTUN + n.x / IZGARA)), R = Math.ceil(this.firca / IZGARA) + 1;
      const x = l.reduce((t, n) => t + n.x, 0) / l.length, y = l.reduce((t, n) => t + n.y, 0) / l.length; let en = -1e9, n: Nokta | undefined;
      for (const q of l) { let v = 0; for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) if (a * a + b * b <= R * R && var_.has((q.y / IZGARA + a) * SUTUN + q.x / IZGARA + b)) v++; v -= Math.hypot(q.x - x, q.y - y) / 24; if (v > en) { en = v; n = { x: q.x, y: q.y }; } }
      this.ortalar.set(p, o = { surum: this.surum, n });
    }
    return o.n && this.sahnede(o.n);
  }
  private parcaAt(n: Nokta) { const x = Math.round(n.x), y = Math.round(n.y), p = x >= 0 && y >= 0 && x < W && y < H ? this.no[y * W + x] : -1; return p >= 0 && p < HAZIR ? p : undefined; }
  private yakin(p: number, n: Nokta, r: number) { return this.noktalar.some((q) => q.p === p && (q.x - n.x) ** 2 + (q.y - n.y) ** 2 < r * r); }
  /** Parmağın altındaki parça; boyanacak tek yer dar kaldıysa yanına değen parmak da ona sayılır. */
  private altta(n: Nokta) { const o = this.oncelik; return o !== undefined && !this.yayilan.has(o) && this.yakin(o, n, 46) ? o : this.parcaAt(n); }
  /** Parçadaki sürüşleri kaldırır; altındaki tam renk kalır. */
  private temizle(p: number) {
    const m = this.maske.get(p), g = this.serbest[1]; if (!m) return; g.globalCompositeOperation = 'destination-out'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-over';
    this.islak.delete(p); this.baslanan.delete(p); if (this.solan?.p === p) this.solan = undefined; for (const q of this.noktalar) if (q.p === p) q.s = false; this.surum++; this.kirli = true;
  }
  /** Parçanın sürülmüş payı. */
  private oran(p: number) { let d = 0, t = 0; for (const q of this.noktalar) if (q.p === p) { d += +!!q.s; t++; } return t ? d / t : 0; }
  /** Boş yer dururken de dolu yerlerin üstüne sürülür (iki yanını çocuğun seçtiği iş); çoğu boyanan yerden komşusuna taşılmaz. */
  ustuste = false;
  /** Boya alan bir parça kıl payı kaçırıldıysa (çizgiye ya da hemen dışına basıldı) en yakını sayılır. */
  private enYakin(n: Nokta) { let e = 38, p: number | undefined; for (const q of this.noktalar) { const d = Math.hypot(q.x - n.x, q.y - n.y); if (d < e && !this.yayilan.has(q.p) && this.renkAl?.(q.p)) { e = d; p = q.p; } } return p; }
  /** Sürüşün parçası (boya-karistir/surus.ts); öbür parçada `GEC` kadar ilerleyen sürüş oraya geçer. */
  private sec(n: Nokta, h: number | undefined, ilk: boolean, yol: number) {
    const k = this.kilit, o = this.oncelik; if (ilk || h === k) this.gecen = { l: [], yol: 0 };
    const y = surusYeri({ alt: h, kilit: k, ilk, alir: h !== undefined && !this.yayilan.has(h) && !!this.renkAl?.(h), dolu: h !== undefined && this.dolu.has(h), oncelikli: h !== undefined && h === o, ustuste: this.ustuste, pay: k === undefined ? 0 : this.oran(k), bosVar: o !== undefined || this.duzen.kanal.some((_, i) => !this.boyaliMi(i)) });
    if (y === 'kal') return k; if (y === 'dene') { if (this.gecen.p !== h) this.gecen = { p: h, l: [n], yol: 0 }; else { this.gecen.l.push(n); this.gecen.yol += yol; } if (this.gecen.yol < (k !== undefined && this.oran(k) >= GEC_PAY ? GEC_UZUN : GEC)) return k; }
    return (this.kilit = h);
  }
  private surt(e: PointerEvent) {
    const s = nokta(e), n = this.icte(s), once = this.parmaklar.get(e.pointerId), o = once ?? n, yol = Math.hypot(n.x - o.x, n.y - o.y), inen = this.inen.get(e.pointerId); this.parmaklar.set(e.pointerId, n); if (inen) inen.yol += yol;
    if (this.parmaklar.size < 2 || yol > 4) this.fircada?.(s); // fırça gezen parmağı izler, duran avucu değil
    if (this.serbestFirca) return this.serbestFirca(once, n);
    if (!once) this.kilit = undefined; const ic = this.altta(n); if (!this.fircaDolu?.()) { if (!once) this.bosDokunus?.(ic); return; } const alt = ic ?? (once ? undefined : this.enYakin(n));
    const ne = alt === undefined || this.yayilan.has(alt) ? null : this.renkAl?.(alt), kapali = ne === undefined || (!!ne && this.dolu.get(alt!) === ne.renk && (this.kilit === undefined || this.kilit === alt)); // boya almayan ya da zaten o renk olan yer
    this.kapali = !once ? (kapali ? 60 : 0) : this.kapali + (kapali ? yol : 0); if (kapali && this.kapali >= 60) { this.kapali = -640; this.bosDokunus?.(alt); } // dokunuşa da, sürtünmeye de cevap verir
    const eski = this.kilit, p = this.sec(n, alt, !once, yol), c = p === undefined ? undefined : this.renkAl?.(p); if (p === undefined || !c) return;
    if (this.dolu.get(p) === c.renk) { this.kilit = undefined; if (this.islak.has(p)) this.donsun(p, c.renk, 0, 260, true); return; } // zaten bu renk: üstündeki yarım sürüş ona döner
    if (!once) this.inen.set(e.pointerId, { n, p, yol: 0 }); this.davet([]); const r = this.islakOl(p, c), F = this.firca, gecti = p !== eski && this.gecen.p === p, iz = gecti ? this.gecen.l : [o]; if (gecti) this.gecen = { l: [], yol: 0 }; // öbür parçaya geçen sürüşün oraya girdiği yerden beri çizdiği yol da boyanır
    for (const [i, b] of iz.entries()) this.surus(p, r, b, iz[i + 1] ?? n, F); this.surum++; this.suruldu?.(p); this.yettiMi(p, n, F, c.renk);
  }
  /** Çoğu boyanınca gerisi kendi dolar. */
  private yettiMi(p: number, n: Nokta, F: number, renk: Rgb) { if (this.oran(p) <= this.yeter) return; this.kilit = undefined; this.donsun(p, renk, 0, 300); this.yayilan.set(p, { x: n.x, y: n.y, r: F, renk }); this.tasanSil(p); this.bitince?.(p); }
  /** Parça bitti: komşulara taşan boya kendi renginden yere (biten parçada onun rengine, boş yerde kâğıdın beyazına) dönüp kalkar. Çocuğun kendi başladığı yarım yer olduğu gibi bekler. */
  private tasanSil(p: number) { for (const q of [...this.islak.keys()]) { const alt = this.dolu.get(q); if (q === p || this.yayilan.has(q) || (!alt && (this.baslanan.has(q) || this.oran(q) > EMEK))) continue; this.donsun(q, alt ?? BEYAZ, 0, 260, true); this.tasti?.(q); } }
  private get yeter() { return this.duzen.genis ? GENIS_YETER : YETER; }
  /** Gezmeden kalkan parmak: boyası dokunduğu yerden açılır, üç dokunuşta parça dolar. */
  private async dokunus(p: number, n: Nokta) {
    const hepsi = this.noktalar.filter((q) => q.p === p), F = this.firca, R = dokunusBoyu(hepsi.filter((q) => !q.s).map((q) => Math.hypot(q.x - n.x, q.y - n.y)), hepsi.length, this.yeter, F), im = this.noktalar;
    await oynat(200, (q) => { const c = this.renkAl?.(p), y = this.islak.get(p); if (im !== this.noktalar || !c || !y || y.son !== c.renk || this.yayilan.has(p) || !this.fircaDolu?.()) return; const r = ara(F, R, q); this.surus(p, y.r, n, n, r); this.surum++; if (q >= 1) { this.suruldu?.(p); this.yettiMi(p, n, r, c.renk); } }, cikis);
  }
  /** Bir çizgi boyunca sürer: rengini bırakır, geçtiği noktaları yazar. */
  private surus(p: number, r: Rgb, o: Nokta, n: Nokta, F: number) {
    this.sur(p, r, o, n, this.serbest[1], F); if (this.solan?.p === p) this.sur(p, r, o, n, this.onceki[1], F); /* üstüne sürülen yer artık eski boya değildir */ const dx = n.x - o.x, dy = n.y - o.y, u = dx * dx + dy * dy || 1;
    for (const q of this.noktalar) if (q.p === p && !q.s) { const v = Math.max(0, Math.min(1, ((q.x - o.x) * dx + (q.y - o.y) * dy) / u)); if ((q.x - o.x - v * dx) ** 2 + (q.y - o.y - v * dy) ** 2 < F * F) q.s = true; }
  }
  /** Parçadaki ıslak boyanın o anki rengi. Başka boya geldiyse yenisi hemen kendi renginde sürülür, yalnız altta kalan eskisi ona döner. */
  private islakOl(p: number, { renk, taze }: Surus) {
    const y = this.islak.get(p), r = taze ?? renk; if (y?.son === renk) return y.r;
    if (y && y.r !== r) { const { solan } = this, k = this.onceki[1]; if (solan) this.eskiBoya(solan.son); k.globalCompositeOperation = 'copy'; k.drawImage(this.maske.get(p)!, 0, 0); k.globalCompositeOperation = 'source-in'; k.drawImage(this.serbest[0], 0, 0); k.globalCompositeOperation = 'destination-out'; this.solan = { p, r: y.r, bas: y.r, son: r, t: 0, sure: taze ? KARISIRKEN : DONUS }; }
    this.islak.set(p, { r, bas: r, son: renk, t: 0, dur: taze ? 320 : 0, sure: taze ? 520 : 0 }); return r;
  }
  /** Altta kalan eski sürüşler bu renge boyanır; üstüne sürülen yeni boya yerinde kalır. */
  private eskiBoya(r: Rgb) { const [t, k] = this.gecici, g = this.serbest[1]; k.globalCompositeOperation = 'copy'; k.drawImage(this.onceki[0], 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = css(r); k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over'; g.drawImage(t, 0, 0); this.kirli = true; }
  private donsun(p: number, son: Rgb, dur: number, sure: number, sil = false) { const y = this.islak.get(p); if (y) Object.assign(y, { bas: y.r, son, t: 0, dur, sure, sil }); }
  /** Parçadaki bütün sürüşler tek düz renge boyanır. */
  private islakBoya(p: number, r: Rgb) {
    if (this.solan?.p === p) this.solan = undefined;
    const [t, k] = this.gecici, g = this.serbest[1], m = this.maske.get(p)!; k.globalCompositeOperation = 'copy'; k.drawImage(m, 0, 0); k.globalCompositeOperation = 'source-in'; k.drawImage(this.serbest[0], 0, 0); k.fillStyle = css(r); k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over';
    g.globalCompositeOperation = 'destination-out'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(t, 0, 0); this.kirli = true;
  }
  /** Sürüş yalnız kendi parçasının içinde görünür. */
  private sur(p: number, r: Rgb, o: Nokta, n: Nokta, g: CanvasRenderingContext2D, kalin: number) {
    const [t, k] = this.gecici, x = Math.max(0, Math.floor(Math.min(o.x, n.x) - kalin - 2)), y = Math.max(0, Math.floor(Math.min(o.y, n.y) - kalin - 2)), w = Math.min(W, Math.ceil(Math.max(o.x, n.x) + kalin + 2)) - x, h = Math.min(H, Math.ceil(Math.max(o.y, n.y) + kalin + 2)) - y;
    this.kirli = true; if (w <= 0 || h <= 0) return;
    k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); k.globalCompositeOperation = 'source-over'; k.clearRect(x, y, w, h); k.drawImage(this.maske.get(p)!, x, y, w, h, x, y, w, h);
    k.globalCompositeOperation = 'source-in'; k.strokeStyle = css(r); k.lineWidth = kalin * 2; k.lineCap = 'round'; k.beginPath(); k.moveTo(o.x, o.y); k.lineTo(n.x + 0.01, n.y); k.stroke(); k.restore(); g.drawImage(t, x, y, w, h, x, y, w, h);
  }

  private adim(dt: number) {
    for (const [p, y] of this.yayilan) { y.r += dt * 1.6; this.kirli = true; if (y.r > (this.duzen.genis ? 1160 : 560)) { this.yayilan.delete(p); this.boya(p, y.renk); } }
    for (const [p, y] of this.islak) { // ıslak boya altı adımda döner
      if (y.r === y.son && !y.sil) continue; const once = Math.max(0, y.t - y.dur) / y.sure; y.t += dt; const q = Math.max(0, y.t - y.dur) / y.sure; if (q >= 1) { if (y.sil) this.temizle(p); else { y.r = y.son; this.islakBoya(p, y.r); } } else if (Math.floor(q * 6) !== Math.floor(once * 6)) { y.r = karma(y.bas, y.son, Math.floor(q * 6) / 6); this.islakBoya(p, y.r); }
    }
    const e = this.solan; if (e) { const once = Math.floor((e.t / e.sure) * 6); e.t += dt; const q = Math.min(6, Math.floor((e.t / e.sure) * 6)); if (q !== once) this.eskiBoya(q > 5 ? e.son : karma(e.bas, e.son, q / 6)); if (q > 5) this.solan = undefined; }
    if (this.kirli) this.ciz();
  }
  private ciz() {
    this.kirli = false; const g = this.tuval[1], [t, k] = this.gecici; g.clearRect(0, 0, W, H);
    if (this.bitenEski) { const b = this.biten[1]; this.bitenEski = false; b.clearRect(0, 0, W, H); for (const [p, r] of this.dolu) { k.globalCompositeOperation = 'copy'; k.drawImage(this.maske.get(p)!, 0, 0); k.globalCompositeOperation = 'source-in'; if (this.doku && this.dokulu.has(p)) k.drawImage(this.doku, 0, 0, W, H); else { k.fillStyle = css(r); k.fillRect(0, 0, W, H); } b.drawImage(t, 0, 0); } }
    g.drawImage(this.biten[0], 0, 0);
    g.drawImage(this.serbest[0], 0, 0);
    for (const [p, y] of this.yayilan) { // kendi parçasının içinde yayılan boya
      k.globalCompositeOperation = 'copy'; k.drawImage(this.maske.get(p)!, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = css(this.islak.get(p)?.r ?? y.renk); k.beginPath(); k.arc(y.x, y.y, y.r, 0, 7); k.fill(); g.drawImage(t, 0, 0);
    }
    k.globalCompositeOperation = 'source-over';
  }
  /** Eski resim yukarı çekilir, ipe yenisi iner. */
  async degis(yukle: () => Promise<void>) { if (this.durus.y > YUKARI.y + 1) await this.git(YUKARI, 520); await yukle(); await bekle(120); await this.git(ONDE, 640); void this.salla(1100, 1.6); }
}
