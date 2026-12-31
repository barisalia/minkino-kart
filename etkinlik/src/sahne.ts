import { efekt, istenen, konusuyor, soyle, sus } from './ses';
import elResmi from '../../assets/ortak/dugme/el.webp';
import ana from './olcu.json';
import sak from './saklambac-olcu.json';

/**
 * Etkinlik kitabının bir sayfası: sahne (asıl çizimin ölçüsünde), resim kartları ve parmakla taşıma.
 * Kitap telefonda dik tutulunca 90° döndürülür; bu yüzden bütün ekran noktaları "kitap noktası"na çevrilir.
 */
export type Nokta = [number, number];
export interface Kutu { x: number; y: number; w: number; h: number }
export interface Tanim {
  ad: string; klasor: string; fon: string; W: number; H: number;
  /** Kart sayısı; 0 ise sahne bütün ekranı kaplar. */
  kart: number;
  /** Taşan yüksekliğin ne kadarı üstten kesilir (0–1). */
  ust?: number;
  /** Taşan genişliğin ne kadarı soldan kesilir (0–1). */
  yan?: number;
  /** Geniş ekranda da bütün boyu görünsün: kenarlara fon uzar. */
  boyTam?: boolean;
  /** Dar ekranda en az bu genişlik görünsün; fon, verilen yükseklik çizgisi yerinde kalacak biçimde uzar. */
  enAz?: [number, number];
  /** Sayfa bitince ileri ve tekrar düğmeleri sağ üste çıkar (sağ altta karakter duruyorsa). */
  bitisUst?: boolean;
  /** bitisUst ile: tekrar düğmesi ilerinin soluna değil altına iner (solunda sahnenin eşyası duruyorsa). */
  tekrarAlt?: boolean;
  kur(s: Sayfa): () => void | Promise<void>;
}
const boylar: Record<string, Record<string, number[]>> = { ...(ana as unknown as Record<string, Record<string, number[]>>), saklambac: sak.boy as unknown as Record<string, number[]> };

/** Kitabın ekrandaki yeri: dönük mü, kaç piksel. */
export const kitap = { el: null as unknown as HTMLElement, w: 0, h: 0, donuk: false };
/** Köşe düğmelerinin boyu ve kenar payı (kitap pikseli). */
export const dugmeOlcu = (): { d: number; a: number } => ({ d: Math.max(46, Math.min(kitap.h * .125, 84)), a: Math.max(8, kitap.h * .022) });
export function kitapNoktasi(px: number, py: number): Nokta {
  const k = kitap.el.getBoundingClientRect();
  return kitap.donuk ? [py - k.top, k.right - px] : [px - k.left, py - k.top];
}
export function kutu(el: Element): Kutu {
  const r = el.getBoundingClientRect(), k = kitap.el.getBoundingClientRect();
  return kitap.donuk ? { x: r.top - k.top, y: k.right - r.right, w: r.height, h: r.width } : { x: r.left - k.left, y: r.top - k.top, w: r.width, h: r.height };
}

export class Sayfa {
  readonly el = document.createElement('section');
  readonly pencere = document.createElement('div');
  readonly sahne = document.createElement('div');
  readonly kartlar = document.createElement('div');
  oran = 1; boy = 80; yasiyor = true; bitti = false; basladi = false;
  /** Sahnenin ekranda görünen bölümü (sahne ölçüsünde). */
  gor = { x0: 0, y0: 0, x1: 0, y1: 0 };
  soru = ''; sonIs = performance.now();
  /** Oyunun elle oynanmayan açılışı: 'sozlu' iken ilk dokunuş kalan sözleri geçer, oyun hemen başlar. */
  acilis: 'yok' | 'sozlu' | 'gecildi' = 'yok';
  /** Dokunulacak şeyleri sırayla parlatır. */
  cagir: () => void = () => {};
  yerlesince: () => void = () => {};
  /** Hoparlör düğmesinin sayfaya özel işi; true dönerse cümle söylenmez. */
  tekrarDinle: () => boolean = () => false;
  bitince: () => void = () => {};
  /** Çocuk durunca elin göstereceği iş, sahne noktalarıyla: o anda yapılabilecek bir taşıma ya da (tek nokta) dokunma. Yapacak iş yoksa null. */
  elYolu: (() => [Nokta, Nokta?] | null) | null = null;
  /** Açılışta el kendiliğinden bir kez gösterilsin mi. Kendi elini gösteren oyun false yapar. */
  elAcilis = true;
  /** Parçalar sürüklenerek oynanıyor: açılıştaki el, parçayı tutup sahnenin ortasına doğru çeker. */
  surukle: boolean | (() => boolean) = false;
  /** Açılıştaki elin üstünde oynayacağı nesneler; verilmezse parlayanlar. Boş liste: henüz sırası değil. */
  elNesne: (() => HTMLElement[]) | null = null;
  /** Hareketi düz sürükleme olmayan oyunun açılışta göstereceği yol, sahne noktalarıyla. Sırası değilse null. */
  elIlk: (() => [Nokta, Nokta?] | null) | null = null;
  elGosterildi = false; private elSira = 0; private sonParlayan: HTMLElement[] = [];
  /** Çocuk bu sayfada bir şeye dokundu mu; açılış sözü ona göre kısalır. */
  dokundu = false;
  private hatirlat = 0; private sonEl: { a: Nokta; b: Nokta; soru: string } | null = null;
  private parlayan = new Set<HTMLElement>(); private parlama = 0;
  private saatler: number[] = [];
  private bekleyen: HTMLImageElement[] = [];

  constructor(readonly t: Tanim) {
    this.el.className = 'sayfa'; this.pencere.className = 'pencere'; this.sahne.className = 'sahne'; this.kartlar.className = 'kartlar';
    Object.assign(this.sahne.style, { width: t.W + 'px', height: t.H + 'px' });
    this.pencere.append(this.sahne); this.el.append(this.pencere, this.kartlar);
    Object.assign(this.resim(t.fon, this.sahne).style, { left: '0', top: '0', width: t.W + 'px', height: t.H + 'px' });
    this.her(3600, () => { if (!this.bitti && this.basladi) this.cagir(); });
    // İlk yönergeden sonra aynı soruyu beş dakikada en çok iki kez kendiliğinden hatırlat.
    // El ipucu ve çocuğun Dinle düğmesi bu sınırdan bağımsız.
    const sesliHatirlatmalar = new Map<string, number[]>();
    this.her(1000, () => {
      const an = performance.now();
      if (!this.basladi || this.bitti || !this.soru || document.hidden || konusuyor() || an - this.sonIs <= 9000) return;
      this.sonIs = an;
      const son = (sesliHatirlatmalar.get(this.soru) ?? []).filter(t => an - t < 300_000);
      if (son.length < 2) {
        sesliHatirlatmalar.set(this.soru, [...son, an]);
        void soyle(this.soru);
      }
      if (++this.hatirlat % 2 === 0) this.elHatirlat();
    });
    this.el.addEventListener('pointerdown', () => { this.basSes = istenen.ses; this.sonIs = performance.now(); this.hatirlat = 0; this.sonEl = null; if (this.basladi) { if (!this.dokundu) this.el.querySelector('.el')?.remove(); this.dokundu = true; if (this.acilis === 'sozlu') { this.acilis = 'gecildi'; if (konusuyor()) sus(); } } }, true);
    this.el.addEventListener('pointerup', (e) => { if (e.isPrimary && this.basladi && !this.bitti && this.pencere.contains(e.target as Node)) this.karsilik(kitapNoktasi(e.clientX, e.clientY)); }, true);
    // Parlama bitince iz kalmaz: sayfa kıvrılırken yeri değişen nesne bütün parlamaları baştan oynatıyordu.
    this.el.addEventListener('animationend', (e) => { if (!['cagir', 'cagir-sahne'].includes(e.animationName)) return; const r = (e.target as HTMLElement).closest<HTMLElement>('.sira'); if (r && this.parlayan.has(r)) this.sondur(r); });
  }
  // ── zaman: sayfa kapanınca hiçbir şey sürmez ──
  sonra(ms: number, is: () => void): number { const n = window.setTimeout(() => { if (this.yasiyor) is(); }, ms); this.saatler.push(n); return n; }
  /** Yalnız açık sayfada işler: arkada hazırlanan sayfa ses çıkarmaz. */
  her(ms: number, is: () => void): number { const n = window.setInterval(() => { if (this.yasiyor && this.basladi) is(); }, ms); this.saatler.push(n); return n; }
  bekle(ms: number): Promise<void> { return new Promise((r) => this.sonra(ms, r)); }
  /** Sayfa kapandıysa gerisi hiç çalışmaz. Söz her seferinde yenidir: ortak bir söz, kapanan bütün oyunları bellekte tutuyordu. */
  async biter(a: Animation): Promise<void> { await a.finished.catch(() => {}); if (!this.yasiyor) await new Promise<never>(() => {}); }
  kapat(): void { this.yasiyor = false; this.saatler.forEach((n) => { clearTimeout(n); clearInterval(n); }); for (const a of this.el.getAnimations({ subtree: true })) if (a.effect?.getTiming().iterations === Infinity) a.cancel(); /* süren hareket kapanan sayfayı bellekte tutuyordu */ this.el.remove(); }

  // ── çizimler ──
  /** `sonra`: yeri hazır durur, dosyası `getir` denince iner (ekranın uzağındaki çizim ilk ekranı bekletmez). */
  resim(ad: string, ekle: HTMLElement | null = null, sonra = false): HTMLImageElement {
    const r = new Image(), yol = '../assets/etkinlik/' + (ad.includes('/') ? ad : this.t.klasor + '/' + ad) + '.webp';
    if (sonra) r.dataset.yol = yol; else { r.src = yol; this.bekleyen.push(r); } r.alt = ''; r.draggable = false; ekle?.append(r);
    // Bir kez gelmeyen çizim (dar bellek, kopan bağlantı) yeniden istenir; oyun kırık resimle kalmaz.
    let kez = 0; r.addEventListener('load', () => { kez = 0; }); r.addEventListener('error', () => { if (this.yasiyor && kez < 6) window.setTimeout(() => { if (this.yasiyor && !r.naturalWidth) r.src = r.src; }, 120 * ++kez); });
    return r;
  }
  getir(r: HTMLImageElement): void { const { yol } = r.dataset; if (!yol) return; delete r.dataset.yol; r.src = yol; this.bekleyen.push(r); }
  /** Ekran sarsılır: verilen noktalara (px) gidip gelir. Her noktada kayma kadar büyür, kenardan sahnenin dışı görünmez. */
  sars(l: Nokta[], ms: number): Animation {
    const { x0, x1, y0, y1 } = this.gor, w = (x1 - x0) * this.oran, h = (y1 - y0) * this.oran;
    return this.sahne.animate([[0, 0], ...l, [0, 0]].map(([x, y]) => { const k = 1 + 2 * Math.max(Math.abs(x) / w, Math.abs(y) / h) * 1.05; return { translate: `${w * (1 - k) / 2 + x}px ${h * (1 - k) / 2 + y}px`, scale: String(k) }; }), { duration: ms });
  }
  olcu(ad: string): number[] { const [k, a] = ad.includes('/') ? ad.split('/') : [this.t.klasor, ad]; return boylar[k][a]; }
  /** Sahneye, sol üst köşesiyle. */
  koy(ad: string, x: number, y: number, olc: number, z: number): HTMLImageElement {
    const r = this.resim(ad, this.sahne), [w, h] = this.olcu(ad);
    Object.assign(r.style, { left: x + 'px', top: y + 'px', width: w * olc + 'px', height: h * olc + 'px', zIndex: String(Math.round(z)) }); return r;
  }
  private cozulen = new WeakMap<HTMLImageElement, Promise<void>>();
  /** Resim çözülünce döner; aynı resim iki yerden beklenirse tek iş yapılır. */
  coz(r: HTMLImageElement): Promise<void> { let q = this.cozulen.get(r); if (!q) { q = this.cozdur(r); this.cozulen.set(r, q); } return q; }
  /** Gösterinin ortasında: resim hazırsa hemen, değilse en çok `ms` kadar beklenir; gösteri hiçbir zaman uzun susmaz. */
  async cozKisa(r: HTMLImageElement, ms = 250): Promise<void> { await Promise.race([this.coz(r), new Promise<void>((c) => { window.setTimeout(c, ms); })]); }
  /** Yanıtı takılan bir resim oyunu ve sayfa çevirmeyi sonsuza dek bekletmez: 6 sn gelmezse bir kez yeniden istenir, yine gelmezse beklenmez (gelince kendiliğinden görünür). */
  private async cozdur(r: HTMLImageElement): Promise<void> {
    for (let i = 1, takildi = 0; i < 6 && this.yasiyor; i++) {
      const v = await Promise.race([r.decode().then(() => 'oldu', () => 'olmadi'), new Promise<string>((c) => window.setTimeout(() => c('takildi'), 6000))]); if (v === 'oldu') return;
      if (v === 'takildi') { if (++takildi > 1) return; if (!r.complete) r.src = r.src.split('?')[0] + '?yine=1'; } else await new Promise((c) => window.setTimeout(c, 150 * i));
    }
  }
  /** Bütün çizimler çözülür; oyun ancak bundan sonra başlar. */
  async hazir(): Promise<void> { await Promise.all(this.bekleyen.map((r) => this.coz(r))); this.bekleyen = []; }
  /** Yalnız ekranda duran çizimler (yanlardan `pay` sahne noktası fazlasıyla); kalanı arkadan çözülür. */
  async ekranHazir(pay = 0): Promise<void> {
    const p = kutu(this.el), k = pay * this.oran;
    await Promise.all(this.bekleyen.filter((r) => { const q = kutu(r); return getComputedStyle(r).visibility !== 'hidden' && q.x < p.x + p.w + k && q.x + q.w > p.x - k; }).map((r) => this.coz(r))); void this.hazir();
  }
  /** Yalnız ilk bakışta görünen çizimler: sayfa bunlarla çevrilir, sırası gelmeyenler çevirme sürerken çözülür. */
  async gorunenHazir(): Promise<void> {
    const gorunur = (r: HTMLElement): boolean => { for (let e: HTMLElement | null = r; e && e !== this.el; e = e.parentElement) { const c = getComputedStyle(e); if (e.style.visibility === 'hidden' || c.display === 'none' || c.opacity === '0') return false; } return true; };
    await Promise.all(this.bekleyen.filter(gorunur).map((r) => this.coz(r)));
  }

  // ── yerleşim: kartlar geniş telefonda sağda, tablette altta; kart yoksa sahne bütün ekran ──
  yerlestir(sagPay: number): void {
    const { w: G, h: Y } = kitap, { W, H, kart: n, ust = .8, yan = .5 } = this.t, a = Math.max(6, Y * .02);
    let w = G, h = Y;
    if (n && G / Y > 1.5) {
      this.boy = Math.min((Y - (n + 1) * a) / n, 190); w = G - this.boy - 2.4 * a - sagPay;
      Object.assign(this.kartlar.style, { left: w + 'px', top: '0', width: G - w - sagPay + 'px', height: Y + 'px', flexDirection: 'column' });
    } else if (n) {
      this.boy = Math.min(G / (n + .7), Y * .2); h = Y - this.boy - 2.2 * a;
      if (h > w * H / W) { h = w * H / W; this.boy = Math.min(G / (n + .4), Y - h - 2 * a); }
      Object.assign(this.kartlar.style, { left: '0', top: h + 'px', width: G + 'px', height: Y - h + 'px', flexDirection: 'row' });
    }
    let o = Math.max(w / W, h / H), sx = 0, sy = 0; const fon = (this.sahne.firstElementChild as HTMLElement).style, { boyTam, enAz } = this.t, f = [0, 0, W, H];
    if (boyTam && w / W > h / H) o = h / H; else if (enAz && h / H > w / enAz[0]) o = Math.max(w / enAz[0], w / W);
    this.oran = o; this.sahne.style.setProperty('--nokta', Math.max(1, w / 900) / o + 'px'); sx = (w - W * o) * yan; sy = (h - H * o) * ust;
    if (w > W * o + 1) { f[2] = w / o; f[0] = (W - f[2]) / 2; sx = -f[0] * o; } else if (h > H * o + 1 && enAz) { f[3] = h / o; f[1] = enAz[1] * (1 - f[3] / H); sy = -f[1] * o; }
    Object.assign(fon, { left: f[0] + 'px', top: f[1] + 'px', width: f[2] + 'px', height: f[3] + 'px' });
    Object.assign(this.pencere.style, { width: w + 'px', height: h + 'px' });
    this.sahne.style.transform = `translate(${sx}px,${sy}px) scale(${o})`;
    this.gor = { x0: -sx / o, y0: -sy / o, x1: (w - sx) / o, y1: (h - sy) / o };
    for (const k of this.kartlar.children) Object.assign((k as HTMLElement).style, { width: this.boy + 'px', height: this.boy + 'px' });
    this.yerlesince();
  }
  /** Sahne noktası → kitap noktası, ve tersi. */
  ekranda(x: number, y: number): Nokta { return [(x - this.gor.x0) * this.oran, (y - this.gor.y0) * this.oran]; }
  sahnede(px: number, py: number): Nokta { return [px / this.oran + this.gor.x0, py / this.oran + this.gor.y0]; }

  // ── kartlar ──
  kartEkle(ad: string, etiket: string, yuz: string, cerceve = true): HTMLButtonElement {
    const b = document.createElement('button'); b.dataset.ad = ad; b.setAttribute('aria-label', etiket);
    this.resim('saklambac/kart', b).className = 'cerceve'; this.resim('saklambac/kart-tamam'); const y = this.resim(yuz, b); y.className = cerceve ? 'yuz' : 'yuz esya'; this.kartlar.append(b); return b;
  }
  tikKoy(b: HTMLElement): void {
    const c = b.querySelector<HTMLImageElement>('.cerceve'); if (c) c.src = '../assets/etkinlik/saklambac/kart-tamam.webp';
    const t = this.resim('saklambac/tik', b); t.className = 'tik';
    t.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.5) rotate(8deg)', offset: .55 }, { transform: 'none' }], { duration: 430, delay: 240, fill: 'backwards', easing: 'ease-out' });
    this.sonra(260, () => efekt('tik'));
  }
  /** Sahnede bir noktada tik belirir. */
  tikSahne(x: number, y: number, boy = 190): HTMLImageElement {
    const t = this.resim('saklambac/tik', this.sahne);
    Object.assign(t.style, { left: x - boy / 2 + 'px', top: y - boy / 2 + 'px', width: boy + 'px', zIndex: '5000' });
    t.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.4) rotate(8deg)', offset: .55 }, { transform: 'none' }], { duration: 430, easing: 'ease-out' });
    efekt('tik'); return t;
  }
  private sondur(e: HTMLElement): void { e.classList.remove('sira', 'yerli'); this.parlayan.delete(e); }
  /** Verilenleri sırayla parlatır, öncekilerin parlaması söner; boş liste hepsini söndürür. */
  sirayla(l: HTMLElement[]): void {
    if (l.length) { this.sonParlayan = l; if (this.elAcilis && this.basladi) void this.elOnce(650); }
    const no = ++this.parlama; for (const e of [...this.parlayan]) if (!l.includes(e)) this.sondur(e);
    l.forEach((e, i) => this.sonra(i * 190, () => {
      if (no !== this.parlama || this.bitti) return; this.parlayan.add(e);
      e.classList.remove('sira', 'yerli'); void e.offsetWidth;
      // Yeri translate ile verilmiş nesne büyürken yeri de büyür, yana kayar: kayacağı kadar geri çekilir.
      const m = new DOMMatrix(getComputedStyle(e).transform), v = Math.hypot(m.e, m.f) > 12;
      if (v) { e.style.setProperty('--sx', m.e * -.1 + 'px'); e.style.setProperty('--sy', m.f * -.1 + 'px'); }
      e.classList.add('sira'); e.classList.toggle('yerli', v);
    }));
  }
  /** Oyunun karşılık vermediği nesne de cansız durmaz: olduğu yerde küçük bir zıplar. */
  private basSes = 0;
  private karsilik([x, y]: Nokta): void {
    const once = this.basSes; this.sonra(140, () => { // oyun parmak değerken de kalkarken de ses verebilir
      if (this.bitti || istenen.ses !== once || this.el.querySelector('.tutulan')) return; const alan = kitap.w * kitap.h; let en: HTMLElement | null = null, az = alan * .3;
      for (const e of this.sahne.querySelectorAll<HTMLElement>('img,canvas')) {
        const k = kutu(e), a = k.w * k.h; if (a >= az || a < alan * .002 || x < k.x || y < k.y || x > k.x + k.w || y > k.y + k.h) continue;
        if (!(e as HTMLElement & { checkVisibility(o: object): boolean }).checkVisibility({ opacityProperty: true, visibilityProperty: true }) || +getComputedStyle(e).opacity < .05 /* bekleyen duruşlar .0015 saydamlıkla hazır tutulur */ || /golge/.test(e.className + (e as HTMLImageElement).src)) continue; en = e; az = a;
      }
      if (!en) return; en.animate([{ translate: '0 0' }, { translate: '0 -14px' }, { translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], { duration: 340, easing: 'ease-out' }); if (!konusuyor()) efekt('al', 1.15, .5);
    });
  }
  /** El, bir noktadan öbürüne götürür gibi yapar. */
  elGoster(a: Nokta, b: Nokta): Promise<void> { this.sonEl = { a, b, soru: this.soru }; return this.elOynat(a, b, 2); }
  private async elOynat(a: Nokta, b: Nokta, tur: number): Promise<void> {
    this.elGosterildi = true; this.el.querySelector('.el')?.remove();
    const el = new Image(); el.className = 'el'; el.src = elResmi; const g = Math.max(64, kitap.h * .17); el.style.width = g + 'px'; this.el.append(el);
    const p = ([x, y]: Nokta, s = 1): string => `translate(${x - g * .3}px,${y - g * .1}px) scale(${s})`;
    await this.biter(el.animate([{ transform: p(a, 1.15), opacity: 0 }, { transform: p(a), opacity: 1, offset: .15 }, { transform: p(b), opacity: 1, offset: .8 }, { transform: p(b, 1.1), opacity: 0 }], { duration: 1500, iterations: tur, easing: 'ease-in-out' }));
    el.remove();
  }
  /** Dokunulacak yeri gösterir: el noktaya basıp kalkar (sahne noktası). */
  elBas(x: number, y: number): Promise<void> { const [a, b] = this.ekranda(x, y); return this.elGoster([a, b - 34], [a, b]); }
  /** Açılıştaki el yalnız hareketi öğretir, cevabı söylemez: parlayanlardan ikisine sırayla basar ya da ikisini sırayla ortaya doğru çeker. */
  private elParlayan(): boolean {
    if (!this.elNesne && !this.parlayan.size) return false;
    const orta: Nokta = [kitap.w / 2, kitap.h / 2], l = (this.elNesne?.() ?? this.sonParlayan).filter((e) => e.isConnected && getComputedStyle(e).visibility !== 'hidden').map((e) => { const k = kutu(e); return k.w > 8 && k.h > 8 ? k : [...e.querySelectorAll('img,canvas')].map(kutu).sort((a, b) => b.w * b.h - a.w * a.h)[0] ?? k; /* bazı oyunlarda nesnenin kutusu boş, çizim içindedir */ }).filter((k) => k.w > 8 && k.h > 8).map((k): Nokta => [k.x + k.w / 2, k.y + k.h / 2]).filter(([x, y]) => x > 0 && y > 0 && x < kitap.w && y < kitap.h);
    if (!l.length) return false; const no = this.elSira, cek = this.t.klasor !== 'kelebek' /* kelebek önce dokunularak seçilir */ && (typeof this.surukle === 'function' ? this.surukle() : this.surukle);
    void (async () => {
      for (const a of [l[0], l[1] ?? l[0]]) {
        if (this.dokundu || this.bitti || no !== this.elSira) return; const dx = orta[0] - a[0], dy = orta[1] - a[1], u = Math.hypot(dx, dy), boy = Math.min(u, Math.max(u * .36, kitap.h * .17));
        await this.elOynat(cek ? a : [a[0], a[1] - 34], !cek ? a : u < kitap.h * .12 ? [a[0] + kitap.h * .17, a[1]] : [a[0] + dx * boy / u, a[1] + dy * boy / u], 1);
      }
    })(); return true;
  }
  private elHatirlat(acilis = false): boolean {
    if (this.el.querySelector('.tutulan')) return false;
    const yolu = acilis && this.elIlk || this.elYolu;
    if (yolu) { const y = yolu(); if (!y) return false; if (y[1]) void this.elGoster(this.ekranda(...y[0]), this.ekranda(...y[1])); else void this.elBas(...y[0]); }
    else if (acilis) return this.elParlayan();
    else if (this.sonEl && this.sonEl.soru === this.soru) void this.elGoster(this.sonEl.a, this.sonEl.b); else return false;
    return true;
  }
  /** Söz anlamayan çocuk için: el, cümlenin bitmesini beklemeden gösterir; dokunulmadıysa bir kez daha. `birlikte` elin yanında oynayan şeydir. */
  async elOnce(ms: number, birlikte?: () => void): Promise<void> {
    this.elAcilis = false; const no = ++this.elSira;
    for (const ara of [ms, 5600]) for (let i = 0; i < 60; i++) { // sahne o an kendi işini yapıyorsa sıra çocuğa gelene kadar bekler
      await this.bekle(i ? 300 : ara); if (this.dokundu || !this.yasiyor || !this.basladi || this.bitti || no !== this.elSira) return; if (this.elHatirlat(true)) { birlikte?.(); break; }
    }
  }
  /** Açılış: çocuk ilk cümle sürerken de oynayabilir; oynamaya başladıysa kalan söz ve el onu bölmez. */
  async giris(basla: string, soru: string, goster = true): Promise<void> {
    this.soru = soru; this.cagir(); await this.anlat(basla); if (this.dokundu || !this.basladi) return;
    this.cagir(); const z = this.anlat(soru, true); if (goster && !this.elGosterildi) this.elHatirlat(); await z;
  }
  /** Cümle; soru cümleleri hoparlör düğmesiyle yeniden dinlenir. */
  anlat(ad: string, soru = false): Promise<void> { if (soru) this.soru = ad; if (this.acilis === 'gecildi') return Promise.resolve(); return this.yasiyor && this.basladi ? soyle(ad).then(() => { this.sonIs = performance.now(); }) : Promise.resolve(); }
  tamamla(): void { this.bitti = true; this.sirayla([]); this.el.querySelector('.el')?.remove(); this.bitince(); }
}

/** Ayağının bastığı noktayla taşınan, duruşları değişen karakter. Sırası (zIndex) ayağının yüksekliğidir. */
export class Kisi {
  readonly el = document.createElement('div');
  private durus: Record<string, HTMLImageElement> = {};
  x = 0; y = 0; simdi = '';
  constructor(readonly s: Sayfa, ad: string, duruslar: string[], olc: number | Record<string, number>) {
    this.el.className = 'kisi'; this.el.style.visibility = 'hidden'; s.sahne.append(this.el);
    for (const d of duruslar) {
      const dosya = d.includes('/') || !ad ? d : d ? `${ad}-${d}` : ad, r = s.resim(dosya, this.el), [w, h] = s.olcu(dosya), o = typeof olc === 'number' ? olc : olc[d];
      Object.assign(r.style, { width: w * o + 'px', height: h * o + 'px', left: -w * o / 2 + 'px', opacity: '0' });
      this.durus[d] = r;
    }
  }
  poz(d: string): HTMLImageElement { for (const k in this.durus) this.durus[k].style.opacity = k === d ? '1' : '0'; this.simdi = d; return this.durus[d]; }
  koy(x: number, y: number, z = y): void { this.x = x; this.y = y; this.sira(z); Object.assign(this.el.style, { left: x + 'px', top: y + 'px', visibility: 'visible' }); }
  sira(z: number): void { this.el.style.zIndex = String(Math.round(z)); }
  gizle(): void { this.el.style.visibility = 'hidden'; }
  private golge: HTMLImageElement | null = null;
  /** Ayağının altına gölge koyar; zıplayınca gölge yerde kalır, küçülür. en: gölgenin eni (sahne ölçüsünde), oran: boyunun enine oranı. */
  golgeli(en: number, dx = 0, dy = 0, oran = .296): this {
    const r = this.golge ?? this.s.resim('ortak/golge'), h = en * oran; this.golge = r; r.className = 'yer-golge'; this.el.prepend(r);
    Object.assign(r.style, { width: en + 'px', height: h + 'px', left: dx - en / 2 + 'px', bottom: dy - h / 2 + 'px' }); return this;
  }
  /** Yay çizerek (tepe: yayın en üst ayak yüksekliği) ya da düz gider. */
  async git(nereye: Nokta, ms: number, tepe?: number, olcBas = 1, aci = 0): Promise<void> {
    const [x0, y0] = [this.x, this.y], [x1, y1] = nereye, n = 16, kare: Keyframe[] = [], yerde: Keyframe[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n; let y = y0 + (y1 - y0) * t;
      if (tepe !== undefined) {
        const a = Math.max(y0 - tepe, 1), b = Math.max(y1 - tepe, 1), c = Math.sqrt(a) / (Math.sqrt(a) + Math.sqrt(b));
        y = t < c ? y0 - a * (1 - (1 - t / c) ** 2) : y0 - a + b * ((t - c) / (1 - c)) ** 2;
      }
      const s = olcBas + (1 - olcBas) * t ** 1.4, kalk = Math.max(0, y0 + (y1 - y0) * t - y);
      yerde.push({ transform: `translateY(${kalk / s}px) scale(${1 / (1 + kalk / 320)})`, opacity: .2 / (1 + kalk / 260) });
      kare.push({ transform: `translate(${x0 + (x1 - x0) * t - x1}px,${y - y1}px) rotate(${aci * Math.sin(t * Math.PI)}deg) scale(${s})` });
    }
    this.koy(x1, y1, Number(this.el.style.zIndex)); if (tepe !== undefined) this.golge?.animate(yerde, { duration: ms });
    await this.s.biter(this.el.animate(kare, { duration: ms }));
  }
  yere(d: string, ses = true): void {
    this.poz(d).animate([{ transform: 'scale(1.12,.84)' }, { transform: 'scale(.95,1.07)', offset: .45 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    if (ses) efekt('in');
  }
  /** Olduğu yerde zıplar. */
  async zipla(h = 90, d = this.simdi): Promise<void> { this.poz(d); await this.git([this.x, this.y], 460, this.y - h); this.yere(d, false); }
}

/** Yerde duran eşyanın altına gölge: (x, y) tabanın ortası, en: gölgenin eni, oran: boyunun enine oranı. */
export function golgeKoy(s: Sayfa, x: number, y: number, en: number, z = y - 1, oran = .296): HTMLImageElement {
  const r = s.resim('ortak/golge', s.sahne), h = en * oran; r.className = 'yer-golge';
  Object.assign(r.style, { left: x - en / 2 + 'px', top: y - h / 2 + 'px', width: en + 'px', height: h + 'px', zIndex: String(Math.round(z)) }); return r;
}
/** Yaylanarak yer değiştiren sahne parçası (düşen ananas, uçan çizme…): merkezden merkeze. */
export async function firlat(s: Sayfa, r: HTMLElement, dx: number, dy: number, ms: number, yay: number, aci = 0, olc = 1): Promise<void> {
  const n = 18, kare: Keyframe[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n; kare.push({ transform: `translate(${dx * t}px,${dy * t - yay * 4 * t * (1 - t)}px) rotate(${aci * t}deg) scale(${1 + (olc - 1) * t})` }); }
  await s.biter(r.animate(kare, { duration: ms, fill: 'forwards' }));
}

/** Kitap ve tek tek sayfalar aynı sözleşmeyi kullanır. Parmağı alamadıysak
 * oyundaki parçaya ve önceki seçime dokunmayız. */
export function parmakYakala(e: PointerEvent): boolean {
  const el = e.currentTarget as HTMLElement;
  try {
    el.setPointerCapture(e.pointerId);
    return el.hasPointerCapture(e.pointerId);
  } catch {
    // Parmak daha olay işlenmeden kalkmış olabilir.
    return false;
  }
}

/** Normal bırakmadan sonra da lostpointercapture gelir. Bırakma işleyicisi
 * işaretçi kimliğini ilk olayda sıfırlar. Alt öğeden taşan kaybı yoksay. */
export function birakmayiDinle(el: HTMLElement, bitir: (e: PointerEvent) => void, iptal = bitir): () => void {
  const kayip = (e: PointerEvent) => { if (e.target === el) iptal(e); };
  el.addEventListener('pointerup', bitir);
  el.addEventListener('pointercancel', iptal);
  el.addEventListener('lostpointercapture', kayip);
  return () => {
    el.removeEventListener('pointerup', bitir);
    el.removeEventListener('pointercancel', iptal);
    el.removeEventListener('lostpointercapture', kayip);
  };
}

export interface Ucan { el: HTMLElement; ic: HTMLImageElement; don(ms?: number): Promise<void>; git(x: number, y: number, olc: number, ms: number): Promise<void>; kaldir(): void }
export interface Tutma {
  /** Parmağın altındaki taşınabilir şey. */
  bul(hedef: HTMLElement, sx: number, sy: number): string | null;
  /** Taşınırken görünen çizim, kitap pikselinde eni ve asıl duran parça. */
  cizim(ad: string): { ad: string; en: number; kaynak: HTMLElement; kalk?: number };
  tut(ad: string): void;
  ust(ad: string | null, sx: number, sy: number): void;
  birak(ad: string, sx: number, sy: number, u: Ucan): void;
  /** Sayfaya özel olarak yerinden alınan parçayı geri koy. */
  iptal?(ad: string, u: Ucan): void;
  bos?(hedef: HTMLElement, sx: number, sy: number): void;
}
/** Sürükle-bırak; parmağı zorlanan çocuk önce eşyaya, sonra yerine dokunabilir. */
export class Tutucu {
  tutulan: string | null = null;
  private u: Ucan | null = null; private isaretci = -1; private bas: Nokta = [0, 0]; private t0 = 0; private en = 80; private kalk = .5;
  constructor(private s: Sayfa, private i: Tutma) {
    const { el } = s; s.surukle = true;
    el.addEventListener('pointerdown', (e) => {
      if (this.isaretci !== -1 || !e.isPrimary || s.bitti || !s.basladi) return;
      const hedef = e.target as HTMLElement, p = kitapNoktasi(e.clientX, e.clientY), [x, y] = s.sahnede(...p);
      const yeni = i.bul(hedef, x, y);
      if (this.tutulan && (!yeni || yeni === this.tutulan) && s.pencere.contains(hedef)) { this.tasi(p); this.birak(p); return; }
      if (!yeni) { i.bos?.(hedef, x, y); return; }
      if (!parmakYakala(e)) return;
      this.iptal(true);
      this.isaretci = e.pointerId;
      this.al(yeni, p);
    });
    el.addEventListener('pointermove', (e) => { if (e.pointerId === this.isaretci) this.tasi(kitapNoktasi(e.clientX, e.clientY)); });
    const son = (e: PointerEvent): void => {
      if (e.pointerId !== this.isaretci) return;
      this.isaretci = -1; s.sonIs = performance.now(); if (!this.tutulan) return;
      const p = kitapNoktasi(e.clientX, e.clientY);
      if (e.type !== 'pointerup') { this.iptal(false); return; }
      if (Math.hypot(p[0] - this.bas[0], p[1] - this.bas[1]) < 14 && performance.now() - this.t0 < 450) return; // dokundu: eşya havada bekler
      this.birak(p);
    };
    birakmayiDinle(el, son);
  }
  private iptal(secimDegisti: boolean): void {
    const ad = this.tutulan, u = this.u;
    if (!ad || !u) return;
    this.birakildi();
    if (this.i.iptal) this.i.iptal(ad, u);
    else if (secimDegisti) u.kaldir();
    else void u.don();
  }
  private al(ad: string, p: Nokta): void {
    const c = this.i.cizim(ad), k = kutu(c.kaynak), r = document.createElement('div'), ic = this.s.resim(c.ad, r); r.className = 'tutulan'; r.style.width = c.en + 'px'; this.s.el.append(r);
    this.en = c.en; this.kalk = c.kalk ?? .62; this.bas = p; this.t0 = performance.now(); this.tutulan = ad; c.kaynak.classList.add('tutuldu');
    const yer = (): string => new DOMMatrix(getComputedStyle(r).transform).toString();
    const kaldir = (): void => { r.remove(); if (this.tutulan !== ad) c.kaynak.classList.remove('tutuldu'); };
    this.u = {
      el: r, ic, kaldir,
      don: async (ms = 320) => {
        r.classList.remove('kondu');
        const b = r.offsetHeight || c.en; await this.s.biter(r.animate([{ transform: yer() }, { transform: `translate(${k.x + k.w / 2 - c.en / 2}px,${k.y + k.h / 2 - b / 2}px) scale(${k.w / c.en})` }], { duration: ms, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }));
        kaldir(); efekt('birak');
      },
      git: async (x, y, olc, ms) => {
        r.classList.add('kondu');
        const [a, b] = this.s.ekranda(x, y), h = r.offsetHeight || c.en;
        await this.s.biter(r.animate([{ transform: yer() }, { transform: `translate(${a - c.en / 2}px,${b - h / 2}px) scale(${olc})` }], { duration: ms, easing: 'ease-out', fill: 'forwards' }));
      },
    };
    this.s.el.querySelector('.el')?.remove(); efekt('al'); this.i.tut(ad); this.tasi(p);
  }
  private tasi([px, py]: Nokta): void {
    if (!this.u) return;
    const h = this.u.el.offsetHeight || this.en;
    this.u.el.style.transform = `translate(${px - this.en / 2}px,${py - h * this.kalk}px) rotate(-4deg)`;
    this.i.ust(this.tutulan, ...this.s.sahnede(px, py));
  }
  private birakildi(): void { this.tutulan = null; this.u = null; this.i.ust(null, 0, 0); }
  private birak(p: Nokta): void { const ad = this.tutulan, u = this.u; if (!ad || !u) return; this.birakildi(); this.i.birak(ad, ...this.s.sahnede(...p), u); }
}
/** Noktanın kutuya uzaklığı. */
export const uzaklik = ([bx, by, bw, bh]: number[], x: number, y: number): number => Math.hypot(Math.max(bx - x, 0, x - bx - bw), Math.max(by - y, 0, y - by - bh));

/** Kamera sahnedeki bir noktaya yaklaşır (kat: büyütme; 1 = bütün sahne). Kenarlar açılmaz; dokunma yalnız kamera geri çekilince alınır. */
export async function kamera(s: Sayfa, x: number, y: number, kat: number, ms: number): Promise<void> {
  const e = s.sahne, w = s.pencere.offsetWidth, h = s.pencere.offsetHeight, [px, py] = s.ekranda(x, y), c = getComputedStyle(e), once = { translate: c.translate, scale: c.scale }, k = (v: number, b: number): number => Math.max(b - b * kat, Math.min(0, v));
  const sonra = kat === 1 ? { translate: '0px 0px', scale: '1' } : { translate: `${k(w / 2 - px * kat, w)}px ${k(h / 2 - py * kat, h)}px`, scale: String(kat) };
  e.getAnimations().forEach((a) => a.id === 'kamera' && a.cancel()); Object.assign(e.style, kat === 1 ? { translate: '', scale: '' } : sonra);
  await s.biter(e.animate([{ translate: once.translate === 'none' ? '0px 0px' : once.translate, scale: once.scale === 'none' ? '1' : once.scale }, sonra], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', id: 'kamera' }));
}
/** Yalnız dokunmayla oynanan sayfalar: parmağın değdiği sahne noktası. */
export function dokun(s: Sayfa, is: (x: number, y: number) => void): void {
  s.el.addEventListener('pointerdown', (e) => { if (e.isPrimary && s.basladi && !s.bitti) is(...s.sahnede(...kitapNoktasi(e.clientX, e.clientY))); });
}
/** Olduğu yerde küçük tepki: sağa sola sallanır. */
export function salla(el: HTMLElement, aci = 7, ms = 420): Animation { return el.animate([{ transform: 'none' }, { transform: `rotate(${aci}deg)` }, { transform: `rotate(${-aci}deg)` }, { transform: `rotate(${aci * .6}deg)` }, { transform: 'none' }], { duration: ms }); }
/** Yerinde belirir. */
export function belir(el: HTMLElement, ms = 300, gec = 0): Animation { return el.animate([{ scale: '0' }, { scale: '1.15', offset: .65 }, { scale: '1' }], { duration: ms, delay: gec, fill: 'backwards', easing: 'ease-out' }); }
/** Kare kare hareket: is(t), t 0'dan 1'e. Sayfa kapanınca durur. */
export function kareler(s: Sayfa, ms: number, is: (t: number) => void): Promise<void> {
  return new Promise((bitti) => { const t0 = performance.now(), adim = (n: number): void => { if (!s.yasiyor) return; const t = Math.min(1, Math.max(0, (n - t0) / ms)); is(t); if (t < 1) requestAnimationFrame(adim); else bitti(); }; requestAnimationFrame(adim); });
}
