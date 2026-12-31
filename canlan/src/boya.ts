/**
 * Boyama: çocuk kendi çizdiği şeklin içine dokununca o bölge boyanır (kova ile doldurma).
 * - Çocuğun çizgileri kalınlaştırılarak küçük boşluklar kapatılır (titrek elle kapanmamış şekiller taşmasın).
 * - Yine de taşarsa (bölge kenara değerse) o noktadaki şablon parçasının şekli boyanır.
 * - Her boya bir parçaya bağlanır; canlanınca o parçayla birlikte oynar.
 */
import type { Donusum, Parcali } from './puan';
import type { Nokta, Resim } from './resimler';
import { SUS } from './susler';

/** Boya maskesinin ızgarası (kova doldurma, müze kaydı): hızlı kalsın diye sabit */
export const BOYUT = 360;
/**
 * Boya resminin en büyük çözünürlüğü (px). Telefonda (DPR 3) açılış vitrini ~1120 px, Müzem'de yakından bakış daha
 * büyük: 1024 sınırı onları yeniden ×1.1-1.5 büyütüyordu. İşler yalnız boyanın kutusunda yapıldığı için 1536 da hızlı.
 */
export const BOYA_EN_COK = 1536;

/**
 * Boya resminin çözünürlüğü: çizimin ekrandaki boyu (CSS px) × cihaz piksel oranı; en az BOYUT, en çok BOYA_EN_COK.
 * Maske BOYUT ızgarasında kalır, resim bu boyda yumuşak kenarla büyütülerek çizilir (bulanık görünmez).
 */
export function boyaCozunurlugu(cssBoy: number, dpr = 1): number {
  const p = Math.ceil((cssBoy * Math.max(1, dpr)) / 8) * 8;
  return Number.isFinite(p) ? Math.max(BOYUT, Math.min(BOYA_EN_COK, p)) : BOYUT;
}

export interface Cizgi {
  n: Nokta[];
  kalinlik: number;
}

const ters = (p: Nokta, d: Donusum): Nokta => [(p[0] - d.tx) / d.s, (p[1] - d.ty) / d.s];

/** Çizgileri ızgaraya basar (her nokta bir disk). ek: boşluk kapatmak için eklenen kalınlık (0..1 biriminde). */
export function cizgiMaskesi(cizgiler: Cizgi[], ek: number, N = BOYUT): Uint8Array {
  const m = new Uint8Array(N * N);
  for (const c of cizgiler) {
    const r = Math.max(1, ((c.kalinlik + ek) * N) / 2);
    const damga = (x: number, y: number) => {
      const cx = x * N;
      const cy = y * N;
      const x0 = Math.max(0, Math.floor(cx - r));
      const x1 = Math.min(N - 1, Math.ceil(cx + r));
      const y0 = Math.max(0, Math.floor(cy - r));
      const y1 = Math.min(N - 1, Math.ceil(cy + r));
      for (let j = y0; j <= y1; j++)
        for (let i = x0; i <= x1; i++) if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= r * r) m[j * N + i] = 1;
    };
    const n = c.n;
    if (n.length === 1) damga(n[0][0], n[0][1]);
    for (let k = 1; k < n.length; k++) {
      const [a, b] = [n[k - 1], n[k]];
      const adim = Math.max(1, Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) * N) / Math.max(1, r * 0.5)));
      for (let t = 0; t <= adim; t++) damga(a[0] + ((b[0] - a[0]) * t) / adim, a[1] + ((b[1] - a[1]) * t) / adim);
    }
  }
  return m;
}

export interface Bolge {
  maske: Uint8Array;
  alan: number;
  kenaraDegdi: boolean;
}

/** Çizgi maskesi ve çizginin dışında kalan yer; aynı çizgi dizisi için bir kez hesaplanır. */
const hazirCizgi = new WeakMap<Cizgi[], Map<string, { cizgi: Uint8Array; dis: Uint8Array | null }>>();
function cizgiVeDis(cizgiler: Cizgi[], ek: number, N: number) {
  let kayit = hazirCizgi.get(cizgiler);
  if (!kayit) hazirCizgi.set(cizgiler, (kayit = new Map()));
  const ad = `${ek}|${N}`;
  let v = kayit.get(ad);
  if (!v) {
    const cizgi = cizgiMaskesi(cizgiler, ek, N);
    kayit.set(ad, (v = { cizgi, dis: cizgi[0] ? null : tasir(cizgi, 0.5 / N, 0.5 / N, N)?.maske ?? null }));
  }
  return v;
}

/** Kova ile doldurma (4 komşu). */
export function tasir(engel: Uint8Array, x: number, y: number, N = BOYUT): Bolge | null {
  const i0 = Math.floor(x * N);
  const j0 = Math.floor(y * N);
  if (i0 < 0 || j0 < 0 || i0 >= N || j0 >= N || engel[j0 * N + i0]) return null;
  const maske = new Uint8Array(N * N);
  const kuyruk = new Int32Array(N * N);
  let bas = 0;
  let son = 0;
  kuyruk[son++] = j0 * N + i0;
  maske[j0 * N + i0] = 1;
  let kenaraDegdi = false;
  while (bas < son) {
    const k = kuyruk[bas++];
    const i = k % N;
    const j = (k - i) / N;
    if (i === 0 || j === 0 || i === N - 1 || j === N - 1) kenaraDegdi = true;
    // dört komşu; hücre başına dizi açılmaz (Canlandır anında takılma olmasın)
    if (i > 0 && !maske[k - 1] && !engel[k - 1]) { maske[k - 1] = 1; kuyruk[son++] = k - 1; }
    if (i < N - 1 && !maske[k + 1] && !engel[k + 1]) { maske[k + 1] = 1; kuyruk[son++] = k + 1; }
    if (j > 0 && !maske[k - N] && !engel[k - N]) { maske[k - N] = 1; kuyruk[son++] = k - N; }
    if (j < N - 1 && !maske[k + N] && !engel[k + N]) { maske[k + N] = 1; kuyruk[son++] = k + N; }
  }
  return { maske, alan: son / (N * N), kenaraDegdi };
}

/** Bölgeyi r piksel büyütür (boya, kalınlaştırılmış çizginin altına kadar uzansın). */
export function genislet(m: Uint8Array, r: number, N = BOYUT): Uint8Array {
  const yatay = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) {
    let son = -Infinity;
    for (let i = 0; i < N; i++) {
      if (m[j * N + i]) son = i;
      if (i - son <= r) yatay[j * N + i] = 1;
    }
    son = Infinity;
    for (let i = N - 1; i >= 0; i--) {
      if (m[j * N + i]) son = i;
      if (son - i <= r) yatay[j * N + i] = 1;
    }
  }
  const out = new Uint8Array(N * N);
  for (let i = 0; i < N; i++) {
    let son = -Infinity;
    for (let j = 0; j < N; j++) {
      if (yatay[j * N + i]) son = j;
      if (j - son <= r) out[j * N + i] = 1;
    }
    son = Infinity;
    for (let j = N - 1; j >= 0; j--) {
      if (yatay[j * N + i]) son = j;
      if (son - j <= r) out[j * N + i] = 1;
    }
  }
  return out;
}

export function noktaIcinde(p: Nokta, poli: Nokta[]): boolean {
  let ic = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const [xi, yi] = poli[i];
    const [xj, yj] = poli[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}

export function poligonMaskesi(poli: Nokta[], N = BOYUT): Uint8Array {
  const m = new Uint8Array(N * N);
  let y0 = 1, y1 = 0, x0 = 1, x1 = 0;
  for (const [x, y] of poli) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  for (let j = Math.max(0, Math.floor(y0 * N)); j <= Math.min(N - 1, Math.ceil(y1 * N)); j++)
    for (let i = Math.max(0, Math.floor(x0 * N)); i <= Math.min(N - 1, Math.ceil(x1 * N)); i++)
      if (noktaIcinde([(i + 0.5) / N, (j + 0.5) / N], poli)) m[j * N + i] = 1;
  return m;
}

/** Bir parçanın boyanabilir alanları (şablon koordinatında). */
export function parcaAlanlari(r: Resim, parca: string): Nokta[][] {
  const ozel = SUS[r.id]?.alanlar?.[parca];
  if (ozel) return ozel;
  return r.cizgiler.filter((c) => c.parca === parca && c.kapali).map((c) => c.n);
}

/** Bütün boyanabilir alanlar: [parça, çokgen] (şablon koordinatında). */
export function tumAlanlar(r: Resim): [string, Nokta[]][] {
  const adlar = [...new Set(r.cizgiler.map((c) => c.parca))];
  return adlar.flatMap((p) => parcaAlanlari(r, p).map((a): [string, Nokta[]] => [p, a]));
}

function agirlikMerkezi(poli: Nokta[]): Nokta {
  let x = 0, y = 0;
  for (const p of poli) {
    x += p[0];
    y += p[1];
  }
  return [x / poli.length, y / poli.length];
}

export interface Boya {
  parca: string;
  renk: string;
  maske: Uint8Array;
}

/**
 * Boyaları görüneni değiştirmeden sadeleştirir (müzeye asarken yer kaplamasın): sonradan boyanan yerin altında
 * kalan eski boya atılır, kalanlar parça + renk başına tek maskede birleşir. Maskeler artık çakışmadığı için sıra
 * önemsizdir; kayıt sayısı en çok parça × renk kadar olur (dokunuş sayısından bağımsız).
 */
export function boyalariSadelestir(boyalar: Boya[]): Boya[] {
  const kapli = new Map<string, Uint8Array>();
  const birlesik = new Map<string, Boya>();
  for (let j = boyalar.length - 1; j >= 0; j--) {
    const b = boyalar[j];
    let ust = kapli.get(b.parca);
    if (!ust) kapli.set(b.parca, (ust = new Uint8Array(b.maske.length)));
    let hedef: Boya | undefined;
    for (let i = 0; i < b.maske.length; i++) {
      if (!b.maske[i] || ust[i]) continue;
      ust[i] = 1;
      if (!hedef) {
        const anahtar = `${b.parca}\n${b.renk}`;
        hedef = birlesik.get(anahtar);
        if (!hedef) birlesik.set(anahtar, (hedef = { parca: b.parca, renk: b.renk, maske: new Uint8Array(b.maske.length) }));
      }
      hedef.maske[i] = 1;
    }
  }
  return [...birlesik.values()];
}

/**
 * Arkadaki parçanın çizgisi öndeki parçayı bölmesin (gövdenin alt çizgisi tekerleği, yüzün çizgisi kulağı): parçanın
 * bütün içini yalnız kendi ve önündeki parçaların çizgileriyle bulur. Arkadan geçen çizgi yoksa ya da şekil kapanmıyorsa null.
 */
function onParcaIci(r: Resim, parca: string, alan: Nokta[], kalinlik: number, parcalar: Parcali[], d: Donusum, ek: number, N: number): Uint8Array | null {
  const sira = [...new Set(r.cizgiler.map((c) => c.parca))];
  const no = sira.indexOf(parca);
  const arkadan = r.cizgiler.some((c) => sira.indexOf(c.parca) < no && c.n.some((a, k) => {
    const b = c.n[k + 1] ?? a;
    for (let t = 0; t < 1; t += 0.05) if (noktaIcinde([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], alan)) return true;
    return false;
  }));
  if (!arkadan) return null;
  const engel = cizgiMaskesi(parcalar.filter((c) => sira.indexOf(c.parca) >= no).map((c) => ({ n: c.n, kalinlik })), ek, N);
  const [x, y] = ters(icNokta(alan), d);
  const b = tasir(engel, x, y, N);
  // kapanmayan şekil komşuya taşar: şablondaki alanından çok büyükse sayılmaz
  if (!b || b.kenaraDegdi || b.alan > (alanBuyuklugu(alan) / (d.s * d.s)) * 1.4) return null;
  return genislet(b.maske, Math.round((ek / 2) * N + 1), N);
}

/**
 * Dokunulan noktadaki bölgeyi bulur. Taşan bölgede şablon parçasına düşer; boşlukta (dışarıda) null.
 * p: çocuğun çizim koordinatında (0..1). parcalar: çizginin parçalara bölünmüş hâli; verilirse öndeki parça bütün boyanır.
 */
export function boyaBolgesi(r: Resim, cizgiler: Cizgi[], d: Donusum, p: Nokta, N = BOYUT, parcalar?: Parcali[]): { parca: string; maske: Uint8Array } | null {
  const ek = 0.03;
  const engel = cizgiMaskesi(cizgiler, ek, N);
  // çizginin tam üstüne dokunduysa yakındaki boş noktayı ara
  let q = p;
  const bosMu = (a: Nokta) => {
    const i = Math.floor(a[0] * N);
    const j = Math.floor(a[1] * N);
    return i >= 0 && j >= 0 && i < N && j < N && !engel[j * N + i];
  };
  if (!bosMu(q)) {
    let bulundu: Nokta | null = null;
    for (let rr = 1; rr <= 14 && !bulundu; rr++)
      for (let a = 0; a < 16 && !bulundu; a++) {
        const c: Nokta = [p[0] + (Math.cos((a / 16) * Math.PI * 2) * rr) / N, p[1] + (Math.sin((a / 16) * Math.PI * 2) * rr) / N];
        if (bosMu(c)) bulundu = c;
      }
    if (!bulundu) return null;
    q = bulundu;
  }
  // hangi parçanın içinde? (şablon koordinatına çevirip bak)
  const sp: Nokta = [q[0] * d.s + d.tx, q[1] * d.s + d.ty];
  const alanlar = tumAlanlar(r);
  // iç içe alanlarda (duvarın içindeki kapı) en küçüğü
  const icindeki = alanlar.filter(([, a]) => noktaIcinde(sp, a)).sort((x, y) => alanBuyuklugu(x[1]) - alanBuyuklugu(y[1]));
  const b = tasir(engel, q[0], q[1], N);
  const genislik = Math.round((ek / 2) * N + 1);
  if (b && !b.kenaraDegdi && b.alan < 0.6) {
    const parca = icindeki[0]?.[0] ?? enYakinParca(alanlar, b.maske, d, N) ?? r.cizgiler[0].parca;
    const maske = genislet(b.maske, genislik, N);
    const tam = parcalar && icindeki.length ? onParcaIci(r, parca, icindeki[0][1], cizgiler[0]?.kalinlik ?? 0.025, parcalar, d, ek, N) : null;
    if (tam) for (let i = 0; i < maske.length; i++) if (tam[i]) maske[i] = 1;
    return { parca, maske };
  }
  // taştı: şablon şeklini boya (en küçük içeren alan)
  if (!icindeki.length) return null;
  const [parca, alan] = icindeki[0];
  return { parca, maske: poligonMaskesi(alan.map((n) => ters(n, d)), N) };
}

function alanBuyuklugu(a: Nokta[]) {
  let s = 0;
  for (let i = 0, j = a.length - 1; i < a.length; j = i++) s += (a[j][0] + a[i][0]) * (a[j][1] - a[i][1]);
  return Math.abs(s / 2);
}

function enYakinParca(alanlar: [string, Nokta[]][], m: Uint8Array, d: Donusum, N: number): string | null {
  let x = 0, y = 0, n = 0;
  for (let k = 0; k < m.length; k += 3)
    if (m[k]) {
      x += (k % N) + 0.5;
      y += Math.floor(k / N) + 0.5;
      n++;
    }
  if (!n || !alanlar.length) return null;
  const sp: Nokta = [(x / n / N) * d.s + d.tx, (y / n / N) * d.s + d.ty];
  let en = Infinity;
  let parca: string | null = null;
  for (const [p, a] of alanlar) {
    const c = agirlikMerkezi(a);
    const u = Math.hypot(c[0] - sp[0], c[1] - sp[1]);
    if (u < en) {
      en = u;
      parca = p;
    }
  }
  return parca;
}

/** Sihirli boya: her parçayı önerilen renge boyar (çizgilerle bölünmüş alanın bütün parçalarını). */
export function sihirliBoya(r: Resim, cizgiler: Cizgi[], d: Donusum, N = BOYUT, parcalar?: Parcali[]): Boya[] {
  const renkler = SUS[r.id]?.boya ?? {};
  const out: Boya[] = [];
  const engel = cizgiMaskesi(cizgiler, 0.03, N);
  for (const [parca, alan] of tumAlanlar(r)) {
    const renk = renkler[parca];
    if (!renk) continue;
    const ilk = boyaBolgesi(r, cizgiler, d, ters(icNokta(alan), d), N, parcalar);
    if (!ilk && !parcalar?.some((c) => c.parca === parca)) continue;
    // kalın çizgiyle içi kapanan ufak parçada (roketin kanadı) arama komşuya kaçar: o zaman parçanın kendi şekli boyanır
    const maske = ilk?.parca === parca ? ilk.maske : poligonMaskesi(alan.map((n) => ters(n, d)), N);
    // alanın içinde kalan ama boyanmamış başka bölmeler (topun şeridin altı gibi) varsa onları da doldur
    let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
    for (const [x, y] of alan) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let i = 1; i < 9; i++)
      for (let j = 1; j < 9; j++) {
        const sp: Nokta = [x0 + ((x1 - x0) * i) / 9, y0 + ((y1 - y0) * j) / 9];
        if (!noktaIcinde(sp, alan)) continue;
        const q = ters(sp, d);
        const k = Math.floor(q[1] * N) * N + Math.floor(q[0] * N);
        if (k < 0 || k >= maske.length || maske[k] || engel[k]) continue;
        const b = tasir(engel, q[0], q[1], N);
        if (!b || b.kenaraDegdi || b.alan > 0.6) continue;
        const g = genislet(b.maske, Math.round(0.015 * N + 1), N);
        for (let m = 0; m < maske.length; m++) if (g[m]) maske[m] = 1;
      }
    out.push({ parca, renk, maske });
  }
  kirintilariDoldur(r, cizgiler, d, out, N);
  return out;
}

/** Kapalı şeklin içinde boyasız kalan dar yerler (iki bıyığın arası, sivri uç) üstündeki parçanın rengini alır; göz ve cam beyaz kalır. */
function kirintilariDoldur(r: Resim, cizgiler: Cizgi[], d: Donusum, boyalar: Boya[], N: number) {
  const cizgi = cizgiMaskesi(cizgiler, 0, N);
  const dis = cizgi[0] ? null : tasir(cizgi, 0.5 / N, 0.5 / N, N)?.maske;
  if (!dis) return;
  const alanlar = tumAlanlar(r).sort((a, b) => alanBuyuklugu(a[1]) - alanBuyuklugu(b[1]));
  for (let i = 0; i < dis.length; i++) {
    if (dis[i] || cizgi[i] || boyalar.some((b) => b.maske[i])) continue;
    const sp: Nokta = [(((i % N) + 0.5) / N) * d.s + d.tx, ((Math.floor(i / N) + 0.5) / N) * d.s + d.ty];
    const parca = alanlar.find(([, a]) => noktaIcinde(sp, a))?.[0];
    const b = boyalar.find((x) => x.parca === parca);
    if (b) b.maske[i] = 1;
  }
}

/** Çokgenin içinde kalan, kenarlardan uzak bir nokta (ağırlık merkezi dışarıdaysa en iyi aday). */
export function icNokta(a: Nokta[]): Nokta {
  const c = agirlikMerkezi(a);
  if (noktaIcinde(c, a)) return c;
  let en: Nokta = a[0];
  let enU = -1;
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
  for (const [x, y] of a) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  for (let i = 1; i < 12; i++)
    for (let j = 1; j < 12; j++) {
      const p: Nokta = [x0 + ((x1 - x0) * i) / 12, y0 + ((y1 - y0) * j) / 12];
      if (!noktaIcinde(p, a)) continue;
      const u = Math.min(...a.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1])));
      if (u > enU) {
        enU = u;
        en = p;
      }
    }
  return en;
}

/**
 * Canlanınca öndeki parça oynar (kulak sallanır): arkadaki boya, öndeki boyanın altına kendi konturuna kadar uzanır; arada
 * gökyüzü görünmez. kendi: arkadaki parçanın çizgileri, onde: öndeki boyaların maskeleri. Şekil kapanmıyorsa olduğu gibi döner.
 */
export function altinaUzat(maske: Uint8Array, kendi: Cizgi[], onde: Uint8Array[], N = BOYUT): Uint8Array {
  if (!onde.length) return maske;
  // öndeki çizginin böldüğü kontur küçük boşluklar bırakır; kalın çizgiyle kapanır
  const { cizgi: engel, dis } = cizgiVeDis(kendi, 0.03, N);
  if (!dis) return maske;
  const ic = maske.slice();
  const hepsi = new Uint8Array(N * N);
  for (const m of onde) for (let i = 0; i < hepsi.length; i++) if (m[i]) hepsi[i] = 1;
  const onu = genislet(hepsi, 6, N);
  for (let i = 0; i < ic.length; i++) if (onu[i] && !dis[i] && !engel[i]) ic[i] = 1;
  return ic;
}

/**
 * Boyayı çizilmiş konturla buluşturur (yalnız gösterim; bölge hesabı değişmez):
 * - kenarda kalan ince boşlukları (dar köşeler) kapalı şeklin içinde doldurur,
 * - bölgeyi sınırlayan çizginin üstüne binen boyayı siler: komşu parçanın konturu tam kalınlıkta kalır.
 * - kapalı şeklin dışına saçılan boyayı siler.
 * kesen: parçanın kendi ve önündeki parçaların çizgileri; arkadan geçen çizgi (tekerleğin arkasındaki gövde) boyada iz bırakmaz.
 */
export function boyaKenari(maske: Uint8Array, cizgiler: Cizgi[], N = BOYUT, kesen = cizgiler): Uint8Array {
  const { dis } = cizgiVeDis(cizgiler, 0, N);
  const dolu = maske.slice();
  if (dis) {
    const genis = genislet(maske, 4, N);
    for (let i = 0; i < dolu.length; i++) if (genis[i] && !dis[i]) dolu[i] = 1;
  }
  const { cizgi: kes, dis: kesDis } = cizgiVeDis(kesen, 0, N);
  if (kesDis) {
    // açık şekilde (kedinin kulağı) dışarısı içeri akar: boyanın çoğu dışarıda görünüyorsa kırpma
    let say = 0, tum = 0;
    for (let i = 0; i < dolu.length; i++) if (dolu[i]) { tum++; if (kesDis[i]) say++; }
    if (say < tum * 0.2) for (let i = 0; i < dolu.length; i++) if (kesDis[i]) dolu[i] = 0;
  }
  const bos = dolu.map((v) => (v ? 0 : 1));
  const yari = Math.max(...cizgiler.map((c) => c.kalinlik), 0) / 2;
  // iç dolgu çizgiye taştığı kadar geri çekilir
  const kenar = genislet(bos, Math.ceil((yari + 0.003) * N) + (dis ? 4 : 0), N);
  for (let i = 0; i < dolu.length; i++) if (kes[i] && kenar[i]) dolu[i] = 0;
  return dolu;
}

/** Çocuğun halka çizdiği gözün parçası */
export const GOZ_PARCASI = /^goz(ler)?$/;

/**
 * Gözün altı yüzün renginde olsun: kapanınca halka da incelir, altından beyaz değil yüz görünür. Yalnız gözü çevreleyen
 * boyada doldurur; o boya gözün çevresinde yoksa (çocuk yüzü boyamadı) maske aynen döner.
 */
export function gozAltiniDoldur(maske: Uint8Array, gozler: Cizgi[], N = BOYUT): Uint8Array {
  let son = maske;
  for (const g of gozler) {
    const goz = cizgiMaskesi([g], 0.006, N);
    const ic = poligonMaskesi(g.n, N);
    for (let i = 0; i < goz.length; i++) if (ic[i]) goz[i] = 1;
    const cevre = genislet(goz, 4, N);
    let tum = 0, boyali = 0;
    for (let i = 0; i < cevre.length; i++) if (cevre[i] && !goz[i]) { tum++; if (maske[i]) boyali++; }
    if (!tum || boyali < tum * 0.6) continue;
    if (son === maske) son = maske.slice();
    for (let i = 0; i < cevre.length; i++) if (cevre[i]) son[i] = 1;
  }
  return son;
}

/**
 * Boyaları düz renkli bir resme çevirir (tarayıcıda). N: maskenin ızgarası, R: resmin boyu (px;
 * boyaCozunurlugu). R > N ise maske yumuşak büyütülüp kenarı keskinleştirilir (merdiven ya da bulanık kenar yok); işler
 * yalnız boyanın kutusunda yapılır (telefonda hızlı).
 */
export function boyaResmi(boyalar: Boya[], N = BOYUT, R = N): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = R;
  const x = c.getContext('2d')!;
  const o = R / N;
  const izgara = document.createElement('canvas');
  izgara.width = izgara.height = N;
  const ix = izgara.getContext('2d')!;
  for (const b of boyalar) {
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let i = 0; i < b.maske.length; i++)
      if (b.maske[i]) {
        const px = i % N;
        const py = (i - px) / N;
        if (px < x0) x0 = px;
        if (px > x1) x1 = px;
        if (py < y0) y0 = py;
        if (py > y1) y1 = py;
      }
    if (x1 < 0) continue;
    // ızgarada maske (yalnız kutusu; bir hücre boş pay: büyütmede kenar yumuşak kalsın)
    const gx0 = Math.max(0, x0 - 1), gy0 = Math.max(0, y0 - 1);
    const gw = Math.min(N, x1 + 2) - gx0, gh = Math.min(N, y1 + 2) - gy0;
    const kucuk = ix.createImageData(gw, gh);
    for (let j = 0; j < gh; j++)
      for (let i = 0; i < gw; i++) if (b.maske[(gy0 + j) * N + gx0 + i]) kucuk.data[(j * gw + i) * 4 + 3] = 255;
    ix.clearRect(0, 0, N, N);
    ix.putImageData(kucuk, 0, 0);
    // büyük resimdeki kutu
    const X0 = Math.floor(gx0 * o), Y0 = Math.floor(gy0 * o);
    const W = Math.min(R, Math.ceil((gx0 + gw) * o)) - X0, H = Math.min(R, Math.ceil((gy0 + gh) * o)) - Y0;
    const k = document.createElement('canvas');
    k.width = W;
    k.height = H;
    const kx = k.getContext('2d')!;
    kx.imageSmoothingEnabled = true;
    kx.imageSmoothingQuality = 'high';
    kx.drawImage(izgara, 0, 0, gw, gh, gx0 * o - X0, gy0 * o - Y0, gw * o, gh * o);
    // kenar: yumuşak büyütülmüş maske ~1 px'lik geçişle keskinleşir; içi boyanın rengi
    const img = kx.getImageData(0, 0, W, H);
    const d = img.data;
    const [r, g, bl] = hex(b.renk);
    for (let i = 0; i < d.length; i += 4) {
      const a = Math.min(1, Math.max(0, (d[i + 3] / 255 - 0.5) * o + 0.5));
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = bl;
      d[i + 3] = Math.round(a * 255);
    }
    kx.putImageData(img, 0, 0);
    x.drawImage(k, X0, Y0);
  }
  return c;
}

function hex(h: string): [number, number, number] {
  const v = parseInt(h.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}
