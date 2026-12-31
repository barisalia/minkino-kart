/**
 * Boya Karıştır · Tezgâh: iki kâse, bir fırça, resmin parçaları (saf mantık, sıfır DOM/çizim).
 * Tek kural: ıslak boya değdiği boyayla karışır. Kâsede de, boyalı yere kavanozdan sürünce de, kâğıt katlanınca da.
 */
import { ANA_BOYALAR, EN_COK_DAMLA, karisimBul, type AnaBoya, type KarisimSonucu } from './renkler';

export type Boya = readonly AnaBoya[];
export type KaseNo = 0 | 1;
export interface KaseDurumu { damlalar: Boya; karisik: boolean }
/** Fırçadaki boya. `ust`: kavanozdan alındı, boyalı yere değince karışır; kâseden alınan altını kapatır. */
export interface FircaDurumu { damlalar: Boya; ust: boolean }

/** İki boya değince çıkan boya: hangi renkler varsa onlar (aynı renk iki kez sayılmaz). */
export function degdi(a: Boya | undefined, b: Boya | undefined): Boya | undefined {
  if (!a || !b) return a ?? b;
  if (karisimBul(a)?.id === karisimBul(b)?.id) return a;
  const l = ANA_BOYALAR.filter((x) => a.includes(x) || b.includes(x));
  return l.length > EN_COK_DAMLA ? ['kirmizi', 'sari', 'mavi'] : l;
}
export const sonuc = (b: Boya): KarisimSonucu => karisimBul(b)!;

/** Kino'nun kulağına sürülen boya: kâseden gelen altını kapatır, kavanozdan gelen karışır. Kulak hiç çamur rengi olmaz. */
export function kulakBoyasi(eski: Boya | undefined, f: FircaDurumu): Boya | undefined {
  if (sonuc(f.damlalar).id === 'camur') return undefined;
  const b = f.ust ? degdi(eski, f.damlalar)! : f.damlalar;
  return sonuc(b).id === 'camur' ? f.damlalar : b;
}
/** Uçan damla dostun hangi yerine düşerse rengi görünür değişir (`sira`: denenecek yerler). Hep çamur çıkacaksa düştüğü yer damlanın rengini alır. */
export function damlaDegdi(yerler: readonly Boya[], damla: Boya, sira: readonly number[]): { yer: number; boya: Boya } | undefined {
  for (const yer of sira) { const boya = degdi(yerler[yer], damla)!, { id } = sonuc(boya); if (id !== 'camur' && id !== sonuc(yerler[yer]).id) return { yer, boya }; }
  const yer = sira.find((y) => sonuc(yerler[y]).id !== sonuc(damla).id); return yer === undefined ? undefined : { yer, boya: damla };
}

export class Tezgah {
  readonly kaseler: [KaseDurumu, KaseDurumu] = [{ damlalar: [], karisik: false }, { damlalar: [], karisik: false }];
  firca?: FircaDurumu;
  /** Resmin parçalarındaki boya. */
  readonly parcalar: (Boya | undefined)[];
  /** Yarım kalan yerlerdeki ıslak boya: yer bitmeden gelen kavanoz boyası onunla karışır, kâse boyası üstünü kapatır. */
  readonly yarim: (Boya | undefined)[] = [];
  /** Bitmemiş yerde iki kavanoz boyası birbirine değdi. */
  private readonly karisan: boolean[] = [];
  /** `hedef`: 5–6 yaşta parçaların olması gereken rengi. */
  constructor(readonly parcaSayisi: number, readonly hedef?: readonly Boya[]) { this.parcalar = Array.from({ length: parcaSayisi }); }

  /** Bukalemun turunda da karışmış kâseye üçüncü boya eklenir; her boya bir kez dökülür. */
  ucuncu = false;
  /** Kâseye üç damla sığar ve aynı boyadan iki damla dökülebilir: rengi hangi boyadan kaç damla olduğu belirler. */
  oran = false;
  /** Kâse boya alır mı: ilk iki boya, bukalemun turunda karışmış kâseye üçüncüsü; oranlı işte üç damla. */
  alir(i: KaseNo) { const k = this.kaseler[i]; return k.damlalar.length < (this.oran ? EN_COK_DAMLA : 2) || (this.ucuncu && k.karisik && k.damlalar.length < EN_COK_DAMLA); }
  dok(i: KaseNo, b: AnaBoya): 'dokuldu' | 'ayni' | 'dolu' {
    const k = this.kaseler[i]; if (!this.alir(i)) return 'dolu';
    if (this.oran ? k.damlalar.length === 2 && k.damlalar.every((x) => x === b) : this.ucuncu ? k.damlalar.includes(b) : k.damlalar.length === 1 && k.damlalar[0] === b) return 'ayni';
    this.kaseler[i] = { damlalar: [...k.damlalar, b], karisik: false }; return 'dokuldu';
  }
  /** Kâsede karıştırılacak iki ayrı boya var mı. */
  karisir(i: KaseNo) { return new Set(this.kaseler[i].damlalar).size > 1; }
  karistir(i: KaseNo): KarisimSonucu { const k = this.kaseler[i]; k.karisik = true; return sonuc(k.damlalar); }
  bosalt(i: KaseNo) { this.kaseler[i] = { damlalar: [], karisik: false }; }

  /** Fırça karışmış kâseye batar. */
  batir(i: KaseNo) { const k = this.kaseler[i]; if (!k.karisik) return false; this.firca = { damlalar: k.damlalar, ust: false }; return true; }
  /** Fırça kavanoza batar. */
  al(b: AnaBoya) { this.firca = { damlalar: [b], ust: true }; }

  /** Fırça bu parçaya sürülünce çıkacak boya. */
  surunce(p: number): Boya | undefined { const f = this.firca; return f && (f.ust ? degdi(this.parcalar[p] ?? this.yarim[p], f.damlalar) : f.damlalar); }
  /** Fırça bu yere değdi, yer daha bitmedi: boyası orada kalır. */
  degdir(p: number) {
    const b = this.surunce(p), y = this.yarim[p]; if (!b) return;
    this.karisan[p] = this.firca!.ust && (this.karisan[p] || (!this.parcalar[p] && !!y && sonuc(y).id !== sonuc(b).id)); this.yarim[p] = b;
  }
  /** Parça boyandı: fırça boşalır. `karisti`: alttaki boyayla yeni renk çıktı. `tuttu`: 5–6 yaşta istenen renk mi. `once`: altındaki boya. */
  boya(p: number): { renk: KarisimSonucu; karisti: boolean; tuttu: boolean; once?: Boya } | undefined {
    const b = this.surunce(p); if (!b) return; this.degdir(p); const once = this.parcalar[p];
    const karisti = !!this.firca!.ust && (this.karisan[p] || (!!once && sonuc(b).id !== sonuc(once).id)); this.parcalar[p] = b; this.yarim[p] = undefined; this.karisan[p] = false; this.firca = undefined;
    return { renk: sonuc(b), karisti, tuttu: this.tutar(p), once };
  }
  /** Yandan taşan yarım boya silindi: sonraki boya onunla karışmaz. */
  unut(p: number) { this.yarim[p] = undefined; this.karisan[p] = false; }
  /** Parça önceki hâline döner: `b` yoksa boş kalır. */
  geri(p: number, b?: Boya) { this.parcalar[p] = b; this.yarim[p] = undefined; }
  tutar(p: number) { const h = this.hedef?.[p], b = this.parcalar[p]; return !h || (!!b && sonuc(b).id === sonuc(h).id); }

  /** Kâğıt katlanır: karşılıklı parçalar birbirine değer. Boya değişen parçaları söyler. */
  katla(ciftler: readonly (readonly [number, number])[]): { parca: number; karisti: boolean }[] {
    const l: { parca: number; karisti: boolean }[] = [];
    for (const [a, b] of ciftler) {
      const x = this.parcalar[a], y = this.parcalar[b], s = degdi(x, y); if (!s) continue;
      for (const [p, e] of [[a, x], [b, y]] as const) if (!e || sonuc(e).id !== sonuc(s).id) l.push({ parca: p, karisti: !!x && !!y });
      this.parcalar[a] = this.parcalar[b] = s; this.yarim[a] = this.yarim[b] = undefined;
    }
    return l;
  }
  /** Katlanınca bir şey değişir mi. */
  katlanir(ciftler: readonly (readonly [number, number])[]) { return ciftler.some(([a, b]) => { const x = this.parcalar[a], y = this.parcalar[b]; return (x || y) && !(x && y && sonuc(x).id === sonuc(y).id); }); }
  /** İşi bitmemiş yerler: boyanmamış ya da daha istenen renkte olmayan. */
  get kalan() { return this.parcalar.flatMap((b, i) => ((this.hedef ? this.tutar(i) : b) ? [] : [i])); }
  /** 5–6 yaş: bu yerde (`es`: katlanınca üstüne gelecek yer) istenen renk için eksik kalan boyalar; başka boya karıştıysa artık yoktur. */
  gereken(p: number, es?: number): AnaBoya[] { const h = this.hedef?.[p] ?? [], v = degdi(this.parcalar[p], es === undefined ? undefined : this.parcalar[es]) ?? []; return v.every((x) => h.includes(x)) ? ANA_BOYALAR.filter((b) => h.includes(b) && !v.includes(b)) : []; }
  /** Bu yerdeki boyalar istenen renge giden yolda mı: fazlası yok, eksiği var. */
  yolda(p: number) { const h = this.hedef?.[p] ?? [], b = this.parcalar[p]; return !!b && !this.tutar(p) && b.every((x) => h.includes(x)); }

  /** Hedefsiz iş: resimde olmayan bir renge götürecek sıradaki boya, önce gözle en ayrı duranı; bu kâseden yeni renk çıkmayacaksa yoktur. */
  yeniyeGiden(i: KaseNo): AnaBoya | undefined {
    const { damlalar } = this.kaseler[i], var_ = new Set(this.parcalar.flatMap((b) => (b ? [sonuc(b).id] : []))), yeni = (l: Boya) => new Set(l).size > 1 && !var_.has(sonuc(l).id); if (damlalar.length >= EN_COK_DAMLA) return undefined;
    return ANA_BOYALAR.find((b) => yeni([...damlalar, b]) && !damlalar.includes(b) && sonuc([...damlalar, b]).id !== 'camur') ?? ANA_BOYALAR.find((b) => yeni([...damlalar, b])) ?? ANA_BOYALAR.find((b) => damlalar.length < 2 && ANA_BOYALAR.some((c) => yeni([...damlalar, b, c])));
  }
  /** Bu renk resimde zaten var. */
  yapildi(b: Boya) { return this.parcalar.some((x) => !!x && sonuc(x).id === sonuc(b).id); }
  /** İki kâsede de aynı renk var. */
  get ikiz() { const [a, b] = this.kaseler; return a.karisik && b.karisik && sonuc(a.damlalar).id === sonuc(b.damlalar).id; }

  /** 5–6 yaş: bu kâseden, şimdi ya da bir boya daha eklenerek, istenen renklerden hangi parçalar boyanabilir. */
  yarar(i: KaseNo): { parca: number; ekle?: AnaBoya }[] {
    const k = this.kaseler[i]; if (!this.hedef || !k.damlalar.length) return [];
    return this.kalan.flatMap((p) => {
      const h = sonuc(this.hedef![p]).id; if (k.damlalar.length > 1 && sonuc(k.damlalar).id === h) return [{ parca: p }];
      const e = k.damlalar.length < EN_COK_DAMLA && ANA_BOYALAR.find((b) => karisimBul([...k.damlalar, b])?.id === h); return e ? [{ parca: p, ekle: e }] : [];
    });
  }
}

/**
 * 5–6 yaş: her resmin kendi düşünme işi.
 * kanat: her çiftin bir kanadı boyalı gelir, öbürüne sürülecek boya düşünülür, kâğıt katlanınca karışır · ust: ilk kat hazırdır, üstüne sürülecek boya düşünülür
 * oran: resmin yarısı hazırdır, öbür yarısı için aynı iki boya başka oranla karıştırılır · uc: hedef yok, üç ayrı yeni renk bulunur · iki: iki kanat da boştur, istenen renge her çift kendi yolundan gider
 */
export type GorevAdi = 'kanat' | 'ust' | 'oran' | 'uc' | 'iki';
/** `bas`: hazır gelen boya, `hedef`: istenen renkler; ikisi de parça sırasıyla. */
export interface Gorev { is: GorevAdi; bas: readonly (Boya | undefined)[]; hedef?: readonly Boya[] }
const K = 'kirmizi', S = 'sari', M = 'mavi', B = 'beyaz', bos = undefined;
/** Kelebeğin parçaları: sol üst, sağ üst, sol alt, sağ alt, gövde. Hedef hazır yandan ve karışımdan çıkar. */
const kanat = (bas: readonly (Boya | undefined)[], ust: Boya, alt: Boya): Gorev => ({ is: 'kanat', bas, hedef: [ust, ust, alt, alt, bas[4]!] });
const iki = (renk: Boya, govde: Boya): Gorev => ({ is: 'iki', bas: [bos, bos, bos, bos, govde], hedef: [renk, renk, renk, renk, govde] });
/** Kurbağa: başı, bacakları, göbeği. `sur`: üstüne sürülünce istenen rengi veren boya. */
const ust = (bas: readonly [Boya, Boya, Boya], sur: readonly [AnaBoya, AnaBoya, AnaBoya]): Gorev => ({ is: 'ust', bas, hedef: bas.map((b, i) => degdi(b, [sur[i]])!) });
/** Bulut: üst ve alt kümeleri aynı iki boyanın iki ayrı oranı; yüzü hazırdır. */
const oran = (a: AnaBoya, b: AnaBoya, yuz: Boya): Gorev => ({ is: 'oran', bas: [bos, bos, yuz], hedef: [[a, a, b], [a, b, b], yuz] });
export const GOREVLER: Readonly<Record<GorevAdi, readonly Gorev[]>> = {
  kanat: [kanat([[S], bos, bos, [K], [M, B]], [S, M], [K, S]), kanat([bos, [M], [K, B], bos, [S]], [K, M], [K, S, B]), kanat([[M, B], bos, bos, [S], [K, B]], [S, M, B], [K, S])],
  ust: [ust([[S], [K], [M]], [M, B, K]), ust([[M], [K, S], [S]], [B, B, K]), ust([[K, B], [S], [M, B]], [M, M, S]), ust([[K], [S, M], [M]], [S, B, K])],
  oran: [oran(S, M, [K, B]), oran(K, S, [M, B]), oran(K, M, [S, B]), oran(K, B, [S, M])],
  uc: [{ is: 'uc', bas: [] }],
  iki: [iki([K, M, B], [S]), iki([K, S, B], [M, B]), iki([S, M, B], [K, B])],
};
/** `kac`: bu iş daha önce kaç kez oynandı. */
export const gorevSec = (is: GorevAdi, kac: number): Gorev => GOREVLER[is][kac % GOREVLER[is].length];
