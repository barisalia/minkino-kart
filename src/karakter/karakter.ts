/**
 * Karakter: kişilikli, canlı bir hayvan (ortak bileşen: pazar müşterileri, ileride film ve diğer oyunlar).
 *
 * İki çizim biçimi, tek hareket motoru:
 * - İskelet varsa (assets/karakter-iskelet/<ad>.svg + .json; standart ekip/film/FILM-REHBERI.md §5) parçalar ayrı
 *   ayrı döner: kafa, kulaklar, kollar, bacak/ayak, kuyruk, gözler (kırpma), ağız / gaga (konuşma, yeme).
 * - Yoksa tek görsel (ör. assets/hayvanlar/<ad>.webp) bütün olarak esner, eğilir, seker.
 *
 * Hareketler işlemsel: her karede bir "poz" hesaplanır (bekleme nefesi + o anki hareket), sonra çizime uygulanır.
 * Mino'nun iskelet yaklaşımıyla aynı (src/mino/mino.ts): dönme noktaları çizimin 2048'lik koordinatlarında,
 * transform-box: view-box. Yalnız transform / opacity.
 */
import { Dudak, type KonusBilgi } from '../audio/dudak';
import { AGIZ_ACIKLIK, agizKatmaniSec, type AgizKatmani, type AgizSekli } from '../audio/dudak-mantik';
import { h, TEST_MODU } from '../ui/dom';
import { kisilik, type Kisilik, type Yuruyus } from './kisilik';

export interface IskeletBilgi {
  ad: string;
  boyut: number;
  /** kare olmayan tuval [en, boy] (ör. anne 428×1143); yoksa boyut × boyut */
  tuval?: [number, number];
  sira: string[];
  gizli: string[];
  bagli: Record<string, string>;
  donme: Record<string, [number, number]>;
  /** isteğe bağlı: ifade setleri (yoksa gizli eklerin adlarından türetilir) */
  ifadeler?: Record<string, { goster: string[]; gizle: string[] }>;
}

/** İfade adları ve onları gösteren gizli eklerin son ekleri (goz-uzgun, kulak-sol-dusuk …) */
const IFADE_EKLERI: Record<string, string[]> = {
  uzgun: ['uzgun', 'dusuk'],
  mutlu: ['mutlu'],
  saskin: ['saskin'],
  kizgin: ['kizgin'],
  // Pamuk (Dedektif Mino): utanmış (kızaran yanaklar, yere bakan gözler)
  utanmis: ['utanmis'],
  // Kino (ekip/kino/IFADELER.md): banyo ifadeleri
  heyecan: ['heyecan'],
  sicak: ['sicak'],
  titreme: ['titreme'],
  keyif: ['keyif'],
  uluma: ['uluma'],
};

/**
 * Katman adından türetilemeyen ifadeler: gösterilen ve gizlenen katmanlar açıkça (ekip/kino/IFADELER.md).
 * Elektrikler Kesildi!: korkmuş Kino (kulaklar başa yapışık, iri endişeli gözler, titrek ağız, kuyruk bacak arasında).
 */
const ACIK_IFADELER: Record<string, { goster: string[]; gizle: string[] }> = {
  korku: { goster: ['kafa-korku', 'goz-korku', 'agiz-korku', 'kuyruk-korku'], gizle: ['kulak-sol', 'kulak-sag', 'goz-sol', 'goz-sag', 'agiz', 'dil', 'kuyruk'] },
};

/**
 * Gizli eklerden ifade setleri: "<taban>-<ek>" katmanı gösterilir, tabanı gizlenir. Taban bir katmansa o
 * (kulak-sol-dusuk → kulak-sol), değilse tabanla başlayan görünür katmanlar (goz-uzgun → goz-sol, goz-sag).
 */
export function ifadeSetleri(b: Pick<IskeletBilgi, 'sira' | 'gizli' | 'ifadeler'>): Record<string, { goster: string[]; gizle: string[] }> {
  const setler: Record<string, { goster: string[]; gizle: string[] }> = {};
  for (const [ad, ekler] of Object.entries(IFADE_EKLERI)) {
    const goster: string[] = [];
    const gizle = new Set<string>();
    for (const id of b.gizli) {
      const ek = ekler.find((e) => id.endsWith('-' + e));
      if (!ek) continue;
      goster.push(id);
      const taban = id.slice(0, -(ek.length + 1));
      if (b.sira.includes(taban)) gizle.add(taban);
      else for (const x of b.sira) if (x.startsWith(taban + '-') && !b.gizli.includes(x)) gizle.add(x);
    }
    // ağız değişince ağzın dili de gider (ifade ağzı kendi dilini çizer)
    if (gizle.has('agiz') && b.sira.includes('dil') && !b.gizli.includes('dil')) gizle.add('dil');
    if (goster.length) setler[ad] = { goster, gizle: [...gizle] };
  }
  // adından türetilemeyen ifadeler (ör. kafa-korku kulakları gizler, kafayı değil): katmanları iskelette varsa
  for (const [ad, set] of Object.entries(ACIK_IFADELER)) {
    const goster = set.goster.filter((id) => b.gizli.includes(id));
    if (goster.length === set.goster.length) setler[ad] = { goster, gizle: set.gizle.filter((id) => b.sira.includes(id)) };
  }
  return { ...setler, ...(b.ifadeler ?? {}) };
}

const BILGILER = import.meta.glob<IskeletBilgi>('../../assets/karakter-iskelet/*.json', { eager: true, import: 'default' });
const SVGLER = import.meta.glob<string>('../../assets/karakter-iskelet/*.svg', { eager: true, query: '?url', import: 'default' });
const bilgi = (ad: string) => BILGILER[`../../assets/karakter-iskelet/${ad}.json`];
/** İskeletin JSON bilgisi (yoksa undefined); yandan görünüşler de (<ad>-profil) buradan */
export const iskeletBilgisi = (ad: string): IskeletBilgi | undefined => bilgi(ad);
const svgAdresi = (ad: string) => SVGLER[`../../assets/karakter-iskelet/${ad}.svg`];
export const iskeletVar = (ad: string) => !!bilgi(ad) && !!svgAdresi(ad);

/** SVG metni bir kez indirilir, sonra aynı karakterin bütün kopyaları kullanır */
const onbellek = new Map<string, Promise<string | null>>();
export function svgGetir(ad: string): Promise<string | null> {
  let p = onbellek.get(ad);
  if (!p) {
    p = fetch(svgAdresi(ad))
      .then((r) => (r.ok ? r.text() : null))
      .catch(() => null);
    onbellek.set(ad, p);
  }
  return p;
}

const AZ = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** kaş kırpımlarının sayfada tek kimliği (aynı karakterden birkaç kopya olabilir) */
let kasSayac = 0;

/** O karedeki duruş. Açılar derece; kol/kulak/bacak için + = dışa / yukarı kalkar. y: boyun %'si, - = yukarı */
export interface Poz {
  x: number;
  y: number;
  don: number;
  sx: number;
  sy: number;
  kafa: number;
  kafaY: number;
  kulakSol: number;
  kulakSag: number;
  kolSol: number;
  kolSag: number;
  bacakSol: number;
  bacakSag: number;
  kuyruk: number;
  gozKapali: boolean;
  agizAcik: number;
  burun: number;
  /** Dudak senkronunun şekli (konuşurken; null: karakterin kendi ağzı) */
  agizSekli?: AgizSekli | null;
  /** Kalkık kol (kol-sol-yukari / kol-sag-yukari katmanı, 30-160°; film: Oyuncu.durus yukSol / yukSag). 0: yok */
  yukSol?: number;
  yukSag?: number;
  /** Kaş (tek 'kas' katmanı iki yarıya bölünür): 1 çatık (iç uçlar iner, kaşlar yaklaşır), - kalkık (şaşkın / duygulu). 0: yok */
  kas?: number;
}
const bosPoz = (): Poz => ({ x: 0, y: 0, don: 0, sx: 1, sy: 1, kafa: 0, kafaY: 0, kulakSol: 0, kulakSag: 0, kolSol: 0, kolSag: 0, bacakSol: 0, bacakSag: 0, kuyruk: 0, gozKapali: false, agizAcik: 0, burun: 0, agizSekli: null });

export type HareketAdi = 'yuru' | 'var' | 'huy' | 'hayir' | 'ye' | 'dans' | 'sevin' | 'kokla' | 'bak';
interface Hareket {
  ad: HareketAdi;
  bas: number;
  sure: number;
  coz: () => void;
}

const S = Math.sin;
const PI = Math.PI;
/** 0..1 arasında yumuşak aç-kapa zarfı */
const zarf = (u: number, kenar = 0.15) => Math.min(1, u / kenar, (1 - u) / kenar);

export class Karakter {
  readonly el: HTMLElement;
  readonly ad: string;
  readonly k: Kisilik;
  private tek: HTMLElement | null = null;
  private parca = new Map<string, SVGGElement>();
  private dn: Record<string, [number, number]> = {};
  private bagli: Record<string, string> = {};
  private gizli = new Set<string>();
  private setler: Record<string, { goster: string[]; gizle: string[] }> = {};
  private ifadeAd: string | null = null;
  private ifadeBitis = 0;
  private sonGorunum = new Map<string, boolean>();
  private raf = 0;
  private t0 = performance.now();
  private hareket: Hareket | null = null;
  private konusma = false;
  private sonrakiKirp = 1.5;
  private kirp = -1;
  /**
   * Bölüme özel ek hareket (ör. banyo: silkelenme, uluma, titreme): her karede hesaplanan pozu değiştirebilir.
   * t: karakterin saati (sn). null: yok.
   */
  ekHareket: ((p: Poz, t: number) => void) | null = null;
  /**
   * Geçici sınır (ör. beşikte yatan bebek: bacaklar düz, kollar yanda). null: kişiliğin kendi sınırları.
   * Yalnız verildiği sürece geçerli; eklemler kapalıyken (battaniye altı) kullanılır.
   */
  ozelSinir: { sinir?: Kisilik['sinir']; kol?: [number, number] } | null = null;

  /** İskelet kuruldu (ya da iskelet yok / yüklenemedi): parçalara ek koyacaklar bunu bekler (yavaş cihazda da) */
  readonly hazir: Promise<void>;

  /** yedek: iskelet yoksa (ya da yüklenene kadar) gösterilecek tek görselin adresi */
  constructor(ad: string, yedek: HTMLElement, secenek?: { iskeletsiz?: boolean }) {
    this.ad = ad;
    this.k = kisilik(ad);
    this.tek = h('div.kr-tek', {}, yedek);
    this.el = h('div.kr-karakter', { 'data-karakter': ad }, this.tek);
    this.hazir = !secenek?.iskeletsiz && iskeletVar(ad) ? this.iskeletKur().catch(() => undefined) : Promise.resolve();
    this.raf = requestAnimationFrame((t) => this.kare(t));
  }

  private async iskeletKur() {
    const b = bilgi(this.ad);
    const metin = await svgGetir(this.ad);
    if (!metin || !this.el.isConnected && this.raf === 0) return;
    const kap = h('div.kr-iskelet', { html: metin.replace(/<\?xml[^>]*>/, '') });
    const svg = kap.querySelector('svg');
    if (!svg) return;
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    svg.setAttribute('aria-hidden', 'true');
    // kimlikler sayfada çakışmasın: id → data-parca
    for (const g of svg.querySelectorAll<SVGGElement>('g[id]')) {
      const id = g.id;
      g.removeAttribute('id');
      g.dataset.parca = id;
      if (b.gizli.includes(id)) {
        g.removeAttribute('display');
        g.style.opacity = '0';
      }
      this.parca.set(id, g);
    }
    // katman sırası JSON'daki "sira"dan (arkadan öne): SVG'deki sıra ne olursa olsun
    for (const id of b.sira) {
      const g = this.parca.get(id);
      if (g?.parentNode) g.parentNode.appendChild(g);
    }
    this.dn = { ...b.donme, ...(this.k.donme ?? {}) };
    this.bagli = b.bagli;
    this.gizli = new Set(b.gizli);
    this.setler = ifadeSetleri(b);
    this.el.replaceChildren(kap);
    this.tek = null;
    this.el.classList.add('kr-iskeletli');
  }

  /** Bir hareketi oynatır (öncekini keser); bitince çözülür */
  oynat(ad: HareketAdi, sure: number): Promise<void> {
    this.hareket?.coz();
    const sn = TEST_MODU ? 0.03 : AZ ? Math.min(sure, 400) / 1000 : sure / 1000;
    return new Promise((coz) => {
      this.hareket = { ad, bas: this.zaman(), sure: sn, coz };
    });
  }

  /** Konuşuyor mu: açıkken ağız (agiz-acik katmanı ya da gaga) açılıp kapanır */
  /**
   * Yüz ifadesi (ör. 'uzgun'): o ifadenin katmanları görünür, yerine geçtikleri gizlenir. ms verilirse o süre
   * sonra normale döner; null normale döndürür. Karakterde o ifade yoksa (ya da tek görselse) bir şey olmaz.
   */
  ifade(ad: string | null, ms = 0) {
    clearTimeout(this.siraZaman);
    this.ifadeYap(ad, ms);
  }
  private ifadeYap(ad: string | null, ms: number) {
    this.ifadeAd = ad && this.setler[ad] ? ad : null;
    this.ifadeBitis = ms && this.ifadeAd ? performance.now() + (TEST_MODU ? 30 : ms) : 0;
  }

  /**
   * Sırayla ifadeler (ör. şaşkın 0,6 sn → mutlu 1,2 sn), sonunda normal yüz. Yüz yalnız katman değişimidir (poz
   * değişimi), parça dönmez. Karakterde olmayan ifadenin süresinde yüz normal kalır; yeni bir ifade() sırayı keser.
   */
  ifadeSirasi(adimlar: [string, number][]) {
    clearTimeout(this.siraZaman);
    const adim = (i: number) => {
      const a = adimlar[i];
      if (!a) return;
      this.ifadeYap(a[0], a[1]);
      if (i + 1 < adimlar.length) this.siraZaman = window.setTimeout(() => adim(i + 1), TEST_MODU ? 30 : a[1]);
    };
    adim(0);
  }
  private siraZaman = 0;

  /**
   * İskeletin bir parçasının SVG grubu (ör. film: Kino'nun kafasına elma takmak). İskelet yüklenmeden (ya da
   * tek görselde) undefined.
   */
  parcaG(id: string): SVGGElement | undefined {
    return this.parca.get(id);
  }

  /** Bu karakterde bu ifade var mı */
  ifadeVar(ad: string) {
    return !!this.setler[ad];
  }

  /** Şu anki ifade (yoksa null) */
  get ifadeSu(): string | null {
    return this.ifadeAd;
  }

  /**
   * Bağımsız gizli ek (ör. Kino'nun kopuk-sac'ı): ifadeden ayrı açılıp kapanır, hiçbir katmanı gizlemez.
   * İskelette o katman yoksa bir şey olmaz.
   */
  ek(id: string, acik: boolean) {
    if (acik) this.acikEkler.add(id);
    else this.acikEkler.delete(id);
  }
  private acikEkler = new Set<string>();

  /**
   * Görünen bir katmanı geçici gizler (ör. film: Kino'nun kuyruğu, yerine patiyle bastırılmış kuyruk eki
   * 'pati-kuyruk' gösterilirken). Varsayılan: hiçbiri gizli değil.
   */
  gizle(id: string, gizli: boolean) {
    if (gizli) this.gizlenenler.add(id);
    else this.gizlenenler.delete(id);
  }
  private gizlenenler = new Set<string>();

  /**
   * Konuşuyor mu: açıkken ağız sese göre şekil alır (dudak senkronu, src/audio/dudak.ts): iskeletin agiz-<şekil>
   * katmanları (Adobe), yoksa agiz-acik ölçeklenerek / agiz-kapali; gagada alt gaga açılır.
   * sesli: çalan konuşma sesi bu karakterin (false: sessiz balon, ağız yalnız ritimle); bilgi: cümle / MP4 dizisi.
   */
  konus(acik: boolean, sesli = true, bilgi?: KonusBilgi) {
    if (acik && (!this.konusma || bilgi)) this.dudak.hazirla(bilgi);
    this.konusma = acik;
    this.konusSesli = sesli;
  }
  private dudak = new Dudak();
  private konusSesli = true;
  private agizK: AgizKatmani | null = null;

  get mesgul() {
    return !!this.hareket;
  }

  kapat() {
    clearTimeout(this.siraZaman);
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.hareket?.coz();
    this.hareket = null;
  }

  private zaman() {
    return (performance.now() - this.t0) / 1000;
  }

  // ---------------------------------------------------------------- poz hesabı
  private kare(_: number) {
    this.raf = requestAnimationFrame((t) => this.kare(t));
    const t = this.zaman();
    const p = bosPoz();
    // bekleme: nefes, kulak salınımı, göz kırpma
    if (!AZ) {
      p.sy = 1 + S(t * 1.9) * 0.014;
      p.sx = 1 - S(t * 1.9) * 0.006;
      p.kulakSol = S(t * 1.3) * 3;
      p.kulakSag = S(t * 1.3 + 1.1) * 3;
      // kuyruk: çoğunda hafif salınım; köpekte (huy: kuyruk) hızlı sallanır
      p.kuyruk = this.k.huy === 'kuyruk' ? S(t * 7) * 16 : S(t * 2.2) * 4;
      p.kafa = S(t * 0.8) * 1.5;
    }
    if (t > this.sonrakiKirp) {
      this.kirp = t;
      this.sonrakiKirp = t + 2.4 + Math.random() * 3;
    }
    if (this.kirp >= 0 && t - this.kirp < 0.14) p.gozKapali = true;

    const hr = this.hareket;
    if (hr) {
      const u = Math.min(1, (t - hr.bas) / Math.max(0.001, hr.sure));
      this.uygula(hr, t - hr.bas, u, p);
      if (u >= 1) {
        this.hareket = null;
        hr.coz();
      }
    }
    this.ekHareket?.(p, t);
    // konuşurken ağız sese göre şekil alır; susunca kısa kapanıp gülümsemeye (kendi ağzı) döner
    const sekil = this.dudak.kare(performance.now(), this.konusma, this.konusSesli);
    if (sekil !== 'gulumse' || (this.konusma && this.parca.has('agiz-gulumse'))) {
      p.agizSekli = sekil;
      p.agizAcik = Math.max(p.agizAcik, AGIZ_ACIKLIK[sekil]);
    }
    this.agizK = p.agizSekli ? agizKatmaniSec(p.agizSekli, (id) => this.parca.has(id)) : null;
    this.ciz(p);
  }

  private uygula(hr: Hareket, gecen: number, u: number, p: Poz) {
    const k = this.k;
    switch (hr.ad) {
      case 'yuru':
        yuruyus(k.yuruyus, gecen / (k.adim / 1000), p);
        break;
      case 'var': {
        // varış: basıp toparlanır
        const e = S(Math.min(1, u * 1.4) * PI) * (1 - u * 0.4);
        p.sx *= 1 + 0.1 * e;
        p.sy *= 1 - 0.1 * e;
        p.kulakSol += 10 * e;
        p.kulakSag += 10 * e;
        break;
      }
      case 'hayir': {
        const a = k.hayir * S(u * PI * 4) * (1 - u);
        p.kafa += a;
        p.kulakSol -= a * 0.8;
        p.kulakSag += a * 0.8;
        p.don += a * 0.2;
        break;
      }
      case 'huy':
        huy(k.huy, gecen, u, p);
        break;
      case 'ye': {
        // koklar, sonra üç ısırık: kafa iner, ağız açılıp kapanır, yanaklar şişer
        const z = zarf(u, 0.1);
        p.kafa += 5 * Math.abs(S(u * PI * 3)) * z;
        p.agizAcik = S(u * PI * 6) > 0 ? 1 : 0;
        p.sx *= 1 + 0.03 * Math.abs(S(u * PI * 6)) * z;
        p.kulakSol += 6 * S(u * PI * 6);
        p.kulakSag += 6 * S(u * PI * 6);
        break;
      }
      case 'kokla': {
        // koklar: kafa öne uzanıp kısa kısa iner-kalkar, kulaklar dikilir
        const z = zarf(u, 0.12);
        p.kafa += (5 + 3 * S(gecen * 26)) * z;
        p.kafaY += 1.5 * z;
        p.burun = S(gecen * 40) * 5 * z;
        p.kulakSol += 10 * z;
        p.kulakSag += 10 * z;
        break;
      }
      case 'bak': {
        // merakla başını yana yatırıp bakar
        const z = zarf(u, 0.2);
        p.kafa += 9 * z;
        p.kulakSol += 8 * z;
        p.kulakSag -= 4 * z;
        break;
      }
      case 'dans':
      case 'sevin':
        dans(k.dans, gecen, u, p);
        break;
    }
  }

  // ---------------------------------------------------------------- çizim
  private ciz(p: Poz) {
    if (this.tek) {
      // tek görsel: bütün beden
      this.tek.style.transform = `translate(${p.x}%, ${p.y}%) rotate(${(p.don + p.kafa * 0.35).toFixed(2)}deg) scale(${p.sx.toFixed(3)}, ${p.sy.toFixed(3)})`;
      return;
    }
    if (!this.parca.size) return;
    const dn = this.dn;
    const olcek = 20.48; // % → çizim birimi (2048 / 100)
    const kokN = dn.govde ?? [1024, 1930];
    // karaktere özel sınırlar (ör. ayı: kafa ±6, kulak ±10, bacak ±5; kuş: gövde ±3)
    const s = this.ozelSinir?.sinir ?? this.k.sinir ?? {};
    const kolS = this.ozelSinir?.kol ?? this.k.kol;
    const sin = (a: number, m?: number) => (m === undefined ? a : Math.max(-m, Math.min(m, a)));
    const kok = `translate(${(p.x * olcek).toFixed(1)}px, ${(p.y * olcek).toFixed(1)}px) ${etrafinda(kokN, sin(p.don, s.govde), p.sx, p.sy)}`;
    // kafa eğilmesi iskelette genlik çarpanıyla (canlı dursun; eskiden kafa katmanı açının iki katı dönüyordu),
    // bağlı parçalar (kulak, göz, ağız) aynı dönüşü paylaşır; karaktere özel sınır en son uygulanır
    const aralik = (a: number, r?: [number, number]) => (r ? Math.max(r[0], Math.min(r[1], a)) : a);
    const kafaAci = aralik(sin(p.kafa * (this.k.kafaGenlik ?? 1.8), s.kafa), s.kafaAci);
    const kafaT = dn.kafa ? etrafinda(dn.kafa, kafaAci, 1, 1, 0, aralik(p.kafaY, s.kafaY) * olcek) : '';
    // kulak: genel sınır, sonra kulak başına aralık; aralığı aşan kısım (kulakEsne varsa) kökten esnemeye döner.
    // Sarkık kulakta (kulakTers) "dışa / kalkar" dönme yönü ters.
    const kulakYon = this.k.kulakTers ? -1 : 1;
    const kulakSolHam = sin(p.kulakSol, s.kulak);
    const kulakSagHam = sin(p.kulakSag, s.kulak);
    const kulakSol = aralik(kulakSolHam, s.kulakSol);
    const kulakSag = aralik(kulakSagHam, s.kulakSag);
    const esne: Record<string, number> = { 'kulak-sol': kulakSolHam - kulakSol, 'kulak-sag': kulakSagHam - kulakSag };
    // kuyruk: aralık, ya da tek yöne katlanan açı (0 … R … 0: sallanma da pervane de bu aralıkta gidip gelir)
    const R = s.kuyrukKatla;
    const kuyruk = R ? R - Math.abs((Math.abs(p.kuyruk) % (2 * R)) - R) : s.kuyruk ? Math.max(s.kuyruk[0], Math.min(s.kuyruk[1], p.kuyruk)) : p.kuyruk;
    // kafa yalnız kafaT ile döner (bağlı parçalar da aynı dönüşü alır); açı tablosunda yok
    const aci: Record<string, number> = {
      'kulak-sol': -kulakSol * kulakYon,
      'kulak-sag': kulakSag * kulakYon,
      // çocukların saç topuzları kulak gibi salınır
      'sac-topuz-sol': -sin(p.kulakSol, s.topuz ?? s.kulak),
      'sac-topuz-sag': sin(p.kulakSag, s.topuz ?? s.kulak),
      // kollar yalnız dışa doğru (sallama, uzatma, kaldırma): göbeğin önüne / karşıya geçmez
      'kol-sol': kolSinir(p.kolSol, kolS),
      'kol-sag': -kolSinir(p.kolSag, kolS),
      // kalkık kollar (Adobe, ayrı katman): sınırsız açı (40-160°), sağ kol ayna
      'kol-sol-yukari': p.yukSol ?? 0,
      'kol-sag-yukari': -(p.yukSag ?? 0),
      // kanatlar kolların yerine (kuş, ördek): + = açılır
      'kanat-sol': kanatSinir(p.kolSol, s.kanat),
      'kanat-sag': -kanatSinir(p.kolSag, s.kanat),
      'bacak-sol': sin(p.bacakSol, s.bacak),
      'bacak-sag': -sin(p.bacakSag, s.bacak),
      'ayak-sol': sin(p.bacakSol, s.bacak),
      'ayak-sag': -sin(p.bacakSag, s.bacak),
      kuyruk,
      // oturan kuyruk da sallanır (kökü kucağın arkasında; aynı aralık)
      'kuyruk-oturma': kuyruk,
    };
    const kulakEsne = this.k.kulakEsne;
    for (const [id, g] of this.parca) {
      let tr = kok;
      if (id === 'kafa') tr += ' ' + kafaT;
      else if (this.bagli[id] === 'kafa') tr += ' ' + kafaT;
      const a = aci[id];
      if (a && dn[id]) tr += ' ' + etrafinda(dn[id], a);
      // sınırı aşan kulak açısı: iç kenar ve kök yerinde; dışa (+) genişler, içe (-) daralıp uzar (sarkar).
      // Kulak kısalmaz: ucu yukarı çekilince altında kafanın kesik konturu görünüyordu.
      const ke = kulakEsne?.[id as 'kulak-sol' | 'kulak-sag'];
      const e = esne[id];
      if (ke && e && dn[id]) tr += ' ' + etrafinda([ke[0], dn[id][1]], 0, Math.max(0.8, Math.min(1.2, 1 + e * ke[1])), Math.min(1.12, 1 - Math.min(0, e) * ke[2]));
      if (id === 'agiz' && p.burun) tr += ` translate(0px, ${p.burun.toFixed(1)}px)`;
      // dudak senkronu: ağız katmanı kendi noktası etrafında ölçeklenir (agiz-acik'ten az / orta / yuvarlak / dis)
      const ak = this.agizK;
      if (ak && id === ak.id && (ak.sx !== 1 || ak.sy !== 1)) tr += ' ' + etrafinda(dn[id] ?? dn.agiz ?? [1024, 1024], 0, ak.sx, ak.sy);
      // alt gaga menteşeden aşağı açılır, içi (gaga-ic) görünür
      if (id === 'gaga-alt' && dn[id] && p.agizAcik) tr += ' ' + etrafinda(dn[id], 0, 1, 1 + 0.12 * p.agizAcik, 0, 34 * p.agizAcik);
      g.style.transform = tr;
    }
    this.kasCiz(p.kas ?? 0);
    this.gorunurluk(p);
  }

  /**
   * Kaş çatma / kaldırma. İskeletteki tek 'kas' katmanı (iki kaş, tek resim) ilk kullanımda ortadan iki yarıya
   * bölünür (her yarı kendi kırpımıyla aynı resmi gösterir); her kaş kendi ortası çevresinde döner ve iner.
   * k 1: çatık (iç uçlar aşağı, kaşlar gözlere yaklaşır), k < 0: kalkık. Kullanılmadıkça çizime dokunulmaz.
   */
  private kasCiz(k: number) {
    if (!k && !this.kasYari.length) return;
    if (!this.kasYari.length && !this.kasBol()) return;
    const [sol, sag] = this.kasYari;
    // çatık: iç uçlar iner, kaşlar incelir ve yaklaşır; kalkık: iç uçlar kalkar (duygulu, şaşkın)
    const c = Math.max(0, k);
    const a = k > 0 ? 32 * k : 18 * k;
    const dx = k > 0 ? 16 * k : 6 * k;
    const dy = k > 0 ? 46 * k : 34 * k;
    const sx = 1 + 0.1 * c;
    const sy = 1 - 0.28 * Math.min(1, c);
    sol[0].style.transform = k ? etrafinda(sol[1], a, sx, sy, dx, dy) : '';
    sag[0].style.transform = k ? etrafinda(sag[1], -a, sx, sy, -dx, dy) : '';
  }
  /** kaşın iki yarısı: [dönen grup, dönme noktası] */
  private kasYari: [SVGGElement, [number, number]][] = [];
  private kasBolunemez = false;
  private kasBol(): boolean {
    const kas = this.parca.get('kas');
    const im = kas?.querySelector(':scope > image');
    if (this.kasBolunemez || !kas || !im) return !(this.kasBolunemez = true);
    const [x, y, w, hh] = ['x', 'y', 'width', 'height'].map((a) => Number(im.getAttribute(a) ?? 0));
    const svg = kas.ownerSVGElement;
    if (!w || !hh || !svg) return !(this.kasBolunemez = true);
    const ns = 'http://www.w3.org/2000/svg';
    const no = ++kasSayac;
    const defs = document.createElementNS(ns, 'defs');
    svg.prepend(defs);
    for (const [i, sol] of [[0, true], [1, false]] as const) {
      const id = `kr-kas-${no}-${i}`;
      const cp = document.createElementNS(ns, 'clipPath');
      cp.setAttribute('id', id);
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', String(sol ? x - 40 : x + w / 2));
      r.setAttribute('y', String(y - 60));
      r.setAttribute('width', String(w / 2 + 40));
      r.setAttribute('height', String(hh + 120));
      cp.append(r);
      defs.append(cp);
      const don = document.createElementNS(ns, 'g');
      const ic = document.createElementNS(ns, 'g');
      ic.setAttribute('clip-path', `url(#${id})`);
      ic.append(im.cloneNode(true));
      don.append(ic);
      kas.append(don);
      this.kasYari.push([don, [sol ? x + w / 4 : x + (3 * w) / 4, y + hh / 2]]);
    }
    im.remove();
    return true;
  }

  /** Hangi katman görünür: varsayılan (gizli ekler kapalı) → ifade → göz kırpma → konuşma ağzı */
  private gorunurluk(p: Poz) {
    if (this.ifadeBitis && performance.now() > this.ifadeBitis) this.ifade(null);
    const gor = new Map<string, boolean>();
    for (const id of this.parca.keys()) gor.set(id, !this.gizli.has(id));
    const set = this.ifadeAd ? this.setler[this.ifadeAd] : null;
    if (set) {
      for (const id of set.gizle) gor.set(id, false);
      for (const id of set.goster) gor.set(id, true);
    }
    for (const id of this.acikEkler) if (this.parca.has(id)) gor.set(id, true);
    for (const id of this.gizlenenler) gor.set(id, false);
    // dışarıda sarkan dil (Kino) ağzın kendi dilinin yerine geçer: ikisi birden iki dil gibi görünüyordu
    if (gor.get('dil-disarida')) gor.set('dil', false);
    // göz kırpma: açık göz görünüyorsa kapalı gözle değişir
    if (p.gozKapali && this.parca.has('goz-kapali') && (gor.get('goz-sol') || gor.get('goz-sag'))) {
      gor.set('goz-sol', false);
      gor.set('goz-sag', false);
      gor.set('goz-kapali', true);
    }
    // konuşma: normal ağız görünüyorsa (ifade ağzı yoksa) dudak şeklinin katmanıyla değişir; ağzın dili de gider
    const ak = this.agizK;
    // ifade açıkken konuşuyorsa: ifadenin gözleri kalır, ağzı (agiz-heyecan …) konuşma ağzına bırakılır
    const ifadeAgzi = set && ak ? set.goster.filter((id) => id.startsWith('agiz-') && id !== ak.id) : [];
    if (ak && (gor.get('agiz') || ifadeAgzi.length)) {
      gor.set('agiz', false);
      for (const id of ifadeAgzi) gor.set(id, false);
      if (gor.get('dil')) gor.set('dil', false);
      gor.set(ak.id, true);
    } else if (p.agizAcik > 0.5 && this.parca.has('agiz-acik') && (gor.get('agiz'))) {
      // hareketlerin açık ağzı (yeme, dans, esneme); normal ağzın dili de gider (açık ağzın kendi dili var:
      // eskiden "o" ağzın yanından pembe dil parçası taşıyordu)
      gor.set('agiz', false);
      if (gor.get('dil')) gor.set('dil', false);
      gor.set('agiz-acik', true);
    }
    // sarkan dil yalnız karakterin kendi ağzıyla (ifade ağzı ya da konuşma ağzı açıkken dil ağzın dışında kalıyordu)
    if (gor.get('dil-disarida') && !gor.get('agiz') && !gor.get('agiz-acik')) gor.set('dil-disarida', false);
    for (const [id, acik] of gor) {
      if (this.sonGorunum.get(id) === acik) continue;
      this.sonGorunum.set(id, acik);
      const g = this.parca.get(id);
      if (g) g.style.opacity = acik ? '1' : '0';
    }
  }
}

/** Kol açısı: içe en çok 5°, dışa/yukarı en çok 110° (iskelet standardındaki aralık) */
const kolSinir = (a: number, sinir: [number, number] = [-5, 110]) => Math.max(sinir[0], Math.min(sinir[1], a));
/** Kanat açısı: -30 (kapanır) … +60 (açılır) */
const kanatSinir = (a: number, sinir: [number, number] = [-30, 60]) => Math.max(sinir[0], Math.min(sinir[1], a));

/** bir noktanın etrafında dönme + ölçek (çizim birimleri) */
function etrafinda([x, y]: [number, number], aci: number, sx = 1, sy = 1, tx = 0, ty = 0) {
  return `translate(${(x + tx).toFixed(1)}px, ${(y + ty).toFixed(1)}px) rotate(${aci.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) translate(${-x}px, ${-y}px)`;
}

// ---------------------------------------------------------------- hareket kütüphanesi
/** Yürüyüş: adim = geçen adım sayısı (ondalıklı) */
function yuruyus(y: Yuruyus, adim: number, p: Poz) {
  const n = Math.floor(adim);
  const s = adim - n; // adımın içindeki yer 0..1
  const yon = n % 2 ? -1 : 1;
  const yay = S(s * PI); // 0 → 1 → 0
  switch (y) {
    case 'paytak': // iki yana yalpalar, kısa adım, ayaklar sırayla kalkar
      p.don += yon * 9 * yay;
      p.y -= 3 * yay;
      p.bacakSol += yon > 0 ? 14 * yay : 0;
      p.bacakSag += yon < 0 ? 14 * yay : 0;
      p.kuyruk += yon * 10 * yay;
      p.kafa -= yon * 4 * yay;
      // denge: kanatlar hafif açık, yalpalanan tarafınki biraz daha
      p.kolSol += 14 + (yon > 0 ? 8 : 0) * yay;
      p.kolSag += 14 + (yon < 0 ? 8 : 0) * yay;
      break;
    case 'hop': {
      // yay gibi sıçrar: çömelir, uzar, havada toplanır, iner; kulaklar geriden gelir
      p.y -= 24 * yay;
      const bas = s < 0.14 ? S((s / 0.14) * PI) : s > 0.86 ? S(((1 - s) / 0.14) * PI) : 0;
      p.sx *= 1 + 0.12 * bas - 0.06 * yay;
      p.sy *= 1 - 0.14 * bas + 0.08 * yay;
      p.don -= 5 * yay;
      p.kulakSol -= 16 * Math.cos(s * PI);
      p.kulakSag -= 16 * Math.cos(s * PI);
      p.bacakSol += 12 * yay;
      p.bacakSag += 12 * yay;
      p.kolSol += 18 * yay;
      p.kolSag += 18 * yay;
      break;
    }
    case 'agir': {
      // ağır ağır: bacaklar az açılır (ayıda ±5), ağırlık asıl gövdede: her basışta çöker, sonra yaylanıp kalkar,
      // omuzlar adımla iki yana yatar, kafa gövdeden biraz geç gelir
      const bas = Math.pow(1 - yay, 2); // adımın başı ve sonu: ayak yere basmış
      p.y -= 1.5 * yay;
      p.don += yon * 3.5 * yay;
      p.sx *= 1 + 0.07 * bas;
      p.sy *= 1 - 0.08 * bas + 0.02 * yay;
      p.bacakSol += yon > 0 ? 5 * yay : -3 * yay;
      p.bacakSag += yon < 0 ? 5 * yay : -3 * yay;
      p.kafa -= yon * 3 * S(s * PI - 0.6);
      p.kolSol += yon * 12 * yay;
      p.kolSag -= yon * 12 * yay;
      p.kulakSol += 4 * bas;
      p.kulakSag += 4 * bas;
      break;
    }
    case 'salin':
      p.don += yon * 5 * yay;
      p.y -= 2.5 * yay;
      p.kafa -= yon * 3 * yay;
      p.kuyruk += yon * 12 * yay;
      break;
    case 'tiris':
      p.y -= 6 * yay;
      p.don += 4 + yon * 2 * yay;
      p.kuyruk += 18 * S(adim * PI * 2);
      p.kulakSol -= 8 * yay;
      p.kulakSag -= 8 * yay;
      break;
    case 'takla': {
      // takla: çömelip sıçrar, havada kollar yukarı uzanır, bacaklar toplanır, kuyruk arkadan savrulur; iner, basılır
      const bas = s < 0.12 ? S((s / 0.12) * PI) : s > 0.88 ? S(((1 - s) / 0.12) * PI) : 0;
      p.don += s * 360;
      p.y -= 26 * yay;
      p.sx *= 1 + 0.1 * bas;
      p.sy *= 1 - 0.12 * bas;
      p.kolSol += 45 * yay;
      p.kolSag += 45 * yay;
      p.bacakSol += 5 * yay;
      p.bacakSag += 5 * yay;
      p.kuyruk += -12 * yay + 6 * S(s * PI * 4);
      p.kulakSol += 8 * yay;
      p.kulakSag += 8 * yay;
      break;
    }
    case 'uc':
      p.y -= 4 * S(s * PI * 2);
      p.sy *= 1 - 0.1 * yay;
      p.don -= 6;
      // kanat çırparak süzülür: her adımda kanat tam açılıp aşağı vurur; bacaklar sarkar, kuyruk dümen
      p.kolSol += 50 * yay - 18 * (1 - yay);
      p.kolSag += 50 * yay - 18 * (1 - yay);
      p.bacakSol += 6 * (1 - yay);
      p.bacakSag += 6 * (1 - yay);
      p.kuyruk += 8 * S(s * PI * 2);
      break;
  }
}

/** Beklerken huy (u: 0..1, gecen: sn) */
function huy(h: Kisilik['huy'], gecen: number, u: number, p: Poz) {
  const z = zarf(u);
  switch (h) {
    case 'ayak': // ayak vurur: pat pat pat
      p.bacakSag += 16 * Math.abs(S(u * PI * 6)) * z;
      p.y -= 1.5 * Math.abs(S(u * PI * 6)) * z;
      p.don -= 3 * z;
      break;
    case 'burun': // burun kıpır kıpır, kulaklar sırayla seğirir
      p.burun = S(gecen * 55) * 5 * z;
      p.kulakSag += (u < 0.5 ? 12 * Math.abs(S(u * PI * 6)) : 0) * z;
      p.kulakSol += (u >= 0.5 ? 12 * Math.abs(S(u * PI * 6)) : 0) * z;
      p.kafa += 2 * S(u * PI * 2) * z;
      break;
    case 'esne': // gerinip esner
      p.sy *= 1 + 0.08 * S(u * PI);
      p.kolSol += 70 * S(u * PI);
      p.kolSag += 70 * S(u * PI);
      p.agizAcik = u > 0.3 && u < 0.7 ? 1 : 0;
      p.gozKapali = u > 0.3 && u < 0.7;
      break;
    case 'gevis': // geviş getirir
      p.kafa += 2.5 * S(u * PI * 4) * z;
      p.agizAcik = S(u * PI * 8) > 0.3 ? 0.6 : 0;
      break;
    case 'kuyruk': // kuyruk sallar, sonunda bir hop
      p.kuyruk += 25 * S(gecen * 26) * z;
      p.don += 4 * S(gecen * 26) * z;
      if (u > 0.7) p.y -= 8 * S(((u - 0.7) / 0.3) * PI);
      break;
    case 'kasin': // kaşınır: kol kafaya gider ve hızlı hızlı kaşır, yana eğilir, kuyruk kıvrılır, göz kısılır
      p.don -= 8 * z;
      p.kolSag += (37 + 8 * S(gecen * 34)) * z;
      p.kolSol += 6 * S(gecen * 5) * z;
      p.kafa += 4 * S(gecen * 30) * z;
      p.kulakSag += 6 * Math.abs(S(gecen * 34)) * z;
      p.kuyruk += 10 * S(gecen * 6) * z;
      p.gozKapali = z > 0.6 && S(gecen * 3) > 0.2;
      break;
    case 'gaga': {
      // iki kez gagalar: kafası ayrı değilse (kuş iskeleti: kafa gövdeyle tek parça) bütün beden öne eğilip
      // aşağı iner ve basılır; kanatlar dengede hafif açılır, kuyruk kalkar
      const vur = Math.abs(S(u * PI * 2));
      p.kafa += 12 * vur * z;
      p.kafaY += 1.5 * vur * z;
      p.don += 3 * vur * z;
      p.y += 2.5 * vur * z;
      p.sy *= 1 - 0.05 * vur * z;
      p.kolSol += 10 * vur * z;
      p.kolSag += 10 * vur * z;
      p.kuyruk += 8 * vur * z;
      break;
    }
  }
}

/** Sevinç dansı */
function dans(d: Kisilik['dans'], gecen: number, u: number, p: Poz) {
  const z = zarf(u, 0.08);
  switch (d) {
    case 'paytak':
      p.don += 12 * S(u * PI * 8) * z;
      p.y -= 8 * Math.abs(S(u * PI * 8)) * z;
      p.bacakSol += 18 * Math.max(0, S(u * PI * 8)) * z;
      p.bacakSag += 18 * Math.max(0, -S(u * PI * 8)) * z;
      p.kuyruk += 20 * S(u * PI * 16) * z;
      p.agizAcik = z > 0.5 ? 1 : 0;
      // sevinçle kanat çırpar
      p.kolSol += (15 + 45 * Math.abs(S(u * PI * 10))) * z;
      p.kolSag += (15 + 45 * Math.abs(S(u * PI * 10 + 0.4))) * z;
      break;
    case 'hop': {
      // tavşan: iki kol havaya, kulaklar sallanır, üç yüksek hop
      const s = (u * 3) % 1;
      const yay = S(s * PI);
      p.y -= 30 * yay * z;
      p.sx *= 1 - 0.06 * yay + 0.1 * (s < 0.1 || s > 0.9 ? 1 : 0) * z;
      p.sy *= 1 + 0.08 * yay;
      p.kolSol += 100 * z;
      p.kolSag += 100 * z;
      p.kulakSol += 16 * S(gecen * 16) * z;
      p.kulakSag += 16 * S(gecen * 16 + 1) * z;
      p.gozKapali = z > 0.6 && yay > 0.5;
      p.agizAcik = z > 0.3 ? 1 : 0;
      break;
    }
    case 'gobek':
      p.sx *= 1 + 0.08 * S(u * PI * 6) * z;
      p.sy *= 1 - 0.07 * S(u * PI * 6) * z;
      p.kolSol += 40 * Math.abs(S(u * PI * 3)) * z;
      p.kolSag += 40 * Math.abs(S(u * PI * 3)) * z;
      break;
    case 'don': {
      // yerinde sevinçle sallanır, ortada çabuk bir tur döner (~0.4 sn); dönerken en ince hâli bile %70 eninde
      // (kâğıt gibi incelmez), yan dönüş anı tek karede geçer, tur boyunca hafifçe havalanır
      const t = Math.max(0, Math.min(1, (u - 0.32) / 0.3));
      const c = Math.cos(t * PI * 2);
      p.sx *= (c < 0 ? -1 : 1) * (0.7 + 0.3 * Math.abs(c));
      p.don += 4 * S(u * PI * 4) * z;
      p.y -= (4 * Math.abs(S(u * PI * 4)) + 12 * S(t * PI)) * z;
      p.kolSol += 30 * z;
      p.kolSag += 30 * z;
      p.agizAcik = z > 0.3 ? 1 : 0;
      break;
    }
    case 'kovala': {
      // köpek: kuyruk pervane gibi döner (3 tur), iki kez hoplar, patiler havada
      p.kuyruk += 1080 * u;
      const s = (u * 2) % 1;
      p.y -= 16 * S(s * PI) * z;
      p.sx *= 1 + 0.08 * (s < 0.12 || s > 0.88 ? 1 : 0) * z;
      p.sy *= 1 + 0.06 * S(s * PI) * z;
      p.kolSol += 55 * z;
      p.kolSag += 55 * z;
      p.kulakSol += 14 * S(gecen * 18) * z;
      p.kulakSag += 14 * S(gecen * 18 + 1) * z;
      p.agizAcik = z > 0.3 ? 1 : 0;
      p.gozKapali = z > 0.6 && S(s * PI) > 0.6;
      break;
    }
    case 'kino': {
      // Kino: iki yana sallanarak hoplar, baş karşı yana, kuyruk hızlı sallanır, kulaklar uçuşur. Kolları çizimde
      // omuzdan kalkamıyor (kişilik sınırı), sevinç bedenden ve kuyruktan gelir.
      const hop = Math.abs(S(gecen * 9));
      p.y -= 9 * hop * z;
      p.sy *= 1 + 0.04 * hop * z;
      p.sx *= 1 - 0.02 * hop * z;
      p.don += 6 * S(gecen * 4.5) * z;
      p.kafa -= 4 * S(gecen * 4.5 + 0.6) * z;
      p.kuyruk += 40 * S(gecen * 30) * z;
      p.kulakSol += 14 * S(gecen * 18) * z;
      p.kulakSag += 14 * S(gecen * 18 + 1) * z;
      p.kolSol += 2 * z;
      p.kolSag += 2 * z;
      break;
    }
    case 'salto': {
      // geri takla: çömelir, kollar yukarı savrulur, havada bacaklar toplanır, kuyruk dönüşü takip eder; iner, kollar açık
      const don = Math.min(1, Math.max(0, (u - 0.1) / 0.8));
      const hava = S(Math.min(1, u) * PI);
      const bas = u < 0.1 ? S((u / 0.1) * PI) : u > 0.9 ? S(((1 - u) / 0.1) * PI) : 0;
      p.don -= 360 * don;
      p.y -= 40 * hava;
      p.sx *= 1 + 0.1 * bas;
      p.sy *= 1 - 0.12 * bas;
      p.kolSol += 45 * z;
      p.kolSag += 45 * z;
      p.bacakSol += 5 * hava;
      p.bacakSag += 5 * hava;
      p.kuyruk += 12 * S(don * PI * 2) * z;
      p.kulakSol += 8 * hava;
      p.kulakSag += 8 * hava;
      p.agizAcik = z > 0.4 ? 1 : 0;
      break;
    }
    case 'kanat': {
      // sevinçle havalanır: kanatlar hızlı çırpar (aşağı vuruşta beden yükselir), bacaklar sarkar, kuyruk sallanır
      const cirp = S(u * PI * 8);
      p.y -= 45 * S(u * PI);
      p.sy *= 1 - 0.12 * Math.abs(cirp);
      p.kolSol += 70 * Math.abs(cirp) - 15 * Math.max(0, -cirp);
      p.kolSag += 70 * Math.abs(cirp) - 15 * Math.max(0, -cirp);
      p.bacakSol += 6 * S(u * PI) * z;
      p.bacakSag += 6 * S(u * PI) * z;
      p.kuyruk += 8 * S(gecen * 14) * z;
      p.gozKapali = z > 0.6 && Math.abs(cirp) > 0.8;
      break;
    }
  }
}
