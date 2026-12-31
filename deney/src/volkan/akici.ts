// Deneyler · Köpüren Renk Volkanı: kareler arası akıcı geçiş (yönetici 14 Aralık: "uygulamada hâlâ uçan kareler var").
// Astra'nın kareleri tek tek duruyor; burada iki kare arasındaki yol sürekli çizilir:
//  · Karakter: poz değişince baş eski pozdaki yerinden yeni pozdaki yerine yaylanır (bel tezgâh çizgisinde sabit kalır).
//  · Köpük: her karenin dolu kutusu bilinir; gösterilen kare o andaki kutuya oturtulur, kutu kesintisiz büyür ve iner.
// Hesaplar DOM'suz (birim testi: tests/unit/deney-volkan-akici.test.ts); çizim yalnız transform ve opaklıkla.

export interface Yay { x: number; v: number }
/** Sönümlü yay: hedefe doğru bir adım (dt saniye; büyük adımlar bölünür, sekme arkada kalsa da patlamaz). */
export function yayla(y: Yay, hedef: number, dt: number, sertlik: number, sonum: number) {
  let kalan = Math.min(dt, 0.1);
  while (kalan > 1e-6) {
    const h = Math.min(kalan, 1 / 120);
    y.v += (sertlik * sertlik * (hedef - y.x) - 2 * sonum * sertlik * y.v) * h;
    y.x += y.v * h;
    kalan -= h;
  }
}

// ===== Karakter =====
export interface Bas { x: number; y: number }
/** Pozların baş (gözlerin ortası) noktası, poz tuvalinin pikseliyle (Kino 382 × 540, Lokum 300 × 360). */
export const BASLAR: Readonly<Record<string, Bas>> = {
  'kino-hazir-0': { x: 200, y: 324 }, 'kino-hazir-1': { x: 200, y: 324 }, 'kino-hazir-isaret': { x: 208, y: 318 },
  'kino-onluk-0': { x: 212, y: 230 }, 'kino-onluk-1': { x: 187, y: 232 }, 'kino-onluk-2': { x: 197, y: 232 }, 'kino-onluklu': { x: 197, y: 241 },
  'kino-gozluk-0': { x: 193, y: 296 }, 'kino-gozluk-1': { x: 192, y: 296 }, 'kino-gozluk-2': { x: 189, y: 300 },
  'kino-bekle-0': { x: 192, y: 303 }, 'kino-bekle-1': { x: 192, y: 303 }, 'kino-isaret': { x: 193, y: 285 }, 'kino-dusun': { x: 184, y: 260 },
  'kino-merak': { x: 199, y: 282 }, 'kino-saskin': { x: 190, y: 274 }, 'kino-kahkaha': { x: 187, y: 260 }, 'kino-iyy': { x: 190, y: 283 },
  'kino-alkis': { x: 180, y: 260 }, 'kino-geri': { x: 189, y: 282 }, 'kino-hapsir-0': { x: 191, y: 309 }, 'kino-hapsir-1': { x: 183, y: 319 },
  'kino-gozluk-kopuk': { x: 187, y: 270 }, 'kino-sil': { x: 183, y: 281 },
  'lokum-ilk-0': { x: 149, y: 209 }, 'lokum-ilk-1': { x: 149, y: 209 }, 'lokum-gozluk-0': { x: 144, y: 203 }, 'lokum-gozluk-1': { x: 149, y: 196 },
  'lokum-bekle-0': { x: 149, y: 185 }, 'lokum-bekle-1': { x: 149, y: 185 }, 'lokum-uzat': { x: 148, y: 160 }, 'lokum-gul': { x: 150, y: 180 },
  'lokum-alkis': { x: 150, y: 170 }, 'lokum-saskin': { x: 148, y: 176 }, 'lokum-iyy': { x: 150, y: 184 }, 'lokum-zipla': { x: 149, y: 147 },
  'lokum-saklan': { x: 149, y: 330 }, 'lokum-egil': { x: 149, y: 378 },
};
/**
 * Pozun çizimini başı `h` noktasına getiren dönüşüm: bel (tuvalin alt kenarı, `boy`) yerinde kalır. Baş çiziminden aşağıdaysa
 * önce biraz ezilir, kalanını tezgâhın arkasına inerek alır; yukarıdaysa uzar (bel tezgâhtan kopmaz).
 */
export function basaOturt(a: Bas, h: Bas, boy: number, ezilme = 0.9): { sx: number; sy: number; egim: number; dy: number } {
  // Neredeyse bütünüyle tezgâhın arkasındaki pozlar (eğilme, saklanma) yalnız iner kalkar.
  if (boy - a.y < 40) return { sx: 1, sy: 1, egim: 0, dy: Math.max(0, h.y - a.y) };
  const b = boy - a.y, gerek = (boy - h.y) / b;
  const sy = Math.max(ezilme, gerek);
  return { sy, sx: 1 / Math.sqrt(Math.min(1.35, Math.max(0.8, sy))), egim: (h.x - a.x) / (b * sy), dy: h.y - (boy - sy * b) };
}

type Poz = { el: HTMLElement; ad: string; g: number; cikiyor: boolean };
/** Üst üste duran pozları tek bir "baş yayı" ile oynatır. */
export class AkiciPozlar {
  private h: { x: Yay; y: Yay } | null = null;
  private acik: Poz[] = [];
  private don = 0;
  private son = 0;
  private hopVar = 0;
  constructor(private readonly en: number, private readonly boy: number, private readonly az: boolean) {}
  /** Yeni poz, baş aynı noktadayken eskisinin yerini alır ve kendi duruşuna yaylanır. Başı çok uzaktaysa (Lokum eğilirken) önce beden iner, çizim yolda değişir. */
  gec(ad: string, el: HTMLElement) {
    const bas = BASLAR[ad];
    for (const p of this.acik) p.cikiyor = p.el !== el;
    const var_ = this.acik.find((p) => p.el === el);
    if (!this.h || this.az || !bas) {
      for (const p of this.acik) if (p.el !== el) this.kapat(p);
      this.acik = [{ el, ad, g: 1, cikiyor: false }];
      if (bas) this.h = { x: { x: bas.x, v: 0 }, y: { x: bas.y, v: 0 } };
      el.classList.add('acik');
      this.yaz();
      return;
    }
    if (!var_) this.acik.push({ el, ad, g: 0, cikiyor: false });
    else { this.acik = [...this.acik.filter((p) => p !== var_), var_]; }
    el.classList.add('acik');
    this.yaz();
    this.calis();
  }
  /** Sevinç zıplaması: bel yerinde, beden yay gibi uzar (çizim tezgâhtan kopmaz). */
  hopla(kac = 1, guc = 1) {
    if (this.az || !this.h) return;
    this.hopVar = Math.max(this.hopVar, kac);
    this.it(guc);
  }
  private it(guc: number) { if (this.h) { this.h.y.v -= this.boy * 2.1 * guc; this.hopVar--; this.calis(); } }
  private kapat(p: Poz) {
    p.el.classList.remove('acik');
    p.el.style.transform = p.el.style.opacity = p.el.style.zIndex = '';
  }
  private hedef() { return this.acik.find((p) => !p.cikiyor) ?? this.acik[this.acik.length - 1]; }
  private calis() {
    if (this.don) return;
    this.son = performance.now();
    this.don = requestAnimationFrame(this.adim);
  }
  private readonly adim = (t: number) => {
    const dt = Math.max(0, Math.min(0.1, (t - this.son) / 1000));
    this.son = t;
    this.don = 0;
    const h = this.h, p = this.hedef();
    if (!h || !p) return;
    const b = BASLAR[p.ad];
    yayla(h.x, b.x, dt, 17, 0.62);
    yayla(h.y, b.y, dt, 17, 0.5);
    // Yeni çizim ancak baş yerine yaklaşınca belirir (uzaktan gelince gereğinden çok uzamasın).
    const yakin = this.boy - b.y < 40 ? h.y.x > b.y - 14 : (this.boy - h.y.x) / (this.boy - b.y) < 1.45;
    // Baş iki çizimde de aynı noktada: çizim tek karede değişir (yarı saydam geçişte iki Kino üst üste görünüyordu).
    if (yakin) { p.g = 1; for (const e of this.acik) if (e.cikiyor) e.g = 0; }
    this.acik = this.acik.filter((e) => { if (e.cikiyor && e.g <= 0) { this.kapat(e); return false; } return true; });
    this.yaz();
    const durgun = Math.abs(h.y.v) < 4 && Math.abs(h.y.x - b.y) < 0.4 && Math.abs(h.x.v) < 4 && Math.abs(h.x.x - b.x) < 0.4;
    if (this.hopVar > 0 && h.y.v > 0 && h.y.x > b.y) this.it(0.85);
    if (durgun && this.acik.length === 1 && p.g >= 1) { h.x = { x: b.x, v: 0 }; h.y = { x: b.y, v: 0 }; this.yaz(); return; }
    this.calis0();
  };
  private calis0() { if (!this.don) this.don = requestAnimationFrame(this.adim); }
  private yaz() {
    const h = this.h;
    this.acik.forEach((p, i) => {
      const a = BASLAR[p.ad];
      p.el.style.zIndex = String(i);
      p.el.style.opacity = p.g >= 1 ? '' : String(Math.max(0, p.g));
      if (!h || !a) { p.el.style.transform = ''; return; }
      const d = basaOturt(a, { x: h.x.x, y: h.y.x }, this.boy);
      if (Math.abs(d.sy - 1) < 0.0005 && Math.abs(d.egim) < 0.0005 && Math.abs(d.dy) < 0.05) { p.el.style.transform = ''; return; }
      // Alt kenar ortası sabit (transform-origin 50% 100%). Eğim: yukarıdaki her piksel `egim` kadar yana kayar.
      const ex = (this.en / 2 - a.x) * (d.sx - 1);
      p.el.style.transform = 'translate(' + (ex / this.en) * 100 + '%,' + (Math.max(0, d.dy) / this.boy) * 100 + '%) matrix(' + d.sx + ',0,' + -d.egim * d.sy + ',' + d.sy + ',0,0)';
    });
  }
}

// ===== Köpük =====
export type Dolu = readonly [sol: number, ust: number, sag: number, alt: number];
/** Köpük karelerinin dolu kutusu (tuval 900 × 880, krater 450, 350; ölçüldü 14 Aralık). */
export const KOPUK_KUTU: Readonly<Record<string, Dolu>> = {
  'dogus-0': [380, 300, 520, 350], 'dogus-1': [355, 230, 545, 350], 'dogus-2': [295, 150, 605, 350],
  'tas-0': [290, 100, 610, 420], 'tas-1': [250, 100, 650, 520], 'tas-2': [210, 100, 690, 700],
  'ak-0': [150, 100, 750, 800], 'ak-1': [100, 100, 800, 850], 'ak-2': [60, 100, 840, 872],
  'birik-0': [75, 100, 825, 875], 'birik-1': [45, 100, 855, 875], 'birik-2': [25, 100, 875, 875],
  'kabar-0': [25, 100, 875, 875], 'kabar-1': [25, 85, 875, 875],
  'sonum-0': [25, 230, 875, 875], 'sonum-1': [25, 315, 875, 875],
  'fiskir-0': [300, 0, 600, 350], 'fiskir-1': [295, 12, 605, 350],
};
export const KOPUK_TUVAL = { w: 900, h: 880 } as const;
/** `k` kutusundaki çizimi `b` kutusuna oturtan dönüşüm (köken sol üst; kaydırma tuvalin yüzdesi). */
export function kutuyaOturt(k: Dolu, b: Dolu) {
  const sx = (b[2] - b[0]) / (k[2] - k[0]), sy = (b[3] - b[1]) / (k[3] - k[1]);
  return { sx, sy, tx: ((b[0] - k[0] * sx) / KOPUK_TUVAL.w) * 100, ty: ((b[1] - k[1] * sy) / KOPUK_TUVAL.h) * 100 };
}
export interface KopukAdimi { kare: string; ms: number; /** Bu karenin kutusu yerine (kabarırken nefes). */ kutu?: Dolu }
const TOHUM: Dolu = [436, 338, 464, 352];
/** Köpüğün akışı: adımlar sıraya girer; gösterilen kare o anki kutuya oturur, kutu yayla kesintisiz gider. */
export class KopukAkisi {
  private sira: { kare: string; bas: number; son: number; a: Dolu; b: Dolu }[] = [];
  private b: Yay[] = TOHUM.map((x) => ({ x, v: 0 }));
  private acik: { kare: string }[] = [];
  private don = 0;
  private son = 0;
  constructor(private readonly kareler: Readonly<Record<string, HTMLElement>>) {}
  basla() {
    this.dur();
    this.b = TOHUM.map((x) => ({ x, v: 0 }));
    this.son = performance.now();
    this.don = requestAnimationFrame(this.adim);
  }
  /** Adımları sona ekler; toplam süreyi döner (beklemek çağıranın işi). */
  ekle(adimlar: readonly KopukAdimi[]) {
    let t = Math.max(performance.now(), this.sira[this.sira.length - 1]?.son ?? 0), top = 0;
    let a = this.sira[this.sira.length - 1]?.b ?? TOHUM;
    for (const { kare, ms, kutu } of adimlar) {
      const b = kutu ?? KOPUK_KUTU[kare];
      this.sira.push({ kare, bas: t, son: t + ms, a, b });
      a = b; t += ms; top += ms;
    }
    return top;
  }
  dur() {
    cancelAnimationFrame(this.don);
    this.don = 0;
    this.sira = [];
    for (const { kare } of this.acik) this.kapat(kare);
    this.acik = [];
  }
  private kapat(kare: string) { const e = this.kareler[kare]; e.classList.remove('acik'); e.style.transform = e.style.opacity = e.style.zIndex = ''; }
  private readonly adim = (t: number) => {
    const dt = Math.max(0, Math.min(0.1, (t - this.son) / 1000));
    this.son = t;
    while (this.sira.length > 1 && t >= this.sira[0].son) this.sira.shift();
    const s = this.sira[0];
    if (s) {
      const u = Math.min(1, Math.max(0, (t - s.bas) / (s.son - s.bas)));
      for (let i = 0; i < 4; i++) yayla(this.b[i], s.a[i] + (s.b[i] - s.a[i]) * u, dt, 26, 0.8);
      // Adımın ortasında kendi karesine geçilir (kutusu o an yarı yoldadır: en az uzama).
      const ist = u < 0.35 && this.acik.length ? null : s.kare;
      const ust = this.acik[this.acik.length - 1];
      if (ist && ust?.kare !== ist) {
        // Kutular aynı: çizim tek karede değişir, biçim büyümeyi sürdürür (yarı saydam geçişte iki köpük üst üste görünüyordu).
        for (const k of this.acik) this.kapat(k.kare);
        this.acik = [{ kare: ist }];
        this.kareler[ist].classList.add('acik');
      }
      const b = this.b.map((y) => y.x) as unknown as Dolu;
      this.acik.forEach((k) => {
        const e = this.kareler[k.kare], d = kutuyaOturt(KOPUK_KUTU[k.kare], b);
        e.style.transform = 'translate(' + d.tx + '%,' + d.ty + '%) scale(' + d.sx + ',' + d.sy + ')';
      });
    }
    this.don = requestAnimationFrame(this.adim);
  };
}
