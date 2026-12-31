/**
 * Canlı düğme: bütün uygulamanın tek ortak düğmesi (Barış'ın onayı, 24 Aralık 2026).
 *
 * Dururken tek resimdir (assets/ortak/dugme/*.webp). Basınca resmin yerine aynı görünen katmanlar kurulur, kapak çöker,
 * bırakınca yaylanır, işaret kendi hareketini yapar; hareket bitince katmanlar kaldırılır, tek resim kalır.
 *
 *   canliDugme('ev', { tikla })        yeni düğme kurar
 *   canlandir(button)                  içinde ortak düğme resmi olan var olan <button>/<a>'yı yerinde canlandırır
 *   canliDugmeleriBagla(kok)           kökteki bütün ortak düğmeleri, sonradan eklenenleri de canlandırır (sayfa başına tek satır)
 *
 * Ev ve geri ekranı değiştirir: hareketin başı görünsün diye iş kısa süre bekletilir (tablo: bekle, ms). İş kaybolmaz:
 * sayfa gizlenirse ya da düğme ekrandan kalkarsa hemen çalışır; beklerken gelen basış yutulur. Test kipinde (?test=1) ve
 * "hareketi azalt" ayarında bekleme yoktur.
 *
 * Düğme başına ayar (HTML niteliği): data-canli="ileri" türü elle söyler · data-canli="yok" dokunma ·
 * data-canli-bekle="0" beklemeyi kaldırır (sayfa çeviren ok zaten beklemez: 'onceki', 'sonraki') · data-canli-bosta="yok" kendiliğinden kıpırdamasın.
 */
import { AKIS, CIK, EZIK, HAREKET, oynatHareket, T, YAY, UCUS_SURE, ucusKareleri, YEDEK, type CanliTur, type Kare, type Oynatan, type UcanAd, type Ucus } from './canli-dugme-hareket';
import tablo from './canli-dugme-tablo.json';
import olcu from '../../assets/ortak/dugme/katman/yer.json';
import './canli-dugme.css';

export type { CanliTur } from './canli-dugme-hareket';

interface Satir { dosya: string; renk: string; ad: string; bekle?: number }
/** Renk, dosya ve ad: tek yer canli-dugme-tablo.json */
export const CANLI_TABLO = tablo as Record<CanliTur, Satir>;
const PARCA = olcu.parca as Partial<Record<CanliTur, string[]>>;
const YER = olcu.yer as Record<string, number[]>;

const dosyaAdi = (yol: string) => yol.replace(/^.*\/|\.webp$/g, '');
const adresler = (d: Record<string, string>) => new Map(Object.entries(d).map(([y, a]) => [dosyaAdi(y), a]));
const KATMAN = adresler(import.meta.glob<string>('../../assets/ortak/dugme/katman/*.webp', { eager: true, query: '?url', import: 'default' }));
const DURGUN = adresler(import.meta.glob<string>('../../assets/ortak/dugme/*.webp', { eager: true, query: '?url', import: 'default' }));

// ---------------------------------------------------------------- saf mantık (birim testi)

/** Ekran değiştiren iş kısa süre bekler; aynı anda tek iş, bekleyen iş asla kaybolmaz. */
export class GecisKapisi {
  private is: (() => void) | null = null;
  private saat: ReturnType<typeof setTimeout> | undefined;
  private izle: ReturnType<typeof setInterval> | undefined;

  get bekliyor(): boolean { return this.is !== null; }

  /** İşi `ms` sonra çalıştırır; `gorunur()` false olursa hemen. Zaten bekleyen iş varsa bunu almaz (basış yutulur). */
  al(ms: number, is: () => void, gorunur: () => boolean = () => true): boolean {
    if (this.is) return false;
    this.is = is;
    if (ms <= 0) { this.hemen(); return true; }
    this.saat = setTimeout(() => this.hemen(), ms);
    this.izle = setInterval(() => { if (!gorunur()) this.hemen(); }, 40);
    return true;
  }

  /** Bekleyen iş varsa şimdi çalışır (sayfa gizleniyor, düğme kalktı) */
  hemen(): void {
    const is = this.is;
    clearTimeout(this.saat); clearInterval(this.izle);
    this.is = null;
    is?.();
  }
}

/** Ekranı değiştiren düğmenin bekleme süresi. `ozel`: data-canli-bekle niteliği ya da seçenek */
export function beklemeSuresi(tur: CanliTur, d: { test: boolean; az: boolean; hazir: boolean; ozel?: string | number | null }): number {
  if (d.test || d.az || !d.hazir) return 0;
  const o = d.ozel === undefined || d.ozel === null || d.ozel === '' ? NaN : Number(d.ozel);
  return Math.min(700, Math.max(0, Number.isFinite(o) ? o : CANLI_TABLO[tur].bekle ?? 0));
}

/** Ekran değiştikten sonra bu süre içinde gelen yeni ev/geri basışı sayılmaz: yeni ekranın geri düğmesi aynı köşededir, çift dokunuş iki ekran geri götürürdü */
export const CIFT_BASIS = 600;
export const ciftBasis = (sonGecis: number, simdi: number): boolean => simdi - sonGecis < CIFT_BASIS;

/** Resim adresinden düğme türü: önce birebir adres, sonra dosya adı */
export function turBul(adres: string | null | undefined, harita: ReadonlyMap<string, CanliTur>): CanliTur | null {
  if (!adres) return null;
  const tam = harita.get(adres);
  if (tam) return tam;
  const ad = /ortak\/dugme\/([\w-]+)\.webp/.exec(adres)?.[1];
  return ad ? DOSYADAN.get(ad) ?? null : null;
}
const DOSYADAN = new Map<string, CanliTur>();
for (const [t, s] of Object.entries(CANLI_TABLO) as [CanliTur, Satir][]) if (!DOSYADAN.has(s.dosya)) DOSYADAN.set(s.dosya, t);

export const BOSTA = { sessizlik: 8000, enAz: 11000, enCok: 18000, ustUste: 5 };
/** Boştaki kıpırtı yalnız çocuk bir süredir dokunmuyorken, söz ve başka hareket yokken olur; birkaç kezden sonra susar */
export function bostaOlur(d: { gizli: boolean; sonDokunus: number; simdi: number; soz: boolean; hareketli: boolean; ustUste: number }): boolean {
  return !d.gizli && !d.soz && !d.hareketli && d.ustUste < BOSTA.ustUste && d.simdi - d.sonDokunus >= BOSTA.sessizlik;
}

// ---------------------------------------------------------------- ortam

const VAR = typeof document !== 'undefined' && typeof location !== 'undefined';
/** Uçtan uca test kipi (src/ui/dom.ts → TEST_MODU ile aynı bayrak): hareket ve bekleme yok */
const TEST = VAR && new URLSearchParams(location.search).has('test');
const azaltilmis = VAR && typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const azMi = () => !!azaltilmis?.matches;

const tamAdres = (a: string) => { try { return new URL(a, document.baseURI).href; } catch { return a; } };
const HARITA = new Map<string, CanliTur>();
function haritayiKur(): void {
  HARITA.clear();
  for (const [tur, s] of Object.entries(CANLI_TABLO) as [CanliTur, Satir][]) {
    const a = DURGUN.get(s.dosya);
    if (a) for (const b of [a, tamAdres(a)]) if (!HARITA.has(b)) HARITA.set(b, tur);
  }
}
if (VAR) haritayiKur();

/** Durgun resmin adresi (henüz çizilmemişse undefined) */
export const canliResimAdresi = (tur: CanliTur): string | undefined => DURGUN.get(CANLI_TABLO[tur].dosya);
/** Yalnız deneme sayfası için: durgun resimleri başka klasörden gösterir */
export function canliResimleriDegistir(yeni: Record<string, string>): void {
  for (const [ad, a] of Object.entries(yeni)) DURGUN.set(ad, a);
  haritayiKur();
}

// ---------------------------------------------------------------- katmanlar

const bosZamanda = (is: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(is, { timeout: 1200 }) : setTimeout(is, 200));
/** Uçan küçük parçalar bir kez yüklenir, bellekte tutulur */
const ucanlar = new Map<string, HTMLImageElement>();
/** Kurulmuş ve resimleri çözülmüş bekleyen hareketli hâller: ilk basışta boşluk görünmez */
const havuz = new Map<CanliTur, Sahne[]>();
const havuzaKoy = (s: Sahne) => { const h = havuz.get(s.tur) ?? []; if (h.length < 2 && !h.includes(s)) h.push(s); havuz.set(s.tur, h); };
const hazirlanan = new Set<CanliTur>();
const hazirTurler = new Set<CanliTur>();
/** Katmanları önden yükler ve çözer. Çizimi henüz gelmemiş tür hazır olmaz, düğme tek resimle basılır. */
function hazirla(tur: CanliTur): void {
  if (!PARCA[tur] || hazirlanan.has(tur)) return;
  hazirlanan.add(tur);
  for (const ad of ['uc-kalp', 'uc-nota', 'uc-bulut', 'uc-yildiz']) if (!ucanlar.has(ad)) {
    const i = new Image(); i.src = KATMAN.get(ad) ?? ''; ucanlar.set(ad, i);
    i.decode().catch(() => undefined);
  }
  const s = new Sahne(tur);
  s.coz().then(() => { havuzaKoy(s); hazirTurler.add(tur); }, () => hazirlanan.delete(tur));
}
/** Aynı türden birkaç düğme varsa (kartlardaki oklar, dinle düğmeleri) birincisi oynarken ötekine de çözülmüş sahne hazır olsun */
function yedekle(tur: CanliTur): void {
  if (havuz.get(tur)?.length || document.querySelectorAll(`[data-cd="${tur}"]`).length < 2) return;
  const s = new Sahne(tur);
  s.coz().then(() => havuzaKoy(s), () => undefined);
}

/** Çizimlerin ölçüsü: düğme 728x788; durgun resim ve bütün katmanlar, düğmenin ortalandığı 788'lik karedir. */
const G = 728, KARE = 788, PAY = (KARE - G) / 2;
const yuzde = (v: number) => `${(v / KARE) * 100}%`;
const kutu = ([x, y, w, h]: number[]) => `left:${yuzde(x + PAY)}!important;top:${yuzde(y)}!important;width:${yuzde(w)}!important;height:${yuzde(h)}!important`;
const TAM = 'left:0!important;top:0!important;width:100%!important;height:100%!important';
/**
 * Katman: durgun resimle aynı kareyi kaplar, böylece tarayıcı hepsini aynı piksele oturtur ve tek resme dönerken kayma olmaz.
 * Hareketin yüzdeleri ve ekseni ise çizimin kendi kutusuna göredir (yer.json): eksen burada, kaymalar Sahne.oyna'da çevrilir.
 */
function cizim(ad: string, sinif = '', ek = '', eksen = '50% 50%'): string {
  const [x, y, w, h] = YER[ad], [ex, ey] = eksen.split(' ').map((v) => parseFloat(v) / 100);
  return `<img class="${sinif}" data-p="${ad}" data-kutu="${w / KARE} ${h / KARE}" src="${KATMAN.get(ad) ?? ''}" alt="" draggable="false" decoding="sync" style="${TAM};transform-origin:${yuzde(x + PAY + ex * w)} ${yuzde(y + ey * h)}${ek}">`;
}
/** Dururken görünmeyen, yalnız kendi kutusunu kaplayan küçük resim */
const tekResim = (ad: string, konum: string, sinif = '', ek = '', parca = ad) => `<img class="${sinif}" data-p="${parca}" src="${KATMAN.get(ad) ?? ''}" alt="" draggable="false" decoding="sync" style="${konum}${ek}">`;

function yuzHtml(tur: CanliTur): string {
  const p = PARCA[tur]!, eksen = HAREKET[tur].eksen;
  const isaret = (ad: string) => cizim(ad, 'cd-isaret', '', eksen), sakli = ';opacity:0', dalga = '-90% 50%';
  switch (tur) {
    case 'ev':
      return `<span class="cd-kino" data-p="kino" style="${kutu(YER.kino)}">${[0, 1, 2, 3].map((i) => tekResim('kino-' + i, TAM, '', i ? sakli : '')).join('')}</span>` +
        `<span class="cd-isaret" style="${TAM};transform-origin:50% 68%">${cizim('ev')}${cizim('kapi', '', '', '0% 50%')}${tekResim('kapi-acik', kutu(YER['kapi-acik']), 'cd-mentese', sakli)}</span>`;
    case 'geri': case 'ileri': case 'onceki': case 'sonraki':
      return [0, 1].map((i) => tekResim('uc-bulut', kutu(YER[p[0]]), '', sakli, 'toz' + i)).join('') + isaret(p[0]);
    case 'dinle': case 'sesAcik':
      return cizim('dalga2', '', '', dalga) + cizim('dalga1', '', '', dalga) + isaret('hoparlor') + (tur === 'sesAcik' && PARCA.sesKapali ? cizim('cubuk', '', sakli) : '');
    case 'sesKapali':
      return cizim('dalga2', '', sakli, dalga) + cizim('dalga1', '', sakli, dalga) + isaret('hoparlor-orta') + cizim('cubuk');
    default:
      return p.length > 1 ? `<span class="cd-isaret" style="${TAM};transform-origin:50% 46%">${p.map((a) => cizim(a)).join('')}</span>` : isaret(p[0]);
  }
}

const COKUK = 'translateY(5.4%) scale(1.012,.985)', INIS = 75;
const suanki = (el: Element) => getComputedStyle(el).transform;

/** Basılan düğmenin hareketli hâli: katmanlar, tek resmin tam üstünde ve onunla birebir aynı görünür */
class Sahne implements Oynatan {
  readonly kok = document.createElement('span');
  readonly isaret: HTMLElement;
  readonly kapak: HTMLElement;
  private readonly ucan: HTMLElement;
  private readonly son = new Map<Element, Animation>();
  private saatler: ReturnType<typeof setTimeout>[] = [];

  constructor(readonly tur: CanliTur) {
    const renk = CANLI_TABLO[tur].renk;
    this.kok.className = 'cd-sahne';
    this.kok.setAttribute('aria-hidden', 'true');
    this.kok.innerHTML = `<span class="cd-govde">${cizim('govde-' + renk)}<span class="cd-kapak">${cizim('kapak-' + renk)}<span class="cd-yuz">${yuzHtml(tur)}</span></span><span class="cd-ucan"></span></span>`;
    const q = (s: string) => this.kok.querySelector<HTMLElement>(s)!;
    this.isaret = q('.cd-isaret'); this.kapak = q('.cd-kapak'); this.ucan = q('.cd-ucan');
  }

  /** Bütün resimler çizilmeye hazır mı (değilse tek resim yerinde kalır, boşluk görünmez) */
  get tamam(): boolean { return [...this.kok.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0); }

  coz(): Promise<unknown> { return Promise.all([...this.kok.querySelectorAll('img')].map((i) => i.decode())); }

  parca(ad: string): Element { return this.kok.querySelector(`[data-p="${ad}"]`)!; }

  oyna(el: Element, kareler: Kare[], sure: number, gecikme = 0, yumus = AKIS): void {
    const o: KeyframeAnimationOptions = { duration: sure, delay: gecikme, fill: 'both', easing: 'linear' };
    const b = (el as HTMLElement).dataset.kutu?.split(' ').map(Number);
    if (b) kareler = kareler.map((v) => ({ ...v, transform: String(v.transform ?? 'none').replace(/translate\(([^%]+)%,([^%]+)%\)/, (_, x: string, y: string) => `translate(${+x * b[0]}%,${+y * b[1]}%)`) }));
    const k = kareler.map((v, i) => ({ ...v, easing: v.easing ?? (i === kareler.length - 2 ? yumus : AKIS) }));
    let a: Animation;
    // Eski tarayıcı linear(...) yayını tanımaz: yakın bir eğriye düşer
    try { a = el.animate(k, o); } catch { a = el.animate(k.map((v) => (String(v.easing).startsWith('linear(') ? { ...v, easing: YEDEK } : v)), o); }
    this.son.get(el)?.cancel();
    this.son.set(el, a);
  }

  /** Düğmeden çıkıp süzülen küçük parça: kalp, nota, duman, yıldız */
  ucur(ad: UcanAd, u: Ucus): void {
    const e = document.createElement('img');
    e.src = KATMAN.get('uc-' + ad) ?? ''; e.alt = ''; e.draggable = false; e.decoding = 'sync';
    e.style.cssText = `left:${yuzde(u.x + PAY)};top:${yuzde(u.y)};width:${yuzde(u.boy)};margin:${yuzde(-u.boy / 2)} 0 0 ${yuzde(-u.boy / 2)}`;
    this.ucan.append(e);
    const kalk = () => e.remove();
    e.animate(ucusKareleri(u), { duration: u.sure ?? UCUS_SURE, delay: u.gecikme ?? 0, fill: 'both' }).finished.then(kalk, kalk);
  }

  /** Kapak basılı yerinden yaylanarak kalkar. Çok kısa basışta önce sonuna kadar iner: her basış aynı güçte görünür */
  kapakKalk(gecen = INIS): void {
    const t = suanki(this.kapak), kalan = Math.max(0, INIS - gecen), S = 620 + kalan, yay = azMi() ? CIK : YAY;
    this.oyna(this.kapak, kalan > 8 ? [{ transform: t, easing: CIK }, { transform: COKUK, offset: kalan / S, easing: yay }, { transform: 'none' }] : [{ transform: t }, { transform: 'none' }], S, 0, yay);
  }

  sonra(ms: number, is: () => void): void { this.saatler.push(setTimeout(is, ms)); }

  /** Yarım kalan hareketin zamanlı işleri ve uçan parçaları kalkar (yeniden basış) */
  temizle(): void {
    this.saatler.forEach(clearTimeout); this.saatler = [];
    this.ucan.replaceChildren();
  }

  /** Düğmeden ayrılır, bütün parçaları yerine döner, sonraki basış için saklanır */
  kaldir(): void {
    this.temizle();
    this.son.forEach((a) => a.cancel()); this.son.clear();
    this.kok.remove();
    havuzaKoy(this);
  }
}

// ---------------------------------------------------------------- düğme

export interface CanliAyar {
  tur?: CanliTur;
  /** Ekran değiştiren düğmenin bekleme süresi (ms); 0: bekleme yok */
  bekle?: number;
  /** false: kimse dokunmazken de kıpırdamaz */
  bosta?: boolean;
}

const DUGMELER = new WeakMap<Element, Canli>();
const acikSahneler = new Set<Canli>();
const kapi = new GecisKapisi();
/** Bizim yeniden yolladığımız tıklamalar: bir daha tutulmaz */
const bizimki = new WeakSet<Event>();
let sonDokunus = 0, ustUste = 0, sonGecis = -1e9;
let bekleyen: Canli | null = null;

const kullanilabilir = (el: Element) => !el.matches(':disabled,[aria-disabled="true"]');

class Canli {
  tur: CanliTur | null = null;
  basili = false;
  private resim: HTMLImageElement | null = null;
  private sahne: Sahne | null = null;
  private gizlenen: Element[] = [];
  private mesgul = 0;
  private bitis: ReturnType<typeof setTimeout> | undefined;
  private donus: ReturnType<typeof setTimeout> | undefined;
  private sonTik = -1e9;
  private inis = 0;

  constructor(readonly el: HTMLElement, private ayar: CanliAyar) { this.tani(); }

  ayarla(a: CanliAyar): void { this.ayar = { ...this.ayar, ...a }; this.tani(); }
  get hareketli(): boolean { return this.basili || !!this.sahne; }
  /** Ekran değiştirir (ev, geri); data-canli-bekle="0" olan sayfa okları değildir */
  get gecisli(): boolean { return !!this.tur && beklemeSuresi(this.tur, { test: false, az: false, hazir: true, ozel: this.el.dataset.canliBekle ?? this.ayar.bekle }) > 0; }
  get bostaIster(): boolean { return this.ayar.bosta !== false && this.el.dataset.canliBosta !== 'yok'; }

  /** Düğmenin içindeki ortak resmi ve türünü bulur */
  tani(): void {
    const elle = this.ayar.tur ?? (this.el.dataset.canli as CanliTur | undefined);
    let resim: HTMLImageElement | null = null, tur: CanliTur | null = null;
    for (const i of this.el.querySelectorAll('img')) {
      if (i.closest('.cd-sahne')) continue;
      const t = turBul(i.getAttribute('src'), HARITA) ?? HARITA.get(i.src) ?? null;
      if (t) { resim = i; tur = t; }
    }
    // Aynı dosyayı kullanan iki tür (dinle / ses açık, silgi / geri sil) elle söylenebilir; resim değişince resmin türü geçerlidir
    if (elle && elle in CANLI_TABLO && (!tur || CANLI_TABLO[elle].dosya === CANLI_TABLO[tur].dosya || sadeceEs(elle, tur))) tur = elle;
    if (tur === 'dinle' && this.tur === 'sesKapali') tur = 'sesAcik';
    this.resim = resim; this.tur = tur;
    if (tur) { this.el.dataset.cd = tur; if (!TEST && !azMi()) bosZamanda(() => { hazirla(tur!); const es = OBUR_HAL[tur!]; if (es) hazirla(es); this.dokunmaAlani(); }); }
    else delete this.el.dataset.cd;
  }

  /** Dokunma alanı en az 56 px: küçük düğmenin çevresine görünmez pay */
  private dokunmaAlani(): void {
    if (!this.el.isConnected || this.el.querySelector(':scope > .cd-dokun')) return;
    const w = this.el.offsetWidth, h = this.el.offsetHeight;
    if (!w || !h || (w >= 56 && h >= 56)) return;
    this.konumla();
    const s = document.createElement('span');
    s.className = 'cd-dokun';
    s.style.inset = `${Math.min(0, (h - 56) / 2)}px ${Math.min(0, (w - 56) / 2)}px`;
    this.el.append(s);
  }

  private konumla(): void { if (getComputedStyle(this.el).position === 'static') this.el.style.position = 'relative'; }

  /** Tek resmin ekranda kapladığı kare, düğmenin iç kenarına göre (düğme ya da üstü ölçeklenmiş olsa da doğru) */
  private yer(): { x: number; y: number; w: number; h: number; ayna: string } | null {
    const d = this.el.getBoundingClientRect(), hedef = this.resim ?? this.el, r = hedef.getBoundingClientRect(), cs = getComputedStyle(hedef);
    if (r.width < 4 || r.height < 4 || cs.visibility === 'hidden') return null;
    const ham = d.width / (this.el.offsetWidth || d.width), k = Math.abs(d.width - this.el.offsetWidth) < 1 ? 1 : ham;
    const n = (v: string) => (parseFloat(v) || 0) * k;
    const sol = this.resim ? n(cs.paddingLeft) + n(cs.borderLeftWidth) : n(cs.borderLeftWidth), ust = this.resim ? n(cs.paddingTop) + n(cs.borderTopWidth) : n(cs.borderTopWidth);
    const sag = this.resim ? n(cs.paddingRight) + n(cs.borderRightWidth) : n(cs.borderRightWidth), alt = this.resim ? n(cs.paddingBottom) + n(cs.borderBottomWidth) : n(cs.borderBottomWidth);
    let w = r.width - sol - sag, h = r.height - ust - alt, x = r.left - d.left + sol, y = r.top - d.top + ust;
    if (!this.resim || cs.objectFit !== 'fill') {
      const b = this.resim && cs.objectFit === 'cover' ? Math.max(w, h) : Math.min(w, h);
      x += (w - b) / 2; y += (h - b) / 2; w = h = b;
    }
    return { x: x / k - this.el.clientLeft, y: y / k - this.el.clientTop, w: w / k, h: h / k, ayna: this.resim && cs.scale.startsWith('-1') ? '-1 1' : '' };
  }

  /** Katmanları kurar; hazır değilse false döner ve tek resim yerinde kalır */
  private kur(): boolean {
    if (this.sahne?.kok.isConnected && this.sahne.tur === this.tur) return true;
    if (!this.tur || !hazirTurler.has(this.tur)) return false;
    this.konumla();
    const h = havuz.get(this.tur) ?? [], s = h.find((v) => v.tamam) ?? new Sahne(this.tur), y = this.sahne?.kok.isConnected ? null : this.yer();
    if (!s.tamam) { s.coz().then(() => havuzaKoy(s), () => undefined); return false; }
    // Tek resmin çizildiği tam ekran pikselleri: katmanlar da oraya oturur
    if (y) {
      const d = this.el.getBoundingClientRect(), p = devicePixelRatio || 1, k = Math.abs(d.width - this.el.offsetWidth) < 1;
      const o = (v: number, bas: number) => (k ? Math.round((v + bas) * p) / p - bas : v), sol = d.left + this.el.clientLeft, ust = d.top + this.el.clientTop;
      const x = o(y.x, sol), z = o(y.y, ust);
      y.w = o(y.x + y.w, sol) - x; y.h = o(y.y + y.h, ust) - z; y.x = x; y.y = z;
    }
    if (y) s.kok.style.cssText = `left:${y.x}px;top:${y.y}px;width:${y.w}px;height:${y.h}px;${y.ayna ? `scale:${y.ayna}` : ''}`;
    else if (this.sahne) s.kok.style.cssText = this.sahne.kok.style.cssText;
    else return false;
    if (h.includes(s)) h.splice(h.indexOf(s), 1);
    const tur = this.tur;
    bosZamanda(() => yedekle(tur));
    // Başka hâle geçerken kapak eski yerinden sürer: üste atlamaz, yaylanmasını (basılıysa inişini) tamamlar
    const kapak = this.sahne?.kok.isConnected ? suanki(this.sahne.kapak) : 'none';
    this.sahne?.kaldir();
    this.sahne = s;
    this.el.append(s.kok);
    if (kapak !== 'none') {
      s.oyna(s.kapak, [{ transform: kapak }, { transform: this.basili ? COKUK : 'none' }], this.basili ? INIS : 620, 0, this.basili ? CIK : YAY);
    }
    this.gizle();
    acikSahneler.add(this);
    return true;
  }

  private gizle(): void {
    this.gizlenen.forEach((e) => e.classList.remove('cd-gizli', 'cd-fonsuz'));
    const src = this.resim?.getAttribute('src');
    this.gizlenen = this.resim ? [...this.el.querySelectorAll('img')].filter((i) => !i.closest('.cd-sahne') && i.getAttribute('src') === src) : [this.el];
    this.gizlenen.forEach((e) => e.classList.add(this.resim ? 'cd-gizli' : 'cd-fonsuz'));
  }

  /** Hareketli hâli kaldırır, tek resmi geri getirir */
  kapa(): void {
    clearTimeout(this.bitis); clearTimeout(this.donus);
    this.gizlenen.forEach((e) => e.classList.remove('cd-gizli', 'cd-fonsuz'));
    this.gizlenen = [];
    this.sahne?.kaldir();
    this.sahne = null; this.mesgul = 0;
    acikSahneler.delete(this);
  }

  private kapanisKur(ms: number): void {
    clearTimeout(this.bitis);
    this.bitis = setTimeout(() => { if (!this.basili) this.kapa(); }, Math.max(ms, this.mesgul - performance.now()) + 30);
  }

  bas(): void {
    if (this.basili || TEST) return;
    this.basili = true;
    this.inis = performance.now();
    clearTimeout(this.donus);
    if (!this.kur()) {
      this.resim?.animate([{ translate: '0 0' }, { translate: '0 4%' }], { duration: 75, fill: 'forwards', easing: CIK, id: 'cd-bas' });
      return;
    }
    const s = this.sahne!;
    s.oyna(s.kapak, [{ transform: suanki(s.kapak) }, { transform: COKUK }], INIS, 0, CIK);
    if (performance.now() >= this.mesgul && !azMi()) s.oyna(s.isaret, [T(), EZIK], INIS, 0, CIK);
  }

  /** Parmak kalktı: kapak yaylanır. Tıklama gelmezse işaret de sessizce yerine döner */
  birak(): void {
    if (!this.basili) return;
    this.basili = false;
    this.resim?.getAnimations().filter((a) => a.id === 'cd-bas').forEach((a) => a.cancel());
    const s = this.sahne;
    if (!s) return;
    s.kapakKalk(performance.now() - this.inis);
    if (performance.now() >= this.mesgul && !azMi()) this.donus = setTimeout(() => s.oyna(s.isaret, [{ transform: suanki(s.isaret) }, T()], 500, 0, YAY), 40);
    this.kapanisKur(680);
  }

  /** `surer`: işaret şu anki duruşundan başlar (basılıyken ya da önceki hareketin ortasında yeniden basıldı) */
  private oynat(is: (s: Oynatan) => number, surer = false): void {
    const s = this.sahne;
    if (!s) return;
    clearTimeout(this.donus);
    s.temizle();
    this.mesgul = performance.now() + oynatHareket(s, is, surer ? suanki(s.isaret) : 'none');
    this.kapanisKur(0);
  }

  /** Tıklandı (parmak, klavye ya da ekran okuyucu). Bekleyecek süreyi döndürür. */
  tikla(): number {
    this.sonTik = performance.now();
    if (!this.tur || TEST || azMi()) return 0;
    if (this.sahne === null && !this.basili) { this.bas(); setTimeout(() => this.birak(), 90); }
    if (!this.sahne && !this.kur()) return 0;
    const tur = this.tur, bekle = beklemeSuresi(tur, { test: TEST, az: azMi(), hazir: true, ozel: this.el.dataset.canliBekle ?? this.ayar.bekle });
    const goster = () => { if (this.sahne?.tur === tur && this.tur === tur) this.oynat((s) => HAREKET[tur].goster(s), true); };
    // Ses açık/kapalı gibi düğmelerde iş resmi değiştirir: önce iş çalışsın, resim aynı kaldıysa hareket oynasın
    if (bekle) goster(); else setTimeout(goster, 0);
    return bekle;
  }

  /** İçerik değişti: resim yenilendiyse türü ve görünen hâli tazele */
  yenile(): void {
    const eski = this.tur, vardi = !!this.sahne, sesli = eski === 'sesKapali' || eski === 'sesAcik' || eski === 'dinle';
    this.tani();
    // Düğme bu arada ekrandan kalktı: katmanı geri koymak izleyiciyi yeniden uyandırır, sayfa sonsuz döngüde kilitlenirdi
    if (!this.el.isConnected) { this.kapa(); return; }
    if (this.tur === eski) {
      if (vardi && this.sahne) {
        if (this.sahne.kok.parentNode !== this.el && this.tur) this.el.append(this.sahne.kok);
        this.gizle();
      }
      return;
    }
    const yakin = performance.now() - this.sonTik < 1500;
    if (!this.tur || !vardi || !yakin) { this.kapa(); return; }
    if (!hazirTurler.has(this.tur)) { this.kapa(); return; }
    // İçerik baştan kurulduysa eski hâl de silinmiştir: kapağın yeri okunabilsin diye bir an geri konur
    if (!this.sahne!.kok.isConnected) this.el.append(this.sahne!.kok);
    if (!this.kur()) { this.kapa(); return; }
    const h = HAREKET[this.tur], ses = this.tur === 'sesKapali' || this.tur === 'sesAcik';
    this.oynat((s) => (h.gecis && (!ses || sesli) ? h.gecis(s) : belir(s)));
  }

  kipirda(): void {
    if (this.hareketli || !this.tur || !this.kur()) return;
    const h = HAREKET[this.tur];
    this.oynat((s) => h.bosta(s));
  }
}
/** Başka işaret aynı düğmede belirir: küçükten yaylanarak */
const belir = (s: Oynatan): number => { s.oyna(s.isaret, [T(0, 0, 0.3), T()], 620, 0, YAY); return 620; };
/** Basınca resmi değişen düğmelerin öbür hâli: geçiş ilk basışta da oynasın diye birlikte hazırlanır */
const OBUR_HAL: Partial<Record<CanliTur, CanliTur>> = { sesAcik: 'sesKapali', dinle: 'sesKapali', sesKapali: 'sesAcik', oynat: 'duraklat', duraklat: 'oynat', mikrofon: 'mikrofonKapali', mikrofonKapali: 'mikrofon' };
const sadeceEs = (a: CanliTur, b: CanliTur) => (a === 'sesAcik' && b === 'dinle') || (a === 'geriSil' && b === 'silgi');

// ---------------------------------------------------------------- dinleyiciler (sayfa başına bir kez)

/** Yeni eklenen düğmelerin bekleyen taraması: ekran değişir değişmez basılan düğme de tanınsın diye hemen çalıştırılır */
let taraSimdi: (() => void) | null = null;
const ara = (e: Event): Canli | null => {
  for (let n = e.target instanceof Element ? e.target : null; n; n = n.parentElement) { const c = DUGMELER.get(n); if (c) return c; }
  return null;
};
const bulucu = (e: Event): Canli | null => {
  const c = ara(e);
  if (c || !taraSimdi) return c;
  taraSimdi();
  return ara(e);
};
const basan = new Map<number, Canli>();
const birakHepsi = () => { basan.forEach((c) => c.birak()); basan.clear(); };
/** Çalan söz ve efektler (uzun ya da dönen müzik sayılmaz) */
const calanlar = new Set<HTMLMediaElement>();
let sozKosulu: (() => boolean) | null = null;
/** Söz sürerken boştaki kıpırtı sussun: konuşması Web Audio ile çalan sayfa kendi koşulunu verir (ör. konusuyorMu) */
export function canliDugmeSus(kosul: () => boolean): void { sozKosulu = kosul; }

function sozVar(): boolean {
  if (sozKosulu?.()) return true;
  for (const m of calanlar) if (m.paused || m.ended) calanlar.delete(m); else if (!m.loop && !(m.duration > 45)) return true;
  return typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking;
}

/** Bekletilen tıklamayı aynı yerden yeniden yollar. Düğme bu arada kaldırıldıysa, dinleyicileri üst öğede olan sayfalar da duysun diye olay boyunca yerine geri konur. */
function yenidenTikla(hedef: Element, el: HTMLElement, e: MouseEvent, ustler: Element[]): void {
  const p = e as PointerEvent;
  const yeni = new PointerEvent('click', {
    bubbles: true, cancelable: true, composed: true, view: window, detail: e.detail, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY,
    button: 0, pointerId: p.pointerId ?? -1, pointerType: p.pointerType ?? '', isPrimary: p.isPrimary ?? false,
  });
  bizimki.add(yeni);
  let gecici: HTMLElement | null = null;
  if (!el.isConnected) {
    let tepe: Element = el;
    while (tepe.parentElement) tepe = tepe.parentElement;
    const bagli = ustler.find((u) => u.isConnected);
    if (bagli) { gecici = document.createElement('div'); gecici.hidden = true; gecici.style.display = 'none'; bagli.append(gecici); gecici.append(tepe); }
  }
  try { (el.contains(hedef) ? hedef : el).dispatchEvent(yeni); } finally { gecici?.remove(); }
}

function tiklama(e: MouseEvent): void {
  if (bizimki.has(e)) return;
  const c = bulucu(e);
  // Koddan yollanan tıklama (el.click()) bekletilmez, oynatılmaz
  if (!c || !e.isTrusted || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  const yut = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  if (kapi.bekliyor && (c === bekleyen || (c.tur && CANLI_TABLO[c.tur].bekle))) { yut(); return; }
  if (!kullanilabilir(c.el)) return;
  const gecisli = c.gecisli && !TEST;
  if (gecisli && ciftBasis(sonGecis, performance.now())) { yut(); return; }
  const ms = c.tikla();
  if (!ms) { if (gecisli) sonGecis = performance.now(); return; }
  yut();
  const el = c.el, hedef = e.target as Element, ustler: Element[] = [];
  for (let n = el.parentElement; n; n = n.parentElement) ustler.push(n);
  bekleyen = c;
  kapi.al(ms, () => { if (gecisli) sonGecis = performance.now(); yenidenTikla(hedef, el, e, ustler); }, () => el.isConnected && el.getClientRects().length > 0);
}

let kuruldu = false;
function dinleyicileriKur(): void {
  if (kuruldu || !VAR) return;
  kuruldu = true;
  const hizli = { capture: true, passive: true };
  const dokundu = () => { sonDokunus = performance.now(); ustUste = 0; };
  addEventListener('pointerdown', (e) => {
    dokundu();
    const c = bulucu(e);
    if (!c || e.button || c.basili || !kullanilabilir(c.el)) return;
    basan.get(e.pointerId)?.birak();
    basan.set(e.pointerId, c);
    c.bas();
  }, hizli);
  const kalkti = (e: PointerEvent) => { dokundu(); basan.get(e.pointerId)?.birak(); basan.delete(e.pointerId); };
  addEventListener('pointerup', kalkti, hizli);
  addEventListener('pointercancel', kalkti, hizli);
  // Fare pencerenin dışında bırakıldıysa basılı kalmasın
  addEventListener('pointermove', (e) => { if (basan.size && e.pointerType === 'mouse' && !e.buttons) kalkti(e); }, hizli);
  addEventListener('keydown', dokundu, hizli);
  addEventListener('blur', birakHepsi);
  addEventListener('click', tiklama, true);
  // Sayfa gizlenirken bekleyen iş hemen yapılır
  document.addEventListener('visibilitychange', () => { if (document.hidden) { kapi.hemen(); birakHepsi(); } });
  addEventListener('pagehide', () => kapi.hemen());
  // Geri tuşuyla bellekten dönen sayfada yarım kalmış hareket görünmesin; ekran dönünce yerler değişir
  const hepsiniKapa = () => { birakHepsi(); acikSahneler.forEach((c) => c.kapa()); };
  addEventListener('pageshow', (e) => { if (e.persisted) hepsiniKapa(); });
  addEventListener('resize', hepsiniKapa);
  if (TEST) return;
  const asil = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) { calanlar.add(this); return asil.call(this); };
  bostaDongusu();
}

/** Aynı anda tek düğme, uzun aralıklarla: ekrandaki canlı düğmelerden biri küçük bir hayat belirtisi verir */
function bostaDongusu(): void {
  let onceki: Element | null = null;
  const dongu = () => setTimeout(() => {
    dongu();
    if (azMi() || !bostaOlur({ gizli: document.hidden, sonDokunus, simdi: performance.now(), soz: sozVar(), hareketli: acikSahneler.size > 0 || kapi.bekliyor, ustUste })) return;
    const adaylar = [...document.querySelectorAll<HTMLElement>('[data-cd]')].filter((el) => {
      const c = DUGMELER.get(el);
      if (!c?.tur || !c.bostaIster || !kullanilabilir(el) || !hazirTurler.has(c.tur)) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) return false;
      // Üstü pencere ya da perdeyle örtülü düğme kıpırdamaz
      const ust = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !!ust && el.contains(ust);
    });
    const secim = adaylar.length > 1 ? adaylar.filter((el) => el !== onceki) : adaylar;
    const el = secim[Math.floor(Math.random() * secim.length)];
    if (!el) return;
    onceki = el; ustUste++;
    DUGMELER.get(el)!.kipirda();
  }, BOSTA.enAz + Math.random() * (BOSTA.enCok - BOSTA.enAz));
  dongu();
}

let icIzleyici: MutationObserver | null = null;
const bizden = (n: Node) => n instanceof Element && (n.classList.contains('cd-sahne') || n.classList.contains('cd-dokun'));
function izle(el: HTMLElement): void {
  icIzleyici ??= new MutationObserver((kayitlar) => {
    const degisen = new Set<Canli>();
    for (const k of kayitlar) {
      const t = k.target as Element;
      if (t.closest('.cd-sahne')) continue;
      const eklenen = [...k.addedNodes], cikan = [...k.removedNodes];
      if (k.type === 'childList' && eklenen.every(bizden) && cikan.every((n) => bizden(n) && !(n as Element).classList.contains('cd-sahne'))) continue;
      for (let n: Element | null = t; n; n = n.parentElement) { const c = DUGMELER.get(n); if (c) { degisen.add(c); break; } }
    }
    degisen.forEach((c) => c.yenile());
  });
  icIzleyici.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
}

/**
 * Var olan düğmeyi yerinde canlandırır. Yapısı, sınıfları ve tıklama işi değişmez; içindeki ortak düğme resmini kendisi tanır.
 * İki kez çağırmak zararsızdır. Tanınan resim yoksa hiçbir şey yapmaz.
 */
export function canlandir(el: HTMLElement, ayar: CanliAyar = {}): HTMLElement {
  if (!VAR || el.dataset.canli === 'yok') return el;
  const eski = DUGMELER.get(el);
  if (eski) { eski.ayarla(ayar); return el; }
  const c = new Canli(el, ayar);
  if (!c.tur) return el;
  DUGMELER.set(el, c);
  dinleyicileriKur();
  izle(el);
  return el;
}

/** Yazılı düğmenin gövdeleri: yazı boşlukta kalmasın diye sayfa açılırken yüklenir, bellekte tutulur */
const govdeler: HTMLImageElement[] = [];
function govdeleriYukle(): void {
  if (govdeler.length) return;
  for (const [ad, a] of DURGUN) if (/^(kapsul|yuvarlak)-/.test(ad)) { const i = new Image(); i.src = a; i.decode().catch(() => undefined); govdeler.push(i); }
}

/** Kökteki bütün ortak düğmeleri ve sonradan eklenenleri canlandırır. Sayfanın girişinde bir kez çağrılır. */
export function canliDugmeleriBagla(kok: HTMLElement = document.body): void {
  if (!VAR) return;
  govdeleriYukle();
  let saat: ReturnType<typeof setTimeout> | undefined;
  const tara = () => {
    clearTimeout(saat); saat = undefined; taraSimdi = null;
    for (const i of kok.querySelectorAll<HTMLImageElement>('img')) {
      const a = i.getAttribute('src');
      if (!a || !(turBul(a, HARITA) ?? HARITA.get(i.src))) continue;
      const d = i.closest<HTMLElement>('button,a[href],[role="button"]');
      if (d && !DUGMELER.has(d) && !i.closest('.cd-sahne')) canlandir(d);
    }
    for (const d of kok.querySelectorAll<HTMLElement>('[data-canli]')) if (!DUGMELER.has(d)) canlandir(d);
  };
  tara();
  new MutationObserver(() => { saat ??= setTimeout(tara, 120); taraSimdi = tara; }).observe(kok, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
}

/** Boştaki kıpırtıyı elle başlatır (deneme sayfası, "buraya bas" yönlendirmesi) */
export function canliKipirdat(el: HTMLElement): void { DUGMELER.get(el)?.kipirda(); }

export interface CanliDugmeSecenek extends Omit<CanliAyar, 'tur'> {
  /** Ekran okuyucunun söylediği ad; verilmezse tablodaki ad */
  etiket?: string;
  sinif?: string;
  /** CSS genişliği (ör. '72px', 'clamp(64px,8vw,96px)'); verilmezse --cd değişkeni, o da yoksa 72px */
  boy?: string;
  tikla?: (e: MouseEvent) => void;
}

/** Yeni canlı düğme kurar */
export function canliDugme(tur: CanliTur, s: CanliDugmeSecenek = {}): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `cd ${s.sinif ?? ''}`.trim();
  if (s.boy) b.style.setProperty('--cd', s.boy);
  const i = document.createElement('img');
  i.className = 'cd-resim'; i.alt = ''; i.draggable = false; i.decoding = 'sync';
  b.append(i);
  canliDugmeDegistir(b, tur, s.etiket);
  if (s.tikla) b.addEventListener('click', s.tikla);
  canlandir(b, { bekle: s.bekle, bosta: s.bosta });
  return b;
}

/** Kurulmuş düğmenin türünü değiştirir (ses açık ↔ kapalı, oynat ↔ duraklat); basıldıktan hemen sonra çağrılırsa geçişi oynar */
export function canliDugmeDegistir(b: HTMLElement, tur: CanliTur, etiket: string = CANLI_TABLO[tur].ad): void {
  const i = b.querySelector<HTMLImageElement>('img.cd-resim'), a = canliResimAdresi(tur);
  if (i && a) i.src = a;
  b.dataset.canli = tur;
  b.setAttribute('aria-label', etiket);
}
